/*
 * Statistiques dérivées du personnage - module pur.
 *
 * Les cinq attributs de la roadmap (Strength, Defense, Agility, Vitality,
 * Precision) sont convertis en effets réels : dégâts, réduction de dégâts, vie,
 * vitesse, esquive et coups critiques. La formule est volontairement simple et
 * monotone, pour que chaque point investi se sente, et bornée, pour qu'aucun
 * attribut ne puisse rendre le personnage invulnérable ou immortel.
 */

import { ATTRIBUTES } from "../config.js";

export const HEALTH_PER_VITALITY = 12;
export const BASE_HEALTH = 100;
export const BASE_DAMAGE = 10;
export const BASE_STAMINA = 100;
export const STAMINA_PER_AGILITY = 4;

/** Valeurs de départ : 5 partout, comme la plupart des RPG de ce genre. */
export function baseAttributes() {
  const out = {};
  for (const key of ATTRIBUTES) out[key] = 5;
  return out;
}

export function normalizeAttributes(raw) {
  const out = baseAttributes();
  if (!raw || typeof raw !== "object") return out;
  for (const key of ATTRIBUTES) {
    const value = Number(raw[key]);
    if (Number.isFinite(value)) out[key] = Math.max(0, Math.min(9999, Math.floor(value)));
  }
  return out;
}

/**
 * Effets dérivés. Toutes les valeurs sont des scalaires : les hooks de combat
 * les appliquent tels quels aux dégâts que le moteur calcule déjà.
 */
export function deriveStats(attributes, level = 1) {
  const a = normalizeAttributes(attributes);
  const lvl = Math.max(1, Math.floor(Number(level) || 1));

  const maxHealth = Math.round(BASE_HEALTH + a.vitality * HEALTH_PER_VITALITY + (lvl - 1) * 4);
  const maxStamina = Math.round(BASE_STAMINA + a.agility * STAMINA_PER_AGILITY + (lvl - 1) * 1.5);
  const attack = Math.round(BASE_DAMAGE + a.strength * 2.4 + lvl * 0.8);
  // Réduction asymptotique : 0.9 % par point, plafond dur à 70 %.
  const damageReduction = Math.min(0.7, 1 - Math.exp(-a.defense * 0.009));
  const speed = Math.min(1.6, 1 + a.agility * 0.006);
  // Esquive : 0.35 % par point, plafond 35 %.
  const dodge = Math.min(0.35, a.agility * 0.0035);
  // Critique : 0.4 % par point, plafond 45 %, dégâts critiques x1.8.
  const critChance = Math.min(0.45, a.precision * 0.004);
  const critMultiplier = 1.8;

  return {
    maxHealth,
    maxStamina,
    attack,
    damageReduction,
    speed,
    dodge,
    critChance,
    critMultiplier,
    attributes: a,
  };
}

/**
 * Dégâts d'une frappe de base.
 *
 * `variance` est un tirage 0..1 fourni par l'appelant : le module reste pur et
 * un test peut fixer le tirage au lieu de l'espérer.
 */
export function rollAttack(stats, { variance = 0.5, critRoll = 0.5, bonus = 0 } = {}) {
  const spread = 0.9 + Math.max(0, Math.min(1, Number(variance) || 0)) * 0.2;
  const base = stats.attack * spread + Math.max(0, Number(bonus) || 0);
  const crit = Math.max(0, Math.min(1, Number(critRoll) || 0)) < stats.critChance;
  const damage = Math.max(1, Math.round(base * (crit ? stats.critMultiplier : 1)));
  return { damage, crit };
}

/** Dégâts réellement encaissés après réduction. */
export function mitigate(stats, incoming) {
  const raw = Number(incoming);
  if (!Number.isFinite(raw) || raw <= 0) return 0;
  return Math.max(1, Math.round(raw * (1 - stats.damageReduction)));
}

/** Coût de la statistique suivante : croît avec le total déjà investi. */
export function attributeCost(pointsInvested) {
  return 1 + Math.floor(Math.max(0, Number(pointsInvested) || 0) / 20);
}
