const NPC_DATA = {
    "dealer": { name: "Quest Dealer", dbKey: "npc_id_dealer" },
    "captain": { name: "Captain", dbKey: "npc_id_captain" },
    "general": { name: "General", dbKey: "npc_id_general" },
    "farmer": { name: "Farmer", dbKey: "npc_id_farmer" },
    "crafter": { name: "Element Crafter", dbKey: "npc_id_crafter" },
    "keeper": { name: "Lighthouse Keeper", dbKey: "npc_id_keeper" },
    "doctor": { name: "Doctor Isotope", dbKey: "npc_id_doctor" },
    "slayer": { name: "Dragon Slayer", dbKey: "npc_id_slayer" }
};

const NPC_DEFS = [
    { key: "dealer",  name: "Quest Dealer", dbKey: "npc_id_dealer",  defaultPos: [-42.5, -173, 24.5], skin: "wizard", rot: Math.PI / 2,  prompt: "Click to Interact" },
    { key: "captain", name: "Captain",      dbKey: "npc_id_captain", defaultPos: [64.5, -173, -47.5], skin: "general", rot: -Math.PI / 6, prompt: "Click to Interact" },
    { key: "general", name: "General",      dbKey: "npc_id_general", defaultPos: [-27.5, -173, -47.5], skin: "monster_hunter_lorenzo", rot: Math.PI / 2,  prompt: "Click to Interact" },
    { key: "farmer",  name: "Farmer",       dbKey: "npc_id_farmer",  defaultPos: [194.5, -172, 98.5], skin: "farmer", rot: -Math.PI,     prompt: "Click to Interact" },
    { key: "crafter", name: "Element Crafter", dbKey: "npc_id_crafter", defaultPos: [36.5, -173, 173.5], skin: "portal_mage", rot: 0, prompt: "Craft Elemental Gear" },
    { key: "keeper",  name: "Lighthouse Keeper", dbKey: "npc_id_keeper", defaultPos: [115.5, -165, 180.5], skin: "trader_blue", rot: Math.PI, prompt: "Click to Interact" },
    { key: "doctor",  name: "Doctor Isotope", dbKey: "npc_id_doctor", defaultPos: [173.5, -173, -90.5], skin: "piggy_banker", rot: 0, prompt: "Click to Interact" },
    { key: "slayer",  name: "Dragon Slayer", dbKey: "npc_id_slayer", defaultPos: [-141.5, -173, 111.5], skin: "caveman", rot: -Math.PI / 2, prompt: "Click to Interact" }
];

function getSkinSet(skinName) {
    return {
        head: skinName,
        body: skinName,
        leftArm: skinName,
        rightArm: skinName,
        leftLeg: skinName,
        rightLeg: skinName
    };
}

