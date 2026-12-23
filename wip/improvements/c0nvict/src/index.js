import {
  arcaneOnPlayerJoin, arcaneOnPlayerLeave, arcaneOnButton, arcaneOnShopBought,
  arcaneOnAltAction, arcaneOnClick, arcaneOnAttemptChangeBlock,
  arcaneOnWorldChangeBlock, arcaneCommand, awardSpellPoints, SP_REWARD
} from "./arcane.js";
import { castBlastBurn } from "./blast_burn.js";
import { castEarthquake } from "./earthquake.js";
import { castIcicleCrash } from "./icicle_crash.js";
import { castAstralBarrage } from "./astral_barrage.js";
import { castDrillRun } from "./drill_run.js";
import { castHurricane } from "./hurricane.js";
import { castShadowSneak } from "./shadow_sneak.js";
import { DROPPABLE_ITEMS } from "./constants.js";
import { leaderBoard, refreshLeaderboard, updateLeaderboard, addKills, addDeaths } from "./leaderboard.js";
import { setNameTag, announceJoin, announceChat } from "./nametags.js";
import { handleSpellClick } from "./spells.js";
import { setupHostileMob, onMobDamagedByPlayer, clearMobData, afterNiteArmorDamageByMob } from "./mobs.js";
import { handleShopPurchase, refreshShopAvailability } from "./shop.js";
import { applyPlayerCraftingRecipes } from "./crafting.js";
import { handlePlayerCommand } from "./commands.js";
import { setupPlayerDirectionArrows, setupMapMarkers, clearMapMarkers } from "./world.js";
import {
  onPlayerClickPet, onPlayerDamagingMeshEntityPet, onPlayerDamagingMobPet,
  onMobDamagingPlayerPet, onPlayerLeavePet, onPlayerJoinPet
} from "./pet.js";
import { onPlayerJoinLeveling, onMobKilledLeveling } from "./leveling.js";
import { onBossKilled, onBossCleanup, refreshBossNameTag, onBossDamaged } from "./bosses.js";
import {
  onTraderClick, onTraderAltAction, onTraderBought, isTraderShop,
  closeTraderShopOnPlayerToggle
} from "./trades.js";
import { startTutorial, onTutorialMobKilled } from "./tutorial.js";
import {
  handleQuestClick, handleQuestMobKilled, handleUiRequestResponded,
  loadPlayerQuestState, onPlayerLeaveQuest, spawnCrafterNPC, trackMobType
} from "./quest.js";
import { playCinematicIntro } from "./intro.js";
import { handleTeleportClick, handleTeleportResponse, cancelTeleport } from "./teleport.js";
import {
  weatherOnPlayerJoin, weatherOnPlayerClick, weatherOnPlayerAttemptAltAction,
  weatherPlayerCommand
} from "./weather.js";
import {
  dragonOnPlayerJoin, dragonOnPlayerLeave, dragonOnPlayerClick,
  dragonOnPlayerAltAction, dragonOnPlayerDamagingMeshEntity, dragonOnPlayerChat,
  dragonOnPlayerDamagingMob, dragonOnMobDamagingPlayer, dragonOnShopBought,
  dragonOnWorldSpawnMob, dragonOnMobDespawned, dragonOnClose,
  dragonOnPlayerClickUp, dragonOnPlayerJump, dragonOnPlayerUsedThrowable,
  dragonOnPlayerFinishChargingItem
} from "./Ice_Fire.js";
import { binOnPlayerAttemptAltAction, binOnUiRequestResponded } from "./bin.js";
import { initializeGame, shutdownGame, tickGame } from "./runtime.js";
import { clearPlayerUI } from "./hud.js";
import { playerMana, pkmCooldowns } from "./state.js";

