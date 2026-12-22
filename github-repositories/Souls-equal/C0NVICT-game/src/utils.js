import { setTimeout as scheduleTimeout } from "./scheduler.js";
import { isPlayerOnline } from "./state.js";

export const alpha = (c, a) => [c[0], c[1], c[2], a];
export const count = (v) => Math.max(1, Math.round(v * 1));
export const randIn = (lo, hi) => lo + Math.random() * (hi - lo);
export const rand = (a, b) => a + Math.random() * (b - a);

export const colorLine = (life, delay, stops) => {
  const f = delay / life;
  const out = [];
  if (delay > 0) {
    const first = stops[0];
    out.push({ timeFraction: 0, minColor: alpha(first[1], 0), maxColor: alpha(first[2] || first[1], 0) });
    out.push({ timeFraction: Math.max(0.0001, f - 0.002), minColor: alpha(first[1], 0), maxColor: alpha(first[2] || first[1], 0) });
  }
  for (const s of stops) {
    out.push({ timeFraction: f + s[0] * (1 - f), minColor: s[1], maxColor: s[2] || s[1] });
  }
  return out;
};

export const speedLine = (life, delay, curve) => {
  const f = delay / life;
  const out = [];
  if (delay > 0) {
    out.push({ timeFraction: 0, factor: 0, factor2: 0 });
    out.push({ timeFraction: Math.max(0.0001, f - 0.002), factor: 0, factor2: 0 });
  }
  for (const c of curve) {
    out.push({ timeFraction: f + c[0] * (1 - f), factor: c[1], factor2: c[1] });
  }
  return out;
};

export const emit = (o) => {
  const opts = Object.assign({ blendMode: 1, hideDist: 120, gravity: [0, 0, 0], dir1: [0, 0, 0], dir2: [0, 0, 0] }, o);
  const grads = opts.velocityGradients || [];
  const waiting = grads.length > 1 && grads[0].factor === 0 && grads[1].factor === 0;
  if (waiting && opts.gravity[1] !== 0) {
    const wait = grads[1].timeFraction * opts.maxLifeTime;
    const lo = [0, 0, 0];
    const hi = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const c = [opts.dir1[k] * opts.minEmitPower, opts.dir1[k] * opts.maxEmitPower, opts.dir2[k] * opts.minEmitPower, opts.dir2[k] * opts.maxEmitPower];
      lo[k] = Math.min(c[0], c[1], c[2], c[3]);
      hi[k] = Math.max(c[0], c[1], c[2], c[3]);
    }
    lo[1] -= opts.gravity[1] * wait;
    hi[1] -= opts.gravity[1] * wait;
    opts.dir1 = lo;
    opts.dir2 = hi;
    opts.minEmitPower = 1;
    opts.maxEmitPower = 1;
  }
  api.playParticleEffect(opts);
};

export const boxAround = (c, rx, ry, rz) => ({ pos1: [c[0] - rx, c[1] - ry, c[2] - rz], pos2: [c[0] + rx, c[1] + ry, c[2] + rz] });
export const dirBox = (a, b) => ({ dir1: [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], dir2: [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])] });

export const findGround = (x, z, y0) => {
  for (let y = Math.floor(y0) + 8; y >= Math.floor(y0) - 24; y--) {
    if (api.getBlockSolidity(Math.floor(x), y, Math.floor(z))) return y + 1;
  }
  return Math.floor(y0);
};

export const getAim = (pid) => {
  let dir = [0, 0, 1];
  try { dir = api.getPlayerFacingInfo(pid).dir; } catch (e) {}
  const len = Math.hypot(dir[0], dir[2]);
  return [len > 0.01 ? dir[0] / len : 0, len > 0.01 ? dir[2] / len : 1];
};

export const isMobAlive = (mid, mobSet) => {
  if (!mid) return false;
  if (mobSet && !mobSet.has(mid)) return false;
  try {
    const hp = api.getHealth(mid);
    if (hp === null || hp === undefined || hp <= 0) return false;
  } catch (e) {
    return false;
  }
  try {
    return api.isAlive(mid);
  } catch (e) {
    return true;
  }
};

