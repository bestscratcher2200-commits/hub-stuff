/* Pure capture math — SFA formulas (Dec 2026 guides/wiki):
 * - Dice: five types roll UNIFORM faces (Normal 1-6, Golden 2-6, Rainbow
 *   3-6, Void 4-6, Glitch 5-6). Luck = product of all faces.
 * - Species: rarest-first "1 in X" scan over the zone pool. Luck does not
 *   change zone-species odds; it improves Mystery odds (Mystery Eggs).
 * - Size: base odds divide by luck^0.3. Mutation: divide by luck^0.07.
 * - Income: round(baseIncome x sizeMult x mutationMult), then boosts.
 * No api calls here. */
SFB.rngCore = {};

const DIE_MIN = { n: 1, g: 2, r: 3, v: 4, x: 5, normal: 1, golden: 2, rainbow: 3, void: 4, glitch: 5 };
SFB.rngCore.dieMin = function (type) {
  const k = String(type || "n").toLowerCase();
  return DIE_MIN[k] !== undefined ? DIE_MIN[k] : 1;
};
SFB.rngCore.rollDie = function (type, rng) {
  rng = rng || SFB.rng;
  const min = SFB.rngCore.dieMin(type);
  return min + Math.floor(rng() * (7 - min));
};
SFB.rngCore.diceRoll = function (gun, rng, extras) {
  let dice = (gun.dice || ["n"]).slice();
  // Shop dice (SFA store sells Void/Glitch dice; coins adaptation here):
  // extra dice join the roll, total capped at 8 (wiki dice cap).
  if (extras) {
    const add = [];
    for (let i = 0; i < (extras.v || 0); i++) add.push("v");
    for (let i = 0; i < (extras.x || 0); i++) add.push("x");
    dice = dice.concat(add).slice(0, 8);
  }
  const rolls = dice.map((t) => SFB.rngCore.rollDie(t, rng));
  let product = 1;
  for (const r of rolls) product *= r;
  return { rolls, product: Math.max(1, product), luck: Math.max(1, product) };
};
SFB.rngCore.diceLabel = function (gun) {
  const names = { n: "Normal", g: "Golden", r: "Rainbow", v: "Void", x: "Glitch" };
  const counts = {};
  for (const d of gun.dice || []) counts[d] = (counts[d] || 0) + 1;
  return Object.keys(counts).map((d) => counts[d] + "x " + (names[d] || d)).join(" + ");
};

SFB.rngCore.sizeLuckFactor = function (luck) {
  return Math.pow(Math.max(1, Number(luck) || 1), 0.3);
};
SFB.rngCore.mutationLuckFactor = function (luck) {
  return Math.pow(Math.max(1, Number(luck) || 1), 0.07);
};

/* Wild species are odds-weighted at spawn (SFB.pickWildSpecies in
 * beasts.js); the beast you hit is the species you catch. Mystery
 * conversion odds use sizeLuckFactor (see capture.js). */

/* Size roll: rarest-first, odds divide by luck^0.3. */
SFB.rngCore.sizeRoll = function (luck, rng) {
  rng = rng || SFB.rng;
  const f = SFB.rngCore.sizeLuckFactor(luck);
  for (let i = SFB.cfg.sizes.length - 1; i >= 1; i--) {
    const s = SFB.cfg.sizes[i];
    if (rng() < Math.min(1, f / s.baseOdds)) return s;
  }
  return SFB.cfg.sizes[0];
};

/* Mutation roll: rarest-first (Rainbow..Silver), odds divide by luck^0.07.
 * Golden Sun (SFA): effective luck x50 AND at least half of catches land
 * Gold or better — sub-Gold results bump up 55% of the time (re-rolled
 * among Gold+ tiers). Frost never rolls from guns. */
