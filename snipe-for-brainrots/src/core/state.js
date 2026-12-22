/* Player state: one JSON blob in PlayerDb (sfb_v1), session cache in memory.
 * Persist Player Data must be Global in the publish dialog for this to
 * survive lobbies/sessions — see README publish checklist. */
SFB.players = new Map(); // pid -> state
SFB.penOwner = [null, null, null, null, null, null, null, null];
SFB.penByPlayer = new Map(); // pid -> slot
const SFB_DB_KEY = "sfb_v1";

SFB.defaultState = function () {
  return {
    coins: SFB.cfg.startCoins,
    range: SFB.cfg.startRange,
    dummyLvl: 0,
    gunId: "bow",
    ownedGuns: ["bow"],
    penSlots: SFB.cfg.startPenSlots,
    instances: [], // {uid, speciesId, sizeId, mutationId, placed}
    luckStacks: 0,
    trail: null,
    indexDone: {},
    quests: { day: "", captures: 0, perfects: 0, longshots: 0, claimed: [] },
    stats: { captures: 0, perfects: 0, bestLongshot: 0, dummyHits: 0, earned: 0 },
    lastSeenMs: 0,
    firstSeenMs: 0,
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

SFB.instanceIncome = function (inst) {
  const sp = SFB.speciesById[inst.speciesId];
  if (!sp) return 0;
  return SFB.rngCore.instanceIncome(sp, SFB.rngCore.sizeById(inst.sizeId), SFB.rngCore.mutationById(inst.mutationId));
};

SFB.penIncome = function (st) {
  let sum = 0;
  for (const inst of st.instances) if (inst.placed) sum += SFB.instanceIncome(inst);
  return sum;
};

/* Roblox's best QoL button: fill pen slots with highest earners. */
SFB.equipBest = function (st) {
  const sorted = st.instances.slice().sort((a, b) => SFB.instanceIncome(b) - SFB.instanceIncome(a));
  for (let i = 0; i < sorted.length; i++) sorted[i].placed = i < st.penSlots;
  return SFB.penIncome(st);
};

/* Sell every backpack (unplaced) instance; optionally keep best per species. */
SFB.sellBackpack = function (st, keepBestPerSpecies) {
  let gained = 0, sold = 0;
  const keep = new Set();
  if (keepBestPerSpecies) {
    const best = {};
    for (const inst of st.instances) {
      const inc = SFB.instanceIncome(inst);
      if (!best[inst.speciesId] || inc > best[inst.speciesId].inc) best[inst.speciesId] = { inst, inc };
    }
    for (const k in best) keep.add(best[k].inst.uid);
  }
  st.instances = st.instances.filter((inst) => {
    if (inst.placed || keep.has(inst.uid)) return true;
    const sp = SFB.speciesById[inst.speciesId];
    gained += SFB.rngCore.instanceValue(sp, SFB.rngCore.sizeById(inst.sizeId), SFB.rngCore.mutationById(inst.mutationId));
    sold++;
    return false;
  });
  if (gained > 0) SFB.addCoins(st, gained);
  return { gained, sold };
};

SFB.collectionCount = function (st, speciesId) {
  let n = 0;
  for (const inst of st.instances) if (inst.speciesId === speciesId) n++;
  return n;
};

SFB.nextZone = function (st) {
  for (const zn of SFB.cfg.zones) if (st.range < zn.gate) return zn;
  return null;
};

/* Daily quests (Eldoria contract pattern, simplified counters). */
SFB.QUESTS = [
  { id: "capture10", label: "Capture 10 brainrots", stat: "captures", target: 10, reward: 300 },
  { id: "perfect3", label: "Land 3 Perfect Shots", stat: "perfects", target: 3, reward: 600 },
  { id: "longshot1", label: "Capture from 150+ blocks", stat: "longshots", target: 1, reward: 1000 },
];
SFB.rollQuestDay = function (st) {
  const today = new Date(SFB.now()).toDateString();
  if (st.quests.day !== today) {
    st.quests = { day: today, captures: 0, perfects: 0, longshots: 0, claimed: [] };
  }
  return st.quests;
};
SFB.checkQuests = function (pid, st) {
  const q = SFB.rollQuestDay(st);
  for (const def of SFB.QUESTS) {
    if (q.claimed.indexOf(def.id) >= 0) continue;
    if ((q[def.stat] || 0) >= def.target) {
      q.claimed.push(def.id);
      SFB.addCoins(st, def.reward);
      SFB.send(pid, "Quest complete: " + def.label + " (+" + SFB.fmt(def.reward) + " coins)", "#FACC15");
      SFB.sound(pid, "exp_levelup", 1);
    }
  }
};
