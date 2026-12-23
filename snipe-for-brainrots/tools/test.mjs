#!/usr/bin/env node
/* Mock-Bloxd test harness for the SFA 1:1 model. Stubs the `api` object +
 * callback globals, loads world-code.js, drives real game logic:
 * join -> train (manual + circle) -> capture farm/alien -> economy ->
 * scaled/trails/offline -> lane maintenance -> chat/codes.
 * Usage: node tools/build.mjs && node tools/test.mjs */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const code = readFileSync(join(root, "world-code.js"), "utf8");

let failures = 0;
function check(name, cond) {
  if (cond) console.log("  PASS " + name);
  else { console.log("  FAIL " + name); failures++; }
}

// --- deterministic-ish RNG (seeded LCG) installed before the bundle loads ---
let seed = 123456789;
globalThis.__SFB_RNG__ = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

// --- mock api surface the game uses ---
const positions = new Map();
const names = new Map();
let nextEid = 1000;
const messages = [];
let mockPackOk = true; // isUsingCustomGameTexturePack toggle
const kicks = [];
const camDirs = [];
const meshCreated = [];
const sounds = [], aiStates = [], rotations = [], clientOpts = [], flyMsgs = [], follows = [], skinUpdates = [], poses = [], zooms = [], deletedMeshes = [];
const heldItems = new Map(), gamemodes = new Map(), targetInfos = new Map();
const targetedSettings = [];
const db = new Map();
let shopCalls = 0;
const spawned = [];
const placedRects = []; // (legacy setBlockRect recorder, unused by game)
const placedBlocks = new Map(); // "x,y,z" -> blockName (last write wins)
globalThis.api = {
  setMaxPlayers: () => {},
  isUsingCustomGameTexturePack: () => mockPackOk,
  kickPlayer: (pid, reason) => kicks.push({ pid, reason }),
  getPlayerDbValue: (pid, key) => db.get(pid + ":" + key) ?? null,
  setPlayerDbValue: (pid, key, val) => db.set(pid + ":" + key, val),
  getPosition: (id) => positions.get(id) ?? null,
  setPosition: (pid, x, y, z) => positions.set(pid, Array.isArray(x) ? x.slice(0, 3) : [x, y, z]),
  getEntityName: (id) => names.get(id) ?? String(id),
  getPlayerIds: () => [...positions.keys()].filter((k) => typeof k === "string" && k.startsWith("p")),
  sendMessage: (pid, text) => messages.push({ pid, text }),
  broadcastMessage: (text) => messages.push({ pid: "*", text }),
  broadcastSound: (sound, vol, pitch) => sounds.push({ sound, vol, pitch }),
  giveItem: () => {},
  setItemSlot: () => {},
  setClientOption: (pid, key, val) => clientOpts.push({ pid, key, val }),
  configureShopCategory: () => {},
  createShopItemForPlayer: () => { shopCalls++; },
  attemptSpawnMob: (type, x, y, z, opts) => { const id = "mob" + (++nextEid); positions.set(id, [x, y, z]); spawned.push({ id, type, x, y, z, opts }); return id; },
  setMobAiState: (id, state) => aiStates.push({ id, state }),
  setTargetedPlayerSettingForEveryone: (id, setting, val) => targetedSettings.push({ id, setting, val }),
  attemptCreateMeshEntity: (type, opts, name) => { const id = "mesh" + (++nextEid); meshCreated.push({ id, type, opts, name }); return id; },
  setEntityRotation: (id, x, y, z) => rotations.push({ id, rot: [x, y, z] }),
  getEntityRotation: (id) => [0, 0, 0],
  sendFlyingMiddleMessage: (pid, lines) => flyMsgs.push({ pid, lines }),
  now: () => Date.now(),
  getHeldItem: (pid) => heldItems.get(pid) ?? null,
  getPlayerGamemode: (pid) => gamemodes.get(pid) || "Survival",
  getPlayerTargetInfo: (pid) => targetInfos.get(pid) ?? null,
  addFollowingEntityToPlayer: (pid, id, off) => follows.push({ pid, id, off }),
  updateMeshEntity: (id, type, opts) => skinUpdates.push({ id, type, opts }),
  deleteMeshEntity: (id) => deletedMeshes.push(id),
  setPlayerPose: (id, pose) => poses.push({ id, pose }),
  setCameraZoom: (pid, zoom) => zooms.push({ pid, zoom }),
  setLifeformScale: () => {},
  setBlockRect: (a, b, name) => placedRects.push({ a, b, name }),
  setBlock: (x, y, z, name) => placedBlocks.set(x + "," + y + "," + z, name),
  deleteEntity: (id) => positions.delete(id),
  setCameraDirection: (pid, dir) => camDirs.push({ pid, dir }),
};
// Callback globals are bare assignments in worldCode.js. In Bloxd's VM they
// pre-exist as globals; in ESM strict eval we must pre-declare EVERY one or
// the assignment throws ReferenceError ("onX is not defined").
for (const cb of ["onPlayerClick", "onPlayerJoin", "onPlayerLeave", "onRespawnRequest",
  "onPlayerDamagingOtherPlayer", "onPlayerDamagingMob", "onPlayerKilledMob",
  "onPlayerBoughtShopItem", "onPlayerChat", "onPlayerAltAction", "tick",
  // data tables assigned as bare globals in brainrots.js (Bloxd VM idiom)
  "SFB_ROSTER", "SFB_MYSTERY", "SFB_SCALED"]) {
  globalThis[cb] = undefined;
}

eval(code + "\n;globalThis.SFB = SFB;");
const SFB = globalThis.SFB;
if (!SFB) { console.log("FATAL: bundle did not define SFB"); process.exit(1); }

function lastMsgContaining(sub) {
  for (let i = messages.length - 1; i >= 0; i--) if (messages[i].text.includes(sub)) return messages[i].text;
  return "";
}

console.log("[setup]");
positions.set("p1", [-20.5, 81.5, -55.5]);
names.set("p1", "Tester1");
check("bundle loads, namespace exists", typeof SFB === "object");
check("182 species (144 zone + 12 subzero + 19 mystery + 6 scaled + Blizzard Yeti event)", SFB.species.length === 182 &&
  SFB.speciesById["blizzard_yeti"].kind === "event" && SFB.speciesById["blizzard_yeti"].baseIncome === 10000000000 &&
  SFB.zonePool("snow").length === 8);
check("19 zones", SFB.cfg.zones.length === 19);
check("farm gate 0 / alien gate 2T", SFB.zoneById("farm").gate === 0 && SFB.zoneById("alien").gate === 2000000000000);
check("farm stage cash $1, alien slot8 base $1.275Qa", SFB.zoneById("farm").stageCash === 1 && SFB.zonePool("alien")[7].baseIncome === 51000000000000 * 25);
check("farm slot8 base $25, mystery $125", SFB.zonePool("farm")[7].baseIncome === 25 && SFB.mysteryOf("farm").baseIncome === 125);
check("21 guns, 34 dummies (SFA tiers)", SFB.cfg.guns.length === 21 && SFB.cfg.dummies.length === 34 &&
  SFB.cfg.dummies[2].gain === 5 && SFB.cfg.dummies[14].gain === 5000 && SFB.cfg.dummies[15].cost === 250000000000);
