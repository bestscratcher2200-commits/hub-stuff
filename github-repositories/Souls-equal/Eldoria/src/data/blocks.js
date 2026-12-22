/*
 * Blocs du monde - la seule liste de blocs que le code a le droit d'écrire.
 *
 * Chaque nom est la **racine** d'un bloc de `src/data/block-names.txt` (la liste
 * officielle Bloxd). Le build vérifie cette table contre la liste et échoue sur un
 * nom inconnu : `setBlock` avec un nom que le jeu ne connaît pas ne lève pas, il
 * ne fait simplement rien — un village invisible serait alors un bug silencieux.
 *
 * Règle : le code n'écrit que ces blocs-là. Ajouter un bloc à cette table est un
 * choix explicite, jamais un effet de bord.
 */

export const BLOCKS = {
  air: "Air", // convention du moteur, pas un bloc de la liste
  bedrock: "Bedrock",
  stone: "Stone",
  smoothStone: "Smooth Stone",
  stoneBricks: "Stone Bricks",
  grass: "Grass Block",
  dirt: "Dirt",
  dirtPath: "Dirt",
  gravel: "Gravel",
  sand: "Sand",
  snow: "Snow",
  packedSnow: "Packed Snow",
  ice: "Ice",
  clay: "Clay",
  glass: "Glass",
  water: "Water",
  // Lava existe dans la liste officielle (elle precede "Placed Lava").
  lava: "Lava",
  obsidian: "Obsidian",
  mapleLog: "Maple Log",
  mapleLeaves: "Maple Leaves",
  maplePlanks: "Maple Wood Planks",
  coalOre: "Coal Ore",
  ironOre: "Iron Ore",
  goldOre: "Gold Ore",
  diamondOre: "Diamond Ore",
  moonstoneOre: "Moonstone Ore",
  chest: "Chest",
  lantern: "Lantern",
  torch: "Torch",
};

/** Un nom de bloc connu du jeu ? Utilisé par les diagnostics, jamais par le rendu. */
export function isKnownBlock(name) {
  return Object.values(BLOCKS).includes(name) || name === BLOCKS.air;
}

/** Bloc de récolte épuisé : une ressource minérale, remise en place après un délai. */
export const DEPLETED = BLOCKS.bedrock;
