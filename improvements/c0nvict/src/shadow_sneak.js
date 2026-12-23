import { alpha, colorLine, speedLine, emit, boxAround, dirBox, findGround, getAim, findTargetMob, queueDamage } from "./utils.js";

export const castShadowSneak = (casterId) => {
  const p = api.getPosition(casterId);
  const [fx, fz] = getAim(casterId);
  const target = findTargetMob(casterId, 18);

  const gy0 = findGround(p[0], p[2], p[1]);
  const tx = target ? target.pos[0] : p[0] + fx * 11;
  const tz = target ? target.pos[2] : p[2] + fz * 11;
  const gyT = findGround(tx, tz, target ? target.pos[1] : p[1]);

  const dvx = tx - p[0];
  const dvz = tz - p[2];
  const dLen = Math.max(0.5, Math.hypot(dvx, dvz));
  const ux = dvx / dLen;
  const uz = dvz / dLen;
  const urx = -uz;
  const urz = ux;
  const behind = [tx + ux * 1.1, gyT + 0.15, tz + uz * 1.1];

  const PREP = 0.15;
  const SNEAK = 0.36;
  const PITCH = [18, 8, 28];
  const PURPLE = [145, 45, 235];
  const CRIMSON = [255, 55, 95];
  const PALE = [235, 200, 255];

  try { api.broadcastSound("sweep6", 0.9, 1.45, { playerIdOrPos: p, maxHearDist: 26 }); } catch (e) {}

  emit(Object.assign({
    texture: "soul_0",
    minLifeTime: PREP + 0.25,
    maxLifeTime: PREP + 0.25,
    minEmitPower: 2.5,
    maxEmitPower: 4.5,
    minSize: 0.45,
    maxSize: 0.8,
    manualEmitCount: 16,
    colorGradients: [
      { timeFraction: 0, minColor: alpha(PITCH, 0.95), maxColor: alpha(PURPLE, 0.95) },
      { timeFraction: 1, minColor: alpha(PITCH, 0), maxColor: alpha(PURPLE, 0) }
    ],
    velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 0.25 }]
  }, dirBox([-1, 0, -1], [1, 0.2, 1]), boxAround([p[0], gy0 + 0.12, p[2]], 0.3, 0.04, 0.3)));

  for (let i = 0; i <= 16; i++) {
    const f = i / 16;
    const sw = Math.sin(f * Math.PI * 2) * 0.55;
    const sx = p[0] + (behind[0] - p[0]) * f + urx * sw;
    const sz = p[2] + (behind[2] - p[2]) * f + urz * sw;
    const sy = findGround(sx, sz, p[1]) + 0.12;
    const d = PREP + f * SNEAK;
    const l = d + 0.42;
    emit(Object.assign({
      texture: "square_particle",
      minLifeTime: l,
      maxLifeTime: l,
      minEmitPower: 0.1,
      maxEmitPower: 0.4,
      minSize: 0.42,
      maxSize: 0.72,
      manualEmitCount: 4,
      colorGradients: colorLine(l, d, [
        [0, alpha(PITCH, 0.98), alpha(PURPLE, 0.98)],
        [1, alpha(PITCH, 0), alpha(PURPLE, 0)]
      ]),
      velocityGradients: speedLine(l, d, [[0, 1], [1, 0.2]])
    }, dirBox([-0.3, 0, -0.3], [0.3, 0.15, 0.3]), boxAround([sx, sy, sz], 0.2, 0.03, 0.2)));
  }

  const strike = PREP + SNEAK;
  const colLife = strike + 0.85;

  emit(Object.assign({
    texture: "generic_2",
    minLifeTime: colLife,
    maxLifeTime: colLife,
    minEmitPower: 12,
    maxEmitPower: 20,
    minSize: 0.75,
    maxSize: 1.25,
    manualEmitCount: 28,
    colorGradients: colorLine(colLife, strike, [
      [0, alpha(PITCH, 0.98), alpha(PURPLE, 0.98)],
      [0.45, alpha(PURPLE, 0.9), alpha(CRIMSON, 0.9)],
      [1, alpha(PITCH, 0), alpha(PURPLE, 0)]
    ]),
    velocityGradients: speedLine(colLife, strike, [[0, 1], [1, 0.25]])
  }, dirBox([-0.16, 1, -0.16], [0.16, 1.15, 0.16]), boxAround([tx, gyT + 0.15, tz], 0.35, 0.1, 0.35)));

  emit(Object.assign({
    texture: "soul_0",
    minLifeTime: colLife,
    maxLifeTime: colLife,
    minEmitPower: 9,
    maxEmitPower: 16,
    minSize: 0.55,
    maxSize: 0.95,
    manualEmitCount: 24,
    colorGradients: colorLine(colLife, strike, [
      [0, alpha(PURPLE, 0.98), alpha(PITCH, 0.98)],
      [0.55, alpha(CRIMSON, 0.85), alpha(PURPLE, 0.85)],
      [1, alpha(PITCH, 0), alpha(PURPLE, 0)]
    ]),
    velocityGradients: speedLine(colLife, strike, [[0, 1], [1, 0.3]])
  }, dirBox([-0.22, 1, -0.22], [0.22, 1.1, 0.22]), boxAround(behind, 0.3, 0.1, 0.3)));

  emit(Object.assign({
    texture: "critical_hit",
    minLifeTime: strike + 0.48,
    maxLifeTime: strike + 0.48,
    minEmitPower: 4,
    maxEmitPower: 10,
    minSize: 0.35,
    maxSize: 0.65,
    manualEmitCount: 20,
    colorGradients: colorLine(strike + 0.48, strike, [
      [0, alpha(CRIMSON, 1), alpha(PALE, 1)],
      [1, alpha(PURPLE, 0), alpha(PITCH, 0)]
    ]),
    velocityGradients: speedLine(strike + 0.48, strike, [[0, 1], [1, 0.3]])
  }, dirBox([-1, -0.3, -1], [1, 1.2, 1]), boxAround([tx, gyT + 1.2, tz], 0.25, 0.25, 0.25)));

  emit(Object.assign({
    texture: "glint",
    minLifeTime: strike + 0.5,
    maxLifeTime: strike + 0.5,
    minEmitPower: 0.3,
    maxEmitPower: 1.0,
    minSize: 0.26,
    maxSize: 0.42,
    manualEmitCount: 8,
    colorGradients: colorLine(strike + 0.5, strike, [
      [0, alpha(CRIMSON, 1), alpha(PALE, 1)],
      [1, alpha(PURPLE, 0), alpha(PITCH, 0)]
    ]),
    velocityGradients: speedLine(strike + 0.5, strike, [[0, 1], [1, 0.4]])
  }, dirBox([-0.2, -0.1, -0.2], [0.2, 0.2, 0.2]), boxAround([behind[0], gyT + 2.0, behind[2]], 0.2, 0.1, 0.2)));

  queueDamage({
    delaySec: strike,
    casterId: casterId,
    center: [tx, gyT + 1, tz],
    radius: 3.5,
    targetId: target ? target.id : null,
    dmg: 40,
    aoe: false,
    kb: 2.8,
    liftY: 4.5
  });
};
