import { cineRitual, cineIntro, cineDefeat, cineTrack, cineTick, cineBusy, cineAbort, cineAbortAll } from "./boss_cine.js";

var J3LUE_ARENA_POS1 = [193.5, -158, 503.5];
var J3LUE_ARENA_POS2 = [241.5, -181, 441.5];
var OP_ARENA_POS1 = [192.5, -158, 608.5];
var OP_ARENA_POS2 = [241.5, -181, 546.5];
var SUSSY_ARENA_POS1 = [332.5, -180, 546.5];
var SUSSY_ARENA_POS2 = [283.5, -159, 608.5];

var BOSS_SPAWN_DELAY = 5 * 20;
var BOSS_SKILL_COOLDOWN = 15 * 20;

var J3LUE_HEALTH = 5000;
var J3LUE_NAME = "J3LUE";
var J3LUE_DAMAGE = 60;
var J3LUE_ATTACK_INTERVAL = 800;
var J3LUE_ATTACK_RADIUS = 6;
var J3LUE_CHASE_RADIUS = 80;
var J3LUE_HOSTILITY_RADIUS = 100;
var J3LUE_WALK_SPEED = 6;
var J3LUE_RUN_SPEED = 7;
var J3LUE_SCALE = 5;
var J3LUE_EVADE_CHANCE = 0.65;
var J3LUE_ZOMBIE_COUNT = 10;
var J3LUE_ZOMBIE_RADIUS = 4;

var OP_HEALTH = 8500;
var OP_NAME = "Op";
var OP_MOB_TYPE = "Cave Golem";
var OP_MOB_VARIATION = "corrupted";
var OP_DAMAGE = 50;
var OP_ATTACK_INTERVAL = 900;
var OP_ATTACK_RADIUS = 6;
var OP_CHASE_RADIUS = 90;
var OP_HOSTILITY_RADIUS = 110;
var OP_WALK_SPEED = 6;
var OP_RUN_SPEED = 7;
var OP_SCALE = 5;
var OP_EVADE_CHANCE = 0.6;
var OP_SKILL_RADIUS = 15;
var OP_WEAKNESS_DURATION = 15 * 20;
var OP_MIND_CONTROL_DURATION = 5 * 20;
var OP_PULL_RADIUS = 3;
var OP_SPIN_SPEED = 0.15;
var OP_LIFT_HEIGHT = 3;

var SUSSY_NAME = "Sussyprime";
var SUSSY_MOB_TYPE = "Bobino Musculino";
var SUSSY_HEALTH = 500000;
var SUSSY_DAMAGE = 200;
var SUSSY_ATTACK_INTERVAL = 2200;
var SUSSY_ATTACK_RADIUS = 9;
var SUSSY_CHASE_RADIUS = 40;
var SUSSY_HOSTILITY_RADIUS = 60;
var SUSSY_WALK_SPEED = 4;
var SUSSY_RUN_SPEED = 5;
var SUSSY_SCALE = 8;
var SUSSY_EVADE_CHANCE = 0.5;
var SUSSY_DAMAGE_REDUCTION = 0.6;

var SUSSY_SLAM_COOLDOWN = 20 * 20;
var SUSSY_SLAM_RADIUS = 25;
var SUSSY_SLAM_DAMAGE = 150;
var SUSSY_SLAM_KNOCKBACK = 50;

var j3lueId = null;
var j3lueSpawnTimer = 0;
var j3lueArenaActive = false;
var j3lueInside = {};

var j3lueSkillTimer = BOSS_SKILL_COOLDOWN;
var j3lueSummonActive = false;
var j3lueSummonStep = 0;
var j3lueSummonTotalSteps = 30;
var j3lueSummonX = 0;
var j3lueSummonY = 0;
var j3lueSummonZ = 0;

var opId = null;
var opSpawnTimer = 0;
var opArenaActive = false;
var opInside = {};

var opSkillTimer = BOSS_SKILL_COOLDOWN;
var opSkillPhase = 0;
var opAuraActive = false;
var opAuraStep = 0;
var opAuraTotalSteps = 30;
var opAuraX = 0;
var opAuraY = 0;
var opAuraZ = 0;

var mindControlVictims = {};
var mindControlActive = false;
var mindControlStart = 0;
var mindControlAngle = 0;

var sussyId = null;
var sussySpawnTimer = 0;
var sussyArenaActive = false;
var sussyInside = {};

var sussySlamTimer = SUSSY_SLAM_COOLDOWN;
var sussySlamActive = false;
var sussySlamStep = 0;
var sussySlamX = 0;
var sussySlamY = 0;
var sussySlamZ = 0;

