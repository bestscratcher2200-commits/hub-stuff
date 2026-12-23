/* SNIPE FOR BRAINROTS — config + layout. Original fan-made code for Bloxd.io.
 * Systems/numerics recreated 1:1 from Snipe For Animals (Marde Studios,
 * Dec 2026 guides/wiki): 18 zones, stage-cash incomes, 21 guns, dice-luck
 * size/mutation rolls, pen/farm economy. All creature names are original
 * brainrot creations. Bloxd adaptations (documented in README): the lane
 * geometry is compressed (Range stays a literal stat checked against zone
 * gates), Robux purchases become coin purchases, shop UI replaces the
 * physical gun counter/signs.
 * Bundle order matters: this file is first (namespace + config + helpers). */
const SFB = {
  version: "0.2.0",
  tickCount: 0,
  uid: 0,
  lastError: "",
  debugCommands: true, // draft-world testing only; set false before publishing
};

SFB.cfg = {
  maxPlayersSoft: 6, // SFA servers hold six players
  maxPlayersHard: 6,
  forceTexturePack: true, // published games: kick players who skip the pack
  floorY: 81, // entities stand at y ~= 81.5 on blocks placed at y=80
  entY: 81.5,
  startCoins: 0,
  startRange: 0,
  // --- economy (SFA literals) ---
  backpackCap: 1000,
  sellSecondsWorth: 60, // sell price = 60s of pen income (SFA-verified)
  scaledEggCost: 10000000, // Bloxd adaptation: SFA sells Scaled Eggs for Robux
  // Frost Machine shard tiers (SFA): spend 1K/2K/5K shards for x1/x2/x5 chance.
  frostTiers: [
    { key: "1k", shards: 1000, mult: 1 },
    { key: "2k", shards: 2000, mult: 2 },
    { key: "5k", shards: 5000, mult: 5 },
  ],
  freeChestCooldownSec: 600, // Gun Shop free chest: 2x Training 10 min (SFA)
  freeChestBoostSec: 600,
  offlineRate: 0.0334, // 3.34% of active pen rate (SFA)
  offlineDelaySec: 60, // accrual starts after 60s away (SFA)
  offlineCapSec: 86400, // 24h cap (SFA)
  // --- training (SFA: standing on the dummy circle auto-fires every 0.5s) ---
  autoTrainIntervalTicks: 10,
  autoTrainRadius: 3.5,
  // --- Golden Sun weather (SFA: every 30 min for 5 min, half of catches Gold+) ---
  goldenSunEveryTicks: 36000,
  goldenSunDurationTicks: 6000,
  goldenSunMutationLuckMult: 50,
  // --- lane ---
  beastsPerZone: 2,
  beastMaxAgeTicks: 18000,
  penDisplayCap: 12,
  // Pen capacity costs (SFA paw-sign ladder): 8->10 $20K, 10->12 $40M,
  // 12->14 $50B, 14->16 $30T, 16->18 $10Qa; extrapolated x300 beyond.
  farmCosts: [20000, 40000000, 50000000000, 30000000000000, 10000000000000000],
  farmCostGrowthBeyond: 300,
  farmMaxLevel: 20,
  // Blizzard weather (SFA): every 30 min for 5 min, 3 zones frozen, Frost
  // Moths drop Frost Shards. Offset half a cycle from Golden Sun.
  blizzardEveryTicks: 36000,
  blizzardDurationTicks: 6000,
  blizzardOffsetTicks: 18000,
  blizzardFrozenZones: 3,
  mothsPerFrozenZone: 2,
  lanes: [-8, 0, 8], // 3 hunting lanes (SFA)
  laneHalfWidth: 13,
  // --- sizes: base odds are "1 in X" at luck 1; effective odds divide by luck^0.3 ---
  sizes: [
    { id: "NORMAL", label: "Normal", mult: 1, baseOdds: Infinity, scale: 1 },
    { id: "BIG", label: "Big", mult: 2, baseOdds: 4, scale: 1.2 },
    { id: "LARGE", label: "Large", mult: 3, baseOdds: 10, scale: 1.45 },
    { id: "HUGE", label: "Huge", mult: 5, baseOdds: 35, scale: 1.75 },
    { id: "MASSIVE", label: "Massive", mult: 10, baseOdds: 180, scale: 2.1 },
    { id: "GIGANTIC", label: "Gigantic", mult: 20, baseOdds: 950, scale: 2.45 },
    { id: "COLOSSAL", label: "Colossal", mult: 30, baseOdds: 2900, scale: 2.8 },
    { id: "TITANIC", label: "Titanic", mult: 40, baseOdds: 15000, scale: 3.2 },
  ],
  // --- mutations: base odds at luck 1; effective odds divide by luck^0.07.
  // Frost is Frost-Machine only (never dice-rolled), unlocked at Snow (50K). ---
  mutations: [
    { id: "NONE", label: "Normal", mult: 1, baseOdds: Infinity, tint: null },
    { id: "SILVER", label: "Silver", mult: 1.5, baseOdds: 10, tint: "#C0C0C0" },
    { id: "GOLD", label: "Gold", mult: 3, baseOdds: 20, tint: "#FFD34D" },
    { id: "RUBY", label: "Ruby", mult: 5, baseOdds: 30, tint: "#FF4D6D" },
    { id: "RAINBOW", label: "Rainbow", mult: 10, baseOdds: 40, tint: "#7DF9FF" },
    { id: "FROST", label: "Frost", mult: 15, baseOdds: Infinity, tint: "#BFEFFF" },
    { id: "PEPPERMINT", label: "Peppermint", mult: 15, baseOdds: Infinity, tint: "#FF8FAB" },
  ],
};

