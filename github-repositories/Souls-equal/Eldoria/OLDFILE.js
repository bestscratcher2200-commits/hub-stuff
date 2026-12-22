const ADMINS = ["1tsReallyChewiez", "K4miNoK4mi"];
const CHOICE_MS = 300000;
const PRESTIGE_QUESTS = 25;
const ROLL_PRICE = 1500;
const NPC_POSITIONS = [[0, 10, 0], [2, 10, 0], [4, 10, 0], [6, 10, 0], [8, 10, 0]];

const MODES = {
    peaceful: { name: "Peaceful", color: "#66ff99", factor: 0.5, cooldown: 1.5, price: 1.25, keep: true, pvp: false },
    normal: { name: "Normal", color: "white", factor: 1, cooldown: 1, price: 1, keep: true, pvp: true },
    hard: { name: "Hard", color: "#ff9933", factor: 2, cooldown: 0.75, price: 0.75, keep: false, pvp: true },
    hardcore: { name: "Hardcore", color: "#ff3333", factor: 3, cooldown: 0.5, price: 0.5, keep: false, pvp: true }
};

const TITLES = [
    { name: "Prestiged", color: "#C0C0C0" },
    { name: "Apex Legend", color: "#55FFFF" },
    { name: "Eternal", color: "#CC66FF" },
    { name: "Overseer", color: "#FF9933" },
    { name: "Overlord", color: "#FF3333" }
];

const RANKS = [
    { min: 10000, name: "Legend", color: "#ff6666" },
    { min: 5000, name: "Master", color: "#ff80bb" },
    { min: 2500, name: "Elite", color: "#cc66ff" },
    { min: 1000, name: "Assassin", color: "#66bcff" },
    { min: 500, name: "Hunter", color: "#66ffff" },
    { min: 100, name: "Novice", color: "#b3ff66" },
    { min: 0, name: "Rookie", color: "white" }
];

const QUESTS = [
    { item: "Stone", amount: 5, xp: 150 },
    { item: "Iron Ore", amount: 3, xp: 300 },
    { item: "Coal", amount: 5, xp: 200 },
    { item: "Gold Ore", amount: 2, xp: 400 },
    { item: "Moonstone", amount: 1, xp: 500 }
];

const CLASSES = {
    Warrior: { weight: 50, color: "#FF4500", effects: ["Damage", "Haste", "Speed"] },
    Archer: { weight: 45, color: "#32CD32", effects: ["Damage Reduction", "Damage"],
        item: "Blue Seeking Paintball Explosive Item", ability: "Boost Team", description: "Boost nearby guild members." },
    Mage: { weight: 35, color: "#1E90FF", effects: ["Jump Boost", "Speed"],
        item: "Purple Paintball Explosive Item", ability: "Frost Nova", description: "Freeze nearby enemies." },
    Cleric: { weight: 25, color: "#FFD700", effects: ["Health Regen", "Damage Reduction"],
        item: "Lime Quick Paintball Explosive Item", ability: "Health Burst", description: "Heal nearby players." },
    Rogue: { weight: 20, color: "#9966FF", effects: ["Speed", "Jump Boost"],
        item: "Black Sticky Paintball Explosive Item", ability: "Smoke Bomb", description: "Brief invisibility." },
    Juggernaut: { weight: 15, color: "#aaaaaa", effects: ["Damage", "Damage Reduction", "Slowness"] },
    Reaper: { weight: 5, color: "#8855aa", effects: ["Damage Reduction", "Damage"],
        item: "Stone Hoe", ability: "Scythe", description: "Poison on hit." }
};
const classNames = Object.keys(CLASSES);
const sessions = {};
const scheduled = {};
let ticks = 0;

function later(delayTicks, action) {
    const due = ticks + Math.max(1, delayTicks);
    if (!scheduled[due]) scheduled[due] = [];
    scheduled[due].push(action);
}

function optional(action) {
    try { action(); } catch (error) { api.log("[Albion Horizon] " + error); }
}

function text(str, color = "white", bold = false, fontSize = "14px") {
    return { str, style: { color, fontWeight: bold ? "bold" : "normal", fontSize } };
}

function msg(id, message, color = "#55ffff") {
    api.sendMessage(id, [text(message, color)]);
}

function announce(message, color = "gold") {
    api.broadcastMessage([text(message, color, true)]);
}

function isAdmin(id) {
    const name = api.getEntityName(id).toLowerCase();
    return ADMINS.some(admin => admin.toLowerCase() === name);
}

function findPlayer(name) {
    return api.getPlayerIds().find(id => api.getEntityName(id).toLowerCase() === name.toLowerCase());
}

function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
}

function number(value, maximum = 999999999999) {
    return Math.min(maximum, Math.max(0, parseInt(value, 10) || 0));
}

function modeKey(input) {
    const key = String(input || "").toLowerCase();
    if (key === "peace" || key === "easy") return "peaceful";
    if (key === "standard" || key === "default") return "normal";
    if (key === "hc") return "hardcore";
    return Object.keys(MODES).includes(key) ? key : null;
}

function mode(data) {
    return MODES[data.mode] || MODES.normal;
}

function levelCap(data) { return 100 + data.prestige * 10; }
function multiplier(data) { return mode(data).factor * (1 + data.prestige / 10); }
function reward(data, base) { return Math.round(base * multiplier(data)); }
function rollPrice(data) { return Math.round(ROLL_PRICE * mode(data).price); }

function newCharacter() {
    return {
        kills: 0, deaths: 0, completed: 0, class: "None", level: 1, points: 0,
        skills: [0, 0, 0], bounty: 0, xp: 0, gType: "None", gName: "", rank: 0,
        owned: [], mode: "unchosen", modeTimeLeft: CHOICE_MS, prestige: 0, title: "", sidebar: "on"
    };
}

function parsePData(raw) {
    if (raw == null || raw === "") return newCharacter();
    const fields = String(raw).split("|");
    if (fields.length < 13 || fields.length > 18) throw Error("Unexpected AlbionData format; save preserved");
    const data = newCharacter();
    data.kills = number(fields[0]);
    data.deaths = number(fields[1]);
    data.completed = number(fields[2]);
    data.class = classNames.includes(fields[3]) ? fields[3] : "None";
    data.level = Math.max(1, number(fields[4]));
    data.points = number(fields[5]);
    const skills = fields[6].split(",");
    data.skills = data.skills.map((value, index) => number(skills[index], 5));
    data.bounty = number(fields[7]);
    data.xp = number(fields[8]);
    data.gName = fields[10] === "None" ? "" : fields[10];
    if (data.gName) {
        data.gType = fields[9] || "Guild";
        data.rank = number(fields[11], 5);
    }
    data.owned = fields[12].split(",").filter(name => classNames.includes(name));
    if (data.class !== "None" && !data.owned.includes(data.class)) data.owned.push(data.class);
    data.modeTimeLeft = fields[13] === "unchosen" ? number(fields[14], CHOICE_MS) : 0;
    data.mode = data.modeTimeLeft ? "unchosen" : modeKey(fields[13]) || "normal";
    data.prestige = number(fields[15], TITLES.length);
    data.title = fields[16] || "";
    data.sidebar = fields[17] === "off" ? "off" : "on";
    return data;
}

function getPData(id) {
    if (!sessions[id]) {
        const data = parsePData(api.getPlayerDbValue(id, "AlbionData"));
        sessions[id] = {
            data, started: Date.now(), reminder: 0, invites: {}, requests: {},
            skipped: number(api.getPlayerDbValue(id, "AlbionSkipped")), lastUse: 0, roll: null
        };
    }
    return sessions[id].data;
}

function remaining(id) {
    const session = sessions[id];
    return Math.max(0, session.data.modeTimeLeft - Math.max(0, Date.now() - session.started));
}

