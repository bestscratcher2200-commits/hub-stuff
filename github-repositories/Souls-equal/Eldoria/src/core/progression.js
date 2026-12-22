/*
 * Progression du personnage - module pur.
 *
 * Regroupe les mutations qui touchent le niveau, les points et les attributs,
 * pour que `src/game/session.js` ne fasse qu'orchestrer. Chaque fonction prend et
 * renvoie des valeurs simples : aucune ne touche à `api`.
 */

import { ATTRIBUTES, LEVELING } from "../config.js";
import { applyXp, xpToNext } from "./leveling.js";
import { attributeCost, normalizeAttributes } from "./stats.js";
import { int } from "../utils/format.js";

/**
 * Ajoute de l'XP et applique les montées de niveau. Mute `character`.
 * Renvoie `{ levelsGained, pointsGained, skillPointsGained, level }`.
 */
export function grantXp(character, amount) {
  const before = character.level;
  const result = applyXp({ level: character.level, xp: character.xp }, amount);
  character.level = result.level;
  character.xp = result.xp;
  character.points += result.pointsGained;
  character.skillPoints += result.skillPointsGained;
  return {
    levelsGained: character.level - before,
    pointsGained: result.pointsGained,
    skillPointsGained: result.skillPointsGained,
    level: character.level,
  };
}

/** Dépense des points de statistique. `returns` l'attribut acheté ou `null`. */
export function spendAttributePoint(character, attribute, amount = 1) {
  const key = String(attribute || "").toLowerCase();
  if (!ATTRIBUTES.includes(key)) return null;
  const wanted = Math.max(1, Math.floor(Number(amount) || 1));
  character.attributes = normalizeAttributes(character.attributes);
  const invested = character.attributes[key];
  let bought = 0;
  let spent = 0;
  for (let step = 0; step < wanted; step += 1) {
    const cost = attributeCost(invested + bought);
    if (character.points < cost) break;
    character.points -= cost;
    spent += cost;
    bought += 1;
  }
  if (!bought) return null;
  character.attributes[key] += bought;
  return { attribute: key, amount: bought, spent, total: character.attributes[key] };
}

/**
 * Choisit une classe. Définitif par défaut ; `allowChange` n'est utilisé que par
 * la commande admin et par l'évolution (roadmap 4.1).
 */
export function chooseClass(character, classId, allowChange = false) {
  if (character.class && !allowChange) return { ok: false, reason: "already" };
  if (!classId) return { ok: false, reason: "unknown" };
  character.class = classId;
  character.evolution = null;
  return { ok: true };
}

/** Conditions d'accès à une évolution : niveau suffisant et classe parente. */
export function canEvolve(character, evolutionId, evolutionClassId, requiredLevel) {
  if (!character.class) return { ok: false, reason: "noclass" };
  if (character.class !== evolutionClassId) return { ok: false, reason: "class" };
  if (character.evolution === evolutionId) return { ok: false, reason: "already" };
  if (character.level < requiredLevel) return { ok: false, reason: "level", requiredLevel };
  return { ok: true };
}

export function evolve(character, evolutionId) {
  character.evolution = evolutionId;
  return { ok: true };
}

/** Points de compétence disponibles pour une compétence donnée. */
export function skillLevel(character, skillId) {
  const skills = character.skills && typeof character.skills === "object" ? character.skills : {};
  return int(skills[skillId], 0, 0, 10);
}

export const MAX_SKILL_LEVEL = 5;

/**
 * Améliore une compétence. Coût : 1 point, plafond `MAX_SKILL_LEVEL`.
 * Renvoie `{ ok, level }` — un refus ne dépense rien.
 */
export function upgradeSkill(character, skillId) {
  if (!skillId) return { ok: false, reason: "unknown" };
  const level = skillLevel(character, skillId);
  if (level >= MAX_SKILL_LEVEL) return { ok: false, reason: "max", level };
  if (character.skillPoints < 1) return { ok: false, reason: "points", level };
  character.skillPoints -= 1;
  if (!character.skills || typeof character.skills !== "object") character.skills = {};
  character.skills[skillId] = level + 1;
  return { ok: true, level: level + 1 };
}

/** Progression dans le niveau courant, pour l'UI. */
export function progressOf(character) {
  const need = xpToNext(character.level);
  const capped = character.level >= LEVELING.maxLevel;
  return {
    level: character.level,
    xp: character.xp,
    need: capped ? 0 : need,
    capped,
    fraction: capped ? 1 : Math.max(0, Math.min(1, character.xp / need)),
  };
}
