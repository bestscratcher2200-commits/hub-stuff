/*
 * Eldoria - World Code (point d'entrée unique).
 *
 * Ce fichier ne contient **aucune règle de jeu** : il déclare les callbacks Bloxd
 * et délègue à `src/game/`, `src/core/`, `src/data/` et `src/world/`. Tout ce qui
 * décide vit dans un module testable ; ce qui reste ici est le câblage.
 *
 * Callbacks déclarés :
 *   tick, onPlayerJoin, onPlayerLeave, playerCommand, onPlayerChat,
 *   onPlayerClick, onPlayerAttemptAltAction, onPlayerDamagingMob,
 *   onMobDamagingPlayer, onPlayerDamagingOtherPlayer, onPlayerKilledMob,
 *   onPlayerAttemptChangeBlock, onPlayerChangeBlock, onEntityDeleted,
 *   onRespawnRequest, doPeriodicSave, onClose
 *
 * Le bundle est produit par `npm run build` dans `world-code/worldCode.js`
 * (limite moteur : 512 000 caractères).
 */

import { GAME, PALETTE, TIMING } from "./config.js";
import { getNow, hasApi, reportError, getOnlinePlayers, positionOf } from "./utils/safe.js";
import { step as stepScheduler, pendingCount } from "./utils/scheduler.js";
import { bold, fitTextStyling, icon, t, BUDGET_MESSAGE } from "./utils/text.js";

import { STAMINA, isInCombat, staminaRegen } from "./core/stamina.js";
import { regionAt } from "./data/regions.js";

import {
  ensureSession,
  getSession,
  recomputeStats,
  releaseSession,
  saveAll,
  saveSession,
  sessionCount,
} from "./game/session.js";
import {
  buildSidebar,
  flushMessages,
  notify,
  pushHeader,
  pushSidebar,
  refreshRegion,
} from "./game/hud.js";
import { registerItemStats, forgetItemStats } from "./game/itemService.js";
import { addXp, addMoney } from "./game/progressionService.js";
import {
  applyRegenBuffs,
  handlePlayerDeath,
  onMobDamagePlayer,
  onMobKilled,
  onPlayerDamageMob,
  onPlayerDamagePlayer,
  revivePlayer,
} from "./game/combatService.js";
import { tickSpawns, tickMobs, despawnAll } from "./game/mobService.js";
import { interactWithNpc, refreshNpcs, spawnNpcs, despawnNpcs, forgetNpc, isNpcEntity } from "./game/npcService.js";
import { onBlockBroken } from "./game/gathering.js";
import { updateRegion, currentRegion, teleportHome } from "./game/worldService.js";
import { runCommand } from "./game/commands.js";
import { tickVillage, villageStatus } from "./world/village.js";
import { checkAchievements } from "./game/achievements.js";
import { spawnPosition } from "./data/regions.js";


/* ---------------------------------------------------------------- boot --- */

let booted = false;
let bootAt = 0;
let tickCount = 0;

function boot() {
  if (booted) return;
  booted = true;
  bootAt = getNow();
  // Le village se pose tout seul même si le propriétaire n'a rien construit.
  try {
    tickVillage();
  } catch (error) {
    reportError("boot:village", error);
  }
  // Les PNJ demandent un monde déjà chargé : on laisse deux ticks au serveur.
  try {
    spawnNpcs();
  } catch (error) {
    reportError("boot:npcs", error);
  }
  try {
    if (hasApi("log")) api.log(`[Eldoria] v${GAME.version} booted`);
  } catch (_) {}
}

/* --------------------------------------------------------- cycle de vie --- */

function preparePlayer(playerId) {
  const session = ensureSession(playerId);
  registerItemStats(playerId);
  if (session.recovered) {
    notify(session, [
      bold("Your save could not be read. ", PALETTE.error),
      t("Saving is disabled for this session. Rejoin or contact the owner; progress now will not be saved.", PALETTE.soft),
    ]);
  }
  const pos = positionOf(playerId);
  if (pos) {
    session.lastPosition = pos;
    session.region = regionAt(pos).id;
  }
  session.visitedRegions.add(session.region);
  refreshRegion(session, playerId);
  recomputeStats(session, { keepFraction: false });
  refreshNpcs(playerId, session);
  pushHeader(session, playerId);
  pushSidebar(session, playerId, getNow(), { force: true });
  flushMessages(session, playerId);

  if (!session.character.class) {
    notify(session, [
      bold(`Welcome to ${GAME.title}. `, PALETTE.brandStrong),
      t("Choose a class with /eld class knight, archer or assassin.", PALETTE.text),
    ]);
  } else {
    notify(session, [bold(`Welcome back, ${session.character.name || "traveller"}. `, PALETTE.brandStrong), t(`Level ${session.character.level}.`, PALETTE.soft)]);
  }
  flushMessages(session, playerId);
  checkAchievements(playerId, session);
  // Une sauvegarde est écrite dès l'arrivée : une déconnexion brutale ne doit pas
  // coûter le personnage qui vient d'être créé ou migré.
  saveSession(playerId, { force: true });
}

