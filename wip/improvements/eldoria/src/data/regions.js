/*
 * Régions du monde - données pures (roadmap Phase 2).
 *
 * Une région est une **zone circulaire** du monde Bloxd, définie autour d'un
 * centre et d'un rayon. Le spawn des monstres, le facteur de récompense, le
 * niveau recommandé et la couleur de la sidebar en découlent.
 *
 * Les centres sont alignés sur la cité : le village occupe le centre, et les
 * régions s'éloignent par anneaux de difficulté croissante.
 */

export const REGIONS = [
  {
    id: "village",
    name: "Eldoria Village",
    subtitle: "The last warm hearth",
    centre: [0, 0],
    radius: 60,
    minLevel: 1,
    maxLevel: 8,
    safe: true,
    pvp: false,
    ecology: "valley",
    rewardMultiplier: 1,
    colour: "#9fd8ff",
    icon: "Gold Crop",
    hazards: [],
    respawnAt: [8, 81, 8],
  },
  {
    id: "greenwood",
    name: "Greenwood",
    subtitle: "Oak and quiet danger",
    centre: [160, 0],
    radius: 130,
    minLevel: 1,
    maxLevel: 12,
    safe: false,
    pvp: false,
    ecology: "valley",
    rewardMultiplier: 1.1,
    colour: "#88dd88",
    icon: "Maple Log",
    hazards: ["wolves"],
    respawnAt: [150, 82, 0],
  },
  {
    id: "stone_road",
    name: "The Stone Road",
    subtitle: "Where caravans stop coming back",
    centre: [0, 170],
    radius: 120,
    minLevel: 8,
    maxLevel: 20,
    safe: false,
    pvp: false,
    ecology: "highlands",
    rewardMultiplier: 1.35,
    colour: "#b8c0cc",
    icon: "Iron Ore",
    hazards: ["trolls"],
    respawnAt: [0, 82, 160],
  },
  {
    id: "whispering_forest",
    name: "Whispering Forest",
    subtitle: "The trees remember",
    centre: [-180, 40],
    radius: 140,
    minLevel: 14,
    maxLevel: 30,
    safe: false,
    pvp: false,
    ecology: "forest",
    rewardMultiplier: 1.6,
    colour: "#66bbaa",
    icon: "Cobweb",
    hazards: ["stalkers"],
    respawnAt: [-170, 82, 40],
  },
  {
    id: "ashen_waste",
    name: "Ashen Waste",
    subtitle: "A furnace that never cooled",
    centre: [240, -140],
    radius: 160,
    minLevel: 30,
    maxLevel: 45,
    safe: false,
    pvp: true,
    ecology: "ashen",
    rewardMultiplier: 2.2,
    colour: "#ff9966",
    icon: "Coal",
    hazards: ["ash storms", "raiders"],
    respawnAt: [230, 82, -130],
  },
  {
    id: "frozen_peaks",
    name: "Frozen Peaks",
    subtitle: "Nothing snows here by accident",
    centre: [-260, -220],
    radius: 170,
    minLevel: 42,
    maxLevel: 58,
    safe: false,
    pvp: true,
    ecology: "frozen",
    rewardMultiplier: 2.8,
    colour: "#aaddff",
    icon: "Diamond",
    hazards: ["blizzards"],
    respawnAt: [-250, 82, -210],
  },
  {
    id: "rift",
    name: "The Rift",
    subtitle: "The world was cut here",
    centre: [420, 420],
    radius: 220,
    minLevel: 50,
    maxLevel: 80,
    safe: false,
    pvp: true,
    ecology: "rift",
    rewardMultiplier: 3.6,
    colour: "#cc99ff",
    icon: "Moonstone",
    hazards: ["void storms", "elites"],
    respawnAt: [410, 82, 410],
  },
];

export const REGION_BY_ID = Object.fromEntries(REGIONS.map((region) => [region.id, region]));
export const DEFAULT_REGION = "village";

/** Distance au centre dans le plan horizontal. */
function dist2D(pos, centre) {
  return Math.sqrt((pos[0] - centre[0]) ** 2 + (pos[2] - centre[1]) ** 2);
}

/**
 * Région d'une position, jamais `null` : hors de toutes les zones, la plus
 * proche l'emporte, pour qu'un joueur perdu ne se retrouve jamais sans contexte.
 */
export function regionAt(pos) {
  if (!pos) return REGION_BY_ID[DEFAULT_REGION];
  let inside = null;
  let bestDistance = Infinity;
  let closest = REGION_BY_ID[DEFAULT_REGION];
  for (const region of REGIONS) {
    const distance = dist2D(pos, region.centre);
    if (distance <= region.radius && (!inside || distance / region.radius < bestDistance)) {
      bestDistance = distance / region.radius;
      inside = region;
    }
    if (distance < Infinity) {
      const edge = distance - region.radius;
      if (edge < bestDistance) {
        // La plus proche par marge sert uniquement quand aucune n'est couverte.
        closest = edge < 0 ? region : closest;
      }
    }
  }
  if (inside) return inside;
  let nearest = REGIONS[0];
  let nearestEdge = Infinity;
  for (const region of REGIONS) {
    const edge = dist2D(pos, region.centre) - region.radius;
    if (edge < nearestEdge) {
      nearestEdge = edge;
      nearest = region;
    }
  }
  return nearest;
}

/** Région de spawn d'un joueur : village par défaut. */
export function spawnPosition() {
  const region = REGION_BY_ID[DEFAULT_REGION];
  return [...region.respawnAt];
}

/** Un joueur est-il dans une zone sûre (pas de PvP, pas de dégâts de zone) ? */
export function isSafe(pos) {
  return Boolean(regionAt(pos).safe);
}

export function canPvp(pos) {
  return Boolean(regionAt(pos).pvp);
}
