import { alpha,count, randIn, colorLine, speedLine, emit, boxAround, findGround, getAim, findTargetMob, queueDamage } from "./utils.js";

export const castDrillRun = (casterId) => {
  let myId = casterId;
  const p = api.getPosition(myId);
  const [fx, fz] = getAim(myId);
  const target = findTargetMob(myId, 18);
  const tx = target ? target.pos[0] : p[0] + fx * 12;
  const tz = target ? target.pos[2] : p[2] + fz * 12;
  const T = [tx, findGround(tx, tz, p[1]), tz];
  const PREP = 0.25;
  const TEX = { body: "square_particle", glow: "generic_2", dust: "drift", tip: "glint", crit: "critical_hit" };
  const startBase = [p[0] + fx * 0.7, p[1] + 1.35, p[2] + fz * 0.7];
  let dist = 15;
  for (let s = 2; s <= 30; s++) {
    const d = s * 0.5;
    if (api.getBlockSolidity(Math.floor(startBase[0] + fx * d), Math.floor(startBase[1]), Math.floor(startBase[2] + fz * d))) { dist = Math.max(3, d); break; }
  }
  const drillLen = 3.8, flyDist = Math.max(1.5, dist - drillLen * 0.75), flyTime = Math.max(0.28, flyDist / 20), drillSpeed = flyDist / flyTime;
  const phases = 3, phaseDur = flyTime / phases, slices = 7;

  for (let ph = 0; ph < phases; ph++) {
    const phDelay = PREP + ph * phaseDur, phLife = phDelay + phaseDur + 0.03, phDist = flyDist * (ph / phases);
    const baseC = [startBase[0] + fx * phDist, startBase[1], startBase[2] + fz * phDist];
    for (let k = 0; k < slices; k++) {
      const frac = k / slices, fwd = frac * drillLen, rad = 1.3 * (1 - frac);
      const ringC = [baseC[0] + fx * fwd, baseC[1], baseC[2] + fz * fwd];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + k * 0.72 + ph * 1.45;
        const pt = [ringC[0] + (-fz) * Math.cos(a) * rad, ringC[1] + Math.sin(a) * rad, ringC[2] + fx * Math.cos(a) * rad];
        emit(Object.assign({ texture: i % 2 === 0 ? TEX.glow : TEX.body, minLifeTime: phLife, maxLifeTime: phLife, minEmitPower: drillSpeed * 0.99, maxEmitPower: drillSpeed * 1.01, minSize: i % 2 === 0 ? (0.42 - frac * 0.2) : (0.34 - frac * 0.16), maxSize: i % 2 === 0 ? (0.56 - frac * 0.22) : (0.44 - frac * 0.18), manualEmitCount: count(2), dir1: [fx - 0.004, -0.004, fz - 0.004], dir2: [fx + 0.004, 0.004, fz + 0.004], colorGradients: colorLine(phLife, phDelay, [[0, alpha(i % 2 === 0 ? [255, 250, 230] : [85, 58, 34], 1), alpha(i % 2 === 0 ? [255, 215, 85] : [165, 112, 62], 1)], [0.85, alpha(i % 2 === 0 ? [235, 195, 120] : [85, 58, 34], 0.95), alpha([165, 112, 62], 0.95)], [1, alpha([85, 58, 34], 0), alpha([165, 112, 62], 0)]]), velocityGradients: speedLine(phLife, phDelay, [[0, 1], [1, 1]]) }, boxAround(pt, 0.03, 0.03, 0.03)));
      }
    }
    if (target) queueDamage({ delaySec: phDelay + 0.1, casterId, center: [T[0], T[1] + 1, T[2]], radius: 3.0, targetId: target.id, dmg: 80 / 3, aoe: false, kb: 2, liftY: 1 });
  }
  try { api.shakePlayerCamera(myId, 0.65, 650); } catch (e) {}
};