export const findTargetMob = (casterId, maxRange) => {
  const cp = api.getPosition(casterId);
  let dir3 = [0, 0, 1];
  let cam = [cp[0], cp[1] + 1.5, cp[2]];
  try {
    const fi = api.getPlayerFacingInfo(casterId);
    if (fi && fi.dir) dir3 = fi.dir;
    if (fi && fi.camPos) cam = fi.camPos;
  } catch (e) {}
  const d3Len = Math.max(0.001, Math.hypot(dir3[0], dir3[1], dir3[2]));
  const ux = dir3[0] / d3Len;
  const uy = dir3[1] / d3Len;
  const uz = dir3[2] / d3Len;
  const hLen = Math.hypot(dir3[0], dir3[2]);
  const fx = hLen > 0.01 ? dir3[0] / hLen : 0;
  const fz = hLen > 0.01 ? dir3[2] / hLen : 1;

  let mobs = [];
  try { mobs = api.getMobIds() || []; } catch (e) {}
  const mobSet = new Set(mobs);

  let tier1Id = null, tier1Dist = 9999;
  let tier2Id = null, tier2Dist = 9999;
  let tier3Id = null, tier3Dist = 9999;

  for (let i = 0; i < mobs.length; i++) {
    const mid = mobs[i];
    if (!isMobAlive(mid, mobSet)) continue;
    try {
      const mp = api.getPosition(mid);
      const dx = mp[0] - cp[0];
      const dy = mp[1] - cp[1];
      const dz = mp[2] - cp[2];
      const dist3 = Math.hypot(dx, dy, dz);
      if (dist3 > maxRange + 5) continue;

      const tx = mp[0] - cam[0];
      const ty = (mp[1] + 0.9) - cam[1];
      const tz = mp[2] - cam[2];
      const proj3 = tx * ux + ty * uy + tz * uz;
      if (proj3 > 0 && proj3 <= maxRange + 2) {
        const perp3 = Math.hypot(tx - ux * proj3, ty - uy * proj3, tz - uz * proj3);
        if (perp3 <= 2.3 && dist3 < tier1Dist) {
          tier1Dist = dist3;
          tier1Id = mid;
        }
      }

      const fwdH = dx * fx + dz * fz;
      const hDist = Math.hypot(dx, dz);
      if (fwdH > 0.5 && hDist <= maxRange + 2) {
        const perpH = Math.abs(dx * (-fz) + dz * fx);
        if (perpH <= 1.8 && dist3 < tier1Dist) {
          tier1Dist = dist3;
          tier1Id = mid;
        }
        const dotH = hDist > 0.05 ? fwdH / hDist : 1;
        if (dotH >= 0.45 && dist3 < tier2Dist) {
          tier2Dist = dist3;
          tier2Id = mid;
        }
      }

      if (dist3 < tier3Dist) {
        tier3Dist = dist3;
        tier3Id = mid;
      }
    } catch (e) {}
  }

  const chosen = tier1Id || tier2Id || tier3Id;
  if (!chosen) return null;
  try {
    return { id: chosen, pos: api.getPosition(chosen) };
  } catch (e) {
    return null;
  }
};

export const queueDamage = (opts) => {
  const damage = Object.assign({ kb: 2.2, liftY: 0, aoe: true }, opts);
  const delay = Math.max(0, (opts.delaySec || 0) * 1000);
  return scheduleTimeout(() => {
    if (opts.casterId !== undefined && !isPlayerOnline(opts.casterId)) return;
    try { applySpellDamage(damage); } catch (e) {}
  }, delay);
};

export const applySpellDamage = (opts) => {
  const { casterId, dmg, aoe, center, radius, targetId, kb, liftY } = opts;
  let mobs = [];
  try { mobs = api.getMobIds() || []; } catch (e) {}
  const mobSet = new Set(mobs);

  const hitOne = (mid) => {
    if (!isMobAlive(mid, mobSet)) return;
    try {
      const mp = api.getPosition(mid);
      const amt = -Math.max(1, Math.round(dmg));
      api.applyHealthChange(mid, amt, casterId, true);
      if (liftY > 0) api.applyImpulse(mid, 0, liftY, 0);
      if (kb > 0) {
        const angle = Math.atan2(mp[2] - center[2], mp[0] - center[0]);
        api.applyImpulse(mid, Math.cos(angle) * kb, 0.5, Math.sin(angle) * kb);
      }
    } catch (e) {}
  };

  if (aoe) {
    for (const mid of mobs) {
      if (!isMobAlive(mid, mobSet)) continue;
      try {
        const mp = api.getPosition(mid);
        const dH = Math.hypot(mp[0] - center[0], mp[2] - center[2]);
        if (dH <= radius && Math.abs(mp[1] - center[1]) <= 6.0) {
          hitOne(mid);
        }
      } catch (e) {}
    }
  } else {
    if (targetId && isMobAlive(targetId, mobSet)) {
      hitOne(targetId);
    } else {
      let bestId = null;
      let bestD = 9999;
      for (const mid of mobs) {
        if (!isMobAlive(mid, mobSet)) continue;
        try {
          const mp = api.getPosition(mid);
          const dH = Math.hypot(mp[0] - center[0], mp[2] - center[2]);
          if (dH <= radius && Math.abs(mp[1] - center[1]) <= 5.0 && dH < bestD) {
            bestD = dH;
            bestId = mid;
          }
        } catch (e) {}
      }
      if (bestId) hitOne(bestId);
    }
  }
};
