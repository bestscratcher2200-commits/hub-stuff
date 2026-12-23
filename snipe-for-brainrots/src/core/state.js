/* Player state: one JSON blob in PlayerDb (sfb_v2), session cache in memory.
 * Persist Player Data must be Global in the publish dialog for this to
 * survive lobbies/sessions — see README publish checklist.
 * SFA model: pen slots = 8 + 2/farm level; backpack to 1,000; Index trails
 * stack permanent +Cash/+Range %; scaled animals earn % of best pen animal. */
SFB.players = new Map(); // pid -> state
SFB.penOwner = [null, null, null, null, null, null, null, null];
SFB.penByPlayer = new Map(); // pid -> plot slot
const SFB_DB_KEY = "sfb_v2";

SFB.defaultState = function () {
  return {
    coins: SFB.cfg.startCoins,
    range: SFB.cfg.startRange,
    dummyLvl: 0,
    gunId: "sidekick",
    ownedGuns: ["sidekick"],
    farmLevel: 0,
    instances: [], // {uid, speciesId, sizeId, mutationId, placed}
    indexSeen: {}, // speciesId -> true (Index; survives selling)
    trails: {}, // zoneId -> true, plus "scaled" / "mystic"
    rangeBoostUntil: 0, // R4NG3/free chest: 2x training gains until this ms
    frostShards: 0, // Blizzard moth currency for the Frost Machine
    frostTries: 0, // lifetime Frost Machine attempts (milestone track)
    frostBoostTokens: 0, // banked 2x-chance tokens (next freeze auto-uses one)
    skin: null, // Bloxdhub character-skin preset key (null = default look)
    giftDay: null, // GiftBot daily-gift claim day (YYYY-MM-DD)
    groupClaimed: false, // one-time !group boost (2x cash + 2x range, 10 min)
    luckySnipes: 0, // banked Lucky Snipes: next catch uses the fixed SFA tables
    extraDice: { v: 0, x: 0 }, // shop Void/Glitch dice added to every roll
    redeemedCodes: [], // one-time SFA codes claimed (GUNDRIP/KING...)
    moneyBoostUntil: 0, // GUNDRIP code: 2x pen income until this ms
    mysteryBoost: false, // SFA x5 Mystery chance pass (399 Robux; coins here)
    lastChestMs: 0, // free-chest cooldown
    rangeCap: 0, // SFA Range slider: temporary Range cap (0 = off)
    notifiedGunId: null, // last "NEW GUN UNLOCKED" popup shown
    notifiedDummyLvl: -1, // dummyLvl value last NEW DUMMY popup shown for
    quests: { day: "", captures: 0, shots: 0, claimed: [] },
    stats: { captures: 0, dummyHits: 0, earned: 0, frosts: 0, bestCatch: 0 },
    lastSeenMs: 0,
    firstSeenMs: 0,
    tutorialStep: 0,
  };
};

SFB.loadState = function (pid) {
  if (SFB.players.has(pid)) return SFB.players.get(pid);
  let st = SFB.defaultState();
  try {
    if (SFB.hasApi("getPlayerDbValue")) {
      const raw = api.getPlayerDbValue(pid, SFB_DB_KEY);
      if (raw) {
        const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
        if (parsed && typeof parsed === "object") {
          st = Object.assign(st, parsed);
          st.stats = Object.assign(SFB.defaultState().stats, parsed.stats || {});
          st.quests = Object.assign(SFB.defaultState().quests, parsed.quests || {});
        }
      }
    }
  } catch (e) { SFB.lastError = "loadState:" + e.message; }
  if (!st.firstSeenMs) st.firstSeenMs = SFB.now();
  SFB.players.set(pid, st);
  return st;
};

SFB.saveState = function (pid) {
  const st = SFB.players.get(pid);
  if (!st) return;
  SFB.safe("saveState", () => {
    if (SFB.hasApi("setPlayerDbValue")) api.setPlayerDbValue(pid, SFB_DB_KEY, JSON.stringify(st));
  });
};

SFB.forgetPlayer = function (pid) {
  SFB.saveState(pid);
  SFB.players.delete(pid);
};

