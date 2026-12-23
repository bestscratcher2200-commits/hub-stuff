/*
 * PNJ du village (roadmap 8.2, 9.3).
 *
 * Les PNJ sont des entités `Person` créées par `attemptCreateMeshEntity` et
 * marquées `interactable`. Un clic, un clic alternatif ou le bouton mobile ouvre
 * le **même** point d'entrée `interactWithNpc`, qui route selon `npc.role`.
 *
 * Les positions sont relatives au village (`NPC_DEFINITIONS.offset`) : déplacer le
 * village déplace les PNJ, sans table à retoucher. La position réelle est
 * enregistrée en session pour qu'un PNJ respawné retrouve sa place.
 */

import { NPC_BY_ID, NPC_DEFINITIONS } from "../data/npcs.js";
import { BASE, PALETTE } from "../config.js";
import { bold, sanitizeNameTag, t } from "../utils/text.js";
import { hasApi, getNow, positionOf, reportError } from "../utils/safe.js";
import { TIMING } from "../config.js";
import { notify } from "./hud.js";
import { offerContract, acceptContract, handInContract, offerLines, contractState } from "./contractService.js";
import { shopStock, recipeBoard, craftItem } from "./economyService.js";
import { currentRegion } from "./worldService.js";

/** `meshId -> { id, role, name, position }` */
const meshes = new Map();
/** Positions absolues des PNJ, si le propriétaire les a déplacés (`/eld npc move`). */
const overrides = new Map();

const TEXTURES = {
  head: "trader_black",
  torso: "trader",
  arm_left: "trader",
  arm_right: "trader",
  leg_left: "trader",
  leg_right: "trader",
};

function npcPosition(npc) {
  const override = overrides.get(npc.id);
  if (override) return override;
  return [BASE.x + npc.offset[0], BASE.y + 1, BASE.z + npc.offset[2]];
}

/** Crée les PNJ du village. Idempotent : un PNJ déjà vivant n'est pas recréé. */
export function spawnNpcs() {
  if (!hasApi("attemptCreateMeshEntity")) return 0;
  let created = 0;
  for (const npc of NPC_DEFINITIONS) {
    if ([...meshes.values()].some((entry) => entry.id === npc.id)) continue;
    const position = npcPosition(npc);
    let meshId = null;
    try {
      meshId = api.attemptCreateMeshEntity(
        "Person",
        {
          size: 1,
          pose: "standing",
          textures: TEXTURES,
          autoRotate: false,
          meshOffset: [0, -0.9, 0],
        },
        npc.name,
      );
    } catch (error) {
      reportError("attemptCreateMeshEntity:" + npc.id, error);
      continue;
    }
    if (meshId === null || meshId === undefined) continue;
    meshes.set(String(meshId), {
      id: npc.id,
      role: npc.role,
      name: npc.name,
      colour: npc.colour,
      position,
      yaw: npc.yaw,
    });
    try {
      api.setPosition(meshId, position);
      if (hasApi("setEntityRotation")) api.setEntityRotation(meshId, npc.yaw);
      if (hasApi("setOtherEntitySetting") && hasApi("setClientOption")) {
        api.setOtherEntitySetting(meshId, meshId, "canAttack", true);
      }
    } catch (error) {
      reportError("npc:place", error);
    }
    created += 1;
  }
  return created;
}

/** Met à jour le libellé au-dessus d'un PNJ pour un joueur. */
export function refreshNpcTag(playerId, meshId, session) {
  const npc = meshes.get(String(meshId));
  if (!npc || !hasApi("setOtherEntitySetting")) return;
  let subtitle = "Interact";
  if (npc.role === "contracts" && session) {
    const contract = session.character.contract;
    if (!contract) subtitle = "New contract available";
    else if (contractState(session).complete) subtitle = "Contract ready to hand in";
    else subtitle = "Contract in progress";
  } else if (npc.role === "crafting") {
    subtitle = "Forge and upgrade";
  } else if (npc.role === "shop") {
    subtitle = "Trade";
  } else if (npc.role === "trainer") {
    subtitle = session && !session.character.class ? "Choose your class" : "Skills and points";
  } else if (npc.role === "farm") {
    subtitle = "Harvest fields";
  } else if (npc.role === "lore") {
    subtitle = "Regions and records";
  }
  try {
    api.setOtherEntitySetting(meshId, meshId, "nameTagInfo", sanitizeNameTag(
      [bold(npc.name, npc.colour, "26px")],
      [t(subtitle, PALETTE.soft, { fontSize: "14px" })],
    ));
  } catch (error) {
    reportError("npc:tag", error);
  }
}

/** Rafraîchit tous les PNJ pour un joueur. */
export function refreshNpcs(playerId, session) {
  for (const meshId of meshes.keys()) refreshNpcTag(playerId, meshId, session);
}

/** Un PNJ cliqué ? Renvoie son enregistrement ou `null`. */
export function npcForEntity(entityId) {
  return meshes.get(String(entityId)) || null;
}

/** Distance maximale d'interaction, en blocs. */
export const INTERACT_RANGE = 6;

/**
 * Point d'entrée unique. `returns` `true` si l'entité était un PNJ d'Eldoria.
 * Le service ne lève jamais : un PNJ est une commodité, pas une dépendance.
 */
