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
  const variation = species.variation || SFB.variationFor(zone.id, species.mob);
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
  SFB.tintEntity(mobId, species.tint || zone.tint);
  if ((species.scale || 1) !== 1) SFB.scaleEntity(mobId, species.scale);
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
    const variation = sp.variation || (sp.zone ? SFB.variationFor(sp.zone, sp.mob) : null);
    if (variation) spawnOpts.variation = variation;
    const mobId = SFB.safe("spawnClone", () => api.attemptSpawnMob(sp.mob, at[0], at[1], at[2], spawnOpts), null);
    if (mobId === null || mobId === undefined) continue;
    mine.set(inst.uid, mobId);
    SFB.cloneOwner.set(mobId, pid);
    const size = SFB.rngCore.sizeById(inst.sizeId);
    SFB.scaleEntity(mobId, size.scale * (sp.scale || 1));
    const mut = SFB.rngCore.mutationById(inst.mutationId);
    SFB.tintEntity(mobId, mut.tint || sp.tint || (sp.zone ? SFB.zoneById(sp.zone).tint : null));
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
  snow: ["Snow", "Ice"], swamp: ["Grass Block"],
  ocean: ["Sand"], deepsea: ["Stone Bricks"], dino: ["Sandstone"],
  circus: ["Grass Block"], spooky: ["Stone Bricks"],
  volcano: ["Magma", "Obsidian"], sakura: ["Grass Block"],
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
  volcano: ["Magma", "Obsidian"], sakura: ["Cherry Wood Planks", "Ice Bricks"],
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
  const plank = ["Jungle Wood Planks", "Maple Wood Planks", "Stone Bricks"];
  const stone = ["Stone Bricks"];
  const brick = ["Bricks", "Stone Bricks"];
  const pumpk = ["Pumpkin", "Stone Bricks"];
  const laneGreen = ["Green Concrete"]; // SFA shooting lane + hub floor: vivid green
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
    for (const lz of SFB.cfg.lanes) R(z.x0, Y, lz - 1, z.x1 - 1, Y, lz + 1, laneGreen); // green shooting lane (SFA map guide)
    R(z.x0, Y, -24, z.x0, Y, 24, ac); // divider accent strip
    // 2-high rails with accent caps; walking gap at each arch (x0..x0+1)
    const xEnd = i + 1 < SFB.cfg.zones.length ? SFB.cfg.zones[i + 1].x0 - 2 : z.x1 - 1;
    for (const rz of [-13, 13]) {
      R(z.x0 + 2, Y + 1, rz, xEnd, Y + 1, rz, stone);
      R(z.x0 + 2, Y + 2, rz, xEnd, Y + 2, rz, ac);
    }
  }
  // Corridor plots->lane + far-east cap floor.
  R(-8, Y, -24, 5, Y, 24, ["Grass Block"]); // grass walkway (was a bare stone slab)
  // Orange path (SFA): glowing orange strip from the hub to the shooting
  // ledge along the z=0 corridor, widening east of the pens. Glow Lamp
  // cells every 6 blocks sell the glow in the real game screenshots.
  R(-24, Y, 0, 5, Y, 0, ["Orange Concrete"]);
  R(-8, Y, -1, 5, Y, 1, ["Orange Concrete"]);
  for (let gx = -21; gx <= 5; gx += 6) R(gx, Y, 0, gx, Y, 0, ["Glow Lamp"]);
  R(258, Y, -24, 268, Y, 24, ["Obsidian"]);
  // --- background framed bays behind both rails (castle/bridge lesson:
  // paired pillars + lintel with open voids between bays, varied heights;
  // replaces the every-6-blocks picket colonnade) ---
  let bayStep = 0;
  for (let x = 12; x <= 248; x += 18, bayStep++) {
    const zn = SFB.zoneAtPos([x + 2, 0, 0]);
    const ac = zn ? (SFB.ZONE_ACCENT_BLOCKS[zn.id] || stone) : stone;
    const cap = zn ? (SFB.ZONE_FLOOR_BLOCKS[zn.id] || stone) : stone;
    const top = Y + [4, 6, 5, 7][bayStep % 4];
    const pzAbs = bayStep % 3 === 2 ? 21 : 19;
    for (const s of [-1, 1]) {
      const pz = s * pzAbs;
      for (const px of [x, x + 4]) {
        R(px, Y + 1, pz, px, top, pz, ac);
        R(px, top + 1, pz, px, top + 1, pz, cap);
      }
      R(x, top + 1, pz, x + 4, top + 1, pz, ["Stone Bricks Slab"]); // bay lintel slab joining the pair
      if (bayStep % 2 === 0) R(x + 2, top, pz, x + 2, top, pz, ["Glow Lamp", "Pumpkin"]); // lantern hung in the bay
    }
  }
  // --- entrance arches at dividers + zone-greeter plinths (NPCs at z=-16) ---
  for (let i = 1; i < SFB.cfg.zones.length; i++) {
    const z = SFB.cfg.zones[i];
    const ac = SFB.ZONE_ACCENT_BLOCKS[z.id] || plank;
    for (const pz of [-13, 13]) {
      R(z.x0, Y + 1, pz, z.x0, Y + 7, pz, ac); // pier post
      R(z.x0 - 1, Y + 3, pz, z.x0 + 1, Y + 3, pz, ac); // pier collar (above the rail gap)
      R(z.x0 - 1, Y + 7, pz, z.x0 + 1, Y + 7, pz, ac); // pier head under the side stub
    }
    for (const seg of [[-14, -12], [-9, -7], [-1, 1], [7, 9], [12, 14]]) // lane lintels only; open spans between lanes
      R(z.x0, Y + 8, seg[0], z.x0 + 1, Y + 8, seg[1], ac);
    R(z.x0, Y + 9, -14, z.x0 + 1, Y + 9, -14, pumpk); // pier capstones
    R(z.x0, Y + 9, 14, z.x0 + 1, Y + 9, 14, pumpk);
    for (const lz of [-8, 0, 8]) { // stepped arch haunches + parapet caps over each lane
      R(z.x0, Y + 9, lz - 1, z.x0 + 1, Y + 9, lz + 1, ["Stone Bricks Slab"]); // parapet slab caps
      for (const e of [-1, 1]) {
        R(z.x0, Y + 7, lz + e * 2, z.x0 + 1, Y + 7, lz + e * 2, ac);
        R(z.x0, Y + 6, lz + e * 3, z.x0 + 1, Y + 6, lz + e * 3, ac);
      }
    }
    for (const [dy, dz] of [[5, 4], [6, 3], [7, 2], [8, 1]]) { // pointed centre-arch profile
      R(z.x0, Y + dy, -dz, z.x0 + 1, Y + dy, -dz, ac);
      R(z.x0, Y + dy, dz, z.x0 + 1, Y + dy, dz, ac);
    }
    for (const hz of [-9, 0, 9]) { // hanging lanterns under the lintels
      R(z.x0, Y + 7, hz - (hz === 0 ? 1 : 0), z.x0 + 1, Y + 7, hz + (hz === 0 ? 1 : 0), ac);
      R(z.x0, Y + 6, hz, z.x0 + 1, Y + 6, hz, pumpk);
    }
    R(z.x0 + 1, Y + 1, -17, z.x0 + 3, Y + 1, -15, stone); // greeter plinth
  }
  // --- player plots ---
  for (const pen of SFB.cfg.pens) {
    const zc = pen.z;
    R(-24, Y, zc - 7, -8, Y, zc + 7, ["Grass Block"]);
    R(-24, Y + 1, zc - 7, -8, Y + 1, zc + 7, ["Grass Block"]); // pen floor: grass (SFA plots are on vivid grass)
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
  R(-34, Y, -14, -24, Y, 14, laneGreen); // hub floor: vivid green (SFA screenshots)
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
  SFB._buildFeatures(); // pads, zone landmarks, dressing (second pass)
};

