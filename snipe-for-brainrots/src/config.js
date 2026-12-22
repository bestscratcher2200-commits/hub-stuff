/* SNIPE FOR BRAINROTS — config + layout. Original fan-made code for Bloxd.io.
 * Mechanics adapted from Snipe For Animals (Roblox) systems; all brainrot
 * characters, names and art direction here are original creations.
 * Bundle order matters: this file is first (namespace + config + helpers). */
const SFB = {
  version: "0.1.0",
  tickCount: 0,
  uid: 0,
  lastError: "",
  debugCommands: true, // draft-world testing only; set false before publishing
};

SFB.cfg = {
  maxPlayersSoft: 12,
  maxPlayersHard: 16,
  floorY: 81, // entities stand at y ~= 81.5 on blocks placed at y=80
  entY: 81.5,
  startCoins: 25,
  startRange: 45,
  // --- economy (Aura RNG pricing.js formulas, retuned for lane play) ---
  sellBaseFactor: 4,
  sellExponent: 0.85,
  minSellValue: 2,
  incomeDivisor: 100, // placed aura prints sellValue/100 coins/s
  offlineRate: 0.25, // 25% of online income while away
  offlineCapSec: 7200, // 2 hours
  // --- luck / pity (Aura RNG rng.js model) ---
  pityThresholdChance: 50,
  maxLuckStacks: 50,
  luckPerStackBonus: 0.08,
  diceLuckCap: 1000,
  // --- lane ---
  beastsPerZone: 2,
  beastMaxAgeTicks: 18000,
  goldenEveryTicks: 12000,
  // --- sizes (from effective luck, Roblox-style) ---
  sizes: [
    { id: "NORMAL", minLuck: 0, mult: 1, scale: 1 },
    { id: "BIG", minLuck: 10, mult: 1.5, scale: 1.25 },
    { id: "HUGE", minLuck: 50, mult: 2, scale: 1.6 },
    { id: "MASSIVE", minLuck: 200, mult: 3, scale: 2.1 },
    { id: "COLOSSAL", minLuck: 1000, mult: 5, scale: 2.8 },
  ],
  mutations: [
    { id: "NONE", mult: 1, tint: null },
    { id: "GOLD", mult: 3, tint: "#FFD34D" },
    { id: "RAINBOW", mult: 10, tint: "#7DF9FF" },
  ],
  mutationGoldChance: 0.025, // cumulative: <0.005 rainbow, <0.025 gold
  mutationRainbowChance: 0.005,
};

// Firing pens on the west side, lane runs east (+X). Pens face the lane.
SFB.cfg.pens = [];
for (let i = 0; i < 8; i++) {
  const z = -56 + i * 16;
  SFB.cfg.pens.push({
    slot: i,
    spawn: [-20.5, SFB.cfg.entY, z + 0.5],
    platform: [-14.5, SFB.cfg.entY, z + 0.5],
    dummy: [-16.5, SFB.cfg.entY, z + 0.5],
    z,
  });
}

// Zone bands down the lane. `gate` is the Range (blocks) at which the band's
// near edge comes into reach; capture distance is always checked server-side.
SFB.cfg.zones = [
  { id: "meadow", name: "Meadow", gate: 0, x0: 10, x1: 55, tint: "#A2DB76" },
  { id: "desert", name: "Desert", gate: 85, x0: 65, x1: 110, tint: "#E9B985" },
  { id: "snow", name: "Snow", gate: 140, x0: 120, x1: 165, tint: "#BFEFFF" },
  { id: "volcano", name: "Volcano", gate: 200, x0: 175, x1: 220, tint: "#F1747D" },
  { id: "cosmic", name: "Cosmic", gate: 255, x0: 230, x1: 280, tint: "#C09BF1" },
];
for (const zn of SFB.cfg.zones) {
  zn.waypoints = [
    [zn.x0 + 2, SFB.cfg.entY, -4],
    [zn.x1 - 2, SFB.cfg.entY, -4],
    [zn.x1 - 2, SFB.cfg.entY, 4],
    [zn.x0 + 2, SFB.cfg.entY, 4],
  ];
}

// Training dummies (Roblox: Wood +1 -> Pirate +25 -> Gold...). gain = Range/shot.
// Shop icons use verified ITEM_NAMES entries ("Stone"/"Block of Diamond"
// are blocks, not items — swapped 2026-12-22 during docs verification).
SFB.cfg.dummies = [
  { id: "wood", name: "Wood Dummy", gain: 1, cost: 0, image: "Stick" },
  { id: "stone", name: "Stone Dummy", gain: 3, cost: 150, image: "Stone Pickaxe" },
  { id: "iron", name: "Iron Dummy", gain: 6, cost: 1200, image: "Iron Bar" },
  { id: "gold", name: "Gold Dummy", gain: 12, cost: 8000, image: "Gold Bar" },
  { id: "crystal", name: "Crystal Dummy", gain: 25, cost: 60000, image: "Diamond" },
  { id: "void", name: "Void Dummy", gain: 50, cost: 400000, image: "Diamond Sword" },
];