SFB.assignPen = function (pid) {
  if (SFB.penByPlayer.has(pid)) return SFB.penByPlayer.get(pid);
  for (let i = 0; i < SFB.penOwner.length; i++) {
    if (!SFB.penOwner[i]) {
      SFB.penOwner[i] = pid;
      SFB.penByPlayer.set(pid, i);
      return i;
    }
  }
  return -1;
};

SFB.releasePen = function (pid) {
  const slot = SFB.penByPlayer.get(pid);
  if (slot !== undefined && SFB.penOwner[slot] === pid) SFB.penOwner[slot] = null;
  SFB.penByPlayer.delete(pid);
};

SFB.penOf = function (pid) {
  const slot = SFB.penByPlayer.get(pid);
  return slot === undefined || slot < 0 ? null : SFB.cfg.pens[slot];
};

SFB.addCoins = function (st, delta) {
  st.coins = Math.max(0, Math.floor((st.coins || 0) + delta));
  if (delta > 0) st.stats.earned = (st.stats.earned || 0) + delta;
};

/* --- pen / farm --- */
SFB.penSlotsOf = function (st) {
  return 8 + 2 * (st.farmLevel || 0);
};
SFB.farmCost = function (st) {
  const lvl = st.farmLevel || 0;
  if (lvl >= SFB.cfg.farmMaxLevel) return Infinity;
  const table = SFB.cfg.farmCosts;
  if (lvl < table.length) return table[lvl];
  return Math.round(table[table.length - 1] * Math.pow(SFB.cfg.farmCostGrowthBeyond, lvl - table.length + 1));
};
SFB.placedCount = function (st) {
  let n = 0;
  for (const inst of st.instances) if (inst.placed) n++;
  return n;
};

/* --- trails (Index completion bonuses, stacking permanently) --- */
SFB.trailBonuses = function (st) {
  let cash = 0, range = 0;
  for (const zone of SFB.cfg.zones) {
    if (!st.trails[zone.id]) continue;
    if (zone.trailKind === "cash") cash += zone.trailPct; else range += zone.trailPct;
  }
  if (st.trails.scaled) range += 18;
  if (st.trails.mystic) cash += 20;
  return { cashPct: cash, rangePct: range };
};
SFB.effectiveRange = function (st) {
  const b = SFB.trailBonuses(st);
  let eff = Math.floor((st.range || 0) * (1 + b.rangePct / 100));
  // SFA hard cap: Range maxes at 13.3T.
  if (SFB.cfg.rangeHardCap) eff = Math.min(eff, SFB.cfg.rangeHardCap);
  // SFA Range slider: a temporary cap for farming nearer zones/index.
  if ((st.rangeCap || 0) > 0) eff = Math.min(eff, st.rangeCap);
  return eff;
};
/* SFA popups: "NEW GUN UNLOCKED!" / "NEW DUMMY UNLOCKED!" the moment the
 * next item in order becomes affordable (once per item). */
SFB.checkUnlockPopups = function (pid, st) {
  const nextGun = SFB.cfg.guns.find((g) => st.ownedGuns.indexOf(g.id) < 0);
  if (nextGun && st.coins >= nextGun.cost && st.notifiedGunId !== nextGun.id) {
    st.notifiedGunId = nextGun.id;
    SFB.send(pid, "NEW GUN UNLOCKED! You can now buy the " + nextGun.name + " ($" + SFB.fmt$(nextGun.cost) + ") — !buy " + nextGun.id, "#FACC15");
    SFB.sound(pid, "Epic2", 1);
    SFB.saveState(pid);
  }
  const nextDummy = SFB.cfg.dummies[(st.dummyLvl || 0) + 1];
  if (nextDummy && st.coins >= nextDummy.cost && (st.notifiedDummyLvl || -1) < (st.dummyLvl || 0) + 1) {
    st.notifiedDummyLvl = (st.dummyLvl || 0) + 1;
    SFB.send(pid, "NEW DUMMY UNLOCKED! " + nextDummy.name + " ($" + SFB.fmt$(nextDummy.cost) + ", +" + SFB.fmt(nextDummy.gain) + " Range/hit) — !dummy", "#4ADE80");
    SFB.sound(pid, "cashRegister", 1);
    SFB.saveState(pid);
  }
};
SFB.nextZone = function (st) {
  const eff = SFB.effectiveRange(st);
  for (const zn of SFB.cfg.zones) if (eff < zn.gate) return zn;
  return null;
};
SFB.furthestZone = function (st) {
  const eff = SFB.effectiveRange(st);
  let cur = SFB.cfg.zones[0];
  for (const zn of SFB.cfg.zones) if (eff >= zn.gate) cur = zn;
  return cur;
};
SFB.rangeBoostActive = function (st) {
  return SFB.now() < (st.rangeBoostUntil || 0);
};
SFB.moneyBoostActive = function (st) { return (st.moneyBoostUntil || 0) > SFB.now(); };
/* Global leaderboards (Bloxd lobby boards, as in Lucky's world): each
 * player's values are published via the lobbyLeaderboardValues entity
 * setting; Leaderboard mesh entities in the plaza rank them. Board keys
 * must match between the values object and the mesh `leaderboard` opt. */
