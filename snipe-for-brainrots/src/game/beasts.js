/* Lane beasts + training dummies + pen display clones.
 * SFA layout: animals walk 3 hunting lanes (z = -8/0/8) through 18 zone
 * bands; wild species spawn weighted by their catch odds (commons often,
 * rares rarely — the beast you line up on is the species you catch).
 * Movement follows Tsunami-Game's carrier pattern:
 *   api.attemptSpawnMob(type, x, y, z, { playSoundOnSpawn:false, physicsOpts })
 *   api.setMobAiState(id, "walkingToPosition", { pos }, { hold:true })
 * then sample positions and re-target inside the band on arrival.
 * Placed pen animals also get display clones standing in the plot. */
SFB.beasts = new Map(); // mobId -> beast
SFB.dummies = new Map(); // mobId -> pen slot
SFB.dummyBySlot = new Map(); // slot -> mobId
SFB.clones = new Map(); // pid -> Map(uid -> mobId)
SFB.cloneOwner = new Map(); // mobId -> pid
SFB._goldenSunUntilTick = 0;
SFB.goldenSunActive = function () {
  return SFB.tickCount < SFB._goldenSunUntilTick;
};

SFB.setBeastNameTag = function (mobId, text, color, subtitle) {
  SFB.safe("nameTag", () => {
    if (SFB.hasApi("setTargetedPlayerSettingForEveryone")) {
      const info = {
        content: [{ str: text, style: { color: color || "#FFFFFF", fontWeight: "bold" } }],
        border: { colour: color || "#FFFFFF", style: "glow", applyTo: "nametag" },
        healthbar: { display: "always" },
      };
      if (subtitle) info.subtitle = [{ str: subtitle, style: { color: "#E5E7EB" } }];
      api.setTargetedPlayerSettingForEveryone(mobId, "nameTagInfo", info, true);
    }
  });
};

SFB.tintEntity = function (mobId, hex) {
  if (!hex) return;
  SFB.safe("overlayColour", () => {
    if (SFB.hasApi("setTargetedPlayerSettingForEveryone")) {
      api.setTargetedPlayerSettingForEveryone(mobId, "overlayColour", hex, true);
    }
  });
};

SFB.scaleEntity = function (mobId, scale) {
  SFB.safe("setLifeformScale", () => {
    if (SFB.hasApi("setLifeformScale")) api.setLifeformScale(mobId, scale);
  });
};

/* Weighted wild pick: weight = 1/odds, so slot 1 (1 in 3) is ~17x commoner
 * than slot 8 at Farm. Mystery animals never spawn wild (egg conversion). */
SFB.pickWildSpecies = function (zoneId) {
  const pool = SFB.zonePool(zoneId);
  if (!pool.length) return null;
  let total = 0;
  for (const sp of pool) total += 1 / sp.odds;
  let r = SFB.rng() * total;
  for (const sp of pool) {
    r -= 1 / sp.odds;
    if (r <= 0) return sp;
  }
  return pool[0];
};

SFB.bandTarget = function (zone, laneZ) {
  return [
    zone.x0 + 1.5 + SFB.rng() * Math.max(1, zone.x1 - zone.x0 - 3),
    SFB.cfg.entY,
    laneZ + (SFB.rng() * 3 - 1.5),
  ];
};

SFB.spawnBeast = function (zoneId, opts) {
  opts = opts || {};
  if (!SFB.hasApi("attemptSpawnMob")) return null;
  const zone = SFB.zoneById(zoneId);
  const species = opts.species || SFB.pickWildSpecies(zone.id);
  if (!species) return null;
  const laneZ = SFB.cfg.lanes[Math.floor(SFB.rng() * SFB.cfg.lanes.length)];
  const start = SFB.bandTarget(zone, laneZ);
  const spawnOpts = {
    playSoundOnSpawn: false,
    physicsOpts: { width: 1, height: 1, collidesEntities: false },
  };
  const variation = SFB.variationFor(zone.id, species.mob);
  if (variation) spawnOpts.variation = variation;
  const mobId = SFB.safe("spawnBeast", () => api.attemptSpawnMob(species.mob, start[0], start[1], start[2], spawnOpts), null);
  if (mobId === null || mobId === undefined) return null;
  const beast = {
    mobId, zoneId: zone.id, speciesId: species.id, laneZ,
    target: SFB.bandTarget(zone, laneZ),
    captured: false, bornTick: SFB.tickCount,
  };
  SFB.beasts.set(mobId, beast);
  SFB.setBeastNameTag(mobId, species.name + " [" + SFB.fmtChance(species.odds) + "]", SFB.rarityColor(species.rarity),
    "$" + SFB.fmt$(species.baseIncome) + "/s");
  SFB.fx(start, "mobSpawnOrb");
  SFB.tintEntity(mobId, zone.tint);
  SFB.safe("beastWalk", () => api.setMobAiState(mobId, "walkingToPosition", { pos: beast.target.slice() }, { hold: true }));
  return beast;
};

