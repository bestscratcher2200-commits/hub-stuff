/*
 * Parcelles de culture par joueur (roadmap 9.7).
 *
 * Chaque joueur a cinq parcelles, toutes au même endroit du village. Le type de
 * plante dépend de l'index, la durée de pousse est fixe, et la récolte donne de
 * l'argent, de l'XP et parfois un objet. Rien n'est tiré au hasard : deux joueurs
 * voient la même parcelle, et un test peut vérifier un compte à rebours exact.
 */

import { FARM_PLOTS, CROP_TYPES, cropForPlot, plotRemainingMs, plotState } from "../core/farming.js";
import { PALETTE } from "../config.js";
import { bold, t } from "../utils/text.js";
import { hasApi, getNow, reportError } from "../utils/safe.js";
import { markDirty } from "./session.js";
import { notify } from "./hud.js";
import { addMoney, addXp } from "./progressionService.js";
import { getItem } from "../data/items.js";
import { checkAchievements } from "./achievements.js";
import { formatDuration } from "../utils/format.js";

/** Garantit un tableau de parcelles de la bonne taille. */
function ensurePlots(character) {
  if (!Array.isArray(character.farm)) character.farm = [];
  while (character.farm.length < FARM_PLOTS) character.farm.push({ plantedAt: null });
  if (character.farm.length > FARM_PLOTS) character.farm.length = FARM_PLOTS;
  return character.farm;
}

/** État des parcelles, pour `/eld farm status`. */
export function farmStatus(session, now = getNow()) {
  const plots = ensurePlots(session.character);
  return plots.map((plot, index) => {
    const crop = cropForPlot(index);
    const state = plotState(plot.plantedAt, crop, now);
    return {
      index,
      crop,
      state,
      remainingMs: plotRemainingMs(plot.plantedAt, crop, now),
      remainingLabel: formatDuration(plotRemainingMs(plot.plantedAt, crop, now)),
    };
  });
}

/** Plante toutes les parcelles vides. Renvoie le nombre de graines semées. */
export function plantAll(playerId, session, now = getNow()) {
  const plots = ensurePlots(session.character);
  let planted = 0;
  plots.forEach((plot) => {
    const crop = cropForPlot(plots.indexOf(plot));
    if (plotState(plot.plantedAt, crop, now) !== "empty") return;
    plot.plantedAt = now;
    planted += 1;
  });
  if (planted) {
    markDirty(session);
    notify(session, [t(`Planted ${planted} bed${planted > 1 ? "s" : ""}. `, PALETTE.soft), t("Come back when the soil is gold.", PALETTE.text)]);
  }
  return planted;
}

/** Récolte tout ce qui est mûr. Renvoie le total gagné. */
export function harvestAll(playerId, session, now = getNow()) {
  const plots = ensurePlots(session.character);
  let harvested = 0;
  let money = 0;
  let xp = 0;
  plots.forEach((plot) => {
    const crop = cropForPlot(plots.indexOf(plot));
    if (plotState(plot.plantedAt, crop, now) !== "ready") return;
    plot.plantedAt = null;
    harvested += 1;
    money += crop.money;
    xp += crop.xp;
    // Une culture donne aussi son produit : la ferme alimente l'artisanat.
    if (hasApi("giveItem")) {
      try {
        api.giveItem(playerId, crop.item, crop.amount || 1);
      } catch (error) {
        reportError("farm:giveItem", error);
      }
    }
  });
  if (!harvested) {
    notify(session, [t("Nothing is ripe yet. ", PALETTE.soft), t("Use /eld farm status.", PALETTE.text)]);
    return { harvested: 0, money: 0, xp: 0 };
  }
  addMoney(session, money);
  addXp(playerId, session, xp, { reason: "harvest" });
  session.character.farmedAny = true;
  session.farmed = (session.farmed || 0) + 1;
  markDirty(session);
  checkAchievements(playerId, session);
  notify(session, [bold(`Harvested ${harvested}`, PALETTE.success), t(`  +${money} coins, +${xp} xp.`, PALETTE.text)]);
  return { harvested, money, xp };
}

/** Boit / mange un consommable de l'inventaire (roadmap 8.3). */
export function useConsumable(playerId, session, itemId) {
  const entry = getItem(itemId);
  if (!entry || entry.kind !== "consumable") return { ok: false, message: "Not a consumable." };
  if (!hasApi("getInventoryItemAmount") || !hasApi("removeItemName")) {
    return { ok: false, message: "Inventory unavailable." };
  }
  let have = 0;
  try {
    have = api.getInventoryItemAmount(playerId, entry.item);
  } catch (error) {
    reportError("consumable:amount", error);
    have = 0;
  }
  if (!(Number(have) > 0)) return { ok: false, message: "You have none of that." };
  try {
    api.removeItemName(playerId, entry.item, 1);
  } catch (error) {
    reportError("consumable:remove", error);
    return { ok: false, message: "Could not use it." };
  }
  const now = getNow();
  if (entry.effect === "heal") {
    session.vitals.health = Math.min(session.vitals.maxHealth, session.vitals.health + entry.amount);
  } else if (entry.effect === "stamina") {
    session.vitals.stamina = Math.min(session.vitals.maxStamina, session.vitals.stamina + entry.amount);
  } else if (entry.effect === "attack") {
    session.buffs.attackBonus = entry.amount / 100;
    session.buffs.attackUntil = now + (entry.seconds || 60) * 1000;
  } else if (entry.effect === "haste") {
    session.buffs.hasteBonus = entry.amount / 100;
    session.buffs.hasteUntil = now + (entry.seconds || 45) * 1000;
  } else if (entry.effect === "mining") {
    session.buffs.miningBonus = entry.amount / 100;
    session.buffs.miningUntil = now + (entry.seconds || 120) * 1000;
  } else if (entry.effect === "regen") {
    session.buffs.regenPerSecond = entry.amount;
    session.buffs.regenUntil = now + (entry.seconds || 20) * 1000;
  }
  if (hasApi("setHealth")) {
    try {
      api.setHealth(playerId, Math.max(1, Math.round(session.vitals.health)));
    } catch (_) {}
  }
  notify(session, [bold(entry.name, PALETTE.success), t(` used (${entry.effect}).`, PALETTE.soft)]);
  return { ok: true, entry };
}

export { CROP_TYPES };
