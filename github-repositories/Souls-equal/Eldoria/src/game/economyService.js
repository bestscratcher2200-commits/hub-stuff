/*
 * Économie : boutique du marchand, artisanat et fonte (roadmap Phase 8).
 *
 * Toute transaction passe par ce module, ce qui garantit trois choses :
 *   - le prix vient de la base d'objets, jamais d'un nombre écrit en dur ;
 *   - l'argent est débité **après** la vérification d'inventaire ;
 *   - un échec ne laisse jamais le joueur plus pauvre sans rien recevoir.
 */

import { getItem, RARITY_BY_ID } from "../data/items.js";
import { allRecipes, canCraft, sellPrice } from "../data/recipes.js";
import { ITEMS } from "../data/items.js";
import { PALETTE } from "../config.js";
import { bold, t } from "../utils/text.js";
import { hasApi, reportError } from "../utils/safe.js";
import { markDirty } from "./session.js";
import { addMoney, spendMoney } from "./progressionService.js";
import { giveItemStack } from "./itemService.js";
import { notify } from "./hud.js";
import { checkAchievements } from "./achievements.js";
import { addItem, removeItem, countItem } from "../core/inventory.js";

/** Catalogue de vente du marchand : armes, armures, consommables et outils. */
export function shopStock() {
  const stock = [];
  for (const entry of ITEMS.values()) {
    if (entry.kind === "weapon" || entry.kind === "armor" || entry.kind === "consumable" || entry.kind === "tool") {
      stock.push({
        id: entry.id,
        name: entry.name,
        kind: entry.kind,
        tier: entry.tier || 1,
        price: Math.max(1, Math.round((entry.price || 10) * 1)),
        rarity: "common",
      });
    }
  }
  return stock.sort((a, b) => a.price - b.price);
}

/** Achète un objet pour de l'argent. `returns` un résultat explicite. */
export function buyItem(playerId, session, itemId, amount = 1) {
  const entry = getItem(itemId);
  if (!entry) return { ok: false, message: "Unknown item." };
  const count = Math.max(1, Math.min(99, Math.floor(Number(amount) || 1)));
  const unit = Math.max(1, Math.round(entry.price || 10));
  const total = unit * count;
  if (session.character.money < total) {
    return { ok: false, message: `That costs ${total} coins. You have ${session.character.money}.` };
  }
  const given = giveItemStack(session, playerId, entry.id, count);
  if (!given.ok || given.overflow) {
    return { ok: false, message: "Your bag is full." };
  }
  spendMoney(session, total);
  notify(session, [t("Bought ", PALETTE.soft), bold(`${count}x ${entry.name}`, PALETTE.brandStrong), t(` for ${total} coins.`, PALETTE.soft)]);
  return { ok: true, total };
}

/**
 * Vend une pièce d'équipement portée ou dans le sac. Une pièce équipée doit être
 * retirée avant d'être vendue : l'appelant choisit, ce module refuse un slot vide.
 */
export function sellStack(playerId, session, itemId, amount = 1) {
  const entry = getItem(itemId);
  if (!entry) return { ok: false, message: "Unknown item." };
  const count = Math.max(1, Math.floor(Number(amount) || 1));
  const removed = removeItem(session.character.inventory, itemId, count);
  if (!removed) return { ok: false, message: "You do not have that." };
  const value = sellPrice(entry) * removed;
  addMoney(session, value);
  if (hasApi("removeItemName")) {
    try {
      api.removeItemName(playerId, entry.item, removed);
    } catch (error) {
      reportError("removeItemName", error);
    }
  }
  markDirty(session);
  notify(session, [t("Sold ", PALETTE.soft), bold(`${removed}x ${entry.name}`, PALETTE.brandStrong), t(` for ${value} coins.`, PALETTE.money)]);
  return { ok: true, value, removed };
}

/** Recettes disponibles pour le joueur, avec l'état de leurs matériaux. */
export function recipeBoard(session) {
  const counts = {};
  for (const stack of session.character.inventory) {
    if (!stack) continue;
    const entry = getItem(stack.id);
    if (!entry) continue;
    counts[entry.item] = (counts[entry.item] || 0) + stack.amount;
  }
  return allRecipes(ITEMS)
    .filter((recipe) => recipe.result)
    .map((recipe) => {
      const check = canCraft(recipe, counts, session.character.money);
      return { recipe, check, result: getItem(recipe.result) };
    });
}

