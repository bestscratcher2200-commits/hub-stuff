#!/usr/bin/env node
/* Renders a top-down preview PNG of the self-built map from the builder's
 * actual placement data (mock setBlock recorder), coloured per block type
 * with height shading. Usage: node tools/build.mjs && node tools/render-map.mjs
 * Output: map-preview.png next to world-code.js. */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const code = readFileSync(join(root, "world-code.js"), "utf8");

let seed = 987654321;
globalThis.__SFB_RNG__ = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};
const positions = new Map();
const placedBlocks = new Map();
globalThis.api = {
  isUsingCustomGameTexturePack: () => true,
  kickPlayer: () => {},
  getPlayerDbValue: () => null,
  setPlayerDbValue: () => {},
  getPosition: (id) => positions.get(id) ?? null,
  setPosition: (pid, x, y, z) => positions.set(pid, [x, y, z]),
  getEntityName: (id) => String(id),
  getPlayerIds: () => [],
  sendMessage: () => {},
  broadcastMessage: () => {},
  broadcastSound: () => {},
  giveItem: () => {},
  setItemSlot: () => {},
  setClientOption: () => {},
  configureShopCategory: () => {},
  createShopItemForPlayer: () => {},
  attemptSpawnMob: (type, x, y, z) => {
    const id = "m" + x + "," + z;
    positions.set(id, [x, y, z]);
    return id;
  },
  setMobAiState: () => {},
  setTargetedPlayerSettingForEveryone: () => {},
  setLifeformScale: () => {},
  setBlockRect: () => {},
  setBlock: (x, y, z, name) => placedBlocks.set(x + "," + y + "," + z, name),
  deleteEntity: () => {},
  setCameraDirection: () => {},
};
for (const cb of ["onPlayerClick", "onPlayerJoin", "onPlayerLeave", "onRespawnRequest",
  "onPlayerDamagingOtherPlayer", "onPlayerDamagingMob", "onPlayerKilledMob",
  "onPlayerBoughtShopItem", "onPlayerChat", "onPlayerAltAction", "tick",
  "SFB_ROSTER", "SFB_MYSTERY", "SFB_SCALED"]) {
  globalThis[cb] = undefined;
}
eval(code + "\n;globalThis.SFB = SFB;");
const SFB = globalThis.SFB;
SFB.ensureWorldBuilt();
let guard = 0;
while (SFB._buildQueue.length && guard++ < 2000) SFB.stepWorldBuild();
console.log("placed blocks:", placedBlocks.size, "in", guard, "steps");
writeFileSync("/tmp/placed-blocks.json", JSON.stringify([...placedBlocks.entries()]));
console.log("dumped /tmp/placed-blocks.json");
