/*
 * Stamina de combat - module pur (roadmap 3.7 et 5.3).
 *
 * La stamina n'est pas la barre de course du moteur : c'est la ressource des
 * actions du personnage (frappe lourde, esquive, compétence). Elle se régénère
 * hors combat plus vite qu'en combat, ce qui décourage le spam sans punir un
 * joueur qui attend deux secondes.
 */

export const STAMINA = {
  regenPerSecondOutOfCombat: 9,
  regenPerSecondInCombat: 3,
  /** Délai après la dernière dépense avant que la régénération reprenne. */
  regenDelayMs: 1200,
  combatWindowMs: 6000,
  heavyAttackCost: 22,
  dodgeCost: 18,
  skillCost: 30,
  /** Multiplicateur de dégâts d'une frappe lourde. */
  heavyAttackMultiplier: 1.9,
};

/**
 * Régénération d'un tick : renvoie la valeur de stamina à appliquer.
 * `sinceSpendMs` mesure le temps écoulé depuis la dernière dépense.
 */
export function staminaRegen(vitals, { inCombat = false, dtMs = 50, sinceSpendMs = Infinity } = {}) {
  if (!vitals) return 0;
  if (sinceSpendMs < STAMINA.regenDelayMs) return 0;
  const perSecond = inCombat ? STAMINA.regenPerSecondInCombat : STAMINA.regenPerSecondOutOfCombat;
  const gain = (perSecond * Math.max(0, dtMs)) / 1000;
  return Math.min(vitals.maxStamina - vitals.stamina, gain);
}

/** Durée d'un combat « chaud » : au-delà, le joueur est considéré hors combat. */
export function isInCombat(lastCombatMs, nowMs) {
  return (Number(nowMs) || 0) - (Number(lastCombatMs) || 0) < STAMINA.combatWindowMs;
}

/** Dégâts d'une frappe lourde ; `false` si la stamina manque. */
export function heavyAttack(vitals, baseDamage) {
  if (vitals.stamina < STAMINA.heavyAttackCost) return null;
  vitals.stamina -= STAMINA.heavyAttackCost;
  return {
    stamina: vitals.stamina,
    damage: Math.max(1, Math.round((Number(baseDamage) || 0) * STAMINA.heavyAttackMultiplier)),
  };
}

/** Coût d'une esquive ; `false` si la stamina manque. */
export function payDodge(vitals) {
  if (vitals.stamina < STAMINA.dodgeCost) return false;
  vitals.stamina -= STAMINA.dodgeCost;
  return true;
}
