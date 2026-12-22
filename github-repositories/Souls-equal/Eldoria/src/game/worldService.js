/*
 * Monde : région du joueur, passage de région, interactions et téléportation
 * (roadmap 2.5 à 2.8).
 *
 * Le monde Bloxd n'est pas généré par le code : le propriétaire place ses régions
 * dans le monde, et Eldoria lit la position du joueur pour savoir où il est. Ce
 * module ne pose donc jamais de terrain, à une exception près : le **plateau du
 * village**, construit bloc par bloc au premier démarrage pour que le spawn ne
 * soit jamais un vide (`src/world/village.js`).
 */

import { REGIONS, REGION_BY_ID, regionAt, spawnPosition } from "../data/regions.js";
import { PALETTE } from "../config.js";
import { bold, t } from "../utils/text.js";
import { hasApi, getNow, positionOf, reportError } from "../utils/safe.js";
import { notify } from "./hud.js";
import { markDirty } from "./session.js";
import { checkAchievements } from "./achievements.js";

/** Messages de bienvenue par région, affichés au premier passage. */
const REGION_GREETING = {
  village: "You are safe here. Talk to anyone with a mark above their head.",
  greenwood: "Wolves hunt in pairs. Keep your back to a tree.",
  stone_road: "Caravans used to pay well along this road.",
  whispering_forest: "The forest is quiet. That is not the same as empty.",
  ashen_waste: "PvP is on here. Trust nobody with a full bag.",
  frozen_peaks: "PvP is on here, and the cold is not the only danger.",
  rift: "This is the edge of the world. Turn back or get stronger.",
};

/** Vérifie un changement de région et prévient le joueur. */
export function updateRegion(playerId, session, now = getNow()) {
  const pos = positionOf(playerId);
  if (!pos) return session.region;
  session.lastPosition = pos;
  const region = regionAt(pos);
  if (region.id === session.region) return region.id;

  session.region = region.id;
  session.character.region = region.id;
  markDirty(session);
  const first = !session.visitedRegions.has(region.id);
  session.visitedRegions.add(region.id);

  notify(session, [
    bold(region.name, region.colour),
    t(`  ${region.subtitle}`, PALETTE.soft),
  ]);
  if (first && REGION_GREETING[region.id]) {
    notify(session, [t(REGION_GREETING[region.id], PALETTE.soft)]);
  }
  if (region.pvp && first) {
    notify(session, [bold("PvP zone.", PALETTE.warn), t(" Other players can attack you here.", PALETTE.soft)]);
  }
  checkAchievements(playerId, session);
  return region.id;
}

/** Région courante d'une session (`null` si la position n'est pas encore connue). */
export function currentRegion(session) {
  return session.lastPosition ? regionAt(session.lastPosition) : REGION_BY_ID.village;
}

/** Téléportation vers le point de retour d'une région (jamais hors du monde). */
export function teleportToRegion(playerId, session, regionId) {
  const region = REGION_BY_ID[regionId];
  if (!region) return { ok: false, message: "Unknown region." };
  if (region.minLevel > session.character.level + 8) {
    return { ok: false, message: `${region.name} is for level ${region.minLevel}+.` };
  }
  if (!hasApi("setPosition")) return { ok: false, message: "Teleport is unavailable." };
  const pos = [...region.respawnAt];
  try {
    api.setPosition(playerId, pos);
    session.lastPosition = pos;
    session.region = region.id;
    return { ok: true, region };
  } catch (error) {
    reportError("setPosition:region", error);
    return { ok: false, message: "Teleport failed." };
  }
}

/** Retour au village, quelle que soit la situation. */
export function teleportHome(playerId, session) {
  const pos = spawnPosition();
  if (!hasApi("setPosition")) return { ok: false, message: "Teleport is unavailable." };
  try {
    api.setPosition(playerId, pos);
    session.lastPosition = pos;
    session.region = "village";
    session.dead = false;
    return { ok: true };
  } catch (error) {
    reportError("setPosition:home", error);
    return { ok: false, message: "Teleport failed." };
  }
}

/** Liste des régions avec leur niveau et leur statut, pour `/eld map`. */
export function regionBoard(session) {
  return REGIONS.map((region) => ({
    id: region.id,
    name: region.name,
    levels: `${region.minLevel}-${region.maxLevel}`,
    pvp: region.pvp,
    safe: region.safe,
    current: session.region === region.id,
    visited: session.visitedRegions.has(region.id),
    distance: session.lastPosition
      ? Math.round(Math.hypot(session.lastPosition[0] - region.centre[0], session.lastPosition[2] - region.centre[1]))
      : null,
  }));
}

/** Distance du joueur au centre de sa région (utile pour l'UI de découverte). */
export function distanceToCentre(session) {
  const region = currentRegion(session);
  if (!session.lastPosition || !region) return null;
  return Math.round(Math.hypot(session.lastPosition[0] - region.centre[0], session.lastPosition[2] - region.centre[1]));
}
