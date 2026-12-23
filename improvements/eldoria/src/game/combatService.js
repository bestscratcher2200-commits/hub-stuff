/*
 * Service de combat (roadmap Phase 5).
 *
 * Les hooks Bloxd nous donnent les dégâts déjà calculés par le moteur ; ce service
 * applique les multiplicateurs d'Eldoria (arme, classe, passifs, région) et rend
 * le résultat au moteur sous forme de nombre. Toute la décision est déléguée à
 * `src/core/combat.js` et `src/core/stats.js`, qui sont purs.
 *
 * Hooks branchés :
 *   onPlayerDamagingMob(playerId, mobId, damage) -> damage
 *   onMobDamagingPlayer(mobId, playerId, damage) -> damage
 *   onPlayerDamagingOtherPlayer(attacker, victim, damage) -> damage | "preventDamage"
 */

import { resolveHit, applyIncoming } from "../core/combat.js";
import { ITEMS, getItem, itemByName } from "../data/items.js";
import { regionAt } from "../data/regions.js";
import { hasApi, getNow, positionOf, reportError } from "../utils/safe.js";
import { PALETTE } from "../config.js";
import { bold, t } from "../utils/text.js";
import { markDirty } from "./session.js";
import { mobXp } from "../core/leveling.js";
import { addXp, addMoney } from "./progressionService.js";
import { notify } from "./hud.js";
import { rollLoot, moneyDrop, equipmentDropChance, lootRarityRoll } from "../core/loot.js";
import { pickRarity } from "../data/items.js";
import { giveItemStack } from "./itemService.js";
import { checkAchievements } from "./achievements.js";
import { handleContractKill, handleLootGain } from "./contractService.js";

/*
 * Buffs temporaires, posés par les potions (`useConsumable`).
 *
 * Trois formes : `attackBonus` (dégâts), `hasteBonus` (vitesse) et
 * `miningBonus` (rendement de récolte), chacune avec sa date de fin. Les champs
 * sont lus à chaque frappe : un buff expiré n'a jamais besoin d'être nettoyé par
 * un tick, ce qui évite un état fantôme si un tick est sauté.
 */
export function activeBuffs(session, now) {
  const buffs = {};
  if (session.buffs.attackUntil && now < session.buffs.attackUntil) {
    buffs.damageMultiplier = 1 + (session.buffs.attackBonus || 0);
  }
  if (session.buffs.hasteUntil && now < session.buffs.hasteUntil) {
    buffs.speed = (buffs.speed || 0) + (session.buffs.hasteBonus || 0);
  }
  return buffs;
}

/** Rendement de récolte multiplié par le buff de mineur, s'il est actif. */
export function miningMultiplier(session, now = getNow()) {
  if (!session.buffs.miningUntil || now >= session.buffs.miningUntil) return 1;
  return 1 + (session.buffs.miningBonus || 0);
}

/** Effet `regen` : des PV par seconde tant que la date de fin court. */
export function applyRegenBuffs(playerId, session, dtMs, now) {
  const until = session.buffs.regenUntil || 0;
  if (!until || now >= until || session.dead) return 0;
  const perSecond = session.buffs.regenPerSecond || 0;
  if (!(perSecond > 0)) return 0;
  const before = session.vitals.health;
  session.vitals.health = Math.min(session.vitals.maxHealth, before + (perSecond * dtMs) / 1000);
  const healed = session.vitals.health - before;
  if (healed > 0 && hasApi("setHealth")) {
    try {
      api.setHealth(playerId, Math.max(1, Math.round(session.vitals.health)));
    } catch (_) {}
  }
  return healed;
}

/** Arme tenue par le joueur, si elle fait partie de la base. */
export function heldWeapon(playerId, session) {
  const stack = session.character.equipment.weapon;
  if (stack) return getItem(stack.id);
  if (!hasApi("getHeldItem")) return null;
  try {
    const held = api.getHeldItem(playerId);
    if (!held || !held.name) return null;
    const entry = itemByName(held.name);
    return entry && entry.kind === "weapon" ? entry : null;
  } catch (_) {
    return null;
  }
}

/**
 * Hook : un joueur frappe un mob.
 * Renvoie les dégâts modifiés, ou `undefined` pour laisser le moteur faire.
 */