// Player plots west of the lane (SFA plots hold pen + dummy + signs).
SFB.cfg.pens = [];
for (let i = 0; i < 8; i++) {
  const z = -56 + i * 16;
  SFB.cfg.pens.push({
    slot: i,
    spawn: [-20.5, SFB.cfg.entY, z + 0.5],
    dummy: [-16.5, SFB.cfg.entY, z + 0.5],
    z,
  });
}
// Pen display grid per plot: 4 cols x 3 rows (visual cap penDisplayCap).
SFB.penDisplayPos = function (plotIdx, i) {
  const pen = SFB.cfg.pens[plotIdx];
  const col = i % 4, row = Math.floor(i / 4);
  return [-17.5 - row * 2.2, SFB.cfg.entY, pen.z - 2.7 + col * 1.8];
};

// 18 zones: [id, name, Range gate, stage cash (slot-1 base $/s), trail name,
// trail kind (cash|range), trail %, tint]. Bands are 14 blocks wide from x=6
// (Bloxd geometry compression; gates stay literal SFA numbers).
SFB.cfg.zones = [
  ["farm", "Farm", 0, 1, "Hay Trail", "cash", 2, "#A2DB76"],
  ["forest", "Forest", 25, 6.4, "Leaf Trail", "range", 2, "#5FA85F"],
  ["savanna", "Savanna", 750, 41, "Stampede Trail", "cash", 4, "#E9C46A"],
  ["jungle", "Jungle", 3000, 260, "Vine Trail", "range", 4, "#2E7D4F"],
  ["desert", "Desert", 15000, 1700, "Sand Trail", "cash", 6, "#E9B985"],
  ["snow", "Snow", 50000, 11000, "Blizzard Trail", "range", 6, "#BFEFFF"],
  ["swamp", "Swamp", 200000, 69000, "Slime Trail", "cash", 8, "#7A9B5A"],
  ["ocean", "Ocean", 750000, 440000, "Wave Trail", "range", 8, "#4FA8D8"],
  ["deepsea", "Deep Sea", 2500000, 2800000, "Abyss Trail", "cash", 10, "#2B5EA7"],
  ["dino", "Dino", 10000000, 18000000, "Fossil Trail", "range", 10, "#B08968"],
  ["circus", "Circus", 40000000, 120000000, "Confetti Trail", "cash", 12, "#F28BB4"],
  ["spooky", "Spooky", 200000000, 740000000, "Ghost Trail", "range", 12, "#7A6AA0"],
  ["volcano", "Volcano", 750000000, 4800000000, "Lava Trail", "cash", 14, "#F1747D"],
  ["sakura", "Sakura", 3000000000, 30000000000, "Blossom Trail", "range", 14, "#F7B7C8"],
  ["robotcity", "Robot City", 15000000000, 190000000000, "Circuit Trail", "cash", 16, "#8ECAE6"],
  ["kingdom", "Kingdom", 75000000000, 1200000000000, "Royal Trail", "range", 16, "#FFD34D"],
  ["myth", "Myth", 300000000000, 8000000000000, "Legend Trail", "cash", 18, "#C09BF1"],
  ["alien", "Alien Planet", 2000000000000, 51000000000000, "Plasma Trail", "range", 18, "#9B5DE5"],
  ["subzero", "Subzero", 5000000000000, 330000000000000, "Glacier Trail", "cash", 20, "#7DF9FF"],
].map(function (r, i) {
  return {
    id: r[0], name: r[1], gate: r[2], stageCash: r[3],
    trailName: r[4], trailKind: r[5], trailPct: r[6], tint: r[7],
    idx: i, x0: 6 + i * 14, x1: 20 + i * 14,
  };
});
// Slot base-income multipliers within a zone (SFA): slots 1..8.
SFB.cfg.slotMults = [1, 1.5, 2.5, 4, 6, 10, 15, 25];