onPlayerJoin = (playerId) => {
  try {
    boot();
    preparePlayer(playerId);
  } catch (error) {
    reportError("onPlayerJoin", error);
  }
};

onPlayerLeave = (playerId) => {
  try {
    const session = getSession(playerId);
    if (session) saveSession(playerId, { force: true });
    forgetItemStats(playerId);
    releaseSession(playerId);
  } catch (error) {
    reportError("onPlayerLeave", error);
  }
};

/* ------------------------------------------------------------- commandes --- */

playerCommand = (playerId, command) => {
  try {
    const session = getSession(playerId) || ensureSession(playerId);
    if (runCommand(playerId, session, command)) {
      flushMessages(session, playerId);
      return true;
    }
    return false;
  } catch (error) {
    reportError("playerCommand", error);
    return false;
  }
};

onPlayerChat = (playerId, chatMessage) => {
  try {
    if (!hasApi("broadcastMessage")) return;
    const session = getSession(playerId);
    const name = session && session.character.name ? session.character.name : "traveller";
    const profile = session ? session.profile : null;
    const label = profile ? (profile.evolution ? profile.evolution.name : profile.class.name) : "Wanderer";
    const colour = profile ? (profile.evolution ? profile.evolution.colour : profile.class.colour) : PALETTE.soft;
    const parts = [
      icon("Chat", colour),
      t(` ${label} `, colour),
      bold(`${name}: `, PALETTE.text),
      t(String(chatMessage || ""), PALETTE.text),
    ];
    api.broadcastMessage(fitTextStyling(parts, BUDGET_MESSAGE));
    return "preventMessageContent";
  } catch (error) {
    reportError("onPlayerChat", error);
    return undefined;
  }
};

/* ------------------------------------------------- interactions et clics --- */

onPlayerClick = (playerId, wasAltClick, x, y, z, block, targetEId) => {
  try {
    const session = getSession(playerId);
    if (!session) return;
    if (targetEId != null && interactWithNpc(playerId, session, targetEId)) {
      flushMessages(session, playerId);
      return "preventAction";
    }
    if (wasAltClick) {
      useSkill(playerId, session);
      flushMessages(session, playerId);
      return "preventAction";
    }
  } catch (error) {
    reportError("onPlayerClick", error);
  }
  return undefined;
};

onPlayerAttemptAltAction = (playerId, x, y, z, block, targetEId) => {
  try {
    const session = getSession(playerId);
    if (!session) return;
    if (targetEId != null && interactWithNpc(playerId, session, targetEId)) {
      flushMessages(session, playerId);
      return "preventAction";
    }
    useSkill(playerId, session);
    flushMessages(session, playerId);
    return "preventAction";
  } catch (error) {
    reportError("onPlayerAttemptAltAction", error);
  }
  return undefined;
};

/**
 * Compétence de classe : coût de stamina, cooldown, et effet sur les mobs à portée.
 * Le cooldown est stocké dans la session, jamais dans une closure par joueur.
 */
