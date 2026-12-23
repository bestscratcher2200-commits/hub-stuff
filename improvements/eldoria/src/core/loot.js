/*
 * Butin - module pur (roadmap 7.8).
 *
 * `rollLoot(table, roll)` reçoit un unique tirage 0..1 : c'est ce qui permet de
 * tester une table de butin sans espérer un résultat. Les tirages multiples
 * (quatre objets indépendants) passent par `rollLootTable`, qui accepte un
 * générateur — par défaut `Math.random`, fixé dans les tests.
 */

import { clamp } from "../utils/format.js";

/** Un tirage contre une chance : `roll < chance` gagne. */
export function passes(roll, chance) {
  return clamp(Number(roll) || 0, 0, 1) < clamp(Number(chance) || 0, 0, 1);
}

/**
 * Une entrée de butin.

 * `drops` : `[{ item, chance, min, max }]`.
 * `random` : générateur 0..1. Chaque entrée consomme deux tirages (présence, quantité).
 */
export function rollLoot(drops, random = Math.random, multiplier = 1) {
  const out = [];
  for (const drop of drops || []) {
    if (!drop || !drop.item) continue;
    if (!passes(random(), (drop.chance || 0) * multiplier)) continue;
    const min = Math.max(1, Math.floor(Number(drop.min) || 1));
    const max = Math.max(min, Math.floor(Number(drop.max) || min));
    const amount = min + Math.floor(clamp(random(), 0, 0.999999) * (max - min + 1));
    out.push({ item: drop.item, amount });
  }
  return out;
}

/**
 * Rareté d'un butin d'équipement : plus le monstre est haut niveau, plus la
 * courbe penche vers le rare. `roll` est fourni par l'appelant.
 */
export function lootRarityRoll(roll, level, luck = 0) {
  const levelBonus = Math.min(0.35, (Number(level) || 1) / 400);
  return clamp((Number(roll) || 0) * (1 - levelBonus * 0.5) + Number(luck || 0) * 0.05, 0, 0.999999);
}

/** Chance qu'un monstre laisse tomber une pièce d'équipement. */
export function equipmentDropChance(level, elite = false) {
  return clamp(0.08 + (Number(level) || 1) / 900 + (elite ? 0.35 : 0), 0, 0.85);
}

/** Argent laissé par un monstre : croît avec le niveau et le facteur de région. */
export function moneyDrop(level, rewardMultiplier = 1, random = Math.random) {
  const base = 4 + (Number(level) || 1) * 1.6;
  const spread = 0.7 + clamp(random(), 0, 0.999999) * 0.6;
  return Math.max(1, Math.round(base * spread * (Number(rewardMultiplier) || 1)));
}