function save(id) {
    const data = getPData(id);
    const fields = [
        data.kills, data.deaths, data.completed, data.class, data.level, data.points,
        data.skills.join(","), data.bounty, data.xp, data.gType, data.gName, data.rank,
        data.owned.join(",") || "None", data.mode, remaining(id), data.prestige, data.title, data.sidebar
    ];
    api.setPlayerDbValue(id, "AlbionData", fields.join("|"));
}

function showMode(id) {
    const data = getPData(id);
    return data.mode === "unchosen" ? "Choose: " + Math.ceil(remaining(id) / 1000) + "s" : mode(data).name;
}

function sidebar(id) {
    const data = getPData(id);
    if (data.sidebar === "off") return api.setClientOption(id, "RightInfoText", []);
    const rank = RANKS.find(entry => data.bounty >= entry.min);
    const cap = levelCap(data);
    const progress = data.level >= cap ? "MAX" : `${data.xp}/${data.level * 300}`;
    api.setClientOption(id, "RightInfoText", [
        text("  ⚔ Albion Horizon ⚔\n", "#FFD700", true, "22px"),
        text("━━━━━━ ♛ ━━━━━━\n", "gold"),
        text(`Level ${data.level}/${cap}  |  XP ${progress}\n`),
        text(`Mode: ${showMode(id)}\n`, mode(data).color, true),
        text(`Prestige P${data.prestige}  |  Rewards ×${+multiplier(data).toFixed(2)}\n`, "#dda0ff"),
        text(`Destiny: ${data.class}\n`),
        text(`Learning Points: ${data.points}\n\n`, "cyan"),
        text(`Kills: ${data.kills}  |  Deaths: ${data.deaths}\n`, "#ff8888"),
        text(`Bounty: ${data.bounty} [${rank.name}]\n`, "gold"),
        text(`Guild: ${data.gName || "None"}\n`, "#40e0d0"),
        text(`Completed quests: ${data.completed}\n`, "#66ff66"),
        text(`Online: ${api.getPlayerIds().length}\n`, "cyan"),
        text("━━━━━━ ✧ ━━━━━━\nOwner: Horizon  •  v2.1.0", "gold")
    ]);
}

function refresh(id) {
    const data = getPData(id);
    const rank = RANKS.find(entry => data.bounty >= entry.min);
    const content = [text(`[${rank.name}] `, "gold", true, "38px"),
        text(`[${data.mode === "unchosen" ? "CHOOSE MODE" : mode(data).name.toUpperCase()}] `, mode(data).color, true, "38px")];
    if (isAdmin(id)) content.push(text("[ADMIN] ", "#ff4444", true, "38px"));
    content.push(text(api.getEntityName(id), "#d3e0f5", false, "38px"), text(` [${data.kills} Kills]`, "salmon", false, "38px"));
    api.setTargetedPlayerSettingForEveryone(id, "nameTagInfo", {
        content, subtitle: [text(`Guild: ${data.gName || "None"}`, "turquoise"), text(` | Deaths: ${data.deaths}`, "salmon")]
    }, true);
    api.setTargetedPlayerSettingForEveryone(id, "lobbyLeaderboardValues", {
        level: String(data.level), prestige: String(data.prestige), guild: data.gName || "None",
        bounty: String(data.bounty), quests: String(data.completed)
    }, true);
    api.setTargetedPlayerSettingForEveryone(id, "colorInLobbyLeaderboard", rank.color, true);
    sidebar(id);
}

function commit(id) {
    save(id);
    refresh(id);
}

function chooseMode(id, input) {
    const data = getPData(id);
    if (data.mode !== "unchosen") return msg(id, "Already locked: " + mode(data).name, "orange");
    const expired = remaining(id) === 0;
    const key = expired ? "normal" : modeKey(input);
    if (!key) return msg(id, "!setmode <peaceful|normal|hard|hardcore>", "orange");
    data.mode = key;
    data.modeTimeLeft = 0;
    commit(id);
    refreshNpcs(id);
    msg(id, (expired ? "Time expired. " : "") + "Difficulty locked: " + mode(data).name, mode(data).color);
    if (key === "hardcore") announce(api.getEntityName(id) + " began a one-life Hardcore run!", "#ff3333");
}

function updateChoice(id) {
    const session = sessions[id];
    if (session.data.mode !== "unchosen") return;
    const left = remaining(id);
    if (!left) return chooseMode(id, "normal");
    const stage = left <= 10000 ? 3 : left <= 60000 ? 2 : 1;
    if (stage > session.reminder) {
        session.reminder = stage;
        msg(id, `${showMode(id)} online. Compare !modes then !setmode <mode>. Default: Normal. Hardcore resets your run on death!`, stage === 3 ? "red" : "gold");
    }
    if (ticks % 400 === 0) save(id);
}

function grant(id, baseXp, baseBounty) {
    const data = getPData(id);
    const xp = reward(data, baseXp);
    const bounty = reward(data, baseBounty);
    const previous = data.level;
    data.xp += xp;
    data.bounty += bounty;
    while (data.level < levelCap(data) && data.xp >= data.level * 300) {
        data.xp -= data.level * 300;
        data.level++;
        data.points++;
    }
    commit(id);
    if (previous !== data.level) {
        announce(`${api.getEntityName(id)} reached Level ${data.level}!`);
        api.playSound(id, "levelup", 1, 1);
    }
    return `+${xp} XP / +${bounty} Bounty`;
}

function setSkipped(id, count) {
    api.setPlayerDbValue(id, "AlbionSkipped", count);
    sessions[id].skipped = count;
}

function questCommand(id, command) {
    const data = getPData(id);
    const skipped = sessions[id].skipped;
    const quest = QUESTS[(data.completed + skipped) % QUESTS.length];
    const required = `${quest.amount}x ${quest.item}`;
    if (command === "quest") return msg(id, `Collect ${required}: ${reward(data, quest.xp)} XP + ${reward(data, 50)} Bounty.`);
    if (command === "abandon") {
        if (data.bounty < 50) return msg(id, "You need 50 Bounty.", "orange");
        data.bounty -= 50;
        setSkipped(id, skipped + 1);
        commit(id);
        return msg(id, "Quest skipped (-50 Bounty). Use !quest.");
    }
    const available = api.getInventoryItemAmount(id, quest.item);
    if (available >= 0 && available < quest.amount) return msg(id, "Required: " + required, "orange");
    api.removeItemName(id, quest.item, quest.amount);
    data.completed++;
    msg(id, "Quest complete! " + grant(id, quest.xp, 50), "#55ff55");
    api.playSound(id, "pop", 1, 1);
}

function prestige(id, confirm) {
    const data = getPData(id);
    const title = TITLES[data.prestige];
    if (!title) return msg(id, "Maximum Prestige reached!");
    const progress = `P${data.prestige + 1} [${title.name}]: Level ${data.level}/${levelCap(data)}, quests ${data.completed}/${PRESTIGE_QUESTS}.`;
    if (confirm !== "confirm") return msg(id, progress + "\n!prestige confirm resets level, XP, Bounty, quests, destinies and skills. Keep inventory, guild, mode and K/D. +10% base rewards, +10 level cap.");
    if (data.level < levelCap(data) || data.completed < PRESTIGE_QUESTS) return msg(id, progress, "orange");
    const fresh = newCharacter();
    for (const key of ["kills", "deaths", "gType", "gName", "rank", "mode", "modeTimeLeft", "sidebar"]) fresh[key] = data[key];
    fresh.prestige = data.prestige + 1;
    fresh.points = fresh.prestige;
    fresh.title = title.name;
    resetRun(id, fresh);
    announce(`${api.getEntityName(id)} reached P${fresh.prestige} and unlocked [${title.name}]!`, title.color);
    api.playSound(id, "levelup", 1, 0.7);
}

