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
const db = new Map();
let shopCalls = 0;
const spawned = [];
globalThis.api = {
  setMaxPlayers: () => {},
  getPlayerDbValue: (pid, key) => db.get(pid + ":" + key) ?? null,
  setPlayerDbValue: (pid, key, val) => db.set(pid + ":" + key, val),
  getPosition: (id) => positions.get(id) ?? null,
  setPosition: (pid, x, y, z) => positions.set(pid, [x, y, z]),
  getEntityName: (id) => names.get(id) ?? String(id),
  getPlayerIds: () => [...positions.keys()].filter((k) => typeof k === "string" && k.startsWith("p")),
  sendMessage: (pid, text) => messages.push({ pid, text }),
  broadcastMessage: (text) => messages.push({ pid: "*", text }),
  broadcastSound: () => {},
  giveItem: () => {},
  setItemSlot: () => {},
  setClientOption: () => {},
  configureShopCategory: () => {},
  createShopItemForPlayer: () => { shopCalls++; },
  attemptSpawnMob: (type, x, y, z, opts) => { const id = "mob" + (++nextEid); positions.set(id, [x, y, z]); spawned.push({ id, type, x, y, z, opts }); return id; },
  setMobAiState: () => {},
  setTargetedPlayerSettingForEveryone: () => {},
  setLifeformScale: () => {},
  deleteEntity: (id) => positions.delete(id),
  setCameraDirection: () => {},
};
// Callback globals are bare assignments in worldCode.js. In Bloxd's VM they
// pre-exist as globals; in ESM strict eval we must pre-declare EVERY one or
// the assignment throws ReferenceError ("onX is not defined").
for (const cb of ["onPlayerJoin", "onPlayerLeave", "onRespawnRequest",
  "onPlayerDamagingOtherPlayer", "onPlayerDamagingMob", "onPlayerKilledMob",
  "onPlayerBoughtShopItem", "onPlayerChat", "tick",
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
check("168 species (144 zone + 18 mystery + 6 scaled)", SFB.species.length === 168);
check("18 zones", SFB.cfg.zones.length === 18);
check("farm gate 0 / alien gate 2T", SFB.zoneById("farm").gate === 0 && SFB.zoneById("alien").gate === 2000000000000);
check("farm stage cash $1, alien slot8 base $1.275Qa", SFB.zoneById("farm").stageCash === 1 && SFB.zonePool("alien")[7].baseIncome === 51000000000000 * 25);
check("farm slot8 base $25, mystery $125", SFB.zonePool("farm")[7].baseIncome === 25 && SFB.mysteryOf("farm").baseIncome === 125);
check("21 guns, 19 dummies", SFB.cfg.guns.length === 21 && SFB.cfg.dummies.length === 19);
check("8 sizes, 6 mutations", SFB.cfg.sizes.length === 8 && SFB.cfg.mutations.length === 6);
check("void dummy $400Qi +100M", SFB.cfg.dummies[18].cost === 400000000000000000 && SFB.cfg.dummies[18].gain === 100000000);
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
  check("wild spawns weighted: slot1 >> slot8 (" + (counts["pollo_razzo"] || 0) + " vs " + (counts["toro_tuono"] || 0) + ")",
    (counts["pollo_razzo"] || 0) > (counts["toro_tuono"] || 0) * 3);
}

console.log("[income math]");
{
  const toro = SFB.speciesById["toro_tuono"]; // farm slot 8, base $25
  const inst = { uid: "t", speciesId: toro.id, sizeId: "NORMAL", mutationId: "NONE", placed: true };
  check("toro normal income $25/s", SFB.rngCore.instanceIncome(inst) === 25);
  const inst2 = { uid: "t2", speciesId: toro.id, sizeId: "HUGE", mutationId: "GOLD", placed: true };
  check("huge gold toro $375/s", SFB.rngCore.instanceIncome(inst2) === 375);
  check("sell = 60s of income", SFB.rngCore.sellValue(inst2) === 375 * 60);
  const frost = { uid: "t3", speciesId: toro.id, sizeId: "NORMAL", mutationId: "FROST", placed: true };
  check("frost toro $375/s (x15)", SFB.rngCore.instanceIncome(frost) === 375);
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
  check("caught instance placed (free slot)", st.instances[st.instances.length - 1].placed === true);
  check("capture chat shows Luck", lastMsgContaining("Luck x") !== "");
  check("beast despawned after capture", !SFB.beasts.has(beast.mobId));
  check("stats.captures incremented", st.stats.captures === 1);
  check("index marked seen", Object.keys(st.indexSeen).length >= 1);
  check("pen clone spawned", (SFB.clones.get("p1") || new Map()).size === SFB.placedCount(st));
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
  st.instances.push({ uid: "scaltest", speciesId: "drago_giada", sizeId: "NORMAL", mutationId: "NONE", placed: false });
  const lenBefore = st.instances.length;
  const r = SFB.doSellAll("p1");
  check("sell all sells backpack, keeps scaled", r.sold === 1 && st.instances.length === lenBefore - 1 &&
    st.instances.some((x) => x.uid === "scaltest"));
  check("buy dummy path (straw $1.5K)", (() => { SFB.addCoins(st, 10000); return SFB.buyNextDummy("p1") && st.dummyLvl === 1; })());
  check("buy farm level (slots 8->10)", (() => { SFB.addCoins(st, 10000); return SFB.buyFarmLevel("p1") && SFB.penSlotsOf(st) === 10; })());
  check("scaled egg hatch with funds", (() => { SFB.addCoins(st, SFB.cfg.scaledEggCost); const n = st.instances.length; const ok = SFB.buyScaledEgg("p1"); return ok && st.instances.length === n + 1 && SFB.speciesById[st.instances[st.instances.length - 1].speciesId].kind === "scaled"; })());
}

console.log("[scaled + trails + offline]");
{
  const save = st.instances;
  st.instances = [
    { uid: "a", speciesId: "toro_tuono", sizeId: "NORMAL", mutationId: "NONE", placed: true }, // $25
    { uid: "b", speciesId: "drago_giada", sizeId: "NORMAL", mutationId: "NONE", placed: true }, // 600% of best = $150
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
  const fake = { lastSeenMs: SFB.now() - 3600000, instances: [{ uid: "a", speciesId: "toro_tuono", sizeId: "NORMAL", mutationId: "NONE", placed: true }], trails: {} };
  check("offline 3.34%/24h formula", SFB.offlineGain(fake, SFB.now()) === 2955);
  st.instances = save;
}

console.log("[lane maintenance]");
{
  for (let i = 0; i < 5; i++) { SFB.tickCount++; SFB.maintainBeasts(); }
  let count = 0;
  for (const b of SFB.beasts.values()) count++;
  check("lane keeps 36 beasts up (2 x 18 zones), got " + count, count >= 36);
  check("beasts walk on the 3 lanes", [...SFB.beasts.values()].every((b) => SFB.cfg.lanes.includes(b.laneZ)));
}

console.log("[chat commands + codes]");
{
  messages.length = 0;
  const ret = globalThis.onPlayerChat("p1", "!stats");
  check("!stats replies and suppresses", lastMsgContaining("Cash") !== "" && ret === false);
  globalThis.onPlayerChat("p1", "!debugcoins 5000");
  check("!debugcoins works", st.coins >= 5000);
  globalThis.onPlayerChat("p1", "!code R4NG3");
  check("!code R4NG3 activates 2x training", SFB.rangeBoostActive(st) === true);
  globalThis.onPlayerChat("p1", "!code WRONG");
  check("bad code rejected (boost window unchanged)", lastMsgContaining("Invalid code") !== "");
}

console.log(failures === 0 ? "\nALL TESTS PASSED" : "\n" + failures + " TEST(S) FAILED");
process.exit(failures === 0 ? 0 : 1);