const QUESTS = {
    "dealer_q1": { title: "Dealer (1/1)", desc: "Kill 10 Draugr Zombies", target: [-42, -172, 17], goal: 10, mobType: "Draugr Zombie", label: "Zombies", step: 1 },
    "dealer_q2": { title: "Dealer (1/1)", desc: "Return to Quest Dealer", returnNpc: "dealer", step: 1 },
    "go_captain": { title: "Next Quest", desc: "Talk to Captain", target: [64, -174, -47], label: "Captain", step: 2 },

    "captain_q1": { title: "Captain (1/1)", desc: "Kill 15 Cave Golems", target: [70, -172, -47], goal: 15, mobType: "Cave Golem", label: "Caves", step: 2 },
    "captain_q2": { title: "Captain (1/1)", desc: "Return to Captain", returnNpc: "captain", step: 2 },
    "go_general": { title: "Next Quest", desc: "Talk to General", target: [-27, -174, -47], label: "General", step: 3 },

    "general_q1": { title: "General (1/2)", desc: "Kill 15 Draugr Skeletons", target: [2, -167, -63], goal: 15, mobType: "Draugr Skeleton", label: "Skeletons", step: 3 },
    "general_q2": { title: "General (1/2)", desc: "Return to General", returnNpc: "general", step: 3 },
    "general_q3": { title: "General (2/2)", desc: "Kill 10 Draugr Huntress", target: [12, -173, -68], goal: 10, mobType: "Draugr Huntress", label: "Huntress", step: 3 },
    "general_q4": { title: "General (2/2)", desc: "Return to General", returnNpc: "general", step: 3 },
    "go_farmer": { title: "Next Quest", desc: "Talk to Farmer", target: [194, -173, 98], label: "Farmer", step: 4 },

    "farmer_q1": { title: "Farmer (1/2)", desc: "Kill 15 Frost Skeletons", target: [191, -171, 98], goal: 15, mobType: "Frost Skeleton", label: "Frost", step: 4 },
    "farmer_q2": { title: "Farmer (1/2)", desc: "Return to Farmer", returnNpc: "farmer", step: 4 },
    "farmer_q3": { title: "Farmer (2/2)", desc: "Kill 5 Crones", target: [175, -171, 104], goal: 5, mobType: "Crone", label: "Crones", step: 4 },
    "farmer_q4": { title: "Farmer (2/2)", desc: "Return to Farmer", returnNpc: "farmer", step: 4 },

    "go_crafter": { title: "Next Quest", desc: "Talk to Element Crafter", target: [36, -174, 173], label: "Crafter", step: 5 },
    "go_keeper": { title: "Next Quest", desc: "Talk to Lighthouse Keeper", target: [115, -166, 180], label: "Keeper", step: 6 },

    "keeper_q1": { title: "Keeper (1/1)", desc: "Kill 15 Iron Guardians", target: [120, -166, 190], goal: 15, mobType: "Iron Guardian", label: "Guardians", step: 6 },
    "keeper_q2": { title: "Keeper (1/1)", desc: "Return to Keeper", returnNpc: "keeper", step: 6 },
    "go_doctor": { title: "Next Quest", desc: "Talk to Doctor Isotope", target: [173, -174, -90], label: "Doctor", step: 7 },

    "doctor_q1": { title: "Doctor (1/1)", desc: "Kill 20 Scorpions", target: [180, -174, -90], goal: 20, mobType: "Scorpion", label: "Scorpions", step: 7 },
    "doctor_q2": { title: "Doctor (1/1)", desc: "Return to Doctor", returnNpc: "doctor", step: 7 },
    "go_slayer": { title: "Next Quest", desc: "Talk to Dragon Slayer", target: [-141, -174, 111], label: "Slayer", step: 8 },

    "slayer_q1": { title: "Slayer (1/3)", desc: "Kill 1 Dragon", target: [-141, -160, 111], goal: 1, mobType: "Dragon", label: "Fire", step: 8 },
    "slayer_q2": { title: "Slayer (1/3)", desc: "Return to Slayer", returnNpc: "slayer", step: 8 },
    "slayer_q3": { title: "Slayer (2/3)", desc: "Kill 1 Storm Dragon", target: [-141, -160, 111], goal: 1, mobType: "Storm Dragon", label: "Storm", step: 8 },
    "slayer_q4": { title: "Slayer (2/3)", desc: "Return to Slayer", returnNpc: "slayer", step: 8 },
    "slayer_q5": { title: "Slayer (3/3)", desc: "Kill 1 Frost Dragon", target: [-141, -160, 111], goal: 1, mobType: "Frost Dragon", label: "Frost", step: 8 },
    "slayer_q6": { title: "Slayer (3/3)", desc: "Return to Slayer", returnNpc: "slayer", step: 8 }
};

let playerStates = {};
let playerTrackers = {};
let mobTypeTracker = {};
let lastParticleTime = 0;
let pendingUIRequests = {};
const questReadBlocked = new Set(), questDirty = new Set(), questRetry = new Map(), questWarned = new Set();
const questKey = id => String(id);
function warnQuest(id, message) { try { api.sendMessage(id, message, { color: "orange" }); } catch (e) {} }

export function trackMobType(mobId, mobType) {
    mobTypeTracker[mobId] = mobType;
}

export function loadPlayerQuestState(playerId) {
    const key = questKey(playerId);
    questReadBlocked.delete(key); questDirty.delete(key); questRetry.delete(key); questWarned.delete(key);
    for (const id of Object.keys(pendingUIRequests)) if (pendingUIRequests[id]?.playerId === playerId) delete pendingUIRequests[id];
    delete playerStates[playerId];
    try {
        const raw = api.getPlayerDbValue(playerId, "quest_state");
        if (raw === null || raw === undefined) {
            playerStates[playerId] = { state: "none", kills: 0, dragonKills: 0 };
            return true;
        }
        const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) ||
            typeof parsed.state !== "string" || !parsed.state ||
            (parsed.kills !== undefined && (!Number.isSafeInteger(parsed.kills) || parsed.kills < 0)) ||
            (parsed.dragonKills !== undefined && (!Number.isSafeInteger(parsed.dragonKills) || parsed.dragonKills < 0)))
            throw new Error("Invalid quest record");
        playerStates[playerId] = { ...parsed, kills: parsed.kills ?? 0, dragonKills: parsed.dragonKills ?? 0 };
        return true;
    } catch (e) {
        questReadBlocked.add(key);
        warnQuest(playerId, "Quest progress could not be loaded. Quest actions are disabled for this session; contact an owner.");
        return false;
    }
}

function savePlayerQuestState(playerId) {
    const key = questKey(playerId);
    if (questReadBlocked.has(key) || !playerStates[playerId]) return false;
    try {
        api.setPlayerDbValue(playerId, "quest_state", JSON.stringify(playerStates[playerId]));
        questDirty.delete(key); questRetry.delete(key); questWarned.delete(key);
        return true;
    } catch (e) {
        questDirty.add(key); questRetry.set(key, Date.now() + 5000);
        if (!questWarned.has(key)) {
            questWarned.add(key);
            warnQuest(playerId, "Quest progress could not be saved yet. It will be retried while you remain in this world.");
        }
        return false;
    }
}

function retryQuestSaves(now, onlineIds) {
    for (const id of onlineIds) {
        const key = questKey(id);
        if (questDirty.has(key) && now >= (questRetry.get(key) || 0)) savePlayerQuestState(id);
    }
}

