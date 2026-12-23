/*
 * Modèle de données du joueur - module pur.
 *
 * Une sauvegarde est un objet versionné, sérialisé en JSON compact sous une seule
 * clé `PlayerDb`. Tout ce qui vit d'une session à l'autre est ici ; tout ce qui
 * est reconstruit au tick (cibles, cooldowns, mobs en vie) vit dans
 * `src/game/session.js`.
 *
 * Règle : `parseSave` ne lève jamais. Une sauvegarde illisible devient un
 * personnage neuf **et** renvoie `recovered: false`, pour que le service puisse
 * prévenir le joueur au lieu de lui mentir.
 */

import { ATTRIBUTES, DB_KEYS, LEVELING } from "../config.js";
import { baseAttributes, normalizeAttributes } from "./stats.js";
import { int } from "../utils/format.js";

export const SAVE_VERSION = DB_KEYS.playerVersion;

export const EQUIP_SLOTS = ["helmet", "chest", "legs", "boots", "weapon", "offhand"];

/** Points de vie et de dégâts de départ, avant équipement. */
export function createCharacter(name = "") {
  return {
    version: SAVE_VERSION,
    name: String(name || ""),
    class: null,
    evolution: null,
    level: 1,
    xp: 0,
    points: 0,
    skillPoints: 0,
    attributes: baseAttributes(),
    skills: {},
    money: 120,
    region: "village",
    playtimeMs: 0,
    kills: 0,
    deaths: 0,
    bossKills: 0,
    questsDone: 0,
    equipment: { helmet: null, chest: null, legs: null, boots: null, weapon: null, offhand: null },
    inventory: [],
    /** Parcelles : `{ plantedAt: number|null }` par index. */
    farm: [],
    /** Succès déjà débloqués (identifiants). */
    achievements: [],
    /** Bonus permanents achetés avec des points de compétence. */
    talents: {},
    /** Contrats en cours : une seule entrée à la fois, remplacée à la remise. */
    contract: null,
    contractSkipped: 0,
    lastSeenRegion: "village",
    settings: { hud: true, damageNumbers: true },
  };
}

function asString(value, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function asObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function normalizeItemStack(raw) {
  if (!raw || typeof raw !== "object") return null;
  const id = asString(raw.id);
  if (!id) return null;
  const amount = int(raw.amount, 0, 0, 99_999);
  if (amount <= 0) return null;
  return {
    id,
    amount,
    rarity: asString(raw.rarity, "common"),
    tier: int(raw.tier, 1, 1, 9),
  };
}

/** Valide et complète une sauvegarde, quelle que soit son origine. */
export function normalizeCharacter(raw) {
  const base = createCharacter();
  if (!raw || typeof raw !== "object") return base;
  const out = { ...base, ...raw };

  out.version = SAVE_VERSION;
  out.name = asString(raw.name);
  out.class = typeof raw.class === "string" ? raw.class : null;
  out.evolution = typeof raw.evolution === "string" ? raw.evolution : null;
  out.level = int(raw.level, 1, 1, LEVELING.maxLevel);
  out.xp = int(raw.xp, 0, 0, Number.MAX_SAFE_INTEGER);
  out.points = int(raw.points, 0, 0, 100_000);
  out.skillPoints = int(raw.skillPoints, 0, 0, 100_000);
  out.attributes = normalizeAttributes(raw.attributes);
  out.skills = asObject(raw.skills);
  out.money = int(raw.money, 0, 0, Number.MAX_SAFE_INTEGER);
  out.region = asString(raw.region, "village");
  out.playtimeMs = int(raw.playtimeMs, 0, 0, Number.MAX_SAFE_INTEGER);
  out.kills = int(raw.kills, 0, 0, Number.MAX_SAFE_INTEGER);
  out.deaths = int(raw.deaths, 0, 0, Number.MAX_SAFE_INTEGER);
  out.bossKills = int(raw.bossKills, 0, 0, Number.MAX_SAFE_INTEGER);
  out.questsDone = int(raw.questsDone, 0, 0, Number.MAX_SAFE_INTEGER);
  out.contractSkipped = int(raw.contractSkipped, 0, 0, 100_000);

  const equipment = asObject(raw.equipment);
  out.equipment = {};
  for (const slot of EQUIP_SLOTS) {
    const stack = normalizeItemStack(equipment[slot]);
    out.equipment[slot] = stack;
  }

  out.inventory = asArray(raw.inventory).map(normalizeItemStack).filter(Boolean).slice(0, 46);

  // Une parcelle ne garde que sa date de plantation : la plante est déduite de
  // l'index, donc une parcelle ne peut pas mentir sur ce qui y pousse.
  out.farm = asArray(raw.farm).map((plot) => {
    const plantedAt = plot && Number(plot.plantedAt);
    return { plantedAt: Number.isFinite(plantedAt) && plantedAt > 0 ? plantedAt : null };
  });

  out.achievements = asArray(raw.achievements).filter((id) => typeof id === "string").slice(0, 200);
  out.talents = asObject(raw.talents);
  out.contract = raw.contract && typeof raw.contract === "object" ? {
    id: asString(raw.contract.id),
    kind: asString(raw.contract.kind, "hunt"),
    target: asString(raw.contract.target),
    need: int(raw.contract.need, 1, 1, 999),
    done: int(raw.contract.done, 0, 0, 999),
    rewardMoney: int(raw.contract.rewardMoney, 0, 0, 100_000),
    rewardXp: int(raw.contract.rewardXp, 0, 0, 100_000),
  } : null;
  if (out.contract && !out.contract.id) out.contract = null;

  out.settings = {
    hud: raw.settings && raw.settings.hud === false ? false : true,
    damageNumbers: raw.settings && raw.settings.damageNumbers === false ? false : true,
  };

  return out;
}

/** Attributs effectifs : ceux du joueur, puis le bonus de sa classe. */
export function effectiveAttributes(character, classBonus = null) {
  const out = normalizeAttributes(character.attributes);
  if (classBonus) {
    for (const key of ATTRIBUTES) {
      const bonus = Number(classBonus[key]);
      if (Number.isFinite(bonus)) out[key] = Math.max(0, out[key] + bonus);
    }
  }
  return out;
}

/**
 * Sérialise pour `setPlayerDbValue`. JSON compact : la sauvegarde doit rester
 * petite, la limite d'argument QuickJS s'applique aussi aux écritures DB.
 */
export function serialize(character) {
  const payload = normalizeCharacter(character);
  // Les parcelles vides sont omises : une parcelle jamais plantée ne coûte rien.
  payload.farm = payload.farm.map((plot) => (plot.plantedAt ? { plantedAt: plot.plantedAt } : null));
  return JSON.stringify(payload);
}

/**
 * Lit une sauvegarde. Renvoie toujours un personnage exploitable.
 * `{ character, recovered, fresh }` :
 *   - `fresh`     : aucune donnée existait ;
 *   - `recovered` : des données existaient mais étaient illisibles.
 */
export function parseSave(raw, name = "") {
  if (raw === null || raw === undefined || raw === "") {
    return { character: createCharacter(name), fresh: true, recovered: false };
  }
  try {
    const data = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!data || typeof data !== "object") {
      return { character: createCharacter(name), fresh: false, recovered: true };
    }
    const character = normalizeCharacter(data);
    if (!character.name) character.name = name;
    return { character, fresh: false, recovered: false };
  } catch (_) {
    return { character: createCharacter(name), fresh: false, recovered: true };
  }
}
