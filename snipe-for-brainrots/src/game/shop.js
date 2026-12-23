/* Shop API pattern follows Aura RNG: api.configureShopCategory +
 * api.createShopItemForPlayer per player; purchases handled manually in
 * onPlayerBoughtShopItem (money lives in PlayerDb). All api calls guarded.
 * Categories mirror SFA stations: Gun Shop, dummy signs, plot (pen/farm),
 * Sell booth, and the Animal Index. */
SFB.shopConfigured = false;
SFB.CAT = {
  guns: "sg_guns", dummies: "sg_dummies", pen: "sg_pen",
  sell: "sg_sell", index: "sg_index", skins: "sg_skins",
};

SFB.ensureShopCategories = function () {
  if (SFB.shopConfigured || !SFB.hasApi("configureShopCategory")) return;
  SFB.safe("configureShopCategory", () => {
    api.configureShopCategory(SFB.CAT.guns, { customTitle: "Gun Shop (Dice)", sortPriority: 100 });
    api.configureShopCategory(SFB.CAT.dummies, { customTitle: "Training Dummies", sortPriority: 90 });
    api.configureShopCategory(SFB.CAT.pen, { customTitle: "Plot: Pen & Farm", sortPriority: 80 });
    api.configureShopCategory(SFB.CAT.sell, { customTitle: "Sell Brainrots", sortPriority: 70 });
    api.configureShopCategory(SFB.CAT.index, { customTitle: "Animal Index", sortPriority: 60 });
    api.configureShopCategory(SFB.CAT.skins, { customTitle: "Character Skins", sortPriority: 55 });
    SFB.shopConfigured = true;
  });
};

SFB.shopTile = function (pid, cat, key, spec) {
  if (!SFB.hasApi("createShopItemForPlayer")) return false;
  return SFB.safe("shopTile", () => { api.createShopItemForPlayer(pid, cat, key, spec); return true; }, false);
};