// Guns: dice drive the capture Luck roll. dice entries: "normal" | "golden" | "rainbow".
// Item names verified against the official ITEM_NAMES list (Bloxdy/code-api,
// 2026-12-22): bows/crossbows are material-prefixed; firearms marked
// |RequiresAmmo consume the "Ammo" item, bows/crossbows consume "Arrow".
SFB.cfg.guns = [
  { id: "bow", name: "Starter Bow", item: "Wood Bow", cost: 0, damage: 1, dice: ["normal"], ammoItem: "Arrow", ammoCount: 999 },
  { id: "crossbow", name: "Crossbow", item: "Iron Crossbow", cost: 1500, damage: 2, dice: ["golden"], ammoItem: "Arrow", ammoCount: 999 },
  { id: "m1911", name: "M1911", item: "M1911", cost: 8000, damage: 3, dice: ["normal", "golden"], ammoItem: "Ammo", ammoCount: 300 },
  { id: "mp40", name: "MP40", item: "MP40", cost: 40000, damage: 2, dice: ["golden", "golden"], ammoItem: "Ammo", ammoCount: 300 },
  { id: "m16", name: "M16", item: "M16", cost: 200000, damage: 4, dice: ["golden", "golden", "rainbow"], ammoItem: "Ammo", ammoCount: 300 },
  { id: "ak47", name: "AK-47", item: "AK-47", cost: 1000000, damage: 5, dice: ["golden", "rainbow", "rainbow"], ammoItem: "Ammo", ammoCount: 300 },
  { id: "voidlance", name: "Void Lance", item: "Astral Crossbow", cost: 6000000, damage: 8, dice: ["rainbow", "rainbow", "rainbow"], ammoItem: "Arrow", ammoCount: 999 },
];
SFB.cfg.penSlotCosts = [5000, 25000, 100000, 400000, 2000000]; // slots 4..8
SFB.cfg.startPenSlots = 3;

// ---------- small helpers (safe wrappers around optional api surface) ----------
SFB.now = function () {
  try { return Date.now(); } catch (_) { return 0; }
};
SFB.rng = function () {
  // Tests may install globalThis.__SFB_RNG__ for deterministic rolls.
  try {
    if (typeof globalThis.__SFB_RNG__ === "function") return globalThis.__SFB_RNG__();
  } catch (_) {}
  return Math.random();
};
SFB.hasApi = function (name) {
  try { return typeof api !== "undefined" && typeof api[name] === "function"; } catch (_) { return false; }
};
SFB.safe = function (label, fn, fallback) {
  try { return fn(); } catch (e) {
    SFB.lastError = label + ": " + (e && e.message ? e.message : e);
    return fallback;
  }
};
SFB.send = function (pid, text, color) {
  SFB.safe("sendMessage", () => api.sendMessage(pid, text, color ? { color } : undefined));
};
SFB.broadcast = function (text, color) {
  SFB.safe("broadcastMessage", () => api.broadcastMessage(text, color ? { color } : undefined));
};
SFB.sound = function (pid, name, pitch) {
  SFB.safe("broadcastSound", () => api.broadcastSound(name, 0.9, pitch || 1, { playerIdOrPos: pid, maxHearDist: 40 }));
};
SFB.fmt = function (n) {
  n = Math.floor(Number(n) || 0);
  const neg = n < 0; n = Math.abs(n);
  let s = String(n);
  let out = "";
  while (s.length > 3) { out = "," + s.slice(-3) + out; s = s.slice(0, -3); }
  return (neg ? "-" : "") + s + out;
};
SFB.fmtChance = function (c) { return "1 in " + SFB.fmt(c); };
SFB.dist = function (a, b) {
  if (!a || !b) return Infinity;
  const dx = a[0] - b[0], dy = (a[1] || 0) - (b[1] || 0), dz = a[2] - b[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
};
SFB.tierOf = function (chance) {
  if (chance >= 10000000) return { id: "cosmic", label: "COSMIC", color: "#C09BF1" };
  if (chance >= 1000000) return { id: "divine", label: "DIVINE", color: "#7DF9FF" };
  if (chance >= 100000) return { id: "secret", label: "SECRET", color: "#F9A8D4" };
  if (chance >= 10000) return { id: "mythic", label: "MYTHIC", color: "#F87171" };
  if (chance >= 1000) return { id: "legendary", label: "LEGENDARY", color: "#FACC15" };
  if (chance >= 200) return { id: "epic", label: "EPIC", color: "#C084FC" };
  if (chance >= 50) return { id: "rare", label: "RARE", color: "#38BDF8" };
  if (chance >= 15) return { id: "uncommon", label: "UNCOMMON", color: "#4ADE80" };
  return { id: "common", label: "COMMON", color: "#CBD5E1" };
};
