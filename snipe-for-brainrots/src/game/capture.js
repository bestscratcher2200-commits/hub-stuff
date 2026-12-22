/* Capture flow: dummy training + beast sniping.
 * Hook mirrors C0NVICT: onPlayerDamagingMob(playerId, mobId, damageDealt,
 * withItem, damagerDbId) may return "preventDamage" or a damage number.
 * "preventDamage" is our Too-Far gate (docs-verified in CALLBACKS.md). */
SFB.lastTooFarAt = new Map(); // pid -> tickCount (chat throttle)

SFB.trainDummy = function (pid, slot) {
  const st = SFB.loadState(pid);
  const dummy = SFB.cfg.dummies[st.dummyLvl] || SFB.cfg.dummies[0];
  st.range += dummy.gain;
  st.stats.dummyHits++;
  SFB.send(pid, "+" + dummy.gain + " Range (" + SFB.fmt(st.range) + ")", "#4ADE80");
  const nz = SFB.nextZone(st);
  if (nz && st.range >= nz.gate && st.range - dummy.gain < nz.gate) {
    SFB.send(pid, nz.name + " lane unlocked! Beasts within " + nz.gate + " blocks are in reach.", "#FACC15");
    SFB.sound(pid, "exp_levelup", 1);
  }
  if (SFB.tickCount % 5 === 0) SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  if (SFB.updateHud) SFB.updateHud(pid);
};

SFB.doCapture = function (pid, beast, dist) {
  const st = SFB.loadState(pid);
  const gun = SFB.gunById(st.gunId);
  const dice = SFB.rngCore.diceRoll(gun);
  const perfect = dist >= st.range * 0.8;
  const diceForLuck = Math.min(SFB.cfg.diceLuckCap, dice.product * (perfect ? 2 : 1));
  const pool = SFB.zonePool(beast.zoneId);
  const rolled = SFB.rngCore.captureRoll(pool, st.luckStacks, diceForLuck);
  const species = rolled.species;
  const size = SFB.rngCore.sizeForLuck(rolled.effectiveLuck);
  const mutation = SFB.rngCore.rollMutation();

  st.luckStacks = SFB.rngCore.nextPity(st.luckStacks, species);
  const inst = {
    uid: "i" + (++SFB.uid) + "_" + SFB.now(),
    speciesId: species.id, sizeId: size.id, mutationId: mutation.id,
    placed: false,
  };
  const placedCount = st.instances.filter((x) => x.placed).length;
  inst.placed = placedCount < st.penSlots;
  st.instances.push(inst);

  st.stats.captures++;
  if (perfect) st.stats.perfects++;
  if (dist > st.stats.bestLongshot) st.stats.bestLongshot = Math.floor(dist);
  const q = SFB.rollQuestDay(st);
  q.captures++;
  if (perfect) q.perfects++;
  if (dist >= 150) q.longshots++;

  const tier = SFB.tierOf(species.chance);
  SFB.send(pid, "Dice [" + dice.rolls.join(", ") + "] Luck x" + SFB.fmt(dice.product) +
    (perfect ? " PERFECT SHOT x2" : "") + " -> " + species.name +
    " [" + SFB.fmtChance(species.chance) + "] " + tier.label +
    (size.id !== "NORMAL" ? " " + size.id : "") +
    (mutation.id !== "NONE" ? " " + mutation.id : "") +
    " | " + SFB.fmt(SFB.rngCore.instanceIncome(species, size, mutation)) + " coins/s" +
    (inst.placed ? " (pen)" : " (backpack)"), tier.color);
  SFB.sound(pid, tier.id === "common" || tier.id === "uncommon" ? "exp_collect" : "magicAccent1", 1);
  if (species.chance >= 200) {
    const pname = SFB.safe("getEntityName", () => api.getEntityName(pid), "Someone");
    SFB.broadcast(pname + " captured " + species.name + " [" + SFB.fmtChance(species.chance) + "]!", tier.color);
  }
  SFB.checkQuests(pid, st);
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  if (SFB.updateHud) SFB.updateHud(pid);
  return { species, size, mutation, dice, perfect };
};

/* Main damage hook. Returns damage value to apply (0 = blocked). */
SFB.handleDamagingMob = function (pid, mobId, damageDealt, withItem) {
  // Training dummy?
  if (SFB.dummies.has(mobId)) {
    SFB.trainDummy(pid, SFB.dummies.get(mobId));
    return damageDealt;
  }
  const beast = SFB.beasts.get(mobId);
  if (!beast || beast.captured) return damageDealt;

  const st = SFB.loadState(pid);
  const ppos = SFB.safe("getPosition", () => api.getPosition(pid), null);
  const bpos = SFB.safe("getPosition", () => api.getPosition(mobId), null);
  if (!ppos || !bpos) return damageDealt;
  const dist = SFB.dist(ppos, bpos);

  if (dist > st.range) {
    const last = SFB.lastTooFarAt.get(pid) || -9999;
    if (SFB.tickCount - last > 40) {
      SFB.lastTooFarAt.set(pid, SFB.tickCount);
      const nz = SFB.nextZone(st);
      SFB.send(pid, "TOO FAR — Range " + SFB.fmt(st.range) + (nz ? " (next: " + nz.name + " at " + nz.gate + ")" : ""), "#F87171");
    }
    // Docs-verified (CALLBACKS.md): "preventDamage" stops the hit entirely;
    // a numeric 0 would deal 0 damage but could still knock/aggro the beast.
    return "preventDamage";
  }

  beast.captured = true;
  SFB.doCapture(pid, beast, dist);
  SFB.despawnBeast(mobId);
  return damageDealt;
};

/* Death cleanup: if a beast dies without capture (environment, other mob),
 * just forget it. Capture is decided in the damaging hook above. */
SFB.handleKilledMob = function (pid, mobId) {
  if (SFB.beasts.has(mobId) && !SFB.beasts.get(mobId).captured) {
    SFB.despawnBeast(mobId);
  }
};

/* Offline income on join + online accrual. Called with elapsed seconds. */
SFB.accrueIncome = function (pid, st, seconds, rate) {
  const inc = SFB.penIncome(st) * seconds * (rate || 1);
  if (inc >= 1) SFB.addCoins(st, Math.floor(inc));
  return Math.floor(inc);
};