SFB.renderShopForPlayer = function (pid) {
  SFB.ensureShopCategories();
  if (!SFB.hasApi("createShopItemForPlayer")) return;
  const st = SFB.loadState(pid);
  const coins = st.coins;
  const eff = SFB.effectiveRange(st);
  // Character skins (Free.Skins dropdown pattern; free to apply).
  SFB.shopTile(pid, SFB.CAT.skins, "skin", {
    image: "Wood Bow", sortPriority: 100, buyButtonText: "Apply",
    customTitle: "Skin", description: "Choose a character skin (or off):",
    userInput: { type: "dropdown", dropdownOptions: Object.keys(SFB.SKINS).concat(["off"]) },
  });

  // --- Guns (21) ---
  SFB.shopTile(pid, SFB.CAT.guns, "guns_info", {
    image: "Gold Coin", canBuy: false, sortPriority: 1000,
    customTitle: "Cash: $" + SFB.fmt$(coins),
    description: "Gun dice multiply into Luck on every hit. Luck boosts size (luck^0.3) and mutation (luck^0.07) odds.",
    buyButtonText: "$" + SFB.fmt$(coins),
  });
  const chestReady = SFB.now() >= (st.lastChestMs || 0) + SFB.cfg.freeChestCooldownSec * 1000;
  SFB.shopTile(pid, SFB.CAT.guns, "free_chest", {
    image: "Gold Coin", canBuy: chestReady, sortPriority: 990,
    customTitle: chestReady ? "Free Chest (2x Training 10 min)" : "Free Chest (cooling down)",
    description: chestReady ? "Claim 2x Training Range for 10 minutes. Restocks every 10 minutes." : "Come back soon - the chest restocks every 10 minutes.",
    buyButtonText: chestReady ? "Claim" : "Later",
  });
  for (let i = 0; i < SFB.cfg.guns.length; i++) {
    const g = SFB.cfg.guns[i];
    const owned = st.ownedGuns.indexOf(g.id) >= 0;
    const equipped = st.gunId === g.id;
    SFB.shopTile(pid, SFB.CAT.guns, "gun_" + g.id, {
      image: g.item, sortPriority: 900 - i * 10,
      canBuy: equipped ? false : (owned || coins >= g.cost),
      customTitle: g.name + (equipped ? " (Equipped)" : owned ? " (Owned)" : ""),
      description: g.rarity + " · " + SFB.rngCore.diceLabel(g) + " · $" + SFB.fmt$(g.cost),
      buyButtonText: equipped ? "Equipped" : owned ? "Equip" : "Buy $" + SFB.fmt$(g.cost),
    });
  }

  // --- Dummies (19) ---
  SFB.shopTile(pid, SFB.CAT.dummies, "dummy_info", {
    image: "Stick", canBuy: false, sortPriority: 1000,
    customTitle: "Range: " + SFB.fmt(eff) + (SFB.rangeBoostActive(st) ? " (2x training!)" : ""),
    description: "Stand on your dummy circle to auto-train every 0.5s (tap: 2x rate), or shoot it yourself. Range unlocks biomes.",
    buyButtonText: SFB.fmt(eff),
  });
  for (let i = 0; i < SFB.cfg.dummies.length; i++) {
    const d = SFB.cfg.dummies[i];
    const owned = i <= st.dummyLvl;
    const next = i === st.dummyLvl + 1;
    SFB.shopTile(pid, SFB.CAT.dummies, "dummy_" + d.id, {
      image: d.image, sortPriority: 900 - i * 10,
      canBuy: next && coins >= d.cost,
      customTitle: d.name + " (+" + SFB.fmt(d.gain) + " Range/shot)" + (i === st.dummyLvl ? " (Current)" : ""),
      description: "Trains +" + SFB.fmt(d.gain) + " Range per hit.",
      buyButtonText: owned ? "Owned" : next ? "Buy $" + SFB.fmt$(d.cost) : "Locked",
    });
  }

  // SFA store dice: Void (4-6) and Glitch (5-6) dice that join every roll
  // (Robux in SFA; coins adaptation here). Total dice capped at 8.
  const xd = st.extraDice || { v: 0, x: 0 };
  SFB.shopTile(pid, SFB.CAT.dummies, "die_void", {
    image: "Diamond", canBuy: st.coins >= 250000000 && (xd.v + xd.x) < 4, sortPriority: 800,
    customTitle: "Void Die (owns " + (xd.v || 0) + ")",
    description: "Adds a Void die (rolls 4-6) to every catch. Luck = product of all faces.",
    buyButtonText: "Buy $250M",
  });
  SFB.shopTile(pid, SFB.CAT.dummies, "die_glitch", {
    image: "Diamond", canBuy: st.coins >= 5000000000 && (xd.v + xd.x) < 4, sortPriority: 795,
    customTitle: "Glitch Die (owns " + (xd.x || 0) + ")",
    description: "Adds a Glitch die (rolls 5-6) to every catch. Luck = product of all faces.",
    buyButtonText: "Buy $5B",
  });

  SFB.shopTile(pid, SFB.CAT.pen, "mystery_pass", {
    image: "Diamond", canBuy: !st.mysteryBoost && coins >= SFB.cfg.mysteryPassCost, sortPriority: 928,
    customTitle: st.mysteryBoost ? "Mystery x5 Pass (owned)" : "Mystery x5 Pass ($" + SFB.fmt$(SFB.cfg.mysteryPassCost) + ")",
    description: "5x Mystery conversion chance on every catch (SFA sells this pass for 399 Robux; coins here).",
    buyButtonText: st.mysteryBoost ? "Owned" : "Buy $" + SFB.fmt$(SFB.cfg.mysteryPassCost),
  });
  // --- Plot: pen, farm, scaled egg, frost machine ---
  const nz = SFB.nextZone(st);
  SFB.shopTile(pid, SFB.CAT.pen, "pen_info", {
    image: "Diamond", canBuy: false, sortPriority: 1000,
    customTitle: "Pen income: $" + SFB.fmt$(SFB.penIncome(st)) + "/s",
    description: "Slots " + SFB.penSlotsOf(st) + " (Farm Lv " + st.farmLevel + ") | Backpack " + st.instances.length + "/1,000" +
      (nz ? " | Next: " + nz.name + " at " + SFB.fmt(nz.gate) + " Range" : " | All biomes unlocked"),
    buyButtonText: "$" + SFB.fmt$(SFB.penIncome(st)) + "/s",
  });
  SFB.shopTile(pid, SFB.CAT.pen, "equip_best", {
    image: "Diamond", canBuy: true, sortPriority: 950,
    customTitle: "Equip Best",
    description: "Fill open pen slots with your highest income brainrots.",
    buyButtonText: "Equip Best",
  });
  const farmCostNow = SFB.farmCost(st);
  if (farmCostNow !== Infinity) {
    SFB.shopTile(pid, SFB.CAT.pen, "buy_farm", {
      image: "Gold Coin", canBuy: coins >= farmCostNow, sortPriority: 940,
      customTitle: "Farm Level " + (st.farmLevel + 1) + " (+" + (SFB.penSlotsOf(st) + 2) + " slots)",
      description: "Each farm level adds 2 pen slots.",
      buyButtonText: "Buy $" + SFB.fmt$(farmCostNow),
    });
  }
  SFB.shopTile(pid, SFB.CAT.pen, "scaled_egg", {
    image: "Gold Coin", canBuy: coins >= SFB.cfg.scaledEggCost && st.instances.length < SFB.cfg.backpackCap, sortPriority: 930,
    customTitle: "Scaled Egg ($" + SFB.fmt$(SFB.cfg.scaledEggCost) + ")",
    description: "Hatches a Scaled brainrot (40% Gecko 75% · 27% Pangolin 100% · 18% Frilled Lizard 125% · 10% Ankylosaurus 200% · 4% Ember Phoenix 350% · 1% Jade Dragon 600% of your best animal). Cannot be sold.",
    buyButtonText: "Hatch $" + SFB.fmt$(SFB.cfg.scaledEggCost),
  });
  const frostCand = SFB.frostTarget ? SFB.frostTarget(st) : null;
  const frostUnlocked = eff >= SFB.zoneById("snow").gate;
  const frostShards = st.frostShards || 0;
  let frostFirst = true;
  for (const tier of SFB.cfg.frostTiers) {
    const chance = frostCand ? SFB.frostChanceFor(frostCand, tier.mult, (st.frostBoostTokens || 0) > 0) : 0;
    SFB.shopTile(pid, SFB.CAT.pen, "frost_" + tier.key, {
      image: "Diamond", sortPriority: frostFirst ? 925 : 924,
      canBuy: frostUnlocked && !!frostCand && frostShards >= tier.shards,
      customTitle: frostUnlocked ? "Frost Machine - " + tier.shards.toLocaleString() + " shards (x" + tier.mult + ")" : "Frost Machine (Snow biome)",
      description: frostUnlocked
        ? (frostCand
          ? "Target: " + SFB.speciesById[frostCand.speciesId].name + " -> Frost (x15). Chance " + Math.round(chance * 100) + "%" +
            ((st.frostBoostTokens || 0) > 0 ? " (2x token applied)" : "") +
            ". You have " + frostShards.toLocaleString() + " Frost Shards (Blizzard moths). Tries: " + (st.frostTries || 0) + "/30 rewards."
          : "No backpack candidate to frost (pen animals are safe).")
        : "Unlocks at Snow (50K Range). Spend Frost Shards from Blizzard moths to turn a brainrot Frost (x15 income).",
      buyButtonText: frostCand ? "Freeze " + tier.shards.toLocaleString() + " shards" : "Locked",
    });
    frostFirst = false;
  }

  // --- Sell ---
  let backpackValue = 0, backpackCount = 0;
  for (const inst of st.instances) {
    if (!inst.placed && SFB.speciesById[inst.speciesId].kind !== "scaled") {
      backpackCount++;
      backpackValue += SFB.rngCore.sellValue(inst);
    }
  }
  SFB.shopTile(pid, SFB.CAT.sell, "sell_info", {
    image: "Gold Coin", canBuy: false, sortPriority: 1000,
    customTitle: "Backpack worth: $" + SFB.fmt$(backpackValue),
    description: "Sell price = 60 seconds of pen income. Scaled brainrots cannot be sold.",
    buyButtonText: "$" + SFB.fmt$(backpackValue),
  });
  let bestPack = null, bestPackInc = -1;
  for (const inst of st.instances) {
    if (inst.placed || SFB.speciesById[inst.speciesId].kind === "scaled") continue;
    const v = SFB.rngCore.instanceIncome(inst);
    if (v > bestPackInc) { bestPackInc = v; bestPack = inst; }
  }
  SFB.shopTile(pid, SFB.CAT.sell, "sell_best_info", {
    image: "Gold Bar", canBuy: false, sortPriority: 950,
    customTitle: bestPack ? "Best backpack: " + SFB.speciesById[bestPack.speciesId].name : "Backpack empty",
    description: bestPack
      ? "Earns $" + SFB.fmt$(bestPackInc) + "/s in pen · sells for $" + SFB.fmt$(SFB.rngCore.sellValue(bestPack)) + " (60s of income)."
      : "Catch animals to fill your backpack, then sell them here.",
    buyButtonText: bestPack ? "$" + SFB.fmt$(bestPackInc) + "/s" : "-",
  });
  SFB.shopTile(pid, SFB.CAT.sell, "sell_duplicates", {
    image: "Gold Bar", canBuy: backpackCount > 0, sortPriority: 900,
    customTitle: "Sell Duplicates (keep best of each)",
    description: backpackCount + " sellable in backpack.",
    buyButtonText: "Sell $" + SFB.fmt$(backpackValue),
  });
  SFB.shopTile(pid, SFB.CAT.sell, "sell_all", {
    image: "Diamond", canBuy: backpackCount > 0, sortPriority: 890,
    customTitle: "Sell All Backpack",
    description: "Clears sellable backpack animals for cash.",
    buyButtonText: "Sell All",
  });

  // --- Animal Index (18 zones + Mystery + Scaled) ---
  for (const zone of SFB.cfg.zones) {
    const p = SFB.indexProgress(st, zone.id);
    const done = p.seen >= p.total;
    SFB.shopTile(pid, SFB.CAT.index, "idx_" + zone.id, {
      image: done ? "Diamond" : "Gold Coin", canBuy: false,
      sortPriority: 900 - zone.idx * 10,
      customTitle: zone.name + " " + p.seen + "/" + p.total + (done ? " — " + zone.trailName + " ✓" : ""),
      description: zone.trailName + ": +" + zone.trailPct + "% " + (zone.trailKind === "cash" ? "Cash" : "Range") + " when complete · " + SFB.fmt(zone.gate) + " Range gate",
      buyButtonText: p.seen + "/" + p.total,
    });
  }
  const mystSeen = SFB.species.filter((s) => s.kind === "mystery" && st.indexSeen[s.id]).length;
  SFB.shopTile(pid, SFB.CAT.index, "idx_mystery", {
    image: st.trails.mystic ? "Diamond" : "Gold Coin", canBuy: false, sortPriority: 100,
    customTitle: "Mystery " + mystSeen + "/18" + (st.trails.mystic ? " — Mystic Trail ✓" : ""),
    description: "Mystery brainrots convert from catches (Luck helps). All 18: Mystic Trail +20% income.",
    buyButtonText: mystSeen + "/18",
  });
  const scalSeen = SFB.species.filter((s) => s.kind === "scaled" && st.indexSeen[s.id]).length;
  SFB.shopTile(pid, SFB.CAT.index, "idx_scaled", {
    image: st.trails.scaled ? "Diamond" : "Gold Coin", canBuy: false, sortPriority: 90,
    customTitle: "Scaled " + scalSeen + "/6" + (st.trails.scaled ? " — Scaled Trail ✓" : ""),
    description: "Hatch all 6 Scaled brainrots from Scaled Eggs: Scaled Trail +18% Range.",
    buyButtonText: scalSeen + "/6",
  });
};