// Training dummies (SFA 34 tiers, Wood $1/+1 -> Aurora King $5Sx/+250M;
// [id, name, cost $, Range/shot, shop icon]. Documented anchors (cost from
// prices+gains exact per index.wiki range guide, in-game 2026-12-22):
// Candy $4M/+100, Ice $15M/+150, Coral $60M/+250, Electric $250M, Pumpkin
// $15B, Fire $60B/+10K, Samurai $250B, Robot $1T, Dragon $200T, Galaxy
// $200Qa (~+2.5M base inferred from +5M boosted hits), Eclipse $25Qi, Void
// $400Qi (~+150M base inferred from +344M boosted hit). Rows flagged (i)
// are geometric interpolations between anchors — the full gain table is
// JS-rendered on guide sites and not statically published.
SFB.cfg.dummies = [
  ["wood", "Wood Dummy", 1, 1, "Stick"],
  ["straw", "Straw Dummy", 1500, 2, "Gold Coin"],
  ["stone", "Stone Dummy", 5000, 5, "Stone Pickaxe"],
  ["cactus", "Cactus Dummy", 15000, 10, "Iron Bar"],
  ["knight", "Knight Dummy", 60000, 15, "Iron Crossbow"],
  ["pirate", "Pirate Dummy", 250000, 25, "Diamond Sword"],
  ["gold", "Gold Dummy", 1000000, 50, "Gold Bar"],
  ["candy", "Candy Dummy", 4000000, 100, "Diamond"],
  ["ice", "Glacier Dummy", 15000000, 150, "Astral Crossbow"],
  ["coral", "Coral Dummy", 60000000, 250, "M1911"],
  ["electric", "Electric Dummy", 250000000, 500, "MP40"],
  ["tiki", "Tiki Dummy", 1000000000, 1000, "M16"],
  ["obsidian", "Obsidian Dummy", 4000000000, 1500, "AK-47"],
  ["pumpkin", "Pumpkin Dummy", 15000000000, 2500, "Gold Crossbow"],
  ["fire", "Fire Dummy", 60000000000, 5000, "Diamond Crossbow"],
  ["samurai", "Samurai Dummy", 250000000000, 10000, "Diamond Sword"],
  ["robot", "Robot Dummy", 1000000000000, 15000, "Iron Bar"],
  ["crystal", "Crystal Dummy", 3000000000000, 25000, "Diamond"],
  ["toxic", "Toxic Dummy", 10000000000000, 50000, "Astral Crossbow"],
  ["space", "Space Dummy", 50000000000000, 100000, "M16"],
  ["dragon", "Dragon Dummy", 200000000000000, 150000, "MP40"],
  ["diamond", "Diamond Dummy", 1000000000000000, 250000, "AK-47"],
  ["storm", "Storm Dummy", 4000000000000000, 500000, "Gold Bar"],
  ["sun", "Sun Dummy", 15000000000000000, 1000000, "Diamond"],
  ["moon", "Moon Dummy", 50000000000000000, 1500000, "Gold Crossbow"],
  ["galaxy", "Galaxy Dummy", 200000000000000000, 2500000, "Diamond Crossbow"],
  ["blackhole", "Black Hole Dummy", 750000000000000000, 5000000, "Astral Crossbow"],
  ["rainbow", "Rainbow Dummy", 2500000000000000000, 10000000, "Diamond Sword"],
  ["angel", "Angel Dummy", 7500000000000000000, 15000000, "M1911"],
  ["eclipse", "Eclipse Dummy", 25000000000000000000, 25000000, "MP40"],
  ["supernova", "Supernova Dummy", 100000000000000000000, 50000000, "Diamond"],
  ["void", "Void Dummy", 400000000000000000000, 100000000, "Astral Crossbow"],
  ["goblinking", "Goblin King Dummy", 1500000000000000000000, 150000000, "Stick"],
  ["auroraking", "Aurora King Dummy", 5000000000000000000000, 250000000, "Gold Coin"],
].map(function (r) {
  return { id: r[0], name: r[1], cost: r[2], gain: r[3], image: r[4] };
});