check("8 sizes, 7 mutations (Peppermint event-only)", SFB.cfg.sizes.length === 8 && SFB.cfg.mutations.length === 7);
check("void dummy T32 $400Qi/+100M, aurora king T34 $5Sx/+250M", SFB.cfg.dummies[31].id === "void" && SFB.cfg.dummies[31].cost === 400000000000000000000 && SFB.cfg.dummies[31].gain === 100000000 && SFB.cfg.dummies[33].id === "auroraking" && SFB.cfg.dummies[33].cost === 5000000000000000000000 && SFB.cfg.dummies[33].gain === 250000000);
check("stone dummy +5/range (wiki)", SFB.cfg.dummies[2].id === "stone" && SFB.cfg.dummies[2].gain === 5);
check("dummy costs+gains monotonic across 34 tiers", SFB.cfg.dummies.every((d, i, a) => i === 0 || (d.cost > a[i-1].cost && d.gain >= a[i-1].gain)));
check("alien slot8 rarity Eternal", SFB.zonePool("alien")[7].rarity === "Eternal");

console.log("[dice]");
check("normal die 1..6", SFB.rngCore.rollDie("n", () => 0) === 1 && SFB.rngCore.rollDie("n", () => 0.999) === 6);
check("golden die 2..6", SFB.rngCore.rollDie("g", () => 0) === 2 && SFB.rngCore.rollDie("g", () => 0.999) === 6);
check("rainbow die 3..6", SFB.rngCore.rollDie("r", () => 0) === 3);
check("void die 4..6, glitch 5..6", SFB.rngCore.rollDie("v", () => 0) === 4 && SFB.rngCore.rollDie("x", () => 0) === 5);
{
  const d = SFB.rngCore.diceRoll(SFB.gunById("abductor"));
  check("abductor 8 dice", d.rolls.length === 8 && d.product >= 2 * 2 * 2 * 3 * 3 * 3 * 3 * 3);
  const s = SFB.rngCore.diceRoll(SFB.gunById("sidekick"));
  check("sidekick 1 die", s.rolls.length === 1 && s.product >= 1 && s.product <= 6);
}

console.log("[size/mutation rolls]");
check("luck^0.3 factor", Math.abs(SFB.rngCore.sizeLuckFactor(1000) - Math.pow(1000, 0.3)) < 0.001);
check("size roll luck1 dead rng -> NORMAL", SFB.rngCore.sizeRoll(1, () => 0.99).id === "NORMAL");
check("size roll zero rng -> TITANIC", SFB.rngCore.sizeRoll(1, () => 0).id === "TITANIC");
check("mutation roll luck1 rng .99 -> NONE", SFB.rngCore.mutationRoll(1, () => 0.99, false).id === "NONE");
check("mutation rng .03 luck1 -> RUBY", SFB.rngCore.mutationRoll(1, () => 0.03, false).id === "RUBY");
check("golden sun boosts mutation (rng .03 -> RAINBOW)", SFB.rngCore.mutationRoll(1, () => 0.03, true).id === "RAINBOW");
{
  // Statistical: high luck must shift sizes up vs luck 1.
  let big1 = 0, big2 = 0;
  for (let i = 0; i < 4000; i++) if (SFB.rngCore.sizeRoll(1).mult >= 3) big1++;
  for (let i = 0; i < 4000; i++) if (SFB.rngCore.sizeRoll(100000).mult >= 3) big2++;
  check("luck boosts size odds (" + big1 + " vs " + big2 + ")", big2 > big1 * 3);
}
{
  // Statistical: mutations likewise, milder (0.07 power).
  let m1 = 0, m2 = 0;
  for (let i = 0; i < 4000; i++) if (SFB.rngCore.mutationRoll(1).id !== "NONE") m1++;
  for (let i = 0; i < 4000; i++) if (SFB.rngCore.mutationRoll(1000000).id !== "NONE") m2++;
  check("luck boosts mutation odds (" + m1 + " vs " + m2 + ")", m2 > m1);
}
{
  const counts = {};
  for (let i = 0; i < 3000; i++) {
    const sp = SFB.pickWildSpecies("farm");
    counts[sp.id] = (counts[sp.id] || 0) + 1;
  }
  check("wild spawns weighted: slot1 >> slot8 (" + (counts["chick"] || 0) + " vs " + (counts["bull"] || 0) + ")",
    (counts["chick"] || 0) > (counts["bull"] || 0) * 3);
}

console.log("[income math]");
{
  const toro = SFB.speciesById["bull"]; // farm slot 8, base $25
  const inst = { uid: "t", speciesId: toro.id, sizeId: "NORMAL", mutationId: "NONE", placed: true };
  check("bull normal income $25/s", SFB.rngCore.instanceIncome(inst) === 25);
  const inst2 = { uid: "t2", speciesId: toro.id, sizeId: "HUGE", mutationId: "GOLD", placed: true };
  check("huge gold bull multiplicative 25x5x3=$375/s (wiki)", SFB.rngCore.instanceIncome(inst2) === 375);
  check("sell = 60s of income", SFB.rngCore.sellValue(inst2) === 375 * 60);
  const frost = { uid: "t3", speciesId: toro.id, sizeId: "NORMAL", mutationId: "FROST", placed: true };
  check("frost bull multiplicative 25x1x15=$375/s", SFB.rngCore.instanceIncome(frost) === 375);
  const titFrost = { uid: "t4", speciesId: toro.id, sizeId: "TITANIC", mutationId: "FROST", placed: true };
  check("titanic frost 25x40x15=$15000/s", SFB.rngCore.instanceIncome(titFrost) === 15000);
  const silv = { uid: "t5", speciesId: toro.id, sizeId: "NORMAL", mutationId: "SILVER", placed: true };
  check("silver bull $38/s (25x1.5 rounded, wiki example)", SFB.rngCore.instanceIncome(silv) === 38);
}

console.log("[join + pens]");
globalThis.onPlayerJoin("p1");
const st = SFB.loadState("p1");
check("starting cash 0", st.coins === 0);
check("starting range 0", st.range === 0);
check("pen assigned", SFB.penByPlayer.has("p1"));
check("starter sidekick equipped+owned", st.gunId === "sidekick" && st.ownedGuns.length === 1);
check("dummy spawned for plot", SFB.dummyBySlot.size >= 1);
check("pen slots start 8", SFB.penSlotsOf(st) === 8);

console.log("[dummy training]");
{
  const dummyId = SFB.dummyBySlot.get(SFB.penByPlayer.get("p1"));
  positions.set(dummyId, [-16.5, 81.5, -55.5]);
  for (let i = 0; i < 40; i++) SFB.handleDamagingMob("p1", dummyId, 1);
  check("40 wood hits = +40 range", st.range === 40);
  check("stats dummyHits tracked", st.stats.dummyHits === 40);
}
console.log("[auto-train circle]");
{
  const pen = SFB.cfg.pens[SFB.penByPlayer.get("p1")];
  const before = st.range;
  positions.set("p1", pen.dummy.slice()); // standing on the circle
  SFB.autoTrainStep("p1");
  check("on circle: auto-train +1", st.range === before + 1);
  positions.set("p1", [pen.dummy[0] + 30, pen.dummy[1], pen.dummy[2]]);
  SFB.autoTrainStep("p1");
  check("off circle: no auto-train", st.range === before + 1);
  positions.set("p1", pen.spawn.slice());
}