var sussySlamAnimation = {
    animationDurationMs: 600,
    loop: false,
    nodeAnimations: {
        ArmRightMesh: {
            timeline: [
                { timeFraction: 0, rotation: { point: [0, 0, 0] } },
                { timeFraction: 0.4, rotation: { point: [-1.4, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 1, rotation: { point: [2.1, 0, 0], lerpMode: "catmull-rom-spline" } }
            ]
        },
        ArmLeftMesh: {
            timeline: [
                { timeFraction: 0, rotation: { point: [0, 0, 0] } },
                { timeFraction: 0.4, rotation: { point: [-1.4, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 1, rotation: { point: [2.1, 0, 0], lerpMode: "catmull-rom-spline" } }
            ]
        },
        TorsoNode: {
            timeline: [
                { timeFraction: 0, rotation: { point: [0, 0, 0] } },
                { timeFraction: 0.4, rotation: { point: [-0.17, 0, 0], lerpMode: "catmull-rom-spline" } },
                { timeFraction: 1, rotation: { point: [0.26, 0, 0], lerpMode: "catmull-rom-spline" } }
            ]
        }
    }
};

function isInArena(playerId, pos1, pos2) {
    var pos = null;
    try {
        pos = api.getPosition(playerId);
    } catch (e) {
        return false;
    }
    if (!pos) return false;

    var minX = Math.min(pos1[0], pos2[0]);
    var maxX = Math.max(pos1[0], pos2[0]);
    var minY = Math.min(pos1[1], pos2[1]);
    var maxY = Math.max(pos1[1], pos2[1]);
    var minZ = Math.min(pos1[2], pos2[2]);
    var maxZ = Math.max(pos1[2], pos2[2]);

    return pos[0] >= minX && pos[0] <= maxX &&
           pos[1] >= minY && pos[1] <= maxY &&
           pos[2] >= minZ && pos[2] <= maxZ;
}

function emitPoint(x, y, z, color, size, count) {
    try {
        api.playParticleEffect({
            texture: "glint",
            pos1: [x - 0.1, y, z - 0.1],
            pos2: [x + 0.1, y + 0.15, z + 0.1],
            dir1: [0, 0.2, 0],
            dir2: [0, 0.5, 0],
            minLifeTime: 0.6,
            maxLifeTime: 1.2,
            minEmitPower: 0.1,
            maxEmitPower: 0.3,
            minSize: size * 0.6,
            maxSize: size,
            manualEmitCount: count || 8,
            gravity: [0, -0.2, 0],
            colorGradients: [
                { timeFraction: 0, minColor: [color[0], color[1], color[2], 1], maxColor: [color[0], color[1], color[2], 1] },
                { timeFraction: 1, minColor: [color[0], color[1], color[2], 0], maxColor: [color[0], color[1], color[2], 0] }
            ],
            velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
            blendMode: 1
        });
    } catch (e) {}
}

function drawCircle(centerX, centerY, centerZ, radius, points, color) {
    for (var i = 0; i < points; i++) {
        var angle = (Math.PI * 2 / points) * i;
        var px = centerX + Math.cos(angle) * radius;
        var pz = centerZ + Math.sin(angle) * radius;
        emitPoint(px, centerY, pz, color, 0.18, 6);
    }
}

function drawStar(centerX, centerY, centerZ, outerR, innerR, color) {
    for (var i = 0; i < 10; i++) {
        var angle = (Math.PI / 5) * i - Math.PI / 2;
        var r = (i % 2 === 0) ? outerR : innerR;
        var px = centerX + Math.cos(angle) * r;
        var pz = centerZ + Math.sin(angle) * r;
        emitPoint(px, centerY, pz, color, 0.2, 8);
    }
}

function emitPurpleAura(centerX, centerY, centerZ, radius, intensity) {
    try {
        api.playParticleEffect({
            texture: "soul_0",
            pos1: [centerX - radius, centerY - 0.5, centerZ - radius],
            pos2: [centerX + radius, centerY + 0.5, centerZ + radius],
            dir1: [0, 0.5, 0],
            dir2: [0, 1, 0],
            minLifeTime: 1.2,
            maxLifeTime: 2.5,
            minEmitPower: 0.3,
            maxEmitPower: 0.8,
            minSize: 0.25,
            maxSize: 0.5,
            manualEmitCount: intensity || 60,
            gravity: [0, -0.3, 0],
            colorGradients: [
                { timeFraction: 0, minColor: [140, 30, 220, 1], maxColor: [220, 100, 255, 1] },
                { timeFraction: 0.6, minColor: [100, 20, 180, 0.8], maxColor: [180, 60, 240, 0.8] },
                { timeFraction: 1, minColor: [60, 10, 120, 0], maxColor: [100, 30, 160, 0] }
            ],
            velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
            blendMode: 1
        });
    } catch (e) {}
}

function emitPurpleSwirl(centerX, centerY, centerZ, radius, angleOffset, intensity) {
    try {
        api.playParticleEffect({
            texture: "effect_5",
            pos1: [centerX - radius, centerY, centerZ - radius],
            pos2: [centerX + radius, centerY + 0.3, centerZ + radius],
            dir1: [-Math.cos(angleOffset), 0.3, -Math.sin(angleOffset)],
            dir2: [Math.cos(angleOffset), 0.6, Math.sin(angleOffset)],
            minLifeTime: 0.8,
            maxLifeTime: 1.6,
            minEmitPower: 0.5,
            maxEmitPower: 1.2,
            minSize: 0.2,
            maxSize: 0.4,
            manualEmitCount: intensity || 40,
            gravity: [0, -0.5, 0],
            colorGradients: [
                { timeFraction: 0, minColor: [180, 60, 255, 1], maxColor: [255, 150, 255, 1] },
                { timeFraction: 1, minColor: [100, 20, 160, 0], maxColor: [150, 60, 220, 0] }
            ],
            velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
            blendMode: 1
        });
    } catch (e) {}
}

function applyJ3LUENameTag(mobId) {
    try {
        api.setTargetedPlayerSettingForEveryone(mobId, "nameTagInfo", {
            backgroundColor: "#1a0000",
            content: [
                { icon: "skull", mainRGB: "#ff3333", chatTag: [] },
                { str: " " + J3LUE_NAME, style: { color: "skyblue" } }
            ],
            subtitle: [
                { str: "BOSS", style: { color: "#ff6666", fontWeight: "bold" } }
            ],
            subtitleBackgroundColor: "#1a0000",
            healthbar: { display: "always", foregroundColour: "#ff3333", height: "32" },
            border: { colour: "#ff3333", style: "glow", applyTo: "both" },
            minLighting: 1
        }, true);
    } catch (e) {}

    try {
        api.setTargetedPlayerSettingForEveryone(mobId, "nameColour", "red", true);
    } catch (e) {}
}

function applyOpNameTag(mobId) {
    try {
        api.setTargetedPlayerSettingForEveryone(mobId, "nameTagInfo", {
            backgroundColor: "#1a001a",
            content: [
                { icon: "eye", mainRGB: "#cc66ff", chatTag: [] },
                { str: " " + OP_NAME, style: { color: "violet" } }
            ],
            subtitle: [
                { str: "BOSS", style: { color: "#cc66ff", fontWeight: "bold" } }
            ],
            subtitleBackgroundColor: "#1a001a",
            healthbar: { display: "always", foregroundColour: "#cc66ff", height: "32" },
            border: { colour: "#cc66ff", style: "glow", applyTo: "both" },
            minLighting: 1
        }, true);
    } catch (e) {}

    try {
        api.setTargetedPlayerSettingForEveryone(mobId, "nameColour", "purple", true);
    } catch (e) {}
}

function applySussyNameTag(mobId) {
    try {
        api.setTargetedPlayerSettingForEveryone(mobId, "nameTagInfo", {
            backgroundColor: "#1a1a00",
            content: [
                { icon: "skull", mainRGB: "#ffcc00", chatTag: [] },
                { str: " " + SUSSY_NAME, style: { color: "gold" } }
            ],
            subtitle: [
                { str: "BOSS", style: { color: "#ffaa00", fontWeight: "bold" } }
            ],
            subtitleBackgroundColor: "#1a1a00",
            healthbar: { display: "always", foregroundColour: "#ffcc00", height: "32" },
            border: { colour: "#ffcc00", style: "glow", applyTo: "both" },
            minLighting: 1
        }, true);
    } catch (e) {}

    try {
        api.setTargetedPlayerSettingForEveryone(mobId, "nameColour", "gold", true);
    } catch (e) {}
}

function startJ3LUESummon() {
    if (j3lueId === null) return;

    var bossPos = null;
    try { bossPos = api.getPosition(j3lueId); } catch (e) {}
    if (!bossPos) return;

    j3lueSummonX = bossPos[0];
    j3lueSummonY = bossPos[1];
    j3lueSummonZ = bossPos[2];

    j3lueSummonActive = true;
    j3lueSummonStep = 0;

    api.broadcastMessage(J3LUE_NAME + " is charging a summoning ritual...", { color: "purple" });
    try { api.broadcastSound("ZombieGrunt1", 1, 0.4); } catch (e) {}
}

function updateJ3LUESummon() {
    if (!j3lueSummonActive) return;

    j3lueSummonStep++;

    var progress = j3lueSummonStep / j3lueSummonTotalSteps;
    var currentRadius = J3LUE_ZOMBIE_RADIUS * progress;

    if (j3lueSummonStep % 2 === 0) {
        drawCircle(j3lueSummonX, j3lueSummonY - 0.3, j3lueSummonZ, currentRadius, 24, [180, 50, 255]);
        var starOuter = currentRadius * 0.85;
        var starInner = starOuter * 0.38;
        drawStar(j3lueSummonX, j3lueSummonY - 0.25, j3lueSummonZ, starOuter, starInner, [255, 100, 255]);
        emitPurpleAura(j3lueSummonX, j3lueSummonY, j3lueSummonZ, currentRadius, Math.floor(20 + 40 * progress));
    }

    if (j3lueSummonStep >= j3lueSummonTotalSteps) {
        j3lueSummonActive = false;
        finishJ3LUESummon();
    }
}

function finishJ3LUESummon() {
    for (var i = 0; i < J3LUE_ZOMBIE_COUNT; i++) {
        var angle = (Math.PI * 2 * i) / J3LUE_ZOMBIE_COUNT;
        var spawnX = j3lueSummonX + Math.cos(angle) * J3LUE_ZOMBIE_RADIUS;
        var spawnZ = j3lueSummonZ + Math.sin(angle) * J3LUE_ZOMBIE_RADIUS;
        try {
            api.attemptSpawnMob("Draugr Zombie", spawnX, j3lueSummonY + 1, spawnZ, {
                variation: "corrupted",
                playSoundOnSpawn: false
            });
        } catch (e) {}
    }

    api.broadcastMessage(J3LUE_NAME + " has summoned " + J3LUE_ZOMBIE_COUNT + " corrupted zombies!", { color: "purple" });
    try { api.broadcastSound("ZombieGrunt1", 1, 0.5); } catch (e) {}

    j3lueSkillTimer = BOSS_SKILL_COOLDOWN;
}

function spawnJ3LUE() {
    if (j3lueId !== null) return;

    var centerX = (J3LUE_ARENA_POS1[0] + J3LUE_ARENA_POS2[0]) / 2;
    var centerZ = (J3LUE_ARENA_POS1[2] + J3LUE_ARENA_POS2[2]) / 2;
    var floorY = Math.min(J3LUE_ARENA_POS1[1], J3LUE_ARENA_POS2[1]);

    var id = null;
    try {
        id = api.attemptSpawnMob("Draugr Knight", centerX, floorY + 1, centerZ, {
            name: J3LUE_NAME,
            playSoundOnSpawn: true
        });
    } catch (e) {}

    if (!id) {
        api.broadcastMessage(J3LUE_NAME + " failed to spawn! Try again later.", { color: "red" });
        return;
    }

    j3lueId = id;
    j3lueSkillTimer = BOSS_SKILL_COOLDOWN;
    j3lueSummonActive = false;
    j3lueSummonStep = 0;

    try {
        api.setMobSetting(id, "maxHealth", J3LUE_HEALTH);
        api.setMobSetting(id, "initialHealth", J3LUE_HEALTH);
    } catch (e) {}

    try {
        api.setMobSetting(id, "attackDamage", J3LUE_DAMAGE);
        api.setMobSetting(id, "attackInterval", J3LUE_ATTACK_INTERVAL);
        api.setMobSetting(id, "attackRadius", J3LUE_ATTACK_RADIUS);
        api.setMobSetting(id, "chaseRadius", J3LUE_CHASE_RADIUS);
        api.setMobSetting(id, "hostilityRadius", J3LUE_HOSTILITY_RADIUS);
        api.setMobSetting(id, "baseWalkingSpeed", J3LUE_WALK_SPEED);
        api.setMobSetting(id, "baseRunningSpeed", J3LUE_RUN_SPEED);
    } catch (e) {}

    try {
        api.setMobSetting(id, "evadeInfo", {
            probability: J3LUE_EVADE_CHANCE,
            minAngle: Math.PI * 0.35,
            maxAngle: Math.PI * 0.6,
            impulse: 8
        });
    } catch (e) {}

    try { api.setLifeformScale(id, J3LUE_SCALE); } catch (e) {}

    applyJ3LUENameTag(id);

    var players = [];
    var pids = api.getPlayerIds();
    for (var i = 0; i < pids.length; i++) {
        if (j3lueInside[pids[i]]) players.push(pids[i]);
    }
    cineIntro("j3lue", id, J3LUE_ARENA_POS1, J3LUE_ARENA_POS2, players);
}

function despawnJ3LUE() {
    cineAbort("j3lue");
    if (j3lueId === null) return;
    try { api.despawnMob(j3lueId); } catch (e) {}
    j3lueId = null;
    j3lueSkillTimer = BOSS_SKILL_COOLDOWN;
    j3lueSummonActive = false;
    j3lueSummonStep = 0;
    api.broadcastMessage(J3LUE_NAME + " has vanished.", { color: "gray" });
}

function startOpAura() {
    if (opId === null) return;

    var bossPos = null;
    try { bossPos = api.getPosition(opId); } catch (e) {}
    if (!bossPos) return;

    opAuraX = bossPos[0];
    opAuraY = bossPos[1];
    opAuraZ = bossPos[2];

    opAuraActive = true;
    opAuraStep = 0;

    var skillName = opSkillPhase === 0 ? "MIND CONTROL" : "HIMALAYAN WEAKNESS";
    api.broadcastMessage(OP_NAME + " is casting " + skillName + "!", { color: "violet" });
    try { api.broadcastSound("ZombieGrunt1", 1, 0.3); } catch (e) {}
}

function updateOpAura() {
    if (!opAuraActive) return;

    opAuraStep++;

    var progress = opAuraStep / opAuraTotalSteps;
    var currentRadius = OP_SKILL_RADIUS * progress;

    var isMindControl = opSkillPhase === 0;
    var ringColor = isMindControl ? [180, 50, 255] : [100, 180, 255];
    var starColor = isMindControl ? [255, 100, 255] : [200, 220, 255];

    if (opAuraStep % 2 === 0) {
        drawCircle(opAuraX, opAuraY - 0.3, opAuraZ, currentRadius, 28, ringColor);
        var starOuter = currentRadius * 0.85;
        var starInner = starOuter * 0.38;
        drawStar(opAuraX, opAuraY - 0.25, opAuraZ, starOuter, starInner, starColor);

        if (isMindControl) {
            emitPurpleAura(opAuraX, opAuraY, opAuraZ, currentRadius, Math.floor(30 + 50 * progress));
            emitPurpleSwirl(opAuraX, opAuraY + 1, opAuraZ, currentRadius * 0.7, opAuraStep * 0.3, 30);
        }
    }

    if (opAuraStep >= opAuraTotalSteps) {
        opAuraActive = false;
        finishOpAura();
    }
}

function finishOpAura() {
    var pids = api.getPlayerIds();

    if (opSkillPhase === 0) {
        startMindControl();
    } else {
        for (var i = 0; i < pids.length; i++) {
            var pid = pids[i];
            if (!api.checkValid(pid)) continue;

            var pos = null;
            try { pos = api.getPosition(pid); } catch (e) {}
            if (!pos) continue;

            var dx = pos[0] - opAuraX;
            var dy = pos[1] - opAuraY;
            var dz = pos[2] - opAuraZ;
            var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

            if (dist > OP_SKILL_RADIUS) continue;

            applyWeakness(pid);
        }
    }

    opSkillPhase = (opSkillPhase + 1) % 2;
    opSkillTimer = BOSS_SKILL_COOLDOWN;

    var nextSkill = opSkillPhase === 0 ? "HIMALAYAN WEAKNESS" : "MIND CONTROL";
    api.broadcastMessage(OP_NAME + " will cast " + nextSkill + " next!", { color: "violet" });
}

function startMindControl() {
    var pids = api.getPlayerIds();
    mindControlVictims = {};
    mindControlActive = true;
    mindControlStart = api.now();
    mindControlAngle = 0;

    for (var i = 0; i < pids.length; i++) {
        var pid = pids[i];
        if (!api.checkValid(pid)) continue;

        var pos = null;
        try { pos = api.getPosition(pid); } catch (e) {}
        if (!pos) continue;

        var dx = pos[0] - opAuraX;
        var dy = pos[1] - opAuraY;
        var dz = pos[2] - opAuraZ;
        var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist > OP_SKILL_RADIUS) continue;

        mindControlVictims[pid] = {
            startPos: [pos[0], pos[1], pos[2]],
            angle: Math.atan2(pos[2] - opAuraZ, pos[0] - opAuraX)
        };

        try {
            api.sendMessage(pid, "You are being pulled by " + OP_NAME + "'s mind control!", { color: "purple" });
        } catch (e) {}
    }
}

function updateMindControl() {
    if (!mindControlActive) return;

    var elapsed = api.now() - mindControlStart;
    var duration = OP_MIND_CONTROL_DURATION * 50;
    var progress = Math.min(elapsed / duration, 1);

    var targetY = opAuraY + OP_LIFT_HEIGHT * Math.sin(progress * Math.PI);
    var currentRadius = OP_PULL_RADIUS + (OP_SKILL_RADIUS - OP_PULL_RADIUS) * (1 - progress);

    mindControlAngle += OP_SPIN_SPEED;

    for (var pid in mindControlVictims) {
        if (!api.checkValid(pid)) {
            delete mindControlVictims[pid];
            continue;
        }

        var victim = mindControlVictims[pid];
        var a = victim.angle + mindControlAngle;

        var newX = opAuraX + Math.cos(a) * currentRadius;
        var newZ = opAuraZ + Math.sin(a) * currentRadius;

        try {
            api.setPosition(pid, newX, targetY, newZ);
        } catch (e) {}

        if (Math.floor(elapsed / 100) % 3 === 0) {
            try {
                api.playParticleEffect({
                    texture: "soul_0",
                    pos1: [newX - 0.5, targetY - 0.5, newZ - 0.5],
                    pos2: [newX + 0.5, targetY + 0.5, newZ + 0.5],
                    dir1: [0, 0.5, 0],
                    dir2: [0, 1, 0],
                    minLifeTime: 0.5,
                    maxLifeTime: 1.0,
                    minEmitPower: 0.2,
                    maxEmitPower: 0.5,
                    minSize: 0.15,
                    maxSize: 0.3,
                    manualEmitCount: 8,
                    gravity: [0, -0.5, 0],
                    colorGradients: [
                        { timeFraction: 0, minColor: [200, 80, 255, 1], maxColor: [255, 150, 255, 1] },
                        { timeFraction: 1, minColor: [100, 20, 160, 0], maxColor: [150, 60, 220, 0] }
                    ],
                    velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
                    blendMode: 1
                });
            } catch (e) {}
        }
    }

    if (progress >= 1) {
        mindControlActive = false;
        mindControlVictims = {};
    }
}

function applyWeakness(playerId) {
    try {
        api.applyEffect(playerId, "Slowness", OP_WEAKNESS_DURATION, {
            icon: "Slowness",
            displayName: "Himalayan Weakness"
        });
    } catch (e) {}

    try {
        api.applyEffect(playerId, "Weakness", OP_WEAKNESS_DURATION, {
            icon: "Weakness",
            displayName: "Himalayan Weakness"
        });
    } catch (e) {}

    try {
        api.sendMessage(playerId, "You feel weakened by " + OP_NAME + "'s Himalayan power for 15 seconds!", { color: "lightblue" });
    } catch (e) {}
}

function spawnOp() {
    if (opId !== null) return;

    var centerX = (OP_ARENA_POS1[0] + OP_ARENA_POS2[0]) / 2;
    var centerY = Math.max(OP_ARENA_POS1[1], OP_ARENA_POS2[1]) + 5;
    var centerZ = (OP_ARENA_POS1[2] + OP_ARENA_POS2[2]) / 2;

    var id = null;
    try {
        id = api.attemptSpawnMob(OP_MOB_TYPE, centerX, centerY, centerZ, {
            name: OP_NAME,
            playSoundOnSpawn: true,
            variation: OP_MOB_VARIATION
        });
    } catch (e) {}

    if (!id) {
        api.broadcastMessage(OP_NAME + " failed to spawn! Try again later.", { color: "red" });
        return;
    }

    opId = id;
    opSkillTimer = BOSS_SKILL_COOLDOWN;
    opSkillPhase = 0;
    opAuraActive = false;
    opAuraStep = 0;
    mindControlActive = false;
    mindControlVictims = {};

    try {
        api.setMobSetting(id, "maxHealth", OP_HEALTH);
        api.setMobSetting(id, "initialHealth", OP_HEALTH);
    } catch (e) {}

    try {
        api.setMobSetting(id, "attackDamage", OP_DAMAGE);
        api.setMobSetting(id, "attackInterval", OP_ATTACK_INTERVAL);
        api.setMobSetting(id, "attackRadius", OP_ATTACK_RADIUS);
        api.setMobSetting(id, "chaseRadius", OP_CHASE_RADIUS);
        api.setMobSetting(id, "hostilityRadius", OP_HOSTILITY_RADIUS);
        api.setMobSetting(id, "baseWalkingSpeed", OP_WALK_SPEED);
        api.setMobSetting(id, "baseRunningSpeed", OP_RUN_SPEED);
    } catch (e) {}

    try {
        api.setMobSetting(id, "evadeInfo", {
            probability: OP_EVADE_CHANCE,
            minAngle: Math.PI * 0.35,
            maxAngle: Math.PI * 0.6,
            impulse: 8
        });
    } catch (e) {}

    try { api.setLifeformScale(id, OP_SCALE); } catch (e) {}

    applyOpNameTag(id);

    var players = [];
    var pids = api.getPlayerIds();
    for (var i = 0; i < pids.length; i++) {
        if (opInside[pids[i]]) players.push(pids[i]);
    }
    cineIntro("op", id, OP_ARENA_POS1, OP_ARENA_POS2, players);
}

function despawnOp() {
    cineAbort("op");
    if (opId === null) return;
    try { api.despawnMob(opId); } catch (e) {}
    opId = null;
    opSkillTimer = BOSS_SKILL_COOLDOWN;
    opAuraActive = false;
    opAuraStep = 0;
    mindControlActive = false;
    mindControlVictims = {};
    api.broadcastMessage(OP_NAME + " has vanished.", { color: "gray" });
}

function castMuscleSlam() {
    if (sussyId === null) return;

    var pos = null;
    try { pos = api.getPosition(sussyId); } catch (e) {}
    if (!pos) return;

    sussySlamX = pos[0];
    sussySlamY = pos[1];
    sussySlamZ = pos[2];

    sussySlamActive = true;
    sussySlamStep = 0;

    try {
        api.animateEntity(sussyId, sussySlamAnimation, 0, 1.0);
    } catch (e) {}

    api.broadcastMessage(SUSSY_NAME + " is raising his massive arms!", { color: "orange" });
    try { api.broadcastSound("ZombieGrunt1", 1, 0.3); } catch (e) {}
}

function emitShockwave(x, y, z, radius) {
    for (var i = 0; i < 36; i++) {
        var a = (Math.PI * 2 / 36) * i;
        var px = x + Math.cos(a) * radius;
        var pz = z + Math.sin(a) * radius;

        try {
            api.playParticleEffect({
                texture: "generic_2",
                pos1: [px - 0.5, y, pz - 0.5],
                pos2: [px + 0.5, y + 1.5, pz + 0.5],
                dir1: [0, 1, 0],
                dir2: [0, 2, 0],
                minLifeTime: 0.8,
                maxLifeTime: 1.8,
                minEmitPower: 1.5,
                maxEmitPower: 2.5,
                minSize: 0.4,
                maxSize: 0.8,
                manualEmitCount: 25,
                gravity: [0, -3, 0],
                colorGradients: [
                    { timeFraction: 0, minColor: [139, 90, 43, 1], maxColor: [180, 130, 70, 1] },
                    { timeFraction: 1, minColor: [100, 60, 30, 0], maxColor: [130, 90, 50, 0] }
                ],
                velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
                blendMode: 1
            });
        } catch (e) {}
    }
}

function updateSussySlam() {
    if (!sussySlamActive) return;
    sussySlamStep++;

    if (sussySlamStep >= 12) {
        sussySlamActive = false;

        var pids = api.getPlayerIds();
        for (var i = 0; i < pids.length; i++) {
            var pid = pids[i];
            if (!api.checkValid(pid)) continue;

            var ppos = null;
            try { ppos = api.getPosition(pid); } catch (e) {}
            if (!ppos) continue;

            var dx = ppos[0] - sussySlamX;
            var dy = ppos[1] - sussySlamY;
            var dz = ppos[2] - sussySlamZ;
            var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

            if (dist > SUSSY_SLAM_RADIUS) continue;

            var angle = Math.atan2(ppos[2] - sussySlamZ, ppos[0] - sussySlamX);
            var force = SUSSY_SLAM_KNOCKBACK * (1 - dist / SUSSY_SLAM_RADIUS);

            try {
                api.applyImpulse(pid, Math.cos(angle) * force, 10, Math.sin(angle) * force);
            } catch (e) {}

            try {
                api.applyHealthChange(pid, -SUSSY_SLAM_DAMAGE, sussyId, true);
            } catch (e) {}

            try {
                api.sendMessage(pid, SUSSY_NAME + " slammed you with both fists!", { color: "orange" });
            } catch (e) {}
        }

        emitShockwave(sussySlamX, sussySlamY - 0.5, sussySlamZ, SUSSY_SLAM_RADIUS);
        try { api.broadcastSound("ZombieHurt1", 1, 0.5); } catch (e) {}
    }
}

function spawnSussy() {
    if (sussyId !== null) return;

    var centerX = (SUSSY_ARENA_POS1[0] + SUSSY_ARENA_POS2[0]) / 2;
    var centerY = Math.max(SUSSY_ARENA_POS1[1], SUSSY_ARENA_POS2[1]) + 5;
    var centerZ = (SUSSY_ARENA_POS1[2] + SUSSY_ARENA_POS2[2]) / 2;

    var id = null;
    try {
        id = api.attemptSpawnMob(SUSSY_MOB_TYPE, centerX, centerY, centerZ, {
            name: SUSSY_NAME,
            playSoundOnSpawn: true
        });
    } catch (e) {}

    if (!id) {
        api.broadcastMessage(SUSSY_NAME + " failed to spawn! Try again later.", { color: "red" });
        return;
    }

    sussyId = id;
    sussySlamTimer = SUSSY_SLAM_COOLDOWN;
    sussySlamActive = false;
    sussySlamStep = 0;

    try {
        api.setMobSetting(id, "maxHealth", SUSSY_HEALTH);
        api.setMobSetting(id, "initialHealth", SUSSY_HEALTH);
    } catch (e) {}

    try {
        api.setMobSetting(id, "attackDamage", SUSSY_DAMAGE);
        api.setMobSetting(id, "attackInterval", SUSSY_ATTACK_INTERVAL);
        api.setMobSetting(id, "attackRadius", SUSSY_ATTACK_RADIUS);
        api.setMobSetting(id, "chaseRadius", SUSSY_CHASE_RADIUS);
        api.setMobSetting(id, "hostilityRadius", SUSSY_HOSTILITY_RADIUS);
        api.setMobSetting(id, "baseWalkingSpeed", SUSSY_WALK_SPEED);
        api.setMobSetting(id, "baseRunningSpeed", SUSSY_RUN_SPEED);
    } catch (e) {}

    try {
        api.setMobSetting(id, "evadeInfo", {
            probability: SUSSY_EVADE_CHANCE,
            minAngle: Math.PI * 0.3,
            maxAngle: Math.PI * 0.7,
            impulse: 4
        });
    } catch (e) {}

    try { api.setLifeformScale(id, SUSSY_SCALE); } catch (e) {}

    applySussyNameTag(id);

    var players = [];
    var pids = api.getPlayerIds();
    for (var i = 0; i < pids.length; i++) {
        if (sussyInside[pids[i]]) players.push(pids[i]);
    }
    cineIntro("sussy", id, SUSSY_ARENA_POS1, SUSSY_ARENA_POS2, players);
}

function despawnSussy() {
    cineAbort("sussy");
    if (sussyId === null) return;
    try { api.despawnMob(sussyId); } catch (e) {}
    sussyId = null;
    sussySlamTimer = SUSSY_SLAM_COOLDOWN;
    sussySlamActive = false;
    sussySlamStep = 0;
    api.broadcastMessage(SUSSY_NAME + " has vanished.", { color: "gray" });
}

export function tickBossArena() {
    var pids = api.getPlayerIds();
    var j3lueCountInside = 0;
    var opCountInside = 0;
    var sussyCountInside = 0;

    for (var i = 0; i < pids.length; i++) {
        var pid = pids[i];
        if (!api.checkValid(pid)) continue;

        var inJ3LUE = isInArena(pid, J3LUE_ARENA_POS1, J3LUE_ARENA_POS2);
        var inOp = isInArena(pid, OP_ARENA_POS1, OP_ARENA_POS2);
        var inSussy = isInArena(pid, SUSSY_ARENA_POS1, SUSSY_ARENA_POS2);

        if (inJ3LUE && !j3lueInside[pid]) {
            j3lueInside[pid] = true;
            api.sendMessage(pid, "You entered " + J3LUE_NAME + "'s Arena!", { color: "red" });
        } else if (!inJ3LUE && j3lueInside[pid]) {
            delete j3lueInside[pid];
        }
        if (inJ3LUE) j3lueCountInside++;

        if (inOp && !opInside[pid]) {
            opInside[pid] = true;
            api.sendMessage(pid, "You entered " + OP_NAME + "'s Arena!", { color: "violet" });
        } else if (!inOp && opInside[pid]) {
            delete opInside[pid];
        }
        if (inOp) opCountInside++;

        if (inSussy && !sussyInside[pid]) {
            sussyInside[pid] = true;
            api.sendMessage(pid, "You entered " + SUSSY_NAME + "'s Arena!", { color: "gold" });
        } else if (!inSussy && sussyInside[pid]) {
            delete sussyInside[pid];
        }
        if (inSussy) sussyCountInside++;
    }

    cineTrack("j3lue", j3lueId);
    cineTrack("op", opId);
    cineTrack("sussy", sussyId);
    cineTick();

    if (!j3lueArenaActive && j3lueCountInside > 0 && j3lueId === null && !cineBusy("j3lue")) {
        j3lueArenaActive = true;
        j3lueSpawnTimer = BOSS_SPAWN_DELAY;
        cineRitual("j3lue", J3LUE_ARENA_POS1, J3LUE_ARENA_POS2);
        api.broadcastMessage("BOSS " + J3LUE_NAME + " WILL APPEAR IN 5 SECONDS!", { color: "yellow" });
    }

    if (j3lueArenaActive && j3lueId === null) {
        if (j3lueSpawnTimer > 0) {
            j3lueSpawnTimer--;
            if (j3lueSpawnTimer % 20 === 0 && j3lueSpawnTimer > 0) {
                var secs = Math.floor(j3lueSpawnTimer / 20);
                api.broadcastMessage(J3LUE_NAME + " appears in " + secs + " seconds...", { color: "orange" });
            }
            if (j3lueSpawnTimer === 0) spawnJ3LUE();
        }
    }

    if (j3lueId !== null && !j3lueSummonActive) {
        if (j3lueSkillTimer > 0) {
            j3lueSkillTimer--;
            if (j3lueSkillTimer === 0) startJ3LUESummon();
        }
    }

    if (j3lueSummonActive) updateJ3LUESummon();

    if (j3lueArenaActive && j3lueCountInside === 0 && j3lueId !== null) {
        despawnJ3LUE();
        j3lueArenaActive = false;
    }
    if (j3lueArenaActive && j3lueCountInside === 0 && j3lueId === null) {
        j3lueArenaActive = false;
    }

    if (!opArenaActive && opCountInside > 0 && opId === null && !cineBusy("op")) {
        opArenaActive = true;
        opSpawnTimer = BOSS_SPAWN_DELAY;
        cineRitual("op", OP_ARENA_POS1, OP_ARENA_POS2);
        api.broadcastMessage("BOSS " + OP_NAME + " WILL APPEAR IN 5 SECONDS!", { color: "yellow" });
    }

    if (opArenaActive && opId === null) {
        if (opSpawnTimer > 0) {
            opSpawnTimer--;
            if (opSpawnTimer % 20 === 0 && opSpawnTimer > 0) {
                var secs2 = Math.floor(opSpawnTimer / 20);
                api.broadcastMessage(OP_NAME + " appears in " + secs2 + " seconds...", { color: "orange" });
            }
            if (opSpawnTimer === 0) spawnOp();
        }
    }

    if (opId !== null && !opAuraActive && !mindControlActive) {
        if (opSkillTimer > 0) {
            opSkillTimer--;
            if (opSkillTimer === 0) startOpAura();
        }
    }

    if (opAuraActive) updateOpAura();
    if (mindControlActive) updateMindControl();

    if (opArenaActive && opCountInside === 0 && opId !== null) {
        despawnOp();
        opArenaActive = false;
    }
    if (opArenaActive && opCountInside === 0 && opId === null) {
        opArenaActive = false;
    }

    if (!sussyArenaActive && sussyCountInside > 0 && sussyId === null && !cineBusy("sussy")) {
        sussyArenaActive = true;
        sussySpawnTimer = BOSS_SPAWN_DELAY;
        cineRitual("sussy", SUSSY_ARENA_POS1, SUSSY_ARENA_POS2);
        api.broadcastMessage("BOSS " + SUSSY_NAME + " WILL APPEAR IN 5 SECONDS!", { color: "yellow" });
    }

    if (sussyArenaActive && sussyId === null) {
        if (sussySpawnTimer > 0) {
            sussySpawnTimer--;
            if (sussySpawnTimer % 20 === 0 && sussySpawnTimer > 0) {
                var secs3 = Math.floor(sussySpawnTimer / 20);
                api.broadcastMessage(SUSSY_NAME + " appears in " + secs3 + " seconds...", { color: "orange" });
            }
            if (sussySpawnTimer === 0) spawnSussy();
        }
    }

    if (sussyId !== null && !sussySlamActive) {
        if (sussySlamTimer > 0) {
            sussySlamTimer--;
            if (sussySlamTimer === 0) {
                castMuscleSlam();
                sussySlamTimer = SUSSY_SLAM_COOLDOWN;
            }
        }
    }

    if (sussySlamActive) updateSussySlam();

    if (sussyArenaActive && sussyCountInside === 0 && sussyId !== null) {
        despawnSussy();
        sussyArenaActive = false;
    }
    if (sussyArenaActive && sussyCountInside === 0 && sussyId === null) {
        sussyArenaActive = false;
    }
}

export function refreshBossNameTag(mobId) {
    if (mobId === j3lueId) applyJ3LUENameTag(mobId);
    if (mobId === opId) applyOpNameTag(mobId);
    if (mobId === sussyId) applySussyNameTag(mobId);
}

export function onBossDamaged(playerId, mobId, damageDealt, withItem) {
    var gunItems = [
        "AK-47", "M16", "MP40", "TAR-21", "M1911", "One Shot Pistol",
        "Double Barrel", "AWP", "Minigun", "Deagle", "GPMG",
        "RPG", "Super RPG", "Obby RPG", "Grenade Launcher", "Snowball Launcher"
    ];

    if (withItem && gunItems.indexOf(withItem) !== -1) {
        if (mobId === j3lueId || mobId === opId || mobId === sussyId) {
            return Math.floor(damageDealt * 0.5);
        }
    }

    if (mobId === sussyId) {
        return Math.floor(damageDealt * (1 - SUSSY_DAMAGE_REDUCTION));
    }

    return undefined;
}

export function onBossKilled(playerId, mobId, damageDealt, withItem) {
    var name = api.getEntityName(playerId);

    if (mobId === j3lueId) {
        cineDefeat("j3lue", J3LUE_ARENA_POS1, J3LUE_ARENA_POS2, Object.keys(j3lueInside), name, playerId);
        j3lueId = null;
        j3lueArenaActive = false;
        j3lueSpawnTimer = 0;
        j3lueSkillTimer = BOSS_SKILL_COOLDOWN;
        j3lueSummonActive = false;
        j3lueSummonStep = 0;
        return true;
    }

    if (mobId === opId) {
        cineDefeat("op", OP_ARENA_POS1, OP_ARENA_POS2, Object.keys(opInside), name, playerId);
        opId = null;
        opArenaActive = false;
        opSpawnTimer = 0;
        opSkillTimer = BOSS_SKILL_COOLDOWN;
        opAuraActive = false;
        opAuraStep = 0;
        opSkillPhase = 0;
        mindControlActive = false;
        mindControlVictims = {};
        return true;
    }

    if (mobId === sussyId) {
        cineDefeat("sussy", SUSSY_ARENA_POS1, SUSSY_ARENA_POS2, Object.keys(sussyInside), name, playerId);
        sussyId = null;
        sussyArenaActive = false;
        sussySpawnTimer = 0;
        sussySlamTimer = SUSSY_SLAM_COOLDOWN;
        sussySlamActive = false;
        sussySlamStep = 0;
        return true;
    }

    return false;
}

export function onBossCleanup() {
    cineAbortAll();
    despawnJ3LUE();
    despawnOp();
    despawnSussy();
}
