/* Capture flow: dummy training + beast sniping (SFA mechanics).
 * - Training: manual dummy hits, plus AFK auto-fire every 0.5s while the
 *   player stands on their dummy circle (SFA training circle).
 * - Reach: the beast's zone Range gate must be <= your effective Range
 *   (base Range x trail bonuses). Bloxd projectile travel still applies.
 * - Catch: the beast you hit IS the species (wild spawns are odds-weighted).
 *   Gun dice multiply into Luck; size odds scale with luck^0.3, mutation
 *   odds with luck^0.07; Mystery conversion also improves with luck.
 * Hook mirrors C0NVICT: onPlayerDamagingMob may return "preventDamage". */
SFB.lastTooFarAt = new Map(); // pid -> tickCount (chat throttle)
SFB._upperHideAt = new Map(); // pid -> tickCount to clear middleTextUpper

/* SFA catch card: big centre-screen name flash for notable catches. */
SFB._setUpperText = function (pid, text, color) {
  SFB.safe("catchCard", () => {
    if (SFB.hasApi("setClientOption")) {
      api.setClientOption(pid, "middleTextUpper", { str: text, style: { color: color || "#FFFFFF", fontWeight: "bold" } });
    }
  });
};
SFB.showCatchCard = function (pid, text, color) {
  SFB._setUpperText(pid, text, color);
  SFB._upperHideAt.set(pid, SFB.tickCount + 55); // ~2.75s at 20tps
};
/* Dice-roll animation (frames: golden dice row cycling under a Luck
 * xN total, then the reveal card). Bloxd has no overlay animation
 * API, so the card slot cycles faces for ~1s, then settles on the
 * final card. The capture itself already resolved at shot time. */
SFB._catchAnims = new Map();
SFB.playCatchAnim = function (pid, dice, finalText, color, oddsText) {
  const rolls = (dice && dice.rolls) || [1];
  const dur = Math.min(34, 14 + rolls.length * 4);
  SFB._catchAnims.set(pid, { start: SFB.tickCount, dur: dur, rolls: rolls.slice(), finalText: finalText, color: color, oddsText: oddsText || "", faceAt: -1, done: false });
  SFB._upperHideAt.set(pid, SFB.tickCount + dur + 70);
  SFB.catchAnimTick();
};
SFB.catchAnimTick = function () {
  if (!SFB._catchAnims.size) return;
  for (const [pid, a] of Array.from(SFB._catchAnims.entries())) {
    const el = SFB.tickCount - a.start;
    if (el >= a.dur) {
      if (!a.done) { a.done = true; SFB._setUpperText(pid, a.finalText, a.color); }
      if (el >= a.dur + 70) SFB._catchAnims.delete(pid);
      continue;
    }
    const phase = Math.floor(el / 4);
    if (phase !== a.faceAt) {
      a.faceAt = phase;
      const faces = a.rolls.map(() => 1 + Math.floor(SFB.rng() * 6));
      const prod = faces.reduce((m, f) => m * f, 1);
      SFB._setUpperText(pid, "\u{1F3B2} " + faces.join(" \u00B7 ") + "\nLuck \u00D7" + SFB.fmt(prod) + (a.oddsText ? "\n[" + a.oddsText + "]" : ""), "#FFD34D");
    }
  }
};
SFB._autoTrainCount = new Map(); // pid -> hits since last summary