export function onPlayerLeaveQuest(playerId) {
    const key = questKey(playerId);
    if (questDirty.has(key)) savePlayerQuestState(playerId);
    if (playerTrackers[playerId]) { try { api.deleteMeshEntity(playerTrackers[playerId]); } catch (e) {} }
    delete playerTrackers[playerId]; delete playerStates[playerId];
    questReadBlocked.delete(key); questDirty.delete(key); questRetry.delete(key); questWarned.delete(key);
    for (const id of Object.keys(pendingUIRequests)) if (pendingUIRequests[id]?.playerId === playerId) delete pendingUIRequests[id];
}

export function selfHealNpcs() {
    for (const def of NPC_DEFS) {
        const existingId = api.getLobbyDbValue(def.dbKey);

        if (existingId && api.checkValid(existingId)) continue;

        if (existingId) {
            try { api.deleteLobbyDbValue(def.dbKey); } catch (e) {}
        }

        const npcId = api.attemptCreateMeshEntity("Person", { size: 1, textures: getSkinSet(def.skin) });
        if (!npcId) continue;

        api.setPosition(npcId, def.defaultPos);
        api.setEntityRotation(npcId, 0, def.rot, 0);
        api.setTargetedPlayerSettingForEveryone(npcId, "interactable", true, true);
        api.setTargetedPlayerSettingForEveryone(npcId, "interactionPrompt", def.prompt, true);
        api.setTargetedPlayerSettingForEveryone(npcId, "lockHeadToBody", true, true);
        api.setTargetedPlayerSettingForEveryone(npcId, "nameTagInfo", {
            content: [{ str: def.name, style: { color: "white", fontWeight: "bold" } }]
        }, true);

        api.setLobbyDbValue(def.dbKey, npcId);
    }
}

export function spawnCrafterNPC() {
    let dataStr = api.getLobbyDbValue("crafter_data");
    if (!dataStr) return;

    let data;
    try {
        data = typeof dataStr === "string" ? JSON.parse(dataStr) : dataStr;
    } catch (e) { return; }

    if (!data || !Array.isArray(data.pos) || data.pos.length !== 3) return;
    if (data.id && api.checkValid(data.id)) return;

    const npcId = api.attemptCreateMeshEntity("Person", {
        size: 1,
        textures: getSkinSet("portal_mage")
    });

    if (npcId) {
        api.setPosition(npcId, [data.pos[0], data.pos[1] + 1, data.pos[2]]);
        api.setEntityRotation(npcId, 0, data.rot || 0, 0);
        api.setTargetedPlayerSettingForEveryone(npcId, "interactable", true, true);
        api.setTargetedPlayerSettingForEveryone(npcId, "interactionPrompt", "Craft Elemental Gear", true);
        api.setTargetedPlayerSettingForEveryone(npcId, "lockHeadToBody", true, true);
        api.setTargetedPlayerSettingForEveryone(npcId, "nameTagInfo", {
            content: [{ str: "Elemental Crafter", style: { color: "gold", fontWeight: "bold" } }]
        }, true);

        data.id = npcId;
        api.setLobbyDbValue("crafter_data", JSON.stringify(data));
        api.setLobbyDbValue("npc_id_crafter", npcId);
    }
}

function updateNpcRotations() {
    const pids = api.getPlayerIds();
    if (pids.length === 0) return;

    for (const def of NPC_DEFS) {
        const npcId = api.getLobbyDbValue(def.dbKey);
        if (!npcId || !api.checkValid(npcId)) continue;

        const npcPos = api.getPosition(npcId);
        if (!npcPos) continue;

        let closestPlayer = null;
        let minDist = 15;

        for (const pid of pids) {
            const pPos = api.getPosition(pid);
            if (!pPos) continue;
            const d = Math.hypot(pPos[0] - npcPos[0], pPos[1] - npcPos[1], pPos[2] - npcPos[2]);
            if (d < minDist) {
                minDist = d;
                closestPlayer = pPos;
            }
        }

        if (closestPlayer) {
            const dx = closestPlayer[0] - npcPos[0];
            const dy = (closestPlayer[1] + 1.5) - (npcPos[1] + 1);
            const dz = closestPlayer[2] - npcPos[2];
            const yaw = Math.atan2(dx, dz);
            let pitch = -Math.atan2(dy, Math.hypot(dx, dz));
            pitch = Math.max(-1.5, Math.min(1.5, pitch));
            api.setEntityRotation(npcId, pitch, yaw, 0);
        } else {
            api.setEntityRotation(npcId, 0, def.rot, 0);
        }
    }
}

function askNextQuest(playerId, nextState, nextNpcName) {
    const reqId = api.addUiRequest(playerId, {
        type: "standard",
        title: "Do you want to start the " + nextNpcName + "'s quest?",
        acceptText: "Yes",
        denyText: "No"
    }, 15000);
    pendingUIRequests[reqId] = { type: "quest", playerId: playerId, nextState: nextState, expectedState: playerStates[playerId]?.state };
}

