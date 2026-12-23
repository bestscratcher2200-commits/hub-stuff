/*
 * Pont entre la base d'objets et l'inventaire Bloxd (roadmap 7.2, 7.6, 7.7).
 *
 * Le jeu natif ne connaît que des noms d'objets ; Eldoria y ajoute un nom affiché,
 * une description et une rareté grâce à `setItemStat`. Tout objet est donné par
 * `giveItemStack`, qui est la seule fonction autorisée à appeler `giveItem` : c'est
 * ce qui garantit qu'un objet donné est toujours un objet décrit.
 */

import { RARITY_BY_ID, getItem, itemByName, ITEMS } from "../data/items.js";
import { addItem } from "../core/inventory.js";
import { hasApi, reportError } from "../utils/safe.js";
import { markDirty } from "./session.js";

const registeredFor = new Set();

function describe(entry, rarity) {
  const lines = [];
  const tier = Math.max(1, Number(entry.tier) || 1);
  const rarityInfo = RARITY_BY_ID[rarity] || RARITY_BY_ID.common;
  lines.push(`${rarityInfo.label} - Tier ${tier}`);
  if (entry.kind === "weapon") {
    lines.push(`Damage ${Math.round(entry.baseDamage * rarityInfo.statMultiplier)}`);
    lines.push(`Speed ${entry.speed.toFixed(2)} - Stamina ${entry.staminaCost}`);
    lines.push(`Class: ${String(entry.class).replace(/^./, (c) => c.toUpperCase())}`);
  } else if (entry.kind === "armor") {
    lines.push(`Defence +${Math.round(entry.defence * rarityInfo.statMultiplier)}`);
    lines.push(`Health +${entry.health}`);
    lines.push(`Slot: ${entry.slot}`);
  } else if (entry.kind === "consumable") {
    lines.push(entry.effect === "heal" ? `Restores ${entry.amount} health` : `Grants ${entry.amount} ${entry.effect}`);
  } else if (entry.kind === "tool") {
    lines.push(`Harvests tier ${entry.tier} nodes`);
  } else {
    lines.push("Crafting material");
  }
  return lines;
}

/** Enregistre les noms et descriptions de tous les objets pour un joueur. */
export function registerItemStats(playerId) {
  if (!hasApi("setItemStat")) return;
  const key = String(playerId);
  if (registeredFor.has(key)) return;
  registeredFor.add(key);
  for (const item of ITEMS.values()) {
    const rarity = RARITY_BY_ID.common;
    try {
      api.setItemStat(playerId, item.item, "displayName", `${item.name}`);
      api.setItemStat(playerId, item.item, "description", describe(item, rarity.id));
    } catch (error) {
      reportError("setItemStat:" + item.item, error);
    }
  }
}

export function forgetItemStats(playerId) {
  registeredFor.delete(String(playerId));
}

/**
 * Donne un objet au joueur : inventaire natif **et** modèle de sauvegarde.
 * `returns` `{ ok, added, overflow }` — jamais une exception.
 */
export function giveItemStack(session, playerId, itemId, amount = 1, rarity = "common") {
  const entry = getItem(itemId);
  if (!entry) return { ok: false, reason: "unknown", added: 0 };
  const count = Math.max(1, Math.floor(Number(amount) || 1));
  const rarityInfo = RARITY_BY_ID[rarity] || RARITY_BY_ID.common;
  const attributes = {
    customDisplayName: `${entry.name}${rarity !== "common" ? " (" + rarityInfo.label + ")" : ""}`,
    customDescription: describe(entry, rarity),
    customAttributes: {
      Tier: String(entry.tier || 1),
      Rarity: rarityInfo.label,
      Value: String(Math.round((entry.price || 10) * rarityInfo.statMultiplier)),
    },
  };

  let nativeAdded = 0;
  if (hasApi("giveItem")) {
    try {
      nativeAdded = api.giveItem(playerId, entry.item, count, attributes);
    } catch (error) {
      reportError("giveItem:" + entry.item, error);
      nativeAdded = 0;
    }
  }

  if (nativeAdded === 0 || nativeAdded === undefined) {
    // Inventaire natif plein : l'objet n'est pas perdu, il reste dans le modèle.
    const { added, overflow } = addItem(session.character.inventory, {
      id: entry.id,
      amount: count,
      rarity,
      tier: entry.tier || 1,
    });
    markDirty(session);
    return { ok: added > 0, added, overflow, overflowReason: "inventory", entry };
  }

  const { overflow } = addItem(session.character.inventory, {
    id: entry.id,
    amount: Math.min(count, nativeAdded),
    rarity,
    tier: entry.tier || 1,
  });
  markDirty(session);
  return { ok: true, added: Math.min(count, nativeAdded), overflow, entry };
}