SFB.despawnBeast = function (mobId) {
  if (!SFB.beasts.has(mobId)) return;
  SFB.beasts.delete(mobId);
  SFB.safe("deleteEntity", () => { if (SFB.hasApi("deleteEntity")) api.deleteEntity(mobId); });
};

/* Striped sampling: each beast checked every 4th tick (rotation by index). */
SFB.sampleBeasts = function () {
  let i = 0;
  for (const beast of Array.from(SFB.beasts.values())) {
    const slot = i++;
    if (beast.captured) continue;
    if ((SFB.tickCount + slot) % 4 !== 0) continue;
    if (SFB.tickCount - beast.bornTick > SFB.cfg.beastMaxAgeTicks) {
      SFB.despawnBeast(beast.mobId);
      continue;
    }
    const pos = SFB.safe("getPosition", () => api.getPosition(beast.mobId), null);
    if (!pos) continue;
    if (SFB.dist(pos, beast.target) < 2.5) {
      const zone = SFB.zoneById(beast.zoneId);
      if (SFB.rng() < 0.12) {
        beast.laneZ = SFB.cfg.lanes[Math.floor(SFB.rng() * SFB.cfg.lanes.length)];
      }
      beast.target = SFB.bandTarget(zone, beast.laneZ);
      SFB.safe("beastWalkNext", () => api.setMobAiState(beast.mobId, "walkingToPosition", { pos: beast.target.slice() }, { hold: true }));
    }
  }
};

SFB.maintainBeasts = function () {
  for (const zone of SFB.cfg.zones) {
    let count = 0;
    for (const b of SFB.beasts.values()) if (b.zoneId === zone.id) count++;
    while (count < SFB.cfg.beastsPerZone) {
      if (!SFB.spawnBeast(zone.id)) break;
      count++;
    }
  }
};

/* --- training dummies --- */
SFB.ensureDummy = function (slot) {
  if (SFB.dummyBySlot.has(slot)) return SFB.dummyBySlot.get(slot);
  if (!SFB.hasApi("attemptSpawnMob")) return null;
  const pen = SFB.cfg.pens[slot];
  const mobId = SFB.safe("spawnDummy", () => api.attemptSpawnMob("NPC", pen.dummy[0], pen.dummy[1], pen.dummy[2], {
    playSoundOnSpawn: false,
    physicsOpts: { width: 1, height: 1, collidesEntities: false },
  }), null);
  if (mobId === null || mobId === undefined) return null;
  SFB.dummies.set(mobId, slot);
  SFB.dummyBySlot.set(slot, mobId);
  SFB.safe("dummyAi", () => api.setMobAiState(mobId, "disabled", null, { hold: true }));
  SFB.setBeastNameTag(mobId, "Training Dummy", "#FFFFFF");
  return mobId;
};

SFB.refreshDummyName = function (slot, st) {
  const mobId = SFB.dummyBySlot.get(slot);
  if (!mobId) return;
  const d = SFB.cfg.dummies[st.dummyLvl] || SFB.cfg.dummies[0];
  SFB.setBeastNameTag(mobId, d.name + " (+" + SFB.fmt(d.gain) + " Range/shot)", "#FFFFFF");
  // The stand changes look every upgrade (SFA): tint by tier.
  SFB.tintEntity(mobId, (SFB.cfg.dummyTints || [])[st.dummyLvl] || null);
};

/* --- pen display clones: placed animals standing in your plot --- */
/* Clone wander: pen displays amble around their display spot (stock walk
 * animation plays) instead of standing frozen. Targets clamp to the plot. */
SFB.cloneHome = new Map(); // mobId -> { plot, hx, hz, tx, tz, next }
SFB.cloneWanderTarget = function (plotIdx, hx, hz) {
  const pen = SFB.cfg.pens[plotIdx];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  return [
    clamp(hx + (SFB.rng() * 2 - 1) * 1.8, -23, -8.5),
    SFB.cfg.entY,
    pen ? clamp(hz + (SFB.rng() * 2 - 1) * 1.8, pen.z - 6, pen.z + 6) : hz,
  ];
};
SFB.sampleClones = function () {
  for (const [mobId, info] of Array.from(SFB.cloneHome.entries())) {
    if (SFB.tickCount < info.next) continue;
    const pos = SFB.safe("getPosition", () => api.getPosition(mobId), null);
    if (!pos) { SFB.cloneHome.delete(mobId); continue; }
    const arrived = Math.abs(pos[0] - info.tx) < 1.2 && Math.abs(pos[2] - info.tz) < 1.2;
    const stuck = SFB.tickCount > info.next + 600;
    if (!arrived && !stuck) continue;
    const t = SFB.cloneWanderTarget(info.plot, info.hx, info.hz);
    info.tx = t[0]; info.tz = t[2];
    info.next = SFB.tickCount + 40 + Math.floor(SFB.rng() * 140);
    SFB.safe("cloneWalk", () => api.setMobAiState(mobId, "walkingToPosition", { pos: t }, { hold: true }));
  }
};

