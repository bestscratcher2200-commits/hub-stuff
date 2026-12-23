/*
 * Artisanat - données pures (roadmap 8.6, 8.7).
 *
 * Une recette produit un objet de `src/data/items.js` à partir de matériaux, pour
 * un coût en argent. La fonte transforme les minerais bruts en lingots, ce qui
 * donne un premier métier simple et une raison de miner.
 *
 * `craftFor(tier)` renvoie toutes les recettes d'un palier : la boutique les
 * propose par palier, jamais en une liste de cent lignes.
 */

export const SMELTING = [
  { id: "smelt_iron", name: "Iron Bar", result: "iron_bar", amount: 1, cost: 12, requires: [{ item: "Raw Iron", amount: 2 }, { item: "Coal", amount: 1 }] },
  { id: "smelt_gold", name: "Gold Bar", result: "gold_bar", amount: 1, cost: 26, requires: [{ item: "Raw Gold", amount: 2 }, { item: "Coal", amount: 2 }] },
];

/*
 * Les recettes d'équipement : chaque arme et armure de `items.js` a sa recette,
 * générée pour rester synchronisée avec la base d'objets. Une arme de palier N
 * demande N×4 matériaux du palier correspondant.
 */
export const RECIPES = [
  ...SMELTING.map((recipe) => ({ ...recipe, kind: "smelt" })),
];

const MATERIAL_FOR_TIER = {
  1: { item: "Maple Log", amount: 6 },
  2: { item: "Raw Iron", amount: 8 },
  3: { item: "Raw Gold", amount: 10 },
  4: { item: "Diamond", amount: 12 },
  5: { item: "Moonstone", amount: 8 },
};

/**
 * Construit la recette d'un objet d'équipement.
 * `entry` vient de `items.js` : c'est ce qui garantit qu'aucune recette ne
 * produit un objet qui n'existe pas, et qu'aucun objet n'est impossible à faire.
 */
export function recipeFor(entry) {
  if (!entry || !entry.item) return null;
  const material = MATERIAL_FOR_TIER[entry.tier] || MATERIAL_FOR_TIER[1];
  const scale = entry.kind === "armor" ? 0.7 : 1;
  return {
    id: `craft_${entry.id}`,
    kind: "craft",
    name: entry.name,
    result: entry.id,
    amount: 1,
    cost: Math.max(10, Math.round((entry.price || 60) * 0.25)),
    tier: entry.tier,
    requires: [{ item: material.item, amount: Math.max(2, Math.round(material.amount * scale)) }],
  };
}

/** Ajoute les recettes d'équipement à celles de fonte. */
export function allRecipes(itemCatalogue) {
  const out = [...RECIPES];
  if (itemCatalogue) {
    for (const entry of itemCatalogue.values()) {
      if (entry.kind !== "weapon" && entry.kind !== "armor") continue;
      const recipe = recipeFor(entry);
      if (recipe) out.push(recipe);
    }
  }
  return out;
}

/** Recettes d'un palier. */
export function recipesForTier(tier) {
  return RECIPES.filter((recipe) => recipe.tier === tier);
}

/**
 * Vérifie qu'un joueur peut fabriquer une recette.
 * `counts` : `{ "Raw Iron": 12, ... }` fourni par l'appelant.
 */
export function canCraft(recipe, counts, money) {
  if (!recipe) return { ok: false, reason: "unknown", missing: [] };
  if ((Number(money) || 0) < (Number(recipe.cost) || 0)) {
    return { ok: false, reason: "money", missing: [] };
  }
  const missing = [];
  for (const requirement of recipe.requires || []) {
    const have = Math.max(0, Number(counts && counts[requirement.item]) || 0);
    if (have < requirement.amount) {
      missing.push({ item: requirement.item, need: requirement.amount, have });
    }
  }
  if (missing.length) return { ok: false, reason: "materials", missing };
  return { ok: true, missing: [] };
}

/** Prix de vente d'un objet : moitié de son prix d'achat, arrondi. */
export function sellPrice(entry) {
  if (!entry) return 0;
  return Math.max(1, Math.round((Number(entry.price) || 10) * 0.45));
}
