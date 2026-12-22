/*
 * Effets passifs nommés - données pures (roadmap 4.7).
 *
 * Une classe et son évolution portent un `passiveId` ; ce fichier traduit cet
 * identifiant en modificateurs chiffrés que `src/core/combat.js` sait appliquer.
 * Les clés reconnues sont : `damageReduction`, `critChance`, `critMultiplier`,
 * `speed`, `dodge`, `healOnKill`, `poison`, `belowHalfDamage`, `parry`,
 * `invisibilityMs`, `slowAttack` et `multiplier`.
 */

export const PASSIVES = {
  knight_core: {
    name: "Iron Skin",
    description: "Take 8% less damage.",
    modifiers: { damageReduction: 0.08 },
  },
  evo_guardian: {
    name: "Bulwark",
    description: "Take 6% less damage and heal 4% of your health when a fight starts.",
    modifiers: { damageReduction: 0.06, healOnEngage: 0.04 },
  },
  evo_crusader: {
    name: "Zeal",
    description: "Heal 6 health on every kill.",
    modifiers: { healOnKill: 6 },
  },
  evo_warlord: {
    name: "Momentum",
    description: "Each kill adds 5% damage for ten seconds, up to +25%.",
    modifiers: { momentum: 0.05, momentumMax: 0.25 },
  },

  archer_core: {
    name: "Steady Aim",
    description: "10% chance to double damage on a shot.",
    modifiers: { critBonusChance: 0.1 },
  },
  evo_sharpshooter: {
    name: "Killing Focus",
    description: "Critical hits deal 25% more damage.",
    modifiers: { critMultiplier: 0.25 },
  },
  evo_ranger: {
    name: "Pathfinder",
    description: "Move 8% faster and recover stamina 20% quicker.",
    modifiers: { speed: 0.08, staminaRegen: 0.2 },
  },
  evo_crossbowman: {
    name: "Heavy Bolt",
    description: "Every third hit deals 60% more damage.",
    modifiers: { everyNthHit: 3, everyNthBonus: 0.6 },
  },

  assassin_core: {
    name: "Keen Edge",
    description: "+15% damage against enemies below half health.",
    modifiers: { belowHalfDamage: 0.15 },
  },
  evo_shadow: {
    name: "Umbral Strike",
    description: "Critical hits deal 35% more damage.",
    modifiers: { critMultiplier: 0.35 },
  },
  evo_duelist: {
    name: "Riposte",
    description: "7% chance to dodge an attack entirely.",
    modifiers: { dodge: 0.07 },
  },
  evo_trickster: {
    name: "Venom",
    description: "Poisons the target for 3 damage per second for four seconds.",
    modifiers: { poison: 3, poisonSeconds: 4 },
  },
};

export function passiveOf(id) {
  return PASSIVES[id] || null;
}

/** Fusionne les modificateurs de plusieurs passifs (classe + évolution). */
export function mergePassives(ids) {
  const out = {};
  for (const id of ids.filter(Boolean)) {
    const entry = PASSIVES[id];
    if (!entry) continue;
    for (const [key, value] of Object.entries(entry.modifiers || {})) {
      if (typeof value !== "number") continue;
      // Les plafonds (max) ne s'additionnent pas : le plus haut gagne.
      if (key.endsWith("Max")) out[key] = Math.max(out[key] || 0, value);
      else out[key] = (out[key] || 0) + value;
    }
  }
  return out;
}