SFB.clearClones = function (pid) {
  const mine = SFB.clones.get(pid);
  if (!mine) return;
  for (const mobId of mine.values()) {
    SFB.cloneOwner.delete(mobId);
    if (SFB.cloneHome) SFB.cloneHome.delete(mobId);
    SFB.safe("deleteClone", () => { if (SFB.hasApi("deleteEntity")) api.deleteEntity(mobId); });
  }
  SFB.clones.delete(pid);
};

SFB.refreshPenClones = function (pid, force) {
  const st = SFB.players.get(pid);
  const plot = SFB.penByPlayer.get(pid);
  if (!st || plot === undefined || plot < 0) return;
  const bestAll = SFB.bestSingleIncome(st, false);
  const desired = st.instances
    .filter((inst) => inst.placed)
    .sort((a, b) => SFB.instanceIncomeDynamic(b, bestAll) - SFB.instanceIncomeDynamic(a, bestAll))
    .slice(0, SFB.cfg.penDisplayCap);
  const want = new Map(desired.map((inst, i) => [inst.uid, i]));
  let mine = SFB.clones.get(pid);
  if (!mine) { mine = new Map(); SFB.clones.set(pid, mine); }
  // Rebuild when the placed set changes (catch/equip/sell) or when forced
  // with dead clones (shot by other players' stray fire — clones are immune
  // via preventDamage, but environment deaths are reconciled here).
  let stale = mine.size !== want.size;
  if (!stale) {
    for (const uid of mine.keys()) if (!want.has(uid)) { stale = true; break; }
  }
  if (!stale && force) {
    for (const mobId of mine.values()) {
      const pos = SFB.safe("getPosition", () => api.getPosition(mobId), null);
      if (!pos) { stale = true; break; }
    }
  }
  if (!stale) return;
  SFB.clearClones(pid);
  mine = new Map();
  SFB.clones.set(pid, mine);
  if (!SFB.hasApi("attemptSpawnMob")) return;
  for (const inst of desired) {
    const sp = SFB.speciesById[inst.speciesId];
    if (!sp) continue;
    const at = SFB.penDisplayPos(plot, want.get(inst.uid));
    const spawnOpts = {
      playSoundOnSpawn: false,
      physicsOpts: { width: 1, height: 1, collidesEntities: false },
    };
    const variation = sp.zone ? SFB.variationFor(sp.zone, sp.mob) : null;
    if (variation) spawnOpts.variation = variation;
    const mobId = SFB.safe("spawnClone", () => api.attemptSpawnMob(sp.mob, at[0], at[1], at[2], spawnOpts), null);
    if (mobId === null || mobId === undefined) continue;
    mine.set(inst.uid, mobId);
    SFB.cloneOwner.set(mobId, pid);
    const size = SFB.rngCore.sizeById(inst.sizeId);
    SFB.scaleEntity(mobId, size.scale);
    const mut = SFB.rngCore.mutationById(inst.mutationId);
    SFB.tintEntity(mobId, mut.tint || (sp.zone ? SFB.zoneById(sp.zone).tint : null));
    const label = (mut.id !== "NONE" ? mut.label + " " : "") + sp.name;
    SFB.setBeastNameTag(mobId, label, mut.tint || SFB.rarityColor(sp.rarity),
      "$" + SFB.fmt$(SFB.instanceIncomeDynamic(inst, bestAll)) + "/s");
    // Wander the plot (plays the stock walk cycle) + a greeting head-wave
    // on equip. animateEntity no-ops cleanly on mobs without that clip.
    const home = { plot, hx: at[0], hz: at[2], tx: at[0], tz: at[2], next: SFB.tickCount + 40 };
    if (SFB.cloneHome) SFB.cloneHome.set(mobId, home);
    const first = SFB.cloneWanderTarget(plot, at[0], at[2]);
    home.tx = first[0]; home.tz = first[2];
    SFB.safe("cloneWalk", () => api.setMobAiState(mobId, "walkingToPosition", { pos: first }, { hold: true }));
    SFB.safe("cloneWave", () => { if (SFB.hasApi("animateEntity")) api.animateEntity(mobId, "head_wave", 0, 1); });
  }
};

/* --- Blizzard weather + Frost Moths (SFA) ---
 * Every 30 min for 5 min, 3 random zones freeze; 2 Frost Moths flutter in
 * each frozen zone (respawn ~2s after a kill). Moth variants drop Frost
 * Shards: Normal 24-60, Gold 80-160, Ruby 180-350, Rainbow 400-700. */
