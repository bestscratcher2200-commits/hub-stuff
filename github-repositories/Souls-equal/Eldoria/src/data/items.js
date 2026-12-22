/*
 * Base de données des objets - la seule source de vérité sur ce que le jeu donne.
 *
 * Chaque entrée nomme une pièce Bloxd **réelle** : le build vérifie chaque nom
 * contre `src/data/item-names.txt` et échoue sinon. L'objet tel que le joueur le
 * voit est produit par `src/game/itemService.js` : nom affiché, description,
 * rareté, statistiques.
 *
 * Types : `weapon`, `armor`, `material`, `consumable`, `tool`.
 * Emplacements d'armure : `helmet`, `chest`, `legs`, `boots`.
 *
 * Deux conventions Bloxd à connaître :
 *   - une arme s'équipe dans la barre d'action, une armure dans les slots dédiés ;
 *   - il n'existe pas de tier « pierre » pour l'armure : le palier 2 est le fer.
 */

export const RARITIES = [
  { id: "common", label: "Common", colour: "#b9c4d2", weight: 46, statMultiplier: 1 },
  { id: "uncommon", label: "Uncommon", colour: "#7fe07f", weight: 26, statMultiplier: 1.15 },
  { id: "rare", label: "Rare", colour: "#6fb3ff", weight: 16, statMultiplier: 1.3 },
  { id: "epic", label: "Epic", colour: "#c98dff", weight: 8, statMultiplier: 1.5 },
  { id: "legendary", label: "Legendary", colour: "#ffb347", weight: 3, statMultiplier: 1.75 },
  { id: "mythic", label: "Mythic", colour: "#ff6b6b", weight: 1, statMultiplier: 2.1 },
];

export const RARITY_BY_ID = Object.fromEntries(RARITIES.map((rarity) => [rarity.id, rarity]));

/** Paliers de matériau : index = tier. */
export const TIERS = [
  null,
  { id: 1, label: "Tier I", material: "Wood", colour: "#a97c50" },
  { id: 2, label: "Tier II", material: "Iron", colour: "#d8dbe0" },
  { id: 3, label: "Tier III", material: "Gold", colour: "#f2c14e" },
  { id: 4, label: "Tier IV", material: "Diamond", colour: "#63e6e2" },
  { id: 5, label: "Tier V", material: "Moonstone", colour: "#9fb4ff" },
];

export const WEAPONS = [
  { id: "wood_sword", name: "Wood Sword", item: "Wood Sword", tier: 1, class: "knight", type: "sword", baseDamage: 8, speed: 1, staminaCost: 6, price: 60 },
  { id: "iron_sword", name: "Iron Sword", item: "Iron Sword", tier: 2, class: "knight", type: "sword", baseDamage: 15, speed: 1, staminaCost: 7, price: 240 },
  { id: "gold_sword", name: "Gold Sword", item: "Gold Sword", tier: 3, class: "knight", type: "sword", baseDamage: 24, speed: 1.05, staminaCost: 8, price: 760 },
  { id: "diamond_sword", name: "Diamond Sword", item: "Diamond Sword", tier: 4, class: "knight", type: "sword", baseDamage: 36, speed: 1.1, staminaCost: 9, price: 2100 },
  { id: "knight_sword", name: "Knight Sword", item: "Knight Sword", tier: 5, class: "knight", type: "sword", baseDamage: 50, speed: 1.15, staminaCost: 10, price: 5200 },

  { id: "wood_bow", name: "Wood Bow", item: "Wood Bow", tier: 1, class: "archer", type: "bow", baseDamage: 9, speed: 0.9, staminaCost: 5, price: 70 },
  { id: "stone_bow", name: "Stone Bow", item: "Stone Bow", tier: 2, class: "archer", type: "bow", baseDamage: 16, speed: 0.9, staminaCost: 6, price: 250 },
  { id: "iron_bow", name: "Iron Bow", item: "Iron Bow", tier: 3, class: "archer", type: "bow", baseDamage: 25, speed: 0.95, staminaCost: 7, price: 780 },
  { id: "gold_bow", name: "Gold Bow", item: "Gold Bow", tier: 4, class: "archer", type: "bow", baseDamage: 34, speed: 1, staminaCost: 7, price: 2000 },
  { id: "diamond_bow", name: "Diamond Bow", item: "Diamond Bow", tier: 5, class: "archer", type: "bow", baseDamage: 46, speed: 1.05, staminaCost: 8, price: 5000 },

  // Arbalètes : plus lentes, plus lourdes, plus de dégâts par tir. C'est la voie
  // Crossbowman qui les rend intéressantes (`src/data/classes.js`).
  { id: "wood_crossbow", name: "Wood Crossbow", item: "Wood Crossbow", tier: 1, class: "archer", type: "crossbow", baseDamage: 12, speed: 0.65, staminaCost: 7, price: 90 },
  { id: "stone_crossbow", name: "Stone Crossbow", item: "Stone Crossbow", tier: 2, class: "archer", type: "crossbow", baseDamage: 21, speed: 0.65, staminaCost: 8, price: 300 },
  { id: "iron_crossbow", name: "Iron Crossbow", item: "Iron Crossbow", tier: 3, class: "archer", type: "crossbow", baseDamage: 32, speed: 0.7, staminaCost: 9, price: 900 },
  { id: "gold_crossbow", name: "Gold Crossbow", item: "Gold Crossbow", tier: 4, class: "archer", type: "crossbow", baseDamage: 43, speed: 0.72, staminaCost: 9, price: 2300 },
  { id: "diamond_crossbow", name: "Diamond Crossbow", item: "Diamond Crossbow", tier: 5, class: "archer", type: "crossbow", baseDamage: 58, speed: 0.75, staminaCost: 10, price: 5600 },

  { id: "wood_dagger", name: "Wood Dagger", item: "Wood Dagger", tier: 1, class: "assassin", type: "dagger", baseDamage: 6, speed: 1.4, staminaCost: 4, price: 55 },
  { id: "iron_dagger", name: "Iron Dagger", item: "Iron Dagger", tier: 2, class: "assassin", type: "dagger", baseDamage: 11, speed: 1.45, staminaCost: 4, price: 220 },
  { id: "gold_dagger", name: "Gold Dagger", item: "Gold Dagger", tier: 3, class: "assassin", type: "dagger", baseDamage: 17, speed: 1.5, staminaCost: 5, price: 720 },
  { id: "diamond_dagger", name: "Diamond Dagger", item: "Diamond Dagger", tier: 4, class: "assassin", type: "dagger", baseDamage: 25, speed: 1.55, staminaCost: 5, price: 2000 },
];