export function interactWithNpc(playerId, session, entityId, now = getNow()) {
  const npc = npcForEntity(entityId);
  if (!npc || !session) return false;
  const pos = positionOf(playerId);
  if (pos) {
    const dx = pos[0] - npc.position[0];
    const dz = pos[2] - npc.position[2];
    if (Math.hypot(dx, dz) > INTERACT_RANGE) {
      notify(session, [t("Come closer to talk.", PALETTE.soft)]);
      return true;
    }
  }
  if (now - (session.lastNpcAt || 0) < TIMING.npcCooldownMs) return true;
  session.lastNpcAt = now;

  try {
    routeInteraction(playerId, session, npc);
  } catch (error) {
    reportError("npc:interact:" + npc.id, error);
    notify(session, [t("That NPC cannot help right now.", PALETTE.warn)]);
  }
  return true;
}

function routeInteraction(playerId, session, npc) {
  if (npc.role === "contracts") {
    const contract = session.character.contract;
    if (!contract) {
      const offer = offerContract(session);
      notify(session, [bold(npc.name, npc.colour), t(" offers: ", PALETTE.text), ...offerLines(session)]);
      acceptContract(playerId, session);
      notify(session, [t("Accepted. ", PALETTE.success), t(offer.summary, PALETTE.soft)]);
      return;
    }
    const state = contractState(session);
    if (state.complete) {
      const result = handInContract(playerId, session);
      notify(session, [result.ok ? bold("Paid.", PALETTE.success) : t(result.message, PALETTE.warn)]);
      return;
    }
    notify(session, [
      bold(contract.title, PALETTE.brandStrong),
      t(`  ${state.done}/${state.need} ${contract.targetLabel || ""}`, PALETTE.text),
      t("  (Use /eld contract replace to swap it.)", PALETTE.soft),
    ]);
    return;
  }

  if (npc.role === "crafting") {
    const board = recipeBoard(session).slice(0, 5);
    const lines = [bold(npc.name, npc.colour), t("  Recipes you can make now:", PALETTE.text)];
    const ready = board.filter((entry) => entry.check.ok);
    if (!ready.length) {
      notify(session, [bold(npc.name, npc.colour), t("  Bring materials: raw iron, coal, wood.", PALETTE.soft)]);
      return;
    }
    for (const { recipe, result } of ready) lines.push(t(`  ${recipe.name || result.name} - ${recipe.cost} coins (/eld craft ${recipe.id})`, PALETTE.brandStrong));
    notify(session, lines);
    return;
  }

  if (npc.role === "shop") {
    const stock = shopStock();
    const lines = [bold(npc.name, npc.colour), t("  Top stock (/eld buy <item>):", PALETTE.text)];
    for (const entry of stock.slice(0, 6)) lines.push(t(`  ${entry.name} - ${entry.price} coins (/eld buy ${entry.id})`, PALETTE.text));
    notify(session, lines);
    return;
  }

  if (npc.role === "trainer") {
    if (!session.character.class) {
      notify(session, [bold(npc.name, npc.colour), t("  Choose a class once: /eld class knight | archer | assassin", PALETTE.text)]);
      return;
    }
    notify(session, [
      bold(npc.name, npc.colour),
      t(`  ${session.character.points} stat points, ${session.character.skillPoints} skill points.`, PALETTE.text),
      t("  /eld points <strength|defense|agility|vitality|precision> <n>", PALETTE.soft),
      t("  /eld evolve <guardian|crusader|...> at level 30", PALETTE.soft),
    ]);
    return;
  }

  if (npc.role === "farm") {
    notify(session, [bold(npc.name, npc.colour), t("  /eld farm to plant or harvest, /eld farm status to check.", PALETTE.text)]);
    return;
  }

  if (npc.role === "lore") {
    const region = currentRegion(session);
    const definition = NPC_BY_ID[npc.id];
    const line = definition && definition.lines.length
      ? definition.lines[Math.floor(getNow() / 10_000) % definition.lines.length]
      : "The road is long.";
    notify(session, [bold(npc.name, npc.colour), t(`  ${line}`, PALETTE.text), t(`  You are in ${region.name} (levels ${region.minLevel}-${region.maxLevel}).`, PALETTE.soft)]);
    return;
  }

  notify(session, [bold(npc.name, npc.colour), t("  Nothing to say today.", PALETTE.soft)]);
}

/** Déplace un PNJ à la position d'un joueur, et l'enregistre pour la session. */
export function moveNpcTo(playerId, npcId) {
  const npc = NPC_BY_ID[npcId];
  if (!npc) return { ok: false, message: "Unknown NPC." };
  const entry = [...meshes.entries()].find(([, value]) => value.id === npcId);
  if (!entry) return { ok: false, message: "That NPC is not spawned." };
  const pos = positionOf(playerId);
  if (!pos) return { ok: false, message: "No position." };
  const target = [Math.floor(pos[0]) + 0.5, Math.floor(pos[1]), Math.floor(pos[2]) + 0.5];
  overrides.set(npcId, target);
  entry[1].position = target;
  if (hasApi("setPosition")) {
    try {
      api.setPosition(entry[0], target);
    } catch (error) {
      reportError("npc:move", error);
      return { ok: false, message: "Move failed." };
    }
  }
  return { ok: true, position: target };
}

/** Retire tous les PNJ (fermeture du monde). */
export function despawnNpcs() {
  if (hasApi("deleteMeshEntity")) {
    for (const meshId of meshes.keys()) {
      try {
        api.deleteMeshEntity(meshId);
      } catch (_) {}
    }
  }
  meshes.clear();
}

/** Un PNJ d'Eldoria peut-il être frappé ? Non : un clic ouvre le dialogue. */
export function isNpcEntity(entityId) {
  return meshes.has(String(entityId));
}

export function npcCount() {
  return meshes.size;
}

/** Oublie un PNJ supprimé par le monde. */
export function forgetNpc(entityId) {
  const entry = meshes.get(String(entityId));
  meshes.delete(String(entityId));
  return entry || null;
}
