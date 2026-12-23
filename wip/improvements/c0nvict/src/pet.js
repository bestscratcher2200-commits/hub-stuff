const allActivePets = [];
const sleepingPets = [];
const MAX_PETS_PER_PLAYER = 1;
const PET_MAX_HP = 200;

const PET_DAMAGE_GOLEM = 15;
const PET_DAMAGE_SLIME = 10;
const PET_DAMAGE_SHRIMP = 12;
const PET_DAMAGE_SEEDLING = 8;
const PET_DAMAGE_HARMONIZER = 10;

const PET_ATTACK_COOLDOWN = 1000;

const PET_REACH_GOLEM = 2.5;
const PET_REACH_SLIME = 12;
const PET_REACH_SHRIMP = 8;
const PET_REACH_SEEDLING = 6;
const PET_REACH_HARMONIZER = 4;

const M1 = {
    head:   { pos: [0, 0.885, 0], rot: [0, 0, 0] },
    body:   { pos: [0, 0.385, 0], rot: [0, 0, 0] },
    eyeL:   { pos: [-0.355, 0.885, 0.55], rot: [0, 0, 0] },
    eyeR:   { pos: [0.36, 0.885, 0.55], rot: [0, 0, 0] },
    pupilL: { pos: [-0.355, 0.885, 0.68], rot: [0, 0, 0] },
    pupilR: { pos: [0.3645, 0.885, 0.68], rot: [0, 0, 0] },
    mouth:  { pos: [0.005, 0.8, 0.6], rot: [0, 0, 0] },
    toothL: { pos: [-0.354, 0.875, 0.6], rot: [0, 0, 0] },
    toothR: { pos: [0.346, 0.875, 0.6], rot: [0, 0, 0] },
    wing1:  { pos: [-0.75, 1.385, -0.615], rot: [0, 0, 0] },
    wing2:  { pos: [0.75, 1.385, -0.615], rot: [0, 0, 0] },
    wing3:  { pos: [-0.625, 1.385, -0.365], rot: [0, 0, 0] },
    wing4:  { pos: [0.625, 1.385, -0.365], rot: [0, 0, 0] },
    leg1:   { pos: [0.3, 0, 0.325], rot: [0, 0, 0] },
    leg2:   { pos: [-0.3, 0, 0.325], rot: [0, 0, 0] },
    leg3:   { pos: [-0.3, 0, -0.425], rot: [0, 0, 0] },
    leg4:   { pos: [0.3, 0, -0.425], rot: [0, 0, 0] }
};

const M2 = {
    head:   { pos: [0, 1.25, 0.0018], rot: [-0.7, 0, 0] },
    body:   { pos: [0, 0.385, 0.1918], rot: [0, 0, 0] },
    eyeL:   { pos: [-0.3, 1.6083, 0.5043], rot: [-0.7, 0, 1.5708] },
    eyeR:   { pos: [0.3, 1.6083, 0.5043], rot: [-0.7, 0, 1.5708] },
    pupilL: { pos: [-0.3, 1.74, 0.6168], rot: [-0.7, 0, 0] },
    pupilR: { pos: [0.3, 1.74, 0.6168], rot: [-0.7, 0, 0] },
    mouth:  { pos: [0.005, 1.2, 0.6568], rot: [-0.7, 0, 0] },
    toothL: { pos: [-0.354, 0.875, 0.7768], rot: [0, 0, 0] },
    toothR: { pos: [0.346, 0.875, 0.7768], rot: [0, 0, 0] },
    wing1:  { pos: [-0.75, 1.135, -0.6832], rot: [-0.5236, 0, 0] },
    wing2:  { pos: [0.75, 1.135, -0.6832], rot: [-0.5236, 0, 0] },
    wing3:  { pos: [-0.625, 1.26, -0.5832], rot: [-0.5236, 0, 0] },
    wing4:  { pos: [0.625, 1.26, -0.5832], rot: [-0.5236, 0, 0] },
    leg1:   { pos: [0.3, 0, 0.5168], rot: [0, 0, 0] },
    leg2:   { pos: [-0.3, 0, 0.5168], rot: [0, 0, 0] },
    leg3:   { pos: [-0.3, 0, -0.2332], rot: [0, 0, 0] },
    leg4:   { pos: [0.3, 0, -0.2332], rot: [0, 0, 0] }
};