console.log("[capture farm (range 0 ok)]");
{
  const beast = SFB.debugSpawnBeast("farm");
  const before = st.instances.length;
  const ret = SFB.handleDamagingMob("p1", beast.mobId, 1);
  check("capture returns damage (not blocked)", ret === 1);
  check("instance added", st.instances.length === before + 1);
  check("catch lands in BACKPACK (SFA)", st.instances[st.instances.length - 1].placed === false);
  check("capture chat shows Luck", lastMsgContaining("Luck x") !== "");
  check("beast despawned after capture", !SFB.beasts.has(beast.mobId));
  check("stats.captures incremented", st.stats.captures === 1);
  check("catch card shows even for a common first catch (frames)", (SFB._upperHideAt.get("p1") || 0) > SFB.tickCount);
  check("index marked seen", Object.keys(st.indexSeen).length >= 1);
  check("no pen clone before Equip Best", (SFB.clones.get("p1") || new Map()).size === 0);
  SFB.doEquipBest("p1");
  check("Equip Best places the catch", SFB.placedCount(st) >= 1);
  check("pen clone spawned after Equip Best", (SFB.clones.get("p1") || new Map()).size === SFB.placedCount(st));
}

console.log("[too far gate (alien at range 41)]");
{
  const beast = SFB.debugSpawnBeast("alien");
  const before = st.instances.length;
  const ret = SFB.handleDamagingMob("p1", beast.mobId, 1);
  check("alien blocked (preventDamage)", ret === "preventDamage");
  check("no instance added", st.instances.length === before);
  check("TOO FAR message shows gate", lastMsgContaining("TOO FAR") !== "" && lastMsgContaining("Alien Planet needs") !== "");
  check("beast still alive", SFB.beasts.has(beast.mobId));
}

console.log("[shop / economy]");
{
  SFB.addCoins(st, 100000); // test grant
  check("buy bandit six ok ($30)", SFB.buyGun("p1", "bandit") === true);
  check("bandit equipped", st.gunId === "bandit");
  st.coins = 0;
  check("insufficient funds fails gracefully", SFB.buyGun("p1", "talon") === false);
  // Sell path: placed protected; backpack sells; scaled never sells.
  const pollo = SFB.zonePool("farm")[0];
  st.instances.push({ uid: "selltest", speciesId: pollo.id, sizeId: "NORMAL", mutationId: "NONE", placed: false });
  st.instances.push({ uid: "scaltest", speciesId: "jade_dragon", sizeId: "NORMAL", mutationId: "NONE", placed: false });
  const lenBefore = st.instances.length;
  const r = SFB.doSellAll("p1");
  check("sell all sells backpack (pollo; catch is pen-placed), keeps scaled+pen", r.sold === 1 && st.instances.length === lenBefore - 1 &&
    st.instances.some((x) => x.uid === "scaltest"));
  check("buy dummy path (straw $1.5K)", (() => { SFB.addCoins(st, 10000); return SFB.buyNextDummy("p1") && st.dummyLvl === 1; })());
  check("buy farm level (slots 8->10, $20K ladder)", (() => { SFB.addCoins(st, 50000); return SFB.buyFarmLevel("p1") && SFB.penSlotsOf(st) === 10; })());
  check("scaled egg hatch with funds", (() => { SFB.addCoins(st, SFB.cfg.scaledEggCost); const n = st.instances.length; const ok = SFB.buyScaledEgg("p1"); return ok && st.instances.length === n + 1 && SFB.speciesById[st.instances[st.instances.length - 1].speciesId].kind === "scaled" && st.instances[st.instances.length - 1].placed === false; })());
}

console.log("[scaled + trails + offline]");
{
  const save = st.instances;
  st.instances = [
    { uid: "a", speciesId: "bull", sizeId: "NORMAL", mutationId: "NONE", placed: true }, // $25
    { uid: "b", speciesId: "jade_dragon", sizeId: "NORMAL", mutationId: "NONE", placed: true }, // 600% of best = $150
  ];
  check("scaled income = 600% of best ($175 total)", SFB.penIncome(st) === 175);
  st.trails = { farm: true }; // +2% cash
  check("farm trail +2% cash applies", Math.abs(SFB.penIncome(st) - 178.5) < 0.001);
  st.trails = { forest: true }; // +2% range
  st.range = 1000;
  check("forest trail +2% range (1020)", SFB.effectiveRange(st) === 1020);
  st.trails = {};
  st.range = 41;
  // Index completion event
  const st2 = Object.assign(SFB.defaultState(), { indexSeen: {}, trails: {} });
  for (const sp of SFB.zonePool("farm")) SFB.markSeen(st2, sp);
  check("farm completion grants Hay Trail", st2.trails.farm === true && SFB.trailBonuses(st2).cashPct === 2);
  // Offline: $25/s pen, away 1h -> billable 3540s x 25 x 3.34% = 2955
  const fake = { lastSeenMs: SFB.now() - 3600000, instances: [{ uid: "a", speciesId: "bull", sizeId: "NORMAL", mutationId: "NONE", placed: true }], trails: {} };
  check("offline 3.34%/24h formula", SFB.offlineGain(fake, SFB.now()) === 2955);
  st.instances = save;
}

console.log("[lane maintenance]");
{
  for (let i = 0; i < 5; i++) { SFB.tickCount++; SFB.maintainBeasts(); }
  let count = 0;
  for (const b of SFB.beasts.values()) count++;
  check("lane keeps 38 beasts up (2 x 19 zones), got " + count, count >= 38);
  check("beasts walk on the 3 lanes", [...SFB.beasts.values()].every((b) => SFB.cfg.lanes.includes(b.laneZ)));
}

console.log("[chat commands + codes]");
{
  messages.length = 0;
  const ret = globalThis.onPlayerChat("p1", "!stats");
  check("!stats replies and suppresses", lastMsgContaining("Cash") !== "" && ret === false);
  globalThis.onPlayerChat("p1", "!debugcoins 5000");
  check("!debugcoins works", st.coins >= 5000);
  globalThis.onPlayerChat("p1", "!code KING");
  check("!code KING activates 2x training", SFB.rangeBoostActive(st) === true);
  check("!code R4NG3 now expired", (() => { globalThis.onPlayerChat("p1", "!code R4NG3"); return SFB.loadState("p1").redeemedCodes.indexOf("R4NG3") < 0; })());
  globalThis.onPlayerChat("p1", "!code WRONG");
  check("bad code rejected (boost window unchanged)", lastMsgContaining("Invalid code") !== "");
}

console.log("[lucky snipe fixed tables]");
{
  const at = (r) => () => r;
  check("lucky mutation: .1 GOLD", SFB.rngCore.luckyMutationRoll(at(0.1)).id === "GOLD");
  check("lucky mutation: .5 RUBY", SFB.rngCore.luckyMutationRoll(at(0.5)).id === "RUBY");
  check("lucky mutation: .9 RAINBOW", SFB.rngCore.luckyMutationRoll(at(0.9)).id === "RAINBOW");
  check("lucky size: .05 HUGE", SFB.rngCore.luckySizeRoll(at(0.05)).id === "HUGE");
  check("lucky size: .3 MASSIVE", SFB.rngCore.luckySizeRoll(at(0.3)).id === "MASSIVE");
  check("lucky size: .8 GIGANTIC", SFB.rngCore.luckySizeRoll(at(0.8)).id === "GIGANTIC");
  check("lucky size: .97 COLOSSAL", SFB.rngCore.luckySizeRoll(at(0.97)).id === "COLOSSAL");
  check("lucky size: .99 TITANIC", SFB.rngCore.luckySizeRoll(at(0.99)).id === "TITANIC");
}

