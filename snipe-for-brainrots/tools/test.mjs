#!/usr/bin/env node
/* Mock-Bloxd test harness. Stubs the `api` object + callback globals,
 * loads world-code.js (the built bundle), and drives the real game logic:
 * join -> dummy train -> capture near/far -> sell -> buy gun -> shop.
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
let spawned = [];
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
  attemptSpawnMob: (type, x, y, z) => { const id = "mob" + (++nextEid); positions.set(id, [x, y, z]); spawned.push({ id, type, x, y, z }); return id; },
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
  "onPlayerBoughtShopItem", "onPlayerChat", "tick"]) {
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
check("40 species defined", SFB.species.length === 40);
check("5 zones defined", SFB.cfg.zones.length === 5);
check("7 guns defined", SFB.cfg.guns.length === 7);
check("6 dummies defined", SFB.cfg.dummies.length === 6);
check("gun items use verified names", SFB.cfg.guns[0].item === "Wood Bow" && SFB.cfg.guns[1].item === "Iron Crossbow" && SFB.cfg.guns[6].item === "Astral Crossbow");
check("firearms carry Ammo, bows carry Arrow", SFB.cfg.guns[2].ammoItem === "Ammo" && SFB.cfg.guns[0].ammoItem === "Arrow");
check("zone variations resolve", SFB.variationFor("snow", "Wolf") === "white" && SFB.variationFor("cosmic", "Stalker") === "void" && SFB.variationFor("meadow", "Wolf") === null);

console.log("[pure math]");
check("d6 range", [0, 0.2, 0.4, 0.6, 0.8, 0.99].every((v) => SFB.rngCore.rollDie("normal", () => v) >= 1 && SFB.rngCore.rollDie("normal", () => v) <= 6));
check("rainbow die doubles", SFB.rngCore.rollDie("rainbow", () => 0.999) === 12);
const dice = SFB.rngCore.diceRoll(SFB.cfg.guns[2]); // m1911 normal+golden
check("m1911 two dice", dice.rolls.length === 2 && dice.product >= 1 && dice.product <= 36);
const eff = SFB.rngCore.effectiveLuck(50, 60, 1);
check("pity+dice effective luck", Math.abs(eff - (1 + 50 * 0.08) * 60) < 0.01);
check("sell formula 4^0.85", SFB.rngCore.sellValue(4) === Math.max(2, Math.round(4 * Math.pow(4, 0.85))));
check("sell formula 1M", SFB.rngCore.sellValue(1000000) === Math.round(4 * Math.pow(1000000, 0.85)));
const big = SFB.rngCore.sizeForLuck(1500);
check("colossal at luck 1500", big.id === "COLOSSAL" && big.mult === 5);
check("mutation roll gold band", SFB.rngCore.rollMutation(() => 0.01).id === "GOLD");
check("mutation roll rainbow band", SFB.rngCore.rollMutation(() => 0.001).id === "RAINBOW");
check("pity reset at 50+", SFB.rngCore.nextPity(12, { chance: 50 }) === 0);
check("pity grows below 50", SFB.rngCore.nextPity(12, { chance: 49 }) === 13);

// statistical sanity: at luck 1, common species dominate the meadow pool
{
  const counts = {};
  for (let i = 0; i < 600; i++) {
    const r = SFB.rngCore.captureRoll(SFB.zonePool("meadow"), 0, 1);
    counts[r.species.id] = (counts[r.species.id] || 0) + 1;
  }
  const rarest = SFB.zonePool("meadow").reduce((a, b) => (a.chance > b.chance ? a : b));
  check("base luck: rarest meadow species is uncommon in 600 rolls (" + (counts[rarest.id] || 0) + " hits)", (counts[rarest.id] || 0) <= 12);
  const common = SFB.zonePool("meadow").reduce((a, b) => (a.chance < b.chance ? a : b));
  check("base luck: common species frequent (" + (counts[common.id] || 0) + ")", (counts[common.id] || 0) >= 100);
}

console.log("[join + pens]");
globalThis.onPlayerJoin("p1");
const st = SFB.loadState("p1");
check("starting coins 25", st.coins === 25);
check("starting range 45", st.range === 45);
check("pen assigned", SFB.penByPlayer.has("p1"));
check("starter bow equipped+owned", st.gunId === "bow" && st.ownedGuns.length === 1);
check("dummy spawned for pen", SFB.dummyBySlot.size >= 1);

console.log("[dummy training]");
{
  const dummyId = SFB.dummyBySlot.get(SFB.penByPlayer.get("p1"));
  positions.set(dummyId, [-16.5, 81.5, -55.5]);
  for (let i = 0; i < 40; i++) SFB.handleDamagingMob("p1", dummyId, 1);
  check("40 wood hits = +40 range (85)", st.range === 85);
  check("stats dummyHits tracked", st.stats.dummyHits === 40);
}

console.log("[capture near]");
{
  const beast = SFB.debugSpawnBeastNear("p1", 0); // 10 blocks east of player
  positions.set(beast.mobId, [positions.get("p1")[0] + 10, 81.5, positions.get("p1")[2]]);
  const before = st.instances.length;
  const ret = SFB.handleDamagingMob("p1", beast.mobId, 1);
  check("capture returns damage (not blocked)", ret === 1);
  check("instance added", st.instances.length === before + 1);
  check("capture chat shown", lastMsgContaining("Dice [") !== "");
  check("beast despawned after capture", !SFB.beasts.has(beast.mobId));
  check("stats.captures incremented", st.stats.captures === 1);
}

console.log("[too far gate]");
{
  const beast = SFB.debugSpawnBeastNear("p1", 300); // ~310 blocks away, range 85
  positions.set(beast.mobId, [positions.get("p1")[0] + 310, 81.5, positions.get("p1")[2]]);
  const before = st.instances.length;
  const ret = SFB.handleDamagingMob("p1", beast.mobId, 1);
  check("too-far blocks capture (preventDamage)", ret === "preventDamage");
  check("no instance added", st.instances.length === before);
  check("TOO FAR message shown", lastMsgContaining("TOO FAR") !== "");
  check("beast still alive", SFB.beasts.has(beast.mobId));
}

console.log("[perfect shot]");
{
  st.range = 100;
  const beast = SFB.debugSpawnBeastNear("p1", 0);
  positions.set(beast.mobId, [positions.get("p1")[0] + 90, 81.5, positions.get("p1")[2]]); // 90% of range
  SFB.handleDamagingMob("p1", beast.mobId, 1);
  check("perfect stat incremented", st.stats.perfects >= 1);
  check("best longshot recorded", st.stats.bestLongshot >= 90);
}

console.log("[shop / economy]");
{
  SFB.addCoins(st, 100000); // test grant
  check("buy crossbow ok", SFB.buyGun("p1", "crossbow") === true);
  check("crossbow equipped", st.gunId === "crossbow");
  st.coins = 0;
  check("insufficient funds fails gracefully", SFB.buyGun("p1", "m1911") === false);
  // Sell path: placed instances are protected; a backpack one sells.
  const spSell = SFB.zonePool("meadow")[0];
  st.instances.push({ uid: "selltest", speciesId: spSell.id, sizeId: "NORMAL", mutationId: "NONE", placed: false });
  const lenBefore = st.instances.length;
  const coinsBefore = st.coins;
  const r = SFB.doSellAll("p1");
  check("sell all sells backpack instance only", r.sold === 1 && r.gained > 0 && st.instances.length === lenBefore - 1);
  check("coins increased by sale amount", st.coins === coinsBefore + r.gained);
  check("buy dummy path (stone 150)", (() => { SFB.addCoins(st, 1000); return SFB.buyNextDummy("p1") && st.dummyLvl === 1; })());
  check("buy pen slot path (slot 4 = 5000)", (() => { SFB.addCoins(st, 10000); return SFB.buyPenSlot("p1") && st.penSlots === 4; })());
  check("equip best keeps placed count in slots", (() => { SFB.equipBest(st); return st.instances.filter((x) => x.placed).length <= st.penSlots; })());
}

console.log("[income]");
{
  const sp = SFB.zonePool("meadow")[0];
  const fake = { uid: "t1", speciesId: sp.id, sizeId: "NORMAL", mutationId: "NONE", placed: true };
  st.instances = [fake];
  const inc = SFB.penIncome(st);
  check("pen income = sell/100", Math.abs(inc - SFB.rngCore.sellValue(sp.chance) / 100) < 0.001);
  const before = st.coins;
  SFB.accrueIncome("p1", st, 100, 1);
  check("accrue 100s adds ~income*100", st.coins >= before + Math.floor(inc * 100) - 1);
  SFB.equipBest(st);
}

console.log("[lane maintenance]");
{
  for (let i = 0; i < 5; i++) { SFB.tickCount++; SFB.maintainBeasts(); }
  let count = 0;
  for (const b of SFB.beasts.values()) if (!b.golden) count++;
  check("lane keeps ~10 beasts up (2/zone), got " + count, count >= 10);
}

console.log("[chat commands]");
{
  messages.length = 0;
  const ret = globalThis.onPlayerChat("p1", "!stats");
  check("!stats replies and suppresses", lastMsgContaining("Range") !== "" && ret === false);
  globalThis.onPlayerChat("p1", "!debugcoins 5000");
  check("!debugcoins works", st.coins >= 5000);
}

console.log(failures === 0 ? "\nALL TESTS PASSED" : "\n" + failures + " TEST(S) FAILED");
process.exit(failures === 0 ? 0 : 1);
