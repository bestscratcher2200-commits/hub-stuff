/*
 * Classes et évolutions - données pures (roadmap Phase 4).
 *
 * Trois classes de départ, trois évolutions chacune, et un jeu de compétences
 * par classe : une compétence active (bouton ou touche), une passive, et les
 * paliers d'amélioration payés en points de compétence.
 *
 * Les identifiants sont figés : ce sont eux qui vivent dans la sauvegarde.
 */

export const CLASSES = [
  {
    id: "knight",
    name: "Knight",
    colour: "#ff8866",
    icon: "Iron Sword",
    blurb: "Heavy armour and heavy blows. Lenient learning curve.",
    bonus: { defense: 4, vitality: 3, strength: 2, agility: 0, precision: 0 },
    weapon: "sword",
    skill: {
      id: "shield_bash",
      name: "Shield Bash",
      cooldownMs: 9000,
      staminaCost: 25,
      description: "Stun and push back every enemy in front of you, then hit them.",
      baseDamage: 1.4,
      radius: 5,
    },
    passive: { id: "iron_skin", name: "Iron Skin", description: "Take 8% less damage." },
    evolutions: [
      {
        id: "guardian",
        name: "Guardian",
        colour: "#7fe07f",
        blurb: "A wall that heals. Best defence, weakest reach.",
        bonus: { defense: 6, vitality: 5 },
        passive: { damageReduction: 0.06 },
        skill: { radius: 6, baseDamage: 1.0, cooldownMs: 8000, description: "Bash, then restore 15% of your health." },
      },
      {
        id: "crusader",
        name: "Crusader",
        colour: "#f2d27a",
        blurb: "Sacred fire: burns what it touches and heals on each kill.",
        bonus: { strength: 5, vitality: 3 },
        passive: { healOnKill: 6 },
        skill: { radius: 5, baseDamage: 1.8, cooldownMs: 10000, description: "Bash and set the ground alight around you." },
      },
      {
        id: "warlord",
        name: "Warlord",
        colour: "#ff6b6b",
        blurb: "Momentum is health. Each kill feeds the next blow.",
        bonus: { strength: 7, defense: 2 },
        passive: { momentum: 0.05 },
        skill: { radius: 4, baseDamage: 2.2, cooldownMs: 11000, description: "A short-range roar that doubles bash damage." },
      },
    ],
  },
  {
    id: "archer",
    name: "Archer",
    colour: "#7fe07f",
    icon: "Wood Bow",
    blurb: "Distance is armour. Precision rewards careful aim.",
    bonus: { precision: 4, agility: 3, defense: 0, strength: 1, vitality: 1 },
    weapon: "bow",
    skill: {
      id: "rain_of_arrows",
      name: "Rain of Arrows",
      cooldownMs: 8000,
      staminaCost: 22,
      description: "Drop arrows on every enemy within range.",
      baseDamage: 1.2,
      radius: 8,
    },
    passive: { id: "steady_aim", name: "Steady Aim", description: "+10% critical chance." },
    evolutions: [
      {
        id: "sharpshooter",
        name: "Sharpshooter",
        colour: "#6fb3ff",
        blurb: "One arrow, one kill. Longest reach and hardest hits.",
        bonus: { precision: 6, strength: 2 },
        passive: { critChance: 0.08 },
        skill: { radius: 12, baseDamage: 1.6, cooldownMs: 9000, description: "A piercing shot that ignores distance." },
      },
      {
        id: "ranger",
        name: "Ranger",
        colour: "#7fe07f",
        blurb: "Speed and terrain. The forest fights with you.",
        bonus: { agility: 6, precision: 2 },
        passive: { speed: 0.08 },
        skill: { radius: 9, baseDamage: 1.1, cooldownMs: 7000, description: "Sprouts caltrops that slow and damage." },
      },
      {
        id: "crossbowman",
        name: "Crossbowman",
        colour: "#ffb347",
        blurb: "Slower, heavier, louder. Nothing survives the bolt.",
        bonus: { strength: 5, precision: 3 },
        passive: { slowAttack: 0.15, multiplier: 0.25 },
        skill: { radius: 7, baseDamage: 2.0, cooldownMs: 12000, description: "A bolt that punches through a whole line." },
      },
    ],
  },
  {
    id: "assassin",
    name: "Assassin",
    colour: "#c98dff",
    icon: "Iron Dagger",
    blurb: "One opening is enough. Fast, fragile, precise.",
    bonus: { agility: 5, precision: 3, strength: 2, defense: 0, vitality: 0 },
    weapon: "dagger",
    skill: {
      id: "shadow_step",
      name: "Shadow Step",
      cooldownMs: 7000,
      staminaCost: 20,
      description: "Blink behind the enemy in front of you and strike.",
      baseDamage: 1.6,
      radius: 6,
    },
    passive: { id: "keen_edge", name: "Keen Edge", description: "+15% damage on enemies below half health." },
    evolutions: [
      {
        id: "shadow",
        name: "Shadow",
        colour: "#8a8aff",
        blurb: "Vanishes, then the strike lands. Highest crit of all.",
        bonus: { agility: 6, precision: 4 },
        passive: { critMultiplier: 0.35 },
        skill: { radius: 9, baseDamage: 1.9, cooldownMs: 8000, description: "Become invisible for two seconds." },
      },
      {
        id: "duelist",
        name: "Duelist",
        colour: "#ffb347",
        blurb: "Reads the blade. Rewards parry with a counter.",
        bonus: { strength: 4, agility: 4 },
        passive: { dodge: 0.07 },
        skill: { radius: 5, baseDamage: 1.7, cooldownMs: 6000, description: "Reflect the next hit back at its attacker." },
      },
      {
        id: "trickster",
        name: "Trickster",
        colour: "#f2d27a",
        blurb: "Poison, smoke, and a means of escape.",
        bonus: { precision: 5, agility: 4 },
        passive: { poison: 3 },
        skill: { radius: 7, baseDamage: 1.1, cooldownMs: 7500, description: "Leaves a smoke cloud that poisons everyone in it." },
      },
    ],
  },
];

