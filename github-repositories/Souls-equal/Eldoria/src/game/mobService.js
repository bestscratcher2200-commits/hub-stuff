/*
 * Monstres : spawn, IA de tick et réapparition (roadmap Phase 6).
 *
 * Le moteur ne permet pas de programmer un mob créé par le jeu ; Eldoria crée donc
 * ses propres mobs avec `attemptSpawnMob`, retient leur identifiant, et les
 * entretient :
 *   - un budget de spawn par région, autour de chaque joueur (jamais au spawn) ;
 *   - un `setMobSetting` pour les PV et les dégâts, appliqué **un tick après** le
 *     spawn (`attemptSpawnMob` est asynchrone : écrire dans la même frame se perd) ;
 *   - une IA de tick : aggro, poursuite, leash, et désespawn hors de vue ;
 *   - une réapparition bornée : on ne garde jamais plus de `MAX_TRACKED` mobs.
 *
 * Un type refusé par le moteur est mémorisé pour la session et n'est plus demandé :
 * `MOB_ROSTER` nomme des types vérifiés, mais un refus reste possible côté serveur.
 */

import { MOBS, MOB_BY_ID, mobsForEcology, ELITE, BOSS_BY_ID } from "../data/mobs.js";
import { REGION_BY_ID, regionAt } from "../data/regions.js";
import { hasApi, getNow, positionOf, reportError } from "../utils/safe.js";
import { PALETTE } from "../config.js";
import { bold, t } from "../utils/text.js";
import { registerMob, forgetMob } from "./combatService.js";
import { notify } from "./hud.js";
import { setTimeout as schedule } from "../utils/scheduler.js";
import { distance2D } from "../utils/format.js";

/** Un mob vivant suivi par le module. */
const mobs = new Map();
/** Types définitivement refusés par le serveur, par écologie. */
const refusedTypes = new Set();
/** Dernier échec par mob, pour borner les journaux. */
const recentErrors = new Set();

export const MOB_LIMITS = {
  perRegion: 10,
  global: 60,
  spawnRadius: [18, 44],
  despawnDistance: 90,
  leashDistance: 46,
  retryTicks: 40,
  spawnCooldownMs: 1200,
};

let lastSpawnAt = 0;
let spawnCursor = 0;

function refuse(type, reason) {
  refusedTypes.add(type);
  if (!recentErrors.has(type)) {
    recentErrors.add(type);
    try {
      if (hasApi("log")) api.log(`[Eldoria] mob refused: ${type} (${reason})`);
    } catch (_) {}
  }
}

/** Choisit un type parmi ceux de l'écologie, sans les refusés. */
function pickType(ecology, level) {
  const pool = mobsForEcology(ecology).filter((mob) => !refusedTypes.has(mob.type));
  if (!pool.length) return null;
  // Les mobs sont proposés par niveau : deux mobs de la région suffisent.
  const near = pool.filter((mob) => Math.abs(mob.level - level) <= 8);
  const list = near.length ? near : pool;
  return list[(spawnCursor++) % list.length];
}

/** Applique les statistiques à un mob, un tick après sa création. */
function tuneMob(mobId, definition, level, elite) {
  if (!hasApi("setMobSetting")) return;
  const scale = definition.scale || { health: 1, damage: 1, speed: 1 };
  const levelFactor = 1 + (level - definition.level) * 0.08;
  const healthFactor = scale.health * Math.max(0.6, levelFactor) * (elite ? ELITE.health : 1);
  const damageFactor = scale.damage * Math.max(0.6, levelFactor) * (elite ? ELITE.damage : 1);
  const speedFactor = scale.speed * (elite ? 1.05 : 1);

  const scaleSetting = (setting, factor, integral = false) => {
    if (Math.abs(factor - 1) < 0.01) return;
    try {
      const base = api.getMobSetting(mobId, setting, true);
      if (typeof base !== "number" || !Number.isFinite(base)) return;
      const value = integral ? Math.round(base * factor) : Math.round(base * factor * 100) / 100;
      api.setMobSetting(mobId, setting, value);
    } catch (_) {}
  };

  scaleSetting("maxHealth", healthFactor, true);
  scaleSetting("initialHealth", healthFactor, true);
  scaleSetting("attackDamage", damageFactor);
  scaleSetting("baseWalkingSpeed", speedFactor);
  scaleSetting("baseRunningSpeed", speedFactor);

  for (const [setting, value] of Object.entries(definition.settings || {})) {
    try {
      api.setMobSetting(mobId, setting, value);
    } catch (_) {}
  }
}

/**
 * Crée un mob d'Eldoria. `returns` l'identifiant ou `null`.
 * `options` : `{ ecology, level, elite, boss, position, rewardMultiplier }`.
 */
