/*
 * Cycle de vie du joueur et état de session (roadmap 1.4).
 *
 * `session` = tout ce qui n'a pas besoin d'être persisté : la cible actuelle, les
 * cooldowns, le dernier combat, les vitaux, la parcelle. `character` = tout ce qui
 * survit à une déconnexion (`src/core/playerData.js`).
 *
 * Le module ne décide de rien : il charge, il sauvegarde, il donne accès. Les
 * décisions vivent dans les services (`progression`, `combat`, `economy`...).
 */

import { parseSave, serialize } from "../core/playerData.js";
import { deriveStats } from "../core/stats.js";
import { profileOf } from "../data/classes.js";
import { mergePassives } from "../data/passives.js";
import { equipmentBonuses } from "../core/inventory.js";
import { ITEMS } from "../data/items.js";
import { createVitals, rescaleVitals } from "../core/health.js";
import { PLAYER_KEY, PLAYER_READ_FAILED, readPlayerDbStrict, writePlayerDb } from "./store.js";
import { playerName, reportError } from "../utils/safe.js";
import { getNow } from "../utils/safe.js";

/** Sessions vivantes : `playerId -> session`. */
const sessions = new Map();

function newSession(character) {
  const now = getNow();
  return {
    character,
    joinedAt: now,
    lastSaveAt: now,
    lastCombatAt: 0,
    lastSpendAt: 0,
    lastRegenAt: now,
    lastHudAt: 0,
    vitals: createVitals(100, 100),
    stats: null,
    modifiers: {},
    profile: null,
    target: null,
    hitCount: 0,
    cooldowns: {},
    buffs: {},
    states: { poisonUntil: 0, poisonPerSecond: 0, stunUntil: 0, invisibleUntil: 0 },
    region: "village",
    visitedRegions: new Set(),
    contractDone: 0,
    dirty: false,
    dead: false,
    respawnAt: 0,
    messages: [],
  };
}

/** Charge (ou recharge) un joueur depuis la base. Jamais deux fois. */
export function ensureSession(playerId) {
  const existing = sessions.get(playerId);
  if (existing) return existing;
  const name = playerName(playerId);
  const raw = readPlayerDbStrict(playerId, PLAYER_KEY);
  const readFailed = raw === PLAYER_READ_FAILED;
  const { character, fresh, recovered } = parseSave(readFailed ? null : raw, name);
  let isArray = false;
  try { isArray = Array.isArray(typeof raw === "string" ? JSON.parse(raw) : raw); } catch (_) {}
  const saveBlocked = readFailed || recovered || raw === "" || isArray;
  if (!character.name) character.name = name;
  const session = newSession(character);
  session.fresh = fresh;
  session.recovered = recovered || saveBlocked;
  session.saveBlocked = saveBlocked;
  recomputeStats(session);
  sessions.set(playerId, session);
  return session;
}

export function getSession(playerId) {
  return sessions.get(playerId) || null;
}

export function hasSession(playerId) {
  return sessions.has(playerId);
}

export function allSessions() {
  return sessions;
}

export function sessionCount() {
  return sessions.size;
}

/** Profil de classe fusionné (classe + évolution). */
export function profileOfCharacter(character) {
  if (!character || !character.class) return null;
  const profile = profileOf(character.class, character.evolution);
  return profile.found ? profile : null;
}

/** Recalcule les statistiques dérivées et recale les vitaux. */
export function recomputeStats(session, { keepFraction = true } = {}) {
  const { character } = session;
  const profile = profileOfCharacter(character);
  // Un seul passif actif : celui de la classe, remplacé par celui de l'évolution.
  const passives = mergePassives([profile ? profile.passiveId : null]);
  const equipment = equipmentBonuses(character, ITEMS);

  const attributes = { ...character.attributes };
  if (profile) {
    for (const [key, value] of Object.entries(profile.bonus || {})) {
      if (typeof value === "number") attributes[key] = (attributes[key] || 0) + value;
    }
  }

  const stats = deriveStats(attributes, character.level);
  stats.attack += equipment.damage;
  stats.maxHealth += equipment.health;
  stats.maxStamina = Math.round(stats.maxStamina + equipment.speed * 40);
  stats.defenceFlat = equipment.defence;
  // La défense d'équipement s'ajoute à la réduction asymptotique des attributs.
  stats.damageReduction = Math.min(0.8, stats.damageReduction + equipment.defence / (equipment.defence + 260));
  if (passives.damageReduction) stats.damageReduction = Math.min(0.8, stats.damageReduction + passives.damageReduction);
  if (passives.critChance) stats.critChance = Math.min(0.9, stats.critChance + passives.critChance);
  if (passives.dodge) stats.dodge = Math.min(0.6, stats.dodge + passives.dodge);
  if (passives.speed) stats.speed = Math.min(1.8, stats.speed + passives.speed);

  session.profile = profile;
  session.stats = stats;
  session.modifiers = passives;
  session.vitals = rescaleVitals(session.vitals, stats.maxHealth, stats.maxStamina, keepFraction);
  return stats;
}

/** Marque la session comme modifiée : la sauvegarde périodique s'en occupe. */
export function markDirty(session) {
  if (session) session.dirty = true;
}

/** Écrit la sauvegarde. Renvoie `true` si l'écriture a réussi. */
export function saveSession(playerId, { force = false } = {}) {
  const session = sessions.get(playerId);
  if (!session || session.saveBlocked) return false;
  const now = getNow();
  session.character.playtimeMs += Math.max(0, now - session.lastSaveAt);
  session.lastSaveAt = now;
  if (!force && !session.dirty) return true;
  const payload = serialize(session.character);
  const ok = writePlayerDb(playerId, PLAYER_KEY, payload);
  if (ok) session.dirty = false;
  return ok;
}

export function saveAll() {
  for (const [playerId] of sessions) {
    try {
      saveSession(playerId, { force: true });
    } catch (error) {
      reportError("saveAll", error);
    }
  }
}

export function releaseSession(playerId) {
  const session = sessions.get(playerId);
  if (!session) return null;
  try {
    saveSession(playerId, { force: true });
  } catch (error) {
    reportError("releaseSession", error);
  }
  sessions.delete(playerId);
  return session;
}

/** Réinitialise une session pour un personnage neuf (admin `/eld wipe`). */
export function replaceCharacter(playerId, character) {
  const session = sessions.get(playerId);
  if (!session) return false;
  session.character = character;
  recomputeStats(session, { keepFraction: false });
  session.hitCount = 0;
  session.cooldowns = {};
  session.buffs = {};
  session.dirty = true;
  return true;
}