function updateNpcChat(playerId, npcKey) {
    let pData = playerStates[playerId] || { state: "none" };
    let state = pData.state;
    let npcId = api.getLobbyDbValue(NPC_DATA[npcKey].dbKey);
    if (!npcId || !api.checkValid(npcId)) return;

    let text = "Hello there!";

    if (npcKey === "dealer") {
        if (state === "none") text = "Welcome!\nClick me to start your first quest.";
        else if (state === "dealer_q1") text = "You haven't killed the 10 Draugr Zombies yet!";
        else if (state === "dealer_q2") text = "You did it! Come claim your reward.";
        else if (state === "dealer_done" || state === "go_captain") text = "Go see the Captain for your next task.";
        else text = "You have already completed my quests.";
    }
    else if (npcKey === "captain") {
        if (state === "dealer_done" || state === "go_captain") text = "Ah, the Dealer sent you.\nReady to fight Cave Golems?";
        else if (state === "captain_q1") text = "You still need to kill 15 Cave Golems!";
        else if (state === "captain_q2") text = "Great job! Come get your prize.";
        else if (state === "captain_done" || state === "go_general") text = "The path ahead is dangerous. Go see the General.";
        else if (state === "none" || state.startsWith("dealer_")) text = "You need to finish the Dealer's quest first.";
        else text = "You have already completed my quests.";
    }
    else if (npcKey === "general") {
        if (state === "captain_done" || state === "go_general") text = "We need reinforcements!\nKill 15 Draugr Skeletons.";
        else if (state === "general_q1") text = "You still need to kill 15 Draugr Skeletons!";
        else if (state === "general_q2") text = "Well done. Come claim your reward.";
        else if (state === "general_q3") text = "Kill 10 Draugr Huntresses. Be careful.";
        else if (state === "general_q4") text = "Excellent. Take your reward.";
        else if (state === "general_done" || state === "go_farmer") text = "Go see the Farmer, he needs help.";
        else if (state === "none" || state.startsWith("dealer_") || state.startsWith("captain_")) text = "I'm busy. Finish Captain's quest first.";
        else text = "You have already completed my quests.";
    }
    else if (npcKey === "farmer") {
        if (state === "general_done" || state === "go_farmer") text = "My crops! Please kill 15 Frost Skeletons.";
        else if (state === "farmer_q1") text = "You still need to kill 15 Frost Skeletons!";
        else if (state === "farmer_q2") text = "Thank you! Come get your reward.";
        else if (state === "farmer_q3") text = "Kill 5 Crones, please!";
        else if (state === "farmer_q4") text = "You saved my farm! Here is your reward.";
        else if (state === "farmer_done" || state === "go_crafter") text = "Go visit the Element Crafter.";
        else if (state === "none" || state.startsWith("dealer_") || state.startsWith("captain_") || state.startsWith("general_")) text = "The General needs your help more than I do.";
        else text = "You have already completed my quests.";
    }
    else if (npcKey === "crafter") {
        if (state === "farmer_done" || state === "go_crafter") text = "I can forge you a Lightning Wand.\nBring me 1 Serpentite, 1 Astral Shard, and 1 Rubellite.";
        else if (state === "go_keeper") text = "The Lighthouse Keeper needs your aid.";
        else if (state === "crafter_done") text = "The Lighthouse Keeper needs your aid.";
        else text = "Hello! Bring me materials for a Lightning Wand.";
    }
    else if (npcKey === "keeper") {
        if (state === "crafter_done" || state === "go_keeper") text = "The iron beasts have awoken!\nKill 15 Iron Guardians.";
        else if (state === "keeper_q1") text = "You still need to kill 15 Iron Guardians!";
        else if (state === "keeper_q2") text = "You saved the lighthouse! Take this.";
        else if (state === "keeper_done" || state === "go_doctor") text = "Doctor Isotope was looking for you.";
        else if (state === "none" || state.startsWith("dealer_") || state.startsWith("captain_") || state.startsWith("general_") || state.startsWith("farmer_") || state.startsWith("go_crafter")) text = "You need to finish the previous tasks first.";
        else text = "You have already completed my quests.";
    }
    else if (npcKey === "doctor") {
        if (state === "keeper_done" || state === "go_doctor") text = "My experiments are ruined!\nKill 20 Scorpions.";
        else if (state === "doctor_q1") text = "You still need to kill 20 Scorpions!";
        else if (state === "doctor_q2") text = "Fascinating... Take your reward.";
        else if (state === "doctor_done" || state === "go_slayer") text = "The Dragon Slayer awaits you.";
        else if (state === "none" || state.startsWith("dealer_") || state.startsWith("captain_") || state.startsWith("general_") || state.startsWith("farmer_") || state.startsWith("keeper_")) text = "You need to finish the previous tasks first.";
        else text = "You have already completed my quests.";
    }
    else if (npcKey === "slayer") {
        if (state === "doctor_done" || state === "go_slayer") text = "You've proven yourself.\nNow, hunt the dragons.";
        else if (state === "slayer_q1") text = "Kill 1 Fire Dragon.";
        else if (state === "slayer_q2") text = "The Fire Dragon falls. Return to me.";
        else if (state === "slayer_q3") text = "Kill 1 Storm Dragon.";
        else if (state === "slayer_q4") text = "The Storm Dragon falls. Return to me.";
        else if (state === "slayer_q5") text = "Kill 1 Frost Dragon.";
        else if (state === "slayer_q6") text = "The Frost Dragon falls. Return to me.";
        else if (state === "none" || state.startsWith("dealer_") || state.startsWith("captain_") || state.startsWith("general_") || state.startsWith("farmer_") || state.startsWith("keeper_") || state.startsWith("doctor_")) text = "You need to finish the previous tasks first.";
        else text = "You are a true Dragon Slayer.";
    }

    api.setOtherEntitySetting(playerId, npcId, "multilineTextBox", {
        content: [{ str: text, style: { color: "white", fontWeight: "bold" } }],
        backgroundColor: "rgba(0,0,0,0.7)",
        animateIn: true
    });
}

