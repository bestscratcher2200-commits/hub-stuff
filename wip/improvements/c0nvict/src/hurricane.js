import { alpha, count, colorLine, speedLine, emit, boxAround, findGround, getAim, findTargetMob, queueDamage } from "./utils.js";

export const castHurricane = (casterId) => {
  let myId = casterId;
  const p = api.getPosition(myId);
  const [fx, fz] = getAim(myId);
  const target = findTargetMob(myId, 18);
  const tx = target ? target.pos[0] : p[0] + fx * 11;
  const tz = target ? target.pos[2] : p[2] + fz * 11;
  const gyT = findGround(tx, tz, target ? target.pos[1] : p[1]);
  const T = [tx, gyT + 0.2, tz];
  const PREP = 0.25;
  const TEX = { wind: "drift", glow: "generic_2", debris: "square_particle", spark: "glint" };
  const WHITE = [240, 250, 255], SKY = [145, 225, 255], STORM = [135, 165, 190], DARK = [75, 95, 115];

  try { api.broadcastSound("sweep6", 1, 0.5, { playerIdOrPos: T, maxHearDist: 32 }); } catch (e) {}

  // ĐÂY RỒI: Luồng gió ban đầu đã được khôi phục
  const feedVec = [T[0] - p[0], T[1] + 1.0 - (p[1] + 1.2), T[2] - p[2]];
  const feedDist = Math.max(1, Math.hypot(feedVec[0], feedVec[1], feedVec[2]));
  const fu = [feedVec[0] / feedDist, feedVec[1] / feedDist, feedVec[2] / feedDist];
  emit(Object.assign({ texture: TEX.wind, minLifeTime: 0.35, maxLifeTime: 0.4, minEmitPower: (feedDist / 0.3) * 0.9, maxEmitPower: (feedDist / 0.3) * 1.1, minSize: 0.65, maxSize: 1.15, manualEmitCount: count(22), dir1: [fu[0] - 0.1, fu[1] - 0.08, fu[2] - 0.1], dir2: [fu[0] + 0.1, fu[1] + 0.12, fu[2] + 0.1], colorGradients: [{ timeFraction: 0, minColor: alpha(WHITE, 0.85), maxColor: alpha(SKY, 0.85) }, { timeFraction: 1, minColor: alpha(STORM, 0), maxColor: alpha(WHITE, 0) }], velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }] }, boxAround([p[0] + fx * 0.8, p[1] + 1.2, p[2] + fz * 0.8], 0.3, 0.3, 0.3)));

  for (let tier = 0; tier < 6; tier++) {
    const f = tier / 5, y = gyT + 0.6 + f * 14.5, rad = 1.15 + f * 3.8, speed = 5.5 + f * 4.5;
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + tier * 0.7, d = PREP + tier * 0.06 + (i / 11) * 0.35, l = d + 0.72;
      emit(Object.assign({ texture: i % 2 === 0 ? TEX.wind : TEX.glow, minLifeTime: l, maxLifeTime: l, minEmitPower: speed * 0.9, maxEmitPower: speed * 1.1, minSize: 0.75 + f * 0.65, maxSize: 1.25 + f * 0.95, manualEmitCount: count(3), dir1: [-Math.sin(a) - 0.12, 0.35, Math.cos(a) - 0.12], dir2: [-Math.sin(a) + 0.12, 0.75, Math.cos(a) + 0.12], colorGradients: colorLine(l, d, [[0, alpha(WHITE, 0.85), alpha(SKY, 0.85)], [0.55, alpha(STORM, 0.75), alpha(DARK, 0.75)], [1, alpha(DARK, 0), alpha(STORM, 0)]]), velocityGradients: speedLine(l, d, [[0, 1], [1, 0.4]]) }, boxAround([tx + Math.cos(a) * rad, y, tz + Math.sin(a) * rad], 0.15, 0.15, 0.15)));
    }
  }

  emit(Object.assign({ texture: TEX.debris, minLifeTime: PREP + 1.35, maxLifeTime: PREP + 1.35, minEmitPower: 8, maxEmitPower: 16, minSize: 0.16, maxSize: 0.3, manualEmitCount: count(40), dir1: [-0.45, 1, -0.45], dir2: [0.45, 1.3, 0.45], colorGradients: colorLine(PREP + 1.35, PREP + 0.15, [[0, alpha(WHITE, 0.95), alpha(STORM, 0.95)], [1, alpha(DARK, 0), alpha(SKY, 0)]]), velocityGradients: speedLine(PREP + 1.35, PREP + 0.15, [[0, 1], [1, 0.6]]) }, boxAround([tx, gyT + 0.4, tz], 1.8, 0.2, 1.8)));
  emit(Object.assign({ texture: TEX.spark, minLifeTime: PREP + 1.25, maxLifeTime: PREP + 1.25, minEmitPower: 5, maxEmitPower: 11, minSize: 0.18, maxSize: 0.34, manualEmitCount: count(24), dir1: [-0.6, 0.8, -0.6], dir2: [0.6, 1.4, 0.6], colorGradients: colorLine(PREP + 1.25, PREP + 0.25, [[0, alpha(WHITE, 1), alpha(SKY, 1)], [1, alpha(STORM, 0), alpha(WHITE, 0)]]), velocityGradients: speedLine(PREP + 1.25, PREP + 0.25, [[0, 1], [1, 0.5]]) }, boxAround([tx, gyT + 1.0, tz], 2.2, 1.5, 2.2)));

  for (let t = 0; t < 5; t++) queueDamage({ delaySec: 0.35 + t * 0.2, casterId, center: [tx, gyT + 1, tz], radius: 5.0, targetId: target ? target.id : null, dmg: 110 / 5, aoe: true, kb: 1.2, liftY: 3.5 });
  try { api.shakePlayerCamera(myId, 0.65, 800); } catch (e) {}
};