/* Frost Moth shard economy (SFA data-mined): spawn weights Normal 70 /
 * Gold 18 / Ruby 8 / Rainbow 4; pay multipliers x1/x1/x1.5/x2; base drop
 * tiers (shards, weight) 24/45.4, 40/28, 64/15, 110/8, 240/3, 400/0.5,
 * 700/0.1. Ruby/Rainbow also fly faster in SFA (speeds 88/98 vs 78). */
SFB.cfg.mothVariants = {
  NORMAL: { weight: 70, mult: 1, tint: "#BFEFFF", label: "" },
  GOLD: { weight: 18, mult: 1, tint: "#FFD34D", label: "Gold " },
  RUBY: { weight: 8, mult: 1.5, tint: "#F87171", label: "Ruby " },
  RAINBOW: { weight: 4, mult: 2, tint: "#E879F9", label: "Rainbow " },
};
SFB.cfg.mothDrops = [
  [24, 45.4], [40, 28], [64, 15], [110, 8], [240, 3], [400, 0.5], [700, 0.1],
];

/* Lucky Snipe fixed tables (SFA): instead of gun dice, one Lucky Snipe
 * guarantees >=Gold mutation and >=Huge size from its own roll tables. */
SFB.cfg.luckyMutationTable = [
  ["GOLD", 0.30], ["RUBY", 0.30], ["RAINBOW", 0.40],
];
SFB.cfg.luckySizeTable = [
  ["HUGE", 0.10], ["MASSIVE", 0.45], ["GIGANTIC", 0.30], ["COLOSSAL", 0.12], ["TITANIC", 0.03],
];

/* Dummy stand tint per tier (SFA plot stand swaps look every upgrade):
 * warm wood/gold early game cooling through ice to deep void purple. */