export function handleQuestClick(playerId, targetEId) {
    if (!targetEId || questReadBlocked.has(questKey(playerId)) || !playerStates[playerId]) return;

    let pData = playerStates[playerId];
    const previousState = pData.state;

    for (let npcKey in NPC_DATA) {
        let npcId = api.getLobbyDbValue(NPC_DATA[npcKey].dbKey);
        if (npcId && targetEId === npcId) {

            if (npcKey === "dealer") {
                if (pData.state === "none") {
                    pData.state = "dealer_q1";
                    api.sendMessage(playerId, "Accepted: Kill 10 Draugr Zombies", {color:"yellow"});
                }
                else if (pData.state === "dealer_q2") {
                    pData.state = "dealer_done";
                    api.giveItem(playerId, "Gold Sword", 1);
                    api.giveItem(playerId, "Gold Coin", 15);
                    api.sendMessage(playerId, "Rewards: Gold Sword, 15 Coins", {color:"lime"});
                    askNextQuest(playerId, "go_captain", "Captain");
                }
                else if (pData.state === "dealer_done") {
                    askNextQuest(playerId, "go_captain", "Captain");
                }
                else if (pData.state !== "dealer_q1") {
                    api.sendMessage(playerId, "You must finish your current quest first!", {color:"red"});
                }
            }
            else if (npcKey === "captain") {
                if (pData.state === "dealer_done" || pData.state === "go_captain") {
                    pData.state = "captain_q1";
                    api.sendMessage(playerId, "Accepted: Kill 15 Cave Golems", {color:"yellow"});
                }
                else if (pData.state === "captain_q2") {
                    pData.state = "captain_done";
                    api.giveItem(playerId, "Gold Coin", 50);
                    api.giveItem(playerId, "Rubellite", 1);
                    api.sendMessage(playerId, "Rewards: 50 Coins, 1 Rubellite", {color:"lime"});
                    askNextQuest(playerId, "go_general", "General");
                }
                else if (pData.state === "captain_done") {
                    askNextQuest(playerId, "go_general", "General");
                }
                else if (pData.state === "captain_q1") {
                    api.sendMessage(playerId, "You haven't killed all the Cave Golems yet!", {color:"red"});
                }
                else if (pData.state !== "captain_q1") {
                    api.sendMessage(playerId, "You need to finish the previous quest first!", {color:"red"});
                }
            }
            else if (npcKey === "general") {
                if (pData.state === "captain_done" || pData.state === "go_general") {
                    pData.state = "general_q1";
                    api.sendMessage(playerId, "Accepted: Kill 15 Draugr Skeletons", {color:"yellow"});
                }
                else if (pData.state === "general_q2") {
                    pData.state = "general_q3";
                    api.giveItem(playerId, "Gold Coin", 70);
                    api.sendMessage(playerId, "Rewards: 70 Coins. Next: Kill 10 Huntress", {color:"lime"});
                }
                else if (pData.state === "general_q4") {
                    pData.state = "general_done";
                    api.giveItem(playerId, "Gold Coin", 100);
                    api.giveItem(playerId, "Serpentite", 1);
                    api.sendMessage(playerId, "Rewards: 100 Coins, 1 Serpentite", {color:"lime"});
                    askNextQuest(playerId, "go_farmer", "Farmer");
                }
                else if (pData.state === "general_done") {
                    askNextQuest(playerId, "go_farmer", "Farmer");
                }
                else if (pData.state === "general_q1" || pData.state === "general_q3") {
                    api.sendMessage(playerId, "You haven't finished killing the mobs yet!", {color:"red"});
                }
                else if (pData.state !== "general_q1" && pData.state !== "general_q3") {
                    api.sendMessage(playerId, "You need to finish the previous quest first!", {color:"red"});
                }
            }
            else if (npcKey === "farmer") {
                if (pData.state === "general_done" || pData.state === "go_farmer") {
                    pData.state = "farmer_q1";
                    api.sendMessage(playerId, "Accepted: Kill 15 Frost Skeletons", {color:"yellow"});
                }
                else if (pData.state === "farmer_q2") {
                    pData.state = "farmer_q3";
                    api.giveItem(playerId, "AK-47", 1);
                    api.giveItem(playerId, "Gold Coin", 100);
                    api.sendMessage(playerId, "Rewards: AK-47, 100 Coins. Next: Kill 5 Crones", {color:"lime"});
                }
                else if (pData.state === "farmer_q4") {
                    pData.state = "farmer_done";
                    api.giveItem(playerId, "Astral Shard", 1);
                    api.sendMessage(playerId, "Rewards: 1 Astral Shard", {color:"lime"});
                    api.sendMessage(playerId, "Go see the Element Crafter.", {color:"gold"});
                    pData.state = "go_crafter";
                }
                else if (pData.state === "farmer_done" || pData.state === "go_crafter") {
                    pData.state = "go_crafter";
                }
                else if (pData.state === "farmer_q1" || pData.state === "farmer_q3") {
                    api.sendMessage(playerId, "You haven't finished killing the mobs yet!", {color:"red"});
                }
                else if (pData.state !== "farmer_q1" && pData.state !== "farmer_q3") {
                    api.sendMessage(playerId, "You need to finish the previous quest first!", {color:"red"});
                }
            }
            else if (npcKey === "crafter") {
                let hasSerp = api.getInventoryItemAmount(playerId, "Serpentite") > 0;
                let hasAstral = api.getInventoryItemAmount(playerId, "Astral Shard") > 0;
                let hasRub = api.getInventoryItemAmount(playerId, "Rubellite") > 0;

                if (hasSerp && hasAstral && hasRub) {
                    const reqId = api.addUiRequest(playerId, {
                        type: "standard",
                        title: "Do you want to forge the Lightning Wand?",
                        acceptText: "Yes",
                        denyText: "No"
                    }, 10000);
                    pendingUIRequests[reqId] = { type: "craft", playerId: playerId };
                } else if (pData.state === "go_crafter" || pData.state === "farmer_done") {
                    api.sendMessage(playerId, "You need 1 Serpentite, 1 Astral Shard, and 1 Rubellite.", {color:"red"});
                }

                if (pData.state === "go_crafter" || pData.state === "farmer_done") {
                    pData.state = "crafter_done";
                    api.sendMessage(playerId, "The Lighthouse Keeper needs you.", {color:"gold"});
                    askNextQuest(playerId, "go_keeper", "Lighthouse Keeper");
                }
            }
            else if (npcKey === "keeper") {
                if (pData.state === "crafter_done" || pData.state === "go_keeper") {
                    pData.state = "keeper_q1";
                    api.sendMessage(playerId, "Accepted: Kill 15 Iron Guardians", {color:"yellow"});
                }
                else if (pData.state === "keeper_q2") {
                    pData.state = "keeper_done";
                    api.giveItem(playerId, "Gold Coin", 150);
                    api.giveItem(playerId, "Moonstone", 1);
                    api.sendMessage(playerId, "Rewards: 150 Coins, 1 Moonstone", {color:"lime"});
                    askNextQuest(playerId, "go_doctor", "Doctor Isotope");
                }
                else if (pData.state === "keeper_done") {
                    askNextQuest(playerId, "go_doctor", "Doctor Isotope");
                }
                else if (pData.state === "keeper_q1") {
                    api.sendMessage(playerId, "You haven't killed all the Iron Guardians yet!", {color:"red"});
                }
                else if (pData.state !== "keeper_q1") {
                    api.sendMessage(playerId, "You need to finish the previous quest first!", {color:"red"});
                }
            }
            else if (npcKey === "doctor") {
                if (pData.state === "keeper_done" || pData.state === "go_doctor") {
                    pData.state = "doctor_q1";
                    api.sendMessage(playerId, "Accepted: Kill 20 Scorpions", {color:"yellow"});
                }
                else if (pData.state === "doctor_q2") {
                    pData.state = "doctor_done";
                    api.giveItem(playerId, "Gold Coin", 150);
                    api.giveItem(playerId, "Geo Shard", 1);
                    api.sendMessage(playerId, "Rewards: 150 Coins, 1 Geo Shard", {color:"lime"});
                    askNextQuest(playerId, "go_slayer", "Dragon Slayer");
                }
                else if (pData.state === "doctor_done") {
                    askNextQuest(playerId, "go_slayer", "Dragon Slayer");
                }
                else if (pData.state === "doctor_q1") {
                    api.sendMessage(playerId, "You haven't killed all the Scorpions yet!", {color:"red"});
                }
                else if (pData.state !== "doctor_q1") {
                    api.sendMessage(playerId, "You need to finish the previous quest first!", {color:"red"});
                }
            }
            else if (npcKey === "slayer") {
                if (pData.state === "doctor_done" || pData.state === "go_slayer") {
                    pData.state = "slayer_q1";
                    api.sendMessage(playerId, "Accepted: Kill 1 Dragon", {color:"yellow"});
                }
                else if (pData.state === "slayer_q2") {
                    pData.state = "slayer_q3";
                    api.giveItem(playerId, "Heat Resistance Potion", 4, { customDisplayName: "Fire Dragon Blood" });
                    api.sendMessage(playerId, "Rewards: Fire Dragon Blood x4. Next: Kill Storm Dragon", {color:"lime"});
                }
                else if (pData.state === "slayer_q4") {
                    pData.state = "slayer_q5";
                    api.giveItem(playerId, "Slowness Potion", 4, { customDisplayName: "Storm Dragon Blood" });
                    api.sendMessage(playerId, "Rewards: Storm Dragon Blood x4. Next: Kill Frost Dragon", {color:"lime"});
                }
                else if (pData.state === "slayer_q6") {
                    pData.state = "slayer_done";
                    api.giveItem(playerId, "Speed Potion II", 4, { customDisplayName: "Frost Dragon Blood" });
                    api.sendMessage(playerId, "Rewards: Frost Dragon Blood x4", {color:"lime"});
                    api.sendMessage(playerId, "You have completed all quests! You are a true hero.", {color:"gold"});
                }
                else if (pData.state === "slayer_q1" || pData.state === "slayer_q3" || pData.state === "slayer_q5") {
                    api.sendMessage(playerId, "You haven't killed the dragon yet!", {color:"red"});
                }
            }

            if (npcKey !== "crafter" || pData.state !== previousState) {
                if (pData.state !== previousState) pData.kills = 0;
                playerStates[playerId] = pData;
                savePlayerQuestState(playerId);
            }

            api.playSound(playerId, "exp_collect", 1, 1);

            if (playerTrackers[playerId]) {
                try { api.deleteMeshEntity(playerTrackers[playerId]); } catch(e) {}
                delete playerTrackers[playerId];
            }

            updateNpcChat(playerId, npcKey);
            return;
        }
    }
}