/* --- purchases (shared by shop handler + chat commands) --- */
SFB.giveGunAndAmmo = function (pid, gun) {
  if (SFB.resetScope) SFB.resetScope(pid); // fresh gun = unscope
  SFB.safe("giveGun", () => { if (SFB.hasApi("giveItem")) api.giveItem(pid, gun.item, 1, { customDisplayName: gun.name }); });
  SFB.safe("giveAmmo", () => { if (SFB.hasApi("giveItem") && gun.ammoItem) api.giveItem(pid, gun.ammoItem, gun.ammoCount || 300); });
};

SFB.equipGun = function (pid, gunId) {
  const st = SFB.loadState(pid);
  const gun = SFB.gunById(gunId);
  if (st.ownedGuns.indexOf(gun.id) < 0) return false;
  st.gunId = gun.id;
  SFB.giveGunAndAmmo(pid, gun);
  SFB.send(pid, gun.name + " equipped (" + SFB.rngCore.diceLabel(gun) + ")", "#FACC15");
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  return true;
};

SFB.buyGun = function (pid, gunId) {
  const st = SFB.loadState(pid);
  const gun = SFB.gunById(gunId);
  if (st.ownedGuns.indexOf(gun.id) >= 0) return SFB.equipGun(pid, gun.id);
  if (st.coins < gun.cost) {
    SFB.send(pid, "Need $" + SFB.fmt$(gun.cost - st.coins) + " more for " + gun.name + ".", "#F87171");
    return false;
  }
  SFB.addCoins(st, -gun.cost);
  st.ownedGuns.push(gun.id);
  SFB.send(pid, "Bought " + gun.name + "!", gun.cost === 0 ? "#FFFFFF" : "#4ADE80");
  if (gun.cost > 0) SFB.sound(pid, "cashRegister", 1);
  return SFB.equipGun(pid, gun.id);
};

