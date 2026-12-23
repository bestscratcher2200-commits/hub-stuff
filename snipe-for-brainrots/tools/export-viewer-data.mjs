#!/usr/bin/env node
/* Exports the autobuild's placement data as a compact grid for the 3D
 * viewer (viewer/index.html): per (x,z) column the top block height above
 * baseY=79 and a palette colour index. Run tools/build.mjs first, then:
 *   node tools/export-viewer-data.mjs   -> writes viewer/mapdata.json */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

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
for (const cb of ["onPlayerJoin", "onPlayerLeave", "onRespawnRequest",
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
console.log("placed blocks:", placedBlocks.size);

// --- top block per column ---
const X0 = -42, X1 = 282, Z0 = -76, Z1 = 76, BASE_Y = 79;
const W = X1 - X0 + 1, H = Z1 - Z0 + 1;
const topName = new Map(); // "x,z" -> [topY, name]
for (const [key, name] of placedBlocks) {
  const [x, y, z] = key.split(",").map(Number);
  if (x < X0 || x > X1 || z < Z0 || z > Z1 || y < 80 || y > 96) continue;
  const k = x + "," + z;
  const cur = topName.get(k);
  if (!cur || y > cur[0]) topName.set(k, [y, name]);
}

function colorOf(n) {
  n = n || "";
  const rules = [
    ["Green Concrete", [45, 215, 80]], ["Orange Concrete", [250, 135, 35]],
    ["Grass Block", [100, 190, 80]], ["Glow Lamp", [255, 242, 175]],
  ];
  for (const [exact, c] of rules) if (n === exact) return c;
  if (n.startsWith("Yellow")) return [248, 205, 45];
  if (n.startsWith("Black")) return [28, 28, 34];
  if (n.startsWith("White")) return [242, 242, 242];
  if (n.startsWith("Light Gray")) return [175, 175, 180];
  if (n.startsWith("Gray")) return [125, 125, 130];
  if (n.startsWith("Blue")) return [65, 115, 235];
  if (n.startsWith("Purple")) return [155, 75, 225];
  if (n.startsWith("Green")) return [65, 185, 95];
  if (n.startsWith("Red")) return [218, 65, 58];
  if (n.startsWith("Pink")) return [248, 165, 205];
  if (n.startsWith("Orange")) return [243, 145, 55];
  if (n.startsWith("Cyan")) return [95, 215, 220];
  if (n.includes("Snow")) return [242, 250, 255];
  if (n.includes("Ice")) return [170, 220, 248];
  if (n.includes("Obsidian") || n.includes("Darkstone")) return [42, 30, 64];
  if (n.includes("Magma")) return [238, 100, 28];
  if (n.includes("Water")) return [65, 125, 242];
  if (n.includes("Sand")) return [228, 208, 155];
  if (n.includes("Mycelium")) return [155, 115, 155];
  if (n.includes("Nether")) return [125, 65, 58];
  if (n.includes("End Stone")) return [222, 228, 175];
  if (n.includes("Leaves")) return [60, 145, 65];
  if (n.includes("Planks") || n.includes("Log") || n.includes("Wood")) return [175, 135, 85];
  if (n.includes("Brick")) return [155, 95, 80];
  if (n.includes("Stone") || n.includes("Cobble") || n.includes("Smooth")) return [140, 140, 145];
  if (n.includes("Dirt")) return [135, 100, 68];
  if (n.includes("Glass") || n.includes("Crystal")) return [175, 230, 240];
  if (n.includes("Pumpkin") || n.includes("Lantern")) return [248, 180, 65];
  if (n.includes("Cactus")) return [55, 155, 75];
  if (n.includes("Coral")) return [243, 135, 145];
  if (n.includes("Fence")) return [155, 115, 75];
  return [195, 125, 165];
}

const palette = [];
const paletteIdx = new Map();
const heights = new Uint8Array(W * H);
const colors = new Uint8Array(W * H);
let filled = 0;
for (const [k, [topY, name]] of topName) {
  const [x, z] = k.split(",").map(Number);
  const i = (z - Z0) * W + (x - X0);
  heights[i] = Math.min(17, topY - BASE_Y);
  const c = colorOf(name).join(",");
  if (!paletteIdx.has(c)) {
    paletteIdx.set(c, palette.length);
    palette.push(colorOf(name));
  }
  colors[i] = paletteIdx.get(c);
  filled++;
}
const out = {
  bounds: { x0: X0, x1: X1, z0: Z0, z1: Z1, baseY: BASE_Y },
  palette,
  heights: Buffer.from(heights).toString("base64"),
  colors: Buffer.from(colors).toString("base64"),
};
const dest = join(root, "viewer", "mapdata.json");
writeFileSync(dest, JSON.stringify(out));
console.log("columns:", filled, "palette:", palette.length, "->", dest,
  "(" + (JSON.stringify(out).length / 1024).toFixed(0) + " KB)");