export function onPlayerDamageMob(playerId, mobId, damage, session) {
  const now = getNow();
  const base = Number(damage);
  if (!Number.isFinite(base) || base <= 0) return undefined;
  if (!session) return undefined;

  session.lastCombatAt = now;
  session.hitCount += 1;

  const weapon = heldWeapon(playerId, session);
  const stats = session.stats;
  const modifiers = session.modifiers;
  const buffs = activeBuffs(session, now);

  const weaponDamage = weapon ? weapon.baseDamage : 0;
  // Le moteur a déjà fait son calcul : on ne rajoute que la part Eldoria, et on
  // applique les multiplicateurs multiplicatifs sur le total.
  const result = resolveHit(stats, { ...modifiers, ...buffs }, {
    baseDamage: base + weaponDamage,
    criticalRoll: Math.random(),
    hitCount: session.hitCount,
    belowHalf: false,
    staminaCost: weapon ? weapon.staminaCost : 0,
    dodgeChance: 0,
  });

  if (result.crit && hasApi("playSound")) {
    try {
      api.playSound(playerId, "hit", 1.4, 1.2);
    } catch (_) {}
  }

  return result.damage;
}

/** Hook : un mob touche un joueur. */
export function onMobDamagePlayer(mobId, playerId, damage, session) {
  const base = Number(damage);
  if (!Number.isFinite(base) || base <= 0) return undefined;
  if (!session) return undefined;
  const now = getNow();
  session.lastCombatAt = now;

  const stats = session.stats;
  const incoming = applyIncoming(base, {
    reduction: stats.damageReduction,
    shield: 0,
  });
  session.vitals.health = Math.max(0, session.vitals.health - incoming.damage);
  if (session.vitals.health <= 0) {
    handlePlayerDeath(playerId, session, { cause: "mob" });
  }
  if (hasApi("setHealth")) {
    try {
      api.setHealth(playerId, Math.max(1, Math.round(session.vitals.health)));
    } catch (_) {}
  }
  return incoming.damage;
}

/**
 * Hook PvP. Le PvP n'est autorisé que dans les régions déclarées `pvp: true` :
 * les deux joueurs doivent y être, et aucun des deux dans une zone sûre.
 */
export function onPlayerDamagePlayer(attacker, victim, damage, attackerSession, victimSession) {
  if (!attackerSession || !victimSession) return "preventDamage";
  const attackerRegion = regionAt(positionOf(attacker));
  const victimRegion = regionAt(positionOf(victim));
  if (!attackerRegion.pvp || !victimRegion.pvp) {
    notify(attackerSession, [t("PvP is disabled here. ", PALETTE.warn), bold(attackerRegion.name, PALETTE.text)]);
    return "preventDamage";
  }
  const base = Number(damage);
  if (!Number.isFinite(base) || base <= 0) return undefined;
  attackerSession.lastCombatAt = getNow();
  victimSession.lastCombatAt = attackerSession.lastCombatAt;
  const stats = victimSession.stats;
  const incoming = applyIncoming(base, { reduction: stats.damageReduction });
  victimSession.vitals.health = Math.max(0, victimSession.vitals.health - incoming.damage);
  if (hasApi("applyHealthChange")) {
    try {
      api.applyHealthChange(victim, -incoming.damage, attacker);
    } catch (_) {}
  }
  return undefined;
}

/* ------------------------------------------------------------------ mobs --- */

/**
 * Métadonnées des mobs nés par Eldoria : type, niveau, élite, région.
 * Le service de spawn remplit cette table ; le combat et le butin la lisent.
 */
const MOB_TYPES = new Map();

export function registerMob(mobId, meta) {
  MOB_TYPES.set(String(mobId), meta);
}

export function forgetMob(mobId) {
  MOB_TYPES.delete(String(mobId));
}

export function mobMeta(mobId) {
  return MOB_TYPES.get(String(mobId)) || null;
}

/**
 * Hook : un mob meurt sous les coups d'un joueur.
 * Distribue XP, argent, butin, contrats et succès.
 */