console.log("[1:1 exactness — servers, farm ladder, golden sun]");
{
  check("servers hold 6 players", SFB.cfg.maxPlayersSoft === 6 && SFB.cfg.maxPlayersHard === 6);
  check("farm ladder 20K/40M/50B/30T/10Qa", SFB.cfg.farmCosts[0] === 20000 && SFB.cfg.farmCosts[1] === 40000000 &&
    SFB.cfg.farmCosts[2] === 50000000000 && SFB.cfg.farmCosts[3] === 30000000000000 && SFB.cfg.farmCosts[4] === 10000000000000000);
  const g = { range: 50000, trails: {}, instances: [], farmLevel: 0 };
  check("farmCost(8->10) = $20K", SFB.farmCost(g) === 20000);
  // Golden Sun: at least half Gold+ — dead rolls bump to Gold.
  check("golden sun bump: dead roll + bump -> GOLD", (() => {
    const seq = [0.99, 0.99, 0.99, 0.99, 0.1, 0.9, 0.9, 0.9]; // miss all, bump yes, scan misses -> GOLD fallback
    let i = 0; const rng = () => seq[Math.min(i++, seq.length - 1)];
    return SFB.rngCore.mutationRoll(1, rng, true).id === "GOLD";
  })());
  check("golden sun bump: silver roll can bump", (() => {
    const seq = [0.99, 0.99, 0.99, 0.5, 0.1]; // miss R/Ru/G, hit Silver, bump yes
    let i = 0; const rng = () => seq[Math.min(i++, seq.length - 1)];
    const id = SFB.rngCore.mutationRoll(1, rng, true).id;
    return id === "GOLD" || id === "RUBY" || id === "RAINBOW";
  })());
  check("non-sun dead roll stays NONE", SFB.rngCore.mutationRoll(1, () => 0.99, false).id === "NONE");
}

console.log("[frost machine — shards, tiers, chances, milestones]");
{
  const toro = SFB.speciesById["bull"]; // farm slot 8 -> base 4%
  const pollo = SFB.zonePool("farm")[0]; // slot 1 -> base 33%
  const none = { speciesId: toro.id, mutationId: "NONE" };
  const gold = { speciesId: toro.id, mutationId: "GOLD" };
  const myst = { speciesId: SFB.mysteryOf("farm").id, mutationId: "NONE" };
  check("slot8 base chance 4%", Math.abs(SFB.frostChanceFor(none, 1, false) - 0.04) < 1e-9);
  check("slot1 base chance 33%", Math.abs(SFB.frostChanceFor({ speciesId: pollo.id, mutationId: "NONE" }, 1, false) - 0.33) < 1e-9);
  check("mystery base chance 1%", Math.abs(SFB.frostChanceFor(myst, 1, false) - 0.01) < 1e-9);
  check("gold mut x4 on slot8 = 16%", Math.abs(SFB.frostChanceFor(gold, 1, false) - 0.16) < 1e-9);
  check("gold mut on slot1 capped 33% at 1K", Math.abs(SFB.frostChanceFor({ speciesId: pollo.id, mutationId: "GOLD" }, 1, false) - 0.33) < 1e-9);
  check("5K tier x5: slot8 none -> 20%", Math.abs(SFB.frostChanceFor(none, 5, false) - 0.20) < 1e-9);
  check("boost token x2 stacks", Math.abs(SFB.frostChanceFor(none, 1, true) - 0.08) < 1e-9);
  // Full attempt flow with forced success.
  st.range = 60000; st.frostShards = 5000; st.frostTries = 0; st.frostBoostTokens = 0;
  st.instances.push({ uid: "frosttest", speciesId: toro.id, sizeId: "NORMAL", mutationId: "NONE", placed: false });
  const realRng = SFB.rng;
  SFB.rng = () => 0;
  const ok = SFB.frostAttempt("p1", "1k");
  SFB.rng = realRng;
  const inst = st.instances.find((x) => x.uid === "frosttest");
  check("frost attempt spends 1K shards", ok && st.frostShards === 4000);
  check("frost success sets FROST", inst && inst.mutationId === "FROST");
  check("try #1 banks 2x token (milestone)", (st.frostBoostTokens || 0) === 1 && st.frostTries === 1);
  // Failure keeps the animal (forced fail).
  st.instances.push({ uid: "frostfail", speciesId: pollo.id, sizeId: "NORMAL", mutationId: "NONE", placed: false });
  SFB.rng = () => 0.999;
  const ok2 = SFB.frostAttempt("p1", "1k"); // slot1 33% x2 token = 66% < 99.9% -> fail
  SFB.rng = realRng;
  const inst2 = st.instances.find((x) => x.uid === "frostfail");
  const toroInst = st.instances.find((x) => x.uid === "frosttest");
  check("failed attempt keeps animal unfrozen", ok2 && inst2 && inst2.mutationId === "NONE" && toroInst.mutationId === "FROST");
  check("insufficient shards rejected", SFB.frostAttempt("p1", "5k") === false);
  st.frostShards = 0;
}

console.log("[blizzard + frost moths]");
{
  check("blizzard config 30min/5min/3 zones/2 moths", SFB.cfg.blizzardEveryTicks === 36000 && SFB.cfg.blizzardDurationTicks === 6000 &&
    SFB.cfg.blizzardFrozenZones === 3 && SFB.cfg.mothsPerFrozenZone === 2);
  SFB.startBlizzard();
  check("blizzard freezes 3 zones", SFB._blizzardZones.length === 3);
  check("2 moths per frozen zone (6)", SFB.moths.size === 6);
  const mids = [...SFB.moths.keys()];
  const shardsBefore = st.frostShards || 0;
  SFB.handleDamagingMob("p1", mids[0], 1); // moths are shootable, not gated
  SFB.handleKilledMob("p1", mids[0]);
  check("moth kill awards shards (>=24)", (st.frostShards || 0) >= shardsBefore + 24);
  check("dead moth removed", !SFB.moths.has(mids[0]));
  check("moth drops are exact SFA tiers (24..700)", (() => {
    const tiers = [24, 40, 64, 110, 240, 400, 700];
    for (let i = 0; i < 2000; i++) if (!tiers.includes(SFB.mothDrop("NORMAL"))) return false;
    return true;
  })());
  check("rainbow moth pays x2 (max 1400)", (() => {
    let mx = 0;
    for (let i = 0; i < 4000; i++) mx = Math.max(mx, SFB.mothDrop("RAINBOW"));
    return mx > 700 && mx <= 1400;
  })());
  check("moth variant weights ~70/18/8/4", (() => {
    const counts = {};
    for (let i = 0; i < 4000; i++) { const v = SFB.rollMothVariant(); counts[v] = (counts[v] || 0) + 1; }
    return counts.NORMAL > 2400 && counts.RAINBOW < 320 && counts.GOLD > 480 && counts.GOLD < 1000;
  })());
  SFB.endBlizzard();
  check("blizzard end clears moths", SFB.moths.size === 0);
}