SFB.moths = new Map(); // mobId -> { zoneId, variant }
SFB._blizzardUntilTick = 0;
SFB._blizzardZones = [];
SFB.MOTH_VARIANTS = SFB.cfg.mothVariants; // weights/mult/tint/label (config)
SFB.blizzardActive = function () { return SFB.tickCount < SFB._blizzardUntilTick; };
/* Base drop: weighted tier roll (24..700), then variant pay multiplier. */
SFB.mothDrop = function (variant) {
  const v = SFB.MOTH_VARIANTS[variant] || SFB.MOTH_VARIANTS.NORMAL;
  let total = 0;
  for (const [, w] of SFB.cfg.mothDrops) total += w;
  let r = SFB.rng() * total;
  let tier = SFB.cfg.mothDrops[0][0];
  for (const [shards, w] of SFB.cfg.mothDrops) {
    r -= w;
    if (r <= 0) { tier = shards; break; }
  }
  return Math.max(1, Math.round(tier * v.mult));
};
SFB.rollMothVariant = function () {
  let total = 0;
  for (const key of Object.keys(SFB.MOTH_VARIANTS)) total += SFB.MOTH_VARIANTS[key].weight;
  let r = SFB.rng() * total;
  for (const key of Object.keys(SFB.MOTH_VARIANTS)) {
    r -= SFB.MOTH_VARIANTS[key].weight;
    if (r <= 0) return key;
  }
  return "NORMAL";
};
SFB.spawnMoth = function (zoneId) {
  if (!SFB.hasApi("attemptSpawnMob")) return null;
  const zone = SFB.zoneById(zoneId);
  const variant = SFB.rollMothVariant();
  const at = SFB.bandTarget(zone, SFB.cfg.lanes[Math.floor(SFB.rng() * SFB.cfg.lanes.length)]);
  at[1] = SFB.cfg.entY + 2; // flutter above the lane
  let mobId = null;
  for (const type of ["Bat", "Bee", "Chicken"]) {
    mobId = SFB.safe("spawnMoth", () => api.attemptSpawnMob(type, at[0], at[1], at[2], {
      playSoundOnSpawn: false,
      physicsOpts: { width: 1, height: 1, collidesEntities: false },
    }), null);
    if (mobId !== null && mobId !== undefined) break;
  }
  if (mobId === null || mobId === undefined) return null;
  SFB.moths.set(mobId, { zoneId, variant });
  const v = SFB.MOTH_VARIANTS[variant];
  SFB.setBeastNameTag(mobId, v.label + "Frost Moth", v.tint, "drops Frost Shards");
  SFB.fx(at, "mobSpawnOrb");
  SFB.tintEntity(mobId, v.tint);
  SFB.safe("mothWalk", () => api.setMobAiState(mobId, "walkingToPosition", { pos: SFB.bandTarget(zone, SFB.cfg.lanes[Math.floor(SFB.rng() * SFB.cfg.lanes.length)]) }, { hold: true }));
  return mobId;
};
SFB.maintainMoths = function (force) {
  if (!SFB.blizzardActive()) return;
  if (!force && SFB.tickCount % 40 !== 0) return; // ~2s respawn cadence
  for (const zoneId of SFB._blizzardZones) {
    let count = 0;
    for (const m of SFB.moths.values()) if (m.zoneId === zoneId) count++;
    while (count < SFB.cfg.mothsPerFrozenZone) {
      if (!SFB.spawnMoth(zoneId)) break;
      count++;
    }
  }
};
SFB.startBlizzard = function () {
  const pool = SFB.cfg.zones.map((z) => z.id);
  const picked = [];
  while (picked.length < Math.min(SFB.cfg.blizzardFrozenZones, pool.length)) {
    const i = Math.floor(SFB.rng() * pool.length);
    picked.push(pool.splice(i, 1)[0]);
  }
  SFB._blizzardZones = picked;
  SFB._blizzardUntilTick = SFB.tickCount + SFB.cfg.blizzardDurationTicks;
  const names = picked.map((id) => SFB.zoneById(id).name).join(", ");
  SFB.broadcast("A BLIZZARD freezes " + names + "! Hunt Frost Moths for Frost Shards!", "#BFEFFF");
  SFB.maintainMoths(true);
  for (const id of picked) {
    const zone = SFB.zoneById(id);
    for (let k = 0; k < 2; k++) {
      SFB.fxBurst(SFB.bandTarget(zone, SFB.cfg.lanes[k % SFB.cfg.lanes.length]), "snowflake", "#BFEFFF", 36);
    }
  }
};

/* --- zone entrance signs: one stationary NPC per zone band (from Forest
 * on; Farm is the obvious start). Name + Range gate as subtitle. Spawned
 * once, north side of the lane (z=-16) clear of lanes and plots. --- */
