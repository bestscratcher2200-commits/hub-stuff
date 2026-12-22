/*
 * Monstres et IA - données pures (roadmap Phase 6).
 *
 * Chaque entrée nomme un type de mob **accepté par Bloxd** (mêmes noms que ceux
 * utilisés en jeu par les projets précédents : `Zombie`, `Skeleton`, `Cave
 * Golem`...). Un nom refusé par le moteur n'est jamais redemandé : le service de
 * spawn le met de côté pour la session et pioche un autre type.
 *
 * `family` sert aux contrats de chasse ; `behaviour` à l'IA du tick.
 * `scale` multiplie les statistiques natives lues via `getMobSetting`.
 */

export const MOB_BEHAVIOURS = {
  passive: { aggroRadius: 0, leash: 0, description: "Runs away when attacked." },
  territorial: { aggroRadius: 18, leash: 24, description: "Attacks anyone who comes close." },
  hunter: { aggroRadius: 26, leash: 48, description: "Chases a target until it is dead or out of reach." },
  ambusher: { aggroRadius: 12, leash: 20, description: "Waits, then closes the distance faster." },
};

export const MOBS = [
  /* ---------------------------------------------------------- Valley */
  {
    id: "slime",
    name: "Slime",
    type: "Slime",
    family: "slime",
    level: 1,
    ecology: "valley",
    behaviour: "passive",
    scale: { health: 0.6, damage: 0.5, speed: 1 },
    xp: 18,
    loot: [
      { item: "Cotton", chance: 0.5, min: 1, max: 2 },
      { item: "Coal", chance: 0.2, min: 1, max: 1 },
    ],
  },
  {
    id: "bandit",
    name: "Bandit",
    type: "Zombie",
    family: "bandit",
    level: 3,
    ecology: "valley",
    behaviour: "territorial",
    scale: { health: 0.8, damage: 0.8, speed: 1.05 },
    xp: 26,
    loot: [
      { item: "Bread", chance: 0.35, min: 1, max: 2 },
      { item: "Raw Iron", chance: 0.2, min: 1, max: 1 },
    ],
  },
  {
    id: "wolf",
    name: "Wolf",
    type: "Wolf",
    family: "beast",
    level: 5,
    ecology: "valley",
    behaviour: "hunter",
    scale: { health: 0.7, damage: 0.9, speed: 1.35 },
    xp: 32,
    loot: [
      { item: "Leather", chance: 0.45, min: 1, max: 3 },
      { item: "Stick", chance: 0.3, min: 1, max: 2 },
    ],
  },
  {
    id: "goblin",
    name: "Goblin",
    type: "Lil Knight",
    family: "goblin",
    level: 7,
    ecology: "valley",
    behaviour: "territorial",
    scale: { health: 0.75, damage: 0.85, speed: 1.1 },
    xp: 38,
    loot: [
      { item: "Coal", chance: 0.5, min: 1, max: 3 },
      { item: "Raw Iron", chance: 0.3, min: 1, max: 2 },
    ],
  },

  /* ---------------------------------------------------------- Forest */
  {
    id: "dire_wolf",
    name: "Dire Wolf",
    type: "Wolf",
    family: "beast",
    level: 12,
    ecology: "forest",
    behaviour: "hunter",
    scale: { health: 1.1, damage: 1.2, speed: 1.4 },
    xp: 62,
    loot: [
      { item: "Leather", chance: 0.6, min: 2, max: 4 },
      { item: "Raw Iron", chance: 0.25, min: 1, max: 2 },
    ],
  },
  {
    id: "forest_stalker",
    name: "Forest Stalker",
    type: "Skeleton",
    family: "undead",
    level: 14,
    ecology: "forest",
    behaviour: "ambusher",
    scale: { health: 0.9, damage: 1.35, speed: 1.15 },
    xp: 70,
    loot: [
      { item: "Stick", chance: 0.6, min: 2, max: 5 },
      { item: "Maple Log", chance: 0.4, min: 1, max: 3 },
    ],
  },
  {
    id: "spider",
    name: "Giant Stalker",
    type: "Stalker",
    family: "beast",
    level: 16,
    ecology: "forest",
    behaviour: "ambusher",
    scale: { health: 1, damage: 1.1, speed: 1.25 },
    xp: 76,
    loot: [
      { item: "Cotton", chance: 0.5, min: 1, max: 3 },
      { item: "Raw Gold", chance: 0.12, min: 1, max: 1 },
    ],
  },

  /* ---------------------------------------------------------- Highlands */
  {
    id: "troll",
    name: "Troll",
    type: "Cave Golem",
    family: "giant",
    level: 22,
    ecology: "highlands",
    behaviour: "territorial",
    scale: { health: 2.2, damage: 1.6, speed: 0.9 },
    xp: 118,
    loot: [
      { item: "Raw Iron", chance: 0.7, min: 2, max: 5 },
      { item: "Coal", chance: 0.8, min: 3, max: 8 },
    ],
  },
  {
    id: "stone_sentinel",
    name: "Stone Sentinel",
    type: "Armour Collector",
    family: "construct",
    level: 24,
    ecology: "highlands",
    behaviour: "territorial",
    scale: { health: 2.4, damage: 1.5, speed: 0.95 },
    xp: 126,
    loot: [
      { item: "Raw Iron", chance: 0.75, min: 2, max: 6 },
      { item: "Coal", chance: 0.6, min: 2, max: 5 },
    ],
  },
  {
    id: "highland_raider",
    name: "Highland Raider",
    type: "Draugr Zombie",
    family: "raider",
    level: 26,
    ecology: "highlands",
    behaviour: "hunter",
    scale: { health: 1.8, damage: 1.7, speed: 1.1 },
    xp: 132,
    loot: [
      { item: "Raw Gold", chance: 0.35, min: 1, max: 3 },
      { item: "Iron Bar", chance: 0.2, min: 1, max: 2 },
    ],
  },

  /* ---------------------------------------------------------- Ashen Waste */
  {
    id: "furnace_knight",
    name: "Furnace Knight",
    type: "Furnace Knight",
    family: "knight",
    level: 34,
    ecology: "ashen",
    behaviour: "hunter",
    scale: { health: 2.5, damage: 2.1, speed: 1.05 },
    xp: 196,
    loot: [
      { item: "Coal", chance: 0.8, min: 3, max: 8 },
      { item: "Iron Bar", chance: 0.4, min: 1, max: 3 },
    ],
  },
  {
    id: "cinder_wraith",
    name: "Cinder Wraith",
    type: "Draugr Knight",
    family: "undead",
    level: 36,
    ecology: "ashen",
    behaviour: "ambusher",
    scale: { health: 2.2, damage: 2.2, speed: 1.3 },
    xp: 204,
    loot: [
      { item: "Raw Gold", chance: 0.45, min: 2, max: 4 },
      { item: "Diamond", chance: 0.08, min: 1, max: 1 },
    ],
  },
  {
    id: "magma_scorpion",
    name: "Magma Scorpion",
    type: "Scorpion",
    family: "beast",
    level: 38,
    ecology: "ashen",
    behaviour: "hunter",
    scale: { health: 2, damage: 2.4, speed: 1.2 },
    xp: 212,
    loot: [
      { item: "Coal", chance: 0.9, min: 4, max: 9 },
      { item: "Gold Bar", chance: 0.2, min: 1, max: 2 },
    ],
  },

  /* ---------------------------------------------------------- Frozen Peaks */
  {
    id: "frost_revenant",
    name: "Frost Revenant",
    type: "Draugr Skeleton",
    family: "undead",
    level: 44,
    ecology: "frozen",
    behaviour: "hunter",
    scale: { health: 2.8, damage: 2.5, speed: 1.2 },
    xp: 262,
    loot: [
      { item: "Diamond", chance: 0.12, min: 1, max: 2 },
      { item: "Raw Gold", chance: 0.5, min: 2, max: 5 },
    ],
  },
  {
    id: "ice_golem",
    name: "Frost Golem",
    type: "Frost Golem",
    family: "construct",
    level: 46,
    ecology: "frozen",
    behaviour: "territorial",
    scale: { health: 3.4, damage: 2.2, speed: 0.85 },
    xp: 276,
    loot: [
      { item: "Diamond", chance: 0.15, min: 1, max: 2 },
      { item: "Moonstone", chance: 0.05, min: 1, max: 1 },
    ],
  },
  {
    id: "winter_wolf",
    name: "Winter Wolf",
    type: "Wolf",
    family: "beast",
    level: 48,
    ecology: "frozen",
    behaviour: "hunter",
    scale: { health: 2.4, damage: 2.8, speed: 1.5 },
    xp: 284,
    loot: [
      { item: "Leather", chance: 0.9, min: 3, max: 6 },
      { item: "Diamond", chance: 0.1, min: 1, max: 1 },
    ],
  },

  /* ---------------------------------------------------------- The Rift (elite zone) */
  {
    id: "void_sentinel",
    name: "Frost Sentinel",
    type: "Frost Wraith",
    family: "void",
    level: 55,
    ecology: "rift",
    behaviour: "hunter",
    scale: { health: 3.6, damage: 3.2, speed: 1.25 },
    xp: 340,
    loot: [
      { item: "Moonstone", chance: 0.12, min: 1, max: 2 },
      { item: "Diamond", chance: 0.3, min: 1, max: 3 },
    ],
  },
];

