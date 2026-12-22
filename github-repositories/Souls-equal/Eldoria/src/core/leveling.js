/*
 * Courbe de niveau et d'expérience - module pur.
 *
 * Objectif de la roadmap : niveaux 1 à 500, sans que le dernier palier demande
 * un temps déraisonnable. L'XP d'un niveau suit une puissance douce
 * (`baseXp * level^exponent`), et le total cumulé reste sous 400 M : une
 * progression linéaire en nombre de monstres tués, adoucie aux hauts niveaux par
 * le facteur de récompense des régions (voir `src/data/regions.js`).
 */

import { LEVELING } from "../config.js";

/** Xp nécessaire pour passer du niveau `level` au suivant. */
export function xpToNext(level) {
  const n = Math.max(1, Math.floor(Number(level) || 1));
  if (n >= LEVELING.maxLevel) return Infinity;
  return Math.round(LEVELING.baseXp * Math.pow(n, LEVELING.exponent));
}

/** Xp cumulée nécessaire pour atteindre `level` depuis le niveau 1. */
export function totalXpFor(level) {
  const target = Math.max(1, Math.min(LEVELING.maxLevel, Math.floor(Number(level) || 1)));
  let total = 0;
  for (let n = 1; n < target; n += 1) total += xpToNext(n);
  return total;
}

/**
 * Applique un gain d'XP à une progression immuable.
 *
 * `progress` : `{ level, xp }` où `xp` est l'XP **dans le niveau courant**.
 * Renvoie `{ level, xp, levelsGained, pointsGained, skillPointsGained }`.
 */
export function applyXp(progress, amount) {
  const gained = Math.max(0, Math.floor(Number(amount) || 0));
  let level = Math.max(1, Math.min(LEVELING.maxLevel, Math.floor(Number(progress && progress.level) || 1)));
  let xp = Math.max(0, Math.floor(Number(progress && progress.xp) || 0));
  let levels = 0;
  let points = 0;
  let skillPoints = 0;

  if (level >= LEVELING.maxLevel) {
    return { level, xp: 0, levelsGained: 0, pointsGained: 0, skillPointsGained: 0 };
  }

  xp += gained;
  let need = xpToNext(level);
  while (xp >= need && level < LEVELING.maxLevel) {
    xp -= need;
    level += 1;
    levels += 1;
    points += LEVELING.pointsPerLevel;
    if (level % LEVELING.skillPointEvery === 0) skillPoints += 1;
    need = xpToNext(level);
  }
  if (level >= LEVELING.maxLevel) xp = 0;

  return { level, xp, levelsGained: levels, pointsGained: points, skillPointsGained: skillPoints };
}

/** Fraction de progression dans le niveau courant, 0 à 1. */
export function levelFraction(progress) {
  const level = Math.max(1, Math.floor(Number(progress && progress.level) || 1));
  if (level >= LEVELING.maxLevel) return 1;
  const need = xpToNext(level);
  const xp = Math.max(0, Number(progress && progress.xp) || 0);
  return Math.max(0, Math.min(1, xp / need));
}

/**
 * XP d'un monstre selon son niveau et l'écart avec le joueur.
 *
 * Un monstre trop faible ne donne presque rien (plancher de 15 %) et un monstre
 * trop fort donne un bonus plafonné à 150 % **à niveau égal de récompense** : la
 * valeur de base d'un mob est déjà proportionnelle à sa puissance
 * (`MOBS[].xp`), donc un mob de niveau 120 vaut bien plus qu'un mob de niveau 60
 * sans que ce module n'ajoute un facteur de niveau.
 */
export function mobXp(mobLevel, playerLevel, baseReward = 25) {
  const diff = Math.max(-10, Math.min(10, (Number(mobLevel) || 1) - (Number(playerLevel) || 1)));
  const factor = diff >= 0 ? 1 + diff * 0.05 : Math.max(0.15, 1 + diff * 0.085);
  return Math.max(1, Math.round(Math.max(1, Number(baseReward) || 25) * factor));
}
