/*
 * Moteur de combat - module pur (roadmap Phase 5).
 *
 * Le moteur de Bloxd calcule déjà les dégâts d'une frappe et nous les passe dans
 * `onPlayerDamagingMob` / `onMobDamagingPlayer`. On ne réécrit donc pas les
 * dégâts : on les **module**. Ce module est la seule autorité sur les
 * multiplicateurs, ce qui rend le combat testable sans serveur.
 *
 * Ordre appliqué :
 *   1. multiplicateur d'attaque (arme, statistiques, classe, passifs, buffs) ;
 *   2. coup critique (tirage fourni par l'appelant) ;
 *   3. réduction de défense de la cible ;
 *   4. esquive de la cible ;
 *   5. états (poison, brûlure) appliqués par le service.
 */

import { clamp } from "../utils/format.js";
import { STAMINA } from "./stamina.js";

/** Fusionne le profil de classe, les modificateurs passifs et les buffs actifs. */
export function combineModifiers({ passive = {}, buffs = {} } = {}) {
  const out = {
    damageMultiplier: 1,
    defenceFlat: 0,
    critChance: 0,
    critMultiplier: 0,
    speed: 0,
    dodge: 0,
    healOnKill: 0,
    poison: 0,
    staminaRegen: 0,
    everyNthHit: 0,
    everyNthBonus: 0,
    // Plafonds : additionnés entre sources puis bornés, jamais cumulés à l'infini.
    momentumMax: 0,
    critBonusChance: 0,
    belowHalfDamage: 0,
  };
  for (const source of [passive, buffs]) {
    if (!source) continue;
    for (const [key, value] of Object.entries(source)) {
      if (typeof value !== "number") continue;
      if (key === "damageReduction" || key === "defense") {
        out.defenceFlat += value;
        continue;
      }
      // Un plafond (`*Max`) est une borne : le plus haut gagne, il ne s'additionne pas.
      if (key.endsWith("Max")) {
        out[key] = Math.max(out[key] || 0, value);
        continue;
      }
      // `damageMultiplier` est un facteur : des sources se composent, elles ne s'ajoutent pas.
      if (key === "damageMultiplier") {
        out.damageMultiplier *= Math.max(0.01, value);
        continue;
      }
      out[key] = (out[key] || 0) + value;
    }
  }
  return out;
}

/**
 * Un coup d'arme.
 *
 * `input` : `{ baseDamage, attack, criticalRoll, targetDefence,
 *              targetDodgeRoll, belowHalf, hitCount, heavy }`
 * `returns` : `{ damage, crit, dodged, staminaCost }`
 */
export function resolveHit(stats, modifiers, input) {
  const base = Math.max(0, Number(input.baseDamage) || 0);
  const attackBonus = Math.max(0, Number(stats.attack) || 0);
  const raw = base + attackBonus * 0.8;

  const critRoll = clamp(Number(input.criticalRoll) || 0, 0, 1);
  const critChance = clamp(stats.critChance + (modifiers.critChance || 0), 0, 0.9);
  const crit = critRoll < critChance;

  const hitCount = Math.max(1, Math.floor(Number(input.hitCount) || 1));
  const nth = modifiers.everyNthHit > 0 && hitCount % modifiers.everyNthHit === 0 ? modifiers.everyNthBonus : 0;
  const belowHalf = input.belowHalf ? modifiers.belowHalfDamage || 0 : 0;
  const momentum = Math.min(modifiers.momentumMax || 0, modifiers.momentum || 0);

  // `damageMultiplier` est un facteur (1 = neutre) ; les autres bonus sont des
  // fractions (0.25 = +25 %).
  const factor = modifiers.damageMultiplier > 0 ? modifiers.damageMultiplier : 1;
  let damage = raw * factor * (1 + momentum + nth + belowHalf);
  if (crit) damage *= stats.critMultiplier + (modifiers.critMultiplier || 0);
  if (input.heavy) damage *= STAMINA.heavyAttackMultiplier;

  // Esquive de la cible : un coup esquivé ne fait aucun dégât.
  const dodgeRoll = clamp(Number(input.targetDodgeRoll) || 0, 0, 1);
  const dodgeChance = clamp(input.dodgeChance || 0, 0, 0.6);
  const dodged = dodgeRoll < dodgeChance;

  const defence = Math.max(0, Number(input.targetDefence) || 0);
  const finalDamage = dodged ? 0 : Math.max(1, Math.round(damage - defence));

  return {
    damage: finalDamage,
    crit,
    dodged,
    staminaCost: Math.max(0, Number(input.staminaCost) || 0),
    raw: Math.round(damage),
  };
}

/** Dégâts d'une compétence : multiplicateur fixe, jamais critique. */
export function resolveSkill(stats, modifiers, skill, variance = 0.5) {
  const base = Math.max(0, Number(skill && skill.baseDamage) || 1);
  const spread = 0.92 + clamp(variance, 0, 1) * 0.16;
  const factor = modifiers.damageMultiplier > 0 ? modifiers.damageMultiplier : 1;
  const raw = stats.attack * base * factor * spread;
  return Math.max(1, Math.round(raw));
}

/**
 * Application d'un coup côté cible : renvoie les dégâts après réduction.
 * `reduction` vient de `deriveStats` et des passifs.
 */
export function applyIncoming(incoming, { reduction = 0, shield = 0 } = {}) {
  const raw = Math.max(0, Number(incoming) || 0);
  if (raw <= 0) return { damage: 0, absorbed: 0 };
  const afterReduction = raw * (1 - clamp(reduction, 0, 0.85));
  const absorbed = Math.min(Math.max(0, Number(shield) || 0), afterReduction);
  return {
    damage: Math.max(1, Math.round(afterReduction - absorbed)),
    absorbed: Math.round(absorbed),
  };
}

/** Comparaison de deux niveaux pour les messages de difficulté. */
export function levelGapLabel(playerLevel, mobLevel) {
  const gap = (Number(mobLevel) || 1) - (Number(playerLevel) || 1);
  if (gap >= 10) return "Deadly";
  if (gap >= 4) return "Dangerous";
  if (gap >= -3) return "Even";
  return "Trivial";
}