SFB.LB_BOARDS = [
  { key: "mostAnimals", title: "MOST ANIMALS", label: "caught", cx: -19 },
  { key: "topMoney", title: "TOP MONEY", label: "$ earned", cx: -15 },
  { key: "luckiestCatch", title: "LUCKIEST CATCH", label: "Best catch", cx: -11 },
];
/* Plaza NPC skins — texture sets from the Bloxdhub "All Cosmetics and
 * Characters" database (Aztec), applied to Person mesh entities. See
 * BHUB-ANALYSIS.md. Keys: vendor/bounty/frost/gnome/guard. */
SFB.NPC_SKINS = {
  vendor: { skin: "skin_0_18", hat: "hat_26_0", head: "head_20_0", eyebrows: "eyebrows_2_0", eyes: "eyes_0_0", back: "back_none", body: "body_26_0", hands: "hands_none", legs: "legs_22_0", shoes: "shoes_17_0" },
  bounty: { skin: "skin_0_4", hat: "hat_44", head: "head_0", eyebrows: "eyebrows_2_0", eyes: "eyes_0_0", back: "back_none", body: "body_58", hands: "hands_none", legs: "legs_42", shoes: "shoes_34" },
  frost: { skin: "skin_7", hat: "hat_37", head: "head_22", eyebrows: "eyebrows_0", eyes: "eyes_11", back: "back_none", body: "body_48", hands: "hands_0", legs: "legs_32", shoes: "shoes_24" },
  gnome: { skin: "skin_0_16", hat: "hat_14_6", head: "head_13_5", eyebrows: "eyebrows_0", eyes: "eyes_6_0", back: "back_none", body: "body_12_6", hands: "hands_none", legs: "legs_8_6", shoes: "shoes_7_0" },
  guard: { skin: "skin_0_10", hat: "hat_27_1", head: "head_0", eyebrows: "eyebrows_2_0", eyes: "eyes_0_1", back: "back_none", body: "body_27_1", hands: "hands_none", legs: "legs_49", shoes: "shoes_18" },
  giftbot: { skin: "skin_11", hat: "hat_42", head: "head_0", eyebrows: "eyebrows_0", eyes: "eyes_15", back: "back_none", body: "body_63", hands: "hands_none", legs: "legs_47", shoes: "shoes_39" },
};
/* Player skins — Free.Skins (sir_groxYT, Bloxdhub m8141) preset technique:
 * a following Person mesh per player (addFollowingEntityToPlayer) with the
 * real avatar hidden (canSee=false), textures swapped live via
 * updateMeshEntity. Keys mirror the shop dropdown. See BHUB-ANALYSIS.md. */