const OPTS = {
    head:   { blockName: "Cyan Neon", size: [1, 0.5, 1.25] },
    body:   { blockName: "Sand", size: [1, 0.5, 1.25] },
    eyeL:   { width: 0.27, height: 0.125, depth: 0.25, diffuseColor: [4, 0, 117] },
    eyeR:   { width: 0.27, height: 0.125, depth: 0.25, diffuseColor: [4, 0, 117] },
    pupilL: { width: 0.10, height: 0.06, depth: 0.02, diffuseColor: [255, 255, 255] },
    pupilR: { width: 0.10, height: 0.06, depth: 0.02, diffuseColor: [255, 255, 255] },
    mouth:  { width: 0.2, height: 0.12, depth: 0.02, diffuseColor: [221, 221, 221] },
    toothL: { width: 0.2, height: 0.12, depth: 0.02, diffuseColor: [255, 255, 255] },
    toothR: { width: 0.2, height: 0.12, depth: 0.02, diffuseColor: [255, 255, 255] },
    wing1:  { blockName: "Cyan Portal", size: [0.5, 0.5, 0.02] },
    wing2:  { blockName: "Cyan Portal", size: [0.5, 0.5, 0.02] },
    wing3:  { blockName: "Cyan Portal", size: [0.25, 0.25, 0.02] },
    wing4:  { blockName: "Cyan Portal", size: [0.25, 0.25, 0.02] },
    leg1:   { blockName: "Spectral Wood Planks", size: [0.25, 0.5, 0.25] },
    leg2:   { blockName: "Spectral Wood Planks", size: [0.25, 0.5, 0.25] },
    leg3:   { blockName: "Spectral Wood Planks", size: [0.25, 0.5, 0.25] },
    leg4:   { blockName: "Spectral Wood Planks", size: [0.25, 0.5, 0.25] }
};

function lerp(a, b, t) { return a + (b - a) * t; }

const removeSpecificPet = (petIndex) => {
    let pet = allActivePets[petIndex];
    if (pet) {
        pet.parts.forEach(id => {
            try { api.deleteMeshEntity(id); } catch (e) {}
        });
        allActivePets.splice(petIndex, 1);
    }
};

const hidePetOnLeave = (petIndex) => {
    let pet = allActivePets[petIndex];
    if (!pet) return;
    pet.parts.forEach(id => {
        try { api.deleteMeshEntity(id); } catch (e) {}
    });
    sleepingPets.push({
        type: pet.type,
        ownerDbId: pet.ownerDbId,
        ownerName: pet.ownerName,
        hp: pet.hp,
        curPos: pet.curPos,
        facing: pet.facing
    });
    allActivePets.splice(petIndex, 1);
};

const updatePetUI = (pet) => {
    if (!pet) return;
    const barLength = 8;
    const filled = Math.max(0, Math.round((pet.hp / PET_MAX_HP) * barLength));
    let barStr = "";
    for (let i = 0; i < barLength; i++) barStr += i < filled ? "█" : "░";

    let petDisplay = "Pet";
    if (pet.type === "golem") petDisplay = "Gold Golem";
    if (pet.type === "slime") petDisplay = "Ice Slime";
    if (pet.type === "shrimp") petDisplay = "Shrimp";
    if (pet.type === "seedling") petDisplay = "Seedling";
    if (pet.type === "harmonizer") petDisplay = "Harmonizer";

    const ownerName = pet.ownerName || "Unknown";

    api.setTargetedPlayerSettingForEveryone(pet.mainPartId, "nameTagInfo", {
        content: [{ str: petDisplay, style: { color: "orange", fontWeight: "bold" } }],
        subtitle: [
            { str: "Owned by " + ownerName + "\n", style: { color: "white", fontSize: "0.8em" } },
            { str: barStr + " " + Math.floor(pet.hp) + " HP", style: { color: pet.hp > 60 ? "lime" : "red" } }
        ],
        backgroundColor: "rgba(0,0,0,0.6)"
    }, true);
};

export function onPlayerClickPet(pId, wasAlt) {
    const held = api.getHeldItem(pId);
    if (!held) return;
    const customName = held.attributes?.customDisplayName;
    const rawName = held.name;

    const isFlute = (rawName === "Iron Spear" && customName === "Flute") ||
                    (rawName === "Gold Spear" && customName === "Ice Flute") ||
                    (rawName === "Wood Spear" && customName === "Shrimp Flute");

    const isSeedlingSummon = (rawName === "Diamond Spear" && customName === "Soul Flute");
    const isHarmonizerSummon = (rawName === "Rubellite Spear" && customName === "Octopus Flute");

    if (isFlute || isSeedlingSummon || isHarmonizerSummon) {
        let playerDbId = api.getPlayerDbId(pId);
        let existingPet = allActivePets.find(p => p.ownerDbId === playerDbId);
        let existingSleeping = sleepingPets.find(p => p.ownerDbId === playerDbId);

        if (existingPet || existingSleeping) {
            api.sendMessage(pId, "You already have a pet active! Let it rest first.", { color: "red" });
            return;
        }

        if (customName === "Flute") spawnGolem(pId);
        else if (customName === "Ice Flute") spawnIceSlime(pId);
        else if (customName === "Shrimp Flute") spawnShrimp(pId);
        else if (isSeedlingSummon) spawnSeedling(pId);
        else if (isHarmonizerSummon) spawnHarmonizer(pId);
    }
}

