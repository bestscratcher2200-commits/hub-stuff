/*
 * Récolte : minerais et arbres (roadmap 8.4, 8.5).
 *
 * Le joueur casse un bloc qui est une ressource connue ; Eldoria le remplace par
 * le bloc décoratif de la ressource épuisée et le remet en place après
 * `respawnSeconds`. Le rendement dépend de l'outil tenu : un outil de palier
 * inférieur ne donne rien sur une ressource trop dure, ce qui rend les paliers de
 * pioche utiles.
 *
 * Rien n'est écrit hors des blocs récoltés : le monde du propriétaire reste intact
 * ailleurs, et un redémarrage ne laisse pas de trous (la restauration est un
 * `setBlock` planifié).
 */

import { MATERIALS } from "../data/items.js";
import { BLOCKS, DEPLETED } from "../data/blocks.js";
import { PALETTE } from "../config.js";
import { bold, t } from "../utils/text.js";
import { hasApi, reportError } from "../utils/safe.js";
import { setTimeout as schedule } from "../utils/scheduler.js";
import { notify } from "./hud.js";
import { recordHarvest } from "./economyService.js";
import { miningMultiplier } from "./combatService.js";
import { handleLootGain } from "./contractService.js";
import { markDirty } from "./session.js";

/** Bloc laissé à la place d'une ressource épuisée. */
export const DEPLETED_BLOCK = DEPLETED;
/** Ticks de réapparition, par identifiant de ressource. */
export const RESPAWN_TICKS = {
  wood: 10 * 20,
  stone: 12 * 20,
  coal: 14 * 20,
  raw_iron: 18 * 20,
  raw_gold: 24 * 20,
  diamond: 30 * 20,
  moonstone: 40 * 20,
};

const BY_BLOCK = new Map(MATERIALS.map((entry) => [entry.block, entry]));
const BY_ITEM = new Map(MATERIALS.map((entry) => [entry.item, entry]));
const pending = new Map();

/** Outil tenu par le joueur : `{ kind, tier }` ou `null`. */
function heldTool(playerId) {
  if (!hasApi("getHeldItem")) return null;
  try {
    const held = api.getHeldItem(playerId);
    if (!held || !held.name) return null;
    const name = String(held.name);
    const kind = /pickaxe/i.test(name) ? "pickaxe" : /axe/i.test(name) ? "axe" : null;
    if (!kind) return null;
    const tier = /moonstone/i.test(name) ? 5 : /diamond/i.test(name) ? 4 : /gold/i.test(name) ? 3 : /iron/i.test(name) ? 2 : 1;
    return { kind, tier };
  } catch (_) {
    return null;
  }
}

/** Peut-on récolter cette ressource avec cet outil ? */
export function canHarvest(material, tool) {
  if (!material || !tool) return { ok: false, reason: "tool" };
  if (material.tool !== tool.kind) return { ok: false, reason: "kind" };
  if (tool.tier < material.tier) return { ok: false, reason: "tier" };
  return { ok: true };
}

/** Quantité obtenue : trois unités, plus une par palier d'outil au-dessus. */
export function yieldFor(material, tool) {
  const surplus = Math.max(0, tool.tier - material.tier);
  return 3 + surplus;
}

/**
 * Hook : le joueur a cassé un bloc.
 * `returns` `"preventDrop"` si Eldoria a pris la main, `"preventChange"` si la
 * récolte est refusée, `undefined` pour laisser le moteur agir.
 */
export function onBlockBroken(playerId, session, x, y, z, fromBlock) {
  if (!session) return undefined;
  const material = BY_BLOCK.get(fromBlock);
  if (!material) return undefined;
  if (hasApi("getPlayerGamemode")) {
    try {
      if (api.getPlayerGamemode(playerId) === "creative") return undefined;
    } catch (_) {}
  }
  const tool = heldTool(playerId);
  const check = canHarvest(material, tool);
  if (!check.ok) {
    notify(session, [
      t("You need a ", PALETTE.warn),
      bold(`${material.tool} of tier ${material.tier}+`, PALETTE.text),
      t(` for ${material.name}.`, PALETTE.soft),
    ]);
    return "preventChange";
  }

  const amount = Math.max(1, Math.round(yieldFor(material, tool) * miningMultiplier(session)));
  if (hasApi("giveItem")) {
    try {
      api.giveItem(playerId, material.item, amount);
    } catch (error) {
      reportError("gather:giveItem", error);
    }
  }
  recordHarvest(session, material.id, amount);
  handleLootGain(playerId, session, material.item, amount);
  markDirty(session);
  notify(session, [bold(`+${amount} ${material.name}`, PALETTE.success)]);

  // Le bloc devient « épuisé », puis revient : la carte ne se vide pas.
  if (hasApi("setBlock")) {
    try {
      api.setBlock(x, y, z, DEPLETED_BLOCK);
    } catch (error) {
      reportError("gather:deplete", error);
    }
  }
  const key = `${Math.floor(x)}|${Math.floor(y)}|${Math.floor(z)}`;
  if (!pending.has(key)) {
    pending.set(key, true);
    schedule(() => {
      pending.delete(key);
      if (!hasApi("setBlock") || !hasApi("getBlock")) return;
      try {
        if (api.getBlock(x, y, z) === DEPLETED_BLOCK) api.setBlock(x, y, z, material.block);
      } catch (_) {}
    }, RESPAWN_TICKS[material.id] || 200);
  }
  return "preventDrop";
}

/** Une ressource est-elle connue du jeu ? */
export function isResourceBlock(block) {
  return BY_BLOCK.has(block);
}

/** Ressource dont l'objet porte ce nom, pour les recettes. */
export function materialForItem(itemName) {
  return BY_ITEM.get(itemName) || null;
}

/** Carte des blocs de ressource, pour les diagnostics. */
export function resourceBlocks() {
  return [...BY_BLOCK.keys()];
}