SFB._zoneSignsSpawned = false;
SFB.ensureZoneSigns = function () {
  if (SFB._zoneSignsSpawned) return;
  SFB._zoneSignsSpawned = true;
  if (!SFB.hasApi("attemptSpawnMob")) return;
  for (const zone of SFB.cfg.zones) {
    if (zone.idx === 0) continue;
    const at = [zone.x0 + 2, SFB.cfg.entY, -16];
    const mobId = SFB.safe("zoneSign", () => api.attemptSpawnMob("NPC", at[0], at[1], at[2], {
      playSoundOnSpawn: false,
      physicsOpts: { width: 1, height: 2, collidesEntities: false },
    }), null);
    if (mobId === null || mobId === undefined) continue;
    SFB.safe("zoneSignAi", () => api.setMobAiState(mobId, "disabled", null, { hold: true }));
    SFB.setBeastNameTag(mobId, zone.name, zone.tint,
      zone.gate > 0 ? SFB.fmt(zone.gate) + " Range to reach" : "starting area");
  }
};
/* --- self-building world -------------------------------------------------
 * The map builds itself on first tick (MAP-BUILD.md is the reference spec,
 * not a manual task). Placement uses per-block api.setBlock with explicit
 * x/y/z params: setBlockRect position arrays landed transposed in a live
 * draft world (floors became vertical curtains despite the docs'
 * "[x, y, z]"), so arrays are out. Rects queue and drain with a per-tick
 * block budget; each rect probes its fallback block-name list once
 * (MAP-BUILD verified names) and a failed chunk drops the rect, never the
 * build. Layout (floor layer y=80, entities at entY 81.5):
 *  - sealed foundation: bedrock cap y=1, underlayer y=79, zone-colored
 *    skirt walls — in superflat the terrain is far below, so the plateau
 *    reads as a solid mesa, not a floating slab
 *  - 18 zones: thematic floor, accent aprons beside the rails, stone lane
 *    strips, divider accent strip, 2-high rails with accent caps and
 *    walking gaps at the arches, background colonnades, entrance arches
 *    (double posts, beam, pumpkin hangings), zone-greeter plinths
 *  - 8 plots: grass pad, plank plate with stone border, fenced perimeter
 *    with an east gate gap, capped corner pillars, training ring + pad
 *  - spawn plaza: bordered stone floor, brick medallion, lamp pillars,
 *    notice pillars; grand staircase down the west face to ground level */