const spawnGolem = (pId, savedHp, savedFacing) => {
    const pPos = api.getPosition(pId);
    const torsoId = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Block of Gold", size: [0.6, 0.5, 0.4] });
    const headId = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Block of Gold", size: [0.5, 0.5, 0.5] });
    const rodId = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Orange Baked Clay", size: [0.1, 0.4, 0.1] });
    const armLId = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Block of Gold", size: [0.2, 0.4, 0.2] });
    const armRId = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Block of Gold", size: [0.2, 0.4, 0.2] });

    if (torsoId && headId) {
        let newPet = {
            type: "golem", ownerDbId: api.getPlayerDbId(pId), ownerName: api.getEntityName(pId),
            parts: [torsoId, headId, rodId, armLId, armRId],
            torsoId, headId, rodId, armLId, armRId, mainPartId: headId,
            curPos: [pPos[0], pPos[1], pPos[2]], hp: savedHp || PET_MAX_HP,
            combatTarget: null, lastAttack: 0, lastHurt: 0, facing: savedFacing || 0, walkTime: 0,
            spawnTime: api.now(), attackAnim: 0, hurtAnim: 0
        };
        allActivePets.push(newPet);
        updatePetUI(newPet);
        api.playSound(pId, "levelup", 1, 1.2);
    }
};

const spawnIceSlime = (pId, savedHp, savedFacing) => {
    const pPos = api.getPosition(pId);
    const bodyId = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Ice", size: [0.8, 0.8, 0.8] });
    const eyeLId = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Black Concrete", size: [0.15, 0.15, 0.15] });
    const eyeRId = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Black Concrete", size: [0.15, 0.15, 0.15] });

    if (bodyId) {
        let newPet = {
            type: "slime", ownerDbId: api.getPlayerDbId(pId), ownerName: api.getEntityName(pId),
            parts: [bodyId, eyeLId, eyeRId],
            bodyId, eyeLId, eyeRId, mainPartId: bodyId,
            curPos: [pPos[0], pPos[1], pPos[2]], hp: savedHp || PET_MAX_HP,
            combatTarget: null, lastAttack: 0, lastHurt: 0, facing: savedFacing || 0, walkTime: 0,
            spawnTime: api.now(), hurtAnim: 0
        };
        allActivePets.push(newPet);
        updatePetUI(newPet);
        api.playSound(pId, "levelup", 1, 1.2);
    }
};

const spawnShrimp = (pId, savedHp, savedFacing) => {
    const pPos = api.getPosition(pId);

    const head = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Orange Baked Clay", size: [0.4, 0.3, 0.34] });
    const rostrum = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Orange Baked Clay", size: [0.08, 0.08, 0.24] });
    const eyeL = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Black Concrete", size: [0.13, 0.13, 0.13] });
    const eyeR = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Black Concrete", size: [0.13, 0.13, 0.13] });
    const clawL = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Orange Baked Clay", size: [0.22, 0.14, 0.3] });
    const clawR = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Orange Baked Clay", size: [0.22, 0.14, 0.3] });
    const body1 = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Orange Baked Clay", size: [0.5, 0.42, 0.62] });
    const body2 = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Orange Baked Clay", size: [0.38, 0.36, 0.52] });
    const tail = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Orange Baked Clay", size: [0.28, 0.28, 0.42] });
    const tailFanL = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Orange Baked Clay", size: [0.18, 0.12, 0.4] });
    const tailFanR = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Orange Baked Clay", size: [0.18, 0.12, 0.4] });

    if (head) {
        let newPet = {
            type: "shrimp",
            ownerDbId: api.getPlayerDbId(pId),
            ownerName: api.getEntityName(pId),
            parts: [head, rostrum, eyeL, eyeR, clawL, clawR, body1, body2, tail, tailFanL, tailFanR],
            head, rostrum, eyeL, eyeR, clawL, clawR, body1, body2, tail, tailFanL, tailFanR,
            mainPartId: head,
            curPos: [pPos[0], pPos[1], pPos[2]],
            hp: savedHp || PET_MAX_HP,
            combatTarget: null,
            lastAttack: 0,
            lastHurt: 0,
            facing: savedFacing || 0,
            walkTime: 0,
            spawnTime: api.now(),
            attackAnim: 0
        };
        allActivePets.push(newPet);
        updatePetUI(newPet);
        api.playSound(pId, "levelup", 1, 1.2);
    }
};

const spawnSeedling = (pId, savedHp, savedFacing) => {
    const pPos = api.getPosition(pId);

    const pet = {
        type: "seedling",
        ownerDbId: api.getPlayerDbId(pId),
        ownerName: api.getEntityName(pId),
        parts: [],
        curPos: [pPos[0], pPos[1], pPos[2]],
        hp: savedHp || PET_MAX_HP,
        combatTarget: null,
        lastAttack: 0,
        lastHurt: 0,
        facing: savedFacing || 0,
        walkTime: 0,
        spawnTime: api.now(),
        mouthOpen: 0,
        biteAnim: 0
    };

    for (const key in OPTS) {
        const type = OPTS[key].blockName ? "BloxdBlock" : "Box";
        pet[key] = api.attemptCreateMeshEntity(type, OPTS[key]);
        if (pet[key]) pet.parts.push(pet[key]);
    }

    pet.mainPartId = pet.head;

    if (pet.head) {
        allActivePets.push(pet);
        updatePetUI(pet);
        api.playSound(pId, "levelup", 1, 1.2);
    }
};