export function handleUiRequestResponded(playerId, uiRequestId, response) {
    const req = pendingUIRequests[uiRequestId];
    if (!req || req.playerId !== playerId) return;
    delete pendingUIRequests[uiRequestId];
    if (questReadBlocked.has(questKey(playerId)) || !playerStates[playerId]) return;

    if (response === "accept" || response === "yes" || response === 1 || response === true) {
        if (req.type === "quest") {
            let pData = playerStates[playerId];
            if (pData.state !== req.expectedState) {
                warnQuest(playerId, "That quest offer is out of date. Please speak to the NPC again.");
                return;
            }
            pData.state = req.nextState;
            pData.kills = 0;
            playerStates[playerId] = pData;
            savePlayerQuestState(playerId);
            api.playSound(playerId, "successfulBowHit", 1, 1);
        }
        else if (req.type === "craft") {
            const itemsToRemove = ["Serpentite", "Astral Shard", "Rubellite"];
            try {
                if (!itemsToRemove.every(item => api.getInventoryItemAmount(playerId, item) >= 1)) {
                    api.sendMessage(playerId, "The ingredients are no longer available; crafting cancelled.", {color:"red"});
                    return;
                }
                for (const item of itemsToRemove) api.removeItemName(playerId, item, 1);
            } catch (e) {
                warnQuest(playerId, "Crafting could not be completed. Some ingredients may have been removed; contact an owner.");
                return;
            }
            api.giveItem(playerId, "Gold Sword", 1, { customDisplayName: "Lightning Wand" });
            api.sendMessage(playerId, "You received the Lightning Wand!", {color:"lime"});
            api.playSound(playerId, "levelup", 1, 1);
        }
    }
}