SFB._buildQueue = [];
SFB._worldBuildQueued = false;
SFB.ZONE_FLOOR_BLOCKS = {
  farm: ["Grass Block"], forest: ["Grass Block"], savanna: ["Sand"],
  jungle: ["Grass Block"], desert: ["Sand", "Sandstone"],
  snow: ["Snow", "Packed Snow", "Ice"], swamp: ["Grass Block"],
  ocean: ["Sand"], deepsea: ["Stone Bricks"], dino: ["Sandstone"],
  circus: ["Grass Block"], spooky: ["Stone Bricks"],
  volcano: ["Magma Block", "Magma", "Obsidian"], sakura: ["Grass Block"],
  robotcity: ["Stone Bricks"], kingdom: ["Sandstone"],
  myth: ["Obsidian"], alien: ["Obsidian"],
};
SFB.ZONE_ACCENT_BLOCKS = {
  farm: ["Pumpkin", "Grass Block"],
  forest: ["Cherry Wood Planks", "Jungle Wood Planks", "Grass Block"],
  savanna: ["Sandstone"], jungle: ["Jungle Wood Planks", "Sandstone Bricks"],
  desert: ["Sandstone Bricks", "Sandstone"], snow: ["Ice", "Packed Snow"],
  swamp: ["Stone Bricks"], ocean: ["Glass", "Sand"],
  deepsea: ["Ice Bricks", "Stone Bricks"], dino: ["Sandstone"],
  circus: ["Bricks", "Pumpkin"], spooky: ["Obsidian", "Stone Bricks"],
  volcano: ["Magma Block", "Obsidian"], sakura: ["Cherry Wood Planks", "Ice Bricks"],
  robotcity: ["Glass", "Stone Bricks"], kingdom: ["Sandstone Bricks", "Sandstone"],
  myth: ["Obsidian", "Ice Bricks"], alien: ["Obsidian", "Glass"],
};
SFB._rect = function (x1, y, z1, x2, y2, z2, names) {
  const r = {
    x1, y, z1, x2, y2, z2,
    names: Array.isArray(names) ? names : [names],
    cx: x1, cy: y, cz: z1, name: null, done: false,
  };
  r._advance = function () {
    if (++r.cz > r.z2) {
      r.cz = r.z1;
      if (++r.cy > r.y2) { r.cy = r.y; if (++r.cx > r.x2) r.done = true; }
    }
  };
  SFB._buildQueue.push(r);
  return r;
};
/* Place up to `budget` blocks of rect r; returns blocks placed this call. */
SFB._rectStep = function (r, budget) {
  let used = 0;
  if (r.done || budget <= 0) return 0;
  if (!r.name) {
    if (!SFB.hasApi("setBlock")) { r.done = true; return 0; }
    for (const nm of r.names) {
      const res = SFB.safe("buildProbe", () => { api.setBlock(r.cx, r.cy, r.cz, nm); return true; }, null);
      if (res === true) { r.name = nm; break; }
    }
    if (!r.name) { r.done = true; return 0; } // every name invalid: skip rect
    used++; r._advance();
    if (r.done || used >= budget) return used;
  }
  const res = SFB.safe("buildChunk", () => {
    let n = 0;
    while (n < budget - used && !r.done) { api.setBlock(r.cx, r.cy, r.cz, r.name); r._advance(); n++; }
    return n;
  }, 0);
  if (res === 0 && !r.done) {
    r.done = true;
    SFB.lastError = "buildChunk dropped rect (" + r.name + ") at " + r.cx + "," + r.cy + "," + r.cz;
  }
  return used + res;
};
SFB.stepWorldBuild = function () {
  let budget = 6000; // blocks per tick — smooth build, no hitch spikes
  while (budget > 0 && SFB._buildQueue.length) {
    const r = SFB._buildQueue[0];
    budget -= SFB._rectStep(r, budget);
    if (r.done) SFB._buildQueue.shift(); else break;
  }
};
SFB.ensureWorldBuilt = function () {
  if (SFB._worldBuildQueued) return;
  SFB._worldBuildQueued = true;
  const R = SFB._rect;
  const Y = 80; // floor block layer (entities stand at entY 81.5)
  const plank = ["Jungle Wood Planks", "Oak Planks", "Stone Bricks"];
  const stone = ["Stone Bricks"];
  const brick = ["Bricks", "Stone Bricks"];
  const pumpk = ["Pumpkin", "Stone Bricks"];
  // --- sealed foundation: solid mesa over superflat terrain ---
  R(-34, 1, -70, 268, 1, 70, ["Bedrock"]);
  R(-34, Y - 1, -70, 268, Y - 1, 70, ["Stone"]);
  R(-34, 2, -70, -34, Y - 2, 70, stone); // west wall (stairs attach here)
  R(268, 2, -70, 268, Y - 2, 70, stone); // east wall
  R(-34, 2, -70, 5, Y - 2, -70, stone);
  R(-34, 2, 70, 5, Y - 2, 70, stone);
  for (const z of SFB.cfg.zones) {
    const fl = SFB.ZONE_FLOOR_BLOCKS[z.id] || ["Grass Block"];
    R(z.x0, 2, -70, z.x1 - 1, Y - 2, -70, fl); // north skirt, zone-colored
    R(z.x0, 2, 70, z.x1 - 1, Y - 2, 70, fl); // south skirt, zone-colored
  }
  R(258, 2, -70, 268, Y - 2, -70, stone);
  R(258, 2, 70, 268, Y - 2, 70, stone);
  // --- grand staircase down the west face to superflat ground ---
  for (let s = 0; s <= 74; s++) R(-35 - s, 2, -3, -35 - s, 79 - s, 3, stone);
  R(-111, 2, -6, -111, 16, -6, plank);
  R(-111, 2, 6, -111, 16, 6, plank);
  R(-111, 17, -6, -111, 17, -6, pumpk);
  R(-111, 17, 6, -111, 17, 6, pumpk);
  // --- zones: floors, aprons, lanes, rails ---
  for (let i = 0; i < SFB.cfg.zones.length; i++) {
    const z = SFB.cfg.zones[i];
    const fl = SFB.ZONE_FLOOR_BLOCKS[z.id] || ["Grass Block"];
    const ac = SFB.ZONE_ACCENT_BLOCKS[z.id] || stone;
    R(z.x0, Y, -24, z.x1 - 1, Y, 24, fl);
    R(z.x0, Y, -24, z.x1 - 1, Y, -14, ac); // accent aprons beside the rails
    R(z.x0, Y, 14, z.x1 - 1, Y, 24, ac);
    for (const lz of SFB.cfg.lanes) R(z.x0, Y, lz - 1, z.x1 - 1, Y, lz + 1, stone);
    R(z.x0, Y, -24, z.x0, Y, 24, ac); // divider accent strip
    // 2-high rails with accent caps; walking gap at each arch (x0..x0+1)
    const xEnd = i + 1 < SFB.cfg.zones.length ? SFB.cfg.zones[i + 1].x0 - 2 : z.x1 - 1;
    for (const rz of [-13, 13]) {
      R(z.x0 + 2, Y + 1, rz, xEnd, Y + 1, rz, stone);
      R(z.x0 + 2, Y + 2, rz, xEnd, Y + 2, rz, ac);
    }
  }
  // Corridor plots->lane + far-east cap floor.
  R(-8, Y, -24, 5, Y, 24, stone);
  R(258, Y, -24, 268, Y, 24, ["Obsidian"]);
  // --- background colonnades behind both rails (depth + zone rhythm) ---
  let colStep = 0;
  for (let x = 9; x <= 255; x += 6, colStep++) {
    const zn = SFB.zoneAtPos([x, 0, 0]);
    const ac = zn ? (SFB.ZONE_ACCENT_BLOCKS[zn.id] || stone) : stone;
    const cap = zn ? (SFB.ZONE_FLOOR_BLOCKS[zn.id] || stone) : stone;
    const top = colStep % 3 === 2 ? Y + 7 : Y + 4; // every 3rd pillar taller
    for (const pz of [-19, 19]) {
      R(x, Y + 1, pz, x, top, pz, ac);
      R(x, top + 1, pz, x, top + 1, pz, cap);
    }
  }
  // --- entrance arches at dividers + zone-greeter plinths (NPCs at z=-16) ---
  for (let i = 1; i < SFB.cfg.zones.length; i++) {
    const z = SFB.cfg.zones[i];
    const ac = SFB.ZONE_ACCENT_BLOCKS[z.id] || plank;
    R(z.x0, Y + 1, -14, z.x0 + 1, Y + 7, -13, ac); // chunky double posts
    R(z.x0, Y + 1, 13, z.x0 + 1, Y + 7, 14, ac);
    R(z.x0, Y + 8, -14, z.x0 + 1, Y + 8, 14, ac); // beam
    R(z.x0, Y + 9, -14, z.x0 + 1, Y + 9, -14, pumpk); // beam end caps
    R(z.x0, Y + 9, 14, z.x0 + 1, Y + 9, 14, pumpk);
    for (const hz of [-9, 0, 9]) { // hanging lanterns under the beam
      R(z.x0, Y + 7, hz - (hz === 0 ? 1 : 0), z.x0 + 1, Y + 7, hz + (hz === 0 ? 1 : 0), ac);
      R(z.x0, Y + 6, hz, z.x0 + 1, Y + 6, hz, pumpk);
    }
    R(z.x0 + 1, Y + 1, -17, z.x0 + 3, Y + 1, -15, stone); // greeter plinth
  }
  // --- player plots ---
  for (const pen of SFB.cfg.pens) {
    const zc = pen.z;
    R(-24, Y, zc - 7, -8, Y, zc + 7, ["Grass Block"]);
    R(-24, Y + 1, zc - 7, -8, Y + 1, zc + 7, plank);
    // stone border on the plate edge
    R(-24, Y + 1, zc - 7, -8, Y + 1, zc - 7, stone);
    R(-24, Y + 1, zc + 7, -8, Y + 1, zc + 7, stone);
    R(-24, Y + 1, zc - 7, -24, Y + 1, zc + 7, stone);
    R(-8, Y + 1, zc - 7, -8, Y + 1, zc + 7, stone);
    // training circle: brick ring + stone inner pad around dummy block (-17, zc)
    R(-19, Y + 1, zc - 2, -15, Y + 1, zc - 2, brick);
    R(-19, Y + 1, zc + 2, -15, Y + 1, zc + 2, brick);
    R(-19, Y + 1, zc - 2, -19, Y + 1, zc + 2, brick);
    R(-15, Y + 1, zc - 2, -15, Y + 1, zc + 2, brick);
    R(-18, Y + 1, zc - 1, -16, Y + 1, zc + 1, stone);
    // fence ring at y=82 (on the plate), east gate gap at zc-1..zc+1
    R(-24, Y + 2, zc - 7, -8, Y + 2, zc - 7, stone);
    R(-24, Y + 2, zc + 7, -8, Y + 2, zc + 7, stone);
    R(-24, Y + 2, zc - 7, -24, Y + 2, zc + 7, stone);
    R(-8, Y + 2, zc - 7, -8, Y + 2, zc - 2, stone);
    R(-8, Y + 2, zc + 2, -8, Y + 2, zc + 7, stone);
    // corner pillars with brick caps
    for (const [cx, cz] of [[-24, zc - 7], [-24, zc + 7], [-8, zc - 7], [-8, zc + 7]]) {
      R(cx, Y + 2, cz, cx, Y + 5, cz, plank);
      R(cx, Y + 6, cz, cx, Y + 6, cz, brick);
    }
  }
  // --- spawn plaza: bordered floor, medallion, lamps, notice pillars ---
  R(-34, Y, -14, -24, Y, 14, stone);
  R(-34, Y, -14, -24, Y, -14, brick);
  R(-34, Y, 14, -24, Y, 14, brick);
  R(-34, Y, -14, -34, Y, 14, brick);
  R(-24, Y, -14, -24, Y, 14, brick);
  R(-31, Y, -2, -27, Y, 2, brick); // medallion
  for (const [lx, lz] of [[-33, -12], [-25, -12], [-33, 12], [-25, 12]]) {
    R(lx, Y + 1, lz, lx, Y + 4, lz, stone);
    R(lx, Y + 5, lz, lx, Y + 5, lz, pumpk);
  }
  R(-30, Y + 1, -5, -30, Y + 6, -5, plank);
  R(-30, Y + 1, 5, -30, Y + 6, 5, plank);
  R(-30, Y + 7, -5, -30, Y + 7, -5, brick);
  R(-30, Y + 7, 5, -30, Y + 7, 5, brick);
};