SFB.trainDummy = function (pid, slot, opts) {
  opts = opts || {};
  const st = SFB.loadState(pid);
  const dummy = SFB.cfg.dummies[st.dummyLvl] || SFB.cfg.dummies[0];
  const gain = dummy.gain * (SFB.rangeBoostActive(st) ? 2 : 1);
  const effBefore = SFB.effectiveRange(st);
  st.range += gain;
  st.stats.dummyHits++;
  const q = SFB.rollQuestDay(st);
  q.shots++;
  const effAfter = SFB.effectiveRange(st);
  if (!opts.auto) {
    SFB.send(pid, "+" + SFB.fmt(gain) + " Range (" + SFB.fmtRange(st.range) + ")", "#4ADE80");
    const penM = SFB.cfg.pens[slot];
    if (penM) SFB.fxBurst(penM.dummy, "glint", "#FFFFFF", 6);
  } else {
    const n = (SFB._autoTrainCount.get(pid) || 0) + 1;
    SFB._autoTrainCount.set(pid, n);
    if (n >= 20) {
      SFB._autoTrainCount.set(pid, 0);
      SFB.send(pid, "Training +" + SFB.fmt(gain * 20) + " Range (" + SFB.fmtRange(st.range) + ")", "#4ADE80");
    }
  }
  const nz = SFB.nextZone(st);
  if (nz && effBefore < nz.gate && effAfter >= nz.gate) {
    SFB.send(pid, nz.name + " unlocked! Beasts within " + SFB.fmt(nz.gate) + " Range are in reach.", "#FACC15");
    SFB.sound(pid, "levelup", 1);
    const pen = SFB.cfg.pens[slot];
    if (pen) {
      SFB.fx(pen.dummy, "whiteFirecrackerSmall");
      SFB.fxBurst(pen.dummy, "glint", nz.tint, 28);
    }
    if (SFB.sayDialogue) SFB.sayDialogue(pid, nz.name + " is now in reach — " + SFB.fmt(nz.gate) + " Range!", "NEW AREA", nz.tint);
  }
  if (SFB.tickCount % 5 === 0) SFB.saveState(pid);
  if (SFB.checkQuests) SFB.checkQuests(pid, st);
  if (SFB.updateHud) SFB.updateHud(pid);
};

/* AFK training: stand on the dummy circle and auto-fire every 0.5s (SFA). */
/* SFA tap boost: tapping (AltAction) inside the training circle doubles
 * the auto-fire speed for 1.5s, 2.5s cooldown. Base cadence is one shot
 * every 0.5s (10 ticks) — the AFK station timer, separate from lane shots. */
SFB._lastTrainTick = new Map();
SFB._tapUntil = new Map();
SFB._tapCooldownUntil = new Map();
SFB.tapTrain = function (pid) {
  const slot = SFB.penByPlayer.get(pid);
  if (slot === undefined || slot < 0) return false;
  const now = SFB.tickCount;
  if ((SFB._tapCooldownUntil.get(pid) || 0) > now) return false;
  const pos = SFB.safe("getPosition", () => api.getPosition(pid), null);
  if (!pos) return false;
  if (SFB.dist(pos, SFB.cfg.pens[slot].dummy) > SFB.cfg.autoTrainRadius) return false;
  SFB._tapUntil.set(pid, now + 30);
  SFB._tapCooldownUntil.set(pid, now + 50);
  SFB.sound(pid, "pickUp", 1.4);
  return true;
};
SFB.autoTrainStep = function (pid) {
  const slot = SFB.penByPlayer.get(pid);
  if (slot === undefined || slot < 0) return;
  const pen = SFB.cfg.pens[slot];
  const pos = SFB.safe("getPosition", () => api.getPosition(pid), null);
  if (!pos) return;
  if (SFB.dist(pos, pen.dummy) <= SFB.cfg.autoTrainRadius) {
    // SFA lock-on: your avatar turns to face the dummy while in the circle
    // (continuous — independent of the shot cadence below).
    const dx = pen.dummy[0] - pos[0], dz = pen.dummy[2] - pos[2];
    const len = Math.hypot(dx, dz);
    if (len > 0.05) {
      SFB.safe("faceDummy", () => {
        if (SFB.hasApi("setCameraDirection")) api.setCameraDirection(pid, [dx / len, 0, dz / len]);
      });
    }
    const now = SFB.tickCount;
    const tapped = (SFB._tapUntil.get(pid) || 0) > now;
    const interval = tapped ? 5 : (SFB.cfg.autoTrainIntervalTicks || 10);
    if (now - (SFB._lastTrainTick.get(pid) ?? -999) < interval) return;
    SFB._lastTrainTick.set(pid, now);
    SFB.trainDummy(pid, slot, { auto: true });
  }
};