SFB.SKINS = {
  alice: { skin: "skin_0_0", hat: "hat_0_2", head: "head_8_0", eyebrows: "eyebrows_2_0", eyes: "eyes_5_4", back: "back_none", body: "body_7_4", legs: "legs_3_0", shoes: "shoes_3_0" },
  roy: { skin: "skin_0_14", hat: "hat_1_0", head: "head_10_0", eyebrows: "eyebrows_2_0", eyes: "eyes_0_2", back: "back_none", body: "body_8_0", legs: "legs_4_2", shoes: "shoes_4_5" },
  ela: { skin: "skin_0_3", hat: "hat_none", head: "head_11_6", eyebrows: "eyebrows_0", eyes: "eyes_0_1", back: "back_none", body: "body_9_0", legs: "legs_5_0", shoes: "shoes_5_0" },
  tilly: { skin: "skin_0_15", hat: "hat_2_0", head: "head_12_1", eyebrows: "eyebrows_0", eyes: "eyes_0_0", back: "back_none", body: "body_10_3", legs: "legs_6_4", shoes: "shoes_0_0" },
  harry: { skin: "skin_0_12", hat: "hat_13_3", head: "head_7_2", eyebrows: "eyebrows_2_2", eyes: "eyes_0_1", back: "back_0_3", body: "body_11_3", legs: "legs_7_3", shoes: "shoes_6_3" },
  gnome: { skin: "skin_0_16", hat: "hat_14_6", head: "head_13_5", eyebrows: "eyebrows_0", eyes: "eyes_6_0", back: "back_none", body: "body_12_6", legs: "legs_8_6", shoes: "shoes_7_0" },
  poppy: { skin: "skin_0_3", hat: "hat_15_2", head: "head_4_0", eyebrows: "eyebrows_3_0", eyes: "eyes_0_1", back: "back_none", body: "body_13_3", legs: "legs_9_5", shoes: "shoes_8_4" },
  daisy: { skin: "skin_0_18", hat: "hat_16_0", head: "head_14_4", eyebrows: "eyebrows_3_1", eyes: "eyes_0_0", back: "back_none", body: "body_14_3", legs: "legs_10_2", shoes: "shoes_9_4" },
  zara: { skin: "skin_1_3", hat: "hat_17_3", head: "head_0", eyebrows: "eyebrows_0", eyes: "eyes_6_3", back: "back_none", body: "body_15_1", legs: "legs_11_1", shoes: "shoes_10_3" },
  nova: { skin: "skin_0_10", hat: "hat_18_5", head: "head_2_4", eyebrows: "eyebrows_2_4", eyes: "eyes_2_1", back: "back_none", body: "body_16_5", legs: "legs_12_5", shoes: "shoes_11_5" },
  rex: { skin: "skin_1_4", hat: "hat_19_4", head: "head_15_0", eyebrows: "eyebrows_0", eyes: "eyes_0_0", back: "back_none", body: "body_17_0", legs: "legs_13_0", shoes: "shoes_12_3" },
  vex: { skin: "skin_0_5", hat: "hat_20_4", head: "head_9_1", eyebrows: "eyebrows_2_1", eyes: "eyes_9_0", back: "back_1_4", body: "body_18_4", legs: "legs_12_4", shoes: "shoes_13_4" },
};

SFB.syncLeaderboardValues = function (pid) {
  const st = SFB.loadState(pid);
  const vals = {
    topMoney: Math.floor(st.stats.earned || 0),
    mostAnimals: st.stats.captures || 0,
    luckiestCatch: Math.floor(st.stats.bestCatch || 0),
  };
  SFB.safe("lbValues", () => {
    if (SFB.hasApi("setTargetedPlayerSettingForEveryone"))
      api.setTargetedPlayerSettingForEveryone(pid, "lobbyLeaderboardValues", vals);
  });
};
/* SFA codes: one-time redeem, 2x boosts for 5 min (GUNDRIP money, KING
 * training; expired codes refused by name, matching the live game). */