/* --- build quality pass ---------------------------------------------------
 * Second construction pass over the same queue: themed backdrop pads,
 * per-zone landmark structures (windmill, pyramid, igloo, torii, monoliths,
 * fossil arch, magma pool, glass towers...), lane lantern posts + medallions
 * + arch banners, deterministic scatter detail, plot dressing (fences,
 * training shrine, pen pedestals, paths, planters, benches), plaza fountain,
 * and corner watchtowers. Every block name is from the official
 * BLOCK_NAMES.txt list (Bloxd has no Oak/Glowstone/Packed Snow/Magma Block).
 * Features sit on the pads at z=+-25..58 so lane, colonnades and greeters
 * stay clear. */
SFB._buildFeatures = function () {
  const R = SFB._rect;
  const Y = 80;
  const col = (x, z, y1, y2, n) => R(x, y1, z, x, y2, z, n);
  const slab = (x1, z1, x2, z2, y, n) => R(x1, y, z1, x2, y, z2, n);
  const box = (x1, y1, z1, x2, y2, z2, n) => R(x1, y1, z1, x2, y2, z2, n);
  const blob = (x, y, z, r, n) => { // trimmed-square layer (plus at r=1, dot at r=0)
    if (r <= 0) { R(x, y, z, x, y, z, n); return; }
    R(x - r, y, z, x + r, y, z, n);
    if (r > 1) {
      R(x - r + 1, y, z - r, x + r - 1, y, z - 1, n);
      R(x - r + 1, y, z + 1, x + r - 1, y, z + r, n);
    } else {
      R(x, y, z - 1, x, y, z - 1, n);
      R(x, y, z + 1, x, y, z + 1, n);
    }
  };
  const tree = (x, z, h, log, leaf) => {
    col(x, z, Y + 1, Y + h, log);
    blob(x, Y + h - 1, z, 2, leaf);
    blob(x, Y + h, z, 2, leaf);
    blob(x, Y + h + 1, z, 1, leaf);
    blob(x, Y + h + 2, z, 0, leaf);
  };
  const pine = (x, z, h, log, leaf) => {
    col(x, z, Y + 1, Y + h, log);
    blob(x, Y + h - 2, z, 2, leaf);
    blob(x, Y + h - 1, z, 1, leaf);
    blob(x, Y + h, z, 1, leaf);
    blob(x, Y + h + 1, z, 0, leaf);
  };
  // Irregular layered-slab canopy on a slender trunk (build 31 "twee" lesson):
  // offset leaf clusters with gaps and related greens, not a cloned blob.
  const tweeTree = (x, z) => {
    col(x, z, Y + 1, Y + 6, ["Jungle Log", "Maple Log"]);
    col(x + 1, z, Y + 5, Y + 5, ["Jungle Log"]);
    col(x, z - 1, Y + 6, Y + 6, ["Jungle Log"]);
    const leafA = ["Jungle Leaves", "Pine Leaves"];
    const leafB = ["Green Wool", "Jungle Leaves"];
    for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, -1], [-2, 1], [-1, -1], [1, 1]])
      slab(x + dx, z + dz, x + dx, z + dz, Y + 7, leafA);
    for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [2, 0], [-2, 0], [1, -1], [-1, 1]])
      col(x + dx, z + dz, Y + 8, Y + 8, leafB);
    for (const [dx, dz] of [[0, 0], [1, 0], [0, -1], [-1, 0]])
      col(x + dx, z + dz, Y + 9, Y + 9, leafA);
    col(x + 2, z - 1, Y + 8, Y + 8, ["Pumpkin"]); // fruit/glow accents in the canopy
    col(x - 2, z + 1, Y + 8, Y + 8, ["Glow Lamp"]);
  };
  const spikes = (x, z, h, n) => { // tapered stack: 3x3 base -> 1x1 tip
    slab(x - 1, z - 1, x + 1, z + 1, Y + 1, n);
    blob(x, Y + 2, z, 1, n);
    col(x, z, Y + 3, Y + h, n);
  };
  const ZONE_WOOL = {
    farm: ["Yellow Wool"], forest: ["Green Wool"], savanna: ["Orange Wool"],
    jungle: ["Lime Wool"], desert: ["Orange Wool"], snow: ["White Wool"],
    swamp: ["Lime Wool"], ocean: ["Blue Wool"], deepsea: ["Purple Wool"],
    dino: ["Brown Wool"], circus: ["Red Wool"], spooky: ["Purple Wool"],
    volcano: ["Red Wool"], sakura: ["Pink Wool"], robotcity: ["Light Blue Wool"],
    kingdom: ["Yellow Wool"], myth: ["Magenta Wool"], alien: ["Purple Wool"],
  };
  const ZONE_PAD = {
    farm: ["Grass Block"], forest: ["Grass Block"], savanna: ["Sand"],
    jungle: ["Grass Block"], desert: ["Sand"], snow: ["Snow"],
    swamp: ["Messy Dirt"], ocean: ["Sand"], deepsea: ["Stone Bricks"],
    dino: ["Sandstone"], circus: ["Grass Block"], spooky: ["Mossy Stone Bricks"],
    volcano: ["Obsidian"], sakura: ["Grass Block"], robotcity: ["Smooth Stone"],
    kingdom: ["Sandstone"], myth: ["Obsidian"], alien: ["Darkstone"],
  };
  // Themed backdrop pads behind the colonnades + accent edge trim.
  for (const z of SFB.cfg.zones) {
    const pad = ZONE_PAD[z.id] || ["Grass Block"];
    const ac = SFB.ZONE_ACCENT_BLOCKS[z.id] || ["Stone Bricks"];
    slab(z.x0, -58, z.x1 - 1, -25, Y, pad);
    slab(z.x0, 25, z.x1 - 1, 58, Y, pad);
    slab(z.x0, -58, z.x1 - 1, -58, Y, ac);
    slab(z.x0, 58, z.x1 - 1, 58, Y, ac);
  }
  // Irregular island edges on the backdrop pads: staggered cliff-top teeth
  // along the inner rims so the pad skyline breaks up (floating-island lesson).
  for (let i = 0; i < SFB.cfg.zones.length; i++) {
    const z = SFB.cfg.zones[i];
    for (const s of [-1, 1]) {
      for (let x = z.x0; x < z.x1 - 1; x++) {
        const h = ((x * 73856093) ^ (s * 19349663) ^ (i * 83492791)) >>> 0;
        if (h % 3 !== 0) continue;
        const tz = s * (56 + ((h >> 3) % 2));
        col(x, tz, Y + 1, Y + 1, h % 5 === 0 ? ["Stone"] : ["Dirt", "Grass Block"]);
      }
    }
    // Shallow pools on the wet zones' east pad ends, sand-rimmed.
    if (["ocean", "swamp", "jungle", "deepsea"].includes(z.id)) {
      const zs2 = i % 2 === 0 ? 40 : -40;
      const px0 = z.x1 - 6, px1 = z.x1 - 3, pz0 = zs2 - 2, pz1 = zs2 + 2;
      for (let x = px0 - 1; x <= px1 + 1; x++) for (let zz = pz0 - 1; zz <= pz1 + 1; zz++) {
        const border = x === px0 - 1 || x === px1 + 1 || zz === pz0 - 1 || zz === pz1 + 1;
        col(x, zz, Y, Y, border ? ["Sand"] : ["Placed Water"]);
      }
    }
  }
  // Lane dressing: lantern posts + medallions at zone centers, arch banners.
  for (let i = 0; i < SFB.cfg.zones.length; i++) {
    const z = SFB.cfg.zones[i];
    const xc = z.x0 + 7;
    const ac = SFB.ZONE_ACCENT_BLOCKS[z.id] || ["Stone Bricks"];
    for (const lz of SFB.cfg.lanes) slab(xc - 1, lz - 1, xc + 1, lz + 1, Y, ac);
    for (const pz of [-15, 15]) {
      col(xc, pz, Y + 1, Y + 3, ["Maple Log", "Jungle Log"]);
      col(xc, pz, Y + 4, Y + 4, ["Lantern", "Jack o'Lantern", "Pumpkin"]);
    }
    // Sniper cover berms: staggered low ridges flanking the lanes (the
    // walking lane stays clear; ridges break the flat-stripe read at eye level).
    for (const [bx, blz, side] of [[z.x0 + 3, -8, -1], [z.x0 + 10, 0, 1], [z.x0 + 3, 8, 1], [z.x0 + 10, -8, 1]]) {
      const bz = blz + side * 3;
      R(bx, Y + 1, bz, bx + 2, Y + 2, bz, ac);
      if ((i + (blz === 0 ? 1 : 0)) % 2 === 0) col(bx + 1, bz, Y + 3, Y + 3, ["Grass Block", "Dirt"]);
    }
    if (i > 0) box(z.x0, Y + 4, -1, z.x0 + 1, Y + 7, 1, ZONE_WOOL[z.id] || ac);
  }
  // Deterministic scatter detail on the pads (flowers / rocks / tufts).
  for (let x = 6; x <= 257; x++) {
    for (let zz = -58; zz <= 58; zz++) {
      if (zz >= -24 && zz <= 24) continue;
      const h = ((x * 73856093) ^ (zz * 19349663)) >>> 0;
      if (h % 31 !== 0) continue;
      const zn = SFB.zoneAtPos([x, 0, 0]);
      const ac = zn ? (SFB.ZONE_ACCENT_BLOCKS[zn.id] || ["Stone Bricks"]) : ["Stone Bricks"];
      const pick = h % 93;
      const names = pick < 31 ? ["Poppy", "Dandelion", "Grass"]
        : pick < 62 ? ac : ["Gravel", "Granite", "Stone"];
      col(x, zz, Y + 1, Y + 1, names);
    }
  }
  // Zone floor detail scatter (fixes the flat single-colour zone floors):
  // themed tufts/flowers/rocks on floors + aprons, kept clear of the three
  // walking lanes (|z-lane|<=2), rails/arch lines (|z| 13..17) and dividers.
  for (let x = 6; x <= 268; x++) {
    if ((x - 6) % 14 === 0) continue; // divider strips
    for (let zz = -24; zz <= 24; zz++) {
      const laneD = Math.min(Math.abs(zz + 8), Math.abs(zz), Math.abs(zz - 8));
      if (laneD <= 2) continue;
      const az = Math.abs(zz);
      if (az >= 13 && az <= 17) continue;
      const h = ((x * 73856093) ^ (zz * 19349663) ^ 0x5f3759df) >>> 0;
      const density = az >= 18 ? 11 : 14; // sparse enough to read as detail, not static
      if (h % density !== 0) continue;
      const zn = SFB.zoneAtPos([x, 0, 0]);
      const ac = zn ? (SFB.ZONE_ACCENT_BLOCKS[zn.id] || ["Stone Bricks"]) : ["Stone Bricks"];
      const pick = h % 100;
      const names = pick < 40 ? ["Poppy", "Dandelion", "Grass", "Pink Tulip"]
        : pick < 86 ? ac
        : pick < 94 ? ["Dirt", "Gravel"]
        : ["Stone", "Dirt"];
      col(x, zz, Y + 1, Y + 1, names);
    }
  }
  // Backdrop hills: irregular layered mounds (cross / ridge / stepped block)
  // on the pads so the skyline behind the lanes isn't a flat horizon or a
  // cloned 3x3 stamp (kept clear of landmark centres).
  for (let i = 0; i < SFB.cfg.zones.length; i++) {
    const z = SFB.cfg.zones[i];
    for (const side of [-1, 1]) {
      for (const hx of [z.x0 + 2, z.x0 + 11]) {
        const hz = side * 52;
        const v = (i * 3 + (side > 0 ? 1 : 0) + (hx === z.x0 + 11 ? 2 : 0)) % 3;
        const dirt = ["Dirt", "Rocky Dirt"];
        if (v === 0) { // cross mound
          for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [-1, 1], [1, -1]])
            col(hx + dx, hz + dz, Y + 1, Y + 2, dirt);
          for (const [dx, dz] of [[-1, 1], [1, 0], [0, -1], [1, -1]])
            col(hx + dx, hz + dz, Y + 3, Y + 3, ["Grass Block"]);
          col(hx, hz, Y + 3, Y + 3, ["Stone"]);
        } else if (v === 1) { // elongated ridge
          for (let dx = -2; dx <= 2; dx++) col(hx + dx, hz, Y + 1, dx === 0 || dx === 1 ? Y + 2 : Y + 1, dirt);
          col(hx, hz + 1, Y + 1, Y + 1, dirt); col(hx - 1, hz - 1, Y + 1, Y + 1, dirt); col(hx + 1, hz - 1, Y + 1, Y + 1, dirt);
          col(hx, hz, Y + 3, Y + 3, ["Grass Block"]); col(hx + 1, hz, Y + 3, Y + 3, ["Grass Block"]);
          col(hx - 1, hz, Y + 2, Y + 2, ["Stone"]);
        } else { // stepped block mound
          box(hx - 1, Y + 1, hz - 1, hx + 1, Y + 2, hz + 1, dirt);
          for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [-1, -1]]) col(hx + dx, hz + dz, Y + 3, Y + 3, dirt);
          col(hx, hz, Y + 4, Y + 4, ["Grass Block"]); col(hx + 1, hz, Y + 4, Y + 4, ["Grass Block"]);
          col(hx, hz + 1, Y + 4, Y + 4, ["Stone"]);
        }
        if (hx === z.x0 + 2 && (i + (side > 0 ? 1 : 0)) % 3 === 0) tweeTree(hx, hz);
      }
    }
  }
  // Per-zone landmark features (big at zone center, small opposite side).
  for (let i = 0; i < SFB.cfg.zones.length; i++) {
    const z = SFB.cfg.zones[i];
    const xc = z.x0 + 7;
    const xs = z.x0 + 3;
    const zb = i % 2 === 0 ? -40 : 40;
    const zs = -zb;
    const mp = ["Maple Wood Planks", "Jungle Wood Planks"];
    switch (z.id) {
      case "farm": { // windmill + silo + hay + pumpkin patch
        box(xc - 1, Y + 1, zb - 1, xc, Y + 10, zb, ["Stone Bricks"]);
        slab(xc - 1, zb - 1, xc, zb, Y + 11, ["Maple Slab"]); // windmill cap slabs
        col(xc - 1, zb, Y + 12, Y + 12, mp);
        box(xc + 1, Y + 3, zb - 1, xc + 1, Y + 13, zb - 1, mp); // blade upright
        box(xc + 1, Y + 8, zb - 4, xc + 1, Y + 8, zb + 2, mp); // blade cross
        col(xc + 1, zb - 1, Y + 8, Y + 8, ["Pumpkin"]); // hub
        box(xs - 1, Y + 1, zs - 1, xs + 1, Y + 8, zs + 1, ["Sandstone"]);
        slab(xs - 1, zs - 1, xs + 1, zs + 1, Y + 9, ["Sandstone Slab"]); // silo cap slab
        col(xs + 3, zs, Y + 1, Y + 3, ["Hay Bale"]);
        slab(z.x1 - 4, zs - 1, z.x1 - 1, zs + 1, Y + 1, ["Pumpkin"]);
        break;
      }
      case "forest": { // pine grove + mushroom log pile
        pine(xc - 4, zb, 8, ["Pine Log"], ["Pine Leaves"]);
        tree(xc + 3, zb + (zb < 0 ? -3 : 3), 6, ["Maple Log"], ["Maple Leaves"]);
        tree(xc + 1, zb + (zb < 0 ? 5 : -5), 5, ["Aspen Log"], ["Aspen Leaves"]);
        box(xs - 1, Y + 1, zs, xs + 2, Y + 1, zs, ["Maple Log"]);
        box(xs - 1, Y + 2, zs, xs + 1, Y + 2, zs, ["Maple Log"]);
        col(xs + 4, zs + 2, Y + 1, Y + 2, ["Mushroom Stem"]);
        slab(xs + 3, zs + 1, xs + 5, zs + 3, Y + 3, ["Red Mushroom Block"]);
        break;
      }
      case "savanna": { // acacia + pillar pair
        col(xc, zb, Y + 1, Y + 6, ["Aspen Log", "Jungle Log"]);
        slab(xc - 3, zb - 3, xc + 3, zb + 3, Y + 7, ["Jungle Leaves"]);
        slab(xc - 2, zb - 2, xc + 2, zb + 2, Y + 8, ["Jungle Leaves"]);
        col(xs, zs, Y + 1, Y + 5, ["Sandstone Bricks"]);
        col(xs + 3, zs, Y + 1, Y + 5, ["Sandstone Bricks"]);
        box(xs, Y + 6, zs, xs + 3, Y + 6, zs, ["Sandstone Bricks"]);
        break;
      }
      case "jungle": { // mossy ruins + giant tree
        slab(xc - 4, zb - 3, xc + 4, zb + 3, Y + 1, ["Mossy Stone Bricks", "Stone Bricks"]);
        col(xc - 3, zb - 2, Y + 2, Y + 6, ["Mossy Stone Bricks"]);
        col(xc, zb + 2, Y + 2, Y + 4, ["Mossy Stone Bricks"]);
        col(xc + 3, zb - 1, Y + 2, Y + 7, ["Mossy Stone Bricks"]);
        box(xc - 2, Y + 2, zb + 3, xc + 2, Y + 2, zb + 3, ["Mossy Stone Bricks"]);
        tree(xs, zs, 8, ["Jungle Log"], ["Jungle Leaves"]);
        break;
      }
      case "desert": { // stepped pyramid + obelisks + cactus
        for (let l = 0; l < 6; l++) {
          const r = 5 - l;
          slab(xc - r, zb - r, xc + r, zb + r, Y + 1 + l, l === 3 ? ["Sandstone Bricks"] : ["Sandstone"]);
        }
        col(xs, zs, Y + 1, Y + 7, ["Sandstone Bricks"]);
        col(xs, zs, Y + 8, Y + 8, ["Sandstone"]);
        col(xs + 2, zs, Y + 1, Y + 5, ["Sandstone Bricks"]);
        col(xs + 2, zs, Y + 6, Y + 6, ["Sandstone"]);
        col(xs + 5, zs + 2, Y + 1, Y + 4, ["Fat Cactus", "Cactus"]);
        col(xs + 6, zs + 2, Y + 3, Y + 3, ["Fat Cactus", "Cactus"]);
        break;
      }
      case "snow": { // igloo + ice spikes
        blob(xc, Y + 1, zb, 3, ["Ice"]);
        blob(xc, Y + 2, zb, 2, ["Snow"]);
        blob(xc, Y + 3, zb, 2, ["Ice"]);
        blob(xc, Y + 4, zb, 1, ["Snow"]);
        col(xc, zb, Y + 5, Y + 5, ["Ice"]);
        spikes(xs, zs, 6, ["Ice"]);
        spikes(xs + 3, zs + (zs < 0 ? 3 : -3), 4, ["Ice Bricks"]);
        break;
      }
      case "swamp": { // dead trees + mushroom mound
        col(xc, zb, Y + 1, Y + 6, ["Jungle Log"]);
        box(xc, Y + 5, zb, xc + 2, Y + 5, zb, ["Jungle Log"]);
        box(xc - 2, Y + 4, zb, xc, Y + 4, zb, ["Jungle Log"]);
        const tx2 = xc - 3, tz2 = zb + (zb < 0 ? 3 : -3);
        col(tx2, tz2, Y + 1, Y + 5, ["Jungle Log"]);
        box(tx2, Y + 5, tz2, tx2 + 2, Y + 5, tz2, ["Jungle Log"]);
        slab(xs - 1, zs - 1, xs + 2, zs + 1, Y + 1, ["Messy Dirt"]);
        col(xs, zs, Y + 2, Y + 3, ["Mushroom Stem"]);
        slab(xs - 1, zs - 1, xs + 1, zs + 1, Y + 4, ["Red Mushroom Block"]);
        break;
      }
      case "ocean": { // tidepool glass panels + coral stacks
        box(xc - 3, Y + 1, zb, xc - 1, Y + 4, zb, ["Glass"]);
        box(xc + 1, Y + 1, zb, xc + 3, Y + 4, zb, ["Glass"]);
        blob(xc, Y + 1, zb + (zb < 0 ? -4 : 4), 2, ["Sand"]);
        slab(xs - 1, zs - 1, xs + 1, zs + 1, Y + 1, ["Sand"]);
        col(xs - 1, zs - 1, Y + 2, Y + 4, ["Pink Wool"]);
        col(xs + 1, zs + 1, Y + 2, Y + 3, ["Blue Wool"]);
        col(xs, zs, Y + 2, Y + 2, ["Orange Wool"]);
        break;
      }
      case "deepsea": { // abyss spires
        col(xc, zb, Y + 1, Y + 12, ["Stone Bricks"]);
        col(xc, zb, Y + 13, Y + 13, ["Ice Bricks"]);
        const ax = xc - 3, az = zb + (zb < 0 ? 3 : -3);
        col(ax, az, Y + 1, Y + 9, ["Stone Bricks"]);
        col(ax, az, Y + 10, Y + 10, ["Ice Bricks"]);
        const bx2 = xc + 3, bz2 = zb + (zb < 0 ? -3 : 3);
        col(bx2, bz2, Y + 1, Y + 10, ["Stone Bricks"]);
        col(bx2, bz2, Y + 11, Y + 11, ["Ice Bricks"]);
        spikes(xs, zs, 5, ["Ice Bricks"]);
        break;
      }
      case "dino": { // fossil arch + bone pile
        col(xc - 3, zb, Y + 1, Y + 7, ["Sandstone"]);
        col(xc + 3, zb, Y + 1, Y + 7, ["Sandstone"]);
        box(xc - 3, Y + 8, zb, xc + 3, Y + 8, zb, ["Sandstone"]);
        col(xc - 1, zb, Y + 7, Y + 7, ["Sandstone"]);
        col(xc + 1, zb, Y + 7, Y + 7, ["Sandstone"]);
        slab(xs - 1, zs - 1, xs + 2, zs + 1, Y + 1, ["Sandstone"]);
        col(xs, zs, Y + 2, Y + 2, ["Sandstone"]);
        col(xs + 1, zs, Y + 2, Y + 3, ["Sandstone"]);
        break;
      }
      case "circus": { // striped wool tent + confetti pillars
        slab(xc - 4, zb - 4, xc + 4, zb + 4, Y + 1, ["White Wool"]);
        slab(xc - 3, zb - 3, xc + 3, zb + 3, Y + 2, ["Red Wool"]);
        slab(xc - 2, zb - 2, xc + 2, zb + 2, Y + 3, ["White Wool"]);
        slab(xc - 1, zb - 1, xc + 1, zb + 1, Y + 4, ["Red Wool"]);
        col(xc, zb, Y + 5, Y + 5, ["Pumpkin"]);
        for (const px of [xs - 1, xs + 1, xs + 3]) {
          col(px, zs, Y + 1, Y + 4, ["Pumpkin"]);
          col(px, zs, Y + 5, Y + 7, ["Bricks"]);
        }
        break;
      }
      case "spooky": { // obsidian spikes + broken arch + cobwebs
        spikes(xc, zb, 7, ["Obsidian"]);
        spikes(xc - 3, zb + (zb < 0 ? -3 : 3), 5, ["Obsidian"]);
        spikes(xc + 3, zb + (zb < 0 ? 3 : -3), 6, ["Darkstone", "Obsidian"]);
        const az2 = zb + (zb < 0 ? 4 : -4);
        col(xc - 4, az2, Y + 1, Y + 7, ["Stone Bricks"]);
        col(xc + 4, az2, Y + 1, Y + 4, ["Stone Bricks"]);
        box(xc - 4, Y + 8, az2, xc, Y + 8, az2, ["Stone Bricks"]);
        col(xs, zs, Y + 2, Y + 3, ["Cobweb", "Stone"]);
        col(xs + 2, zs, Y + 1, Y + 3, ["Stone Bricks"]);
        break;
      }
      case "volcano": { // magma pool + obsidian teeth + spire
        box(xc - 4, Y + 1, zb - 3, xc + 4, Y + 1, zb - 3, ["Obsidian"]);
        box(xc - 4, Y + 1, zb + 3, xc + 4, Y + 1, zb + 3, ["Obsidian"]);
        box(xc - 4, Y + 1, zb - 3, xc - 4, Y + 1, zb + 3, ["Obsidian"]);
        box(xc + 4, Y + 1, zb - 3, xc + 4, Y + 1, zb + 3, ["Obsidian"]);
        slab(xc - 3, zb - 2, xc + 3, zb + 2, Y, ["Magma"]);
        spikes(xc - 6, zb + (zb < 0 ? -3 : 3), 6, ["Obsidian"]);
        spikes(xc + 6, zb + (zb < 0 ? 3 : -3), 5, ["Obsidian"]);
        box(xs - 1, Y + 1, zs - 1, xs + 1, Y + 1, zs + 1, ["Obsidian"]);
        col(xs, zs, Y + 2, Y + 7, ["Magma"]);
        col(xs, zs, Y + 8, Y + 8, ["Obsidian"]);
        break;
      }
      case "sakura": { // torii gate + cherry trees
        col(xc - 3, zb, Y + 1, Y + 6, ["Cherry Log"]);
        col(xc + 3, zb, Y + 1, Y + 6, ["Cherry Log"]);
        box(xc - 4, Y + 7, zb, xc + 4, Y + 7, zb, ["Cherry Wood Planks"]);
        box(xc - 5, Y + 9, zb, xc + 5, Y + 9, zb, ["Cherry Wood Planks"]);
        col(xc, zb, Y + 7, Y + 8, ["Cherry Wood Planks"]);
        tree(xs, zs, 6, ["Cherry Log"], ["Cherry Leaves"]);
        tree(xs + 4, zs + (zs < 0 ? 4 : -4), 5, ["Cherry Log"], ["Cherry Leaves"]);
        break;
      }
      case "robotcity": { // glass towers + antenna
        box(xc - 1, Y + 1, zb - 1, xc + 1, Y + 13, zb + 1, ["Glass"]);
        slab(xc - 1, zb - 1, xc + 1, zb + 1, Y + 14, ["Smooth Stone"]);
        col(xc, zb, Y + 15, Y + 15, ["Glow Lamp", "Lantern"]);
        box(xc - 5, Y + 1, zb - 1, xc - 3, Y + 9, zb + 1, ["Glass"]);
        slab(xc - 5, zb - 1, xc - 3, zb + 1, Y + 10, ["Smooth Stone"]);
        col(xs, zs, Y + 1, Y + 10, ["Smooth Stone"]);
        box(xs - 1, Y + 9, zs, xs + 1, Y + 9, zs, ["Smooth Stone"]);
        col(xs, zs, Y + 11, Y + 11, ["Glow Lamp", "Lantern"]);
        box(xc + 4, Y + 1, zb - 2, xc + 6, Y + 16, zb + 2, ["Black Concrete"]); // dark volume
        for (const wy of [4, 8, 12]) col(xc + 4, zb, Y + wy, Y + wy, ["Glow Lamp"]); // lit windows on its face
        col(xc + 5, zb - 3, Y + 1, Y + 17, ["Glass"]); // accent spire
        break;
      }
      case "kingdom": { // twin sandstone towers + banner span
        box(xc - 4, Y + 1, zb - 1, xc - 2, Y + 11, zb + 1, ["Sandstone"]);
        slab(xc - 5, zb - 2, xc - 1, zb + 2, Y + 12, ["Sandstone Slab"]); // tower cap slabs
        box(xc + 2, Y + 1, zb - 1, xc + 4, Y + 11, zb + 1, ["Sandstone"]);
        slab(xc + 1, zb - 2, xc + 5, zb + 2, Y + 12, ["Sandstone Slab"]);
        box(xc - 1, Y + 9, zb, xc + 1, Y + 9, zb, ["Yellow Wool"]);
        box(xc - 1, Y + 6, zb, xc + 1, Y + 8, zb, ["Yellow Wool"]);
        col(xs, zs, Y + 1, Y + 7, ["Sandstone Bricks"]);
        box(xs, Y + 5, zs, xs + 2, Y + 7, zs, ["Red Wool"]);
        col(xs + 4, zs, Y + 1, Y + 7, ["Sandstone Bricks"]);
        box(xs + 2, Y + 5, zs, xs + 4, Y + 7, zs, ["Red Wool"]);
        break;
      }
      case "myth": { // crystal cluster + monolith
        col(xc, zb, Y + 1, Y + 9, ["Ice Bricks"]);
        spikes(xc - 3, zb + (zb < 0 ? 3 : -3), 6, ["Ice Bricks"]);
        spikes(xc + 3, zb + (zb < 0 ? -3 : 3), 7, ["Glass"]);
        col(xc + 1, zb + (zb < 0 ? 4 : -4), Y + 1, Y + 4, ["Crystal Block", "Ice Bricks"]);
        box(xs, Y + 1, zs, xs, Y + 8, zs + 2, ["Obsidian"]);
        break;
      }
      case "alien": { // obsidian monolith field + glass shards
        box(xc - 3, Y + 1, zb, xc - 3, Y + 9, zb + 2, ["Obsidian"]);
        box(xc + 1, Y + 1, zb, xc + 1, Y + 7, zb + 2, ["Obsidian"]);
        box(xc + 4, Y + 1, zb, xc + 4, Y + 8, zb + 2, ["Obsidian"]);
        spikes(xc - 1, zb + (zb < 0 ? 4 : -4), 5, ["Glass"]);
        spikes(xs, zs, 6, ["Darkstone"]);
        col(xs, zs, Y + 7, Y + 7, ["Crystal Block", "Glass"]);
        break;
      }
      case "subzero": { // aurora spires + frost hydra spikes
        col(xc, zb, Y + 1, Y + 11, ["Ice Bricks"]);
        col(xc, zb, Y + 12, Y + 12, ["Glass"]);
        spikes(xc - 3, zb + (zb < 0 ? 3 : -3), 8, ["Ice"]);
        spikes(xc + 3, zb + (zb < 0 ? -3 : 3), 7, ["Ice Bricks"]);
        col(xc + 1, zb + (zb < 0 ? 5 : -5), Y + 1, Y + 5, ["Crystal Block", "Glass"]);
        spikes(xs, zs, 6, ["Ice"]);
        break;
      }
    }
  }
  // Subzero terminus: split-backdrop portal frame at the lane end (portal-spawn
  // lesson), stepped ice dome cluster on the south pad (mansion lesson), and
  // two guardian statues flanking the approach (statue lesson, simplified masses).
  {
    R(270, Y + 1, -4, 270, Y + 9, -4, ["Obsidian"]);
    R(270, Y + 1, 4, 270, Y + 9, 4, ["Obsidian"]);
    R(270, Y + 9, -4, 270, Y + 9, 4, ["Darkstone"]);
    R(270, Y + 1, -3, 270, Y + 7, -3, ["Ice Bricks"]);
    R(270, Y + 1, 3, 270, Y + 7, 3, ["Ice Bricks"]);
    col(270, 0, Y + 8, Y + 8, ["Glow Lamp"]); col(270, -3, Y + 8, Y + 8, ["Glow Lamp"]); col(270, 3, Y + 8, Y + 8, ["Glow Lamp"]);
    blob(265, Y + 1, 40, 4, ["Ice Bricks"]);
    blob(265, Y + 2, 40, 3, ["Ice"]);
    blob(265, Y + 3, 40, 2, ["Ice Bricks"]);
    blob(265, Y + 4, 40, 1, ["Ice"]);
    col(265, 40, Y + 5, Y + 5, ["Glass"]);
    for (const tx of [260, 270]) {
      col(tx, 40, Y + 1, Y + 6, ["Ice Bricks"]);
      col(tx, 40, Y + 7, Y + 7, ["Glass"]);
    }
    for (const s of [-1, 1]) { // guardian statues: legs / torso / arms mass / head / ice crest
      const gz = s * 7;
      slab(265, gz - 1, 267, gz + 1, Y + 1, ["Stone Bricks"]);
      col(266, gz, Y + 2, Y + 4, ["Smooth Stone"]);
      col(267, gz, Y + 2, Y + 3, ["Smooth Stone"]);
      box(265, Y + 5, gz - 1, 267, Y + 8, gz + 1, ["Smooth Stone"]);
      col(265, gz, Y + 5, Y + 7, ["Smooth Stone"]); col(267, gz, Y + 5, Y + 7, ["Smooth Stone"]);
      col(266, gz, Y + 9, Y + 10, ["Smooth Stone"]);
      col(266, gz, Y + 11, Y + 11, ["Ice"]);
      col(265, gz, Y + 9, Y + 9, ["Glow Lamp"]); // held glow beside the head
    }
  }
  // Plot dressing: brick path, Maple fences, training shrine, pen pedestals,
  // flower planters, back bench.
  const pedestalCycle = ["Pine", "Jungle", "Cedar", "Aspen", "Plum", "Palm", "Pear", "Cherry"];
  const flowerCycle = ["Poppy", "Dandelion", "Pink Tulip", "Daisy", "Bluebell", "Orange Tulip", "White Tulip", "Allium"];
  // All 11 verified fence roots from BLOCK_NAMES.txt (one per wood type).
  const fenceCycle = ["Maple Fence", "Pine Fence", "Plum Fence", "Cedar Fence", "Aspen Fence", "Jungle Fence", "Palm Fence", "Pear Fence", "Cherry Fence", "Spectral Fence", "Mango Fence"];
  SFB.cfg.pens.forEach((pen, pi) => {
    const zc = pen.z;
    const fence = [fenceCycle[pi % fenceCycle.length]]; // uniform fence species per pen
    slab(-23, zc, -9, zc, Y + 1, ["Bricks", "Stone Bricks"]); // path: spawn -> dummy -> gate
    slab(-24, zc - 7, -8, zc - 7, Y + 2, fence);
    slab(-24, zc + 7, -8, zc + 7, Y + 2, fence);
    slab(-24, zc - 7, -24, zc + 7, Y + 2, fence);
    slab(-8, zc - 7, -8, zc - 2, Y + 2, fence);
    slab(-8, zc + 2, -8, zc + 7, Y + 2, fence);
    col(-8, zc, Y + 2, Y + 2, [fence[0].replace("Fence", "Fence Gate")]); // species-matched gate in the east gap (all 11 wood gates exist)
    for (const [px, pz] of [[-20, zc - 3], [-14, zc - 3], [-20, zc + 3], [-14, zc + 3]]) {
      col(px, pz, Y + 2, Y + 3, ["Maple Log", "Jungle Log"]); // training shrine posts
      col(px, pz, Y + 4, Y + 4, ["Lantern", "Jack o'Lantern", "Pumpkin"]);
    }
    const ped = [pedestalCycle[pi % 8] + " Item Pedestal", "Jungle Wood Planks"];
    for (let i2 = 0; i2 < 12; i2++) {
      const p = SFB.penDisplayPos(pi, i2);
      col(Math.floor(p[0]), Math.floor(p[2]), Y + 2, Y + 2, ped);
    }
    const fl = [flowerCycle[pi % 8], "Grass"];
    for (const pz2 of [zc - 6, zc + 6]) { // planters at back corners
      col(-23, pz2, Y + 2, Y + 2, ["Dirt"]);
      col(-23, pz2, Y + 3, Y + 3, fl);
    }
    // SFA training circle: white dashed ring on the grass around the dummy
    // (r~3 = autoTrainRadius; alternating cells for the dashed look).
    for (let dx = -3; dx <= 3; dx++) for (let dz = -3; dz <= 3; dz++) {
      const d2 = dx * dx + dz * dz;
      if (d2 >= 7 && d2 <= 11 && ((dx + dz) % 2 === 0)) col(-17 + dx, zc + dz, Y + 1, Y + 1, ["White Concrete"]);
    }
    slab(-22, zc - 5, -19, zc - 5, Y + 2, ["Maple Wood Planks", "Jungle Wood Planks"]); // bench back
  });
  // Four-arm hub plan: octagonal inlay rings flush in the plaza floor around
  // the fountain, with plank spokes north to the Gun Shop and south to the
  // leaderboards (centre-and-axes lesson from the library/spawn builds).
  for (let dx = -6; dx <= 6; dx++) for (let dz = -6; dz <= 6; dz++) {
    const d2 = dx * dx + dz * dz;
    if (d2 >= 32 && d2 <= 40) col(-27 + dx, dz, Y, Y, ["Stone Bricks"]);
    else if (d2 >= 20 && d2 <= 26) col(-27 + dx, dz, Y, Y, ["Bricks"]);
  }
  slab(-28, -8, -26, -4, Y, ["Maple Wood Planks", "Jungle Wood Planks"]); // north spoke to Gun Shop
  slab(-28, 4, -26, 12, Y, ["Maple Wood Planks", "Jungle Wood Planks"]); // south spoke to boards
  // Plaza fountain: wide brick basin, water ring, raised stone tier + cap
  // disc and centre lantern (tiered-layer lesson from the fountain build).
  slab(-30, -3, -24, 3, Y + 1, ["Bricks"]);
  slab(-29, -2, -25, 2, Y + 1, ["Placed Water", "Glass"]);
  slab(-28, -1, -26, 1, Y + 2, ["Stone Bricks"]);
  slab(-28, -1, -26, 1, Y + 3, ["Stone Bricks"]);
  col(-27, 0, Y + 1, Y + 3, ["Stone Bricks"]);
  col(-27, 0, Y + 4, Y + 4, ["Lantern", "Jack o'Lantern", "Pumpkin"]);
  // Slab rim on the basin edge + stair entries north/south (partial blocks).
  for (let fx = -30; fx <= -24; fx++) for (let fz = -3; fz <= 3; fz++) {
    if (Math.abs(fx + 27) === 3 || Math.abs(fz) === 3) col(fx, fz, Y + 2, Y + 2, ["Stone Bricks Slab"]);
  }
  col(-27, 4, Y, Y, ["Stone Bricks Stairs"]); col(-27, -4, Y, Y, ["Stone Bricks Stairs"]);
  // Carpet runners on the spokes (thin partial blocks over the plank paths).
  for (let rz = 5; rz <= 12; rz++) col(-27, rz, Y + 1, Y + 1, ["Red Carpet"]);
  for (let rz = -8; rz <= -5; rz++) col(-27, rz, Y + 1, Y + 1, ["Brown Carpet"]);
  for (const bz of [-7, 7]) {
    slab(-28, bz, -26, bz, Y + 2, ["Maple Wood Planks", "Jungle Wood Planks"]);
    col(-28, bz, Y + 1, Y + 1, ["Stone Bricks"]);
    col(-26, bz, Y + 1, Y + 1, ["Stone Bricks"]);
  }
  // Terraced dirt cliffs behind the hub (SFA hub screenshots: stepped voxel
  // dirt walls with grass caps enclose the plaza/plots area).
  for (const s of [-1, 1]) {
    const steps = [[15, 2], [17, 3], [19, 4], [21, 5]];
    for (const [zo, h] of steps) {
      for (let tx = -34; tx <= -24; tx++) {
        const jz = s * (zo + ((((tx * 73856093) ^ (s * 19349663) ^ (zo * 83492791)) >>> 0) % 3) - 1);
        col(tx, jz, Y + 1, Y + h - 1, ["Dirt", "Rocky Dirt"]);
        col(tx, jz, Y + h, Y + h, ["Grass Block"]);
        col(tx, jz, Y + h + 1, Y + h + 1, ["Grass Slab"]); // soft half-block terrace lip
      }
    }
  }
  // Framing twee-style trees at the corridor entrance + hub west corners:
  // slender trunks with irregular layered canopies (not cloned blobs).
  tweeTree(-4, -10); tweeTree(-4, 10);
  tweeTree(-35, -16); tweeTree(-35, 16);
  // Gun Shop stall (SFA hub screenshot): wooden stall on a platform at the
  // plaza north end — pegboard back wall, two gun shelves, striped
  // green/white awning, counter, yellow arrow marker. NPC stands inside.
  const stallWood = ["Jungle Wood Planks", "Maple Wood Planks", "Stone Bricks"];
  const stallBack = ["Maple Wood Planks", "Jungle Wood Planks", "Stone Bricks"];
  slab(-32, -13, -24, -9, Y + 1, stallWood); // platform
  box(-32, Y + 2, -13, -24, Y + 8, -13, stallBack); // pegboard back wall
  box(-32, Y + 2, -13, -32, Y + 9, -10, stallWood); // side posts
  box(-24, Y + 2, -13, -24, Y + 9, -10, stallWood);
  box(-31, Y + 2, -10, -25, Y + 3, -10, stallWood); // counter body
  slab(-32, -11, -24, -9, Y + 4, stallBack); // counter top
  slab(-31, -12, -25, -12, Y + 5, stallWood); // shelf 1 (guns on Y+6)
  slab(-31, -12, -25, -12, Y + 7, stallWood); // shelf 2 (guns on Y+8)
  for (let gx = -30; gx <= -26; gx++) {
    col(gx, -12, Y + 6, Y + 6, [gx % 2 ? "Black Concrete" : "Stone"]);
    col(gx, -12, Y + 8, Y + 8, [gx % 2 ? "Stone" : "Black Concrete"]);
  }
  box(-29, Y + 5, -13, -29, Y + 6, -13, ["Jungle Trapdoor"]); // trapdoor shutters in back wall
  box(-26, Y + 5, -13, -26, Y + 6, -13, ["Jungle Trapdoor"]);
  col(-32, -10, Y + 2, Y + 4, ["Jungle Leaves"]); col(-24, -10, Y + 2, Y + 4, ["Jungle Leaves"]); // ivy corners
  col(-31, -12, Y + 6, Y + 6, ["Blue Wool"]); col(-25, -12, Y + 6, Y + 6, ["Purple Wool"]);
  col(-31, -12, Y + 8, Y + 8, ["Purple Wool"]); col(-25, -12, Y + 8, Y + 8, ["Blue Wool"]);
  for (let ax = -33; ax <= -23; ax++) // striped awning (green/white, SFA icon)
    slab(ax, -14, ax, -8, Y + 10, [ax % 2 === 0 ? "Green Wool" : "White Wool"]);
  // Steep stepped roof over the stall back: plank slopes up to a ridge,
  // gable infill at the ends, stone chimney; the striped awning stays as
  // the front eave below it (interlocking-roof lesson from the tavern build).
  slab(-33, -13, -23, -13, Y + 11, ["Jungle Slab"]); // back roof pitch: half-height slabs
  slab(-33, -11, -23, -11, Y + 11, ["Maple Slab"]); // front pitch
  slab(-32, -12, -24, -12, Y + 12, ["Pine Slab"]); // ridge slabs
  col(-32, -12, Y + 11, Y + 11, stallBack); col(-24, -12, Y + 11, Y + 11, stallBack);
  col(-25, -12, Y + 12, Y + 13, ["Stone Bricks"]); col(-25, -12, Y + 14, Y + 14, ["Stone Bricks Slab"]);
  // front sign board + gold trim under the awning lip, striped valance row
  // with the yellow ▼ arrow marker drawn over its centre, corner lanterns,
  // and supply crates/barrel flanking the stall.
  box(-31, Y + 8, -9, -25, Y + 8, -9, ["Jungle Wood Planks", "Maple Wood Planks"]);
  slab(-31, -9, -25, -9, Y + 9, ["Yellow Concrete"]);
  for (let ax = -33; ax <= -23; ax++)
    col(ax, -8, Y + 9, Y + 9, [ax % 2 === 0 ? "Green Wool" : "White Wool"]);
  box(-29, Y + 9, -8, -27, Y + 9, -8, ["Yellow Concrete"]); // arrow marker (▼)
  col(-28, -8, Y + 8, Y + 8, ["Yellow Concrete"]);
  col(-33, -9, Y + 8, Y + 8, ["Glow Lamp"]); col(-23, -9, Y + 8, Y + 8, ["Glow Lamp"]);
  box(-33, Y + 1, -6, -33, Y + 2, -6, stallWood); box(-33, Y + 3, -6, -33, Y + 3, -6, ["Pumpkin"]);
  box(-23, Y + 1, -6, -23, Y + 1, -6, stallWood);
  col(-23, -6, Y + 2, Y + 2, ["Glow Lamp"]);
  // FREE chest beside the stall (SFA: big golden chest, dark mouth).
  box(-33, Y + 1, -8, -31, Y + 2, -7, ["Yellow Concrete"]);
  box(-32, Y + 2, -7, -32, Y + 2, -7, ["Black Wool"]); // mouth inset facing plaza
  box(-33, Y + 3, -8, -31, Y + 3, -7, ["Yellow Concrete"]); // lid
  col(-32, -7, Y + 3, Y + 3, ["Glow Lamp"]); // golden glow trim
  // Supply annex east of the stall (tavern language): stone base, timber
  // walls, two slab roof pitches, plank door, ladder up the east face.
  slab(-23, -11, -21, -7, Y + 1, ["Stone Bricks"]); // base
  box(-23, Y + 2, -11, -21, Y + 4, -11, stallBack); // back wall
  box(-23, Y + 2, -11, -23, Y + 4, -7, stallBack); // west wall
  box(-21, Y + 2, -11, -21, Y + 4, -7, stallBack); // east wall
  box(-23, Y + 2, -7, -23, Y + 4, -7, stallBack); // front wall west segment
  box(-21, Y + 2, -7, -21, Y + 4, -7, stallBack); // front wall east segment
  col(-22, -7, Y + 1, Y + 2, ["Maple Door"]); // plank door in the front gap
  slab(-23, -11, -21, -10, Y + 5, ["Pine Slab"]); // back roof pitch (slabs)
  slab(-23, -9, -21, -9, Y + 6, ["Pine Slab"]); // ridge row
  slab(-23, -8, -21, -7, Y + 5, ["Pine Slab"]); // front pitch
  col(-20, -9, Y + 1, Y + 4, ["Maple Ladder"]); // ladder on the east face (cell east of wall)
  col(-22, -9, Y + 2, Y + 2, ["Glow Lamp"]); // interior glow through the door gap
  // Leaderboards (SFA hub: 3 gold-framed boards — LUCKIEST CATCH purple,
  // TOP MONEY green, MOST ANIMALS blue — along the plaza south edge.
  // Viewer facing south sees purple/green/blue left-to-right, as in game.)
  const boards = [[-32, "Purple Wool"], [-28, "Green Wool"], [-24, "Blue Wool"]];
  for (const [bcx, header] of boards) {
    box(bcx - 1, Y + 2, 13, bcx + 1, Y + 7, 13, ["Yellow Concrete"]); // gold frame
    box(bcx - 1, Y + 3, 13, bcx + 1, Y + 6, 13, ["Black Wool"]); // board face
    box(bcx - 1, Y + 6, 13, bcx + 1, Y + 6, 13, [header]); // header stripe
    slab(bcx - 1, 13, bcx + 1, 13, Y + 5, ["Light Gray Wool"]); // list rows
    slab(bcx - 1, 13, bcx + 1, 13, Y + 3, ["Light Gray Wool"]);
  }
  // Corridor dressing: lantern posts flanking the orange path + a path sign.
  for (const lx of [-6, 2]) for (const lz of [-3, 3]) {
    col(lx, lz, Y + 1, Y + 3, stallWood);
    col(lx, lz, Y + 4, Y + 4, ["Glow Lamp"]);
  }
  col(-2, 2, Y + 1, Y + 3, stallWood);
  box(-2, Y + 3, 2, -2, Y + 4, 2, stallBack);
  // Bounty board (east plaza south): posts + plank board with green header.
  col(-27, 4, Y + 1, Y + 3, stallWood); col(-27, 7, Y + 1, Y + 3, stallWood);
  box(-27, Y + 3, 4, -27, Y + 4, 7, stallBack);
  box(-27, Y + 5, 4, -27, Y + 5, 7, ["Green Wool"]);
  // Frost Machine (east plaza north): ice-brick machine with glowing core.
  box(-29, Y + 1, -6, -27, Y + 2, -4, ["Ice Bricks"]);
  slab(-29, -6, -27, -4, Y + 3, ["Ice"]);
  col(-28, -5, Y + 3, Y + 3, ["Glow Lamp"]);
  col(-29, -6, Y + 3, Y + 3, ["Snow"]); col(-27, -4, Y + 3, Y + 3, ["Snow"]);
  // Corner watchtowers with beacons (skyline anchors).
  for (const [tx, tz] of [[-33, -69], [266, -69], [-33, 69], [266, 69]]) {
    box(tx - 1, Y, tz - 1, tx + 1, Y + 10, tz + 1, ["Smooth Stone", "Stone"]);
    slab(tx - 2, tz - 2, tx + 2, tz + 2, Y + 11, ["Stone Bricks Slab"]);
    for (const [mx, mz] of [[tx - 2, tz - 2], [tx + 2, tz - 2], [tx - 2, tz + 2], [tx + 2, tz + 2],
                            [tx, tz - 2], [tx, tz + 2], [tx - 2, tz], [tx + 2, tz]])
      col(mx, mz, Y + 12, Y + 12, ["Stone Bricks"]);
    col(tx, tz, Y + 12, Y + 12, ["Lantern", "Jack o'Lantern", "Pumpkin"]);
    col(tx, tz + (tz < 0 ? 2 : -2), Y + 1, Y + 10, ["Iron Ladder"]); // ladder up the inward face
  }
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
 * Interactable NPCs at their hub stations (Gun Shop stall north plaza,
 * Bounty board + Frost Machine on the plaza east edge; Spawn Block sits
 * at x=-34 per MAP-BUILD so these are 14+ blocks clear).
 * Interaction arrives via onPlayerAltAction -> SFB.plazaNpcAction. */
