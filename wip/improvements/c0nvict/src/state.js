// État mutable partagé entre les systèmes.
// Les modules doivent importer ce qui ils utilisent au lieu de créer des
// variables globales implicites.

import { MAX_MANA, MANA_REGEN } from "./constants.js";

export const playerMana = {};
export const playerColors = {};
export const playerKills = {};
export const playerDeaths = {};
export const hostileMobData = {};
export const playerLevel = {};

// Ces références restent alignées sur les anciennes clés globalThis pour ne
// pas perdre l'état pendant un rechargement du World Code.
export const eqMeshes = globalThis.__eqMeshes || (globalThis.__eqMeshes = []);
export const spellMultipliers = globalThis.__spellMult || (globalThis.__spellMult = {});
export const pkmCooldowns = globalThis.__pkmCd || (globalThis.__pkmCd = {});

export const tickState = {
  tickCount: 0,
  tipCount: 0,
};

export function getManaBarStr(mana) {
  const barLength = 10;
  const filled = Math.round((mana / MAX_MANA) * barLength);
  let bar = "";
  for (let i = 0; i < barLength; i++) bar += (i < filled) ? "█" : "░";
  return bar;
}

export function ensureMana(playerId) {
  if (!playerMana[playerId]) playerMana[playerId] = MAX_MANA;
}

export function regenMana(playerId) {
  ensureMana(playerId);
  if (playerMana[playerId] < MAX_MANA) {
    playerMana[playerId] = Math.min(MAX_MANA, playerMana[playerId] + MANA_REGEN);
  }
}

export function isPlayerOnline(playerId) {
  if (playerId === null || playerId === undefined) return false;
  if (typeof api.playerIsInGame === "function") return api.playerIsInGame(playerId);
  if (typeof api.getPlayerIds === "function") return api.getPlayerIds().includes(playerId);
  return Object.prototype.hasOwnProperty.call(playerMana, playerId);
}
