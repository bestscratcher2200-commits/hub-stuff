import { alpha, count, randIn, rand, colorLine, speedLine, emit, boxAround, dirBox, findGround, getAim, findTargetMob, queueDamage } from "./utils.js";

export const castAstralBarrage = (casterId) => {
  let myId = casterId;
  const p = api.getPosition(myId);
  const [fx, fz] = getAim(myId);
  const target = findTargetMob(myId, 18);
  const tx = target ? target.pos[0] : p[0] + fx * 12;
  const tz = target ? target.pos[2] : p[2] + fz * 12;
  const T = [tx, findGround(tx, tz, target ? target.pos[1] : p[1]), tz];
  const METEORS = 15, RADIUS = 6.2, HEIGHT = 22, BACK = 9, CHARGE = 0.75, FALL = 0.58, GAP = 0.065;
  const TEX = { glow: "generic_2", ghost: "soul_0", star: "glint", shard: "square_particle" };
  const VOID = [35, 10, 75], VIOLET = [165, 60, 255], NEON_PURPLE = [210, 95, 255], INDIGO = [85, 125, 255], SPECTRAL = [130, 240, 255], WHITE = [235, 250, 255];

  try { api.broadcastSound("sweep6", 0.9, 0.55, { playerIdOrPos: p, maxHearDist: 28 }); } catch (e) {}

  emit(Object.assign({ texture: TEX.glow, minLifeTime: CHARGE + 0.3, maxLifeTime: CHARGE + 0.3, minEmitPower: 16, maxEmitPower: 24, minSize: 0.45, maxSize: 0.75, manualEmitCount: count(36), dir1: [-0.04, 1, -0.04], dir2: [0.04, 1, 0.04], colorGradients: [{ timeFraction: 0, minColor: alpha(VIOLET, 0.9), maxColor: alpha(INDIGO, 0.9) }, { timeFraction: 0.7, minColor: alpha(SPECTRAL, 0.8), maxColor: alpha(VIOLET, 0.8) }, { timeFraction: 1, minColor: alpha(VOID, 0), maxColor: alpha(VIOLET, 0) }], velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }] }, boxAround([p[0], p[1] + 0.4, p[2]], 0.3, 0.15, 0.3)));

  const chest = [p[0], p[1] + 1.25, p[2]];
  const vortex = [p[0] - fx * 0.5, p[1] + 5.8, p[2] - fz * 0.5];

  for (let ring = 0; ring < 2; ring++) {
    const rad = 2.6 + ring * 1.4, pts = 14;
    for (let i = 0; i < pts; i++) {
      const a = (i / pts) * Math.PI * 2 + ring * 0.5;
      const rx = vortex[0] + Math.cos(a) * rad;
      const rz = vortex[2] + Math.sin(a) * rad;
      const ry = vortex[1] + ring * 0.7;
      const tan = [-Math.sin(a), 0.1, Math.cos(a)];
      const d = (i / pts) * 0.28, l = d + 0.75;
      emit(Object.assign({ texture: ring === 0 ? TEX.ghost : TEX.glow, minLifeTime: l, maxLifeTime: l, minEmitPower: 3.2, maxEmitPower: 4.5, minSize: ring === 0 ? 0.55 : 0.75, maxSize: ring === 0 ? 0.9 : 1.15, manualEmitCount: count(2), dir1: [tan[0] - 0.1, -0.05, tan[2] - 0.1], dir2: [tan[0] + 0.1, 0.2, tan[2] + 0.1], colorGradients: colorLine(l, d, [[0, alpha(SPECTRAL, 0.95), alpha(VIOLET, 0.95)], [0.6, alpha(INDIGO, 0.85), alpha(VOID, 0.85)], [1, alpha(VOID, 0), alpha(VIOLET, 0)]]), velocityGradients: speedLine(l, d, [[0, 1], [1, 0.4]]) }, boxAround([rx, ry, rz], 0.1, 0.1, 0.1)));
    }
  }

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const sp = [chest[0] + Math.cos(a) * 1.6, chest[1] + rand(-0.3, 0.5), chest[2] + Math.sin(a) * 1.6];
    const tp = [vortex[0] + Math.cos(a + 1.2) * 2.4, vortex[1] + 1.5, vortex[2] + Math.sin(a + 1.2) * 2.4];
    const dv = [tp[0] - sp[0], tp[1] - sp[1], tp[2] - sp[2]];
    const dl = Math.max(1, Math.hypot(dv[0], dv[1], dv[2]));
    const d = 0.05 + (i % 4) * 0.07, l = d + 0.55;
    emit(Object.assign({ texture: TEX.ghost, minLifeTime: l, maxLifeTime: l, minEmitPower: (dl / 0.55) * 0.95, maxEmitPower: (dl / 0.55) * 1.05, minSize: 0.4, maxSize: 0.65, manualEmitCount: count(3), dir1: [dv[0] / dl - 0.05, dv[1] / dl - 0.05, dv[2] / dl - 0.05], dir2: [dv[0] / dl + 0.05, dv[1] / dl + 0.05, dv[2] / dl + 0.05], colorGradients: colorLine(l, d, [[0, alpha(WHITE, 1), alpha(SPECTRAL, 1)], [0.8, alpha(VIOLET, 0.9), alpha(INDIGO, 0.9)], [1, alpha(VOID, 0), alpha(VIOLET, 0)]]), velocityGradients: speedLine(l, d, [[0, 1], [1, 1]]) }, boxAround(sp, 0.08, 0.08, 0.08)));
  }

  const ringLife = CHARGE + FALL + METEORS * GAP;
  for (let i = 0; i < 20; i++) {
    const ra = (i / 20) * Math.PI * 2;
    const rxp = T[0] + Math.cos(ra) * RADIUS;
    const rzp = T[2] + Math.sin(ra) * RADIUS;
    const ryp = findGround(rxp, rzp, T[1]) + 0.12;
    emit(Object.assign({ texture: TEX.glow, minLifeTime: ringLife, maxLifeTime: ringLife, minEmitPower: 0.02, maxEmitPower: 0.08, minSize: 0.45, maxSize: 0.65, manualEmitCount: 1, colorGradients: colorLine(ringLife, CHARGE * 0.5, [[0, alpha(VIOLET, 0.65), alpha(INDIGO, 0.65)], [1, alpha(VOID, 0), alpha(VIOLET, 0)]]), velocityGradients: speedLine(ringLife, CHARGE * 0.5, [[0, 1], [1, 0.5]]) }, boxAround([rxp, ryp, rzp], 0.05, 0.02, 0.05)));
  }

  for (let i = 0; i < METEORS; i++) {
    const ang = Math.random() * Math.PI * 2, rad = RADIUS * Math.sqrt(Math.random());
    const px = T[0] + Math.cos(ang) * rad, pz = T[2] + Math.sin(ang) * rad;
    const P = [px, findGround(px, pz, T[1]) + 0.1, pz];
    const S = [P[0] - fx * BACK + rand(-5, 5), P[1] + HEIGHT + rand(-2, 4), P[2] - fz * BACK + rand(-5, 5)];
    const d = CHARGE + i * GAP * rand(0.85, 1.15);
    const v = [P[0] - S[0], P[1] - S[1], P[2] - S[2]];
    const dist = Math.max(1, Math.hypot(v[0], v[1], v[2]));
    const u = [v[0] / dist, v[1] / dist, v[2] / dist];
    const p0 = dist / FALL, life = d + FALL + 0.1;

    emit(Object.assign({ texture: TEX.glow, minLifeTime: life, maxLifeTime: life, minEmitPower: p0 * 0.98, maxEmitPower: p0 * 1.02, minSize: 1.15, maxSize: 1.6, manualEmitCount: count(5), dir1: [u[0] - 0.015, u[1] - 0.015, u[2] - 0.015], dir2: [u[0] + 0.015, u[1] + 0.015, u[2] + 0.015], colorGradients: colorLine(life, d, [[0, alpha(NEON_PURPLE, 0.95), alpha(VIOLET, 0.95)], [0.85, alpha(VIOLET, 0.95), alpha(SPECTRAL, 0.95)], [1, alpha(VOID, 0), alpha(VIOLET, 0)]]), velocityGradients: speedLine(life, d, [[0, 1], [1, 1]]) }, boxAround(S, 0.14, 0.14, 0.14)));
    emit(Object.assign({ texture: TEX.ghost, minLifeTime: life, maxLifeTime: life, minEmitPower: p0 * 0.45, maxEmitPower: p0 * 0.97, minSize: 0.42, maxSize: 0.78, manualEmitCount: count(20), dir1: [u[0] - 0.025, u[1] - 0.025, u[2] - 0.025], dir2: [u[0] + 0.025, u[1] + 0.025, u[2] + 0.025], colorGradients: colorLine(life, d, [[0, alpha(VIOLET, 0.9), alpha(INDIGO, 0.9)], [0.7, alpha(SPECTRAL, 0.8), alpha(VOID, 0.8)], [1, alpha(VOID, 0), alpha(VIOLET, 0)]]), velocityGradients: speedLine(life, d, [[0, 1], [1, 1]]) }, boxAround(S, 0.16, 0.16, 0.16)));

    const hit = d + FALL;
    const sphereCenter = [P[0], P[1] + 1.0, P[2]];
    const orbLife = hit + 0.72;

    emit(Object.assign({ texture: TEX.glow, minLifeTime: orbLife, maxLifeTime: orbLife, minEmitPower: 0.05, maxEmitPower: 0.2, minSize: 1.5, maxSize: 2.2, manualEmitCount: count(8), dir1: [-0.08, -0.08, -0.08], dir2: [0.08, 0.08, 0.08], colorGradients: colorLine(orbLife, hit, [[0, alpha(NEON_PURPLE, 0.95), alpha(VIOLET, 0.95)], [0.45, alpha(VIOLET, 0.9), alpha(VOID, 0.9)], [1, alpha(VOID, 0), alpha(VIOLET, 0)]]), velocityGradients: speedLine(orbLife, hit, [[0, 1], [1, 0.3]]) }, boxAround(sphereCenter, 0.1, 0.1, 0.1)));

    if (i % 3 === 0) {
      const shellPts = 10;
      for (let k = 0; k < shellPts; k++) {
        const sy = 1 - (k / (shellPts - 1)) * 2, sr = Math.sqrt(1 - sy * sy), sth = k * 2.399963;
        const nx = Math.cos(sth) * sr, nz = Math.sin(sth) * sr;
        emit(Object.assign({ texture: TEX.glow, minLifeTime: orbLife, maxLifeTime: orbLife, minEmitPower: 2.2, maxEmitPower: 2.6, minSize: 0.55, maxSize: 0.8, manualEmitCount: count(2), dir1: [nx - 0.05, sy - 0.05, nz - 0.05], dir2: [nx + 0.05, sy + 0.05, nz + 0.05], colorGradients: colorLine(orbLife, hit, [[0, alpha(WHITE, 0.95), alpha(NEON_PURPLE, 0.95)], [0.5, alpha(VIOLET, 0.9), alpha(NEON_PURPLE, 0.9)], [1, alpha(VOID, 0), alpha(VIOLET, 0)]]), velocityGradients: speedLine(orbLife, hit, [[0, 1], [0.45, 0.15], [1, 0.4]]) }, boxAround([sphereCenter[0] + nx * 0.4, sphereCenter[1] + sy * 0.4, sphereCenter[2] + nz * 0.4], 0.05, 0.05, 0.05)));
      }
    }

    const hl = hit + 0.9;
    emit(Object.assign({ texture: TEX.ghost, minLifeTime: hl, maxLifeTime: hl, minEmitPower: 3.5, maxEmitPower: 8, minSize: 0.45, maxSize: 0.85, manualEmitCount: count(14), dir1: [-0.8, 0.3, -0.8], dir2: [0.8, 1.5, 0.8], colorGradients: colorLine(hl, hit, [[0, alpha(WHITE, 0.95), alpha(SPECTRAL, 0.95)], [0.5, alpha(VIOLET, 0.85), alpha(INDIGO, 0.85)], [1, alpha(VOID, 0), alpha(VIOLET, 0)]]), velocityGradients: speedLine(hl, hit, [[0, 1], [1, 0.3]]) }, boxAround(P, 0.2, 0.06, 0.2)));
    emit(Object.assign({ texture: TEX.shard, minLifeTime: hit + 0.48, maxLifeTime: hit + 0.48, minEmitPower: 6, maxEmitPower: 9, minSize: 0.22, maxSize: 0.36, manualEmitCount: count(18), dir1: [-1, 0, -1], dir2: [1, 0.03, 1], colorGradients: colorLine(hit + 0.48, hit, [[0, alpha(NEON_PURPLE, 0.9), alpha(VIOLET, 0.9)], [1, alpha(INDIGO, 0), alpha(VOID, 0)]]), velocityGradients: speedLine(hit + 0.48, hit, [[0, 1], [1, 0.2]]) }, boxAround(P, 0.12, 0.03, 0.12)));

    queueDamage({ delaySec: hit, casterId, center: T, radius: RADIUS + 0.8, targetId: null, dmg: 8, aoe: true, kb: 0.35, liftY: 0 });
  }

  const finale = CHARGE + METEORS * GAP * 0.7 + FALL;
  const fl = finale + 1.2;
  emit(Object.assign({ texture: TEX.glow, minLifeTime: fl, maxLifeTime: fl, minEmitPower: 5, maxEmitPower: 13, minSize: 1.1, maxSize: 1.95, manualEmitCount: count(34), dir1: [-1, 0.1, -1], dir2: [1, 1.4, 1], colorGradients: colorLine(fl, finale, [[0, alpha(NEON_PURPLE, 1), alpha(WHITE, 1)], [0.45, alpha(VIOLET, 0.95), alpha(INDIGO, 0.95)], [1, alpha(VOID, 0), alpha(VIOLET, 0)]]), velocityGradients: speedLine(fl, finale, [[0, 1], [1, 0.2]]) }, boxAround([T[0], T[1] + 0.6, T[2]], 0.8, 0.3, 0.8)));
  emit(Object.assign({ texture: TEX.star, minLifeTime: fl, maxLifeTime: fl, minEmitPower: 6, maxEmitPower: 14, minSize: 0.2, maxSize: 0.38, manualEmitCount: count(34), gravity: [0, -5, 0], dir1: [-1, 0.3, -1], dir2: [1, 1.6, 1], colorGradients: colorLine(fl, finale, [[0, alpha(WHITE, 1), alpha(NEON_PURPLE, 1)], [1, alpha(VIOLET, 0), alpha(INDIGO, 0)]]), velocityGradients: speedLine(fl, finale, [[0, 1], [1, 0.7]]) }, boxAround([T[0], T[1] + 0.4, T[2]], 0.9, 0.3, 0.9)));

  try { api.shakePlayerCamera(myId, 0.85, 950); } catch (e) {}
};
