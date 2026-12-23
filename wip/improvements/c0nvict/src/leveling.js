import { playerLevel } from "./state.js";

export const LEVEL_DB_KEY = "lvl";
export const KILLS_DB_KEY = "lvlKills";

export const START_LEVEL = 1;
export const MAX_LEVEL = 999;

export const KILLS_PER_LEVEL = 10;

// Le cache de niveau est aussi l'état joueur partagé avec les nametags et le podium.
export const levelCache = playerLevel;
export const killCache = {};

const isNum = (v) => typeof v === "number" && isFinite(v);

const toLevel = (value) => {
    const n = Math.floor(Number(value));

    if (!isFinite(n) || n < START_LEVEL) {
        return START_LEVEL;
    }

    if (n > MAX_LEVEL) {
        return MAX_LEVEL;
    }

    return n;
};

const toKills = (value) => {
    const n = Math.floor(Number(value));

    if (!isFinite(n) || n < 0) {
        return 0;
    }

    return n;
};

const saveLevel = (playerId, level) => {
    api.setPlayerDbValue(playerId, LEVEL_DB_KEY, level);
};

const saveKills = (playerId, kills) => {
    api.setPlayerDbValue(playerId, KILLS_DB_KEY, kills);
};

const applyAuraOptions = (playerId) => {
    api.setClientOption(playerId, "auraPerLevel", 100);
    api.setClientOption(playerId, "maxAuraLevel", MAX_LEVEL);
};

const announceLevelUp = (playerId, level) => {
    api.sendMessage(
        playerId,
        "🎉 LEVEL UP! You are now Level " + level,
        { color: "gold" }
    );

    api.playSound(playerId, "levelup", 1, 1);
};

export const getLevel = (playerId) => {
    const cached = levelCache[playerId];

    if (isNum(cached)) {
        return cached;
    }

    return applyLevel(playerId);
};

export const applyLevel = (playerId) => {
    const stored = api.getPlayerDbValue(playerId, LEVEL_DB_KEY);
    const level = toLevel(stored);

    if (
        stored === null ||
        stored === undefined ||
        stored !== level
    ) {
        saveLevel(playerId, level);
    }

    levelCache[playerId] = level;

    return level;
};

export const getKills = (playerId) => {
    const cached = killCache[playerId];

    if (isNum(cached)) {
        return cached;
    }

    const stored = api.getPlayerDbValue(playerId, KILLS_DB_KEY);
    const kills = toKills(stored);

    if (
        stored === null ||
        stored === undefined ||
        stored !== kills
    ) {
        saveKills(playerId, kills);
    }

    killCache[playerId] = kills;

    return kills;
};

export const setLevel = (
    playerId,
    newLevel,
    announce = true,
    onLevelUpCb = null
) => {
    const level = toLevel(newLevel);

    const previous = isNum(levelCache[playerId])
        ? levelCache[playerId]
        : null;

    saveLevel(playerId, level);
    levelCache[playerId] = level;

    if (
        announce &&
        previous !== null &&
        level > previous
    ) {
        announceLevelUp(playerId, level);
    }

    if (typeof onLevelUpCb === "function") {
        onLevelUpCb(playerId, level);
    }

    return level;
};

export const addLevel = (
    playerId,
    amount = 1,
    announce = true,
    onLevelUpCb = null
) => {
    const current = getLevel(playerId);

    return setLevel(
        playerId,
        current + amount,
        announce,
        onLevelUpCb
    );
};

export const resetLevel = (
    playerId,
    onLevelUpCb = null
) => {
    api.deletePlayerDbValue(playerId, LEVEL_DB_KEY);
    api.deletePlayerDbValue(playerId, KILLS_DB_KEY);

    levelCache[playerId] = START_LEVEL;
    killCache[playerId] = 0;

    saveLevel(playerId, START_LEVEL);
    saveKills(playerId, 0);

    if (typeof onLevelUpCb === "function") {
        onLevelUpCb(playerId, START_LEVEL);
    }

    return START_LEVEL;
};

export const onPlayerJoinLeveling = (
    playerId,
    onLevelUpCb = null
) => {
    // A returning player can have changed stored progress since their last session.
    delete levelCache[playerId];
    delete killCache[playerId];
    applyAuraOptions(playerId);

    const level = applyLevel(playerId);
    getKills(playerId);

    if (typeof onLevelUpCb === "function") {
        onLevelUpCb(playerId, level);
    }

    return level;
};

export const onMobKilledLeveling = (
    playerId,
    onLevelUpCb = null
) => {
    let level = getLevel(playerId);
    let kills = getKills(playerId);

    if (level >= MAX_LEVEL) {
        return level;
    }

    kills += 1;

    if (kills >= KILLS_PER_LEVEL) {
        const levelsGained = Math.floor(
            kills / KILLS_PER_LEVEL
        );

        const maxLevelsCanGain = MAX_LEVEL - level;

        const actualLevelsGained = Math.min(
            levelsGained,
            maxLevelsCanGain
        );

        level += actualLevelsGained;

        kills -= actualLevelsGained * KILLS_PER_LEVEL;

        saveLevel(playerId, level);
        levelCache[playerId] = level;

        saveKills(playerId, kills);
        killCache[playerId] = kills;

        if (actualLevelsGained > 0) {
            announceLevelUp(playerId, level);

            if (typeof onLevelUpCb === "function") {
                onLevelUpCb(playerId, level);
            }
        }

        return level;
    }

    // Chưa đủ 1000 kills
    saveKills(playerId, kills);
    killCache[playerId] = kills;

    return level;
};
