import { COST_ICE, COST_LIGHTNING, COST_FIRE, LIGHTNING_DAMAGE } from "./constants.js";
import { playerMana, ensureMana, isPlayerOnline } from "./state.js";
import { setTimeout as scheduleTimeout } from "./scheduler.js";

const burningEntities = [];

export function castIceWand(playerId) {
  ensureMana(playerId);
  if (playerMana[playerId] < COST_ICE) return;
  playerMana[playerId] -= COST_ICE;

  const facing = api.getPlayerFacingInfo(playerId).dir;
  const pos = api.getPosition(playerId);
  api.broadcastSound("ice", 1, 5, { playerIdOrPos: playerId, maxHearDist: 20 });
  const hit = {};

  for (let i = 0; i < 20; i++) {
    const x = pos[0] + facing[0] * i;
    const y = pos[1] + 1 + facing[1] * i;
    const z = pos[2] + facing[2] * i;

    api.playParticleEffect({ presetId: "speedOuter", pos1: [x, y, z], pos2: [x, y, z] });
    api.playParticleEffect({ presetId: "aura", pos1: [x, y, z], pos2: [x, y, z] });

    const entities = api.getEntitiesInRect([x - 1, y - 1, z - 1], [x + 1, y + 1, z + 1]);
    if (!entities) continue;

    for (const target of entities) {
      try {
        if (!api.isAlive(target) || target == playerId || hit[target]) continue;
        hit[target] = true;
        api.broadcastSound("ice", 1, 4, { playerIdOrPos: api.getPosition(target), maxHearDist: 15 });
        api.attemptApplyDamage({ eId: playerId, hitEId: target, attemptedDmgAmt: 45, withItem: "Stick", showCritParticles: true, reduceVerticalKbVelocity: true });
        api.setMobSetting(target, "runningSpeedMultiplier", 0.35);
        api.setMobSetting(target, "walkingSpeedMultiplier", 0.35);
      } catch (e) {}
    }
  }
}

export function castLightningWand(playerId) {
  ensureMana(playerId);
  if (playerMana[playerId] < COST_LIGHTNING) return;
  playerMana[playerId] -= COST_LIGHTNING;

  const pos = api.getPosition(playerId);
  const dir = api.getPlayerFacingInfo(playerId).dir;
  let hitX = pos[0], hitY = pos[1] + 1, hitZ = pos[2];

  for (let i = 1; i <= 25; i++) {
    const x = Math.floor(pos[0] + dir[0] * i);
    const y = Math.floor(pos[1] + 1 + dir[1] * i);
    const z = Math.floor(pos[2] + dir[2] * i);
    hitX = x; hitY = y; hitZ = z;
    if (api.getBlock(x, y, z) !== "Air") { hitY++; break; }
  }

  api.broadcastSound("thunder", 1, 1, { playerIdOrPos: [hitX, hitY, hitZ], maxHearDist: 50 });

  for (let strike = 0; strike < 3; strike++) {
    let lx = hitX + (Math.random() - 0.5) * 2;
    let lz = hitZ + (Math.random() - 0.5) * 2;
    for (let py = hitY + 18; py >= hitY; py--) {
      lx += (Math.random() - 0.5) * 0.8;
      lz += (Math.random() - 0.5) * 0.8;
      api.playParticleEffect({
        texture: "square_particle", pos1: [lx, py, lz], pos2: [lx, py, lz],
        dir1: [0, 0, 0], dir2: [0, 0, 0], minLifeTime: 0.04, maxLifeTime: 0.08,
        minEmitPower: 1, maxEmitPower: 1, manualEmitCount: 20, minSize: 0.2, maxSize: 0.9,
        gravity: [0, 0, 0], colorGradients: [{ timeFraction: 0, minColor: [170, 220, 255, 1], maxColor: [255, 255, 255, 1] }],
        velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }], blendMode: 1
      });
    }
  }

  const targets = api.getEntitiesInRect([hitX - 3, hitY - 2, hitZ - 3], [hitX + 3, hitY + 3, hitZ + 3]);
  if (targets) {
    for (const target of targets) {
      try {
        if (!api.isAlive(target) || target === playerId) continue;
        api.attemptApplyDamage({ eId: playerId, hitEId: target, attemptedDmgAmt: LIGHTNING_DAMAGE, withItem: "Gold Sword" });
        api.applyEffect(target, "Blindness", 10000, { inbuiltLevel: 5 });
        api.applyEffect(target, "Weakness", 10000, { inbuiltLevel: 5 });
      } catch (e) {}
    }
  }
}