function titleCommand(id, input) {
    const data = getPData(id);
    const name = input.replace(/_/g, " ").toLowerCase();
    if (["off", "none", "clear"].includes(name)) data.title = "";
    else {
        const title = TITLES.slice(0, data.prestige).find(entry => entry.name.toLowerCase() === name);
        if (!title) return msg(id, "Choose an unlocked title with !titles.", "orange");
        data.title = title.name;
    }
    save(id);
    msg(id, "Title: " + (data.title || "None"));
}

function guildKey(name) { return "AlbionGuild:" + name.toLowerCase(); }

function readGuild(name) {
    const raw = api.getLobbyDbValue(guildKey(name));
    return raw ? JSON.parse(raw) : null;
}

function writeGuild(name, version, generation = 0) {
    const guild = { name, version, generation };
    api.setLobbyDbValue(guildKey(name), JSON.stringify(guild));
    return guild;
}

function setGuild(id, guild, rank) {
    const data = getPData(id);
    data.gName = guild ? guild.name : "";
    data.gType = guild ? "Guild" : "None";
    data.rank = rank;
    sessions[id].requests = {};
    sessions[id].invites = {};
    api.setPlayerDbValue(id, "AlbionGuildVersion", guild ? guild.version : "");
    commit(id);
}

function syncGuild(id) {
    const data = getPData(id);
    if (!data.gName) return;
    const guild = readGuild(data.gName) || writeGuild(data.gName, "legacy");
    const version = api.getPlayerDbValue(id, "AlbionGuildVersion") || "legacy";
    if (!guild.version || version !== guild.version) setGuild(id, null, 0);
    else data.gName = guild.name;
}

function disband(id) {
    const name = getPData(id).gName;
    const guild = readGuild(name);
    writeGuild(name, "", guild ? guild.generation : 0);
    for (const player of api.getPlayerIds()) {
        if (getPData(player).gName === name) setGuild(player, null, 0);
    }
    announce(name + " has been disbanded.", "#ff5555");
}

function guildCommand(id, command, args) {
    const data = getPData(id);
    const name = args.join(" ");
    const session = sessions[id];
    const accepting = command === "accept" && (args[0] || "").toLowerCase() === "invite";
    if (command === "ranks") return msg(id, "5 Leader • 4 Co-Leader • 3 Officer • 2 Veteran • 1 Member");
    if (command === "create" || command === "request" || accepting) {
        if (data.gName) return msg(id, "Leave your current guild first.");
        const wanted = accepting ? args.slice(1).join(" ") : name;
        if (wanted.length < 3 || wanted.length > 32 || wanted.includes("|") || wanted.toLowerCase() === "none") {
            return msg(id, "Use a guild name of 3–32 characters without |.", "orange");
        }
        const guild = readGuild(wanted);
        if (command === "create") {
            if (guild && guild.version) return msg(id, "Name taken.");
            const generation = number(guild && guild.generation) + 1;
            setGuild(id, writeGuild(wanted, "v" + generation, generation), 5);
            return announce(api.getEntityName(id) + " founded " + wanted + "!");
        }
        if (!guild || !guild.version) return msg(id, "Guild not found.");
        const key = guildKey(wanted);
        if (accepting) {
            if (session.invites[key] !== guild.version) return msg(id, "No valid invitation.");
            setGuild(id, guild, 1);
            return announce(api.getEntityName(id) + " joined " + guild.name + "!");
        }
        if (session.requests[key] === guild.version) return msg(id, "Already pending.");
        session.requests[key] = guild.version;
        for (const player of api.getPlayerIds()) {
            const member = getPData(player);
            if (member.gName === guild.name && member.rank >= 3) msg(player, "Join request: !accept " + api.getEntityName(id));
        }
        return msg(id, "Request sent to " + guild.name);
    }
    if (!data.gName) return msg(id, "You are not in a guild.");
    if (command === "leave") {
        if (data.rank === 5) return msg(id, "Transfer leadership or !disband first.");
        setGuild(id, null, 0);
        return msg(id, "You left your guild.");
    }
    if (command === "disband") return data.rank === 5 ? disband(id) : msg(id, "Leader only.");
    if (data.rank < 3) return msg(id, "Officer rank required.");
    const target = findPlayer(args[0] || "");
    if (target == null || target === id) return msg(id, "Choose another online player.");
    const other = getPData(target);
    if (command === "rank") {
        const rank = Number(args[1]);
        if (![1, 2, 3, 4, 5].includes(rank)) return msg(id, "!rank <player> <1-5>");
        if (data.rank < 4 || other.gName !== data.gName || other.rank >= data.rank || (rank >= data.rank && data.rank < 5)) {
            return msg(id, "You cannot assign that rank.");
        }
        if (rank === 5) {
            data.rank = 4;
            commit(id);
            announce(`${api.getEntityName(target)} now leads ${data.gName}!`);
        }
        other.rank = rank;
        commit(target);
        msg(target, "New rank: " + rank);
        return msg(id, "Rank updated.");
    }
    if (other.gName) return msg(id, "Already in a guild.");
    const guild = readGuild(data.gName);
    if (!guild || !guild.version) return msg(id, "Guild not found.");
    const key = guildKey(data.gName);
    if (command === "invite") {
        sessions[target].invites[key] = guild.version;
        msg(target, "Invitation: !accept invite " + data.gName, "gold");
        return msg(id, "Invitation sent.");
    }
    if (sessions[target].requests[key] !== guild.version) return msg(id, "No pending request.");
    setGuild(target, guild, 1);
    msg(target, "You joined " + data.gName);
    msg(id, "Request accepted.");
}

const INVENTORY_SIZE = 46;
const CLASS_EFFECTS = ["Damage", "Damage Reduction", "Slowness", "Haste", "Speed", "Health Regen", "Jump Boost"];

function itemLabel(item) {
    return item && item.attributes && item.attributes.customDisplayName;
}

function ensureEffects(id) {
    const data = getPData(id);
    const destiny = CLASSES[data.class];
    if (!destiny) return;
    const current = api.getEffects(id);
    destiny.effects.forEach((effect, index) => {
        if (!current.includes(effect)) api.applyEffect(id, effect, null, { inbuiltLevel: 1 + data.skills[index] });
    });
}

function classAppearance(id, name) {
    const giant = name === "Juggernaut";
    const reaper = name === "Reaper";
    const scale = giant ? [1.4, 1.4, 1.4] : [1, 1, 1];
    api.scalePlayerMeshNodes(id, { TorsoNode: scale, LegLeftMesh: scale, LegRightMesh: scale });
    api.setTargetedPlayerSettingForEveryone(id, "overlayColour", reaper ? "#000000" : null, true);
    api.updateEntityNodeMeshAttachment(id, "TorsoNode", reaper ? "BloxdBlock" : null,
        { blockName: "Stone Hoe", size: 0.7 }, [0, 0.2, -0.2], [0, 0, -0.25]);
    api.updateEntityNodeMeshAttachment(id, "HeadMesh", giant ? "BloxdBlock" : null,
        { blockName: "Bone Antlers", size: 0.4 }, [0, 1, 0], [0, 0, 0]);
}

function applyClassStats(id) {
    const data = getPData(id);
    const destiny = CLASSES[data.class];
    for (const effect of CLASS_EFFECTS) api.removeEffect(id, effect);
    ensureEffects(id);
    let preferredSlot = -1;
    for (let slot = 0; slot < INVENTORY_SIZE; slot++) {
        const item = api.getItemSlot(id, slot);
        const label = itemLabel(item);
        if (!label || !classNames.some(name => CLASSES[name].ability === label && CLASSES[name].item === item.name)) continue;
        if (preferredSlot < 0) preferredSlot = slot;
        api.setItemSlot(id, slot, "Air");
    }
    if (destiny && destiny.item) {
        const attributes = {
            customDisplayName: destiny.ability, customDescription: destiny.description,
            customAttributes: { enchantmentTier: "Tier " + (data.skills[2] + (data.class === "Archer" ? 1 : 0)) }
        };
        if (preferredSlot >= 0) api.setItemSlot(id, preferredSlot, destiny.item, 1, attributes);
        else if (!api.giveItem(id, destiny.item, 1, attributes)) msg(id, "Free a slot and reselect your destiny.", "orange");
    }
    optional(() => classAppearance(id, data.class));
}