SFB.rngCore.mutationRoll = function (luck, rng, goldenSun) {
  rng = rng || SFB.rng;
  const eff = (Number(luck) || 1) * (goldenSun ? SFB.cfg.goldenSunMutationLuckMult : 1);
  const f = SFB.rngCore.mutationLuckFactor(eff);
  const scan = function (ids) {
    for (const id of ids) {
      const m = SFB.rngCore.mutationById(id);
      if (rng() < Math.min(1, f / m.baseOdds)) return m;
    }
    return null;
  };
  const rolled = scan(["RAINBOW", "RUBY", "GOLD", "SILVER"]) || SFB.rngCore.mutationById("NONE");
  if (goldenSun && (rolled.id === "NONE" || rolled.id === "SILVER") && rng() < 0.55) {
    return scan(["RAINBOW", "RUBY", "GOLD"]) || SFB.rngCore.mutationById("GOLD");
  }
  return rolled;
};

/* Scaled egg hatch: independent table, luck does not apply (SFA). */
SFB.rngCore.scaledHatch = function (rng) {
  rng = rng || SFB.rng;
  let acc = 0;
  for (const sp of SFB.species) {
    if (sp.kind !== "scaled") continue;
    acc += sp.hatchChance;
    if (rng() <= acc) return sp;
  }
  return SFB.species.find((s) => s.id === "geco_educato");
};

SFB.rngCore.sizeById = function (id) {
  return SFB.cfg.sizes.find((s) => s.id === id) || SFB.cfg.sizes[0];
};
SFB.rngCore.mutationById = function (id) {
  return SFB.cfg.mutations.find((m) => m.id === id) || SFB.cfg.mutations[0];
};

/* SFA income: round(base x size x mutation); boosts applied by state. */
/* SFA income stacking is ADDITIVE (verified against in-game catch cards,
 * e.g. Rainbow Titanic Antenna Elk $63.7Qa = 50x base): pen income =
 * base x (sizeMult + mutationMult), rounding to whole dollars. A NONE
 * mutation adds 0, so Normal+None = x1, Normal+Silver = x2.5, Titanic+
 * Frost = x55. Boosts/trails multiply afterwards (penIncome). */
SFB.rngCore.instanceIncome = function (inst) {
  const sp = SFB.speciesById[inst.speciesId];
  if (!sp || sp.kind === "scaled") return 0;
  const size = SFB.rngCore.sizeById(inst.sizeId);
  const mut = SFB.rngCore.mutationById(inst.mutationId);
  // SFA income is MULTIPLICATIVE (wiki worked examples: Bull $25 base,
  // Silver -> $38, Gold -> $75, Huge -> $125): round(base x size x mutation).
  return Math.round(sp.baseIncome * size.mult * mut.mult);
};

/* Lucky Snipe fixed tables (SFA): guaranteed >=Gold mutation and >=Huge
 * size, rolled from dedicated tables instead of gun dice. */
SFB.rngCore.luckyMutationRoll = function (rng) {
  rng = rng || SFB.rng;
  let r = rng();
  for (const [id, p] of SFB.cfg.luckyMutationTable) {
    r -= p;
    if (r <= 0) return SFB.rngCore.mutationById(id);
  }
  return SFB.rngCore.mutationById("RAINBOW");
};
SFB.rngCore.luckySizeRoll = function (rng) {
  rng = rng || SFB.rng;
  let r = rng();
  for (const [id, p] of SFB.cfg.luckySizeTable) {
    r -= p;
    if (r <= 0) return SFB.rngCore.sizeById(id);
  }
  return SFB.rngCore.sizeById("TITANIC");
};

/* Sell price: seconds-worth of pen income (scaled animals cannot be sold). */
SFB.rngCore.sellValue = function (inst) {
  const sp = SFB.speciesById[inst.speciesId];
  if (!sp || sp.kind === "scaled") return 0;
  return Math.max(1, Math.round(SFB.rngCore.instanceIncome(inst) * SFB.cfg.sellSecondsWorth));
};
