/* Pure capture math — dice x pity x event, adapted from Aura RNG's tested
 * module (aura-RNG/src/core/rng.js + pricing.js). No api calls here.
 * Gun dice product feeds rollAura's upgradeLuckMultiplier slot 1:1. */
SFB.rngCore = {};

/* One die. normal: d6. golden: d6 rerolling 1s once. rainbow: d6 x2. */
SFB.rngCore.rollDie = function (type, rng) {
  rng = rng || SFB.rng;
  let v = 1 + Math.floor(rng() * 6);
  if (type === "golden" && v === 1) v = 1 + Math.floor(rng() * 6);
  if (type === "rainbow") v = v * 2;
  return Math.max(1, v);
};

/* Returns { rolls:[..], product } — Roblox multiplies the dice faces. */
SFB.rngCore.diceRoll = function (gun, rng) {
  const rolls = (gun.dice || ["normal"]).map((t) => SFB.rngCore.rollDie(t, rng));
  let product = 1;
  for (const r of rolls) product *= r;
  return { rolls, product: Math.max(1, Math.min(SFB.cfg.diceLuckCap, product)) };
};

/* effectiveLuck = pity x event x dice (Aura RNG computeEffectiveLuck). */
SFB.rngCore.effectiveLuck = function (luckStacks, diceProduct, eventMult) {
  const cfg = SFB.cfg;
  const stacks = Math.max(0, Math.min(cfg.maxLuckStacks, Number(luckStacks) || 0));
  const pityMult = 1 + stacks * cfg.luckPerStackBonus;
  const ev = Math.max(0.1, Number(eventMult) || 1);
  const dice = Math.max(1, Number(diceProduct) || 1);
  return Math.round(pityMult * ev * dice * 100) / 100;
};

/* Roll a capture from a zone pool. Rarest-first scan, exact 1/chance at
 * luck 1; luck boosts chance>=50 entries in full, commons at quarter rate
 * (Aura RNG rollAura semantics). Returns { species, effectiveLuck }. */
SFB.rngCore.captureRoll = function (pool, luckStacks, diceProduct, rng, eventMult) {
  rng = rng || SFB.rng;
  const eff = SFB.rngCore.effectiveLuck(luckStacks, diceProduct, eventMult || 1);
  const sorted = pool.slice().sort((a, b) => b.chance - a.chance);
  for (const sp of sorted) {
    const applyLuck = sp.chance >= SFB.cfg.pityThresholdChance
      ? eff
      : 1 + (eff - 1) * 0.25;
    const adjusted = Math.max(1.5, sp.chance / Math.max(0.1, applyLuck));
    if (rng() < 1 / adjusted) return { species: sp, effectiveLuck: eff };
  }
  return { species: sorted[sorted.length - 1], effectiveLuck: eff };
};

/* Pity: +1 stack per low capture, reset on a 50+ capture (Aura RNG). */
SFB.rngCore.nextPity = function (stacks, species) {
  if (species && species.chance >= SFB.cfg.pityThresholdChance) return 0;
  return Math.min(SFB.cfg.maxLuckStacks, (Number(stacks) || 0) + 1);
};

SFB.rngCore.sizeForLuck = function (effectiveLuck) {
  let cur = SFB.cfg.sizes[0];
  for (const s of SFB.cfg.sizes) if (effectiveLuck >= s.minLuck) cur = s;
  return cur;
};

SFB.rngCore.rollMutation = function (rng) {
  rng = rng || SFB.rng;
  const r = rng();
  if (r < SFB.cfg.mutationRainbowChance) return SFB.cfg.mutations[2];
  if (r < SFB.cfg.mutationGoldChance) return SFB.cfg.mutations[1];
  return SFB.cfg.mutations[0];
};

/* Sell value: max(2, round(4 * chance^0.85)) — Aura RNG pricing.js. */
SFB.rngCore.sellValue = function (chance) {
  const c = Math.max(1, Number(chance) || 1);
  return Math.max(SFB.cfg.minSellValue, Math.round(SFB.cfg.sellBaseFactor * Math.pow(c, SFB.cfg.sellExponent)));
};

SFB.rngCore.instanceValue = function (species, size, mutation) {
  return Math.max(1, Math.round(SFB.rngCore.sellValue(species.chance) * (size ? size.mult : 1) * (mutation ? mutation.mult : 1)));
};

SFB.rngCore.instanceIncome = function (species, size, mutation) {
  return SFB.rngCore.instanceValue(species, size, mutation) / SFB.cfg.incomeDivisor;
};

SFB.rngCore.sizeById = function (id) {
  return SFB.cfg.sizes.find((s) => s.id === id) || SFB.cfg.sizes[0];
};
SFB.rngCore.mutationById = function (id) {
  return SFB.cfg.mutations.find((m) => m.id === id) || SFB.cfg.mutations[0];
};
