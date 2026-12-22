/*
 * Simulateur Bloxd pour tester `world-code/worldCode.js` en conditions réelles.
 *
 * Le bundle est chargé dans un contexte `vm` avec un faux `api` qui **compte**
 * chaque appel et journalise ce qui est écrit : un test peut donc vérifier ce que
 * le joueur voit, ce qui est persisté, et ce qui ne doit jamais arriver (une
 * exception dans `tick`, un bloc écrit hors du village, un objet inconnu).
 */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const BUNDLE_PATH = path.join(ROOT, "world-code", "worldCode.js");
export const EMOJI_REGEX = /\p{Extended_Pictographic}/u;

/** Extrait tout le texte brut d'une chaîne ou d'une structure de texte. */
export function extractText(node, out = []) {
  if (typeof node === "string") out.push(node);
  else if (Array.isArray(node)) for (const item of node) extractText(item, out);
  else if (node && typeof node === "object") {
    if (typeof node.str === "string") out.push(node.str);
    if (typeof node.text === "string") out.push(node.text);
    for (const key of ["content", "subtitle", "customTitle", "description", "buyButtonText", "customDisplayName", "customDescription", "line"]) {
      if (node[key]) extractText(node[key], out);
    }
  }
  return out;
}

/** Extrait toutes les couleurs CSS d'une structure. */
export function extractColors(node, out = []) {
  if (Array.isArray(node)) for (const item of node) extractColors(item, out);
  else if (node && typeof node === "object") {
    if (node.style && typeof node.style.color === "string") out.push(node.style.color);
    if (node.style && typeof node.style.colour === "string") out.push(node.style.colour);
    if (Array.isArray(node.colours)) for (const colour of node.colours) if (typeof colour === "string") out.push(colour);
    if (typeof node.backgroundColour === "string") out.push(node.backgroundColour);
    for (const value of Object.values(node)) if (value && typeof value === "object") extractColors(value, out);
  }
  return out;
}