console.log("[pick up + lucky snipe + free chest + quest kinds]");
{
  // PICK UP: equip, then AltAction the clone.
  SFB.doEquipBest("p1");
  const placed = st.instances.find((x) => x.placed);
  check("equip best placed something for pickup test", !!placed);
  const cloneId = (SFB.clones.get("p1") || new Map()).get(placed.uid);
  check("clone exists for placed animal", !!cloneId);
  const before = SFB.placedCount(st);
  globalThis.onPlayerAltAction("p1", 0, 0, 0, null, cloneId);
  check("PICK UP returns animal to backpack", placed.placed === false && SFB.placedCount(st) === before - 1);
  // Debounce: instant repeat must not throw/double-apply.
  globalThis.onPlayerAltAction("p1", 0, 0, 0, null, cloneId);
  check("pickup debounce holds", placed.placed === false);
  SFB.doEquipBest("p1");
  // Lucky Snipe consumption.
  st.luckySnipes = 1;
  const beast = SFB.debugSpawnBeast("farm");
  SFB.handleDamagingMob("p1", beast.mobId, 1);
  check("lucky snipe consumed on catch", st.luckySnipes === 0);
  check("lucky snipe noted in catch chat", lastMsgContaining("LUCKY SNIPE") !== "");
  const luckyCaught = st.instances[st.instances.length - 1];
  check("lucky catch guarantees >=Gold mutation, >=Huge size",
    ["GOLD", "RUBY", "RAINBOW"].includes(luckyCaught.mutationId) &&
    SFB.rngCore.sizeById(luckyCaught.sizeId).mult >= 5);
  // Free chest cooldown.
  st.lastChestMs = 0;
  check("free chest claims", SFB.claimFreeChest("p1") === true);
  check("free chest grants 2x training", SFB.rangeBoostActive(st) === true);
  check("free chest cooldown rejects instant re-claim", SFB.claimFreeChest("p1") === false);
  check("quest reward kinds (cash/boost)", SFB.QUESTS[1].rewardKind === "boost10m" && SFB.QUESTS[0].rewardKind === "cash10m");
}

console.log("[clone wander animation]");
{
  let ok = true;
  for (let i = 0; i < 500; i++) {
    const t = SFB.cloneWanderTarget(0, -17.5, -56.5);
    if (t[0] < -23 || t[0] > -8.5 || t[2] < -62 || t[2] > -50) { ok = false; break; }
  }
  check("wander targets clamp inside plot 0", ok);
  SFB.doEquipBest("p1");
  check("equipped clones registered for wander", (SFB.cloneHome || new Map()).size >= 1);
  const first = SFB.cloneHome.entries().next().value;
  if (first) { first[1].next = 0; first[1].tx = 9999; first[1].tz = 9999; }
  SFB.sampleClones();
  check("sampleClones retargets without throwing", true);
}

console.log("[player animation]");
{
  const pen = SFB.cfg.pens[SFB.penByPlayer.get("p1")];
  camDirs.length = 0;
  positions.set("p1", [pen.dummy[0] - 2, pen.dummy[1], pen.dummy[2]]);
  SFB.autoTrainStep("p1");
  const last = camDirs[camDirs.length - 1];
  check("auto-train faces the dummy (+X lock-on)", !!last && Math.abs(last.dir[0] - 1) < 0.01 && Math.abs(last.dir[2]) < 0.01);
  positions.set("p1", pen.spawn.slice());
  const r1 = globalThis.onPlayerChat("p1", "!animtestme head_wave");
  const r2 = globalThis.onPlayerChat("p1", "!pose zombie");
  const r3 = globalThis.onPlayerChat("p1", "!pose none");
  check("animtestme/pose debug probes run clean", r1 === false && r2 === false && r3 === false);
}

console.log("[texture pack force + HUD compass/rightinfo]");
{
  positions.set("p2", [-20.5, 81.5, -40.5]);
  names.set("p2", "PackTester");
  mockPackOk = false;
  globalThis.onPlayerJoin("p2");
  check("no pack -> kicked with reason", kicks.some((k) => k.pid === "p2" && /texture pack/i.test(k.reason)));
  check("no-pack join assigns no pen", !SFB.penByPlayer.has("p2"));
  mockPackOk = true;
  globalThis.onPlayerJoin("p2");
  check("with pack -> joins normally", SFB.penByPlayer.has("p2"));
  globalThis.onPlayerLeave("p2");
  check("compass + rightInfo set via client options", (() => {
    const seen = [];
    const orig = globalThis.api.setClientOption;
    globalThis.api.setClientOption = (pid, key) => { if (pid === "p1") seen.push(key); };
    SFB.updateHud("p1");
    globalThis.api.setClientOption = orig;
    return seen.includes("rightInfoText") && seen.includes("compassTarget") && seen.includes("middleTextLower");
  })());
}

// --- 1:1 completeness batch: amount parser, range cap, unlock popups,
//     catch card, atmosphere fog, plaza NPCs ---
{
  check("parseAmount K/M/B/Qi", SFB.parseAmount("2.5M") === 2.5e6 && SFB.parseAmount("50K") === 50000 && SFB.parseAmount("3Qi") === 3e18);
  check("parseAmount plain/invalid", SFB.parseAmount("250") === 250 && !isFinite(SFB.parseAmount("abc")));
  const st = SFB.loadState("p1");
  st.rangeCap = st.range / 2;
  check("effectiveRange honors Range cap", SFB.effectiveRange(st) === st.rangeCap);
  st.rangeCap = 0;
  check("effectiveRange uncapped at 0", SFB.effectiveRange(st) === Math.floor(st.range * (1 + SFB.trailBonuses(st).rangePct / 100)));
  // NEW GUN popup: first unowned gun affordable (coins), once per gun.
  const savedOwned = st.ownedGuns.slice();
  const savedCoins = st.coins;
  const savedNotified = st.notifiedGunId;
  st.ownedGuns = savedOwned.slice(0, 1); // keep only Sidekick
  const nextGun = SFB.cfg.guns.find((g) => st.ownedGuns.indexOf(g.id) < 0);
  st.notifiedGunId = -1;
  st.coins = nextGun.cost + 1;
  const beforeMsgs = messages.length;
  SFB.checkUnlockPopups("p1", st);
  check("NEW GUN popup when next gun affordable", st.notifiedGunId === nextGun.id && messages.slice(beforeMsgs).some((m) => /NEW GUN/.test(m.text)));
  SFB.checkUnlockPopups("p1", st);
  check("NEW GUN popup fires only once per gun", messages.slice(beforeMsgs).filter((m) => /NEW GUN/.test(m.text)).length === 1);
  st.ownedGuns = savedOwned;
  st.coins = savedCoins;
  st.notifiedGunId = savedNotified;
  st.rangeCap = 0;
  SFB.saveState("p1");
  // Catch card -> middleTextUpper object + expiry stamp.
  const seenOpt = {};
  const origOpt = globalThis.api.setClientOption;
  globalThis.api.setClientOption = (pid, key, val) => { seenOpt[key] = val; };
  SFB.showCatchCard("p1", "RARE! Gold Cow", "#FFD700");
  globalThis.api.setClientOption = origOpt;
  check("catch card sets middleTextUpper + expiry", !!(seenOpt.middleTextUpper && /RARE/.test(seenOpt.middleTextUpper.str || "")) && SFB._upperHideAt.has("p1"));
  // Atmosphere: p1 inside snow band while a blizzard is active -> fog.
  globalThis.api.setPosition("p1", SFB.zoneById("snow").x0 + 2, 0, 0);
  const savedZones = SFB._blizzardZones.slice();
  const savedUntil = SFB._blizzardUntilTick;
  SFB._blizzardZones = ["snow"];
  SFB._blizzardUntilTick = SFB.tickCount + 100;
  const fogSeen = [];
  globalThis.api.setClientOption = (pid, key, val) => fogSeen.push(key + "=" + val);
  SFB.updateAtmosphere("p1");
  globalThis.api.setClientOption = origOpt;
  SFB._blizzardZones = savedZones;
  SFB._blizzardUntilTick = savedUntil;
  check("blizzard whiteout fog inside frozen zone", fogSeen.some((f) => f.startsWith("fogBlockDistanceOverride=")));
  SFB.ensurePlazaNpcs();
  check("plaza NPC stations spawn (6)", SFB.plazaNpcs.size === 6);
  SFB.ensureLeaderboards();
  check("global leaderboard meshes created (3)", (() => { const lb = meshCreated.filter((m) => m.type === "Leaderboard"); return lb.length === 3 && lb[0].opts.leaderboard === "mostAnimals" && lb[1].opts.title === "TOP MONEY" && lb[2].opts.leaderboard === "luckiestCatch"; })());
  st.stats.earned = 123456; st.stats.bestCatch = 777;
  SFB.syncLeaderboardValues("p1");
  check("lobbyLeaderboardValues synced", targetedSettings.some((t) => t.id === "p1" && t.setting === "lobbyLeaderboardValues" && t.val.topMoney === 123456 && t.val.luckiestCatch === 777 && typeof t.val.mostAnimals === "number"));
  check("plaza NPC bounty action runs clean", (() => { try { SFB.plazaNpcAction("p1", "bounty"); return true; } catch { return false; } })());
}