export function handleQuestMobKilled(playerId, mobId) {
    if (questReadBlocked.has(questKey(playerId))) return;
    let pData = playerStates[playerId];
    if (!pData) return;

    let q = QUESTS[pData.state];
    if (q && q.goal) {
        let actualMobType = mobId ? mobTypeTracker[mobId] : null;
        if (mobId) delete mobTypeTracker[mobId];

        if (q.mobType) {
            if (!actualMobType || q.mobType !== actualMobType) {
                return;
            }
        }

        pData.kills++;
        if (pData.kills >= q.goal) {
            pData.state = pData.state.replace("q1", "q2").replace("q3", "q4").replace("q5", "q6");
            api.sendMessage(playerId, "Objective Complete! Return to NPC.", {color:"lime"});
            api.playSound(playerId, "successfulBowHit", 1, 1);
        }
        savePlayerQuestState(playerId);
    }
}

export function trackDragonKill(playerId, dragonType) {
    if (questReadBlocked.has(questKey(playerId))) return;
    let pData = playerStates[playerId];
    if (!pData) return;

    pData.dragonKills = (pData.dragonKills || 0) + 1;

    let q = QUESTS[pData.state];
    if (q && q.goal && q.mobType === dragonType) {
        pData.kills++;
        if (pData.kills >= q.goal) {
            pData.state = pData.state.replace("q1", "q2").replace("q3", "q4").replace("q5", "q6");
            api.sendMessage(playerId, "Objective Complete! Return to Slayer.", {color:"lime"});
            api.playSound(playerId, "successfulBowHit", 1, 1);
        }
    }

    savePlayerQuestState(playerId);
}