const MOVES = {
  "Blast Burn": { dmg: 150, cd: 14.0, range: 18, cast: castBlastBurn },
  "Earthquake": { dmg: 100, cd: 8.0, range: 9, cast: castEarthquake },
  "Icicle Crash": { dmg: 85, cd: 6.5, range: 18, cast: castIcicleCrash },
  "Astral Barrage": { dmg: 120, cd: 10.5, range: 18, cast: castAstralBarrage },
  "Drill Run": { dmg: 80, cd: 6.0, range: 18, cast: castDrillRun },
  "Hurricane": { dmg: 110, cd: 9.0, range: 18, cast: castHurricane },
  "Shadow Sneak": { dmg: 40, cd: 3.0, range: 18, cast: castShadowSneak }
};

const setupButtons = (playerId) => {
  try {
    api.setClientOption(playerId, "customButtons", [
      { id: "shadow_sneak", icon: "Damage", keycode: "KeyM", description: "\nSneak" }
    ]);
  } catch (e) {}
};

for (const pid of api.getPlayerIds()) {
  setupButtons(pid);
}

const SPAWN_POS = [120.5, -174, 449.5];

const refreshLevelTag = (playerId) => {
    setNameTag(playerId, "online");
};

initializeGame();

const handlePlayerKilledOtherPlayer = (attackingPlayer, killedPlayer, damageDealt, withItem) => {
    addKills(attackingPlayer, 1, leaderBoard);
    addDeaths(killedPlayer, 1, leaderBoard);
};

globalThis.onPlayerJoin = (playerId, fromGameReset) => {
    setupButtons(playerId);

    refreshLeaderboard();
    onPlayerJoinPet(playerId);
    dragonOnPlayerJoin(playerId);
    arcaneOnPlayerJoin(playerId);

    setupMapMarkers(playerId);
    spawnCrafterNPC();
    loadPlayerQuestState(playerId);

    playerMana[playerId] = 100;

    onPlayerJoinLeveling(playerId, refreshLevelTag);

    updateLeaderboard(leaderBoard, playerId);

    api.setPosition(playerId, SPAWN_POS);

    applyPlayerCraftingRecipes(playerId);
    setupPlayerDirectionArrows(playerId);

    api.setItemStat(playerId, "Small Cyan Pod", "displayName", "Afterlands Key");
    api.setItemStat(playerId, "Red Wool", "displayName", "Ignited Aura");
    api.setItemStat(playerId, "Cyan Wool", "displayName", "Titan Aura");
    api.setItemStat(playerId, "Yellow Wool", "displayName", "Godly Aura");
    api.setItemStat(playerId, "Brown Wool", "displayName", "Ant Aura");
    api.setItemStat(playerId, "Light Blue Wool", "displayName", "Chilled Aura");

    api.setItemStat(playerId, "Cyan Wood Helmet", "displayName", "Afternite Helmet");
    api.setItemStat(playerId, "Cyan Wood Helmet", "description", "Forged from the inhabitors of the Afterlands.");
    api.setItemStat(playerId, "Cyan Wood Chestplate", "displayName", "Afternite Chestplate");
    api.setItemStat(playerId, "Cyan Wood Chestplate", "description", "Forged from the inhabitors of the Afterlands.");
    api.setItemStat(playerId, "Cyan Wood Gauntlets", "displayName", "Afternite Gauntlets");
    api.setItemStat(playerId, "Cyan Wood Gauntlets", "description", "Forged from the inhabitors of the Afterlands.");
    api.setItemStat(playerId, "Cyan Wood Leggings", "displayName", "Afternite Leggings");
    api.setItemStat(playerId, "Cyan Wood Leggings", "description", "Forged from the inhabitors of the Afterlands.");
    api.setItemStat(playerId, "Cyan Wood Boots", "displayName", "Afternite Boots");
    api.setItemStat(playerId, "Cyan Wood Boots", "description", "Forged from the inhabitors of the Afterlands.");

    api.setItemStat(playerId, "Purple Baked Clay", "displayName", "Harmonizer Pet Egg");
    api.setItemStat(playerId, "Cyan Baked Clay", "displayName", "Seedling Pet Egg");
    api.setItemStat(playerId, "Orange Baked Clay", "displayName", "Shrimp Pet Egg");
    api.setItemStat(playerId, "Yellow Baked Clay", "displayName", "Golem Pet Egg");
    api.setItemStat(playerId, "Light Blue Baked Clay", "displayName", "Ice Slime Pet Egg");

    api.setClientOption(playerId, "inventoryColourOverride", "#629000");
    api.setClientOption(playerId, "lightingOverride", true);
    api.setClientOption(playerId, "skyBox", { type: "earth", vertexTint: [1, 1, 0] });
    api.setClientOption(playerId, "fogChunkDistanceOverride", 0.6);
    api.setClientOption(playerId, "fogColourOverride", "#000000");
    api.setClientOption(playerId, "autoRespawn", true);
    api.setClientOption(playerId, "secsToRespawn", 2);

    api.sendMessage(playerId, "Welcome to Corrupted Isles (Version 1.04.6). Kill mobs for coins to obtain better gear.");

    setNameTag(playerId, "online");
    announceJoin(playerId);

    if (!api.getPlayerDbValue(playerId, "intro_played")) {
        playCinematicIntro(playerId);
        api.setPlayerDbValue(playerId, "intro_played", 1);
    }

    if (!api.getPlayerDbValue(playerId, "tutorial_completed")) {
        startTutorial(playerId);
    }

    weatherOnPlayerJoin(playerId);

    return null;
};