SFB.buyNextDummy = function (pid) {
  const st = SFB.loadState(pid);
  const next = SFB.cfg.dummies[st.dummyLvl + 1];
  if (!next) { SFB.send(pid, "Best dummy already installed.", "#FFFFFF"); return false; }
  if (st.coins < next.cost) {
    SFB.send(pid, "Need $" + SFB.fmt$(next.cost - st.coins) + " more for " + next.name + ".", "#F87171");
    return false;
  }
  SFB.addCoins(st, -next.cost);
  st.dummyLvl++;
  const slot = SFB.penByPlayer.get(pid);
  if (slot !== undefined) SFB.refreshDummyName(slot, st);
  SFB.send(pid, next.name + " installed: +" + SFB.fmt(next.gain) + " Range per hit!", "#4ADE80");
  SFB.sound(pid, "cashRegister", 1);
  if (slot !== undefined) {
    const dPos = SFB.safe("getPosition", () => api.getPosition(SFB.dummyBySlot.get(slot)), null);
    if (dPos) {
      SFB.fx(dPos, "boardShopSuccess");
      SFB.fxBurst(dPos, "glint", "#4ADE80", 22);
    }
  }
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  return true;
};

SFB.buyFarmLevel = function (pid) {
  const st = SFB.loadState(pid);
  const cost = SFB.farmCost(st);
  if (cost === Infinity) { SFB.send(pid, "Farm is at max level.", "#FFFFFF"); return false; }
  if (st.coins < cost) {
    SFB.send(pid, "Need $" + SFB.fmt$(cost - st.coins) + " more for Farm Level " + (st.farmLevel + 1) + ".", "#F87171");
    return false;
  }
  SFB.addCoins(st, -cost);
  st.farmLevel++;
  SFB.send(pid, "Farm Level " + st.farmLevel + "! Pen slots: " + SFB.penSlotsOf(st) + ". Equip Best to fill them!", "#4ADE80");
  SFB.sound(pid, "coinsDrop", 1);
  {
    const pen = SFB.penOf(pid);
    if (pen) SFB.fx(pen.spawn, "whiteFirecrackerSmall");
  }
  SFB.saveState(pid);
  if (SFB.refreshPenClones) SFB.refreshPenClones(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  return true;
};

SFB.frostCandidate = function (st) { return SFB.frostTarget ? SFB.frostTarget(st) : null; };

/* Frost Machine (SFA): spend Frost Shards (1K x1 / 2K x2 / 5K x5 chance)
 * to freeze your best backpack brainrot. Per-slot base chances with
 * mutation multipliers (see SFB.frostChanceFor); a banked 2x token
 * auto-applies. Failed attempts keep the animal. Every attempt counts
 * toward the 30-try Frost Rewards track. */
SFB.frostAttempt = function (pid, tierKey) {
  const st = SFB.loadState(pid);
  if (SFB.effectiveRange(st) < SFB.zoneById("snow").gate) {
    SFB.send(pid, "The Frost Machine unlocks at Snow (50K Range).", "#F87171");
    return false;
  }
  const tier = SFB.cfg.frostTiers.find((t) => t.key === tierKey) || SFB.cfg.frostTiers[0];
  const cand = SFB.frostTarget(st);
  if (!cand) { SFB.send(pid, "No backpack brainrot to frost (pen animals are safe).", "#FFFFFF"); return false; }
  if ((st.frostShards || 0) < tier.shards) {
    SFB.send(pid, "Need " + (tier.shards - (st.frostShards || 0)).toLocaleString() + " more Frost Shards - hunt Frost Moths during a Blizzard!", "#F87171");
    return false;
  }
  const sp = SFB.speciesById[cand.speciesId];
  const useBoost = (st.frostBoostTokens || 0) > 0;
  const chance = SFB.frostChanceFor(cand, tier.mult, useBoost);
  st.frostShards -= tier.shards;
  if (useBoost) st.frostBoostTokens--;
  st.frostTries = (st.frostTries || 0) + 1;
  if (SFB.rng() < chance) {
    cand.mutationId = "FROST";
    st.stats.frosts = (st.stats.frosts || 0) + 1;
    SFB.send(pid, sp.name + " froze over - FROST mutation (x15)! Now worth $" + SFB.fmt$(SFB.rngCore.instanceIncome(cand)) + "/s." + (useBoost ? " (2x token used)" : ""), "#BFEFFF");
    SFB.sound(pid, "snow2", 1);
    SFB.sound(pid, "magicAccent3", 1);
    const ppos = SFB.safe("getPosition", () => api.getPosition(pid), null);
    if (ppos) {
      SFB.fxBurst([ppos[0], ppos[1] + 1, ppos[2]], "snowflake", "#BFEFFF", 44);
      SFB.fx([ppos[0], ppos[1], ppos[2]], "aura");
    }
    if (SFB.sayDialogue) SFB.sayDialogue(pid, sp.name + " is FROST! x15 income.", "Frost Machine", "#BFEFFF");
  } else {
    SFB.send(pid, "The Frost Machine sputters... " + sp.name + " stays unfrozen (animal kept). Chance was " + Math.round(chance * 100) + "%.", "#F87171");
    const ppos2 = SFB.safe("getPosition", () => api.getPosition(pid), null);
    if (ppos2) SFB.fxBurst([ppos2[0], ppos2[1] + 1, ppos2[2]], "pixel_puff_6", "#9CA3AF", 14);
  }
  if (SFB.frostMilestones) SFB.frostMilestones(pid, st);
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  if (SFB.updateHud) SFB.updateHud(pid);
  return true;
};

/* Free chest (Gun Shop, SFA): 2x Training Range for 10 min, 10 min cooldown. */
SFB.claimFreeChest = function (pid) {
  const st = SFB.loadState(pid);
  const now = SFB.now();
  const readyAt = (st.lastChestMs || 0) + SFB.cfg.freeChestCooldownSec * 1000;
  if (now < readyAt) {
    SFB.send(pid, "Free chest ready in " + Math.ceil((readyAt - now) / 60000) + " min.", "#F87171");
    return false;
  }
  st.lastChestMs = now;
  st.rangeBoostUntil = Math.max(st.rangeBoostUntil || 0, now + SFB.cfg.freeChestBoostSec * 1000);
  SFB.send(pid, "Free chest: 2x Training Range for 10 minutes!", "#4ADE80");
  SFB.sound(pid, "exp_levelup", 1);
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  if (SFB.updateHud) SFB.updateHud(pid);
  return true;
};

SFB.buyScaledEgg = function (pid) {
  const st = SFB.loadState(pid);
  if (st.instances.length >= SFB.cfg.backpackCap) {
    SFB.send(pid, "Backpack is full (1,000). Sell some brainrots first.", "#F87171");
    return false;
  }
  if (st.coins < SFB.cfg.scaledEggCost) {
    SFB.send(pid, "Need $" + SFB.fmt$(SFB.cfg.scaledEggCost - st.coins) + " more for a Scaled Egg.", "#F87171");
    return false;
  }
  SFB.addCoins(st, -SFB.cfg.scaledEggCost);
  const species = SFB.rngCore.scaledHatch();
  const inst = {
    uid: "i" + (++SFB.uid) + "_" + SFB.now(),
    speciesId: species.id, sizeId: "NORMAL", mutationId: "NONE",
    placed: false, // hatches into the backpack; Equip Best places it
  };
  st.instances.push(inst);
  const res = SFB.markSeen(st, species);
  for (const ev of res.events) {
    if (ev.type === "scaledTrail") SFB.send(pid, "SCALED INDEX COMPLETE — Scaled Trail unlocked (+18% Range)!", "#94A3B8");
  }
  SFB.send(pid, "Hatched " + species.name + "! Earns " + Math.round(species.incomePct * 100) + "% of your best pen animal (cannot be sold).", "#94A3B8");
  SFB.sound(pid, "magicAccent1", 1);
  SFB.saveState(pid);
  if (SFB.refreshPenClones) SFB.refreshPenClones(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  if (SFB.updateHud) SFB.updateHud(pid);
  return true;
};

SFB.doSellDuplicates = function (pid) {
  const st = SFB.loadState(pid);
  const r = SFB.sellBackpack(st, true);
  SFB.send(pid, r.sold > 0 ? "Sold " + r.sold + " duplicate(s) for +$" + SFB.fmt$(r.gained) + "." : "No backpack duplicates to sell.", r.sold > 0 ? "#4ADE80" : "#FFFFFF");
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  return r;
};

SFB.doSellAll = function (pid) {
  const st = SFB.loadState(pid);
  const r = SFB.sellBackpack(st, false);
  SFB.send(pid, r.sold > 0 ? "Sold " + r.sold + " brainrot(s) for +$" + SFB.fmt$(r.gained) + "." : "Backpack is empty (or only Scaled).", r.sold > 0 ? "#4ADE80" : "#FFFFFF");
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  return r;
};

SFB.doEquipBest = function (pid) {
  const st = SFB.loadState(pid);
  const inc = SFB.equipBest(st);
  SFB.send(pid, "Best equipped. Pen income: $" + SFB.fmt$(inc) + "/s", "#4ADE80");
  SFB.saveState(pid);
  if (SFB.refreshPenClones) SFB.refreshPenClones(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  if (SFB.updateHud) SFB.updateHud(pid);
  return inc;
};

/* Plaza NPC interactions (SFA safe-zone stations). Shops open via
 * api.openShop with toggle=false (AltAction repeats while held). */
SFB.claimGroup = function (pid) {
  const st = SFB.loadState(pid);
  if (st.groupClaimed) {
    SFB.send(pid, "Group reward already claimed — it was 2x Money + 2x Range for 10 minutes. Good hunting!", "#F87171");
    return false;
  }
  st.groupClaimed = true;
  const until = SFB.now() + 600000;
  st.moneyBoostUntil = Math.max(st.moneyBoostUntil || 0, until);
  st.rangeBoostUntil = Math.max(st.rangeBoostUntil || 0, until);
  SFB.saveState(pid);
  SFB.send(pid, "Group reward claimed: 2x Money + 2x Range for 10 minutes!", "#4ADE80");
  SFB.sound(pid, "cashRegister", 1);
  if (SFB.updateHud) SFB.updateHud(pid);
  return true;
};
SFB.hatchMysteryEgg = function (pid, st) {
  st = st || SFB.loadState(pid);
  const maxIdx = SFB.zoneById("circus").idx;
  const pool = SFB.species.filter((sp) => sp.kind === "mystery" && SFB.zoneById(sp.zone) && SFB.zoneById(sp.zone).idx <= maxIdx);
  if (!pool.length) return null;
  const sp = pool[Math.floor(SFB.rng() * pool.length)];
  const inst = {
    uid: "i" + (++SFB.uid) + "_" + SFB.now(),
    speciesId: sp.id,
    sizeId: SFB.rngCore.sizeRoll(1).id,
    mutationId: SFB.rngCore.mutationRoll(1, SFB.rng, false).id,
    placed: false,
  };
  st.instances.push(inst);
  SFB.markSeen(st, sp);
  const inc = SFB.rngCore.instanceIncome(inst);
  SFB.send(pid, "Mystery Egg hatched: " + sp.name + " ($" + SFB.fmt$(inc) + "/s)!", "#C09BF1");
  SFB.sound(pid, "exp_levelup", 1.1);
  if (SFB.updateHud) SFB.updateHud(pid);
  return inst;
};
SFB.claimGift = function (pid) {
  const st = SFB.loadState(pid);
  const today = new Date(SFB.now()).toISOString().slice(0, 10);
  if (st.giftDay === today) {
    SFB.sayDialogue(pid, "Ho ho! Today's gift is already unwrapped, hunter. GiftBot naps until tomorrow.", "GiftBot", "#F87171");
    return false;
  }
  st.giftDay = today;
  let line;
  if (SFB.rng() < 0.2) {
    const amt = 25 + Math.floor(SFB.rng() * 76);
    st.frostShards = (st.frostShards || 0) + amt;
    line = "GiftBot gifted you " + amt + " Frost Shards!";
  } else {
    const amt = Math.round((SFB.effectiveRange(st) * 10 + 1000) * (0.5 + SFB.rng()));
    SFB.addCoins(st, amt);
    line = "GiftBot gifted you $" + SFB.fmt$(amt) + "!";
  }
  SFB.saveState(pid);
  SFB.sayDialogue(pid, line + " Merry sniping!", "GiftBot", "#F87171");
  SFB.send(pid, line, "#F87171");
  SFB.sound(pid, "cashRegister", 1);
  if (SFB.updateHud) SFB.updateHud(pid);
  return true;
};
SFB.plazaNpcAction = function (pid, kind) {
  const st = SFB.loadState(pid);
  if (kind === "giftbot") { SFB.claimGift(pid); return; }
  if (kind === "gnome") {
    SFB.sayDialogue(pid, "FREE chest, shiny one! It refills over time — come back when it says ready. Hands off the gnome hat though. Oh — !group claims 10 min of 2x Money + 2x Range, free.", "Gnome", "#FACC15");
    SFB.sound(pid, "pickUp", 1.2);
    return;
  }
  if (kind === "guard") {
    const sz = SFB.zoneById("subzero");
    SFB.sayDialogue(pid, "Halt! The Glacier King's court lies ahead. " + SFB.fmt$(sz.gate) + " Range to pass — and " + SFB.fmt$(sz.stageCash) + " waits for the brave.", "Gate Knight", "#93C5FD");
    SFB.sound(pid, "snow1", 1);
    return;
  }
  if (kind === "guns") {
    SFB.sayDialogue(pid, "Fresh iron! The Sidekick's free, friend. Mind the first scoped shot — every catch grows your Luck dice.", "Gun Shop", "#FACC15");
    SFB.safe("openShop", () => { if (SFB.hasApi("openShop")) api.openShop(pid, false, SFB.CAT.guns, false); });
    SFB.sound(pid, "pickUp", 1.1);
  } else if (kind === "frost") {
    if (SFB.effectiveRange(st) < SFB.zoneById("snow").gate) {
      SFB.sayDialogue(pid, "The Frost Machine hums... reach Snow (50K Range) to use it. Hunt Frost Moths in Blizzards for shards!", "Yeti", "#BFEFFF");
    } else {
      SFB.safe("openShop", () => { if (SFB.hasApi("openShop")) api.openShop(pid, false, SFB.CAT.pen, false); });
      SFB.sayDialogue(pid, "Spend Frost Shards to freeze your best backpack brainrot. 30 tries earns the Blizzard Yeti!", "Yeti", "#BFEFFF");
    }
    SFB.sound(pid, "snow1", 1);
  } else if (kind === "bounty") {
    const q = SFB.rollQuestDay(st);
    let line = "Daily Bounties:";
    for (const d of SFB.questDefs(st)) {
      const done = (q.claimed || []).indexOf(d.id) >= 0;
      line += " " + d.label.split(" ").slice(0, 2).join(" ") + " " +
        Math.min(SFB.questProgress(st, d), d.target) + "/" + d.target + (done ? " ✓" : "") + " ·";
    }
    line += " All 3 complete: 2x Training + Mystery Egg! (!reroll once/day)";
    SFB.sayDialogue(pid, line, "Bounty Hunter", "#4ADE80");
    SFB.send(pid, "Bounties auto-pay on completion (!stats shows detail).", "#4ADE80");
    SFB.sound(pid, "cashRegister", 1);
  }
};

SFB.buyMysteryPass = function (pid) {
  const st = SFB.loadState(pid);
  if (st.mysteryBoost) { SFB.send(pid, "Mystery x5 Pass already owned.", "#FACC15"); return false; }
  if (st.coins < SFB.cfg.mysteryPassCost) { SFB.send(pid, "Need $" + SFB.fmt$(SFB.cfg.mysteryPassCost - st.coins) + " more for the Mystery x5 Pass.", "#F87171"); return false; }
  SFB.addCoins(st, -SFB.cfg.mysteryPassCost);
  st.mysteryBoost = true;
  SFB.send(pid, "Mystery x5 Pass active: 5x Mystery conversion chance!", "#FFE066");
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  return true;
};

SFB.buyExtraDie = function (pid, kind) {
  const st = SFB.loadState(pid);
  st.extraDice = st.extraDice || { v: 0, x: 0 };
  const cost = kind === "v" ? 250000000 : 5000000000;
  const name = kind === "v" ? "Void" : "Glitch";
  if (st.coins < cost) { SFB.send(pid, "Need $" + SFB.fmt$(cost - st.coins) + " more for a " + name + " Die.", "#F87171"); return false; }
  if ((st.extraDice.v + st.extraDice.x) >= 4) { SFB.send(pid, "Dice cap reached (8 total).", "#FACC15"); return false; }
  SFB.addCoins(st, -cost);
  st.extraDice[kind]++;
  SFB.send(pid, name + " Die added to your roll!", "#C084FC");
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  return true;
};

SFB.handleShopBought = function (pid, categoryKey, itemKey, userInput) {
  try {
    if (categoryKey === SFB.CAT.skins && itemKey === "skin") return SFB.setSkin(pid, userInput) ? true : false;
    if (categoryKey === SFB.CAT.guns && itemKey.indexOf("gun_") === 0) {
      return SFB.buyGun(pid, itemKey.slice(4)) ? true : false;
    }
    if (categoryKey === SFB.CAT.dummies && itemKey.indexOf("dummy_") === 0) {
      return SFB.buyNextDummy(pid) ? true : false;
    }
    if (categoryKey === SFB.CAT.pen && itemKey === "equip_best") { SFB.doEquipBest(pid); return true; }
    if (categoryKey === SFB.CAT.pen && itemKey === "buy_farm") return SFB.buyFarmLevel(pid) ? true : false;
    if (categoryKey === SFB.CAT.pen && itemKey === "scaled_egg") return SFB.buyScaledEgg(pid) ? true : false;
    if (categoryKey === SFB.CAT.pen && itemKey === "mystery_pass") return SFB.buyMysteryPass(pid) ? true : false;
    if (categoryKey === SFB.CAT.guns && itemKey === "free_chest") return SFB.claimFreeChest(pid) ? true : false;
    if (categoryKey === SFB.CAT.dummies && itemKey === "die_void") return SFB.buyExtraDie(pid, "v") ? true : false;
    if (categoryKey === SFB.CAT.dummies && itemKey === "die_glitch") return SFB.buyExtraDie(pid, "x") ? true : false;
    if (categoryKey === SFB.CAT.pen && itemKey.indexOf("frost_") === 0) return SFB.frostAttempt(pid, itemKey.slice(6)) ? true : false;
    if (categoryKey === SFB.CAT.sell && itemKey === "sell_duplicates") { SFB.doSellDuplicates(pid); return true; }
    if (categoryKey === SFB.CAT.sell && itemKey === "sell_all") { SFB.doSellAll(pid); return true; }
  } catch (e) { SFB.lastError = "handleShopBought:" + e.message; }
  return false;
};