export const MOB_BY_ID = Object.fromEntries(MOBS.map((mob) => [mob.id, mob]));

/** Monstres disponibles dans une écologie, triés par niveau. */
export function mobsForEcology(ecology) {
  return MOBS.filter((mob) => mob.ecology === ecology).sort((a, b) => a.level - b.level);
}

/** Monstres d'un niveau donné (± une marge), pour un spawn contextualisé. */
export function mobsNearLevel(level, margin = 6) {
  const target = Number(level) || 1;
  return MOBS.filter((mob) => Math.abs(mob.level - target) <= margin);
}

/*
 * Élites et boss. Un élite est un mob normal avec des multiplicateurs et une
 * aura ; un boss a des phases déclarées ici et des mécaniques dans le service.
 */
export const ELITE = {
  chance: 0.08,
  health: 2.5,
  damage: 1.8,
  xpMultiplier: 4,
  lootMultiplier: 3,
  label: "Elite",
};

export const BOSSES = [
  {
    id: "bramble_king",
    name: "The Bramble King",
    type: "Cave Golem",
    level: 12,
    ecology: "forest",
    health: 2600,
    damage: 26,
    xp: 1400,
    respawnSeconds: 300,
    phases: [
      { at: 1, name: "Rooted", description: "Slow slam attacks." },
      { at: 0.6, name: "Thorn Storm", description: "Summons thorn adds and hits harder." },
      { at: 0.25, name: "Enraged", description: "Doubles attack speed." },
    ],
  },
  {
    id: "ashen_warden",
    name: "The Ashen Warden",
    type: "Furnace Knight",
    level: 36,
    ecology: "ashen",
    health: 9000,
    damage: 64,
    xp: 4200,
    respawnSeconds: 420,
    phases: [
      { at: 1, name: "Guarded", description: "Heavy armour, slow steps." },
      { at: 0.65, name: "Molten", description: "Leaves fire on the ground." },
      { at: 0.3, name: "Cinderstorm", description: "Ranged cinder volleys." },
    ],
  },
  {
    id: "frostheart",
    name: "Frostheart",
    type: "Frost Golem",
    level: 46,
    ecology: "frozen",
    health: 18000,
    damage: 96,
    xp: 8000,
    respawnSeconds: 600,
    phases: [
      { at: 1, name: "Frozen Shell", description: "Reduced damage taken." },
      { at: 0.7, name: "Blizzard", description: "Slows and blinds the fight." },
      { at: 0.35, name: "Shatter", description: "Splits into ice shards." },
    ],
  },
  {
    id: "rift_sovereign",
    name: "The Rift Sovereign",
    type: "Frost Wraith",
    level: 60,
    ecology: "rift",
    health: 40000,
    damage: 150,
    xp: 20000,
    respawnSeconds: 900,
    phases: [
      { at: 1, name: "Veiled", description: "Teleports between strikes." },
      { at: 0.6, name: "Rift Tear", description: "Pulls players toward the tear." },
      { at: 0.2, name: "Collapse", description: "Everything at once." },
    ],
  },
];

export const BOSS_BY_ID = Object.fromEntries(BOSSES.map((boss) => [boss.id, boss]));
