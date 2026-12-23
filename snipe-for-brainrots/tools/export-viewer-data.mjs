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
console.log("placed blocks:", placedBlocks.size);

// --- every placed block in the surface band (viewer renders full blocks,
// so arch beams / awnings / overhangs show true to the game) ---
const X0 = -42, X1 = 282, Z0 = -76, Z1 = 76, BASE_Y = 79;
const cellBlocks = []; // [x, y, z, name]
for (const [key, name] of placedBlocks) {
  const [x, y, z] = key.split(",").map(Number);
  if (x < X0 || x > X1 || z < Z0 || z > Z1 || y < 80 || y > 140) continue; // top raised for exact tall pieces (bridge gateway)
  cellBlocks.push([x, y, z, name]);
}

// --- real Bloxd textures: tile rects from the Build Explorer registry ---
// (wip/workshop/schematics/build-explorer/data/registry.json; same data the
// 32-build viewer renders with. Atlas image: viewer/vendor/texture-atlas.png.)
const REG = {};
try {
  const reg = JSON.parse(readFileSync(join(root, "..", "wip", "workshop", "schematics", "build-explorer", "data", "registry.json"), "utf8"));
  for (const e of Object.values(reg.entries || {})) {
    if (!e || !e.tiles) continue;
    const base = String(e.name || "").split("|meta|")[0];
    if (base && !(base in REG)) REG[base] = e;
  }
} catch (err) { console.log("registry unavailable, flat colours only:", err.message); }
const TILE_ALIAS = { "Placed Water": "Water", "Glow Lamp": "Lantern" };
function tileEntryFor(name) {
  const base = String(name || "").split("|meta|")[0];
  if (REG[base]) return REG[base];
  if (TILE_ALIAS[base] && REG[TILE_ALIAS[base]]) return REG[TILE_ALIAS[base]];
  // Registry subset only carries some wood variants: borrow a sibling's
  // tiles (e.g. Plum Fence -> Pine Fence, Maple Fence Gate -> Pine Fence Gate).
  const suffix = base.replace(/^(Maple|Pine|Plum|Cedar|Aspen|Jungle|Palm|Pear|Cherry|Spectral|Mango)\s+/, "");
  if (suffix !== base) {
    for (const k of Object.keys(REG)) if (k === suffix || k.endsWith(" " + suffix)) return REG[k];
  }
  return null;
}

function colorOf(n) {
  n = n || "";
  const base = n.replace(/ (Slab|Stairs|Fence Gate|Fence|Trapdoor|Door|Carpet|Ladder)$/, "");
  const rules = [
    ["Green Concrete", [45, 215, 80]], ["Orange Concrete", [250, 135, 35]],
    ["Grass Block", [100, 190, 80]], ["Glow Lamp", [255, 242, 175]],
  ];
  for (const [exact, c] of rules) if (n === exact) return c;
  if (base === "Grass") return [100, 190, 80];
  if (base === "Vines" || base === "Dangling Vine") return [60, 145, 65];
  if (n.includes("Iron")) return [150, 150, 155];
  if (/(Maple|Jungle|Pine|Cedar|Aspen|Pear|Plum|Palm|Cherry|Mango|Birch)/.test(base) && !/Leaves/.test(base)) return [175, 135, 85];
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
  if (n.includes("Fence") || n.includes("Pedestal") || n.includes("Item Pedestal")) return [165, 125, 80];
  if (n.startsWith("Maple")) return [195, 155, 100];
  if (n === "Bricks") return [168, 90, 74];
  return [165, 165, 170];
}

// Partial-block shape codes for the viewer: 0 full, 1 slab, 2 stairs,
// 3 fence, 4 fence gate, 5 trapdoor, 6 carpet, 7 door, 8 ladder, 9 vine,
// 10 flower/cross tuft. Derived from the registry's model classes.
function shapeOf(n) {
  if (!n) return 0;
  if (n.includes("Fence Gate")) return 4;
  if (n.includes("Trapdoor")) return 5;
  if (n.includes("Slab")) return 1;
  if (n.includes("Stairs")) return 2;
  if (n.includes("Ladder")) return 8;
  if (n.includes("Carpet")) return 6;
  if (n.includes("Door")) return 7;
  if (n === "Vines" || n === "Dangling Vine") return 9;
  if (n.includes("Fence")) return 3;
  if (["Poppy", "Dandelion", "Pink Tulip", "Daisy", "Bluebell", "Orange Tulip", "White Tulip", "Allium", "Grass"].includes(n)) return 10;
  return 0;
}
const palette = [];
const paletteIdx = new Map();
const blockTable = []; // { n, t:[tiles]|null, tr, c:[rgb] } — cs[] indexes this
const blockIdx = new Map();
const xs = new Uint16Array(cellBlocks.length);
const ys = new Uint8Array(cellBlocks.length);
const zs = new Uint8Array(cellBlocks.length);
const cs = new Uint8Array(cellBlocks.length);
const ss = new Uint8Array(cellBlocks.length);
cellBlocks.forEach(([x, y, z, name], i) => {
  xs[i] = x - X0;
  ys[i] = y - 80;
  zs[i] = z - Z0;
  const rgb = colorOf(name);
  const c = rgb.join(",");
  if (!paletteIdx.has(c)) {
    paletteIdx.set(c, palette.length);
    palette.push(rgb);
  }
  const base = String(name || "").split("|meta|")[0];
  if (!blockIdx.has(base)) {
    const ent = tileEntryFor(name);
    blockIdx.set(base, blockTable.length);
    blockTable.push({ n: base, t: ent ? ent.tiles : null, tr: !!(ent && ent.transparent), c: rgb });
  }
  cs[i] = blockIdx.get(base);
  ss[i] = shapeOf(name);
});
const xsBytes = Buffer.from(xs.buffer);
// Uint16 needs an even byte length for clean decoding; pad if odd.
const xsPadded = xsBytes.length % 2 ? Buffer.concat([xsBytes, Buffer.from([0])]) : xsBytes;
const out = {
  bounds: { x0: X0, x1: X1, z0: Z0, z1: Z1, baseY: BASE_Y },
  count: cellBlocks.length,
  palette,
  tiles: blockTable,
  xs: xsPadded.toString("base64"),
  ys: Buffer.from(ys).toString("base64"),
  zs: Buffer.from(zs).toString("base64"),
  cs: Buffer.from(cs).toString("base64"),
  ss: Buffer.from(ss).toString("base64"),
};
const filled = cellBlocks.length;
const dest = join(root, "viewer", "mapdata.json");
writeFileSync(dest, JSON.stringify(out));
const textured = blockTable.filter((b) => b.t).length;
console.log("blocks:", filled, "palette:", palette.length, "block types:", blockTable.length, "textured:", textured, "flat:", blockTable.length - textured, "->", dest,
  "(" + (JSON.stringify(out).length / 1024).toFixed(0) + " KB)");
console.log("flat-colour types:", blockTable.filter((b) => !b.t).map((b) => b.n).join(", ") || "none");
