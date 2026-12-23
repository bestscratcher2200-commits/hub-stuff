import { alpha, count, randIn, colorLine, speedLine, emit, boxAround, findGround, getAim, findTargetMob, queueDamage } from "./utils.js";

export const castBlastBurn = (casterId) => {
  let myId = casterId;
  const p = api.getPosition(myId);
  const [fx, fz] = getAim(myId);
  const target = findTargetMob(myId, 18);
  const tx = target ? target.pos[0] : p[0] + fx * 10;
  const tz = target ? target.pos[2] : p[2] + fz * 10;
  const T = [tx, findGround(tx, tz, p[1]), tz];
  const CHARGE = 0.55;
  const TEX = { glow: "generic_2", smoke: "drift", ember: "square_particle" };
  const CORE = [255, 240, 160], GOLD = [255, 185, 50], FIRE = [255, 85, 20], CRIMSON = [190, 25, 15], ASH = [70, 35, 30];

  emit(Object.assign({ texture: TEX.glow, minLifeTime: CHARGE + 0.1, maxLifeTime: CHARGE + 0.1, minEmitPower: 2.5, maxEmitPower: 5, minSize: 0.45, maxSize: 0.8, manualEmitCount: count(18), dir1: [-1, 0.2, -1], dir2: [1, 0.9, 1], colorGradients: [{ timeFraction: 0, minColor: alpha(GOLD, 0.9), maxColor: alpha(FIRE, 0.9) }, { timeFraction: 1, minColor: alpha(CRIMSON, 0), maxColor: alpha(ASH, 0) }], velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }] }, boxAround([p[0], p[1] + 0.3, p[2]], 0.5, 0.15, 0.5)));

  const trailSteps = 10;
  for (let i = 1; i <= trailSteps; i++) {
    const f = i / trailSteps;
    const lx = p[0] + (tx - p[0]) * f, lz = p[2] + (tz - p[2]) * f;
    const ly = findGround(lx, lz, p[1]) + 0.15;
    const d = 0.08 + f * (CHARGE - 0.15);
    const l = d + 0.45;
    emit(Object.assign({ texture: TEX.glow, minLifeTime: l, maxLifeTime: l, minEmitPower: 1.8, maxEmitPower: 3.5, minSize: 0.35, maxSize: 0.6, manualEmitCount: count(4), dir1: [-0.25, 1, -0.25], dir2: [0.25, 1.3, 0.25], colorGradients: colorLine(l, d, [[0, alpha(CORE, 0.95), alpha(FIRE, 0.95)], [1, alpha(CRIMSON, 0), alpha(ASH, 0)]]), velocityGradients: speedLine(l, d, [[0, 1], [1, 0.4]]) }, boxAround([lx, ly, lz], 0.18, 0.05, 0.18)));
  }

  const spawnPillar = (pos, delay, heightPower, sizeScale) => {
    const life = delay + 0.85;
    emit(Object.assign({ texture: TEX.glow, minLifeTime: life, maxLifeTime: life, minEmitPower: heightPower * 0.75, maxEmitPower: heightPower, minSize: 0.65 * sizeScale, maxSize: 1.15 * sizeScale, manualEmitCount: count(26), dir1: [-0.14, 1, -0.14], dir2: [0.14, 1, 0.14], colorGradients: colorLine(life, delay, [[0, alpha(CORE, 1), alpha(GOLD, 1)], [0.4, alpha(FIRE, 0.95), alpha(CRIMSON, 0.95)], [1, alpha(ASH, 0), alpha(CRIMSON, 0)]]), velocityGradients: speedLine(life, delay, [[0, 1], [0.7, 0.6], [1, 0.15]]) }, boxAround([pos[0], pos[1] + 0.2, pos[2]], 0.35 * sizeScale, 0.1, 0.35 * sizeScale)));
    emit(Object.assign({ texture: TEX.smoke, minLifeTime: life + 0.35, maxLifeTime: life + 0.35, minEmitPower: heightPower * 0.55, maxEmitPower: heightPower * 0.85, minSize: 0.8 * sizeScale, maxSize: 1.4 * sizeScale, manualEmitCount: count(10), dir1: [-0.18, 1, -0.18], dir2: [0.18, 1, 0.18], colorGradients: colorLine(life + 0.35, delay + 0.1, [[0, alpha(CRIMSON, 0.7), alpha(FIRE, 0.7)], [1, alpha(ASH, 0), alpha(ASH, 0)]]), velocityGradients: speedLine(life + 0.35, delay + 0.1, [[0, 1], [1, 0.2]]) }, boxAround([pos[0], pos[1] + 0.2, pos[2]], 0.4, 0.1, 0.4)));
  };

  spawnPillar(T, CHARGE, 18, 1.35);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const px = T[0] + Math.cos(a) * 3.0, pz = T[2] + Math.sin(a) * 3.0;
    spawnPillar([px, findGround(px, pz, T[1]), pz], CHARGE + 0.12 + i * 0.04, 13, 0.95);
  }
  emit(Object.assign({ texture: TEX.ember, minLifeTime: CHARGE + 1.4, maxLifeTime: CHARGE + 1.4, minEmitPower: 6, maxEmitPower: 14, minSize: 0.1, maxSize: 0.22, manualEmitCount: count(44), gravity: [0, -8, 0], dir1: [-1, 0.5, -1], dir2: [1, 1.5, 1], colorGradients: colorLine(CHARGE + 1.4, CHARGE, [[0, alpha(CORE, 1), alpha(GOLD, 1)], [0.6, alpha(FIRE, 0.9), alpha(CRIMSON, 0.9)], [1, alpha(CRIMSON, 0), alpha(ASH, 0)]]), velocityGradients: speedLine(CHARGE + 1.4, CHARGE, [[0, 1], [1, 0.75]]) }, boxAround([T[0], T[1] + 0.5, T[2]], 0.6, 0.3, 0.6)));

  queueDamage({ delaySec: CHARGE, casterId, center: T, radius: 5.0, targetId: target ? target.id : null, dmg: 150, aoe: true, kb: 3, liftY: 4 });
};
