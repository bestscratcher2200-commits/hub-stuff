/*
 * Persistance PlayerDb et LobbyDb.
 *
 * Une seule clé par joueur (`EldoriaData`) et deux clés de lobby (tableau des
 * contrats partagés, records du monde). Les écritures sont tolérantes : une API
 * absente dans un test ne fait pas lever le jeu.
 */

import { DB_KEYS } from "../config.js";
import { hasApi, reportError } from "../utils/safe.js";

export const PLAYER_READ_FAILED = Symbol("player read failed");
export function readPlayerDbStrict(playerId, key) {
  if (!hasApi("getPlayerDbValue")) return PLAYER_READ_FAILED;
  try { const value = api.getPlayerDbValue(playerId, key); return value == null ? null : value; }
  catch (error) { reportError("getPlayerDbValue:" + key, error); return PLAYER_READ_FAILED; }
}

export function readPlayerDb(playerId, key, fallback = null) {
  if (!hasApi("getPlayerDbValue")) return fallback;
  try {
    const value = api.getPlayerDbValue(playerId, key);
    return value === null || value === undefined ? fallback : value;
  } catch (error) {
    reportError("getPlayerDbValue:" + key, error);
    return fallback;
  }
}

export function writePlayerDb(playerId, key, value) {
  if (!hasApi("setPlayerDbValue")) return false;
  try {
    api.setPlayerDbValue(playerId, key, value);
    return true;
  } catch (error) {
    reportError("setPlayerDbValue:" + key, error);
    return false;
  }
}

export function removePlayerDb(playerId, key) {
  if (!hasApi("deletePlayerDbValue")) return false;
  try {
    api.deletePlayerDbValue(playerId, key);
    return true;
  } catch (error) {
    reportError("deletePlayerDbValue:" + key, error);
    return false;
  }
}

export function readLobbyDb(key, fallback = null) {
  if (!hasApi("getLobbyDbValue")) return fallback;
  try {
    const value = api.getLobbyDbValue(key);
    return value === null || value === undefined ? fallback : value;
  } catch (error) {
    reportError("getLobbyDbValue:" + key, error);
    return fallback;
  }
}

export function writeLobbyDb(key, value) {
  if (!hasApi("setLobbyDbValue")) return false;
  try {
    api.setLobbyDbValue(key, value);
    return true;
  } catch (error) {
    reportError("setLobbyDbValue:" + key, error);
    return false;
  }
}

/** Lecture JSON tolérante : une entrée corrompue devient la valeur de repli. */
export function readLobbyJson(key, fallback) {
  const raw = readLobbyDb(key, null);
  if (raw === null) return fallback;
  try {
    const value = typeof raw === "string" ? JSON.parse(raw) : raw;
    return value === null || value === undefined ? fallback : value;
  } catch (_) {
    return fallback;
  }
}

export function writeLobbyJson(key, value) {
  try {
    return writeLobbyDb(key, JSON.stringify(value));
  } catch (error) {
    reportError("writeLobbyJson:" + key, error);
    return false;
  }
}

/** Clé de la sauvegarde du joueur. Exportée pour que les tests la réutilisent. */
export const PLAYER_KEY = DB_KEYS.player;