SFB.redeemCode = function (pid, arg) {
  const code = String(arg || "").trim().toUpperCase();
  const st = SFB.loadState(pid);
  st.redeemedCodes = st.redeemedCodes || [];
  const def = (SFB.cfg.codes || {})[code];
  if (!def) {
    if ((SFB.cfg.expiredCodes || []).indexOf(code) >= 0) SFB.send(pid, "Code " + code + " has expired.", "#F87171");
    else SFB.send(pid, "Invalid code.", "#F87171");
    return false;
  }
  if (st.redeemedCodes.indexOf(code) >= 0) { SFB.send(pid, "Code already redeemed.", "#FACC15"); return false; }
  st.redeemedCodes.push(code);
  if (def.type === "range") st.rangeBoostUntil = SFB.now() + def.seconds * 1000;
  else if (def.type === "money") st.moneyBoostUntil = SFB.now() + def.seconds * 1000;
  SFB.saveState(pid);
  SFB.send(pid, "Code accepted: " + def.label + " for 5 minutes!", "#4ADE80");
  SFB.sound(pid, "exp_levelup", 1);
  return true;
};

/* --- income (SFA: round(base x size x mutation) per animal, then boosts) --- */
SFB.bestSingleIncome = function (st, placedOnly) {
  let best = 0;
  for (const inst of st.instances) {
    if (placedOnly && !inst.placed) continue;
    const sp = SFB.speciesById[inst.speciesId];
    if (!sp || sp.kind === "scaled") continue;
    const inc = SFB.rngCore.instanceIncome(inst);
    if (inc > best) best = inc;
  }
  return best;
};
SFB.instanceIncomeDynamic = function (inst, bestSingle) {
  const sp = SFB.speciesById[inst.speciesId];
  if (!sp) return 0;
  if (sp.kind === "scaled") return Math.round(sp.incomePct * (bestSingle || 0));
  return SFB.rngCore.instanceIncome(inst);
};
SFB.penIncome = function (st) {
  const best = SFB.bestSingleIncome(st, true);
  let sum = 0;
  for (const inst of st.instances) {
    if (!inst.placed) continue;
    sum += SFB.instanceIncomeDynamic(inst, best);
  }
  const b = SFB.trailBonuses(st);
  return sum * (1 + b.cashPct / 100);
};

/* Equip Best: rank by dynamic income (scaled ranked vs best overall). */
SFB.equipBest = function (st) {
  const bestAll = SFB.bestSingleIncome(st, false);
  const sorted = st.instances.slice().sort((a, b) =>
    SFB.instanceIncomeDynamic(b, bestAll) - SFB.instanceIncomeDynamic(a, bestAll));
  const slots = SFB.penSlotsOf(st);
  for (let i = 0; i < sorted.length; i++) sorted[i].placed = i < slots;
  return SFB.penIncome(st);
};

/* Sell backpack animals (scaled can never be sold — SFA). Optionally keep
 * the best instance of each species. */
SFB.sellBackpack = function (st, keepBestPerSpecies) {
  let gained = 0, sold = 0;
  const keep = new Set();
  if (keepBestPerSpecies) {
    const best = {};
    for (const inst of st.instances) {
      if (inst.placed) continue;
      const sp = SFB.speciesById[inst.speciesId];
      if (!sp || sp.kind === "scaled") continue;
      const inc = SFB.rngCore.instanceIncome(inst);
      if (!best[inst.speciesId] || inc > best[inst.speciesId].inc) best[inst.speciesId] = { inst, inc };
    }
    for (const k in best) keep.add(best[k].inst.uid);
  }
  st.instances = st.instances.filter((inst) => {
    if (inst.placed || keep.has(inst.uid)) return true;
    const sp = SFB.speciesById[inst.speciesId];
    if (!sp || sp.kind === "scaled") return true;
    gained += SFB.rngCore.sellValue(inst);
    sold++;
    return false;
  });
  if (gained > 0) SFB.addCoins(st, gained);
  return { gained, sold };
};

SFB.collectionWorth = function (st) {
  let sum = 0;
  for (const inst of st.instances) sum += SFB.rngCore.sellValue(inst);
  return sum;
};