function equip(id, name) {
    const data = getPData(id);
    if (!data.owned.includes(name)) data.owned.push(name);
    data.class = name;
    commit(id);
    applyClassStats(id);
    msg(id, "Destiny: " + name, CLASSES[name].color);
}

const NPC_NAMES = ["Roll Class", "Select Class", "Skill Node 1", "Skill Node 2", "Skill Node 3"];
const NPC_HINTS = ["Unlock destiny", "Cycle owned destinies", "Upgrade effect 1", "Upgrade effect 2", "Upgrade third skill"];
const npcs = {};
const configured = [];
let spawnAttempts = 0;

function npcTag(id, mesh, title, subtitle, color) {
    api.setOtherEntitySetting(id, mesh, "nameTagInfo", {
        content: [text(title, color, true, "70px")], subtitle: [text(subtitle, "white", false, "35px")], backgroundColor: "#00000000"
    });
}

function showNpc(id, mesh) {
    const npc = npcs[mesh];
    const hint = npc.index === 0 ? `Unlock destiny • ${rollPrice(getPData(id))} Bounty` : NPC_HINTS[npc.index] || "Interact";
    api.setOtherEntitySetting(id, mesh, "canAttack", true);
    npcTag(id, mesh, npc.name, hint, npc.index === 0 ? "#ff5555" : npc.index === 1 ? "cyan" : "#55ff55");
}

function refreshNpcs(id) {
    for (const mesh of Object.keys(npcs)) showNpc(id, mesh);
}

function spawnNpc(name, pos) {
    const textures = { head: "trader_black", torso: "trader", arm_left: "trader", arm_right: "trader", leg_left: "trader", leg_right: "trader" };
    const mesh = api.attemptCreateMeshEntity("Person", { size: 1, pose: "standing", textures, autoRotate: false, meshOffset: [0, -0.9, 0] }, name);
    if (mesh == null) return null;
    api.setPosition(mesh, pos);
    npcs[mesh] = { name, pos, index: NPC_NAMES.indexOf(name) };
    for (const id of api.getPlayerIds()) optional(() => showNpc(id, mesh));
    return mesh;
}

function spawnConfiguredNpcs(replace = false) {
    spawnAttempts++;
    NPC_NAMES.forEach((name, index) => {
        const mesh = configured[index];
        if (npcs[mesh] && !replace) return;
        if (npcs[mesh]) {
            api.deleteMeshEntity(mesh);
            delete npcs[mesh];
        }
        configured[index] = spawnNpc(name, NPC_POSITIONS[index]);
    });
}

function randomClass() {
    let draw = Math.random() * classNames.reduce((sum, name) => sum + CLASSES[name].weight, 0);
    for (const name of classNames) {
        draw -= CLASSES[name].weight;
        if (draw < 0) return name;
    }
    return classNames[0];
}

function rollDestiny(id, mesh) {
    const session = sessions[id];
    const data = session.data;
    const price = rollPrice(data);
    if (data.bounty < price) return msg(id, `You need ${price} Bounty.`, "orange");
    const name = randomClass();
    const duplicate = data.owned.includes(name);
    data.bounty -= price;
    if (duplicate) data.bounty += 500;
    else {
        data.owned.push(name);
        data.class = name;
    }
    save(id);
    const roll = { mesh };
    session.roll = roll;
    for (let step = 0; step <= 6; step++) {
        later(1 + step * 4, () => {
            if (sessions[id] !== session || session.roll !== roll) return;
            if (step < 6) {
                if (npcs[mesh]) npcTag(id, mesh, "Unlocking...", pick(classNames), "white");
                return api.playSound(id, "bd", 1, 1);
            }
            session.roll = null;
            if (!duplicate && api.isAlive(id)) applyClassStats(id);
            refresh(id);
            msg(id, duplicate ? `Duplicate ${name}! +500 Bounty returned.` : "Unlocked: " + name, CLASSES[name].color);
            if (npcs[mesh]) showNpc(id, mesh);
            api.playSound(id, "levelup", 1, 1);
        });
    }
}

function upgrade(id, index) {
    const data = getPData(id);
    const cost = data.skills[index] + 1;
    if (cost > 5) return msg(id, "Skill already at maximum.");
    if (data.points < cost) return msg(id, `Need ${cost} Learning Points.`, "orange");
    data.points -= cost;
    data.skills[index]++;
    commit(id);
    if (data.class !== "None") applyClassStats(id);
    msg(id, `Skill ${index + 1}: ${cost}/5`);
    api.playSound(id, "levelup", 1, 1.2);
}

function distance(start, end) {
    return Math.sqrt((end[0] - start[0]) ** 2 + (end[1] - start[1]) ** 2 + (end[2] - start[2]) ** 2);
}

function aim(start, end, dir, range) {
    return ((end[0] - start[0]) * dir[0] + (end[1] - start[1]) * dir[1] + (end[2] - start[2]) * dir[2]) / range;
}

function lookedAtNpc(id) {
    const facing = api.getPlayerFacingInfo(id);
    if (!facing || !facing.dir) return null;
    const pos = api.getPosition(id);
    let best = 0.92;
    let target = null;
    for (const mesh of Object.keys(npcs)) {
        const end = npcs[mesh].pos;
        const range = distance(pos, end);
        if (range < 0.2 || range > 8) continue;
        const score = aim(pos, end, facing.dir, range);
        if (score > best) {
            best = score;
            target = mesh;
        }
    }
    return target;
}

function interact(id, mesh) {
    const npc = npcs[mesh];
    if (!npc || distance(api.getPosition(id), npc.pos) > 8) return false;
    const data = getPData(id);
    const session = sessions[id];
    const now = Date.now();
    const repeated = session.lastUse > 0 && now - session.lastUse < 350;
    session.lastUse = now;
    if (repeated || session.roll || !api.isAlive(id)) return true;
    if (npc.index === 0) rollDestiny(id, mesh);
    else if (npc.index === 1) {
        if (!data.owned.length) msg(id, "Unlock a destiny first.");
        else equip(id, data.owned[(data.owned.indexOf(data.class) + 1) % data.owned.length]);
    } else if (npc.index >= 2) upgrade(id, npc.index - 2);
    else msg(id, npc.name);
    return true;
}

onPlayerDamagingMeshEntity = function(id, mesh) {
    if (interact(id, mesh)) return "preventDamage";
};

onPlayerBreakMeshEntity = function(id, mesh) {
    if (interact(id, mesh)) return "preventBreak";
};

onPlayerClick = function(id, alt, posX, posY, posZ, block, target) {
    if (target != null) interact(id, target);
};

onTouchscreenActionButton = function(id, down) {
    if (down) interact(id, lookedAtNpc(id));
};

const summons = {};

function canFight(attacker, victim) {
    return mode(getPData(attacker)).pvp && mode(getPData(victim)).pvp;
}

function particles(pos, color, count, smoke = false) {
    optional(() => api.playParticleEffect({
        pos1: pos, pos2: [pos[0], pos[1] + 2, pos[2]], dir1: [-1, -1, -1], dir2: [1, 1, 1],
        texture: smoke ? "square_particle" : "glint", minLifeTime: 0.4, maxLifeTime: 1,
        minEmitPower: 2, maxEmitPower: 6, minSize: 0.2, maxSize: smoke ? 3 : 0.6,
        manualEmitCount: count, gravity: [0, -2, 0], blendMode: 1,
        colorGradients: [{ timeFraction: 0, minColor: color, maxColor: color }],
        velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }]
    }));
}

