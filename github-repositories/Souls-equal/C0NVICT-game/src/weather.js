const ADMIN_NAMES = [
  "C0NVICT", "Ocelote", "Killford", "_Enderlium_", "Tridentify",
  "_OcLw_","_Flora_the_Alchemist_"];

let selections = {};
let playerLastWeather = {};
let tickCounter = 0;

function normalizeRect(p1, p2) {
    let min = [Math.min(p1[0], p2[0]), Math.min(p1[1], p2[1]), Math.min(p1[2], p2[2])];
    let max = [Math.max(p1[0], p2[0]), Math.max(p1[1], p2[1]), Math.max(p1[2], p2[2])];
    return [min, max];
}

function getRegions(dbKey) {
    let regionsStr = api.getLobbyDbValue(dbKey);
    if (!regionsStr) return [];
    try {
        let regions = JSON.parse(regionsStr);
        return Array.isArray(regions) ? regions : [];
    } catch (e) {
        return [];
    }
}

function isPlayerInRegion(pos, regions) {
    if (!pos || !regions) return false;
    for (let rect of regions) {
        if (!rect || !rect[0] || !rect[1]) continue;
        if (api.isInsideRect(pos, rect[0], rect[1], true)) return true;
    }
    return false;
}


function applyScreenEffect(playerId, type) {
    if (playerId == null) return;

    if (type === "sand") {

        api.setClientOption(playerId, "fogColourOverride", "#EECBAD");
        api.setClientOption(playerId, "fogChunkDistanceOverride", 0.2);
        api.setClientOption(playerId, "cameraTint", [0.93, 0.80, 0.68, 0.4]);

        api.setClientOption(playerId, "skyBox", {
            type: "earth",
            vertexTint: [0.93, 0.80, 0.68]
        });

    } else if (type === "snow") {

        api.setClientOption(playerId, "fogColourOverride", "#FFFFFF");
        api.setClientOption(playerId, "fogChunkDistanceOverride", 0.2);
        api.setClientOption(playerId, "cameraTint", [0.8, 0.9, 1.0, 0.3]);

        api.setClientOption(playerId, "skyBox", {
            type: "earth",
            vertexTint: [0.8, 0.9, 1.0]
        });

    } else {

        api.setClientOption(playerId, "fogColourOverride", "#000000");
        api.setClientOption(playerId, "fogChunkDistanceOverride", 0.6);

        api.setClientOptionToDefault(playerId, "cameraTint");

        api.setClientOption(playerId, "skyBox", {
            type: "earth",
            vertexTint: [1, 1, 0]
        });
    }
}



function createSandstorm(playerId) {
    let pos = api.getPosition(playerId);
    if (!pos) return;
    let [x, y, z] = pos;
    y += 1;
    api.playParticleEffect({
        dir1: [1, 1, 1], dir2: [-1, -1, -1],
        pos1: [x - 50, y - 20, z - 50], pos2: [x + 50, y + 80, z + 50],
        texture: "square_particle",
        minLifeTime: 10, maxLifeTime: 20,
        minEmitPower: 2, maxEmitPower: 2,
        minSize: 0.25, maxSize: 0.35,
        manualEmitCount: 50,
        gravity: [0, -1.7, 0],
        colorGradients: [{ timeFraction: 0, minColor: [238, 203, 173, 1], maxColor: [194, 178, 128, 1] }],
        velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
        blendMode: 1
    });
}

function createSnowstorm(playerId) {
    let pos = api.getPosition(playerId);
    if (!pos) return;
    let [x, y, z] = pos;
    y += 1;
    api.playParticleEffect({
        dir1: [1, 1, 1], dir2: [-1, -1, -1],
        pos1: [x - 50, y - 20, z - 50], pos2: [x + 50, y + 80, z + 50],
        texture: "square_particle",
        minLifeTime: 10, maxLifeTime: 20,
        minEmitPower: 2, maxEmitPower: 2,
        minSize: 0.25, maxSize: 0.35,
        manualEmitCount: 50,
        gravity: [0, -1.0, 0],
        colorGradients: [{ timeFraction: 0, minColor: [255, 255, 255, 1], maxColor: [230, 230, 230, 1] }],
        velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
        blendMode: 1
    });
}