/* --- Index --- */
SFB.indexProgress = function (st, zoneId) {
  const pool = SFB.zonePool(zoneId);
  let seen = 0;
  for (const sp of pool) if (st.indexSeen[sp.id]) seen++;
  return { seen, total: pool.length };
};
SFB.markSeen = function (st, species) {
  if (!species || st.indexSeen[species.id]) return { isNew: false, events: [] };
  st.indexSeen[species.id] = true;
  const events = [];
  if (species.kind === "zone") {
    const p = SFB.indexProgress(st, species.zone);
    if (p.seen >= p.total && !st.trails[species.zone]) {
      st.trails[species.zone] = true;
      events.push({ type: "zoneTrail", zoneId: species.zone });
    }
  } else if (species.kind === "mystery") {
    const total = SFB.species.filter((s) => s.kind === "mystery").length;
    const seen = SFB.species.filter((s) => s.kind === "mystery" && st.indexSeen[s.id]).length;
    if (seen >= total && !st.trails.mystic) {
      st.trails.mystic = true;
      events.push({ type: "mysticTrail" });
    }
  } else if (species.kind === "scaled") {
    const total = SFB.species.filter((s) => s.kind === "scaled").length;
    const seen = SFB.species.filter((s) => s.kind === "scaled" && st.indexSeen[s.id]).length;
    if (seen >= total && !st.trails.scaled) {
      st.trails.scaled = true;
      events.push({ type: "scaledTrail" });
    }
  }
  return { isNew: true, events };
};

/* --- daily quests (unlock at Desert, 15K Range — SFA Bounty Hunter) --- */
SFB.questsUnlocked = function (st) {
  return SFB.effectiveRange(st) >= SFB.zoneById("desert").gate;
};
/* SFA Bounty Hunter rewards: cash ≈ minutes of pen income; a 2x Training
 * boost for the training quest (10 min). */
/* SFA Bounty Hunter (video spec): 3 daily quests drawn from a pool —
 * captures, BIG captures, zone captures, training minutes. Per-quest
 * cash rewards (boost for the training quest), a once/day reroll, and an
 * all-three bonus: 2x Training 10 min + a Mystery Egg. */
SFB.QUESTS = [
  { id: "cap15", label: "Capture 15 brainrots", stat: "captures", target: 15, rewardKind: "cash10m" },
  { id: "train10", label: "Train for 10 minutes", stat: "shots", target: 1200, rewardKind: "boost10m" },
  { id: "big4", label: "Catch 4 BIG animals", stat: "big", target: 4, rewardKind: "cash10m" },
  { id: "meer6", label: "Catch 6 Savanna animals", stat: "zone:savanna", target: 6, rewardKind: "cash10m" },
  { id: "cap60", label: "Capture 60 brainrots", stat: "captures", target: 60, rewardKind: "cash20m" },
  { id: "cap25", label: "Capture 25 brainrots", stat: "captures", target: 25, rewardKind: "cash10m" },
  { id: "walrus6", label: "Catch 6 Snow animals", stat: "zone:snow", target: 6, rewardKind: "cash10m" },
  { id: "shots300", label: "Hit the dummy 300 times", stat: "shots", target: 300, rewardKind: "cash10m" },
];
SFB.questReward = function (st, def) {
  const stage = SFB.furthestZone(st).stageCash;
  const secs = def && def.rewardKind === "cash20m" ? 1200 : 600;
  return Math.max(Math.round(stage * 10), Math.round(SFB.penIncome(st) * secs));
};
SFB.questDefById = function (id) { return SFB.QUESTS.find((d) => d.id === id) || null; };
SFB.questDefs = function (st) {
  const q = SFB.rollQuestDay(st);
  return (q.defs || []).map((id) => SFB.questDefById(id)).filter(Boolean);
};
SFB.questProgress = function (st, def) {
  const q = SFB.rollQuestDay(st);
  if (!def) return 0;
  if (def.stat.indexOf("zone:") === 0) return ((q.zoneCaps || {})[def.stat.slice(5)] || 0);
  return q[def.stat] || 0;
};
SFB._dailyQuestPick = function (dayStr, salt) {
  let h = 2166136261 >>> 0;
  const str = dayStr + (salt || "");
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  let seed = h >>> 0;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const pool = SFB.QUESTS.slice();
  const pick = [];
  while (pick.length < 3 && pool.length) pick.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0].id);
  return pick;
};
SFB.rollQuestDay = function (st) {
  const today = new Date(SFB.now()).toDateString();
  if (st.quests.day !== today) {
    st.quests = { day: today, captures: 0, shots: 0, big: 0, zoneCaps: {}, claimed: [], defs: SFB._dailyQuestPick(today), bonusClaimed: false, rerolledDay: "" };
  } else if (!st.quests.defs) {
    st.quests.defs = SFB._dailyQuestPick(today);
    st.quests.big = st.quests.big || 0;
    st.quests.zoneCaps = st.quests.zoneCaps || {};
    st.quests.bonusClaimed = false;
    st.quests.rerolledDay = "";
  }
  return st.quests;
};
SFB.rerollQuests = function (pid) {
  const st = SFB.loadState(pid);
  if (!SFB.questsUnlocked(st)) { SFB.send(pid, "Bounty Hunter unlocks at Desert (15K Range).", "#F87171"); return false; }
  const q = SFB.rollQuestDay(st);
  const today = new Date(SFB.now()).toDateString();
  if (q.rerolledDay === today) { SFB.send(pid, "Daily reroll already used — bounties refresh tomorrow.", "#F87171"); return false; }
  let pick = SFB._dailyQuestPick(today, ":reroll:");
  if (pick.join(",") === (q.defs || []).join(",")) pick = SFB._dailyQuestPick(today, ":reroll2:");
  q.defs = pick;
  q.rerolledDay = today;
  SFB.saveState(pid);
  SFB.send(pid, "Bounties rerolled: " + SFB.questDefs(st).map((d) => d.label).join(" · "), "#4ADE80");
  return true;
};

