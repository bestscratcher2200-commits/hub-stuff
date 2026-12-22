/* Santé, mana de stamina et états du personnage - module pur (roadmap 3.6, 3.7, 3.8). */

import { clamp } from "../utils/format.js";

export const STATUS = {
  ALIVE: "alive",
  DEAD: "dead",
  RESTING: "resting",
};

export function createVitals(maxHealth, maxStamina) {
  const hp = Math.max(1, Math.round(Number(maxHealth) || 100));
  const sp = Math.max(1, Math.round(Number(maxStamina) || 100));
  return { health: hp, maxHealth: hp, stamina: sp, maxStamina: sp };
}

/** Recale les vitaux sur les nouveaux maxima (montée de niveau, équipement). */
export function rescaleVitals(vitals, maxHealth, maxStamina, keepFraction = true) {
  const mh = Math.max(1, Math.round(Number(maxHealth) || 100));
  const ms = Math.max(1, Math.round(Number(maxStamina) || 100));
  const hpFrac = keepFraction ? clamp(vitals.health / (vitals.maxHealth || mh), 0, 1) : 1;
  const spFrac = keepFraction ? clamp(vitals.stamina / (vitals.maxStamina || ms), 0, 1) : 1;
  vitals.maxHealth = mh;
  vitals.maxStamina = ms;
  vitals.health = Math.max(1, Math.min(mh, Math.round(hpFrac * mh)));
  vitals.stamina = Math.max(0, Math.min(ms, Math.round(spFrac * ms)));
  return vitals;
}

export function damage(vitals, amount) {
  const dmg = Math.max(0, Math.round(Number(amount) || 0));
  vitals.health = Math.max(0, vitals.health - dmg);
  return vitals.health;
}

export function heal(vitals, amount) {
  const value = Math.max(0, Math.round(Number(amount) || 0));
  vitals.health = Math.min(vitals.maxHealth, vitals.health + value);
  return vitals.health;
}

export function spendStamina(vitals, amount) {
  const cost = Math.max(0, Number(amount) || 0);
  if (vitals.stamina < cost) return false;
  vitals.stamina = Math.max(0, Math.round(vitals.stamina - cost));
  return true;
}

export function restoreStamina(vitals, amount) {
  const value = Math.max(0, Number(amount) || 0);
  vitals.stamina = Math.min(vitals.maxStamina, vitals.stamina + value);
  return vitals.stamina;
}

export function isDead(vitals) {
  return vitals.health <= 0;
}

export function healthFraction(vitals) {
  return clamp(vitals.health / (vitals.maxHealth || 1), 0, 1);
}

export function staminaFraction(vitals) {
  return clamp(vitals.stamina / (vitals.maxStamina || 1), 0, 1);
}