function useSkill(playerId, session) {
  const profile = session.profile;
  if (!profile) {
    notify(session, [t("Choose a class first: /eld class knight.", PALETTE.warn)]);
    return;
  }
  const now = getNow();
  const skill = profile.skill;
  const readyAt = (session.cooldowns[skill.id] || 0) + (skill.cooldownMs || 8000);
  if (now < readyAt) {
    notify(session, [t(`${skill.name} in ${Math.ceil((readyAt - now) / 1000)}s`, PALETTE.soft)]);
    return;
  }
  const cost = skill.staminaCost || STAMINA.skillCost;
  if (session.vitals.stamina < cost) {
    notify(session, [t("Not enough stamina.", PALETTE.warn)]);
    return;
  }
  session.vitals.stamina -= cost;
  session.lastSpendAt = now;
  session.cooldowns[skill.id] = now;

  const origin = positionOf(playerId);
  if (!origin) return;
  const radius = skill.radius || 5;
  const stats = session.stats;
  const damage = Math.max(1, Math.round(stats.attack * (skill.baseDamage || 1.2)));
  let hits = 0;

  if (hasApi("getEntitiesInRect")) {
    try {
      const box = {
        minX: origin[0] - radius,
        minY: origin[1] - 3,
        minZ: origin[2] - radius,
        maxX: origin[0] + radius,
        maxY: origin[1] + 4,
        maxZ: origin[2] + radius,
      };
      const entities = api.getEntitiesInRect(box);
      for (const entityId of entities || []) {
        if (entityId === playerId) continue;
        if (isNpcEntity(entityId)) continue;
        try {
          api.applyHealthChange(entityId, -damage, playerId);
          hits += 1;
        } catch (_) {}
      }
    } catch (error) {
      reportError("skill:rect", error);
    }
  }

  if (hasApi("playParticleEffect")) {
    try {
      api.playParticleEffect({
        pos1: [origin[0] - radius, origin[1], origin[2] - radius],
        pos2: [origin[0] + radius, origin[1] + 1, origin[2] + radius],
        dir1: [-1, 0, -1],
        dir2: [1, 1, 1],
        texture: "glint",
        minLifeTime: 0.3,
        maxLifeTime: 0.8,
        minEmitPower: 1,
        maxEmitPower: 3,
        minSize: 0.2,
        maxSize: 0.6,
        manualEmitCount: 30,
        gravity: [0, -1, 0],
        blendMode: 1,
        colorGradients: [{ timeFraction: 0, minColor: [201, 162, 39, 1], maxColor: [242, 210, 122, 1] }],
      });
    } catch (_) {}
  }
  if (hasApi("playSound")) {
    try {
      api.playSound(playerId, "sweep2", 1, 1);
    } catch (_) {}
  }
  notify(session, [bold(skill.name, PALETTE.brandStrong), t(` ${hits ? `hit ${hits} target${hits > 1 ? "s" : ""}` : "found nothing"}`, PALETTE.soft)]);
}

/* ------------------------------------------------------------------ combat --- */

onPlayerDamagingMob = (playerId, mobId, damage) => {
  try {
    const session = getSession(playerId);
    if (!session) return undefined;
    return onPlayerDamageMob(playerId, mobId, damage, session);
  } catch (error) {
    reportError("onPlayerDamagingMob", error);
    return undefined;
  }
};

onMobDamagingPlayer = (mobId, playerId, damage) => {
  try {
    const session = getSession(playerId);
    if (!session) return undefined;
    return onMobDamagePlayer(mobId, playerId, damage, session);
  } catch (error) {
    reportError("onMobDamagingPlayer", error);
    return undefined;
  }
};

onPlayerDamagingOtherPlayer = (attacker, victim, damage) => {
  try {
    const attackerSession = getSession(attacker);
    const victimSession = getSession(victim);
    return onPlayerDamagePlayer(attacker, victim, damage, attackerSession, victimSession);
  } catch (error) {
    reportError("onPlayerDamagingOtherPlayer", error);
    return "preventDamage";
  }
};

onPlayerKilledMob = (playerId, mobId, damageDealt, withItem) => {
  try {
    const session = getSession(playerId);
    if (!session) return;
    onMobKilled(playerId, mobId, session);
    flushMessages(session, playerId);
  } catch (error) {
    reportError("onPlayerKilledMob", error);
  }
};

onMobKilledPlayer = (mobId, playerId) => {
  try {
    const session = getSession(playerId);
    if (session) handlePlayerDeath(playerId, session, { cause: "monster" });
  } catch (error) {
    reportError("onMobKilledPlayer", error);
  }
};

/* ---------------------------------------------------------- récolte et blocs --- */

onPlayerAttemptChangeBlock = (playerId, x, y, z, fromBlock, toBlock) => {
  try {
    const session = getSession(playerId);
    if (!session) return undefined;
    if (toBlock !== "Air") return undefined;
    const result = onBlockBroken(playerId, session, x, y, z, fromBlock);
    return result;
  } catch (error) {
    reportError("onPlayerAttemptChangeBlock", error);
    return undefined;
  }
};

onPlayerChangeBlock = (playerId, x, y, z, fromBlock, toBlock) => {
  try {
    const session = getSession(playerId);
    if (!session) return undefined;
    if (toBlock !== "Air") return undefined;
    return onBlockBroken(playerId, session, x, y, z, fromBlock);
  } catch (error) {
    reportError("onPlayerChangeBlock", error);
    return undefined;
  }
};

/* ----------------------------------------------------------------- entités --- */

onEntityDeleted = (entityId) => {
  try {
    forgetNpc(entityId);
  } catch (error) {
    reportError("onEntityDeleted", error);
  }
};