export function onMobKilled(playerId, mobId, session) {
  const meta = MOB_TYPES.get(String(mobId));
  MOB_TYPES.delete(String(mobId));
  if (!session) return;

  session.character.kills += 1;
  const level = meta ? meta.level : Math.max(1, session.character.level);
  const elite = Boolean(meta && meta.elite);
  const boss = Boolean(meta && meta.boss);
  const multiplier = meta && meta.rewardMultiplier ? meta.rewardMultiplier : 1;

  const xp = Math.round(mobXp(level, session.character.level, meta ? meta.xp || 25 : 25) * (elite ? 4 : 1) * (boss ? 8 : 1));
  const money = moneyDrop(level, multiplier) * (elite ? 3 : 1) * (boss ? 10 : 1);

  addXp(playerId, session, xp, { reason: meta ? meta.name : "mob" });
  addMoney(session, money);

  if (meta && meta.loot && meta.loot.length) {
    const lucky = Math.random() < 0.05;
    const drops = rollLoot(meta.loot, Math.random, lucky ? 2 : 1);
    for (const drop of drops) {
      const given = giveItemStack(session, playerId, lookupItemId(drop.item), drop.amount);
      if (given.overflow) notify(session, [t(`Bag full: ${drop.item} x${given.overflow} dropped.`, PALETTE.warn)]);
      handleLootGain(playerId, session, drop.item, drop.amount);
    }
  }

  const dropChance = equipmentDropChance(level, elite) * (boss ? 1 : 1);
  if (Math.random() < dropChance) {
    grantRandomEquipment(playerId, session, level, elite ? 1.4 : 1);
  }

  if (meta && meta.family) handleContractKill(playerId, session, meta.family, 1);
  if (boss) {
    session.character.bossKills += 1;
    if (hasApi("broadcastMessage")) {
      try {
        api.broadcastMessage([bold(`${session.character.name || "Someone"} slew ${meta.name}!`, PALETTE.brandStrong)]);
      } catch (_) {}
    }
  }

  checkAchievements(playerId, session);
  markDirty(session);
}

/** Une pièce d'équipement au hasard, adaptée au niveau du monstre. */
export function grantRandomEquipment(playerId, session, mobLevel, luckMultiplier = 1) {
  const rarity = pickRarity(lootRarityRoll(Math.random(), mobLevel, luckMultiplier - 1));
  const pool = [...ITEMS.values()].filter((entry) => entry.kind === "weapon" || entry.kind === "armor");
  if (!pool.length) return null;
  // Le palier du butin suit le niveau du monstre, borné à 5.
  const tier = Math.max(1, Math.min(5, Math.round(mobLevel / 10) + 1));
  const candidates = pool.filter((entry) => (entry.tier || 1) <= tier);
  const entry = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
  const given = giveItemStack(session, playerId, entry.id, 1, rarity.id);
  if (given.ok) {
    notify(session, [bold(`Loot: ${entry.name}`, rarity.colour), t(` (${rarity.label})`, PALETTE.soft)]);
  }
  return entry;
}

/** La base d'objets est indexée par identifiant ; le butin nomme des objets Bloxd. */
function lookupItemId(bloxdName) {
  const found = itemByName(bloxdName);
  return found ? found.id : bloxdName;
}

/* ------------------------------------------------------------------ mort --- */

/**
 * Mort d'un joueur : les vitaux repartent au maximum, l'XP n'est pas perdue (le
 * jeu ne prétend pas être hardcore), et la région de spawn est celle du village.
 */
export function handlePlayerDeath(playerId, session, { cause = "unknown" } = {}) {
  if (session.dead) return;
  session.dead = true;
  session.character.deaths += 1;
  session.vitals.health = session.vitals.maxHealth;
  session.vitals.stamina = session.vitals.maxStamina;
  session.buffs = {};
  markDirty(session);
  notify(session, [bold("You died.", PALETTE.error), t(` Cause: ${cause}. No level lost.`, PALETTE.soft)]);
  if (hasApi("sendMessage")) {
    try {
      api.sendMessage(playerId, [bold("You died.", PALETTE.error), t(" Return to the village to recover.", PALETTE.soft)]);
    } catch (_) {}
  }
  if (hasApi("attemptRespawn")) {
    try {
      api.attemptRespawn(playerId);
    } catch (_) {}
  }
}

export function revivePlayer(playerId, session) {
  session.dead = false;
  session.vitals.health = session.vitals.maxHealth;
  session.vitals.stamina = session.vitals.maxStamina;
  if (hasApi("setHealth")) {
    try {
      api.setHealth(playerId, session.vitals.maxHealth);
    } catch (_) {}
  }
}

export { mobXp };
