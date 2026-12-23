import { alpha, count, randIn, colorLine, speedLine, emit, boxAround, dirBox, findGround, getAim, findTargetMob, queueDamage } from "./utils.js";

export const castIcicleCrash = (casterId) => {
  let myId = casterId;
  const p = api.getPosition(myId);
  const [fx, fz] = getAim(myId);
  const target = findTargetMob(myId, 18);
  const tx = target ? target.pos[0] : p[0] + fx * 10;
  const tz = target ? target.pos[2] : p[2] + fz * 10;
  const T = [tx, findGround(tx, tz, p[1]), tz];
  const ICICLES = 5, AREA = 3.2, HEIGHT = 16, FALL = 0.5, CHARGE_TIME = 1.0, GAP = 0.15, LENGTH = 2.6;
  const TEX = { ice: "generic_2", shard: "square_particle", spark: "glint", mist: "generic_2" };
  const COL = { white: [245, 252, 255], cyan: [170, 230, 255], blue: [110, 180, 245], deep: [70, 130, 220] };

  emit(Object.assign({ texture: TEX.shard, minLifeTime: 0.9, maxLifeTime: 0.9, minEmitPower: 4, maxEmitPower: 6, minSize: 0.12, maxSize: 0.25, manualEmitCount: count(50), colorGradients: [{ timeFraction: 0, minColor: alpha(COL.white, 0.9), maxColor: alpha(COL.cyan, 0.9) }, { timeFraction: 1, minColor: alpha(COL.blue, 0), maxColor: alpha(COL.cyan, 0) }], velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 0.2 }] }, dirBox([-1, 0, -1], [1, 0.03, 1]), boxAround([p[0], p[1] + 0.1, p[2]], 0.3, 0.03, 0.3)));
  emit(Object.assign({ texture: TEX.mist, minLifeTime: CHARGE_TIME + 0.3, maxLifeTime: CHARGE_TIME + 0.3, minEmitPower: 0.5, maxEmitPower: 1.5, minSize: 0.9, maxSize: 1.5, manualEmitCount: count(10), colorGradients: [{ timeFraction: 0, minColor: alpha(COL.white, 0), maxColor: alpha(COL.cyan, 0) }, { timeFraction: 0.25, minColor: alpha(COL.white, 0.35), maxColor: alpha(COL.cyan, 0.35) }, { timeFraction: 1, minColor: alpha(COL.white, 0), maxColor: alpha(COL.cyan, 0) }], velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 0.4 }] }, dirBox([-1, 0.1, -1], [1, 0.4, 1]), boxAround([p[0], p[1] + 0.3, p[2]], 0.6, 0.1, 0.6)));

  for (let k = 0; k < 3; k++) {
    const delay = k * 0.25, life = CHARGE_TIME + 0.2 + ICICLES * GAP;
    emit(Object.assign({ texture: TEX.ice, minLifeTime: life, maxLifeTime: life, minEmitPower: 0, maxEmitPower: 0.1, minSize: 1.6 + k * 0.9, maxSize: 2.4 + k * 1.2, manualEmitCount: count(4), colorGradients: colorLine(life, delay, [[0, alpha(COL.cyan, 0.35), alpha(COL.white, 0.35)], [0.8, alpha(COL.blue, 0.4), alpha(COL.cyan, 0.4)], [1, alpha(COL.blue, 0), alpha(COL.cyan, 0)]]), velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }] }, boxAround([T[0], T[1] + HEIGHT, T[2]], AREA * 0.8, 0.5, AREA * 0.8)));
  }
  emit(Object.assign({ texture: TEX.spark, minLifeTime: CHARGE_TIME + 0.4, maxLifeTime: CHARGE_TIME + 0.4, minEmitPower: 1, maxEmitPower: 3, minSize: 0.12, maxSize: 0.26, manualEmitCount: count(40), colorGradients: [{ timeFraction: 0, minColor: alpha(COL.white, 0), maxColor: alpha(COL.cyan, 0) }, { timeFraction: 0.25, minColor: alpha(COL.white, 0.95), maxColor: alpha(COL.cyan, 0.95) }, { timeFraction: 1, minColor: alpha(COL.white, 0), maxColor: alpha(COL.cyan, 0) }], velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 0.3 }] }, dirBox([-0.5, -0.3, -0.5], [0.5, 0.5, 0.5]), boxAround([T[0], T[1] + HEIGHT, T[2]], AREA, 1.5, AREA)));

  for (let i = 0; i < ICICLES; i++) {
    const angle = Math.random() * Math.PI * 2, radius = AREA * Math.sqrt(Math.random());
    const land = [T[0] + Math.cos(angle) * radius, T[1] + 0.1, T[2] + Math.sin(angle) * radius];
    const start = [land[0] - fx * 2 + randIn(-1, 1), land[1] + HEIGHT, land[2] - fz * 2 + randIn(-1, 1)];
    const delay = CHARGE_TIME + 0.05 + i * GAP * randIn(0.8, 1.2);
    const vec = [land[0] - start[0], land[1] - start[1], land[2] - start[2]];
    const dist = Math.hypot(vec[0], vec[1], vec[2]);
    const unit = [vec[0] / dist, vec[1] / dist, vec[2] / dist];
    const speed = dist / FALL, life = delay + FALL + 0.02;
    const dirs = dirBox([unit[0] - 0.006, unit[1] - 0.006, unit[2] - 0.006], [unit[0] + 0.006, unit[1] + 0.006, unit[2] + 0.006]);
    const motion = speedLine(life, delay, [[0, 1], [1, 1]]);
    const fade = (c1, c2, a0) => colorLine(life, delay, [[0, alpha(c1, a0), alpha(c2, a0)], [0.92, alpha(c1, a0), alpha(c2, a0)], [1, alpha(c1, 0), alpha(c2, 0)]]);
    const along = (t) => [start[0] - unit[0] * t, start[1] - unit[1] * t, start[2] - unit[2] * t];
    const sections = [{ t: 0.0, size: [0.16, 0.26], n: 3, c1: COL.white, c2: COL.white }, { t: LENGTH * 0.3, size: [0.3, 0.42], n: 4, c1: COL.white, c2: COL.cyan }, { t: LENGTH * 0.62, size: [0.45, 0.6], n: 4, c1: COL.cyan, c2: COL.blue }, { t: LENGTH * 0.95, size: [0.6, 0.78], n: 4, c1: COL.blue, c2: COL.cyan }];
    for (const sec of sections) {
      emit(Object.assign({ texture: TEX.ice, minLifeTime: life, maxLifeTime: life, minEmitPower: speed * 0.99, maxEmitPower: speed * 1.01, minSize: sec.size[0], maxSize: sec.size[1], manualEmitCount: count(sec.n), colorGradients: fade(sec.c1, sec.c2, 0.95), velocityGradients: motion }, dirs, boxAround(along(sec.t), 0.06, 0.06, 0.06)));
    }
    emit(Object.assign({ texture: TEX.ice, minLifeTime: life, maxLifeTime: life, minEmitPower: speed * 0.99, maxEmitPower: speed * 1.01, minSize: 1.0, maxSize: 1.5, manualEmitCount: count(3), colorGradients: fade(COL.cyan, COL.blue, 0.22), velocityGradients: motion }, dirs, boxAround(along(LENGTH * 0.5), 0.1, 0.1, 0.1)));

    const hit = delay + FALL, hl = hit + 0.9;
    emit(Object.assign({ texture: TEX.shard, minLifeTime: hl, maxLifeTime: hl, minEmitPower: 4, maxEmitPower: 9, minSize: 0.08, maxSize: 0.2, manualEmitCount: count(36), gravity: [0, -10, 0], colorGradients: colorLine(hl, hit, [[0, alpha(COL.white, 0.95), alpha(COL.cyan, 0.95)], [1, alpha(COL.blue, 0), alpha(COL.cyan, 0)]]), velocityGradients: speedLine(hl, hit, [[0, 1], [1, 1]]) }, dirBox([-1, 0.2, -1], [1, 1.3, 1]), boxAround(land, 0.25, 0.05, 0.25)));
    emit(Object.assign({ texture: TEX.spark, minLifeTime: hl, maxLifeTime: hl, minEmitPower: 3, maxEmitPower: 7, minSize: 0.14, maxSize: 0.28, manualEmitCount: count(14), gravity: [0, -4, 0], colorGradients: colorLine(hl, hit, [[0, alpha(COL.white, 0.95), alpha(COL.cyan, 0.95)], [1, alpha(COL.cyan, 0), alpha(COL.white, 0)]]), velocityGradients: speedLine(hl, hit, [[0, 1], [1, 0.6]]) }, dirBox([-1, 0.1, -1], [1, 1.2, 1]), boxAround(land, 0.25, 0.1, 0.25)));

    queueDamage({ delaySec: hit, casterId, center: land, radius: 2.5, targetId: target ? target.id : null, dmg: 85, aoe: true, kb: 2, liftY: 3 });

    const rl = hit + 0.45;
    emit(Object.assign({ texture: TEX.shard, minLifeTime: rl, maxLifeTime: rl, minEmitPower: 6, maxEmitPower: 8, minSize: 0.2, maxSize: 0.35, manualEmitCount: count(30), colorGradients: colorLine(rl, hit, [[0, alpha(COL.cyan, 0.75), alpha(COL.white, 0.75)], [1, alpha(COL.blue, 0), alpha(COL.cyan, 0)]]), velocityGradients: speedLine(rl, hit, [[0, 1], [1, 0.3]]) }, dirBox([-1, 0, -1], [1, 0.02, 1]), boxAround(land, 0.15, 0.03, 0.15)));
    const ml = hit + 1.4;
    emit(Object.assign({ texture: TEX.mist, minLifeTime: ml, maxLifeTime: ml, minEmitPower: 0.6, maxEmitPower: 1.6, minSize: 0.8, maxSize: 1.4, manualEmitCount: count(5), colorGradients: colorLine(ml, hit, [[0, alpha(COL.white, 0.45), alpha(COL.cyan, 0.45)], [1, alpha(COL.white, 0), alpha(COL.cyan, 0)]]), velocityGradients: speedLine(ml, hit, [[0, 1], [1, 0.3]]) }, dirBox([-0.4, 0.2, -0.4], [0.4, 0.8, 0.4]), boxAround(land, 0.4, 0.1, 0.4)));

    const spikeLife = hit + 1.5;
    const spikes = [{ y: 0.35, size: [0.5, 0.7], n: 4 }, { y: 0.95, size: [0.32, 0.45], n: 3 }, { y: 1.5, size: [0.16, 0.26], n: 3 }];
    for (const sp of spikes) {
      emit(Object.assign({ texture: TEX.ice, minLifeTime: spikeLife, maxLifeTime: spikeLife, minEmitPower: 0, maxEmitPower: 0.05, minSize: sp.size[0], maxSize: sp.size[1], manualEmitCount: count(sp.n), colorGradients: colorLine(spikeLife, hit, [[0, alpha(COL.white, 0.95), alpha(COL.cyan, 0.95)], [0.7, alpha(COL.cyan, 0.9), alpha(COL.blue, 0.9)], [1, alpha(COL.blue, 0), alpha(COL.cyan, 0)]]), velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }] }, boxAround([land[0], land[1] + sp.y, land[2]], 0.07, 0.07, 0.07)));
    }
  }
};