function nearby(id, radius, action) {
    const center = api.getPosition(id);
    for (const target of api.getPlayerIds()) {
        if (api.isAlive(target) && distance(center, api.getPosition(target)) <= radius) action(target);
    }
}

function castHook(id, pos) {
    const facing = api.getPlayerFacingInfo(id);
    if (!facing || !facing.dir) return false;
    const players = api.getPlayerIds().filter(target => target !== id && canFight(id, target));
    let closest = null;
    let limit = 20;
    for (const target of players.concat(api.getMobIds())) {
        if (summons[target] === id || !api.isAlive(target)) continue;
        const end = api.getPosition(target);
        const range = distance(pos, end);
        if (range > 0.5 && range < limit && aim(pos, end, facing.dir, range) >= 0.7) {
            closest = target;
            limit = range;
        }
    }
    if (closest == null) return false;
    const end = api.getPosition(closest);
    const speed = 1.8 / Math.max(0.2, distance([pos[0], pos[1] + 0.6, pos[2]], end));
    api.setVelocity(closest, (pos[0] - end[0]) * speed, (pos[1] + 0.6 - end[1]) * speed, (pos[2] - end[2]) * speed);
    api.applyHealthChange(closest, -160, id);
    api.playSound(id, "teleport3", 1, 1);
}

const SPELLS = {
    "Voidpiercer Bow": {
        cooldown: 10000, effect: "voidpiercer_cd", icon: "Diamond Bow",
        cast(id) {
            api.applyEffect(id, "voidpiercer", 3000, { icon: "Diamond Bow", displayName: "Voidpierce On" });
            api.playSound(id, "sweep2", 1, 1);
        }
    },
    "Necromancer Staff": {
        cooldown: 10000, effect: "necromancercd", icon: "Knight Heart",
        cast(id, pos) {
            const mob = api.attemptSpawnMob("Draugr Knight", pos[0], pos[1], pos[2]);
            if (mob == null) return false;
            summons[mob] = id;
            api.setMobSetting(mob, "ownerDbId", api.getPlayerDbId(id));
            api.setMobSetting(mob, "name", api.getEntityName(id) + "'s Knight");
            api.playSound(id, "sweep2", 1, 1);
        }
    },
    "Enderchain Hook": { cooldown: 6000, effect: "ender_hook_cd", icon: "Carbon Rod", cast: castHook },
    "Boost Team": {
        cooldown: 60000, effect: "Boost Delay", destiny: "Archer",
        cast(id, pos) {
            const guild = getPData(id).gName;
            if (!guild) {
                msg(id, "Join a guild first.");
                return false;
            }
            particles(pos, [100, 150, 255, 1], 35);
            nearby(id, 25, target => {
                if (getPData(target).gName !== guild) return;
                api.applyEffect(target, "Damage", 10000, { inbuiltLevel: 2 });
                api.applyEffect(target, "Damage Reduction", 10000, { inbuiltLevel: 2 });
                api.playSound(target, "levelup", 1, 1.5);
            });
        }
    },
    "Smoke Bomb": {
        cooldown: 20000, destiny: "Rogue",
        cast(id, pos) {
            particles(pos, [40, 40, 40, 1], 100, true);
            api.applyEffect(id, "Invisible", 5000, { inbuiltLevel: 1 });
        }
    },
    "Health Burst": {
        cooldown: 30000, destiny: "Cleric",
        cast(id, pos) {
            particles(pos, [80, 255, 80, 1], 50);
            nearby(id, 15, target => {
                api.applyEffect(target, "Health Regen", 5000, { inbuiltLevel: 3 });
                api.playSound(target, "pop", 1, 1);
            });
        }
    },
    "Frost Nova": {
        cooldown: 15000, destiny: "Mage",
        cast(id, pos, skill) {
            particles(pos, [140, 220, 255, 1], 60);
            api.playSound(id, "glass1", 1, 0.8);
            nearby(id, 8 + skill * 2, target => {
                if (target === id || !canFight(id, target)) return;
                api.applyEffect(target, "Slowness", 4000, { inbuiltLevel: 2 + skill });
                api.applyHealthChange(target, -80 - skill * 20, id);
                api.playSound(target, "glass1", 1, 1.2);
            });
        }
    }
};

function useSpell(id) {
    const held = api.getHeldItem(id);
    const name = itemLabel(held);
    if (!Object.keys(SPELLS).includes(name)) return;
    const spell = SPELLS[name];
    const data = getPData(id);
    const session = sessions[id];
    const now = Date.now();
    if (session.roll || !api.isAlive(id) || now - (session.lastSpell || 0) < 50) return "preventAction";
    session.lastSpell = now;
    if (spell.destiny && (data.class !== spell.destiny || CLASSES[data.class].item !== held.name)) return "preventAction";
    const effect = spell.effect || name + " Delay";
    if (api.getEffects(id).includes(effect)) return "preventAction";
    const skill = data.skills[2];
    const base = spell.cooldown - (name === "Frost Nova" ? skill * 1000 : 0);
    if (spell.cast(id, api.getPosition(id), skill) !== false) {
        api.applyEffect(id, effect, Math.max(500, Math.round(base * mode(data).cooldown)), {
            icon: spell.icon || held.name, displayName: name + " CD"
        });
    }
    return "preventAction";
}

onPlayerAttemptAltAction = function(id, posX, posY, posZ, block, target) {
    if (interact(id, target == null ? lookedAtNpc(id) : target)) return "preventAction";
    return useSpell(id);
};

onPlayerDamagingOtherPlayer = function(attacker, victim) {
    if (!canFight(attacker, victim)) {
        const session = sessions[attacker];
        if (Date.now() - (session.warned || 0) > 2000) {
            session.warned = Date.now();
            msg(attacker, "Peaceful mode disables PvP.", "yellow");
        }
        return "preventDamage";
    }
    const data = getPData(attacker);
    if (data.class === "Reaper" && itemLabel(api.getHeldItem(attacker)) === "Scythe") {
        api.applyEffect(victim, "Poison", 5000, { inbuiltLevel: 1 + data.skills[2] });
        api.playSound(victim, "hit", 1, 0.5);
        particles(api.getPosition(victim), [30, 30, 30, 1], 15);
    }
    if (data.class === "Warrior" && Math.random() < 0.1 + data.skills[0] * 0.05) {
        api.applyEffect(attacker, "Health Regen", 2000, { inbuiltLevel: 2 });
    }
};

onPlayerDamagingMob = function(id, mob, damage) {
    if (summons[mob] === id) return "preventDamage";
    return Math.max(1, damage / mode(getPData(id)).factor);
};

onMobDamagingPlayer = function(mob, id, damage) {
    const owner = summons[mob];
    if (owner != null && (owner === id || !sessions[owner] || !canFight(owner, id))) return "preventDamage";
    return Math.max(1, damage * mode(getPData(id)).factor);
};

onPlayerKilledMob = function(id, mob) {
    if (summons[mob] != null) {
        delete summons[mob];
        return;
    }
    msg(id, "Mob defeated: " + grant(id, 25, 5), "#aaaaaa");
};

onEntityDeleted = function(entity) {
    delete summons[entity];
    if (npcs[entity]) {
        delete npcs[entity];
        spawnAttempts = 0;
    }
};

function resetRun(id, fresh) {
    const session = sessions[id];
    if (fresh.mode === "unchosen" && fresh.prestige > session.data.prestige) fresh.modeTimeLeft = remaining(id);
    session.roll = null;
    session.data = fresh;
    session.reminder = 0;
    session.started = Date.now();
    setSkipped(id, 0);
    commit(id);
    applyClassStats(id);
    refreshNpcs(id);
    updateChoice(id);
}

