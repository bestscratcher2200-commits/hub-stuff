/*
 * Inventaire et équipement - module pur (roadmap Phase 7).
 *
 * Le moteur Bloxd gère déjà les piles dans l'inventaire natif. Eldoria garde donc
 * une **vue modèle** de cet inventaire (identifiant d'objet, quantité, rareté) qui
 * sert au commerce, à la fabrication et à l'équipement ; `src/game/itemService.js`
 * fait le pont avec `api.giveItem` / `api.removeItemName`.
 *
 * La règle importante : `addItem` ne perd jamais une unité. Si l'inventaire est
 * plein, il renvoie `overflow` et l'appelant décide (dépôt au sol, remboursement).
 */

export const INVENTORY_SIZE = 46;
export const MAX_STACK = 999;

/** Prix d'un objet dérivé d'une rareté. Le multiplicateur vient de `items.js`. */
export function stackOf(id, amount = 1, rarity = "common", tier = 1) {
  return {
    id: String(id),
    amount: Math.max(1, Math.floor(Number(amount) || 1)),
    rarity: String(rarity || "common"),
    tier: Math.max(1, Math.min(9, Math.floor(Number(tier) || 1))),
  };
}

function sameStack(stack, id, rarity) {
  return stack && stack.id === id && stack.rarity === rarity;
}

/**
 * Ajoute une pile. Mute `inventory`, renvoie `{ added, overflow }`.
 * `capacity` est le nombre de piles distinctes autorisées.
 */
export function addItem(inventory, stack, capacity = INVENTORY_SIZE) {
  if (!stack || !stack.id) return { added: 0, overflow: 0 };
  let remaining = Math.max(0, Math.floor(Number(stack.amount) || 0));
  if (!remaining) return { added: 0, overflow: 0 };
  const added = { count: 0 };

  for (const existing of inventory) {
    if (remaining <= 0) break;
    if (!sameStack(existing, stack.id, stack.rarity)) continue;
    const room = MAX_STACK - existing.amount;
    if (room <= 0) continue;
    const take = Math.min(room, remaining);
    existing.amount += take;
    remaining -= take;
    added.count += take;
  }

  while (remaining > 0 && inventory.length < capacity) {
    const take = Math.min(MAX_STACK, remaining);
    inventory.push(stackOf(stack.id, take, stack.rarity, stack.tier));
    remaining -= take;
    added.count += take;
  }

  return { added: added.count, overflow: remaining };
}

/** Quantité totale d'un objet, toutes raretés confondues. */
export function countItem(inventory, id) {
  return inventory
    .filter((stack) => stack && stack.id === id)
    .reduce((sum, stack) => sum + stack.amount, 0);
}

/** Retire une quantité. Renvoie le nombre réellement retiré, jamais plus que demandé. */
export function removeItem(inventory, id, amount = 1) {
  let remaining = Math.max(0, Math.floor(Number(amount) || 0));
  let removed = 0;
  for (let index = inventory.length - 1; index >= 0 && remaining > 0; index -= 1) {
    const stack = inventory[index];
    if (!stack || stack.id !== id) continue;
    const take = Math.min(stack.amount, remaining);
    stack.amount -= take;
    remaining -= take;
    removed += take;
    if (stack.amount <= 0) inventory.splice(index, 1);
  }
  return removed;
}

export function hasItem(inventory, id, amount = 1) {
  return countItem(inventory, id) >= Math.max(1, Number(amount) || 1);
}

/** Emplacements encore libres (piles distinctes). */
export function freeSlots(inventory, capacity = INVENTORY_SIZE) {
  return Math.max(0, capacity - inventory.length);
}

/**
 * Équipe un objet. L'objet quitte l'inventaire ; l'ancien équipement y retourne.
 * L'appelant vérifie la cohérence (emplacement, classe) avec `canEquip`.
 */
export function equipItem(character, stack, slot) {
  if (!stack || !slot) return { ok: false, reason: "invalid" };
  if (!character.equipment) character.equipment = {};
  const removed = removeItem(character.inventory, stack.id, 1);
  if (!removed) return { ok: false, reason: "missing" };
  const previous = character.equipment[slot] || null;
  character.equipment[slot] = stackOf(stack.id, 1, stack.rarity, stack.tier);
  if (previous) {
    const { overflow } = addItem(character.inventory, previous);
    if (overflow) return { ok: true, overflow: previous };
  }
  return { ok: true };
}

/** Retire une pièce d'équipement et la remet dans l'inventaire. */
export function unequipItem(character, slot) {
  const current = character.equipment && character.equipment[slot];
  if (!current) return { ok: false, reason: "empty" };
  const { overflow } = addItem(character.inventory, current);
  if (overflow) return { ok: false, reason: "full" };
  character.equipment[slot] = null;
  return { ok: true };
}

/** Bonus cumulés de l'équipement : défense, vie, dégâts, vitesse. */
export function equipmentBonuses(character, catalogue) {
  const totals = { defence: 0, health: 0, damage: 0, speed: 0 };
  const equipment = (character && character.equipment) || {};
  for (const stack of Object.values(equipment)) {
    if (!stack) continue;
    const entry = catalogue && catalogue.get ? catalogue.get(stack.id) : null;
    if (!entry) continue;
    if (entry.kind === "armor") {
      totals.defence += Math.round((entry.defence || 0) * (stack.tier || 1) * 0.5);
      totals.health += Math.round((entry.health || 0) * (stack.tier || 1) * 0.5);
    } else if (entry.kind === "weapon") {
      totals.damage += entry.baseDamage || 0;
      totals.speed += Math.max(0, (entry.speed || 1) - 1);
    } else if (entry.kind === "tool") {
      totals.speed += 0;
    }
  }
  return totals;
}