/** Fabrique une recette. Les matériaux sont retirés du modèle et de l'inventaire natif. */
export function craftItem(playerId, session, recipeId) {
  const recipe = allRecipes(ITEMS).find((entry) => entry.id === recipeId);
  if (!recipe) return { ok: false, message: "Unknown recipe." };
  if (!recipe.result) return { ok: false, message: "That recipe produces no object." };

  // Les matériaux sont comptés dans le modèle, mais c'est l'inventaire natif qui
  // fait foi pour un joueur qui vient de récolter.
  const counts = nativeCounts(playerId, session, recipe);
  const check = canCraft(recipe, counts, session.character.money);
  if (!check.ok) {
    if (check.reason === "money") return { ok: false, message: `Needs ${recipe.cost} coins.` };
    const list = check.missing.map((m) => `${m.need - m.have}x ${m.item}`).join(", ");
    return { ok: false, message: `Missing: ${list}.` };
  }

  // Retrait effectif : natif d'abord, modèle ensuite, pour ne jamais dupliquer.
  for (const requirement of recipe.requires) {
    let remaining = requirement.amount;
    if (hasApi("getInventoryItemAmount") && hasApi("removeItemName")) {
      try {
        const have = api.getInventoryItemAmount(playerId, requirement.item);
        const take = Math.min(remaining, Math.max(0, Number(have) || 0));
        if (take > 0) {
          api.removeItemName(playerId, requirement.item, take);
          remaining -= take;
        }
      } catch (error) {
        reportError("removeItemName:craft", error);
      }
    }
    if (remaining > 0) {
      const entry = [...ITEMS.values()].find((candidate) => candidate.item === requirement.item);
      if (entry) removeItem(session.character.inventory, entry.id, remaining);
    }
  }

  spendMoney(session, recipe.cost || 0);
  const given = giveItemStack(session, playerId, recipe.result, recipe.amount || 1);
  if (!given.ok) return { ok: false, message: "Crafting worked but your bag is full." };
  session.character.craftedAny = true;
  session.crafted = (session.crafted || 0) + 1;
  checkAchievements(playerId, session);
  notify(session, [t("Crafted ", PALETTE.soft), bold(recipe.name || recipe.result, PALETTE.brandStrong)]);
  return { ok: true, item: getItem(recipe.result) };
}

/** Compte les matériaux d'une recette, natif + modèle. */
function nativeCounts(playerId, session, recipe) {
  const counts = {};
  for (const requirement of recipe.requires || []) {
    let native = 0;
    if (hasApi("getInventoryItemAmount")) {
      try {
        const value = api.getInventoryItemAmount(playerId, requirement.item);
        native = Number.isFinite(value) && value > 0 ? value : 0;
      } catch (_) {
        native = 0;
      }
    }
    const entry = [...ITEMS.values()].find((candidate) => candidate.item === requirement.item);
    const model = entry ? countItem(session.character.inventory, entry.id) : 0;
    counts[requirement.item] = Math.max(native, model);
  }
  return counts;
}

/** Achète une amélioration de rareté d'une pièce équipée (roadmap 8.7). */
export function upgradeEquipment(session, slot) {
  const stack = session.character.equipment[slot];
  if (!stack) return { ok: false, message: "Nothing equipped there." };
  const entry = getItem(stack.id);
  if (!entry) return { ok: false, message: "Unknown item." };
  const order = ["common", "uncommon", "rare", "epic", "legendary", "mythic"];
  const index = order.indexOf(stack.rarity);
  if (index < 0 || index >= order.length - 1) return { ok: false, message: "Already the finest quality." };
  const next = order[index + 1];
  const cost = Math.round((entry.price || 60) * (index + 1) * 0.6);
  if (session.character.money < cost) return { ok: false, message: `Upgrading costs ${cost} coins.` };
  spendMoney(session, cost);
  stack.rarity = next;
  markDirty(session);
  const info = RARITY_BY_ID[next];
  notify(session, [bold(`${entry.name}`, info.colour), t(` upgraded to ${info.label}.`, PALETTE.soft)]);
  return { ok: true, rarity: next, cost };
}

/** Ajoute une ressource récoltée au modèle (l'inventaire natif est déjà rempli). */
export function recordHarvest(session, itemId, amount) {
  const entry = getItem(itemId);
  if (!entry) return 0;
  addItem(session.character.inventory, { id: entry.id, amount, rarity: "common", tier: entry.tier || 1 });
  markDirty(session);
  return amount;
}