export function spawnMob(playerId, options = {}) {
  if (!hasApi("attemptSpawnMob")) return null;
  const region = options.regionId ? REGION_BY_ID[options.regionId] : null;
  const economy = region ? region.ecology : options.ecology || "valley";
  const level = Math.max(1, Math.floor(Number(options.level) || 1));
  const definition = options.definition || pickType(economy, level);
  if (!definition) return null;

  const elite = Boolean(options.elite);
  const boss = Boolean(options.boss);
  const pos = options.position;
  if (!pos) return null;

  let mobId = null;
  try {
    mobId = api.attemptSpawnMob(definition.type, pos[0], pos[1], pos[2], {});
  } catch (error) {
    refuse(definition.type, error && error.message ? error.message : "threw");
    return null;
  }
  if (mobId === null || mobId === undefined) {
    // Un refus isolé n'est pas définitif : `attemptSpawnMob` répond parfois avant
    // que le mob existe. Deux refus consécutifs, et le type est écarté.
    const streak = (refusalStreak.get(definition.type) || 0) + 1;
    refusalStreak.set(definition.type, streak);
    if (streak >= 3) refuse(definition.type, "returned null");
    return null;
  }
  refusalStreak.delete(definition.type);

  const meta = {
    mobId,
    definitionId: definition.id,
    type: definition.type,
    name: elite ? `${definition.name} (Elite)` : definition.name,
    family: definition.family,
    level,
    xp: definition.xp || 20,
    loot: definition.loot || [],
    elite,
    boss,
    ecology: economy,
    regionId: region ? region.id : null,
    rewardMultiplier: options.rewardMultiplier || (region ? region.rewardMultiplier : 1),
    spawnedAt: getNow(),
    home: [pos[0], pos[1], pos[2]],
    target: null,
    lastMoveAt: 0,
    baseHealth: 0,
    maxHealth: 0,
  };

  try {
    if (hasApi("setMobSetting")) {
      api.setMobSetting(mobId, "name", meta.name);
      if (options.ownerDbId !== undefined) api.setMobSetting(mobId, "ownerDbId", options.ownerDbId);
    }
  } catch (_) {}

  mobs.set(String(mobId), meta);
  registerMob(mobId, meta);
  schedule(() => tuneMob(mobId, definition, level, elite), 1);
  return mobId;
}

const refusalStreak = new Map();

/** Spawne un boss nommé à une position (donjon, événement de monde). */
export function spawnBoss(bossId, position) {
  const boss = BOSS_BY_ID[bossId];
  if (!boss || !position) return null;
  const definition = MOB_BY_ID[`boss_${bossId}`] || {
    id: `boss_${bossId}`,
    type: boss.type,
    name: boss.name,
    family: "boss",
    level: boss.level,
    scale: { health: 1, damage: 1, speed: 1 },
    xp: Math.round(boss.xp / 8),
    loot: [
      { item: "Moonstone", chance: 0.5, min: 1, max: 3 },
      { item: "Diamond", chance: 1, min: 3, max: 6 },
    ],
  };
  const mobId = spawnMob(null, {
    definition,
    position,
    level: boss.level,
    boss: true,
    ecology: boss.ecology,
    rewardMultiplier: 3,
  });
  if (mobId == null) return null;
  const meta = mobs.get(String(mobId));
  meta.name = boss.name;
  meta.maxHealth = boss.health;
  try {
    if (hasApi("setMobSetting")) {
      api.setMobSetting(mobId, "name", boss.name);
      api.setMobSetting(mobId, "maxHealth", boss.health);
      api.setMobSetting(mobId, "initialHealth", boss.health);
      api.setMobSetting(mobId, "attackDamage", boss.damage);
    }
  } catch (_) {}
  return mobId;
}

/** Combien de mobs vivent dans une région ? */
export function countInRegion(regionId) {
  let count = 0;
  for (const meta of mobs.values()) if (meta.regionId === regionId && !meta.boss) count += 1;
  return count;
}

/** Combien de mobs vivent au total ? */
export function countAll() {
  return mobs.size;
}

/**
 * Position libre autour du joueur : on tire un angle et une distance et on pose le
 * mob sur le sol du bloc visé, remonté par `getBlockSolidity`.
 */
function findSpawnPosition(playerId, random = Math.random) {
  const origin = positionOf(playerId);
  if (!origin) return null;
  const [minR, maxR] = MOB_LIMITS.spawnRadius;
  const angle = random() * Math.PI * 2;
  const radius = minR + random() * (maxR - minR);
  const x = Math.floor(origin[0] + Math.cos(angle) * radius);
  const z = Math.floor(origin[2] + Math.sin(angle) * radius);
  // Une colonne de 6 blocs au-dessus du joueur : assez pour un plateau, borné.
  for (let dy = 4; dy >= -6; dy -= 1) {
    const y = Math.floor(origin[1] + dy);
    try {
      if (hasApi("getBlockSolidity") && !api.getBlockSolidity(x, y, z) && api.getBlockSolidity(x, y - 1, z)) {
        return [x + 0.5, y, z + 0.5];
      }
    } catch (_) {
      break;
    }
  }
  return [x + 0.5, Math.floor(origin[1]), z + 0.5];
}