SFB.cfg.dummyTints = [
  "#8B5A2B", "#C9A227", "#9AA0A6", "#3E9B4F", "#B8BCC2", "#7A4A21", "#FFD34D", "#FF8FB2",
  "#BFEFFF", "#FF7F50", "#FFE14D", "#7DF9FF", "#3A3F4A", "#FF7A29", "#FF4D2E", "#E8E8F0",
  "#9BE7C4", "#BFEFFF", "#8ECAE6", "#37E0C8", "#FF5D8F", "#FFB35C", "#C09BF1", "#6EE7B7",
  "#9B5DE5", "#FF6AD5", "#4CC9F0", "#4361EE", "#F72585", "#FF0A54", "#7209B7", "#3A0CA3", "#86C06C", "#4ADE80"];

// Guns (SFA 21): dice letters n=Normal(1-6) g=Golden(2-6) r=Rainbow(3-6).
// Bloxd item names verified in ITEM_NAMES (code-api audit); display name is
// the SFA gun name. Firearms consume "Ammo", bows/crossbows "Arrow".
SFB.cfg.guns = [
  { id: "sidekick", name: "Sidekick", rarity: "Common", cost: 0, dice: ["n"], item: "Wood Bow", ammoItem: "Arrow", ammoCount: 999 },
  { id: "bandit", name: "Bandit Six", rarity: "Common", cost: 30, dice: ["g"], item: "M1911", ammoItem: "Ammo", ammoCount: 300 },
  { id: "thumper", name: "Thumper", rarity: "Common", cost: 2000, dice: ["g", "n"], item: "MP40", ammoItem: "Ammo", ammoCount: 300 },
  { id: "prairie", name: "Prairie Lever", rarity: "Common", cost: 25000, dice: ["g", "g"], item: "Gold Crossbow", ammoItem: "Arrow", ammoCount: 999 },
  { id: "talon", name: "Talon", rarity: "Uncommon", cost: 300000, dice: ["g", "g", "n"], item: "M16", ammoItem: "Ammo", ammoCount: 300 },
  { id: "bushwhacker", name: "Bushwhacker", rarity: "Uncommon", cost: 1500000, dice: ["g", "g", "g"], item: "Diamond Crossbow", ammoItem: "Arrow", ammoCount: 999 },
  { id: "ridgeback", name: "Ridgeback", rarity: "Uncommon", cost: 20000000, dice: ["g", "g", "g", "n"], item: "AK-47", ammoItem: "Ammo", ammoCount: 300 },
  { id: "longhorn", name: "Longhorn", rarity: "Uncommon", cost: 300000000, dice: ["g", "g", "g", "g"], item: "TAR-21", ammoItem: "Ammo", ammoCount: 300 },
  { id: "riptide", name: "Riptide", rarity: "Rare", cost: 3000000000, dice: ["g", "g", "g", "g", "n"], item: "MP40", ammoItem: "Ammo", ammoCount: 300 },
  { id: "glacier", name: "Glacier", rarity: "Rare", cost: 40000000000, dice: ["g", "g", "g", "g", "g"], item: "Diamond Crossbow", ammoItem: "Arrow", ammoCount: 999 },
  { id: "stormcaller", name: "Stormcaller", rarity: "Rare", cost: 500000000000, dice: ["g", "g", "g", "g", "g", "n"], item: "M16", ammoItem: "Ammo", ammoCount: 300 },
  { id: "venomfang", name: "Venomfang", rarity: "Epic", cost: 6000000000000, dice: ["g", "g", "g", "g", "g", "g"], item: "AK-47", ammoItem: "Ammo", ammoCount: 300 },
  { id: "hexblade", name: "Hexblade", rarity: "Epic", cost: 75000000000000, dice: ["g", "g", "g", "g", "g", "g", "n"], item: "TAR-21", ammoItem: "Ammo", ammoCount: 300 },
  { id: "overdrive", name: "Overdrive", rarity: "Epic", cost: 750000000000000, dice: ["g", "g", "g", "g", "g", "g", "g"], item: "M1911", ammoItem: "Ammo", ammoCount: 300 },
  { id: "magmacore", name: "Magma Core", rarity: "Legendary", cost: 6000000000000000, dice: ["g", "g", "g", "g", "g", "g", "g", "n"], item: "MP40", ammoItem: "Ammo", ammoCount: 300 },
  { id: "sunspear", name: "Sunspear", rarity: "Legendary", cost: 40000000000000000, dice: ["g", "g", "g", "g", "g", "g", "g", "g"], item: "Astral Crossbow", ammoItem: "Arrow", ammoCount: 999 },
  { id: "phoenix", name: "Phoenix", rarity: "Legendary", cost: 300000000000000000, dice: ["g", "g", "g", "g", "g", "g", "g", "r"], item: "AK-47", ammoItem: "Ammo", ammoCount: 300 },
  { id: "dragonborne", name: "Dragonborne", rarity: "Mythic", cost: 1500000000000000000, dice: ["g", "g", "g", "g", "g", "g", "r", "r"], item: "M16", ammoItem: "Ammo", ammoCount: 300 },
  { id: "voidreaper", name: "Void Reaper", rarity: "Mythic", cost: 6000000000000000000, dice: ["g", "g", "g", "g", "g", "r", "r", "r"], item: "TAR-21", ammoItem: "Ammo", ammoCount: 300 },
  { id: "celestial", name: "Celestial Eclipse", rarity: "Mythic", cost: 20000000000000000000, dice: ["g", "g", "g", "g", "r", "r", "r", "r"], item: "Astral Crossbow", ammoItem: "Arrow", ammoCount: 999 },
  { id: "abductor", name: "Abductor", rarity: "Cosmic", cost: 300000000000000000000, dice: ["g", "g", "g", "r", "r", "r", "r", "r"], item: "AK-47", ammoItem: "Ammo", ammoCount: 300 },
];
// SFA codes (index.wiki/codes, verified in-game 2026-12-22): current pair
// grants 2x boosts for 5 min. Expired codes are refused with an "expired"
// reply, matching SFA. R4NG3 is expired as of Dec 2026 (kept in the list).
SFB.cfg.codes = {
  GUNDRIP: { type: "money", seconds: 300, label: "2x Money" },
  KING: { type: "range", seconds: 300, label: "2x Training" },
};
SFB.cfg.expiredCodes = ["R4NG3", "WINTERISCOMING", "GOBLINS12", "NEWZONE", "LUCKYY111", "LUCKYY123", "BOTH123", "RAINBOWEGG123", "RAINBOW22", "100KCCU"];
SFB.cfg.codeRangeBoost = { code: "KING", seconds: 300 }; // legacy alias
SFB.cfg.rangeHardCap = 13300000000000; // SFA: Range caps at 13.3T
SFB.cfg.mysteryPassCost = 2500000000; // SFA x5 Mystery pass (399 Robux; coins adaptation)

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
/* --- juice: particles (api.playParticleEffect) + dialogue panel --- */
SFB._hexRgb = function (hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || ""));
  if (!m) return [255, 255, 255];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