/** Armures : quatre emplacements, quatre paliers - les noms existent tous chez Bloxd. */
const ARMOR_LAYOUT = [
  { slot: "helmet", suffix: "Helmet", defence: 3, health: 4 },
  { slot: "chest", suffix: "Chestplate", defence: 5, health: 7 },
  { slot: "legs", suffix: "Leggings", defence: 4, health: 6 },
  { slot: "boots", suffix: "Boots", defence: 2, health: 3 },
];

const ARMOR_MATERIALS = [
  { material: "Wood", tier: 1, factor: 1 },
  { material: "Iron", tier: 2, factor: 1.7 },
  { material: "Gold", tier: 3, factor: 2.4 },
  { material: "Diamond", tier: 4, factor: 3.2 },
];

export const ARMOR = [];
for (const entry of ARMOR_MATERIALS) {
  for (const layout of ARMOR_LAYOUT) {
    ARMOR.push({
      id: `${entry.material.toLowerCase()}_${layout.slot}`,
      name: `${entry.material} ${layout.suffix}`,
      item: `${entry.material} ${layout.suffix}`,
      tier: entry.tier,
      slot: layout.slot,
      defence: Math.round(layout.defence * entry.factor),
      health: Math.round(layout.health * entry.factor),
      price: Math.round(45 * entry.factor * (layout.defence / 3)),
    });
  }
}

/**
 * Matériaux de récolte. `block` est le bloc que le joueur casse et que le code
 * remet en place ; `item` est ce qu'il reçoit dans son inventaire.
 */
export const MATERIALS = [
  { id: "wood", name: "Maple Log", item: "Maple Log", block: "Maple Log", tier: 1, tool: "axe", seconds: 2.5, price: 8 },
  { id: "stone", name: "Pebble", item: "Pebble", block: "Stone", tier: 1, tool: "pickaxe", seconds: 3, price: 10 },
  { id: "coal", name: "Coal", item: "Coal", block: "Coal Ore", tier: 1, tool: "pickaxe", seconds: 3.5, price: 14 },
  { id: "raw_iron", name: "Raw Iron", item: "Raw Iron", block: "Iron Ore", tier: 2, tool: "pickaxe", seconds: 4, price: 28 },
  { id: "raw_gold", name: "Raw Gold", item: "Raw Gold", block: "Gold Ore", tier: 3, tool: "pickaxe", seconds: 5.5, price: 62 },
  { id: "diamond", name: "Diamond", item: "Diamond", block: "Diamond Ore", tier: 4, tool: "pickaxe", seconds: 7, price: 135 },
  { id: "moonstone", name: "Moonstone", item: "Moonstone", block: "Moonstone Ore", tier: 5, tool: "pickaxe", seconds: 9, price: 330 },
];