export function castFireCannon(playerId) {
  ensureMana(playerId);
  if (playerMana[playerId] < COST_FIRE) return;
  playerMana[playerId] -= COST_FIRE;

  api.animateEntity(playerId, {
    animationDurationMs: 3200, loop: false,
    nodeAnimations: {
      TorsoNode: { timeline: [{ timeFraction: 0, rotation: { point: [0, 0, 0] } }, { timeFraction: 0.2, rotation: { point: [-0.12, 0, 0] } }, { timeFraction: 0.85, rotation: { point: [-0.12, 0, 0] } }, { timeFraction: 1, rotation: { point: [0, 0, 0] } }] },
      HeadMesh: { timeline: [{ timeFraction: 0, rotation: { point: [0, 0, 0] } }, { timeFraction: 0.2, rotation: { point: [-0.08, 0, 0] } }, { timeFraction: 0.85, rotation: { point: [-0.08, 0, 0] } }, { timeFraction: 1, rotation: { point: [0, 0, 0] } }] },
      ArmRightMesh: { timeline: [{ timeFraction: 0.2, rotation: { point: [-1.13, 0.48, 0] } }, { timeFraction: 0.85, rotation: { point: [-1.13, 0.48, 0] } }] },
      ArmLeftMesh: { timeline: [{ timeFraction: 0.2, rotation: { point: [-1.13, -0.48, 0] } }, { timeFraction: 0.85, rotation: { point: [-1.13, -0.48, 0] } }] }
    }
  });

  const p = api.getPosition(playerId);
  api.playParticleEffect({
    texture: "generic_2", minLifeTime: 1.5, maxLifeTime: 2.5, minEmitPower: 1, maxEmitPower: 2, minSize: 0.3, maxSize: 0.5,
    gravity: [0, 1, 0], velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
    colorGradients: [{ timeFraction: 0, minColor: [255, 0, 0, 1], maxColor: [255, 100, 0, 1] }],
    blendMode: 1, dir1: [-0.5, 1, -0.5], dir2: [0.5, 2, 0.5], pos1: [p[0] - 1.2, p[1], p[2] - 1.2], pos2: [p[0] + 1.2, p[1] + 0.5, p[2] + 1.2],
    manualEmitCount: 50, hideDist: 100
  });

  scheduleTimeout(() => fireCannon(playerId), 2600);
}

export function handleSpellClick(playerId) {
  const held = api.getHeldItem(playerId);
  if (!held) return;
  const itemName = held.attributes?.customDisplayName;

  if (itemName === "❄ Ice Wand") return castIceWand(playerId);
  if (itemName === "Lightning Wand") return castLightningWand(playerId);
  if (itemName === "Fire Cannon") return castFireCannon(playerId);
}

function fireCannon(playerId) {
  const now = api.now();
  if (!playerId || !isPlayerOnline(playerId)) return;

  const p2 = api.getPosition(playerId);
  const facing = api.getPlayerFacingInfo(playerId);
  const lookDir = facing.dir;

  api.playParticleEffect({
    texture: "effect_5", minLifeTime: 0.6, maxLifeTime: 1.2, minEmitPower: 35, maxEmitPower: 45, minSize: 0.6, maxSize: 1.0,
    gravity: [0, 0, 0], velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }],
    colorGradients: [{ timeFraction: 0, minColor: [255, 0, 0, 1], maxColor: [255, 50, 0, 1] }],
    blendMode: 1, dir1: [lookDir[0], lookDir[1], lookDir[2]], dir2: [lookDir[0] * 1.1, lookDir[1] * 1.1, lookDir[2] * 1.1],
    pos1: [p2[0], p2[1] + 1.4, p2[2]], pos2: [p2[0], p2[1] + 1.4, p2[2]], manualEmitCount: 80, hideDist: 200
  });

  api.playSound(playerId, "cannonFire1", 1, 0.8, { playerIdOrPos: p2 });

  api.getMobIds().forEach(tId => {
    try {
      if (!api.isAlive(tId)) return;
      const tPos = api.getPosition(tId);
      if (!tPos) return;
      const dx = tPos[0] - p2[0], dy = tPos[1] - (p2[1] + 1.4), dz = tPos[2] - p2[2];
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dist < 15) {
        const dot = (dx / dist) * lookDir[0] + (dy / dist) * lookDir[1] + (dz / dist) * lookDir[2];
        if (dot > 0.9) {
          api.attemptApplyDamage({ eId: playerId, hitEId: tId, attemptedDmgAmt: 40, withItem: "Fire Cannon" });
          api.applyEffect(tId, "BurnEffect", 5000, { icon: "Fireball", displayName: "Burn 🔥" });
          burningEntities.push({ id: tId, endTime: now + 5000, nextDmg: now + 1000, attacker: playerId });
        }
      }
    } catch (e) {}
  });
}

export function processBurningEntities(now) {
  for (let j = burningEntities.length - 1; j >= 0; j--) {
    const b = burningEntities[j];
    if (now >= b.endTime) { burningEntities.splice(j, 1); continue; }
    if (!b.id) { burningEntities.splice(j, 1); continue; }

    try {
      if (!api.isAlive(b.id)) { burningEntities.splice(j, 1); continue; }
      const bPos = api.getPosition(b.id);
      if (bPos) {
        api.playParticleEffect({
          texture: "generic_2", minLifeTime: 0.2, maxLifeTime: 0.5, minEmitPower: 1, maxEmitPower: 2, minSize: 0.1, maxSize: 0.3,
          gravity: [0, 5, 0], colorGradients: [{ timeFraction: 0, minColor: [255, 50, 0, 1], maxColor: [255, 0, 0, 1] }],
          velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }], blendMode: 1,
          dir1: [-0.2, 1, -0.2], dir2: [0.2, 1.5, 0.2], pos1: [bPos[0] - 0.4, bPos[1], bPos[2] - 0.4], pos2: [bPos[0] + 0.4, bPos[1] + 1.5, bPos[2] + 0.4],
          manualEmitCount: 3, hideDist: 50
        });
        if (now >= b.nextDmg) {
          api.applyHealthChange(b.id, -5, b.attacker);
          b.nextDmg = now + 1000;
        }
      }
    } catch (e) {
      burningEntities.splice(j, 1);
    }
  }
}