SFB.checkQuests = function (pid, st) {
  if (!SFB.questsUnlocked(st)) return;
  const q = SFB.rollQuestDay(st);
  const defs = SFB.questDefs(st);
  for (const def of defs) {
    if (q.claimed.indexOf(def.id) >= 0) continue;
    if (SFB.questProgress(st, def) >= def.target) {
      q.claimed.push(def.id);
      if (def.rewardKind === "boost10m") {
        st.rangeBoostUntil = Math.max(st.rangeBoostUntil || 0, SFB.now() + 600000);
        SFB.send(pid, "Quest complete: " + def.label + " (2x Training for 10 minutes!)", "#FACC15");
      } else {
        const reward = SFB.questReward(st, def);
        SFB.addCoins(st, reward);
        SFB.send(pid, "Quest complete: " + def.label + " (+$" + SFB.fmt$(reward) + ")", "#FACC15");
      }
      SFB.sound(pid, "exp_levelup", 1);
    }
  }
  // All-three bonus (SFA): 2x Training 10 min + a Mystery Egg.
  if (!q.bonusClaimed && defs.length === 3 && defs.every((d) => q.claimed.indexOf(d.id) >= 0)) {
    q.bonusClaimed = true;
    st.rangeBoostUntil = Math.max(st.rangeBoostUntil || 0, SFB.now() + 600000);
    SFB.send(pid, "ALL BOUNTIES COMPLETE: 2x Training (10 min) + Mystery Egg!", "#FACC15");
    if (SFB.hatchMysteryEgg) SFB.hatchMysteryEgg(pid, st);
    SFB.sound(pid, "exp_levelup", 1.2);
  }
};


/* --- Frost Machine (SFA model) ---
 * Target: your best owned non-Frost, non-Scaled animal (SFA lets you pick
 * any pet; the shop auto-selects the best candidate). Base 1K chance by
 * zone slot: 33/30/22/16/11/8/6/4%, Mystery 1%. Existing mutation
 * multiplies (Silver x2, Gold x4, Ruby x6, Rainbow x8), capped at 33% on
 * the 1K tier; shard tier multiplies x1/x2/x5 (cap 100%). A banked 2x
 * Chance token auto-applies (x2) and is consumed. Animal kept on failure. */