export function getQuestRightInfo(playerId) {
    let pData = playerStates[playerId];
    if (!pData) return null;

    let ui = [];

    if (pData.dragonKills >= 20) {
        ui.push({ str: "\n\nSECRET QUEST\n", style: { color: "gold", fontWeight: "bold", fontSize: "1em" } });
        ui.push({ str: "Kill 20 Dragons\nYou are the Dragon Slayer!", style: { color: "yellow", fontSize: "0.8em" } });
    }

    if (pData.state === "none" || pData.state.endsWith("done")) return ui.length > 0 ? ui : null;

    let q = QUESTS[pData.state];
    if (!q) return ui.length > 0 ? ui : null;

    let percent = q.goal ? Math.floor((pData.kills / q.goal) * 100) : 0;
    let text = q.goal ? pData.kills + "/" + q.goal + " (" + percent + "%)" : "Return";
    let stepStr = "[" + q.step + "/8] ";

    if (ui.length > 0) ui.push({ str: "\n\n" });

    ui.push({ str: stepStr + q.title + "\n", style: { color: "yellow", fontWeight: "bold", fontSize: "0.9em" } });
    ui.push({ str: text + " ", style: { color: "lightyellow", fontWeight: "bold", fontSize: "0.75em" } });
    ui.push({ str: "\n" + q.desc, style: { color: "lightyellow", fontSize: "0.75em"} });

    return ui;
}

export function tickQuest() {
    retryQuestSaves(Date.now(), api.getPlayerIds());
    updateNpcRotations();

    let pids = api.getPlayerIds();
    let now = api.now();

    for (let pId in playerTrackers) {
        if (!api.playerIsInGame(pId)) {
            try { api.deleteMeshEntity(playerTrackers[pId]); } catch(e) {}
            delete playerTrackers[pId];
            delete playerStates[pId];
        }
    }

    for (let pId of pids) {
        let pData = playerStates[pId];
        if (!pData || pData.state === "none" || pData.state.endsWith("done")) {
            api.setClientOption(pId, "groundArrowPath", null);
            if (playerTrackers[pId]) {
                try { api.deleteMeshEntity(playerTrackers[pId]); } catch(e) {}
                delete playerTrackers[pId];
            }
            continue;
        }

        let q = QUESTS[pData.state];
        let pPos = api.getPosition(pId);

        if (q && pPos) {
            if (q.target) {
                api.setClientOption(pId, "groundArrowPath", { target: q.target, colour: "red" });

                let trackerId = playerTrackers[pId];
                if (!trackerId || !api.checkValid(trackerId)) {
                    trackerId = api.attemptCreateMeshEntity("Box", { width: 0.1, height: 0.1, depth: 0.1 });
                    if (trackerId) {
                        api.setPosition(trackerId, q.target);
                        api.setTargetedPlayerSettingForEveryone(trackerId, "opacity", 0, true);
                        playerTrackers[pId] = trackerId;
                    }
                }

                if (trackerId) {
                    let dx = pPos[0] - q.target[0];
                    let dz = pPos[2] - q.target[2];
                    let dist = Math.floor(Math.sqrt(dx*dx + dz*dz));
                    let labelText = q.label || "Quest Location";

                    api.setOtherEntitySetting(pId, trackerId, "nameTagInfo", {
                        content: [{ str: labelText + "\n", style: { color: "#ff3333", fontWeight: "bold" } }],
                        subtitle: [{ str: dist + "m", style: { color: "#ff3333", fontWeight: "bold", fontSize: "1.2em" } }]
                    });

                    if (now - lastParticleTime > 500) {
                        api.playParticleEffect({
                            texture: "square_particle",
                            pos1: [q.target[0], q.target[1] + 1.5, q.target[2]],
                            pos2: [q.target[0], q.target[1] + 1.5, q.target[2]],
                            colorGradients: [{ color: [255, 0, 0] }],
                            manualEmitCount: 1, minSize: 0.5, maxSize: 0.5,
                            gravity: [0, 0, 0], dir1: [0, 0, 0], dir2: [0, 0, 0],
                            velocityGradients: [], blendMode: 1,
                            minEmitPower: 0, maxEmitPower: 0, minLifeTime: 1, maxLifeTime: 1, hideDist: 100
                        }, pId);
                    }
                }
            }
            else if (q.returnNpc) {
                let targetPos = q.returnPos;

                if (!targetPos) {
                    let npcId = api.getLobbyDbValue(NPC_DATA[q.returnNpc].dbKey);
                    if (npcId && api.checkValid(npcId)) {
                        targetPos = api.getPosition(npcId);
                    }
                }

                if (targetPos) {
                    api.setClientOption(pId, "groundArrowPath", { target: targetPos, colour: "lime" });
                } else {
                    api.setClientOption(pId, "groundArrowPath", null);
                }

                if (playerTrackers[pId]) {
                    try { api.deleteMeshEntity(playerTrackers[pId]); } catch(e) {}
                    delete playerTrackers[pId];
                }
            }
        }
    }

    if (now - lastParticleTime > 500) {
        lastParticleTime = now;
    }
}