/* --- global leaderboard boards (Bloxd native Leaderboard mesh entities,
 * mounted on the gold plaza frames; values fed by SFB.syncLeaderboardValues
 * via the lobbyLeaderboardValues setting). Facing: setEntityRotation yaw PI
 * turns the board front toward the plaza (-z); flip to 0 if a live world
 * shows the reverse. Wool/header frames stay as the fallback visual. --- */
SFB._leaderboardsSpawned = false;
SFB.ensureLeaderboards = function () {
  if (SFB._leaderboardsSpawned) return;
  SFB._leaderboardsSpawned = true;
  if (!SFB.hasApi("attemptCreateMeshEntity")) return;
  for (const b of SFB.LB_BOARDS) {
    const id = SFB.safe("lbCreate", () => api.attemptCreateMeshEntity("Leaderboard", {
      leaderboard: b.key, title: b.title, scoreLabel: b.label, size: 1.15, hideDist: 60,
    }, b.title), null);
    if (id === null || id === undefined) continue;
    SFB.safe("lbPos", () => api.setPosition(id, [b.cx + 0.5, 85, 12.65]));
    SFB.safe("lbRot", () => {
      if (SFB.hasApi("setEntityRotation")) api.setEntityRotation(id, 0, Math.PI);
    });
  }
};

SFB.plazaNpcs = new Map(); // mobId -> "guns" | "bounty" | "frost"
SFB._plazaSpawned = false;
SFB.ensurePlazaNpcs = function () {
  if (SFB._plazaSpawned) return;
  SFB._plazaSpawned = true;
  if (!SFB.hasApi("attemptSpawnMob")) return;
  const spots = [
    ["guns", "Gun Shop", "#FACC15", "Open Gun Shop", -28, -11.5],
    ["bounty", "Bounty Hunter", "#4ADE80", "Daily Bounties", -25.5, 5.5],
    ["frost", "Frost Machine", "#BFEFFF", "Frost Machine", -26, -5],
  ];
  for (const [kind, name, color, prompt, x, z] of spots) {
    const mobId = SFB.safe("plazaNpc", () => api.attemptSpawnMob("NPC", x, SFB.cfg.entY, z, {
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