SFB.endBlizzard = function () {
  for (const mobId of Array.from(SFB.moths.keys())) {
    SFB.safe("despawnMoth", () => { if (SFB.hasApi("deleteEntity")) api.deleteEntity(mobId); });
  }
  SFB.moths.clear();
  SFB._blizzardZones = [];
  SFB.broadcast("The Blizzard passes over the lanes.", "#BFEFFF");
};

/* --- plaza NPCs (SFA safe-zone stations: Gun Shop, Bounty Hunter, Yeti) ---
 * Interactable NPCs in the alley between plots (x -20..-14, z=0; Spawn
 * Block sits at x=-34 per MAP-BUILD so these are 14+ blocks clear).
 * Interaction arrives via onPlayerAltAction -> SFB.plazaNpcAction. */
SFB.plazaNpcs = new Map(); // mobId -> "guns" | "bounty" | "frost"
SFB._plazaSpawned = false;
SFB.ensurePlazaNpcs = function () {
  if (SFB._plazaSpawned) return;
  SFB._plazaSpawned = true;
  if (!SFB.hasApi("attemptSpawnMob")) return;
  const spots = [
    ["guns", "Gun Shop", "#FACC15", "Open Gun Shop", -14],
    ["bounty", "Bounty Hunter", "#4ADE80", "Daily Bounties", -17],
    ["frost", "Frost Machine", "#BFEFFF", "Frost Machine", -20],
  ];
  for (const [kind, name, color, prompt, x] of spots) {
    const mobId = SFB.safe("plazaNpc", () => api.attemptSpawnMob("NPC", x, SFB.cfg.entY, 0, {
      playSoundOnSpawn: false,
      physicsOpts: { width: 1, height: 2, collidesEntities: false },
    }), null);
    if (mobId === null || mobId === undefined) continue;
    SFB.plazaNpcs.set(mobId, kind);
    SFB.safe("plazaAi", () => api.setMobAiState(mobId, "disabled", null, { hold: true }));
    SFB.setBeastNameTag(mobId, name, color, prompt);
    SFB.safe("plazaInteract", () => {
      if (SFB.hasApi("setTargetedPlayerSettingForEveryone")) {
        api.setTargetedPlayerSettingForEveryone(mobId, "interactable", true, true);
        api.setTargetedPlayerSettingForEveryone(mobId, "interactionPrompt", prompt, true);
      }
    });
  }
};

