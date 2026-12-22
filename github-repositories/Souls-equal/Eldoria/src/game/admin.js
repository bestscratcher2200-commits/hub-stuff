/*
 * Commandes du propriétaire et des admins.
 *
 * Elles ne sont proposées qu'après vérification du nom (`isOwner` / `isAdmin`) par
 * `runCommand`, et elles rendent `true` uniquement si elles ont réellement traité
 * la commande — sinon le routeur joueur reprend la main.
 *
 * Objectif de ces commandes : pouvoir régler et diagnostiquer un monde sans
 * redémarrer ni se connecter en console.
 */

import { PALETTE } from "../config.js";
import { bold, t } from "../utils/text.js";
import { positionOf } from "../utils/safe.js";
import { formatNumber } from "../utils/format.js";
import { REGIONS, regionAt } from "../data/regions.js";
import { MOBS } from "../data/mobs.js";
import { BOSSES } from "../data/mobs.js";
import { ITEMS, getItem } from "../data/items.js";
import { addXp, addMoney } from "./progressionService.js";
import { giveItemStack } from "./itemService.js";
import { countAll, trackedMobs, spawnBoss, despawnAll, MOB_LIMITS } from "./mobService.js";
import { npcCount, spawnNpcs, despawnNpcs, moveNpcTo, refreshNpcs } from "./npcService.js";
import { villageStatus, resetVillageBuild } from "../world/village.js";
import { allSessions, saveAll, replaceCharacter, recomputeStats } from "./session.js";
import { createCharacter } from "../core/playerData.js";
import { teleportHome } from "./worldService.js";
import { pendingCount } from "../utils/scheduler.js";

/** Diagnostics : un état chiffré, jamais une devinette. */
function debugReport(playerId, session, say) {
  const pos = positionOf(playerId);
  const region = pos ? regionAt(pos) : null;
  const mobs = trackedMobs();
  say(playerId, [
    bold("Diagnostics", PALETTE.brandStrong),
    t(`\nRegion: ${region ? region.name : "unknown"} at ${pos ? pos.map((v) => Math.round(v)).join(", ") : "?"}`, PALETTE.text),
    t(`\nMobs: ${countAll()}/${MOB_LIMITS.global} (this region shard: ${mobs.length})`, PALETTE.soft),
    t(`\nNPCs: ${npcCount()}  Village: ${villageStatus().done ? "built" : `building ${villageStatus().placed}/${villageStatus().total}`}`, PALETTE.soft),
    t(`\nSessions: ${allSessions().size}  Timers: ${pendingCount()}`, PALETTE.soft),
    t(`\nLevel ${session.character.level}  XP ${session.character.xp}  Money ${formatNumber(session.character.money)}`, PALETTE.soft),
  ]);
}

/**
 * Routeur admin. `returns` `true` si la commande a été traitée.
 * Les commandes ne touchent jamais à un joueur qui n'est pas en session.
 */