// --- self-building world: per-block setBlock placement + quality layout ---
{
  placedBlocks.clear();
  SFB._worldBuildQueued = false;
  SFB._buildQueue.length = 0;
  SFB.ensureWorldBuilt();
  check("world build queues rect fills", SFB._buildQueue.length > 100);
  for (let i = 0; i < 600 && SFB._buildQueue.length; i++) SFB.stepWorldBuild();
  check("world build queue drains", SFB._buildQueue.length === 0);
  const blk = (x, y, z) => placedBlocks.get(x + "," + y + "," + z);
  check("bedrock cap y1", blk(0, 1, 0) === "Bedrock");
  check("underlayer y79 Stone", blk(100, 79, 30) === "Stone");
  check("west skirt wall Stone Bricks", blk(-34, 50, 0) === "Stone Bricks");
  check("zone-colored skirt (snow segment Snow)", blk(80, 50, -70) === "Snow");
  check("farm chute checker (lime cell)", blk(10, 80, 5) === "Lime Concrete");
  check("side pad grass at z20 (simple map)", blk(10, 80, 20) === "Grass Block");
  check("lane strip Green Concrete at z0 (SFA green lane)", blk(10, 80, 0) === "Green Concrete");
  check("snow chute checker (white cell)", blk(80, 80, 5) === "White Concrete");
  check("volcano chute checker (black cell)", blk(180, 80, 5) === "Black Concrete");
  check("alien chute checker (blue cell)", blk(250, 80, 5) === "Blue Concrete");
  check("lane wall base Dirt y81", blk(13, 81, 13) === "Dirt");
  check("lane wall cap Grass y89 (8-high walls)", blk(10, 89, 13) === "Grass Block");
  check("terrace banks behind walls", blk(12, 90, 15) === "Grass Block" && blk(12, 91, 17) === "Grass Block" && blk(12, 85, 15) === "Dirt");
  check("open corridor: no arch beam/banner over lane (frames)", blk(76, 88, 0) === undefined && blk(76, 86, 0) === undefined);
  check("frame checker parity neighbours differ", blk(10, 80, 5) !== blk(11, 80, 5));
  check("lane wall grass fringe tooth present", blk(50, 88, 12) === "Grass Block");
  check("cave den black opening + ice trim (farm)", blk(9, 82, 13) === "Black Concrete" && blk(7, 85, 13) === "Ice Bricks");
  check("in-lane tiered tree (farm)", blk(9, 82, -11) === "Jungle Log" && blk(9, 83, -11) === "Jungle Leaves");
  check("wall-top tree trunk (farm)", blk(12, 90, -13) === "Jungle Log");
  check("starting paddock post + cliff + stocking + open gate", blk(-33, 82, -5) === "Maple Log" && blk(-34, 83, -4) === "Dirt" && blk(-33, 84, -6) === "Red Wool" && blk(-28, 81, 0) === undefined);
  check("spawn guide triangle flat on grass", blk(-30, 80, 0) === "Yellow Concrete" && blk(-30, 80, -1) === "Yellow Concrete" && blk(-29, 80, 0) === "Yellow Concrete");
  check("dummy-buy sign panel + red button", blk(-25, 84, -3) === "Yellow Concrete" && blk(-26, 83, -4) === "Red Concrete");
  check("plot gate sign panel", blk(-7, 82, -59) === "Jungle Wood Planks");
  check("forest mushroom cap in lane (frames)", blk(25, 83, -10) === "Red Wool");
  check("christmas cone tree tier (hub hill)", blk(-30, 95, -31) === "Jungle Leaves");
  check("plot0 pad Grass", blk(-24, 80, -56) === "Grass Block");
  check("plot0 fence y82 north (Maple)", blk(-20, 82, -63) === "Maple Fence");
  check("plot0 east gate fitted", blk(-8, 82, -56) === "Maple Fence Gate");
  check("training ring Bricks", blk(-17, 81, -58) === "Bricks");
  check("plaza floor grass (no medallion)", blk(-32, 80, 0) === "Grass Block");
  check("hub dummy cap Pumpkin", blk(-26, 87, -2) === "Pumpkin");
  check("grand stairs column mid", blk(-60, 50, 0) === "Stone Bricks" && blk(-60, 60, 0) === undefined);
  check("terrace bank dirt face", blk(13, 84, 15) === "Dirt");
  check("backdrop pad plain grass (simple map)", blk(83, 80, -40) === "Grass Block");
  check("pad horizon trees (simple map)", blk(9, 83, -35) === "Jungle Log" && blk(16, 83, 35) === "Jungle Log");
  check("no landmark clutter on pads (simple map)", blk(14, 93, -41) === undefined && blk(69, 86, -40) === undefined && blk(-33, 92, -69) === undefined);
  check("plot pedestal + maple fence", blk(-18, 82, -59) === "Pine Item Pedestal" && blk(-20, 82, -63) === "Maple Fence");
  check("hub grass + dummy eyes", blk(-27, 80, 0) === "Grass Block" && blk(-25, 86, -2) === "Black Wool" && blk(-26, 86, -2) === "Jungle Wood Planks");
  check("hub floor grass + orange path", blk(-30, 80, 6) === "Grass Block" && blk(0, 80, 0) === "Orange Concrete" && blk(0, 80, 1) === "Orange Concrete");
  check("gun shop stall awning stripes + arrow", blk(-32, 90, -11) === "Green Wool" && blk(-31, 90, -11) === "White Wool" && blk(-28, 88, -8) === "Yellow Concrete");
  check("gun shop flat awning + sign plank", blk(-28, 89, -13) === "Jungle Wood Planks" && blk(-28, 90, -13) === "Green Wool");
  check("shop dashed interact pad", blk(-29, 81, -8) === "White Concrete" && blk(-30, 81, -6) === "White Concrete" && blk(-25, 81, -7) === "White Concrete");
  check("open corridor at snow boundary (no haunch)", blk(76, 87, -2) === undefined && blk(76, 89, 0) === undefined);
  check("no colonnade bays (simple map)", blk(14, 85, 19) === undefined);
  check("farm gift prop stack", blk(11, 82, -10) === "Red Wool");
  check("hub floor plain grass centre", blk(-27, 80, 0) === "Grass Block");
  check("subzero portal + dome + exact statue", blk(270, 89, 0) === "Darkstone" && blk(265, 85, 40) === "Glass" && blk(265, 108, 0) === "Smooth Stone" && blk(265, 81, 0) === "Grass Slab");
  check("pen fence species + gate", blk(-16, 82, SFB.cfg.pens[0].z - 7) === "Maple Fence" && blk(-8, 82, SFB.cfg.pens[0].z) === "Maple Fence Gate" && blk(-16, 82, SFB.cfg.pens[1].z - 7) === "Pine Fence" && blk(-8, 82, SFB.cfg.pens[1].z) === "Pine Fence Gate");
  check("stall awning + trapdoor shutters", blk(-28, 90, -13) === "Green Wool" && blk(-29, 86, -13) === "Jungle Trapdoor");
  check("no supply annex (simple hub)", blk(-22, 81, -7) !== "Maple Door" && blk(-20, 82, -9) !== "Maple Ladder");
  check("lane walls + ledge + cage + twee", blk(103, 85, 13) === "Dirt" && blk(102, 89, 13) === "Grass Block" && blk(2, 81, 0) === "Smooth Stone" && blk(265, 81, -16) === "Smooth Darkstone" && blk(-4, 81, -10) === "Aspen Slab" && blk(6, 91, 0) === undefined);
  check("no watchtowers (simple map)", blk(-33, 91, -69) === undefined && blk(-33, 82, -67) === undefined);
  check("free chest gold + mouth", blk(-33, 81, -8) === "Yellow Concrete" && blk(-32, 82, -7) === "Black Wool");
  check("leaderboard headers blue/green/purple north wall", blk(-19, 87, -16) === "Blue Wool" && blk(-15, 87, -16) === "Green Wool" && blk(-11, 87, -16) === "Purple Wool");
  check("hub green hills tiers", blk(-30, 84, -18) === "Dirt" && blk(-30, 88, -24) === "Grass Block" && blk(-30, 88, 24) === "Grass Block");
  check("dummy white dashed ring", blk(-15, 81, -54) === "White Concrete");
  check("corridor grass not stone slab", blk(-2, 80, 10) === "Grass Block" && blk(4, 80, -12) === "Grass Block");
  check("pad tree canopy", blk(9, 86, -35) === "Jungle Leaves");
  SFB.ensureWorldBuilt();
  check("world build is idempotent (queued once)", SFB._buildQueue.length === 0);
  // Bloxdhub additions (BHUB-ANALYSIS.md): Person NPCs, gun displays,
  // static chairs, warp pads, hub music, beast naps.
  check("person NPC meshes with skins (6)", meshCreated.filter((m) => m.type === "Person" && ["Gun Shop", "Bounty Hunter", "Frost Machine", "Gnome", "Gate Knight", "GiftBot"].includes(m.name)).length === 6);
  check("plaza gnome + guard + giftbot kinds", [...SFB.plazaNpcs.values()].includes("gnome") && [...SFB.plazaNpcs.values()].includes("guard") && [...SFB.plazaNpcs.values()].includes("giftbot"));
  check("gun display meshes (9)", meshCreated.filter((m) => m.type === "BloxdBlock" && ["Wood Bow", "M1911", "MP40", "Gold Crossbow", "M16", "Diamond Crossbow", "AK-47", "TAR-21", "Astral Crossbow"].includes(m.opts.blockName)).length === 9);
  check("static chair parts (36)", meshCreated.filter((m) => m.type === "BloxdBlock").length === 45);
  check("warp pad plates placed", blk(0, 81, 11) === "Yellow Concrete" && blk(3, 82, 0) === "Yellow Concrete");
  check("warp pad teleports plaza->ledge", (() => { positions.set("p1", [0.5, 82, 11.5]); SFB.warpTick(); const pp = positions.get("p1"); return pp && pp[0] === 5.5 && pp[2] === 0.5; })());
  check("hub music scheduler fires + toggles", (() => {
    SFB._music.on = true; SFB._music.started = false; SFB._music.last = -1;
    const before = sounds.length;
    SFB.musicStep(1000000); SFB.musicStep(1000640);
    const fired = sounds.length > before;
    const off = SFB.musicToggle(null);
    const mid = sounds.length;
    SFB._music.started = false; SFB.musicStep(2000000); SFB.musicStep(2000640);
    const silent = sounds.length === mid;
    SFB.musicToggle(null);
    return fired && off === false && silent;
  })());
  check("beast sleep roll + wake restores", (() => {
    const b = SFB.spawnBeast("farm");
    if (!b) return false;
    if (!SFB._beastSleep(b)) return false;
    const slept = rotations.length > 0 && rotations[rotations.length - 1].rot[2] === Math.PI / 2 && aiStates.some((a) => a.state === "disabled");
    SFB._beastWake(b);
    const woke = rotations[rotations.length - 1].rot[2] === 0 && aiStates.some((a) => a.state === "idleBeforeWalking");
    return slept && woke;
  })());
  check("player skin mesh follows + applies", (() => {
    const mid = SFB.ensureSkinMesh("p1");
    const followed = mid !== null && mid !== undefined && follows.some((f) => f.id === mid);
    const applied = SFB.setSkin("p1", "nova") && skinUpdates.length > 0 && skinUpdates[skinUpdates.length - 1].opts.textures.skin === "skin_0_10" && SFB.loadState("p1").skin === "nova";
    const off = SFB.setSkin("p1", "off") && SFB.loadState("p1").skin === null;
    return followed && applied && off;
  })());
  check("scope zoom by gun tier", (() => {
    const gz1 = SFB.gunZoom(SFB.gunById("sidekick")) === 1 && SFB.gunZoom(SFB.gunById("abductor")) === 4;
    const st2 = SFB.loadState("p1"); const prevGun = st2.gunId; st2.gunId = "abductor";
    const on = SFB.toggleScope("p1") && zooms.length > 0 && zooms[zooms.length - 1].zoom === 4;
    const stepUp = SFB.toggleScope("p1") && zooms[zooms.length - 1].zoom === 6;
    const exact = SFB.setScopeZoom("p1", 2.5) && zooms[zooms.length - 1].zoom === 2.5;
    const off2 = SFB.setScopeZoom("p1", 1) && zooms[zooms.length - 1].zoom === 1;
    st2.gunId = prevGun; SFB.resetScope("p1");
    return gz1 && on && stepUp && exact && off2;
  })());
  check("dice-roll catch animation settles on reveal card", (() => {
    const seen3 = {};
    const orig3 = globalThis.api.setClientOption;
    globalThis.api.setClientOption = (pid2, key, val) => { seen3[key] = val; };
    SFB.playCatchAnim("p1", { rolls: [6, 6, 4], product: 144 }, "GOLD TESTER\nMythic\n+$1/s", "#FFD34D");
    const rolling = !!(seen3.middleTextUpper && /Luck/.test(seen3.middleTextUpper.str || ""));
    SFB.tickCount += 60;
    SFB.catchAnimTick();
    const settled = !!(seen3.middleTextUpper && /GOLD TESTER/.test(seen3.middleTextUpper.str || ""));
    globalThis.api.setClientOption = orig3;
    if (SFB._catchAnims) SFB._catchAnims.delete("p1");
    if (SFB._upperHideAt) SFB._upperHideAt.delete("p1");
    return rolling && settled;
  })());
  check("chair sitting pose + stand on drift", (() => {
    const partId = SFB._chairParts.keys().next().value;
    if (!partId || SFB._chairParts.size !== 36) return false;
    if (!SFB.sitChair("p1", partId)) return false;
    const sat = poses.length > 0 && poses[poses.length - 1].pose === "sitting" && SFB._sitting.has("p1");
    positions.set("p1", [999, 81, 999]); SFB.sitTick();
    const stood = !SFB._sitting.has("p1") && poses[poses.length - 1].pose === "standing";
    return sat && stood;
  })());
  check("builder wand corners + fill/clear + cap", (() => {
    gamemodes.set("p1", "Creative");
    if (!SFB.giveWand("p1")) return false;
    heldItems.set("p1", { name: "Stick" });
    targetInfos.set("p1", { position: [3, 81, 4] });
    if (!SFB.wandClick("p1", false)) return false;
    targetInfos.set("p1", { position: [5, 82, 6] });
    if (!SFB.wandClick("p1", true)) return false;
    if (!SFB.wandFill("p1", "Grass Block")) return false;
    for (let i = 0; i < 600 && SFB._buildQueue.length; i++) SFB.stepWorldBuild();
    const filled = blk(3, 81, 4) === "Grass Block";
    const cleared = SFB.wandClear("p1");
    for (let i = 0; i < 600 && SFB._buildQueue.length; i++) SFB.stepWorldBuild();
    const emptied = blk(3, 81, 4) === "Air";
    targetInfos.set("p1", { position: [0, 81, 0] }); SFB.wandClick("p1", false);
    targetInfos.set("p1", { position: [99, 81, 99] }); SFB.wandClick("p1", true);
    const capped = SFB.wandFill("p1", "Grass Block") === false;
    const gated = (() => { gamemodes.set("p2", "Survival"); return SFB.giveWand("p2") === false; })();
    return filled && cleared && emptied && capped && gated;
  })());
  check("mythic spawn announcement", (() => {
    const ms = SFB.species.find((sp) => sp.rarity === "Mythic");
    if (!ms) return false;
    const before = messages.length;
    const b = SFB.spawnBeast("farm", { species: ms });
    return !!b && messages.slice(before).some((m) => typeof m.text === "string" && m.text.indexOf("appeared in") >= 0);
  })());
  check("daily gift claim once", (() => {
    const first = SFB.claimGift("p1");
    const second = SFB.claimGift("p1");
    const day = new Date(SFB.now()).toISOString().slice(0, 10);
    return first === true && second === false && SFB.loadState("p1").giftDay === day;
  })());
  check("venomfang six dice + glacier dummy name", SFB.gunById("venomfang").dice.length === 6 && SFB.cfg.dummies.some((d) => d.name === "Glacier Dummy"));
  check("rare beasts spawn deep in zone", (() => {
    const mythic = SFB.species.find((sp) => sp.rarity === "Mythic");
    const common = SFB.species.find((sp) => sp.rarity === "Common");
    const b1 = SFB.spawnBeast("farm", { species: mythic });
    const b2 = SFB.spawnBeast("farm", { species: common });
    const z = SFB.zoneById("farm");
    return b1 && b2 && b1.spawnFrac === 0.73 && b1.target[0] > z.x0 + 8 && b2.target[0] < z.x0 + 8;
  })());
  check("bounty pool: daily set, reroll, bonus egg", (() => {
    const st3 = SFB.loadState("p1");
    st3.range = 999999999;
    const q = SFB.rollQuestDay(st3);
    if (!q.defs || q.defs.length !== 3) return false;
    if (typeof SFB.questProgress(st3, SFB.questDefById("meer6")) !== "number") return false;
    const before = q.defs.join(",");
    const r1 = SFB.rerollQuests("p1");
    const after = SFB.rollQuestDay(st3).defs.join(",");
    const r2 = SFB.rerollQuests("p1");
    const q4 = SFB.rollQuestDay(st3);
    q4.captures = 9999; q4.shots = 9999; q4.big = 9999; q4.zoneCaps = { savanna: 9999, snow: 9999 };
    const instBefore = st3.instances.length;
    SFB.checkQuests("p1", st3);
    const bonus = q4.bonusClaimed === true && st3.instances.length === instBefore + 1 && st3.rangeBoostUntil > SFB.now();
    return r1 === true && after !== before && r2 === false && bonus;
  })());
  check("group boost claim once (2x money+range 10m)", (() => {
    const st5 = SFB.loadState("p1");
    const first = SFB.claimGroup("p1");
    const second = SFB.claimGroup("p1");
    return first === true && second === false && SFB.moneyBoostActive(st5) && SFB.rangeBoostActive(st5);
  })());
  check("objective banner HUNT -> SHOOT (frames)", (() => {
    const stB = SFB.loadState("p1");
    const savedCaps = stB.stats.captures;
    const seen = [];
    const orig = globalThis.api.setClientOption;
    globalThis.api.setClientOption = (pid2, key, val) => { if (key === "middleTextUpper") seen.push(val && val.str); };
    if (SFB._upperHideAt) SFB._upperHideAt.delete("p1");
    stB.stats.captures = 0; SFB.updateHud("p1");
    stB.stats.captures = 1; SFB.updateHud("p1");
    globalThis.api.setClientOption = orig;
    stB.stats.captures = savedCaps; SFB.saveState("p1");
    return seen.indexOf("HUNT YOUR FIRST ANIMAL!") >= 0 && seen.indexOf("SHOOT AN ANIMAL!") >= 0;
  })());
}

