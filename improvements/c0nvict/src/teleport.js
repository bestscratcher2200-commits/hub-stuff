import { setTimeout as scheduleTimeout, cancel as cancelScheduled } from "./scheduler.js";
import { isPlayerOnline } from "./state.js";

const DESTINATIONS = [
    { name: "Starter Island", pos: [-42, -173, 19] },
    { name: "Le Fort En Gres", pos: [-23.5, -173, -45.5] },
    { name: "Frosted Fables", pos: [-26.5, -173, 107.5] },
    { name: "Knight's Wraith", pos: [-56.5, -173, 169.5] },
    { name: "Pine Flat", pos: [6.5, -173, 169.5] },
    { name: "Lighthouse Hill", pos: [103.5, -173, 180.5] },
    { name: "Lincastle", pos: [161.5, -173, 90.5] },
    { name: "Jam Doughnut Volcano", pos: [57.5, -170, 96.5] },
    { name: "Golem Settlement", pos: [61.5, -173, -43.5] },
    { name: "Industria", pos: [170.5, -173, -92.5] }
];

let teleportingPlayers = {};
let teleportIndexes = {};
let pendingTeleports = {};
const teleportTimers = {};

export function selfHealWaypoints() {
    const listStr = api.getLobbyDbValue("all_waypoint_data");
    if (!listStr) return;

    let list;
    try {
        list = typeof listStr === "string" ? JSON.parse(listStr) : listStr;
    } catch (e) {
        api.log("[SelfHealWaypoints] Bad JSON:", e);
        return;
    }
    if (!Array.isArray(list)) return;

    let updated = false;

    for (let i = 0; i < list.length; i++) {
        const w = list[i];
        if (!w || !w.key || !Array.isArray(w.pos) || w.pos.length !== 3) continue;

        if (w.id && api.checkValid(w.id)) continue;

        if (w.id) {
            try { api.deleteLobbyDbValue(w.key); } catch (e) {}
        }

        const npcId = api.attemptCreateMeshEntity("Person", {
            size: 1,
            textures: { head: "portal_mage", body: "portal_mage" }
        });
        if (!npcId) {
            api.log("[SelfHealWaypoints] Failed to spawn #" + i + " at " + w.pos.join(","));
            continue;
        }

        api.setPosition(npcId, w.pos);
        api.setEntityRotation(npcId, 0, Math.PI, 0);
        api.setTargetedPlayerSettingForEveryone(npcId, "interactable", true, true);
        api.setTargetedPlayerSettingForEveryone(npcId, "interactionPrompt", "Use Waypoint", true);
        api.setTargetedPlayerSettingForEveryone(npcId, "lockHeadToBody", true, true);
        api.setTargetedPlayerSettingForEveryone(npcId, "nameTagInfo", {
            content: [{ str: "Fast Travel", style: { color: "#ff77ff", fontWeight: "bold" } }]
        }, true);

        api.setLobbyDbValue(w.key, npcId);
        w.id = npcId;
        updated = true;
        api.log("[SelfHealWaypoints] Respawned #" + i + " at " + w.pos.join(","));
    }

    if (updated) {
        api.setLobbyDbValue("all_waypoint_data", JSON.stringify(list));
    }
}

export function spawnAllWaypoints() {
    let listStr = api.getLobbyDbValue("all_waypoint_data");
    if (!listStr) return;

    let list;
    try {
        list = typeof listStr === "string" ? JSON.parse(listStr) : listStr;
    } catch (e) {
        api.log("[Waypoints] Bad JSON in all_waypoint_data:", e);
        return;
    }
    if (!Array.isArray(list)) return;

    let updated = false;

    for (let i = 0; i < list.length; i++) {
        let data = list[i];
        if (!data || !Array.isArray(data.pos) || data.pos.length !== 3) continue;

        if (data.id && api.checkValid(data.id)) {
            const cur = api.getPosition(data.id);
            const dist = Math.hypot(cur[0]-data.pos[0], cur[1]-data.pos[1], cur[2]-data.pos[2]);
            if (dist > 1) {
                api.setPosition(data.id, data.pos);
            }
            continue;
        }

        const npcId = api.attemptCreateMeshEntity("Person", {
            size: 1,
            textures: { head: "portal_mage", body: "portal_mage" }
        });

        if (npcId) {
            api.setPosition(npcId, data.pos);
            api.setEntityRotation(npcId, 0, Math.PI, 0);
            api.setTargetedPlayerSettingForEveryone(npcId, "interactable", true, true);
            api.setTargetedPlayerSettingForEveryone(npcId, "interactionPrompt", "Use Waypoint", true);
            api.setTargetedPlayerSettingForEveryone(npcId, "lockHeadToBody", true, true);
            api.setTargetedPlayerSettingForEveryone(npcId, "nameTagInfo", {
                content: [{ str: "Fast Travel", style: { color: "#ff77ff", fontWeight: "bold" } }]
            }, true);

            data.id = npcId;
            updated = true;
        }
    }

    if (updated) {
        api.setLobbyDbValue("all_waypoint_data", JSON.stringify(list));
    }
}