globalThis.onPlayerPressedButton = (playerId, buttonId) => {
      if (arcaneOnButton(playerId, buttonId)) return;
  if (buttonId === "shadow_sneak") {
    globalThis.castPkmMove(playerId, "Shadow Sneak");
  }
};

globalThis.castPkmMove = (casterId, rawName) => {
  const key = Object.keys(MOVES).find(k => k.toLowerCase() === String(rawName).trim().toLowerCase());
  const cfg = MOVES[key];
  if (!cfg) return false;
  const now = api.now();
  pkmCooldowns[casterId] = pkmCooldowns[casterId] || {};
  if (now < (pkmCooldowns[casterId][key] || 0)) return false;
  pkmCooldowns[casterId][key] = now + cfg.cd * 1000;
  try { api.initiateMiddleScreenBar(casterId, Math.round(cfg.cd * 1000), true); } catch (e) {}
  cfg.cast(casterId);
  return true;
};

globalThis.playerCommand = (playerId, command) => {
  if (weatherPlayerCommand(playerId, command)) return true;
      if (arcaneCommand(playerId, command)) return true;

  const cmd = String(command || "").trim().toLowerCase().replace(/^\//, "");
  if (cmd === "getspells") {
    for (const m of Object.keys(MOVES)) api.giveItem(playerId, "Stick", 1, { customDisplayName: m, customDescription: "Right-click to cast" });
    return true;
  }
  return handlePlayerCommand(playerId, command);
};

globalThis.onPlayerAttemptAltAction = (playerId, x, y, z, block, targetEId) => {

  const weatherResult = weatherOnPlayerAttemptAltAction(playerId, x, y, z, block, targetEId);
  if (weatherResult === "preventAction") return "preventAction";
      if (arcaneOnAltAction(playerId)) return "preventAction";

  const held = api.getHeldItem(playerId);
  if (held && held.attributes && held.attributes.customDisplayName) {
    const name = held.attributes.customDisplayName;
    const exists = Object.keys(MOVES).some(k => k.toLowerCase() === String(name).trim().toLowerCase());
    if (exists) {
      globalThis.castPkmMove(playerId, name);
      return "preventAction";
    }
  }

  if (binOnPlayerAttemptAltAction(playerId, x, y, z, block, targetEId)) {
    return "preventAction";
  }
};

globalThis.onPlayerLeave = (playerId, serverIsShuttingDown) => {
    onPlayerLeaveQuest(playerId);
    onPlayerLeavePet(playerId);
    dragonOnPlayerLeave(playerId);
    arcaneOnPlayerLeave(playerId);
    clearMapMarkers(playerId);
    cancelTeleport(playerId);
    clearPlayerUI(playerId);
};

globalThis.onPlayerChat = (playerId, message, channelName) => {
    if (dragonOnPlayerChat(playerId, message) === false) return false;
    announceChat(playerId, message);
    return null;
};

globalThis.onPlayerDamagingMeshEntity = (playerId, damagedId, damageDealt, withItem) => {
    onPlayerDamagingMeshEntityPet(playerId, damagedId, damageDealt, withItem);
    dragonOnPlayerDamagingMeshEntity(playerId, damagedId);
};

globalThis.onPlayerDamagingOtherPlayer = (attackingPlayer, damagedPlayer, damageDealt, withItem, bodyPartHit, damagerDbId) => {
    return "preventDamage";
};

globalThis.onMobKilledPlayer = (attackingMob, killedPlayer, damageDealt, withItem) => {
    addDeaths(killedPlayer, 1, leaderBoard);
};

globalThis.onPlayerKilledMob = (playerId, mobId, damageDealt, withItem) => {
        if (onBossKilled(playerId, mobId, damageDealt, withItem)) {
        awardSpellPoints(playerId, SP_REWARD.boss);
        return;
    }
    awardSpellPoints(playerId, SP_REWARD.mob);
    if (onBossKilled(playerId, mobId, damageDealt, withItem)) return;

    api.addCustomKillfeedMessage({ eId: playerId }, { name: "Hostile Mob" }, withItem);
    addKills(playerId, 1, leaderBoard);

    onMobKilledLeveling(playerId, refreshLevelTag);

    onTutorialMobKilled(playerId);
    handleQuestMobKilled(playerId, mobId);
};

globalThis.onPlayerKilledOtherPlayer = (attackingPlayer, killedPlayer, damageDealt, withItem) => {
    handlePlayerKilledOtherPlayer(attackingPlayer, killedPlayer, damageDealt, withItem);
};

globalThis.onPlayerBoughtShopItem = (playerId, categoryKey, itemKey, item, userInput) => {
        if (arcaneOnShopBought(playerId, categoryKey, itemKey, item, userInput)) return "preventPurchase";
    if (dragonOnShopBought(playerId, categoryKey, itemKey)) return "preventPurchase";


    if (isTraderShop(categoryKey)) {
        onTraderBought(playerId, categoryKey, itemKey);
        return "preventPurchase";
    }
    handleShopPurchase(playerId, categoryKey, itemKey);
};

globalThis.onInventoryUpdated = (playerId) => {
    refreshShopAvailability(playerId);
};
globalThis.onPlayerAttemptChangeBlock = (playerId, x, y, z, fromBlock, toBlock) => {
    return arcaneOnAttemptChangeBlock(playerId, x, y, z, fromBlock, toBlock);
};
globalThis.onWorldChangeBlock = (x, y, z, fromBlock, toBlock, initiatorDbId, extraInfo) => {
        arcaneOnWorldChangeBlock(x, y, z, fromBlock, toBlock);
    if (extraInfo && extraInfo.cause === "Explosion") return "preventChange";
};

globalThis.onPlayerDropItem = (playerId, x, y, z, itemName, itemAmount, fromIdx) => {
    if (DROPPABLE_ITEMS.has(itemName) || itemName.includes(" Potion")) return;
    return "preventDrop";
};

globalThis.onPlayerClick = (playerId, wasAltClick, x, y, z, block, targetEId) => {
    weatherOnPlayerClick(playerId, wasAltClick, x, y, z, block, targetEId);
    dragonOnPlayerClick(playerId, wasAltClick, x, y, z, block, targetEId);
    onPlayerClickPet(playerId, wasAltClick);
    handleSpellClick(playerId);
    onTraderClick(playerId, wasAltClick, x, y, z, block, targetEId);
    handleQuestClick(playerId, targetEId);
    handleTeleportClick(playerId, targetEId);
        arcaneOnClick(playerId, wasAltClick);
};

globalThis.onPlayerAltAction = (playerId, x, y, z, block, targetEId) => {
    dragonOnPlayerAltAction(playerId);
    onTraderAltAction(playerId, x, y, z, block, targetEId);
};

globalThis.onPlayerToggledShopMenu = (playerId, isOpen) => {
    closeTraderShopOnPlayerToggle(playerId, isOpen);
};

globalThis.onWorldSpawnMob = (mobId, mobType, x, y, z, mobHerdId, playSoundOnSpawn) => {
    setupHostileMob(mobId, mobType);
    trackMobType(mobId, mobType);
    dragonOnWorldSpawnMob(mobId, mobType);
};

globalThis.onPlayerDamagingMob = (playerId, mobId, damageDealt, withItem, damagerDbId) => {
    dragonOnPlayerDamagingMob(playerId, mobId);
    onMobDamagedByPlayer(mobId);
    onPlayerDamagingMobPet(playerId, mobId);
    refreshBossNameTag(mobId);

    var reduced = onBossDamaged(playerId, mobId, damageDealt, withItem);
    if (reduced !== undefined) return reduced;
};

globalThis.onMobDespawned = (mobId) => {
    clearMobData(mobId);
    dragonOnMobDespawned(mobId);
};

globalThis.tick = tickGame;

globalThis.onMobDamagingPlayer = (attackingMob, damagedPlayer, damageDealt, withItem) => {
    onMobDamagingPlayerPet(attackingMob, damagedPlayer);
    dragonOnMobDamagingPlayer(attackingMob, damagedPlayer);
    return afterNiteArmorDamageByMob(attackingMob, damagedPlayer, damageDealt, withItem);
};

globalThis.onPlayerAttemptOpenChest = (playerId, x, y, z, isMoonstoneChest, isIronChest) => {

};

globalThis.onPlayerMoveInvenItem = (playerId, fromIdx, toStartIdx, toEndIdx, amt) => {

};

globalThis.onUiRequestResponded = (playerId, uiRequestId, response) => {
    binOnUiRequestResponded(playerId, uiRequestId, response);
    handleUiRequestResponded(playerId, uiRequestId, response);
    handleTeleportResponse(playerId, uiRequestId, response);
};

const _abc_spawn_ = [2.75, -174, 3.71];

globalThis.onAttemptKillPlayer = (killedPlayer, attackingLifeform) => {
    const attackerType = api.getEntityType(attackingLifeform);

    let withItem = "Unknown";
    const damageDealt = api.getHealth(killedPlayer);

    if (attackerType === "Player") {
        const heldItem = api.getHeldItem(attackingLifeform);

        if (heldItem && heldItem.name) {
            withItem = heldItem.name;
        }

        handlePlayerKilledOtherPlayer(
            attackingLifeform,
            killedPlayer,
            damageDealt,
            withItem
        );
    } else {
        globalThis.onMobKilledPlayer(
            attackingLifeform,
            killedPlayer,
            damageDealt,
            withItem
        );
    }

    api.setPosition(killedPlayer, _abc_spawn_);
    api.setHealth(killedPlayer, 100, killedPlayer, true);

    api.sendFlyingMiddleMessage(
        killedPlayer,
        [
            {
                str: "You died",
                style: {
                    color: "#ff3322",
                    fontSize: "3em"
                }
            }
        ],
        0,
        500
    );

    return "preventDeath";
};

globalThis.onClose = (serverIsShuttingDown) => {
    onBossCleanup();
    dragonOnClose();
    shutdownGame();
};

api.setCallbackValueFallback("onAttemptKillPlayer", "preventDeath");

globalThis.onPlayerClickUp = (playerId, wasAltClick) => {
    dragonOnPlayerClickUp(playerId, wasAltClick);
};

globalThis.onPlayerJump = (playerId) => {
    dragonOnPlayerJump(playerId);
};

globalThis.onPlayerUsedThrowable = (playerId, throwableName, throwableEId) => {
    dragonOnPlayerUsedThrowable(playerId, throwableName, throwableEId);
};

globalThis.onPlayerFinishChargingItem = (playerId, used, itemName, duration) => {
    dragonOnPlayerFinishChargingItem(playerId, used, itemName, duration);
};