SFB.fx = function (pos, presetId) {
  if (!pos || !SFB.hasApi("playParticleEffect")) return;
  SFB.safe("fx", () => api.playParticleEffect({
    presetId, pos1: pos.slice(), pos2: [pos[0] + 1, pos[1] + 1, pos[2] + 1],
  }));
};
SFB.fxBurst = function (pos, texture, hex, count) {
  if (!pos || !SFB.hasApi("playParticleEffect")) return;
  const c = SFB._hexRgb(hex);
  SFB.safe("fxBurst", () => api.playParticleEffect({
    dir1: [-1, -1, -1], dir2: [1, 1, 1],
    pos1: pos.slice(), pos2: [pos[0] + 1, pos[1] + 1.5, pos[2] + 1],
    texture: texture || "glint",
    minLifeTime: 0.3, maxLifeTime: 0.9,
    minEmitPower: 2, maxEmitPower: 4,
    minSize: 0.2, maxSize: 0.45,
    manualEmitCount: count || 24,
    gravity: [0, -6, 0],
    colorGradients: [{
      timeFraction: 0,
      minColor: [c[0], c[1], c[2], 1],
      maxColor: [255, 255, 255, 1],
    }],
    velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
    blendMode: 1,
  }));
};
/* Dialogue panel (client option "dialogue"): styled announcement line with
 * speaker name; auto-hides via the tick checker in worldCode.js. */
