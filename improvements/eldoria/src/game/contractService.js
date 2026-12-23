/*
 * Contrats de chasse et de récolte (roadmap 9.4).
 *
 * Un joueur a **un** contrat à la fois. Il lui est proposé à la première
 * interaction, peut être accepté, remplacé contre de l'argent, ou rendu une fois
 * terminé. La progression est stockée dans la session (`contractDone`) et remise à
 * zéro au changement de contrat : un compteur de contrat ne peut pas fuir d'un
 * contrat à l'autre.
 */

import { contractFor, contractProgress } from "../data/quests.js";
import { PALETTE } from "../config.js";
import { bold, t } from "../utils/text.js";
import { hasApi, reportError } from "../utils/safe.js";
import { markDirty } from "./session.js";
import { notify } from "./hud.js";
import { addMoney, addXp } from "./progressionService.js";
import { giveItemStack } from "./itemService.js";
import { checkAchievements } from "./achievements.js";

/** Contrat proposé au joueur, sans l'accepter. */
export function offerContract(session) {
  const index = session.character.questsDone + session.character.contractSkipped;
  return contractFor(index, session.character.level);
}

/** Accepte la proposition courante. */
export function acceptContract(playerId, session) {
  const offer = offerContract(session);
  session.character.contract = {
    id: offer.id,
    kind: offer.kind,
    target: offer.target,
    targetLabel: offer.targetLabel,
    item: offer.item || null,
    need: offer.need,
    done: 0,
    rewardMoney: offer.rewardMoney,
    rewardXp: offer.rewardXp,
    title: offer.title,
  };
  session.contractDone = 0;
  markDirty(session);
  notify(session, [t("Contract accepted: ", PALETTE.soft), bold(offer.title, PALETTE.brandStrong)]);
  return offer;
}

/** Remplace un contrat non terminé contre une petite somme. */
export function rerollContract(playerId, session, cost = 40) {
  if (session.character.money < cost) {
    return { ok: false, message: `Replacing a contract costs ${cost} coins.` };
  }
  session.character.money -= cost;
  session.character.contractSkipped += 1;
  session.character.contract = null;
  session.contractDone = 0;
  markDirty(session);
  const offer = offerContract(session);
  notify(session, [t(`-${cost} coins. `, PALETTE.warn), t("New offer: ", PALETTE.soft), bold(offer.title, PALETTE.brandStrong)]);
  return { ok: true, offer };
}

/** Progression d'un contrat, lue dans la session. */
export function contractState(session) {
  const contract = session.character.contract;
  return contractProgress(contract, session.contractDone);
}

/** Un mob d'une famille est mort : compte pour le contrat de chasse. */
export function handleContractKill(playerId, session, family, amount = 1) {
  const contract = session.character.contract;
  if (!contract || contract.kind !== "hunt") return false;
  if (contract.target !== family) return false;
  session.contractDone = Math.min(contract.need, session.contractDone + amount);
  markDirty(session);
  const state = contractProgress(contract, session.contractDone);
  if (state.complete) {
    notify(session, [bold("Contract ready: ", PALETTE.success), t(`${contract.title} - report to the Quartermaster.`, PALETTE.text)]);
  } else {
    notify(session, [t(`${contract.title}: ${state.done}/${state.need}`, PALETTE.soft)]);
  }
  return true;
}

/** Une ressource est récoltée : compte pour les contrats de récolte. */
export function handleLootGain(playerId, session, itemName, amount = 1) {
  const contract = session.character.contract;
  if (!contract) return false;
  if (contract.kind !== "gather" && contract.kind !== "deliver") return false;
  if (contract.item !== itemName) return false;
  session.contractDone = Math.min(contract.need, session.contractDone + amount);
  markDirty(session);
  return true;
}

/**
 * Rend un contrat terminé. `deliver` retire les objets de l'inventaire du modèle
 * et vérifie la quantité disponible avant de payer.
 */
export function handInContract(playerId, session) {
  const contract = session.character.contract;
  if (!contract) return { ok: false, message: "No contract. Ask the Quartermaster for one." };
  const state = contractProgress(contract, session.contractDone);
  if (!state.complete) {
    return { ok: false, message: `${contract.title}: ${state.done}/${state.need}.` };
  }
  if (contract.kind === "deliver") {
    if (!hasApi("getInventoryItemAmount")) {
      return { ok: false, message: "Cannot read your inventory right now." };
    }
    let have = 0;
    try {
      have = api.getInventoryItemAmount(playerId, contract.item);
    } catch (error) {
      reportError("getInventoryItemAmount", error);
      have = 0;
    }
    if (!Number.isFinite(have) || have < contract.need) {
      return { ok: false, message: `Bring ${contract.need}x ${contract.item} first.` };
    }
    try {
      api.removeItemName(playerId, contract.item, contract.need);
    } catch (error) {
      reportError("removeItemName", error);
      return { ok: false, message: "Could not take the goods." };
    }
  }

  const money = contract.rewardMoney || 0;
  const xp = contract.rewardXp || 0;
  session.character.contract = null;
  session.character.questsDone += 1;
  session.contractDone = 0;
  addMoney(session, money);
  addXp(playerId, session, xp, { reason: "contract" });
  markDirty(session);
  notify(session, [bold("Contract complete. ", PALETTE.success), t(`+${money} coins, +${xp} xp.`, PALETTE.text)]);
  // Une récompense matérielle garde le métier intéressant aux hauts niveaux.
  if (session.character.level >= 20) giveItemStack(session, playerId, "iron_pickaxe", 1);
  checkAchievements(playerId, session);
  return { ok: true, money, xp };
}

/** Ligne de chat décrivant l'offre courante. */
export function offerLines(session) {
  const offer = offerContract(session);
  return [
    bold(offer.title, PALETTE.brandStrong),
    t(`  ${offer.summary}`, PALETTE.text),
    t(`  Reward: ${offer.rewardMoney} coins, ${offer.rewardXp} xp.`, PALETTE.soft),
  ];
}