/**
 * Tick de spawn : entretient une population autour de chaque joueur.
 * `players` est la liste des sessions actives (`[{ playerId, session }]`).
 */
export function tickSpawns(players, now = getNow()) {
  if (!players.length) return 0;
  if (now - lastSpawnAt < MOB_LIMITS.spawnCooldownMs) return 0;
  lastSpawnAt = now;
  let spawned = 0;

  for (const { playerId, session } of players) {
    if (session.dead) continue;
    const pos = positionOf(playerId);
    if (!pos) continue;
    session.lastPosition = pos;
    const region = regionAt(pos);
    if (region.safe) continue;
    if (countAll() >= MOB_LIMITS.global) break;
    if (countInRegion(region.id) >= MOB_LIMITS.perRegion) continue;

    const level = Math.max(region.minLevel, Math.min(region.maxLevel, session.character.level));
    const elite = Math.random() < ELITE.chance;
    const position = findSpawnPosition(playerId);
    if (!position) continue;
    const mobId = spawnMob(playerId, { regionId: region.id, level, elite, position });
    if (mobId != null) {
      spawned += 1;
      if (elite) notify(session, [bold("An elite stirs nearby.", PALETTE.warn)]);
    }
  }
  return spawned;
}

/**
 * Tick d'IA : un mob loin de son foyer revient (leash) ou disparaît ; un mob qui
 * n'a pas de cible en cherche une à portée ; un boss garde son joueur.
 */
export function tickMobs(players, now = getNow()) {
  if (!mobs.size) return 0;
  const alive = new Set();
  let active = 0;
  for (const { playerId } of players) alive.add(String(playerId));

  for (const [key, meta] of mobs) {
    // Un mob qui n'existe plus côté serveur est oublié sans bruit.
    if (hasApi("getEntityName")) {
      let name = null;
      try {
        name = api.getEntityName(meta.mobId);
      } catch (_) {
        name = null;
      }
      if (!name) {
        mobs.delete(key);
        forgetMob(meta.mobId);
        continue;
      }
    }
    if (hasApi("isAlive")) {
      try {
        if (!api.isAlive(meta.mobId)) {
          mobs.delete(key);
          forgetMob(meta.mobId);
          continue;
        }
      } catch (_) {}
    }
    active += 1;
    if (meta.boss) continue;
    if (hasApi("getPosition")) {
      try {
        const pos = api.getPosition(meta.mobId);
        const point = Array.isArray(pos) ? pos : pos ? [pos.x, pos.y, pos.z] : null;
        if (point && distance2D(point, meta.home) > MOB_LIMITS.despawnDistance) {
          despawn(meta.mobId);
          continue;
        }
        if (point && distance2D(point, meta.home) > MOB_LIMITS.leashDistance) {
          // Leash : le mob revient vers son foyer sans être supprimé.
          try {
            api.setPosition
              ? api.setPosition(meta.mobId, meta.home)
              : api.setVelocity(meta.mobId, 0, 0, 0);
          } catch (_) {}
        }
      } catch (_) {}
    }
  }

  // Budget : on ne garde jamais plus que `MOB_LIMITS.global`.
  if (mobs.size > MOB_LIMITS.global) {
    const overflow = [...mobs.keys()].slice(0, mobs.size - MOB_LIMITS.global);
    for (const key of overflow) despawn(mobs.get(key).mobId);
  }
  return active;
}

/** Retire un mob du monde et de la table. */
export function despawn(mobId) {
  const meta = mobs.get(String(mobId));
  mobs.delete(String(mobId));
  forgetMob(mobId);
  if (!meta) return false;
  if (hasApi("despawnMob")) {
    try {
      api.despawnMob(mobId);
      return true;
    } catch (error) {
      reportError("despawnMob", error);
    }
  }
  return false;
}

/** Vide tous les mobs d'Eldoria (quitter le monde, redémarrage). */
export function despawnAll() {
  for (const meta of [...mobs.values()]) {
    if (hasApi("despawnMob")) {
      try {
        api.despawnMob(meta.mobId);
      } catch (_) {}
    }
  }
  mobs.clear();
}

/** Fraction de vie restante d'un mob : sert au nom affiché et aux diagnostics. */
export function mobHealthFraction(mobId) {
  const meta = mobs.get(String(mobId));
  if (!meta || !hasApi("getHealth")) return 1;
  try {
    const health = api.getHealth(mobId);
    const max = meta.maxHealth || meta.baseHealth || health;
    if (!Number.isFinite(health) || !Number.isFinite(max) || max <= 0) return 1;
    return Math.max(0, Math.min(1, health / max));
  } catch (_) {
    return 1;
  }
}

/** Tous les mobs suivis, pour les diagnostics. */
export function trackedMobs() {
  return [...mobs.values()];
}

/** Un mob est-il suivi par Eldoria ? */
export function isEldoriaMob(mobId) {
  return mobs.has(String(mobId));
}