function hardcoreDeath(id) {
    const data = getPData(id);
    const fresh = newCharacter();
    for (const key of ["gType", "gName", "rank", "prestige", "title", "sidebar"]) fresh[key] = data[key];
    api.clearInventory(id);
    const chest = api.getMoonstoneChestItems(id) || [];
    chest.forEach((item, index) => {
        if (item) api.setMoonstoneChestItemSlot(id, index, "Air");
    });
    resetRun(id, fresh);
    announce(api.getEntityName(id) + " lost their Hardcore run!", "#ff3333");
    msg(id, "Progress, inventory and Moonstone chest reset. Guild, Prestige and title kept.", "#ff5555");
}

function stashInventory(id) {
    const items = [];
    for (let slot = 0; slot < INVENTORY_SIZE; slot++) {
        const item = api.getItemSlot(id, slot);
        if (item) items.push({ slot, item });
    }
    sessions[id].stash = items;
    for (const entry of items) api.setItemSlot(id, entry.slot, "Air");
}

function restoreInventory(id) {
    const session = sessions[id];
    if (!session.stash) return;
    for (const entry of session.stash) {
        const item = entry.item;
        api.setItemSlot(id, entry.slot, item.name, item.amount, item.attributes);
    }
    session.stash = null;
}

onAttemptKillPlayer = function(id, attacker) {
    const data = getPData(id);
    const session = sessions[id];
    if (session.death) return;
    session.death = { keep: mode(data).keep, hardcore: data.mode === "hardcore" };
    if (session.death.hardcore) return hardcoreDeath(id);
    if (session.death.keep && attacker == null) stashInventory(id);
    data.deaths++;
    commit(id);
};

function keepOnDeath(id) {
    const data = getPData(id);
    const death = sessions[id].death;
    return (death ? death.keep : mode(data).keep) ? "keepInventory" : undefined;
}

onMobKilledPlayer = function(mob, id) { return keepOnDeath(id); };

onPlayerKilledOtherPlayer = function(attacker, victim) {
    const keep = keepOnDeath(victim);
    optional(() => {
        const data = getPData(victim);
        data.bounty = Math.max(0, data.bounty - 10);
        commit(victim);
        if (attacker == null || attacker === victim) return;
        getPData(attacker).kills++;
        msg(attacker, `Defeated ${api.getEntityName(victim)}: ` + grant(attacker, 50, 25));
    });
    return keep;
};

function checkRespawn(id) {
    const session = sessions[id];
    if (!session.death || !api.isAlive(id)) return;
    restoreInventory(id);
    session.death = null;
    if (session.data.class !== "None") applyClassStats(id);
}

const ITEMS_STATS = {
    "Wood Sword": { name: "Basic Sword", type: "Weapon", durability: 50 },
    "Wood Axe": { name: "Basic Axe", type: "Tool", durability: 45 },
    "Wood Pickaxe": { name: "Basic Pickaxe", type: "Tool", durability: 50 }
};
const RESPAWN_TICKS = { "Messy Stone": 400, "Iron Ore": 800, "Maple Log": 500 };

function itemStats(name) {
    const stats = ITEMS_STATS[name];
    return { Type: stats.type, Tier: "1", Rarity: "Common", Value: "15$", Durability: stats.durability };
}

function describe(stats) {
    return ["Type", "Tier", "Rarity", "Value", "Durability"].map(key => key + ": " + stats[key]).join("\n");
}

function setItemsStats(id) {
    for (const name of Object.keys(ITEMS_STATS)) {
        api.setItemStat(id, name, "displayName", ITEMS_STATS[name].name);
        api.setItemStat(id, name, "description", [describe(itemStats(name))]);
    }
    api.setItemStat(id, "Wood Axe", "ttb", 100);
}

function giveItem(id, name) {
    if (!ITEMS_STATS[name]) return msg(id, "Unknown item: " + name, "red");
    const stats = itemStats(name);
    return api.giveItem(id, name, 1, { customAttributes: stats, customDescription: describe(stats) });
}

function updateDurability(id, held, stats) {
    const slot = api.getSelectedInventorySlotI(id);
    stats.Durability = Number(stats.Durability) - 1;
    if (stats.Durability <= 0) return api.setItemSlot(id, slot, "Air");
    const attributes = held.attributes || {};
    attributes.customAttributes = stats;
    attributes.customDescription = describe(stats);
    api.setItemSlot(id, slot, held.name, held.amount, attributes);
}

function placeResource(pos, block, tier) {
    api.setBlock(pos[0], pos[1], pos[2], block);
    const data = block === "Maple Log" ? { treeTier: tier } : { blockTier: tier };
    api.setBlockData(pos[0], pos[1], pos[2], data);
}

function treeLeaves(pos, remove) {
    for (let height = 2; height <= 7; height++) {
        for (let offsetX = -1; offsetX <= 1; offsetX++) {
            for (let offsetZ = -1; offsetZ <= 1; offsetZ++) {
                const radius = Math.abs(offsetX) + Math.abs(offsetZ);
                if (radius > (height < 4 ? 2 : height < 6 ? 1 : 0)) continue;
                const blockX = pos[0] + offsetX;
                const blockY = pos[1] + height;
                const blockZ = pos[2] + offsetZ;
                const current = api.getBlock(blockX, blockY, blockZ);
                if (current === (remove ? "Maple Leaves" : "Air")) {
                    api.setBlock(blockX, blockY, blockZ, remove ? "Air" : "Maple Leaves");
                }
            }
        }
    }
}

function spawnTree(pos, tier = 1) {
    const base = [pos[0], pos[1] + 1, pos[2]];
    placeResource(base, "Maple Log", tier);
    placeResource([pos[0], pos[1] + 2, pos[2]], "Maple Log", tier);
    treeLeaves(base, false);
}

function spawnRock(pos, tier = 1, block = "Messy Stone") {
    const offsets = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
    placeResource([pos[0], pos[1] + 1, pos[2]], block, tier);
    placeResource([pos[0], pos[1] + 2, pos[2]], block, tier);
    for (let index = 0; index < 5; index++) {
        const offset = offsets.splice(Math.floor(Math.random() * offsets.length), 1)[0];
        placeResource([pos[0] + offset[0], pos[1] + 1, pos[2] + offset[1]], block, tier);
    }
}

function harvestTree(blockX, blockY, blockZ, tier) {
    const baseY = api.getBlock(blockX, blockY - 1, blockZ) === "Maple Log" ? blockY - 1 : blockY;
    treeLeaves([blockX, baseY, blockZ], true);
    api.setBlock(blockX, baseY, blockZ, "Bedrock");
    api.setBlock(blockX, baseY + 1, blockZ, "Bedrock");
    later(RESPAWN_TICKS["Maple Log"], () => {
        if (api.getBlock(blockX, baseY, blockZ) === "Bedrock" && api.getBlock(blockX, baseY + 1, blockZ) === "Bedrock") {
            spawnTree([blockX, baseY - 1, blockZ], tier);
        }
    });
}

onPlayerChangeBlock = function(id, blockX, blockY, blockZ, from, to) {
    if (to !== "Air" || !RESPAWN_TICKS[from] || api.getPlayerGamemode(id) === "creative") return;
    const tree = from === "Maple Log";
    const metadata = api.getBlockData(blockX, blockY, blockZ) || {};
    const tier = tree ? metadata.treeTier : metadata.blockTier;
    const held = api.getHeldItem(id);
    if (tier == null || !held || !held.name.includes(tree ? "Axe" : "Pickaxe")) return "preventChange";
    let stats = held.attributes && held.attributes.customAttributes;
    if ((!stats || !stats.Type) && ITEMS_STATS[held.name]) stats = itemStats(held.name);
    if (!stats || stats.Type !== "Tool" || !(Number(stats.Tier) >= tier) || !(stats.Durability > 0)) return "preventChange";
    if (tree) harvestTree(blockX, blockY, blockZ, tier);
    else {
        api.setBlock(blockX, blockY, blockZ, "Bedrock");
        later(RESPAWN_TICKS[from], () => {
            if (api.getBlock(blockX, blockY, blockZ) === "Bedrock") placeResource([blockX, blockY, blockZ], from, tier);
        });
    }
    const base = tree ? 18 : 1 + Math.round(Math.random() * 3);
    api.giveItem(id, from, Math.max(1, reward(getPData(id), base)));
    updateDurability(id, held, stats);
    return "preventDrop";
};