/* --- atmosphere: per-player fog (docs client options) ---
 * Inside a Blizzard-frozen zone: dense icy whiteout. Golden Sun: warm sky
 * tint. Transitions only (tracked per player). */
SFB._atmoState = new Map(); // pid -> { fog, sun }
SFB.zoneAtPos = function (pos) {
  if (!pos) return null;
  for (const z of SFB.cfg.zones) if (pos[0] >= z.x0 && pos[0] < z.x1) return z;
  return pos[0] >= SFB.cfg.zones[SFB.cfg.zones.length - 1].x1
    ? SFB.cfg.zones[SFB.cfg.zones.length - 1] : null;
};
SFB.updateAtmosphere = function (pid) {
  if (!SFB.hasApi("setClientOption")) return;
  const pos = SFB.safe("getPosition", () => api.getPosition(pid), null);
  const zone = SFB.zoneAtPos(pos);
  const wantFog = !!(SFB.blizzardActive() && zone && SFB._blizzardZones.indexOf(zone.id) >= 0);
  const wantSun = SFB.goldenSunActive();
  const cur = SFB._atmoState.get(pid) || { fog: false, sun: false };
  SFB.safe("atmo", () => {
    if (wantFog !== cur.fog) {
      if (wantFog) {
        api.setClientOption(pid, "fogBlockDistanceOverride", 14);
        api.setClientOption(pid, "fogColourOverride", "#DFF4FF");
        api.setClientOption(pid, "fogOnSkybox", true);
      } else {
        api.setClientOption(pid, "fogBlockDistanceOverride", null);
        api.setClientOption(pid, "fogOnSkybox", false);
        api.setClientOption(pid, "fogColourOverride", cur.sun ? "#FFD9A0" : null);
      }
      cur.fog = wantFog;
    }
    if (wantSun !== cur.sun) {
      if (!wantFog) api.setClientOption(pid, "fogColourOverride", wantSun ? "#FFD9A0" : null);
      cur.sun = wantSun;
    }
    SFB._atmoState.set(pid, cur);
  });
};

/* Debug/testing spawns used by chat commands and the mock test harness. */
SFB.debugSpawnBeast = function (zoneId) {
  return SFB.spawnBeast(zoneId || "farm");
};