onRespawnRequest = (playerId) => {
  try {
    const session = getSession(playerId);
    if (session) revivePlayer(playerId, session);
    return spawnPosition();
  } catch (error) {
    reportError("onRespawnRequest", error);
    return undefined;
  }
};

/* -------------------------------------------------------------- boucle tick --- */

tick = () => {
  tickCount += 1;
  try {
    stepScheduler();
  } catch (error) {
    reportError("tick:scheduler", error);
  }
  if (!booted) {
    try {
      boot();
    } catch (error) {
      reportError("tick:boot", error);
    }
  }
  try {
    if (!villageDone()) tickVillage();
  } catch (error) {
    reportError("tick:village", error);
  }

  const players = getOnlinePlayers();
  if (!players.length) return;
  const now = getNow();
  const active = [];

  for (const playerId of players) {
    try {
      const session = getSession(playerId) || ensureSession(playerId);
      session.lastPosition = positionOf(playerId) || session.lastPosition;
      updateRegion(playerId, session, now);
      regenTick(playerId, session, now);
      if (tickCount % TIMING.sidebarEveryTicks === 0) pushSidebar(session, playerId, now);
      flushMessages(session, playerId);
      if (now - session.lastSaveAt > TIMING.saveEveryTicks * 50) saveSession(playerId);
      active.push({ playerId, session });
    } catch (error) {
      reportError("tick:player", error);
    }
  }

  try {
    if (tickCount % 4 === 0) tickSpawns(active, now);
    tickMobs(active, now);
  } catch (error) {
    reportError("tick:mobs", error);
  }
};

function villageDone() {
  try {
    return villageStatus().done;
  } catch (_) {
    return true;
  }
}

/** Régénération de vie hors combat et de stamina selon l'état. */
function regenTick(playerId, session, now) {
  const dt = Math.max(0, Math.min(1000, now - (session.lastRegenAt || now)));
  session.lastRegenAt = now;
  if (dt <= 0) return;
  // Potions de régénération : soignent même en combat, contrairement à la
  // régénération naturelle ci-dessous.
  try {
    applyRegenBuffs(playerId, session, dt, now);
  } catch (error) {
    reportError("tick:regenBuff", error);
  }
  const inCombat = isInCombat(session.lastCombatAt, now);
  if (!inCombat && !session.dead) {
    const heal = (session.stats.maxHealth * 0.012 * dt) / 1000;
    if (session.vitals.health < session.vitals.maxHealth) {
      session.vitals.health = Math.min(session.vitals.maxHealth, session.vitals.health + heal);
      if (hasApi("setHealth") && tickCount % 10 === 0) {
        try {
          api.setHealth(playerId, Math.max(1, Math.round(session.vitals.health)));
        } catch (_) {}
      }
    }
  }
  const gain = staminaRegen(session.vitals, {
    inCombat,
    dtMs: dt,
    sinceSpendMs: now - (session.lastSpendAt || 0),
  });
  if (gain > 0) {
    session.vitals.stamina = Math.min(session.vitals.maxStamina, session.vitals.stamina + gain);
  }
  if (session.dead && now - session.lastRegenAt > 3000) {
    // Filet de sécurité : un joueur mort sans demande de respawn revit au bout de
    // trois secondes, pour ne jamais rester bloqué par un callback manquant.
    revivePlayer(playerId, session);
  }
}

/* ------------------------------------------------- possibilité de test hors jeu --- */

doPeriodicSave = () => {
  try {
    saveAll();
  } catch (error) {
    reportError("doPeriodicSave", error);
  }
};

onClose = () => {
  try {
    saveAll();
    despawnNpcs();
    despawnAll();
  } catch (error) {
    reportError("onClose", error);
  }
};

/*
 * Surface publique pour les Code Blocks du monde et pour les tests.
 * Une seule entrée, peu de fonctions : tout le reste est interne.
 */
globalThis.Eldoria = {
  version: GAME.version,
  stats: (playerId) => {
    const session = getSession(playerId);
    if (!session) return null;
    return {
      level: session.character.level,
      xp: session.character.xp,
      health: session.vitals.health,
      maxHealth: session.vitals.maxHealth,
      stamina: Math.round(session.vitals.stamina),
      money: session.character.money,
      region: session.region,
    };
  },
  sidebar: (playerId) => {
    const session = getSession(playerId);
    return session ? buildSidebar(session) : null;
  },
  giveXp: (playerId, amount) => {
    const session = getSession(playerId);
    return session ? addXp(playerId, session, amount) : null;
  },
  giveMoney: (playerId, amount) => {
    const session = getSession(playerId);
    if (!session) return null;
    addMoney(session, amount);
    return session.character.money;
  },
  sessionCount,
  pendingTimers: pendingCount,
};