export function handleTeleportClick(playerId, targetEId) {
    if (!targetEId) return;

    let list;
    try {
        const listStr = api.getLobbyDbValue("all_waypoint_data");
        if (!listStr) return;
        list = typeof listStr === "string" ? JSON.parse(listStr) : listStr;
    } catch (e) { return; }
    if (!Array.isArray(list)) return;
    let isValidWaypoint = false;

    for (let data of list) {
        if (data && data.id === targetEId) {
            isValidWaypoint = true;
            break;
        }
    }

    if (!isValidWaypoint) return;

    for (const id of Object.keys(pendingTeleports)) if (pendingTeleports[id]?.playerId === playerId) delete pendingTeleports[id];
    teleportIndexes[playerId] = 0;
    showTravelMenu(playerId);
}

function showTravelMenu(playerId) {
    let idx = teleportIndexes[playerId] || 0;
    if (idx >= DESTINATIONS.length) idx = 0;

    const dest = DESTINATIONS[idx];
    const reqId = api.addUiRequest(playerId, {
        type: "standard",
        title: "Travel to " + dest.name + "?",
        acceptText: "Travel",
        denyText: "Next Island"
    }, 20000);

    pendingTeleports[reqId] = { playerId: playerId, dest: dest, index: idx };
}

export function handleTeleportResponse(playerId, uiRequestId, response) {
    const req = pendingTeleports[uiRequestId];
    if (!req || req.playerId !== playerId) return;
    delete pendingTeleports[uiRequestId];

    if (response === "accept" || response === "yes" || response === 1 || response === true) {
        startTeleport(playerId, req.dest.name, req.dest.pos);
    } else {
        teleportIndexes[playerId] = (req.index + 1) % DESTINATIONS.length;
        showTravelMenu(playerId);
    }
}

export function startTeleport(playerId, destName, destPos) {
  if (teleportTimers[playerId]) cancelScheduled(teleportTimers[playerId]);
  teleportingPlayers[playerId] = { targetPos: destPos };

  api.setClientOption(playerId, "cameraTint", [0.6, 0.2, 0.8, 0.4]);

  api.setClientOption(playerId, "middleTextUpper", [
    { str: "T R A V E L L I N G   T O\n\n", style: { color: "#ff55ff", fontSize: "1.2em", fontWeight: "bold" } },
    { str: destName, style: { color: "white", fontSize: "3em", fontWeight: "bold" } }
  ]);

  api.setClientOption(playerId, "useInventory", false);
  api.playSound(playerId, "levelup", 1, 1.5);

  teleportTimers[playerId] = scheduleTimeout(() => {
    delete teleportTimers[playerId];
    const teleport = teleportingPlayers[playerId];
    delete teleportingPlayers[playerId];
    delete teleportIndexes[playerId];
    if (!teleport || !isPlayerOnline(playerId)) return;

    let moved = false;
    try { api.setPosition(playerId, teleport.targetPos); moved = true; } catch (e) {
      try { api.sendMessage(playerId, "Travel failed. Please try again.", { color: "orange" }); } catch (e2) {}
    }
    try { api.setClientOption(playerId, "cameraTint", null); } catch (e) {}
    try { api.setClientOption(playerId, "middleTextUpper", ""); } catch (e) {}
    try { api.setClientOption(playerId, "useInventory", true); } catch (e) {}
    if (moved) try { api.playSound(playerId, "successfulBowHit", 1, 1); } catch (e) {}
  }, 3000);
}

export function cancelTeleport(playerId) {
  if (teleportTimers[playerId]) cancelScheduled(teleportTimers[playerId]);
  delete teleportTimers[playerId];
  delete teleportingPlayers[playerId];
  delete teleportIndexes[playerId];
  for (const id of Object.keys(pendingTeleports)) if (pendingTeleports[id]?.playerId === playerId) delete pendingTeleports[id];
}