const CSS_COLOUR = /^(#[0-9a-fA-F]{3,8}|rgb(a)?\(|hsl(a)?\(|[a-zA-Z]+$)/;

/** Un faux serveur Bloxd, aussi complet que ce que le bundle appelle. */
export function createServer(options = {}) {
  const players = new Set();
  const positions = new Map();
  const health = new Map();
  const db = new Map();
  const lobbyDb = new Map();
  const blocks = new Map();
  const mobs = new Map();
  const messages = [];
  const broadcasts = [];
  const clientOptions = new Map();
  const itemStats = new Map();
  const givenItems = [];
  const sounds = [];
  const particles = [];
  const errors = [];
  const calls = new Map();
  let nextEntityId = 1000;
  let now = 1_700_000_000_000;

  const key = (x, y, z) => `${Math.floor(x)}|${Math.floor(y)}|${Math.floor(z)}`;

  function count(name) {
    calls.set(name, (calls.get(name) || 0) + 1);
  }

  function wrap(name, fn) {
    return (...args) => {
      count(name);
      try {
        return fn(...args);
      } catch (error) {
        errors.push({ name, error });
        throw error;
      }
    };
  }

  const api = {
    log: wrap("log", () => {}),
    now: wrap("now", () => now),
    isNearInterrupt: wrap("isNearInterrupt", () => false),
    getPlayerIds: wrap("getPlayerIds", () => [...players]),
    getEntityName: wrap("getEntityName", (id) => {
      const entry = players.has(id) ? { id } : null;
      return entry ? `player${id}` : null;
    }),
    getPosition: wrap("getPosition", (id) => positions.get(id) || [0, 81, 0]),
    setPosition: wrap("setPosition", (id, pos) => {
      positions.set(id, Array.isArray(pos) ? [...pos] : [pos.x, pos.y, pos.z]);
    }),
    isAlive: wrap("isAlive", (id) => (health.get(id) || 20) > 0),
    getHealth: wrap("getHealth", (id) => health.get(id) || 20),
    setHealth: wrap("setHealth", (id, value) => {
      health.set(id, value);
    }),
    applyHealthChange: wrap("applyHealthChange", (id, delta) => {
      health.set(id, Math.max(0, (health.get(id) || 20) + delta));
    }),
    attemptRespawn: wrap("attemptRespawn", () => {}),
    sendMessage: wrap("sendMessage", (id, parts) => {
      messages.push({ id, parts });
    }),
    broadcastMessage: wrap("broadcastMessage", (parts) => {
      broadcasts.push(parts);
    }),
    playSound: wrap("playSound", (id, name, volume, pitch) => {
      sounds.push({ id, name, volume, pitch });
    }),
    playParticleEffect: wrap("playParticleEffect", (payload) => {
      particles.push(payload);
    }),
    setClientOption: wrap("setClientOption", (id, name, value) => {
      const bucket = clientOptions.get(id) || new Map();
      bucket.set(name, value);
      clientOptions.set(id, bucket);
    }),
    getPlayerDbValue: wrap("getPlayerDbValue", (id, k) => (db.has(`${id}|${k}`) ? db.get(`${id}|${k}`) : null)),
    setPlayerDbValue: wrap("setPlayerDbValue", (id, k, v) => {
      db.set(`${id}|${k}`, v);
    }),
    deletePlayerDbValue: wrap("deletePlayerDbValue", (id, k) => {
      db.delete(`${id}|${k}`);
    }),
    getLobbyDbValue: wrap("getLobbyDbValue", (k) => (lobbyDb.has(k) ? lobbyDb.get(k) : null)),
    setLobbyDbValue: wrap("setLobbyDbValue", (k, v) => {
      lobbyDb.set(k, v);
    }),
    setItemStat: wrap("setItemStat", (id, item, stat, value) => {
      itemStats.set(`${id}|${item}|${stat}`, value);
    }),
    giveItem: wrap("giveItem", (id, name, amount = 1, attributes) => {
      const free = options.inventoryFull ? 0 : amount;
      if (free) givenItems.push({ id, name, amount: free, attributes });
      return free;
    }),
    removeItemName: wrap("removeItemName", (id, name, amount) => {
      const have = options.inventory?.[name] || 99;
      return Math.min(have, amount);
    }),
    getInventoryItemAmount: wrap("getInventoryItemAmount", (id, name) => options.inventory?.[name] ?? 0),
    getHeldItem: wrap("getHeldItem", (id) => options.heldItem || null),
    getPlayerGamemode: wrap("getPlayerGamemode", () => "survival"),
    getBlock: wrap("getBlock", (x, y, z) => blocks.get(key(x, y, z)) ?? "Air"),
    setBlock: wrap("setBlock", (x, y, z, block) => {
      blocks.set(key(x, y, z), block);
    }),
    getBlockSolidity: wrap("getBlockSolidity", (x, y, z) => {
      const block = blocks.get(key(x, y, z));
      return Boolean(block && block !== "Air");
    }),
    attemptSpawnMob: wrap("attemptSpawnMob", (type, x, y, z) => {
      if (options.refuseMobs?.includes(type)) throw new Error(`Unknown mob: ${type}`);
      const id = nextEntityId++;
      mobs.set(id, { type, pos: [x, y, z], settings: {} });
      positions.set(id, [x, y, z]);
      return id;
    }),
    despawnMob: wrap("despawnMob", (id) => {
      mobs.delete(id);
    }),
    setMobSetting: wrap("setMobSetting", (id, setting, value) => {
      const mob = mobs.get(id);
      if (mob) mob.settings[setting] = value;
    }),
    getMobSetting: wrap("getMobSetting", (id, setting, fallback) => {
      const mob = mobs.get(id);
      if (!mob) return fallback ? null : undefined;
      if (setting in mob.settings) return mob.settings[setting];
      const defaults = { maxHealth: 20, initialHealth: 20, attackDamage: 3, baseWalkingSpeed: 1, baseRunningSpeed: 1.4 };
      return fallback ? defaults[setting] ?? null : defaults[setting];
    }),
    attemptCreateMeshEntity: wrap("attemptCreateMeshEntity", () => nextEntityId++),
    deleteMeshEntity: wrap("deleteMeshEntity", () => {}),
    setOtherEntitySetting: wrap("setOtherEntitySetting", () => {}),
    setEntityRotation: wrap("setEntityRotation", () => {}),
    getEntitiesInRect: wrap("getEntitiesInRect", () => [...mobs.keys()]),
    copyChunk: wrap("copyChunk", () => {}),
  };

  const sandbox = {
    api,
    console: { log: () => {}, warn: () => {}, error: () => {} },
    Math,
    JSON,
    Date: { now: () => now },
    Number,
    String,
    Object,
    Array,
    Set,
    Map,
    isFinite,
    isNaN,
    parseInt,
    parseFloat,
    globalThis: null,
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  const code = fs.readFileSync(BUNDLE_PATH, "utf8");
  vm.runInContext(code, sandbox, { filename: "worldCode.js" });

  return {
    sandbox,
    api,
    players,
    positions,
    health,
    db,
    lobbyDb,
    blocks,
    mobs,
    messages,
    broadcasts,
    clientOptions,
    itemStats,
    givenItems,
    sounds,
    particles,
    errors,
    calls,
    get now() {
      return now;
    },
    advance(ms) {
      now += ms;
    },
    /** Fait entrer un joueur : le callback officiel, puis le tick. */
    join(id = 1, position = [0, 81, 0]) {
      players.add(id);
      positions.set(id, [...position]);
      health.set(id, 20);
      sandbox.onPlayerJoin(id);
      return id;
    },
    leave(id) {
      sandbox.onPlayerLeave(id);
      players.delete(id);
      positions.delete(id);
      health.delete(id);
    },
    /** Un tick du monde, enveloppé : une exception est enregistrée, pas relancée. */
    tick(times = 1) {
      for (let i = 0; i < times; i += 1) {
        try {
          sandbox.tick();
        } catch (error) {
          errors.push({ name: "tick", error });
        }
        now += 50;
      }
    },
    command(id, command) {
      return sandbox.playerCommand(id, command);
    },
    chat(id, message) {
      return sandbox.onPlayerChat(id, message);
    },
    click(id, targetEId = null, alt = false) {
      return sandbox.onPlayerClick(id, alt, 0, 81, 0, "Air", targetEId);
    },
    altAction(id, targetEId = null) {
      return sandbox.onPlayerAttemptAltAction(id, 0, 81, 0, "Air", targetEId);
    },
    damageMob(playerId, mobId, damage) {
      return sandbox.onPlayerDamagingMob(playerId, mobId, damage);
    },
    mobDamagePlayer(mobId, playerId, damage) {
      return sandbox.onMobDamagingPlayer(mobId, playerId, damage);
    },
    killMob(playerId, mobId) {
      return sandbox.onPlayerKilledMob(playerId, mobId);
    },
    breakBlock(playerId, x, y, z, fromBlock) {
      return sandbox.onPlayerAttemptChangeBlock(playerId, x, y, z, fromBlock, "Air");
    },
    lastMessage(id, pattern = null) {
      const list = messages.filter((entry) => entry.id === id);
      const text = list.length ? extractText(list[list.length - 1].parts).join("") : "";
      if (!pattern) return text;
      const found = [...messages].reverse().find((entry) => entry.id === id && new RegExp(pattern, "i").test(extractText(entry.parts).join("")));
      return found ? extractText(found.parts).join("") : "";
    },
    allText(id = null) {
      return messages
        .filter((entry) => (id === null ? true : entry.id === id))
        .map((entry) => extractText(entry.parts).join(""))
        .join("\n");
    },
    option(id, name) {
      return clientOptions.get(id)?.get(name);
    },
    dbValue(id, k) {
      return db.get(`${id}|${k}`) ?? null;
    },
    savedCharacter(id) {
      const raw = db.get(`${id}|EldoriaData`);
      return raw ? JSON.parse(raw) : null;
    },
  };
}

export { CSS_COLOUR };