SFB.doCapture = function (pid, beast) {
  const st = SFB.loadState(pid);
  const gun = SFB.gunById(st.gunId);
  const dice = SFB.rngCore.diceRoll(gun, null, st.extraDice);
  const luck = dice.product; // gun Luck (still drives Mystery conversion)
  let luckyNote = "";
  let useLucky = false;
  if ((st.luckySnipes || 0) > 0) {
    // SFA Lucky Snipe: fixed tables guaranteeing >=Gold and >=Huge.
    st.luckySnipes--;
    useLucky = true;
    luckyNote = " LUCKY SNIPE";
  }
  let species = SFB.speciesById[beast.speciesId] || SFB.pickWildSpecies(beast.zoneId);

  // Mystery conversion (SFA): effective odds = base odds / sizeLuck +
  // base odds / mutationLuck, combined.
  const mystery = SFB.mysteryOf(beast.zoneId);
  let isMystery = false;
  if (mystery && species.kind !== "mystery") {
    const fS = SFB.rngCore.sizeLuckFactor(luck);
    const fM = SFB.rngCore.mutationLuckFactor(luck);
    const mOdds = mystery.odds / (st.mysteryBoost ? 5 : 1); // SFA Mystery x5 pass
    const p = 1 - (1 - Math.min(1, fS / mOdds)) * (1 - Math.min(1, fM / mOdds));
    if (SFB.rng() < p) { species = mystery; isMystery = true; }
  }

  const size = useLucky ? SFB.rngCore.luckySizeRoll() : SFB.rngCore.sizeRoll(luck);
  const mutation = useLucky ? SFB.rngCore.luckyMutationRoll()
    : SFB.rngCore.mutationRoll(luck, SFB.rng, SFB.goldenSunActive());
  const inst = {
    uid: "i" + (++SFB.uid) + "_" + SFB.now(),
    speciesId: species.id, sizeId: size.id, mutationId: mutation.id,
    placed: false,
  };
  const inc = SFB.rngCore.instanceIncome(inst);
  st.stats.captures++;
  if (inc > (st.stats.bestCatch || 0)) st.stats.bestCatch = inc; // LUCKIEST CATCH board
  const q = SFB.rollQuestDay(st);
  q.captures++;
  q.zoneCaps = q.zoneCaps || {};
  q.zoneCaps[beast.zoneId] = (q.zoneCaps[beast.zoneId] || 0) + 1;
  if (SFB._bigSizeIdx === undefined) SFB._bigSizeIdx = SFB.cfg.sizes.findIndex((sz) => sz.id === "HUGE");
  if (SFB._bigSizeIdx >= 0 && SFB.cfg.sizes.findIndex((sz) => sz.id === size.id) >= SFB._bigSizeIdx) q.big = (q.big || 0) + 1;

  // Index first (counts even if the backpack is full and it auto-sells).
  const seenRes = SFB.markSeen(st, species);
  for (const ev of seenRes.events) {
    if (ev.type === "zoneTrail") {
      const zn = SFB.zoneById(ev.zoneId);
      SFB.send(pid, "INDEX COMPLETE: " + zn.name + " — " + zn.trailName + " unlocked (+" + zn.trailPct + "% " + (zn.trailKind === "cash" ? "Cash" : "Range") + ")!", "#FACC15");
      SFB.sound(pid, "exp_levelup", 1);
    } else if (ev.type === "mysticTrail") {
      SFB.send(pid, "MYSTERY INDEX COMPLETE — Mystic Trail unlocked (+20% income)!", "#FFE066");
      SFB.broadcast("A hunter completed the Mystery Index and earned the Mystic Trail!", "#FFE066");
    } else if (ev.type === "scaledTrail") {
      SFB.send(pid, "SCALED INDEX COMPLETE — Scaled Trail unlocked (+18% Range)!", "#94A3B8");
    }
  }

  // SFA: catches land in the BACKPACK; Equip Best (or PICK UP) places them.
  let stored = true;
  if (st.instances.length >= SFB.cfg.backpackCap) {
    stored = false;
    const gained = SFB.rngCore.sellValue(inst);
    SFB.addCoins(st, gained);
    SFB.send(pid, "Backpack full (1,000) — sold " + species.name + " for $" + SFB.fmt$(gained) + ".", "#FACC15");
  } else {
    inst.placed = false;
    st.instances.push(inst);
  }

  const sizeTxt = size.id !== "NORMAL" ? size.label + " " : "";
  const mutTxt = mutation.id !== "NONE" ? mutation.label + " " : "";
  SFB.send(pid, "Luck x" + SFB.fmt(luck) + " → " + mutTxt + sizeTxt + species.name +
    " [" + SFB.fmtChance(species.odds) + "] — $" + SFB.fmt$(inc) + "/s" +
    (isMystery ? " MYSTERY!" : "") + (luckyNote ? " [LUCKY SNIPE]" : "") +
    (stored ? " (backpack — Equip Best places it)" : ""), SFB.rarityColor(species.rarity));
  const rareTier = ["Secret", "Ancient", "Divine", "Ethereal", "Cosmic", "Eternal", "Mystery"].indexOf(species.rarity) >= 0;
  const divineTier = ["Divine", "Ethereal", "Cosmic", "Eternal", "Mystery"].indexOf(species.rarity) >= 0;
  const bigMoment = divineTier || size.id === "TITANIC" || mutation.id === "FROST";
  // SFA catch card for notable catches (mutations, big sizes, shiny rarities).
  { // Frame layout (GOLD WEREWOLF still): NAME / Rarity / +$X/s / SIZE,
    // preceded by the dice-roll animation. Size is NOT in the title.
    let card = ((mutation.id !== "NONE" ? mutation.label + " " : "") + species.name).toUpperCase();
    card += "\n" + species.rarity;
    card += "\n+$" + SFB.fmt$(inc) + "/s";
    if (size.id !== "NORMAL") card += "\n" + size.label;
    if (mutation.id !== "NONE" || size.mult >= 5 || divineTier)
      card += "\n\u{1F3B2} " + dice.rolls.join(" \u00D7 ") + " \u2192 Luck \u00D7" + SFB.fmt(dice.product);
    SFB.playCatchAnim(pid, dice, card, mutation.tint || SFB.rarityColor(species.rarity), SFB.fmtChance(species.odds));
  }

  // --- catch celebration FX ---
  const catchPos = SFB.safe("getPosition", () => api.getPosition(beast.mobId), null) ||
    SFB.bandTarget(SFB.zoneById(beast.zoneId), beast.laneZ);
  SFB.fx(catchPos, "mobCatch");
  if (mutation.id !== "NONE" || size.mult >= 5) {
    SFB.fxBurst(catchPos, "glint", mutation.tint || SFB.rarityColor(species.rarity),
      bigMoment ? 48 : 26);
  }
  if (bigMoment) {
    const fc = {
      NONE: "defaultFirecrackerLarge", SILVER: "lightGrayFirecrackerLarge",
      GOLD: "yellowFirecrackerLarge", RUBY: "redFirecrackerLarge",
      RAINBOW: "magentaFirecrackerLarge", FROST: "lightBlueFirecrackerLarge",
    }[mutation.id] || "defaultFirecrackerLarge";
    SFB.fx(catchPos, fc);
    SFB.sound(pid, "Epic1", 1);
  } else if (rareTier || mutation.id === "RAINBOW") {
    SFB.sound(pid, "Epic2", 1);
  } else if (mutation.id !== "NONE") {
    SFB.sound(pid, "magicAccent2", 1);
  } else {
    SFB.sound(pid, "exp_collect", 1);
  }
  if (isMystery) {
    const pname = SFB.safe("getEntityName", () => api.getEntityName(pid), "Someone");
    SFB.broadcast("MYSTERY! " + pname + " caught " + species.name + " [" + SFB.fmtChance(species.odds) + "]!", "#FFE066");
  } else if (bigMoment) {
    const pname = SFB.safe("getEntityName", () => api.getEntityName(pid), "Someone");
    SFB.broadcast(pname + " caught " + mutTxt + sizeTxt + species.name + " — $" + SFB.fmt$(inc) + "/s!", "#FFE066");
  }
  SFB.checkQuests(pid, st);
  SFB.saveState(pid);
  if (SFB.refreshPenClones) SFB.refreshPenClones(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  if (SFB.updateHud) SFB.updateHud(pid);
  return { species, size, mutation, dice, inst };
};

/* Main damage hook. Returns damage value or "preventDamage". */
SFB.handleDamagingMob = function (pid, mobId, damageDealt, withItem) {
  if (SFB.dummies.has(mobId)) {
    SFB.trainDummy(pid, SFB.dummies.get(mobId));
    return damageDealt;
  }
  if (SFB.cloneOwner.has(mobId)) return "preventDamage"; // pen displays are not targets
  const beast = SFB.beasts.get(mobId);
  if (!beast || beast.captured) return damageDealt;

  const st = SFB.loadState(pid);
  const zone = SFB.zoneById(beast.zoneId);
  const eff = SFB.effectiveRange(st);
  if (eff < zone.gate) {
    const last = SFB.lastTooFarAt.get(pid) || -9999;
    if (SFB.tickCount - last > 40) {
      SFB.lastTooFarAt.set(pid, SFB.tickCount);
      SFB.send(pid, "TOO FAR — " + zone.name + " needs " + SFB.fmt(zone.gate) + " Range (you have " + SFB.fmt(eff) + ")", "#F87171");
    }
    return "preventDamage";
  }

  beast.captured = true;
  SFB.doCapture(pid, beast);
  SFB.despawnBeast(mobId);
  return damageDealt;
};

/* Death cleanup: uncaught beasts and shot pen-clones just disappear;
 * clones are reconciled back on the next refresh pass. */
SFB.handleKilledMob = function (pid, mobId) {
  if (SFB.moths && SFB.moths.has(mobId)) {
    const moth = SFB.moths.get(mobId);
    SFB.moths.delete(mobId);
    const st = SFB.loadState(pid);
    const drop = SFB.mothDrop(moth.variant);
    st.frostShards = (st.frostShards || 0) + drop;
    const v = SFB.MOTH_VARIANTS[moth.variant] || SFB.MOTH_VARIANTS.NORMAL;
    const mothPos = SFB.safe("getPosition", () => api.getPosition(mobId), null);
    if (mothPos) SFB.fxBurst(mothPos, "glint", v.tint || "#BFEFFF", moth.variant === "NORMAL" ? 16 : 30);
    SFB.send(pid, "+" + drop.toLocaleString() + " Frost Shards (" + v.label + "Frost Moth) - total " + st.frostShards.toLocaleString() + ".", "#BFEFFF");
    SFB.sound(pid, "coinsDrop", moth.variant === "RAINBOW" ? 1.5 : 1.1);
    SFB.saveState(pid);
    if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
    if (SFB.updateHud) SFB.updateHud(pid);
    return;
  }
  if (SFB.beasts.has(mobId) && !SFB.beasts.get(mobId).captured) {
    SFB.despawnBeast(mobId);
  }
  if (SFB.cloneOwner.has(mobId)) {
    const owner = SFB.cloneOwner.get(mobId);
    SFB.cloneOwner.delete(mobId);
    if (SFB.cloneHome) SFB.cloneHome.delete(mobId);
    const mine = SFB.clones.get(owner);
    if (mine) for (const [uid, mid] of Array.from(mine.entries())) if (mid === mobId) mine.delete(uid);
  }
};