const HELP = {
    guild: "!create <name> • !request <name> • !leave • !ranks\nOfficer+: !invite <player> • !accept <player>\nPlayer: !accept invite <guild>\nCo-Leader+: !rank <player> <1-5> • Leader: !disband",
    quests: "!quest — current objective\n!complete — turn in items\n!abandon — skip for 50 Bounty (no completion credit)",
    modes: "!modes • !setmode <peaceful|normal|hard|hardcore>\nChoose once in your first five online minutes. Default: Normal. Hardcore resets your run, inventory and Moonstone chest, not guild, Prestige or title.",
    prestige: "!prestige — requirements • !prestige confirm — reset run\n!titles • !title <title> • !title off",
    sidebar: "!sidebar — toggle • !sidebar on • !sidebar off",
    admin: "!setlevel <player> <level> • !setdestiny <player> <class>\n!addbounty / !removebounty <player> <amount>\n!tpa <player> • !wipe <player>\n!spawnnpc <1-5|name> • !spawnroll • !spawnselect • !spawnskill <1-3> • !spawnnpcs • !cmdcheck\n" + classNames.join(", ")
};

function showHelp(id, topic) {
    if (topic === "titles") topic = "prestige";
    if (topic === "admin" && !isAdmin(id)) return msg(id, "Admins only.", "red");
    if (Object.keys(HELP).includes(topic)) return msg(id, HELP[topic]);
    api.sendMessage(id, [
        text("── ALBION HORIZON ──\n", "gold", true),
        text("!stats • !top • !admins • !sidebar\n!modes • !setmode <mode>\n!quest • !complete • !abandon\n!prestige • !titles • !title <title>\n", "cyan"),
        text("!help <guild|quests|modes|prestige|titles|sidebar>\n"),
        text(isAdmin(id) ? "!help admin\n" : "", "#ff5555"),
        text("Interact with the traders to unlock destinies and upgrade skills.", "#cccccc")
    ]);
}

function showModes(id) {
    const lines = [text("── DIFFICULTY ──\n", "gold", true)];
    for (const key of Object.keys(MODES)) {
        const info = MODES[key];
        const rules = key === "hardcore" ? "One life, run + inventory + chest reset" : info.keep ? "Keep items" : "Drop items";
        lines.push(text(info.name + " — ", info.color, true),
            text(`${info.pvp ? "PvP" : "No PvP"}. ${rules}. XP/loot and mob damage/toughness ×${info.factor}, cooldown ×${info.cooldown}, price ×${info.price}.\n`));
    }
    lines.push(text(`Current: ${showMode(id)} • !setmode <mode>`, "cyan"));
    api.sendMessage(id, lines);
}

function showStats(id) {
    const data = getPData(id);
    msg(id, [
        `${api.getEntityName(id)} • ${showMode(id)} • P${data.prestige} • Level ${data.level}/${levelCap(data)}`,
        `XP: ${data.xp} • Rewards: ×${+multiplier(data).toFixed(2)} • Title: ${data.title || "None"}`,
        `Destiny: ${data.class} • Skills: ${data.skills.join("/")} • Points: ${data.points}`,
        `Bounty: ${data.bounty} • K/D: ${data.kills}/${data.deaths} • Quests: ${data.completed}`,
        `Guild: ${data.gName || "None"} • Rank: ${data.rank}`
    ].join("\n"));
}

function showTop(id) {
    const players = api.getPlayerIds().map(player => ({ name: api.getEntityName(player), data: getPData(player) }));
    players.sort((first, second) => second.data.prestige - first.data.prestige ||
        second.data.level - first.data.level || second.data.bounty - first.data.bounty);
    const lines = [text("── TOP PLAYERS ──\n", "gold", true)];
    players.slice(0, 3).forEach((player, index) => {
        const data = player.data;
        lines.push(text(`${index + 1}. ${player.name} — P${data.prestige} Lv.${data.level} (${data.bounty} Bounty)\n`, ["gold", "silver", "#cd7f32"][index]));
    });
    api.sendMessage(id, lines);
}

function showTitles(id) {
    const data = getPData(id);
    const lines = [text(`Equipped: ${data.title || "None"}\n`, "gold", true)];
    TITLES.forEach((title, index) => {
        const available = index < data.prestige;
        lines.push(text(`[${available ? "Unlocked" : "Locked P" + (index + 1)}] ${title.name}\n`, available ? title.color : "#999999"));
    });
    lines.push(text("!title <title> or !title off", "cyan"));
    api.sendMessage(id, lines);
}

function toggleSidebar(id, state) {
    const data = getPData(id);
    if (state && state !== "on" && state !== "off") return msg(id, HELP.sidebar);
    data.sidebar = state || (data.sidebar === "off" ? "on" : "off");
    save(id);
    sidebar(id);
    msg(id, "Sidebar: " + data.sidebar);
}

function spawnCommand(id, command, args) {
    if (command === "spawnnpcs") {
        spawnAttempts = 0;
        spawnConfiguredNpcs(true);
        return msg(id, `Configured NPCs: ${configured.filter(mesh => npcs[mesh]).length}/5`);
    }
    let code = (args[0] || "").toLowerCase().split("_").join("");
    if (command === "spawnroll") code = "roll";
    if (command === "spawnselect") code = "select";
    if (command === "spawnskill") {
        if (!["1", "2", "3"].includes(code)) return msg(id, "!spawnskill <1-3>");
        code = "skill" + code;
    }
    const aliases = [["1", "roll", "rollclass"], ["2", "select", "selectclass"],
        ["3", "skill1", "skillnode1"], ["4", "skill2", "skillnode2"], ["5", "skill3", "skillnode3"]];
    const index = aliases.findIndex(list => list.includes(code));
    const name = NPC_NAMES[index] || args.join(" ");
    if (!name) return msg(id, "!spawnnpc <1-5|name>");
    const mesh = spawnNpc(name, api.getPosition(id));
    msg(id, mesh == null ? "Mesh creation failed." : "Spawned: " + name);
}

function adminCommand(id, command, args) {
    if (!isAdmin(id)) return msg(id, "You do not have permission to use this command.", "red");
    if (command === "cmdcheck") {
        const checks = {
            chat: typeof onPlayerChat === "function" && typeof playerCommand === "function",
            commands: typeof dispatch === "function" && typeof guildCommand === "function",
            progression: typeof chooseMode === "function" && typeof prestige === "function",
            database: typeof api.setPlayerDbValue === "function" && typeof api.getLobbyDbValue === "function",
            scheduler: typeof tick === "function", meshes: typeof api.attemptCreateMeshEntity === "function"
        };
        return msg(id, Object.keys(checks).map(key => (checks[key] ? "PASS " : "FAIL ") + key).join("\n") + `\nNPCs: ${Object.keys(npcs).length}`);
    }
    if (command.startsWith("spawn")) return spawnCommand(id, command, args);
    const target = findPlayer(args[0] || "");
    if (target == null) return msg(id, "Player not found or offline.", "orange");
    if (command === "tpa") return api.setPosition(id, api.getPosition(target));
    const data = getPData(target);
    if (command === "wipe") {
        if (data.gName && data.rank === 5) disband(target);
        sessions[target].invites = {};
        sessions[target].requests = {};
        api.setPlayerDbValue(target, "AlbionGuildVersion", "");
        resetRun(target, newCharacter());
        msg(target, "Your character was reset by an admin.", "red");
    } else if (command === "setdestiny") {
        const name = classNames.find(entry => entry.toLowerCase() === (args[1] || "").toLowerCase());
        if (!name) return msg(id, classNames.join(", "));
        sessions[target].roll = null;
        refreshNpcs(target);
        equip(target, name);
    } else {
        const amount = Number(args[1]);
        if (!(amount > 0 && amount <= 999999999 && Math.floor(amount) === amount)) return msg(id, "Enter a positive integer.");
        if (command === "setlevel") data.level = amount;
        if (command === "addbounty") data.bounty += amount;
        if (command === "removebounty") data.bounty = Math.max(0, data.bounty - amount);
        commit(target);
        msg(target, `Admin update: Level ${data.level}, ${data.bounty} Bounty.`, "gold");
    }
    msg(id, `Updated ${api.getEntityName(target)}: !${command}`);
}

