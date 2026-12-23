/*
 * Succès (roadmap 9.8).
 *
 * Un succès est vérifié par une petite fonction `test(session)` ; il n'est payé
 * qu'une fois, et son identifiant est écrit dans la sauvegarde. C'est volontaire :
 * un succès qui ne serait pas persisté redeviendrait payable à chaque reconnexion.
 */

import { ACHIEVEMENTS } from "../data/quests.js";
import { grantXp } from "../core/progression.js";
import { PALETTE } from "../config.js";
import { bold, icon, t } from "../utils/text.js";
import { hasApi, reportError } from "../utils/safe.js";
import { markDirty } from "./session.js";

/** Ce qui est mesuré, en un seul endroit. */
const TESTS = {
  first_blood: (s) => s.character.kills >= 1,
  hunter_10: (s) => s.character.kills >= 10,
  hunter_100: (s) => s.character.kills >= 100,
  hunter_1000: (s) => s.character.kills >= 1000,
  level_10: (s) => s.character.level >= 10,
  level_50: (s) => s.character.level >= 50,
  level_100: (s) => s.character.level >= 100,
  level_500: (s) => s.character.level >= 500,
  evolved: (s) => Boolean(s.character.evolution),
  boss_1: (s) => s.character.bossKills >= 1,
  first_contract: (s) => s.character.questsDone >= 1,
  contracts_25: (s) => s.character.questsDone >= 25,
  artisan: (s) => s.crafted > 0 || Boolean(s.character.craftedAny),
  farmer: (s) => s.farmed > 0 || Boolean(s.character.farmedAny),
  explorer: (s) => (s.visitedRegions ? s.visitedRegions.size >= 7 : false),
};

/** Débloque les succès dont la condition est maintenant vraie. */
export function checkAchievements(playerId, session) {
  const character = session.character;
  const unlocked = new Set(character.achievements);
  const newly = [];
  for (const entry of ACHIEVEMENTS) {
    if (unlocked.has(entry.id)) continue;
    const test = TESTS[entry.id];
    let passed = false;
    try {
      passed = Boolean(test && test(session));
    } catch (error) {
      reportError("achievement:" + entry.id, error);
    }
    if (!passed) continue;
    unlocked.add(entry.id);
    newly.push(entry);
  }
  if (!newly.length) return [];

  character.achievements = [...unlocked];
  for (const entry of newly) {
    character.money += entry.money || 0;
    if (entry.xp) {
      // L'XP d'un succès ne relance pas de contrôle : les conditions de niveau
      // sont relues au tick suivant par `checkAchievements`.
      grantXp(character, entry.xp);
    }
  }
  markDirty(session);
  if (hasApi("sendMessage")) {
    for (const entry of newly) {
      try {
        api.sendMessage(playerId, [
          icon("Trophy", PALETTE.brandStrong),
          bold(` ${entry.name}`, PALETTE.brandStrong),
          t(`  ${entry.description}`, PALETTE.soft),
        ]);
      } catch (error) {
        reportError("achievement:message", error);
      }
    }
  }
  if (hasApi("playSound")) {
    try {
      api.playSound(playerId, "levelup", 0.8, 1.3);
    } catch (_) {}
  }
  return newly;
}