SFB.frostTarget = function (st) {
  let best = null, bestInc = -1;
  for (const inst of st.instances) {
    if (inst.placed || inst.mutationId === "FROST") continue; // backpack only
    const sp = SFB.speciesById[inst.speciesId];
    if (!sp || sp.kind === "scaled") continue;
    const inc = SFB.rngCore.instanceIncome(inst);
    if (inc > bestInc) { bestInc = inc; best = inst; }
  }
  return best;
};
SFB.frostChanceFor = function (inst, tierMult, useBoost) {
  const sp = SFB.speciesById[inst.speciesId];
  if (!sp) return 0;
  const baseTable = [0.33, 0.30, 0.22, 0.16, 0.11, 0.08, 0.06, 0.04];
  const base = sp.kind === "mystery" ? 0.01 : baseTable[(sp.slot || 1) - 1] || 0.33;
  const mutMult = { NONE: 1, SILVER: 2, GOLD: 4, RUBY: 6, RAINBOW: 8 }[inst.mutationId] || 1;
  const chance1k = Math.min(0.33, base * mutMult);
  return Math.min(1, chance1k * (tierMult || 1) * (useBoost ? 2 : 1));
};
/* Frost Rewards milestone track (SFA, 30 tries): 1: 2x Chance token;
 * 3: 500 shards; 5: 15-min money; 10: 3 Lucky Snipes; 20: Mystery Egg;
 * 30: Blizzard Yeti (Huge, Frost). Called after each attempt increments
 * st.frostTries. */
SFB.frostMilestones = function (pid, st) {
  const t = st.frostTries || 0;
  if (t === 1) {
    st.frostBoostTokens++;
    SFB.send(pid, "Frost Rewards: 2x Chance boost banked (next freeze x2)!", "#BFEFFF");
  } else if (t === 3) {
    st.frostShards += 500;
    SFB.send(pid, "Frost Rewards: +500 Frost Shards!", "#BFEFFF");
  } else if (t === 5) {
    const money = Math.round(SFB.penIncome(st) * 900);
    SFB.addCoins(st, money);
    SFB.send(pid, "Frost Rewards: +$" + SFB.fmt$(money) + " (15 min of income)!", "#BFEFFF");
  } else if (t === 10) {
    st.luckySnipes += 3;
    SFB.send(pid, "Frost Rewards: 3 Lucky Snipes banked (next catches at x10 Luck)!", "#BFEFFF");
  } else if (t === 20) {
    const furthest = SFB.furthestZone(st);
    const pool = SFB.species.filter((s) => s.kind === "mystery" && SFB.zoneById(s.zone).idx <= furthest.idx);
    const pick = pool.length ? pool[Math.floor(SFB.rng() * pool.length)] : SFB.mysteryOf("farm");
    if (pick && st.instances.length < SFB.cfg.backpackCap) {
      st.instances.push({ uid: "i" + (++SFB.uid) + "_" + SFB.now(), speciesId: pick.id, sizeId: "NORMAL", mutationId: "NONE", placed: false });
      SFB.markSeen(st, pick);
      SFB.send(pid, "Frost Rewards: Mystery Egg hatched " + pick.name + "!", "#FFE066");
    }
  } else if (t === 30) {
    if (st.instances.length < SFB.cfg.backpackCap) {
      st.instances.push({ uid: "i" + (++SFB.uid) + "_" + SFB.now(), speciesId: "blizzard_yeti", sizeId: "HUGE", mutationId: "FROST", placed: false });
      SFB.send(pid, "Frost Rewards: the BLIZZARD YETI (Huge Frost, $750B/s) joins your backpack!", "#BFEFFF");
    }
  }
};

/* Offline income (SFA): after 60s away, 3.34% of pen rate, 24h cap. */
SFB.offlineGain = function (st, nowMs) {
  if (!st.lastSeenMs || nowMs <= st.lastSeenMs) return 0;
  const elapsed = Math.floor((nowMs - st.lastSeenMs) / 1000);
  const billable = Math.min(SFB.cfg.offlineCapSec, Math.max(0, elapsed - SFB.cfg.offlineDelaySec));
  if (billable <= 0) return 0;
  return Math.floor(SFB.penIncome(st) * billable * SFB.cfg.offlineRate);
};

SFB.accrueIncome = function (pid, st, seconds, rate) {
  const inc = SFB.penIncome(st) * seconds * (rate || 1) * (SFB.moneyBoostActive(st) ? 2 : 1);
  if (inc >= 1) SFB.addCoins(st, Math.floor(inc));
  return Math.floor(inc);
};
