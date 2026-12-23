/*
 * Enveloppes défensives et journalisation dédupliquée.
 *
 * Repli de `aura-RNG/src/utils/safe.js`, adapté à Eldoria. Dans Bloxd, une
 * exception non attrapée dans `tick` peut couper l'exécution ; chaque erreur
 * distincte n'est donc journalisée qu'une fois, et jamais un emoji.
 */

const seenErrors = new Set();

export function reportError(context, error) {
  const detail = error && error.message ? error.message : String(error);
  const key = context + "::" + detail;
  if (seenErrors.has(key)) return;
  if (seenErrors.size > 200) seenErrors.clear();
  seenErrors.add(key);
  try {
    api.log("[Eldoria] " + context + " - " + detail);
  } catch (_) {}
}

export function resetErrorLog() {
  seenErrors.clear();
}

export function hasApi(methodName) {
  return typeof api !== "undefined" && api !== null && typeof api[methodName] === "function";
}

export function safeCall(context, fn, fallback) {
  try {
    return fn();
  } catch (error) {
    reportError(context, error);
    return fallback;
  }
}

/** Millisecondes du serveur quand il les donne, horloge locale sinon. */
export function getNow() {
  if (hasApi("now")) {
    try {
      const value = api.now();
      if (typeof value === "number" && Number.isFinite(value)) return value;
    } catch (_) {}
  }
  return Date.now();
}

export function isNearInterrupt() {
  if (hasApi("isNearInterrupt")) {
    try {
      return Boolean(api.isNearInterrupt());
    } catch (_) {}
  }
  return false;
}

export function getOnlinePlayers() {
  if (!hasApi("getPlayerIds")) return [];
  try {
    const ids = api.getPlayerIds();
    return Array.isArray(ids) ? ids : [];
  } catch (error) {
    reportError("getPlayerIds", error);
    return [];
  }
}

export function playerName(playerId) {
  if (!hasApi("getEntityName")) return "";
  try {
    const name = api.getEntityName(playerId);
    return typeof name === "string" ? name : "";
  } catch (_) {
    return "";
  }
}

export function isPlayerInGame(playerId) {
  if (!playerId) return false;
  if (hasApi("playerIsInGame")) {
    try {
      return Boolean(api.playerIsInGame(playerId));
    } catch (_) {}
  }
  return getOnlinePlayers().includes(playerId);
}

export function isOwner(playerId, ownerName) {
  return Boolean(playerId) && playerName(playerId).toLowerCase() === String(ownerName || "").toLowerCase();
}

export function isAdmin(playerId, admins) {
  const name = playerName(playerId).toLowerCase();
  return (admins || []).some((admin) => String(admin).toLowerCase() === name);
}

export function positionOf(entityId) {
  if (!hasApi("getPosition")) return null;
  try {
    const pos = api.getPosition(entityId);
    if (!pos) return null;
    if (Array.isArray(pos) && pos.length >= 3) {
      const [x, y, z] = pos.map(Number);
      if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) return [x, y, z];
      return null;
    }
    const { x, y, z } = pos;
    if (Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z)) return [x, y, z];
  } catch (_) {}
  return null;
}