SFB._dialogueHideAt = new Map(); // pid -> tickCount to clear
SFB.sayDialogue = function (pid, line, speaker, color) {
  SFB.safe("dialogue", () => {
    if (!SFB.hasApi("setClientOption")) return;
    api.setClientOption(pid, "dialogue", {
      line,
      speakerName: { str: speaker, style: { color: color || "#FFFFFF", fontWeight: "bold" } },
      voice: "lively",
      animateIn: true,
    });
    SFB._dialogueHideAt.set(pid, SFB.tickCount + 160); // ~8s at 20tps
  });
};
SFB.hideDialogue = function (pid) {
  SFB.safe("dialogueHide", () => {
    if (SFB.hasApi("setClientOption")) api.setClientOption(pid, "dialogue", null);
  });
  SFB._dialogueHideAt.delete(pid);
};
SFB.fmt = function (n) {
  n = Math.floor(Number(n) || 0);
  const neg = n < 0; n = Math.abs(n);
  let s = String(n);
  let out = "";
  while (s.length > 3) { out = "," + s.slice(-3) + out; s = s.slice(0, -3); }
  return (neg ? "-" : "") + s + out;
};
/* SFA shorthand money: 1.5K, 3.2M, 4.1B, 9.9T, 2.3Qa, 5.6Qi */
/* Parse SFA-style amounts: "50K", "2.5M", "3B", "1.2T", "400Qa", "9Qi", plain numbers. */
SFB.parseAmount = function (s) {
  const m = /^([\d.]+)(qa|qi|[kmbt])?$/i.exec(String(s || "").trim());
  if (!m) return NaN;
  const mult = { k: 1e3, m: 1e6, b: 1e9, t: 1e12, qa: 1e15, qi: 1e18 }[(m[2] || "").toLowerCase()] || 1;
  return Math.floor(parseFloat(m[1]) * mult);
};
SFB.fmt$ = function (n) {
  n = Number(n) || 0;
  if (n < 1000) return String(Math.floor(Math.abs(n)));
  const units = [[1e18, "Qi"], [1e15, "Qa"], [1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]];
  for (const u of units) {
    if (Math.abs(n) >= u[0]) {
      const v = n / u[0];
      return (v >= 100 ? String(Math.floor(v)) : v.toFixed(1).replace(/\.0$/, "")) + u[1];
    }
  }
  return String(Math.floor(n));
};
SFB.fmtChance = function (c) { return "1 in " + SFB.fmt(c); };
SFB.fmtRange = function (n) { return SFB.fmt$(n); };
SFB.dist = function (a, b) {
  if (!a || !b) return Infinity;
  const dx = a[0] - b[0], dy = (a[1] || 0) - (b[1] || 0), dz = a[2] - b[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
};
// 12-tier SFA rarity ladder with nametag colors.
SFB.rarityColor = function (rarity) {
  const map = {
    Common: "#CBD5E1", Uncommon: "#4ADE80", Rare: "#38BDF8", Epic: "#C084FC",
    Legendary: "#FACC15", Mythic: "#F87171", Secret: "#F9A8D4", Ancient: "#2DD4BF",
    Divine: "#7DF9FF", Ethereal: "#A78BFA", Cosmic: "#F472B6", Eternal: "#FFFFFF",
    Mystery: "#FFE066", Scaled: "#94A3B8", Ascended: "#FF8C42", Infinite: "#E0E0FF",
  };
  return map[rarity] || "#FFFFFF";
};