export function ownerCommands(playerId, session, name, args, { say }) {
  switch (name) {
    case "debug":
      debugReport(playerId, session, say);
      return true;
    case "xp": {
      const amount = Math.max(1, Math.floor(Number(args[0]) || 100));
      const result = addXp(playerId, session, amount, { reason: "admin" });
      say(playerId, [t(`+${amount} xp (level ${result.level})`, PALETTE.brandStrong)]);
      return true;
    }
    case "money": {
      const amount = Math.floor(Number(args[0]) || 1000);
      addMoney(session, Math.abs(amount));
      say(playerId, [t(`+${formatNumber(amount)} coins (${formatNumber(session.character.money)})`, PALETTE.money)]);
      return true;
    }
    case "give": {
      const query = String(args[0] || "").toLowerCase();
      const entry = getItem(query) || [...ITEMS.values()].find((item) => item.name.toLowerCase().includes(query));
      if (!entry) {
        say(playerId, [t("Unknown item.", PALETTE.warn)]);
        return true;
      }
      const given = giveItemStack(session, playerId, entry.id, Math.max(1, Number(args[1]) || 1));
      say(playerId, [t(`Gave ${entry.name}: ${given.added}`, PALETTE.success)]);
      return true;
    }
    case "boss": {
      const bossId = String(args[0] || "").toLowerCase();
      const boss = BOSSES.find((entry) => entry.id === bossId);
      if (!boss) {
        say(playerId, [t(`Bosses: ${BOSSES.map((entry) => entry.id).join(", ")}`, PALETTE.soft)]);
        return true;
      }
      const pos = positionOf(playerId);
      if (!pos) {
        say(playerId, [t("No position.", PALETTE.warn)]);
        return true;
      }
      const mobId = spawnBoss(boss.id, [pos[0] + 3, pos[1], pos[2] + 3]);
      say(playerId, [mobId == null ? t("Boss spawn refused by the engine.", PALETTE.warn) : t(`${boss.name} spawned.`, PALETTE.brandStrong)]);
      return true;
    }
    case "npcs": {
      if (args[0] === "respawn") {
        despawnNpcs();
        const created = spawnNpcs();
        for (const [id] of allSessions()) refreshNpcs(id, allSessions().get(id));
        say(playerId, [t(`NPCs respawned: ${created}`, PALETTE.success)]);
        return true;
      }
      if (args[0] === "move") {
        const result = moveNpcTo(playerId, String(args[1] || "").toLowerCase());
        say(playerId, [t(result.ok ? `Moved to ${result.position.join(", ")}` : result.message, result.ok ? PALETTE.success : PALETTE.warn)]);
        return true;
      }
      say(playerId, [t("/eld npcs respawn | /eld npcs move <id>", PALETTE.soft)]);
      return true;
    }
    case "mobs": {
      if (args[0] === "clear") {
        despawnAll();
        say(playerId, [t("All Eldoria mobs removed.", PALETTE.success)]);
        return true;
      }
      say(playerId, [t(`${MOBS.length} mob types, ${BOSSES.length} bosses. /eld mobs clear`, PALETTE.soft)]);
      return true;
    }
    case "village": {
      if (args[0] === "rebuild") {
        resetVillageBuild();
        say(playerId, [t("Village build queued. It runs on the next ticks.", PALETTE.success)]);
        return true;
      }
      say(playerId, [t(`Village: ${JSON.stringify(villageStatus())}`, PALETTE.soft)]);
      return true;
    }
    case "home": {
      const result = teleportHome(playerId, session);
      say(playerId, [t(result.ok ? "Back in the village." : result.message, result.ok ? PALETTE.success : PALETTE.warn)]);
      return true;
    }
    case "save": {
      saveAll();
      say(playerId, [t("All sessions saved.", PALETTE.success)]);
      return true;
    }
    case "wipe": {
      const target = String(args[0] || "").toLowerCase();
      for (const [id, other] of allSessions()) {
        if (other.character.name.toLowerCase() !== target) continue;
        replaceCharacter(id, createCharacter(other.character.name));
        recomputeStats(other, { keepFraction: false });
        say(playerId, [t(`Wiped ${other.character.name}.`, PALETTE.warn)]);
        return true;
      }
      say(playerId, [t("Player not online.", PALETTE.warn)]);
      return true;
    }
    case "regions": {
      say(playerId, [
        bold("Regions", PALETTE.brandStrong),
        ...REGIONS.map((region) => t(`\n${region.id}: ${region.centre.join(",")} r${region.radius} Lv${region.minLevel}-${region.maxLevel}${region.pvp ? " PvP" : ""}`, PALETTE.soft)),
      ]);
      return true;
    }
    case "help": {
      say(playerId, [
        bold("Admin commands", PALETTE.brandStrong),
        t("\n/eld debug - counts and state", PALETTE.soft),
        t("\n/eld xp <n> - give yourself xp", PALETTE.soft),
        t("\n/eld money <n> - give yourself coins", PALETTE.soft),
        t("\n/eld give <item> [n] - hand yourself an item", PALETTE.soft),
        t("\n/eld boss <id> - spawn a boss", PALETTE.soft),
        t("\n/eld npcs respawn | move <id>", PALETTE.soft),
        t("\n/eld mobs clear - remove all spawns", PALETTE.soft),
        t("\n/eld village rebuild - rebuild the plateau", PALETTE.soft),
        t("\n/eld save | wipe <name> | regions", PALETTE.soft),
      ]);
      return true;
    }
    default:
      return false;
  }
}