const spawnHarmonizer = (pId, savedHp, savedFacing) => {
    const pPos = api.getPosition(pId);
    const head = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Purple Concrete", size: [1.12, 1.08, 0.92] });
    const mask = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Purple Ceramic", size: [0.88, 0.82, 0.01] });
    const eye1 = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Black Concrete", size: [0.17, 0.2, 0.01] });
    const eye2 = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Black Concrete", size: [0.17, 0.2, 0.01] });
    const spike = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Purple Concrete", size: [0.18, 0.36, 0.18] });
    const collar = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Yellow Chalk", size: [1.10, 0.22, 0.92] });

    const parts = [head, mask, eye1, eye2, spike, collar];
    const newPet = {
        type: "harmonizer",
        ownerDbId: api.getPlayerDbId(pId),
        ownerName: api.getEntityName(pId),
        parts: parts,
        head, mask, eye1, eye2, spike, collar,
        mainPartId: head,
        curPos: [pPos[0], pPos[1], pPos[2]],
        hp: savedHp || PET_MAX_HP,
        combatTarget: null,
        lastAttack: 0,
        lastHurt: 0,
        facing: savedFacing || 0,
        walkTime: 0,
        spawnTime: api.now(),
        attackAnim: 0
    };

    for (let i = 0; i < 4; i++) {
        const m = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Purple Concrete", size: [0.92, 0.18, 0.48] });
        newPet["mantle" + i] = m;
        newPet.parts.push(m);
    }
    for (let i = 0; i < 8; i++) {
        const t = api.attemptCreateMeshEntity("BloxdBlock", { blockName: "Purple Concrete", size: [0.13, 0.62, 0.13] });
        newPet["tentacle" + i] = t;
        newPet.parts.push(t);
    }

    if (head) {
        allActivePets.push(newPet);
        updatePetUI(newPet);
        api.playSound(pId, "levelup", 1, 1.2);
    }
};

export function onPlayerDamagingMeshEntityPet(attackerId, damagedId, damageDealt, item) {
    for (let i = 0; i < allActivePets.length; i++) {
        let pet = allActivePets[i];
        if (pet.parts.includes(damagedId)) {
            pet.hp -= damageDealt;
            pet.combatTarget = attackerId;
            updatePetUI(pet);
            let ownerSessionId = api.getPlayerIdFromDbId(pet.ownerDbId);
            if (ownerSessionId) api.playSound(ownerSessionId, "hit2", 1, 0.8);
            if (pet.hp <= 0) {
                if (ownerSessionId) api.sendMessage(ownerSessionId, "Your pet died while protecting you!", { color: "red" });
                removeSpecificPet(i);
            }
            break;
        }
    }
};

export function onPlayerDamagingMobPet(pId, mobId) {
    const attackerDbId = api.getPlayerDbId(pId);
    allActivePets.forEach(pet => { if (pet.ownerDbId === attackerDbId) pet.combatTarget = mobId; });
};

export function onMobDamagingPlayerPet(mobId, pId) {
    const dbId = api.getPlayerDbId(pId);
    allActivePets.forEach(pet => { if (pet.ownerDbId === dbId) pet.combatTarget = mobId; });
};