/*
 * Consommables. `effect` est traité par `src/game/farmService.js` :
 *   heal     -> rend des PV immédiatement
 *   stamina  -> rend de la stamina
 *   regen    -> soigne `amount` PV par seconde pendant `seconds`
 *   attack   -> +`amount` % de dégâts pendant `seconds`
 *   haste    -> +`amount` % de vitesse pendant `seconds`
 *   mining   -> +`amount` % de rendement de récolte pendant `seconds`
 */
export const CONSUMABLES = [
  { id: "cranberry", name: "Cranberry Bowl", item: "Bowl of Cranberries", effect: "heal", amount: 30, price: 18 },
  { id: "bread", name: "Bread", item: "Bread", effect: "heal", amount: 55, price: 36 },
  { id: "soup", name: "Mushroom Soup", item: "Mushroom Soup", effect: "heal", amount: 110, price: 84 },
  { id: "speed_potion", name: "Speed Draught", item: "Speed Potion", effect: "stamina", amount: 65, price: 60 },
  { id: "strength_potion", name: "Strength Draught", item: "Strength Potion", effect: "attack", amount: 25, seconds: 60, price: 140 },
  { id: "regen_potion", name: "Regeneration Draught", item: "Regeneration Potion", effect: "regen", amount: 6, seconds: 20, price: 120 },
  { id: "healing_potion", name: "Healing Draught", item: "Instant Healing Potion", effect: "heal", amount: 180, price: 160 },
  { id: "haste_potion", name: "Haste Draught", item: "Haste Potion", effect: "haste", amount: 20, seconds: 45, price: 130 },
  { id: "mining_potion", name: "Miner's Draught", item: "Mining Yield Potion", effect: "mining", amount: 50, seconds: 120, price: 150 },
];

export const TOOLS = [
  { id: "wood_pickaxe", name: "Wood Pickaxe", item: "Wood Pickaxe", tier: 1, kind: "pickaxe", price: 50 },
  { id: "iron_pickaxe", name: "Iron Pickaxe", item: "Iron Pickaxe", tier: 2, kind: "pickaxe", price: 180 },
  { id: "gold_pickaxe", name: "Gold Pickaxe", item: "Gold Pickaxe", tier: 3, kind: "pickaxe", price: 520 },
  { id: "wood_axe", name: "Wood Axe", item: "Wood Axe", tier: 1, kind: "axe", price: 50 },
  { id: "iron_axe", name: "Iron Axe", item: "Iron Axe", tier: 2, kind: "axe", price: 180 },
  { id: "gold_axe", name: "Gold Axe", item: "Gold Axe", tier: 3, kind: "axe", price: 520 },
];

export const ITEMS = new Map();

function register(entry) {
  ITEMS.set(entry.id, entry);
}

for (const entry of WEAPONS) register({ ...entry, kind: "weapon" });
for (const entry of ARMOR) register({ ...entry, kind: "armor" });
for (const entry of MATERIALS) register({ ...entry, kind: "material" });
for (const entry of CONSUMABLES) register({ ...entry, kind: "consumable" });
for (const entry of TOOLS) register({ ...entry, kind: "tool" });

export function getItem(id) {
  return ITEMS.get(id) || null;
}

export function itemByName(name) {
  const wanted = String(name || "").toLowerCase();
  for (const entry of ITEMS.values()) {
    if (entry.item && entry.item.toLowerCase() === wanted) return entry;
  }
  return null;
}

export function itemsOfKind(kind) {
  return [...ITEMS.values()].filter((entry) => entry.kind === kind);
}

/** Toutes les pièces Bloxd référencées par la base : le build les vérifie. */
export function referencedItemNames() {
  const names = new Set();
  for (const entry of ITEMS.values()) {
    if (entry.item) names.add(entry.item);
    if (entry.block) names.add(entry.block);
  }
  return [...names];
}

/** Rareté tirée par pondération ; `roll` 0..1 vient de l'appelant (testable). */
export function pickRarity(roll, luck = 0) {
  const weights = RARITIES.map((rarity, index) => {
    const boost = index === 0 ? 1 : 1 + Math.max(0, Number(luck) || 0) * index * 0.5;
    return { rarity, weight: rarity.weight * boost };
  });
  const total = weights.reduce((sum, entry) => sum + entry.weight, 0);
  let draw = Math.max(0, Math.min(0.999999, Number(roll) || 0)) * total;
  for (const entry of weights) {
    draw -= entry.weight;
    if (draw <= 0) return entry.rarity;
  }
  return RARITIES[0];
}

/** Valeur marchande indicative : sert au prix de vente et au butin. */
export function sellValue(entry, rarity) {
  const base = Math.max(1, Number(entry && entry.price) || 10);
  const mult = (rarity && rarity.statMultiplier) || 1;
  return Math.max(1, Math.round(base * 0.35 * mult));
}