console.log("[SFA audit: subzero/mystery/codes/caps/dice]");
{
  const sz = SFB.cfg.zones.find((z) => z.id === "subzero");
  check("subzero zone 5T gate $330T stage", sz && sz.gate === 5000000000000 && sz.stageCash === 330000000000000);
  const hydra = SFB.speciesById["frost_hydra"];
  check("frost hydra $99Qa 1/100000 slot12", hydra && hydra.baseIncome === 99000000000000000 && hydra.odds === 100000 && hydra.slot === 12);
  const comet = SFB.speciesById["comet_dragon"];
  check("comet dragon mystery $6.375Qa (wiki)", comet && comet.baseIncome === 6375000000000000 && comet.odds === 373);
  const zc = SFB.speciesById["zombie_cow"];
  check("zombie cow mystery $125 1/33 (wiki)", zc && zc.baseIncome === 125 && zc.odds === 33);
  const fgk = SFB.speciesById["frost_giant_king"];
  check("frost giant king $16.5Qa subzero mystery x2", fgk && fgk.baseIncome === 16500000000000000);
  const big = { range: 20000000000000, trails: {}, rangeCap: 0 };
  check("range hard cap 13.3T", SFB.effectiveRange(big) === 13300000000000);
  const okMoney = SFB.redeemCode("p1", "GUNDRIP");
  const stNow = SFB.loadState("p1");
  check("GUNDRIP 2x money code", okMoney && SFB.moneyBoostActive(stNow) && stNow.redeemedCodes.includes("GUNDRIP") && !SFB.redeemCode("p1", "GUNDRIP"));
  check("R4NG3 expired refused", !SFB.redeemCode("p1", "R4NG3"));
  const roll = SFB.rngCore.diceRoll(SFB.gunById("sidekick"), () => 0.999, { v: 1, x: 1 });
  check("extra dice join roll (1+2=3 rolls)", roll.rolls.length === 3);
  const bullSp = SFB.speciesById["bull"];
  check("real roster ids", bullSp.name === "Bull" && SFB.speciesById["chick"].name === "Chick" && SFB.speciesById["frost_hydra"].name === "Frost Hydra");
  SFB.addCoins(stNow, SFB.cfg.mysteryPassCost);
  check("mystery x5 pass purchasable", SFB.buyMysteryPass("p1") === true && stNow.mysteryBoost === true && !SFB.buyMysteryPass("p1"));
}

console.log(failures === 0 ? "\nALL TESTS PASSED" : "\n" + failures + " TEST(S) FAILED");
process.exit(failures === 0 ? 0 : 1);