export const CLASS_BY_ID = Object.fromEntries(CLASSES.map((entry) => [entry.id, entry]));

/** Retrouve une évolution et sa classe parente. */
export function findEvolution(evolutionId) {
  for (const entry of CLASSES) {
    const evolution = entry.evolutions.find((evo) => evo.id === evolutionId);
    if (evolution) return { class: entry, evolution };
  }
  return null;
}

/**
 * Le profil de combat d'un joueur : classe et évolution fusionnées.
 * Une évolution remplace l'identité mais hérite des bonus de sa classe.
 */
export function profileOf(classId, evolutionId) {
  const base = CLASS_BY_ID[classId] || null;
  if (!base) return { found: false };
  const evolution = evolutionId ? base.evolutions.find((evo) => evo.id === evolutionId) || null : null;
  const bonus = { ...base.bonus };
  if (evolution) {
    for (const [key, value] of Object.entries(evolution.bonus || {})) {
      if (typeof value === "number") bonus[key] = (bonus[key] || 0) + value;
    }
  }
  const passive = { ...(base.passive || {}) };
  // `base.passive` a la forme `{ id, name, description }` : ses valeurs de jeu sont
  // dans `src/data/passives.js`, fusionnées ici par identifiant.
  if (evolution && evolution.passive) {
    for (const [key, value] of Object.entries(evolution.passive)) {
      if (typeof value === "number") passive[key] = (passive[key] || 0) + value;
    }
  }
  return {
    found: true,
    class: base,
    evolution,
    bonus,
    passive,
    passiveId: evolution ? `evo_${evolution.id}` : `${base.id}_core`,
    skill: evolution ? { ...base.skill, ...evolution.skill } : { ...base.skill },
  };
}
