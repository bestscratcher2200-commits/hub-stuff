import { randIn, emit, boxAround, dirBox, findGround, queueDamage, colorLine, speedLine, count, alpha } from "./utils.js";
import { eqMeshes } from "./state.js";

export const castEarthquake = (casterId) => {
  let myId = casterId;
  const p = api.getPosition(myId);
  const RADIUS = 9, RINGS = 3, RING_GAP = 0.22, CRACKS = 8;
  const TEX = { dust: "generic_2", rock: "square_particle" };
  const COL = { dust: [155, 130, 98], dustDark: [105, 88, 68], stone: [125, 112, 98], rock: [72, 64, 56], crack: [30, 24, 20] };

  const groundY = findGround(p[0], p[2], p[1]);
  const center = [p[0], groundY + 0.1, p[2]];
  try { api.shakePlayerCamera(myId, 1, 900); } catch (e) {}

  if (eqMeshes.length < 180) {
    const now = api.now();
    const spawnBlockMesh = (bx, bz, delay, isRaised) => {
      const gy = findGround(bx, bz, groundY);
      const ix = Math.floor(bx), iy = Math.floor(gy) - 1, iz = Math.floor(bz);
      let bName = "Messy Stone";
      try { const found = api.getBlock(ix, iy, iz); if (found && found !== "Air" && found !== "Unloaded" && found !== "Water" && found !== "Lava") bName = found; } catch (e) {}
      const sy = isRaised ? randIn(0.85, 1.35) : randIn(0.65, 0.9);
      const id = api.attemptCreateMeshEntity("BloxdBlock", { blockName: bName, size: [randIn(0.95, 1.15), sy, randIn(0.95, 1.15)] });
      if (id === null) return;
      const baseY = gy - 0.55, lift = isRaised ? randIn(0.35, 0.95) : randIn(0.08, 0.22);
      api.setPosition(id, ix + 0.5, baseY, iz + 0.5);
      try { api.setEntityHeading(id, randIn(-0.45, 0.45)); } catch (e) {}
      eqMeshes.push({ id, x: ix + 0.5, z: iz + 0.5, baseY, lift, delay, dur: randIn(1.3, 1.75), start: now, phase: randIn(0, 6.28) });
    };
    const spawnCrackBox = (cx, cz, heading, delay) => {
      const gy = findGround(cx, cz, groundY);
      const id = api.attemptCreateMeshEntity("Box", { width: randIn(0.35, 0.52), height: 0.16, depth: randIn(1.2, 1.85), diffuseColor: [22, 17, 14] });
      if (id === null) return;
      const baseY = gy - 0.14;
      api.setPosition(id, cx, baseY, cz);
      try { api.setEntityHeading(id, heading); } catch (e) {}
      eqMeshes.push({ id, x: cx, z: cz, baseY, lift: 0.2, delay, dur: 1.85, start: now, phase: randIn(0, 6.28) });
    };
    for (let c = 0; c < CRACKS; c++) {
      const baseAng = (c / CRACKS) * Math.PI * 2 + randIn(-0.15, 0.15);
      const jitter = randIn(-0.25, 0.25);
      for (let s = 0; s < 2; s++) {
        const ang = baseAng + (s === 1 ? jitter : 0);
        const dist = 2.2 + s * 3.1;
        const cx = center[0] + Math.cos(ang) * dist, cz = center[2] + Math.sin(ang) * dist;
        const d = 0.05 + s * 0.18;
        spawnCrackBox(cx, cz, Math.atan2(Math.cos(ang), Math.sin(ang)), d);
        const side = s % 2 === 0 ? 1 : -1;
        const px = cx - Math.sin(ang) * 1.15 * side, pz = cz + Math.cos(ang) * 1.15 * side;
        spawnBlockMesh(px, pz, d + 0.03, true);
        if (s === 1) spawnBlockMesh(cx + Math.sin(ang) * 1.1 * side, cz - Math.cos(ang) * 1.1 * side, d + 0.06, false);
      }
    }
    for (let m = 0; m < 6; m++) {
      const a = (m / 6) * Math.PI * 2 + randIn(-0.2, 0.2);
      const r = randIn(1.8, 3.4);
      spawnBlockMesh(center[0] + Math.cos(a) * r, center[2] + Math.sin(a) * r, 0.04, true);
    }
  }

  for (let r = 0; r < RINGS; r++) {
    const delay = r * RING_GAP, life = delay + 0.9, speed = RADIUS / 0.7;
    emit(Object.assign({ texture: TEX.dust, minLifeTime: life, maxLifeTime: life, minEmitPower: speed * 0.85, maxEmitPower: speed, minSize: 0.85, maxSize: 1.4, manualEmitCount: count(42), colorGradients: colorLine(life, delay, [[0, alpha(COL.dust, 0.65), alpha(COL.dustDark, 0.65)], [0.6, alpha(COL.dust, 0.45), alpha(COL.dustDark, 0.45)], [1, alpha(COL.dust, 0), alpha(COL.dustDark, 0)]]), velocityGradients: speedLine(life, delay, [[0, 1], [1, 0.25]]) }, dirBox([-1, 0, -1], [1, 0.1, 1]), boxAround(center, 0.35, 0.05, 0.35)));
    emit(Object.assign({ texture: TEX.rock, minLifeTime: life, maxLifeTime: life, minEmitPower: speed * 0.5, maxEmitPower: speed * 0.95, minSize: 0.12, maxSize: 0.26, manualEmitCount: count(44), gravity: [0, -14, 0], colorGradients: colorLine(life, delay, [[0, alpha(COL.stone, 0.95), alpha(COL.rock, 0.95)], [0.8, alpha(COL.stone, 0.9), alpha(COL.rock, 0.9)], [1, alpha(COL.stone, 0), alpha(COL.rock, 0)]]), velocityGradients: speedLine(life, delay, [[0, 1], [1, 0.4]]) }, dirBox([-1, 0.18, -1], [1, 0.7, 1]), boxAround(center, 0.35, 0.05, 0.35)));
  }

  const fountainLife = 1.65;
  const fountain = [{ size: [0.16, 0.32], n: 75, lo: 5.5, hi: 11 }, { size: [0.34, 0.52], n: 24, lo: 4.5, hi: 8.5 }];
  for (const f of fountain) {
    emit(Object.assign({ texture: TEX.rock, minLifeTime: fountainLife, maxLifeTime: fountainLife, minEmitPower: f.lo, maxEmitPower: f.hi, minSize: f.size[0], maxSize: f.size[1], manualEmitCount: count(f.n), gravity: [0, -14, 0], colorGradients: [{ timeFraction: 0, minColor: alpha(COL.stone, 0.95), maxColor: alpha(COL.rock, 0.95) }, { timeFraction: 0.85, minColor: alpha(COL.stone, 0.9), maxColor: alpha(COL.rock, 0.9) }, { timeFraction: 1, minColor: alpha(COL.stone, 0), maxColor: alpha(COL.rock, 0) }], velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }] }, dirBox([-0.55, 0.7, -0.55], [0.55, 1.35, 0.55]), boxAround(center, RADIUS * 0.6, 0.05, RADIUS * 0.6)));
  }

  for (let c = 0; c < CRACKS; c++) {
    let angle = (c / CRACKS) * Math.PI * 2 + randIn(-0.15, 0.15);
    let sx = center[0], sz = center[2];
    for (let s = 0; s < 3; s++) {
      angle += randIn(-0.28, 0.28);
      const step = 2.6 + randIn(-0.2, 0.3);
      sx += Math.cos(angle) * step; sz += Math.sin(angle) * step;
      const sy = findGround(sx, sz, groundY);
      const delay = 0.08 + s * 0.18, life = delay + 1.85;
      emit(Object.assign({ texture: TEX.rock, minLifeTime: life, maxLifeTime: life, minEmitPower: 0, maxEmitPower: 0.06, minSize: 0.3, maxSize: 0.55, manualEmitCount: count(7), colorGradients: colorLine(life, delay, [[0, alpha(COL.crack, 0.95), alpha(COL.rock, 0.95)], [0.75, alpha(COL.crack, 0.9), alpha(COL.rock, 0.9)], [1, alpha(COL.crack, 0), alpha(COL.rock, 0)]]), velocityGradients: [{ timeFraction: 0, factor: 1, factor2: 1 }] }, boxAround([sx, sy + 0.08, sz], 0.55, 0.03, 0.55)));
    }
  }

  emit(Object.assign({ texture: TEX.dust, minLifeTime: 2.3, maxLifeTime: 2.3, minEmitPower: 0.45, maxEmitPower: 1.2, minSize: 1.6, maxSize: 2.7, manualEmitCount: count(16), colorGradients: colorLine(2.3, 0.25, [[0, alpha(COL.dust, 0), alpha(COL.dustDark, 0)], [0.2, alpha(COL.dust, 0.38), alpha(COL.dustDark, 0.38)], [1, alpha(COL.dust, 0), alpha(COL.dustDark, 0)]]), velocityGradients: speedLine(2.3, 0.25, [[0, 1], [1, 0.4]]) }, dirBox([-0.25, 0.3, -0.25], [0.25, 0.75, 0.25]), boxAround([center[0], center[1] + 0.3, center[2]], RADIUS * 0.65, 0.2, RADIUS * 0.65)));

  queueDamage({ delaySec: 0.1, casterId, center, radius: RADIUS, dmg: 100, aoe: true, kb: 4, liftY: 5 });
};