export function tickPet() {
    const now = api.now();
    for (let i = allActivePets.length - 1; i >= 0; i--) {
        const pet = allActivePets[i];
        let ownerSessionId = api.getPlayerIdFromDbId(pet.ownerDbId);
        if (!ownerSessionId) continue;

        const pPos = api.getPosition(ownerSessionId);
        if (!pPos) continue;

        let targetId = pet.combatTarget;
        let targetPos = null;
        if (targetId) {
            try {
                let valid = false;
                if (typeof api.checkValid === "function") {
                    valid = api.checkValid(targetId);
                } else {
                    const p = api.getPosition(targetId);
                    valid = p && p[0] !== null && p[0] !== undefined;
                }
                if (valid) {
                    if (api.isAlive(targetId)) targetPos = api.getPosition(targetId);
                    else pet.combatTarget = null;
                } else {
                    pet.combatTarget = null;
                }
            } catch (e) { pet.combatTarget = null; }
        }

        const goalPos = targetPos ? targetPos : pPos;
        const dx = goalPos[0] - pet.curPos[0];
        const dy = goalPos[1] - pet.curPos[1];
        const dz = goalPos[2] - pet.curPos[2];
        const dist = Math.sqrt(dx * dx + dz * dz);

        const moving = dist > 3.5;
        const stopDist = (pet.type === "golem") ? 1.5 : ((pet.type === "seedling" && targetPos) ? 1.3 : 3.5);

        if (dist > 35) {
            pet.curPos = [pPos[0], pPos[1], pPos[2]];
        } else if (dist > stopDist) {
            const speed = targetPos ? (pet.type === "seedling" ? 0.28 : 0.22) : 0.16;
            pet.curPos[0] += (dx / dist) * speed;
            pet.curPos[2] += (dz / dist) * speed;
            pet.curPos[1] += (goalPos[1] - pet.curPos[1]) * 0.1;
            pet.walkTime += speed;
        }

        const angle = Math.atan2(dx, dz);
        let angleDiff = angle - pet.facing;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        pet.facing += angleDiff * 0.15;

        if (pet.type === "shrimp") {
            pet.attackAnim *= 0.85;

            const swim = Math.sin(now * 0.008 + pet.spawnTime * 0.001);
            const swim2 = Math.sin(now * 0.008 + pet.spawnTime * 0.001 + 1.7);
            const idleBob = Math.sin(now * 0.004 + pet.spawnTime * 0.001) * 0.04;

            const fX = Math.sin(pet.facing);
            const fZ = Math.cos(pet.facing);
            const sX = Math.cos(pet.facing);
            const sZ = -Math.sin(pet.facing);

            const movingAmount = targetPos ? Math.min(1, dist / 6) : Math.min(1, dist / 5);
            const bodySwing = swim * 0.07 * movingAmount;
            const bodySwing2 = swim2 * 0.05 * movingAmount;
            const tailSwing = swim * 0.22;
            const clawIdle = swim * 0.12;
            const clawAttack = pet.attackAnim * Math.sin(pet.attackAnim * Math.PI);

            const baseY = pet.curPos[1] + 0.65 + idleBob;

            api.setPosition(pet.head, [pet.curPos[0] + fX * 0.38, baseY, pet.curPos[2] + fZ * 0.38]);
            api.setPosition(pet.rostrum, [pet.curPos[0] + fX * 0.62, baseY - 0.02, pet.curPos[2] + fZ * 0.62]);
            api.setPosition(pet.eyeL, [pet.curPos[0] + fX * 0.56 + sX * 0.2, baseY + 0.2, pet.curPos[2] + fZ * 0.56 + sZ * 0.2]);
            api.setPosition(pet.eyeR, [pet.curPos[0] + fX * 0.56 - sX * 0.2, baseY + 0.2, pet.curPos[2] + fZ * 0.56 - sZ * 0.2]);

            const clawPosR = [
                pet.curPos[0] + fX * (0.5 + clawAttack * 0.2) - sX * (0.3 + clawIdle),
                baseY - 0.05,
                pet.curPos[2] + fZ * (0.5 + clawAttack * 0.2) - sZ * (0.3 + clawIdle)
            ];
            api.setPosition(pet.clawL, [
                pet.curPos[0] + fX * (0.5 + clawAttack * 0.2) + sX * (0.3 + clawIdle),
                baseY - 0.05,
                pet.curPos[2] + fZ * (0.5 + clawAttack * 0.2) + sZ * (0.3 + clawIdle)
            ]);
            api.setPosition(pet.clawR, clawPosR);

            api.setPosition(pet.body1, [pet.curPos[0] - fX * 0.05 + sX * bodySwing, baseY - 0.02 + bodySwing2 * 0.5, pet.curPos[2] - fZ * 0.05 + sZ * bodySwing]);
            api.setPosition(pet.body2, [pet.curPos[0] - fX * 0.48 - sX * bodySwing2, baseY - 0.04 + bodySwing * 0.5, pet.curPos[2] - fZ * 0.48 - sZ * bodySwing2]);
            api.setPosition(pet.tail, [pet.curPos[0] - fX * 0.85 - sX * tailSwing * 0.35, baseY - 0.07, pet.curPos[2] - fZ * 0.85 - sZ * tailSwing * 0.35]);
            api.setPosition(pet.tailFanL, [pet.curPos[0] - fX * 1.12 + sX * (0.18 + tailSwing * 0.45), baseY - 0.08, pet.curPos[2] - fZ * 1.12 + sZ * (0.18 + tailSwing * 0.45)]);
            api.setPosition(pet.tailFanR, [pet.curPos[0] - fX * 1.12 - sX * (0.18 + tailSwing * 0.45), baseY - 0.08, pet.curPos[2] - fZ * 1.12 - sZ * (0.18 + tailSwing * 0.45)]);

            if (targetPos && dist <= PET_REACH_SHRIMP && now > pet.lastAttack + 1500) {
                let killed = false;
                try { killed = api.applyHealthChange(targetId, -PET_DAMAGE_SHRIMP, ownerSessionId); } catch (e) { pet.combatTarget = null; }
                if (killed) pet.combatTarget = null;
                try { api.playSound(ownerSessionId, "gravel1", 0.8, 2); } catch (e) {}
                try {
                    api.playParticleEffect({
                        texture: "bubble",
                        pos1: clawPosR,
                        pos2: [targetPos[0], targetPos[1] + 1, targetPos[2]],
                        minLifeTime: 0.15, maxLifeTime: 0.4, manualEmitCount: 10,
                        colorGradients: [{ timeFraction: 0, minColor: [200, 140, 60, 1], maxColor: [230, 180, 110, 1] }],
                        velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
                        blendMode: 1, gravity: [0, -6, 0], dir1: [dx / dist, 0.2, dz / dist], dir2: [dx / dist, 0.4, dz / dist],
                        minEmitPower: 4, maxEmitPower: 7, minSize: 0.06, maxSize: 0.15, hideDist: 100
                    });
                } catch (e) {}
                pet.lastAttack = now;
                pet.attackAnim = 1;
            }
        }
        else if (pet.type === "slime") {
            const bounce = Math.abs(Math.sin(pet.walkTime * 4)) * 0.6;
            api.setPosition(pet.bodyId, [pet.curPos[0], pet.curPos[1] + bounce + 0.4, pet.curPos[2]]);
            const fX = Math.sin(pet.facing); const fZ = Math.cos(pet.facing);
            const sX = Math.cos(pet.facing); const sZ = -Math.sin(pet.facing);
            api.setPosition(pet.eyeLId, [pet.curPos[0] + (sX * 0.2) + (fX * 0.41), pet.curPos[1] + bounce + 0.6, pet.curPos[2] + (sZ * 0.2) + (fZ * 0.41)]);
            api.setPosition(pet.eyeRId, [pet.curPos[0] - (sX * 0.2) + (fX * 0.41), pet.curPos[1] + bounce + 0.6, pet.curPos[2] - (sZ * 0.2) + (fZ * 0.41)]);
            if (targetPos && dist <= PET_REACH_SLIME && now > pet.lastAttack + 2000) {
                let killed = false;
                try { killed = api.applyHealthChange(targetId, -PET_DAMAGE_SLIME, ownerSessionId); } catch (e) { pet.combatTarget = null; }
                if (!killed) {
                    try { api.applyEffect(targetId, "Slowness", 3000, { inbuiltLevel: 2 }); } catch (e) {}
                } else {
                    pet.combatTarget = null;
                }
                try { api.playSound(ownerSessionId, "splash1", 1, 1.5, { playerIdOrPos: targetPos }); } catch (e) {}
                try {
                    api.playParticleEffect({
                        texture: "bubble",
                        pos1: [pet.curPos[0], pet.curPos[1] + bounce + 0.5, pet.curPos[2]],
                        pos2: [targetPos[0], targetPos[1] + 1, targetPos[2]],
                        minLifeTime: 0.2, maxLifeTime: 0.5, manualEmitCount: 10,
                        colorGradients: [{ timeFraction: 0, minColor: [150, 200, 255, 1], maxColor: [200, 255, 255, 1] }],
                        velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
                        blendMode: 1, gravity: [0, -2, 0], dir1: [dx / dist, 0.2, dz / dist], dir2: [dx / dist, 0.4, dz / dist],
                        minEmitPower: 5, maxEmitPower: 8, minSize: 0.1, maxSize: 0.3, hideDist: 100
                    });
                } catch (e) {}
                pet.lastAttack = now;
            }
        }
        else if (pet.type === "golem") {
            pet.attackAnim *= 0.82;
            const bob = Math.sin((now - pet.spawnTime) * 0.003) * 0.05 + (moving ? Math.abs(Math.sin(pet.walkTime * 7)) * 0.07 : 0);
            const aS = pet.attackAnim * Math.sin(pet.attackAnim * Math.PI) * 0.9;
            const sX = Math.cos(pet.facing); const sZ = -Math.sin(pet.facing);
            const fX = Math.sin(pet.facing); const fZ = Math.cos(pet.facing);

            api.setPosition(pet.torsoId, [pet.curPos[0], pet.curPos[1] + 0.52 + bob, pet.curPos[2]]);
            api.setPosition(pet.headId, [pet.curPos[0], pet.curPos[1] + 1.03 + bob * 1.25, pet.curPos[2]]);
            api.setPosition(pet.rodId, [pet.curPos[0], pet.curPos[1] + 1.39 + bob * 1.5, pet.curPos[2]]);

            const lS = (moving ? Math.sin(pet.walkTime * 7) * 0.22 : 0) + aS * 0.65;
            const rS = (moving ? -Math.sin(pet.walkTime * 7) * 0.22 : 0) + aS * 0.95;
            api.setPosition(pet.armLId, [pet.curPos[0] + sX * 0.39 + fX * lS * 0.13, pet.curPos[1] + 0.61 + bob, pet.curPos[2] + sZ * 0.39 + fZ * lS * 0.13]);
            api.setPosition(pet.armRId, [pet.curPos[0] - sX * 0.39 + fX * rS * 0.13, pet.curPos[1] + 0.61 + bob, pet.curPos[2] - sZ * 0.39 + fZ * rS * 0.13]);

            if (targetPos && dist <= PET_REACH_GOLEM && now > pet.lastAttack + PET_ATTACK_COOLDOWN) {
                let killed = false;
                try { killed = api.applyHealthChange(targetId, -PET_DAMAGE_GOLEM, ownerSessionId); } catch (e) { pet.combatTarget = null; }
                if (killed) pet.combatTarget = null;
                try { api.playSound(ownerSessionId, "hit1", 0.8, 1.2, { playerIdOrPos: targetPos }); } catch (e) {}
                pet.lastAttack = now; pet.attackAnim = 1;
            }
        }
        else if (pet.type === "seedling") {
            let targetT = 0;
            if (targetPos) targetT = 1;

            if (pet.combatTarget && targetPos && dist <= 1.6 && now > pet.lastAttack + 1000) {
                try { api.applyHealthChange(pet.combatTarget, -PET_DAMAGE_SEEDLING, ownerSessionId); } catch (e) { pet.combatTarget = null; }
                try { api.playSound(ownerSessionId, "eat1", 0.9, 1.4, { playerIdOrPos: targetPos }); } catch (e) {}
                pet.lastAttack = now;
                pet.biteAnim = 1;
            }

            if (pet.biteAnim > 0.1) targetT = 0;

            pet.biteAnim *= 0.85;
            if (pet.biteAnim < 0.05) pet.biteAnim = 0;

            pet.mouthOpen = lerp(pet.mouthOpen, targetT, 0.25);
            if (pet.mouthOpen < 0.01) pet.mouthOpen = 0;
            if (pet.mouthOpen > 0.99) pet.mouthOpen = 1;

            const t = pet.mouthOpen;
            const easeT = Math.sin(t * Math.PI / 2);

            const fX = Math.sin(pet.facing);
            const fZ = Math.cos(pet.facing);
            const sX = Math.cos(pet.facing);
            const sZ = -Math.sin(pet.facing);
            const cx = pet.curPos[0];
            const cy = pet.curPos[1];
            const cz = pet.curPos[2];

            const bob = Math.sin((now - pet.spawnTime) * 0.003) * 0.05 + (moving ? Math.abs(Math.sin(pet.walkTime * 14)) * 0.07 : 0);
            const legSwing = moving ? Math.sin(pet.walkTime * 14) * 0.32 : 0;

            for (const key in M1) {
                if (!pet[key]) continue;

                const m1 = M1[key];
                const m2 = M2[key];

                const px = lerp(m1.pos[0], m2.pos[0], t);
                const py = lerp(m1.pos[1], m2.pos[1], easeT);
                const pz = m1.pos[2];

                const rx = lerp(m1.rot[0], -m2.rot[0], t);
                const ry = lerp(m1.rot[1], m2.rot[1], t);
                const rz = lerp(m1.rot[2], m2.rot[2], t);

                const legOffset = (key === "leg1" || key === "leg3") ? legSwing : ((key === "leg2" || key === "leg4") ? -legSwing : 0);

                api.setPosition(pet[key], [
                    cx + sX * px + fX * pz,
                    cy + py + bob + legOffset,
                    cz + sZ * px + fZ * pz
                ]);
                api.setEntityRotation(pet[key], rx, pet.facing + ry, rz);
            }
        }
        else if (pet.type === "harmonizer") {
            const bob = Math.sin((now - pet.spawnTime) * 0.003) * 0.05 + (moving ? Math.abs(Math.sin(pet.walkTime * 7)) * 0.07 : 0);

            const fX = Math.sin(pet.facing);
            const fZ = Math.cos(pet.facing);
            const sX = Math.cos(pet.facing);
            const sZ = -Math.sin(pet.facing);

            const cx = pet.curPos[0];
            const cy = pet.curPos[1];
            const cz = pet.curPos[2];

            api.setPosition(pet.head, [cx, cy + 2.40 + bob, cz]);
            api.setPosition(pet.mask, [cx + fX * 0.51, cy + 2.43 + bob, cz + fZ * 0.51]);
            api.setPosition(pet.eye1, [cx + fX * 0.59 + sX * 0.30, cy + 2.49 + bob, cz + fZ * 0.59 + sZ * 0.30]);
            api.setPosition(pet.eye2, [cx + fX * 0.59 - sX * 0.30, cy + 2.49 + bob, cz + fZ * 0.59 - sZ * 0.30]);
            api.setPosition(pet.spike, [cx - fX * 0.1, cy + 3.12 + bob, cz - fZ * 0.1]);
            api.setPosition(pet.collar, [cx, cy + 2.15 + bob, cz]);

            for (let j = 0; j < 4; j++) {
                let ang = j * Math.PI / 2;
                let mx = Math.cos(ang); let mz = Math.sin(ang);
                api.setPosition(pet["mantle" + j], [cx + sX * mx * 0.86 - fX * mz * 0.86, cy + 1.90 + bob, cz + sZ * mx * 0.86 - fZ * mz * 0.86]);
            }
            for (let j = 0; j < 8; j++) {
                let ang = j * Math.PI / 4 + Math.PI / 8;
                let dx2 = Math.cos(ang); let dz2 = Math.sin(ang);
                let bend = (j % 2 === 0) ? 0.22 : -0.22;
                let radius = 0.55 + 1 * 0.20;
                let px = dx2 * radius + bend * 1 * dz2;
                let pz = dz2 * radius - bend * 1 * dx2;
                let py = 1.60 - 1 * 0.45;
                api.setPosition(pet["tentacle" + j], [cx + sX * px - fX * pz, cy + py + bob, cz + sZ * px - fZ * pz]);
            }

            if (targetPos && dist <= PET_REACH_HARMONIZER && now > pet.lastAttack + 1500) {
                let killed = false;
                try { killed = api.applyHealthChange(targetId, -PET_DAMAGE_HARMONIZER, ownerSessionId); } catch (e) { pet.combatTarget = null; }
                if (killed) pet.combatTarget = null;
                try { api.playSound(ownerSessionId, "ZombieGrunt1", 0.6, 1.2, { playerIdOrPos: targetPos }); } catch (e) {}
                try {
                    api.playParticleEffect({
                        texture: "soul_0",
                        pos1: [cx, cy + 1.0 + bob, cz],
                        pos2: [targetPos[0], targetPos[1] + 1, targetPos[2]],
                        minLifeTime: 0.3, maxLifeTime: 0.6, manualEmitCount: 12,
                        colorGradients: [{ timeFraction: 0, minColor: [180, 100, 220, 1], maxColor: [230, 160, 255, 1] }],
                        velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
                        blendMode: 1, gravity: [0, -1, 0], dir1: [dx / dist, 0.3, dz / dist], dir2: [dx / dist, 0.5, dz / dist],
                        minEmitPower: 3, maxEmitPower: 6, minSize: 0.1, maxSize: 0.25, hideDist: 100
                    });
                } catch (e) {}
                pet.lastAttack = now;
            }
        }

        if (pet.type !== "seedling") {
            pet.parts.forEach(id => { try { api.setEntityRotation(id, 0, pet.facing, 0); } catch (e) {} });
        }

        if (pet.type === "shrimp") {
            const swimRot = Math.sin(now * 0.008 + pet.spawnTime * 0.001);
            const bodyRot = swimRot * 0.08;
            const tailRot = swimRot * 0.35;

            api.setEntityRotation(pet.head, 0, pet.facing, 0);
            api.setEntityRotation(pet.rostrum, 0, pet.facing, 0);
            api.setEntityRotation(pet.eyeL, 0, pet.facing, 0);
            api.setEntityRotation(pet.eyeR, 0, pet.facing, 0);
            api.setEntityRotation(pet.clawL, 0, pet.facing + 0.3, 0);
            api.setEntityRotation(pet.clawR, 0, pet.facing - 0.3, 0);
            api.setEntityRotation(pet.body1, 0, pet.facing + bodyRot, 0);
            api.setEntityRotation(pet.body2, 0, pet.facing - bodyRot * 1.4, 0);
            api.setEntityRotation(pet.tail, 0, pet.facing - tailRot, 0);
            api.setEntityRotation(pet.tailFanL, 0, pet.facing - tailRot * 1.25, 0);
            api.setEntityRotation(pet.tailFanR, 0, pet.facing - tailRot * 1.25, 0);
        }

        if (pet.type === "harmonizer") {
            for (let j = 0; j < 4; j++) {
                let ang = j * Math.PI / 2;
                api.setEntityRotation(pet["mantle" + j], 0, pet.facing - ang, 0.12);
            }
            for (let j = 0; j < 8; j++) {
                let ang = j * Math.PI / 4 + Math.PI / 8;
                let bend = (j % 2 === 0) ? 0.22 : -0.22;
                api.setEntityRotation(pet["tentacle" + j], 0, pet.facing - ang, bend * 0.65);
            }
        }

        if (targetId && dist <= 1.8 && now > pet.lastHurt + 1000) {
            pet.hp -= 5; updatePetUI(pet);
            if (pet.hp <= 0) {
                if (ownerSessionId) api.sendMessage(ownerSessionId, "Your pet died!", { color: "red" });
                removeSpecificPet(i);
                continue;
            }
            pet.lastHurt = now;
        }
    }
};

export function onPlayerLeavePet(pId) {
    const dbId = api.getPlayerDbId(pId);
    for (let i = allActivePets.length - 1; i >= 0; i--) {
        if (allActivePets[i].ownerDbId === dbId) {
            hidePetOnLeave(i);
        }
    }
};

export function onPlayerJoinPet(pId, fromGameReset) {
    const dbId = api.getPlayerDbId(pId);
    for (let i = sleepingPets.length - 1; i >= 0; i--) {
        const saved = sleepingPets[i];
        if (saved.ownerDbId === dbId) {
            sleepingPets.splice(i, 1);
            if (saved.type === "golem") spawnGolem(pId, saved.hp, saved.facing);
            else if (saved.type === "slime") spawnIceSlime(pId, saved.hp, saved.facing);
            else if (saved.type === "shrimp") spawnShrimp(pId, saved.hp, saved.facing);
            else if (saved.type === "seedling") spawnSeedling(pId, saved.hp, saved.facing);
            else if (saved.type === "harmonizer") spawnHarmonizer(pId, saved.hp, saved.facing);
        }
    }
};