function saveWeatherRegion(playerId, weatherType) {
    let sel = selections[playerId];
    if (!sel || !sel.pos1 || !sel.pos2) {
        api.sendMessage(playerId, "Error: You must select both Pos1 and Pos2 with the Weather Stick first!", { color: "red" });
        return;
    }
    let rect = normalizeRect(sel.pos1, sel.pos2);
    let dbKey = weatherType === "snow" ? "snow_regions" : "sandstorm_regions";
    let regions = getRegions(dbKey);
    regions.push(rect);
    api.setLobbyDbValue(dbKey, JSON.stringify(regions));
    let weatherName = weatherType === "snow" ? "Snow" : "Sandstorm";
    api.sendMessage(playerId, weatherName + " region saved: " + rect[0].join(",") + " -> " + rect[1].join(","), { color: "gold" });
    delete selections[playerId];
}

export function weatherOnPlayerJoin(playerId) {
    let name = api.getEntityName(playerId);
    playerLastWeather[playerId] = "none";
    if (ADMIN_NAMES.includes(name)) {
        api.sendMessage(playerId, "Weather Admin: Type /stick to get the Weather Stick.", { color: "gold" });
        api.sendMessage(playerId, "Left click: Pos1 | Right click: Pos2", { color: "yellow" });
        api.sendMessage(playerId, "Commands: /sandstorm | /snow | /clearregions", { color: "yellow" });
    }
}

export function weatherOnPlayerClick(playerId, wasAltClick, x, y, z, block, targetEId) {
    let name = api.getEntityName(playerId);
    if (!ADMIN_NAMES.includes(name)) return;
    if (wasAltClick === true) return;
    if (x === undefined || y === undefined || z === undefined) return;
    let held = api.getHeldItem(playerId);
    if (!held || held.name !== "Stick" || !held.attributes || held.attributes.customDisplayName !== "Weather Stick") return;
    let pos = [Math.floor(x), Math.floor(y), Math.floor(z)];
    if (!selections[playerId]) selections[playerId] = {};
    selections[playerId].pos1 = pos;
    api.sendMessage(playerId, "Selected Pos1: " + pos.join(", "), { color: "lime" });
}

export function weatherOnPlayerAttemptAltAction(playerId, x, y, z, block, targetEId) {
    let name = api.getEntityName(playerId);
    if (!ADMIN_NAMES.includes(name)) return;
    if (x === undefined || y === undefined || z === undefined) return;
    let held = api.getHeldItem(playerId);
    if (!held || held.name !== "Stick" || !held.attributes || held.attributes.customDisplayName !== "Weather Stick") return;
    let pos = [Math.floor(x), Math.floor(y), Math.floor(z)];
    if (!selections[playerId]) selections[playerId] = {};
    selections[playerId].pos2 = pos;
    api.sendMessage(playerId, "Selected Pos2: " + pos.join(", "), { color: "aqua" });
    return "preventAction";
}

export function weatherPlayerCommand(playerId, command) {
    let name = api.getEntityName(playerId);
    if (!ADMIN_NAMES.includes(name)) return false;
    let cmd = (command || "").trim().toLowerCase().replace(/^\/+/, "");
    if (cmd === "stick") {
        api.giveItem(playerId, "Stick", 1, { customDisplayName: "Weather Stick", customDescription: "Left click: Pos1 | Right click: Pos2" });
        api.sendMessage(playerId, "You received the Weather Stick!", { color: "lime" });
        return true;
    }
    if (cmd === "sandstorm") { saveWeatherRegion(playerId, "sand"); return true; }
    if (cmd === "snow") { saveWeatherRegion(playerId, "snow"); return true; }
    if (cmd === "clearregions") {
        api.setLobbyDbValue("sandstorm_regions", "[]");
        api.setLobbyDbValue("snow_regions", "[]");
        api.broadcastMessage("Cleared all Sandstorm and Snow regions!", { color: "red" });
        return true;
    }
    return false;
}

export function weatherTick() {
    tickCounter++;
    let players = api.getPlayerIds();
    let sandRegions = getRegions("sandstorm_regions");
    let snowRegions = getRegions("snow_regions");
    let spawnParticles = tickCounter % 20 === 0;
    for (let pId of players) {
        let pos = api.getPosition(pId);
        let currentWeather = "none";
        if (isPlayerInRegion(pos, snowRegions)) currentWeather = "snow";
        else if (isPlayerInRegion(pos, sandRegions)) currentWeather = "sand";
        if (playerLastWeather[pId] !== currentWeather) {
            applyScreenEffect(pId, currentWeather);
            playerLastWeather[pId] = currentWeather;
        }
        if (spawnParticles) {
            if (currentWeather === "sand") createSandstorm(pId);
            else if (currentWeather === "snow") createSnowstorm(pId);
        }
    }
}