const ADMIN_COMMANDS = ["setlevel", "setdestiny", "addbounty", "removebounty", "tpa", "wipe",
    "spawnnpc", "spawnroll", "spawnselect", "spawnskill", "spawnnpcs", "cmdcheck"];
const GUILD_COMMANDS = ["create", "request", "invite", "accept", "rank", "ranks", "disband", "leave"];
const COMMANDS = {
    help: (id, args) => showHelp(id, (args[0] || "").toLowerCase()),
    modes: showModes,
    setmode: (id, args) => chooseMode(id, args[0]),
    stats: showStats,
    top: showTop,
    admins: id => msg(id, "Admin team: " + ADMINS.join(", "), "gold"),
    sidebar: (id, args) => toggleSidebar(id, (args[0] || "").toLowerCase()),
    prestige: (id, args) => prestige(id, (args[0] || "").toLowerCase()),
    titles: showTitles,
    title: (id, args) => titleCommand(id, args.join(" "))
};

function dispatch(id, input) {
    const args = input.trim().split(" ").filter(part => part.length);
    const word = (args.shift() || "").toLowerCase();
    const command = word.startsWith("!") ? word.slice(1) : word;
    if (ADMIN_COMMANDS.includes(command)) adminCommand(id, command, args);
    else if (GUILD_COMMANDS.includes(command)) guildCommand(id, command, args);
    else if (["quest", "complete", "abandon"].includes(command)) questCommand(id, command);
    else if (Object.keys(COMMANDS).includes(command)) COMMANDS[command](id, args);
    else return false;
    return true;
}

playerCommand = function(id, command) {
    if (dispatch(id, command)) return true;
};

const CHAT_COLORS = {
    purple: "#cc66ff", pink: "#ff80bb", red: "#ff6666", blue: "#66bcff", cyan: "#66ffff",
    orange: "#ffaa66", yellow: "#ffff66", aqua: "#66ffb3", green: "#66ff66", lime: "#b3ff66"
};

onPlayerChat = function(id, message) {
    if (message.startsWith("!")) {
        if (!dispatch(id, message)) msg(id, "Unknown command. Use !help.");
        return false;
    }
    const data = getPData(id);
    const color = CHAT_COLORS[api.getOtherEntitySetting(id, id, "nameColour")];
    const parts = [];
    if (isAdmin(id)) parts.push(text("[🛡 ADMIN] ", "#ff4444", true));
    if (color) parts.push(text("[⚡ Super] ", "gold"));
    if (data.gName) {
        const rank = ["", "", "V", "O", "CL", "L"][data.rank];
        if (rank) parts.push(text(`[${rank}] `, ["", "", "#55ff55", "silver", "orange", "gold"][data.rank], true));
        const icon = data.gType === "kingdom" ? "crown" : data.gType === "cult" ? "chess-rook" : "flag";
        parts.push({ icon, style: { color: "turquoise" } }, text(`[${data.gName}] `, "turquoise"));
    }
    const title = TITLES.find(entry => entry.name === data.title);
    if (title) parts.push(text(`[${title.name}] `, title.color, true));
    parts.push(text(api.getEntityName(id) + ": ", color || "#cef3ff", true), text(message));
    api.broadcastMessage(parts);
    return false;
};

const BOARD = {
    name: { displayName: "Name", sortPriority: 0 }, prestige: { displayName: "P", sortPriority: 4 },
    level: { displayName: "Lvl", sortPriority: 3 }, guild: { displayName: "Guild", sortPriority: 2 },
    bounty: { displayName: "Bounty", sortPriority: 1 }, quests: { displayName: "Quests", sortPriority: 0 }
};
const TIPS = ["Use !help for commands.", "Join a guild with !help guild.", "Check progress with !stats.",
    "Defeat players to earn Bounty.", "Unlock destinies at spawn. Prices depend on difficulty!"];
const ALERTS = ["Albion Horizon Owner flexed god-tier loot!", "The Royal Guards are watching.",
    "The Horizon Admin spawned a giant statue.", "Punch a mob and it flies 50 blocks. Classic.",
    "HORIZON SUPREMACY", "Moonstone vanished? Heretic magic!", "The Mists claim another victim...",
    "Lag again? Skill issue?", "Beware the Outlands..."];

onPlayerJoin = function(id) {
    const data = getPData(id);
    syncGuild(id);
    save(id);
    updateChoice(id);
    for (const block of Object.keys(RESPAWN_TICKS)) api.setCanChangeBlockType(id, block);
    optional(() => setItemsStats(id));
    const session = sessions[id];
    later(6, () => {
        if (sessions[id] !== session) return;
        api.setClientOption(id, "lobbyLeaderboardInfo", BOARD);
        api.setClientOption(id, "touchscreenActionButton", [text("Interact", "gold", true)]);
        optional(() => api.setClientOption(id, "headerChips", [
            { content: [text("Discord", "#5865f2", true)], showBackground: true },
            { content: [text("albionhorizon")], showBackground: true },
            { content: [text("Join Now!", "gold", true)], showBackground: false }
        ]));
        refresh(id);
        refreshNpcs(id);
        if (session.data === data && data.class !== "None" && !session.death) applyClassStats(id);
    });
};

onPlayerLeave = function(id) {
    if (!sessions[id]) return;
    restoreInventory(id);
    save(id);
    delete sessions[id];
    for (const mob of Object.keys(summons)) {
        if (summons[mob] === id) optional(() => api.despawnMob(mob));
    }
};

doPeriodicSave = function() {
    for (const id of api.getPlayerIds()) {
        if (sessions[id]) save(id);
    }
};

onClose = function() {
    for (const id of api.getPlayerIds()) {
        if (!sessions[id]) continue;
        restoreInventory(id);
        save(id);
    }
};

let sidebarCursor = 0;
tick = function() {
    ticks++;
    const tasks = scheduled[ticks];
    if (tasks) {
        delete scheduled[ticks];
        for (const action of tasks) optional(action);
    }
    if (ticks % 5 !== 0) return;
    const players = api.getPlayerIds();
    if (!players.length) return;
    if (ticks % 20 === 0 && spawnAttempts < 20 && NPC_NAMES.some((name, index) => !npcs[configured[index]])) {
        optional(() => spawnConfiguredNpcs());
    }
    for (const id of players) {
        if (!sessions[id]) onPlayerJoin(id);
        const session = sessions[id];
        if (session.death) checkRespawn(id);
        if (ticks % 20 === 0) updateChoice(id);
        if (ticks % 100 === 0 && !session.death && !session.roll) ensureEffects(id);
    }
    for (let index = 0; index < Math.min(3, players.length); index++) {
        sidebarCursor %= players.length;
        const id = players[sidebarCursor++];
        if (sessions[id].data.sidebar === "on") sidebar(id);
    }
    if (ticks % 7200 === 0) announce("[TIP] " + pick(TIPS));
    if (ticks % 5600 === 0) announce("[ALBION HORIZON] " + pick(ALERTS), "#ff5555");
};
