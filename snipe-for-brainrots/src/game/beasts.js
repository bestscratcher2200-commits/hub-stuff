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

/* Spawn depth by rarity (video: Mythics spawn "further into the zone",
 * secrets taunt from past max range). Commons front, top rarities deep. */
SFB.spawnFrac = function (rarity) {
  const m = { Common: 0.3, Uncommon: 0.38, Rare: 0.46, Epic: 0.55, Legendary: 0.64, Mythic: 0.73, Secret: 0.8, Divine: 0.86, Cosmic: 0.92 };
  return m[rarity] !== undefined ? m[rarity] : 0.4;
};
SFB.biasedTarget = function (zone, laneZ, frac) {
  const f = Math.min(0.97, Math.max(0.03, (frac || 0.4) + (SFB.rng() * 2 - 1) * 0.08));
  return [zone.x0 + 1 + (zone.x1 - zone.x0 - 2) * f, SFB.cfg.entY, laneZ + (SFB.rng() * 3 - 1.5)];
};
SFB.spawnBeast = function (zoneId, opts) {
  opts = opts || {};
  if (!SFB.hasApi("attemptSpawnMob")) return null;
  const zone = SFB.zoneById(zoneId);
  const species = opts.species || SFB.pickWildSpecies(zone.id);
  if (!species) return null;
  const laneZ = SFB.cfg.lanes[Math.floor(SFB.rng() * SFB.cfg.lanes.length)];
  const spawnFrac = SFB.spawnFrac(species.rarity);
  const start = SFB.biasedTarget(zone, laneZ, spawnFrac);
  const spawnOpts = {
    playSoundOnSpawn: false,
    physicsOpts: { width: 1, height: 1, collidesEntities: false },
  };
  const variation = species.variation || SFB.variationFor(zone.id, species.mob);
  if (variation) spawnOpts.variation = variation;
  const mobId = SFB.safe("spawnBeast", () => api.attemptSpawnMob(species.mob, start[0], start[1], start[2], spawnOpts), null);
  if (mobId === null || mobId === undefined) return null;
  const beast = {
    mobId, zoneId: zone.id, speciesId: species.id, laneZ, spawnFrac: spawnFrac,
    target: SFB.biasedTarget(zone, laneZ, spawnFrac),
    captured: false, bornTick: SFB.tickCount,
  };
  SFB.beasts.set(mobId, beast);
  SFB.setBeastNameTag(mobId, species.name + " [" + SFB.fmtChance(species.odds) + "]", SFB.rarityColor(species.rarity),
    "$" + SFB.fmt$(species.baseIncome) + "/s");
  // Ore-alert pattern repurposed: announce top-rarity wild spawns worldwide.
  if (!opts.quietSpawn && ["Mythic", "Secret", "Divine", "Cosmic"].indexOf(species.rarity) >= 0) {
    SFB.broadcast("A " + species.rarity.toUpperCase() + " " + species.name + " appeared in " + (zone.name || zone.id) + "! (" + SFB.fmtChance(species.odds) + ")", SFB.rarityColor(species.rarity));
  }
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

/* --- beast idle behaviours (Bloxdhub Updated Cats! patterns): between
 * walks a beast may nap — AI disabled, whole-body roll, head locked to
 * body — then wakes, unrolls and walks on. HeadMesh breathing timelines
 * via animateEntity are a later live probe (node names vary per mob). --- */
SFB.nowMs = function () {
  const t = SFB.safe("nowMs", () => (SFB.hasApi("now") ? api.now() : Date.now()), null);
  return (t === null || t === undefined) ? Date.now() : t;
};
SFB._beastSleep = function (beast) {
  if (!beast || beast.sleeping) return false;
  const rot = SFB.safe("beastRot", () => (SFB.hasApi("getEntityRotation") ? api.getEntityRotation(beast.mobId) : null), null);
  beast.sleepYaw = rot && rot[1] !== undefined ? rot[1] : 0;
  beast.sleeping = true;
  beast.sleepUntil = SFB.nowMs() + 18000 + SFB.rng() * 22000;
  SFB.safe("beastSleepAi", () => api.setMobAiState(beast.mobId, "disabled", null, { hold: true }));
  SFB.safe("beastSleepLock", () => api.setTargetedPlayerSettingForEveryone(beast.mobId, "lockHeadToBody", true, true));
  SFB.safe("beastSleepRoll", () => { if (SFB.hasApi("setEntityRotation")) api.setEntityRotation(beast.mobId, 0, beast.sleepYaw, Math.PI / 2); });
  return true;
};
SFB._beastWake = function (beast) {
  if (!beast || !beast.sleeping) return;
  beast.sleeping = false;
  SFB.safe("beastWakeLock", () => api.setTargetedPlayerSettingForEveryone(beast.mobId, "lockHeadToBody", false, true));
  SFB.safe("beastWakeRot", () => { if (SFB.hasApi("setEntityRotation")) api.setEntityRotation(beast.mobId, 0, beast.sleepYaw || 0, 0); });
  SFB.safe("beastWakeAi", () => api.setMobAiState(beast.mobId, "idleBeforeWalking", null));
  const zone = SFB.zoneById(beast.zoneId);
  beast.target = SFB.biasedTarget(zone, beast.laneZ, beast.spawnFrac);
  SFB.safe("beastWakeWalk", () => api.setMobAiState(beast.mobId, "walkingToPosition", { pos: beast.target.slice() }, { hold: true }));
};

/* Striped sampling: each beast checked every 4th tick (rotation by index). */
SFB.sampleBeasts = function () {
  let i = 0;
  for (const beast of Array.from(SFB.beasts.values())) {
    const slot = i++;
    if (beast.captured) continue;
    if (beast.sleeping) {
      if (SFB.nowMs() >= (beast.sleepUntil || 0)) SFB._beastWake(beast);
      continue;
    }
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
      beast.target = SFB.biasedTarget(zone, beast.laneZ, beast.spawnFrac);
      SFB.safe("beastWalkNext", () => api.setMobAiState(beast.mobId, "walkingToPosition", { pos: beast.target.slice() }, { hold: true }));
      if (SFB.rng() < 0.06) SFB._beastSleep(beast); // occasional nap instead of the next walk
    }
  }
};

SFB.maintainBeasts = function () {
  const quiet = !SFB._maintainPrimed; // first fill stays silent; refills announce
  SFB._maintainPrimed = true;
  for (const zone of SFB.cfg.zones) {
    let count = 0;
    for (const b of SFB.beasts.values()) if (b.zoneId === zone.id) count++;
    while (count < SFB.cfg.beastsPerZone) {
      if (!SFB.spawnBeast(zone.id, quiet ? { quietSpawn: true } : undefined)) break;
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
/* Chute floors (user-supplied gameplay frames, 2026-12-22): 2-tone
 * checkerboards in zone colours wall-to-wall — farm green/green,
 * snow ice-blue, circus yellow, spooky purple — NOT one uniform green.
 * Lane wall faces are zone-tinted too (circus grey stone, spooky purple
 * in the 29:59 scope frame); the hanging grass fringe follows suit. */
SFB.ZONE_CHUTE_BLOCKS = {
  farm: ["Green Concrete", "Lime Concrete"], forest: ["Lime Concrete", "Green Concrete"],
  savanna: ["Yellow Concrete", "Orange Concrete"], jungle: ["Green Concrete", "Lime Concrete"],
  desert: ["Yellow Concrete", "Orange Concrete"], snow: ["Light Blue Concrete", "White Concrete"],
  swamp: ["Lime Concrete", "Brown Concrete"], ocean: ["Light Blue Concrete", "Blue Concrete"],
  deepsea: ["Blue Concrete", "Purple Concrete"], dino: ["Yellow Concrete", "Brown Concrete"],
  circus: ["Yellow Concrete", "Orange Concrete"], spooky: ["Purple Concrete", "Magenta Concrete"],
  volcano: ["Red Concrete", "Black Concrete"], sakura: ["Pink Concrete", "White Concrete"],
  robotcity: ["Light Gray Concrete", "Cyan Concrete"], kingdom: ["Yellow Concrete", "White Concrete"],
  myth: ["Purple Concrete", "Magenta Concrete"], alien: ["Purple Concrete", "Blue Concrete"],
  subzero: ["Cyan Concrete", "White Concrete"],
};
SFB.ZONE_WALL_BLOCKS = {
  farm: ["Dirt"], forest: ["Dirt"], savanna: ["Sandstone"], jungle: ["Mossy Stone Bricks"],
  desert: ["Sandstone"], snow: ["Packed Snow", "Snow"], swamp: ["Dirt"],
  ocean: ["Stone Bricks"], deepsea: ["Stone Bricks"], dino: ["Sandstone"],
  circus: ["Stone"], spooky: ["Purple Concrete", "Obsidian"], volcano: ["Obsidian"],
  sakura: ["Cherry Wood Planks"], robotcity: ["Stone Bricks"], kingdom: ["Sandstone Bricks"],
  myth: ["Obsidian"], alien: ["Obsidian"], subzero: ["Ice Bricks"],
};
SFB.ZONE_FRINGE_BLOCKS = {
  circus: ["Lime Concrete"], snow: ["Snow"], sakura: ["Pink Wool"],
  spooky: ["Purple Wool"], volcano: ["Black Concrete"],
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
// Generated by tools/embed-schems.py from the .bloxdschem files in
// wip/workshop/schematics/build-explorer/schems/ — do not edit by hand.
const _EXACT_PIECES = {
  '20': { pos: [27, 1, 29], b64: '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' +
      'BdqnAQAAAAAAAAAA' },
  '29': { pos: [25, 1, 11], b64: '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' +
      'AQACAgAIgIACAAAAAAAAAAA=' },
  '31': { pos: [10, 1, 15], b64: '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' },
  '09': { pos: [22, 9, 4], b64: 'BQAAAAhjYWdlAAAAgAFAQAQAAACQEq66AQABhT8Bhz8BhT8dAAP8GB0AA/wYHQAD/BgdAAP8GB0AA/wYHQAD/BgdAAP8GB0AA/wYHQADhz/bBQAChT8Bij8C' +
      'hz8ChT8aAAH8GAMAAfwYGwAB/BgDAAH8GBsAAfwYAwAB/BgbAAH8GAMAAfwYGwAB/BgDAAH8GBsAAfwYAwAB/BgbAAH8GAMAAfwYGwAB/BgDAAH8GBoAA4c/' +
      'AYU/AYc/Aoo/1AUAASYEAAGFPwGHPwGKPwGFPwKHPwGFPwUAASYTAAH8GAUAAfwYGQAB/BgDAAG6BwHmCwH8GBkAAfwYBQAB/BgZAAH8GAUAAfwYFAABJgQA' +
      'AfwYBQAB/BgFAAEmDwAEJQH8GAUAAfwYBSUUAAH8GAUAAfwYGQAB/BgFAAH8GBkAAYU/AYc/AwABhT8Bhz8bAAKKPwGHP7YFAAEmAwABij8Chz8BAAGFPwGH' +
      'PwKKPwGFPxMAASYDAAH8GAcAAfwYBAABJhIAAfwYBwAB/BgEAAEmEgAB/BgHAAH8GBcAAfwYBwAB/BgXAAH8GAcAAfwYEwABJgMAAfwYBwAB/BgEAAEmEgAB' +
      '/BgHAAH8GBcAAfwYBwAB/BgXAAKHPwUAAYc/AYU/GQABhT8Bhz8ChT8Bhz89AAGmBfsEAAOHPwGFPwKKPwGFPwKHPxcAAfwYBwAB/BgTAAEmAbgHAgAB/BgH' +
      'AAH8GAQAASYOAAEmAbgHAgAB/BgHAAH8GAMAAboHASYOAAEmAwAB/BgHAAH8GAQAASYOAAEmAwAB/BgHAAH8GAQAASYOAAEmAwAB/BgHAAH8GAQAASYOAAEm' +
      'AwAB/BgHAAH8GAQAASYSAAH8GAcAAfwYFwABhT8Bhz8FAAKFPxkABIc/AYU/HQAB4jcBqwUBqQUcAAGlBQETAZ0FARQdAAGhBQEAAZ8FAaMF1AQAASYDAAGF' +
      'PwKKPwGHPwGKPwOHPwGFPxMAASYDAAH8GAcAAfwYBAABJhIAAfwYBwAB/BgEAAEmEgAB/BgHAAH8GBcAAfwYBwAB/BgXAAH8GAcAAfwYEwABJgMAAfwYBwAB' +
      '/BgEAAEmEgAB/BgHAAH8GBcAAfwYBwAB/BgXAAGHPwGFPwUAAoc/GQABhz8Bij8Bhz8ChT89AAGkBfcEAAEmBAABhT8Chz8BhT8Bij8Bhz8BhT8FAAEmEwAB' +
      '/BgFAAH8GBkAAfwYAwABugcB5gsB/BgZAAH8GAUAAfwYGQAB/BgFAAH8GBQAASYEAAH8GAUAAfwYBQABJg8ABCUB/BgFAAH8GAUlFAAB/BgFAAH8GBkAAfwY' +
      'BQAB/BgZAAKFPwMAAoc/GwAChz8BhT+7BQAChT8Chz8Bij8ChT8aAAH8GAMAAfwYGwAB/BgDAAH8GBsAAfwYAwAB/BgbAAH8GAMAAfwYGwAB/BgDAAH8GBsA' +
      'AfwYAwAB/BgbAAH8GAMAAfwYGwAB/BgDAAH8GBoAAYc/AoU/BIo/2wUAAYU/AYc/AYU/HQAD/BgdAAP8GB0AA/wYHQAD/BgdAAP8GB0AA/wYHQAD/BgdAAP8' +
      'GB0AAYU/Aoc/rwMAAgAACICAAgAAAAAAAAAA' },
  '08': { pos: [26, 1, 4], b64: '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' +
      'gQEHAAMcBuUDASIMAAOBAQcAARwH5QMOAAOBAQMAAAAC0gbZ3wEAAegFHgAB6AUBgQEB6AXeBgAB6AUeAAPoBR0AAYEBAegFAYEBHAAB5wUDgQEB5QUbAAHn' +
      'BQOBAQHlBRsABYEBvQUAAegFHwAB6AUeAAPoBR0AAecFAegFAeUFHQAB5wUBgQEB5QUdAAOBAR0AA4EBHQADgQEdAAOBARwAAecFA4EBAeUFGwAB5wUDgQEB' +
      '5QU9AAHoBb8DAAHoBR4AA+gFHQAD6AUdAAHoBQGBAQHoBR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEd' +
      'AAOBAR0AA4EBPAAB5wUDgQEB5QUcAAOBAR0AA4EBHQADgQEdAAHoBQGBAQHoBR0AA+gFHgAB6AUfAAHoBR4AA+gFHQAD6AUeAAHoBR8AAegFHgAB6AUBgQEB' +
      '6AUdAAHoBQGBAQHoBR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHgABgQEfAAGBAR8AAYEBHgADgQEdAAOBAR0A' +
      'A4EBHQADgQEFAAAABNIG198BAAHoBR4AAegFAYEBAegF3gYAAegFHgAD6AUdAAGBAQHoBQGBARwAAecFA4EBAeUFGwAB5wUDgQEB5QUbAAWBAb0FAAHoBR8A' +
      'AegFHgAD6AUdAAHnBQHoBQHlBR0AAecFAYEBAeUFHQADgQEdAAOBAR0AA4EBHQADgQEcAAHnBQOBAQHlBRsAAecFA4EBAeUFPQAB6AW/AwAB6AUeAAPoBR0A' +
      'A+gFHQAB6AUBgQEB6AUdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBATwAAecFA4EBAeUF' +
      'HAADgQEdAAOBAR0AA4EBHQAB6AUBgQEB6AUdAAPoBR4AAegFHwAB6AUeAAPoBR0AA+gFHgAB6AUfAAHoBR4AAegFAYEBAegFHQAB6AUBgQEB6AUdAAOBAR0A' +
      'A4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR4AAYEBHwABgQEfAAGBAR4AA4EBHQADgQEdAAOBAR0AA4EBBwAAAgDGG5vQAQAB' +
      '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' +
      'AecFAYEBAYkGAegFAYsGAYEBAeUFGQACgQED6AUCgQEYAAHnBQGBAQGJBgHoBQGIBgHoBQGLBgGBAQHlBRcAAoEBAugFAYEBAugFAoEBAgABgQETAAKBAQGJ' +
      'BgLoBQGBAQLoBQGLBgKBAQEAAoEBAeQFDwAB5AUCgQEE6AUBgQEE6AUCgQEBhwYDgQEC5AUJAALkBQOBAQGHBgPoBQGLBgGBAQGJBgPoBQGHBgGBAQLoBQGH' +
      'BgSBAQLkBQMAAuQFBIEBAYcGBegFAYsGAYEBAYkGCugFAYcGCYEBAYcGCOgFA4EBDOgFAYcGBYEBAYcGCegFAYsGA4EBAYkGDOgFAYsGAYEBAYwGAYEBAYkG' +
      'CegFAYgGAoEBAeMFAoEBAYgGA+gFAogGBOgFAogGAoEBAQACgQECiAYE6AUCiAYDgQEBAAGMBgEAA4EBAogGCYEBAYkGAQABiwYLgQEB5QUBjAYB5QMBjAYB' +
      '5wUFgQEB4wUBgQEB4wUBgQEB4wUBgQEB4wUBgQEB4wUBiAYB4wUBgQEB4wUBgQEB4wUBgQEB4wUBgQEB4wUBgQEB4wUCgQEBAAGMBgEAAoEBAeMFAYEBAeMF' +
      'AYEBAeQFAYEBAeQFAYEBAeQFAYEBAeQFAYEBAeQFAYEBAeQFAYEBAeQFAYEBAeQFAYEBAeQFAYEBAeQFAYEBAeQFA4EBAeQFA4EBAeQFAYEBAeQFIIEBAgAD' +
      'gQEEAAOBAQQAA4EBBQADgQEHAAHmBQGBAQHmBQQAAeYFAYEBAeYFBAAB5gUBgQEB5gUFAAHmBQGBAQHmBQgAAeYFBgAB5gUGAAHmBQcAAeYF3QIAAecFA4EB' +
      'AeUFGwACgQEB5QMCgQEbAAWBARoAAecFAYEBAeUDAYEBAeUDAYEBAeUFGQAHgQEYAAHnBQGBAQHlAwGBAQHlAwGBAQHlAwGBAQHlBRcACYEBAgABgQETAAKB' +
      'AQHlAwWBAQHlAwKBAQEAAoEBAeQFDwAB5AUNgQEB5QMDgQEC5AUJAALkBQOBAQHlAwOBAQHlAwGBAQHlAwOBAQHlAwOBAQHlAwSBAQHkBQUAAeQFBIEBAeUD' +
      'BYEBAeUDAYEBAeUDCoEBAeUDCYEBAeUDF4EBAeUDBYEBAeUDCYEBAeUDA4EBAeUDDIEBAeUDAYEBAeUDAYEBAeUDCYEBAeUDAoEBAeUDAoEBAeUDA4EBAuUD' +
      'BIEBAuUDAoEBAeUDAoEBAuUDBIEBAuUDA4EBA+UDA4EBAuUDCYEBA+UDC4EBBeUDDoEBAeUDDYEBA+UDHoEBAeUDJoEBAwAB5gUGAAHmBQYAAeYFBwAB5gWd' +
      'AwAFgQEaAAHnBQWBAQHlBRkAB4EBGAAB5wUHgQEB5QUXAAmBAQIAAeUFEwAB5wUJgQEB5QUBAAGBARMAC4EBAQACgQEB5AUPAAHkBRGBAQHkBQsAAeQFFoEB' +
      'AeQFBQAB5AUbgQED5AX0AYEBAuMFA4EBBOMFA4EBBOMFA4EBBeMFA4EBBeMFtwMAAecFA4EBAeUFGwAFgQEaAAHnBQWBAQHlBRkAB4EBGAAB5wUHgQEB5QUX' +
      'AAmBAQIAAeUFEwAB5wUJgQEB5QUBAAGBAQHkBREAAeQFC4EBAeQFA4EBAeQFDQAB5AUTgQEB5AUJAAHkBReBAQLkBQMAAuQFHIEBAeQF1QGBAQPjBQGBAQbj' +
      'BQGBAQbjBQGBAQPjBQEAB+MFAQAC4wW3AwAB5wUDgQEB5QUbAAHnBQOBAQHlBRsABYEBGwAFgQEaAAHnBQWBAQHlBRkAB4EBGAAB5wUHgQEB5QUXAAmBAQIA' +
      'AYEBAeQFEQAB5AULgQEB5AUDgQEB5AUNAAHkBROBAQLkBQcAAuQFGYEBA+QF1AGBAQIAA+MFBAAD4wUEAAPjBQUAA+MFvQMAA4EBHAAB5wUDgQEB5QUbAAHn' +
      'BQOBAQHlBRsABYEBGwAFgQEaAAHnBQWBAQHlBRkAB4EBGAAB5wUHgQEB5QUCAAHkBRMAAeQFCYEBAeQFAQACgQEB5AUPAAHkBRGBAQLkBQkAAuQFF4EBAuQF' +
      'AQAC5AXTAYEBwAMAAAIEzhmX0AEAAegFHgAB6AUBhwYB6AUcAAHoBQGBAQHoBQGBAQHoBRoAAecFAYEBAYkGAegFAYsGAYEBAeUFGQACgQED6AUCgQEYAAHn' +
      'BQGBAQGJBgHoBQGIBgHoBQGLBgGBAQHlBRcAAoEBAugFAYEBAugFAoEBFgACgQEBiQYC6AUBgQEC6AUBiwYCgQEDAAHkBQ8AAeQFAoEBBOgFAYEBBOgFAoEB' +
      'AeQFAQACgQEC5AUJAALkBQOBAQGHBgPoBQGLBgGBAQGJBgPoBQGHBgOBAQGHBgSBAQLkBQMAAuQFBIEBAYcGBegFAYsGAYEBAYkGBegFAYcGAYEBA+gFAYcG' +
      'CYEBAYcGCOgFA4EBDOgFAYcGBYEBAYcGCegFAYsGA4EBAYkGDOgFAYsGAYEBAYwGAYEBAYkGCegFAYgGAoEBAeMFAoEBAYgGCegFAogGAoEBAQACgQECiAYE' +
      '6AUCiAYDgQEBAAGMBgEAA4EBAogGAugFB4EBAYkGAQABiwYLgQEB5QUBjAYB5QMBjAYB5wUHgQEB4wUBgQEB4wUBgQEB4wUBgQEB4wUBiAYB4wUBgQEB4wUB' +
      'gQEB4wUBgQEB4wUBgQEB4wUBgQEB4wUCgQEBAAGMBgEAAoEBAeMFAYEBAeMFAgABgQEB5AUBgQEB5AUBgQEB5AUBgQEB5AUBgQEB5AUBgQEB5AUBgQEB5AUB' +
      'gQEB5AUBgQEB5AUBgQEB5AUDgQEB5AUDgQEB5AUBgQEB5AUCAB2BAQMAA4EBBAADgQEEAAOBAQUAA4EBBwAB5gUBgQEB5gUEAAHmBQGBAQHmBQQAAeYFAYEB' +
      'AeYFBQAB5gUBgQEJAAHmBQYAAeYFBgAB5gUHAAHmBd0CAAHnBQOBAQHlBRsAAoEBAeUDAoEBGwAFgQEaAAHnBQGBAQHlAwGBAQHlAwGBAQHlBRkAB4EBGAAB' +
      '5wUBgQEB5QMBgQEB5QMBgQEB5QMBgQEB5QUXAAmBARYAAoEBAeUDBYEBAeUDAoEBAwAB5AUPAAHkBQ2BAQHkBQEAAoEBAuQFCQAC5AUDgQEB5QMDgQEB5QMB' +
      'gQEB5QMDgQEB5QMDgQEB5QMEgQEB5AUFAAHkBQSBAQHlAwWBAQHlAwGBAQHlAwWBAQHlAwSBAQHlAwmBAQHlAxeBAQHlAwWBAQHlAwmBAQHlAwOBAQHlAwyB' +
      'AQHlAwGBAQHlAwGBAQHlAwmBAQHlAwKBAQHlAwKBAQHlAwmBAQLlAwKBAQHlAwKBAQLlAwSBAQLlAwOBAQPlAwOBAQLlAwmBAQPlAwuBAQXlAwKBAQLjBQIA' +
      'CIEBAeUDDYEBA+UDBYEBAgAXgQEB5QMDgQEC5gUB4wUCABuBAQHmBQUAAeYFBgAB5gUGAAHmBQcAAeYFnQMABYEBGgAB5wUFgQEB5QUZAAeBARgAAecFB4EB' +
      'AeUFFwAJgQEWAAHnBQmBAQHlBRUAC4EBAwAB5AUPAAHkBQ2BAQHkBQEAAoEBAeQFCwAB5AUWgQEB5AUFAAHkBRuBAQPkBbMBgQEC4wUBABqBAQHmBQUAGoEB' +
      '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' +
      'AAGBAR8AAYEBHwABgQEeAAHnBQGBAQHlBR0AAYEBAeUDAYEBHQABgQEB5QMBgQEdAAGBAQHlAwGBAR0AAYEBAeUDAYEBHQABgQEB5QMBgQEdAAHnBQGBAQHl' +
      'BR4AAYEBHwABgQE8AAeBARkAB4EBGQAHgQEZAAeBARkAAecFBYEBAeUFGQAB5wUFgQEB5QUaAAWBARsABYEBGwAFgQEbAAHnBQOBAQHlBRsAAecFA4EBAeUF' +
      'GwAB5wUDgQEB5QUcAAOBAR0AA4EBHQADgQEdAAOBAR0AAecFAYEBAeUFHQAB5wUBgQEB5QUdAAHnBQGBAQHlBR0AAecFAYEBAeUFHQAB5wUBgQEB5QUeAAGB' +
      'AR8AAYEBHwABgQEeAAHnBQGBAQHlBR0AAYEBAeUDAYEBHQAB5wUBgQEB5QUeAAGBAR8AAYEBHwABgQEeAAHnBQGBAQHlBTsAAeYFBYEBAeYFGgAFgQEbAAWB' +
      'ARsABYEBGwAFgQEbAAWBARwAA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAHn' +
      'BQGBAQHlBR0AAecFAYEBAeUFHgABgQEfAAGBAR8AAYEBHgAB5wUBgQEB5QUeAAGBAR8AAYEBHwABgQEeAAHnBQGBAQHlBR0AAecFAYEBAeUFPAAB5wUDgQEB' +
      '5QUcAAOBAR0AA4EBHQADgQEdAAHmBQGBAQHmBR0AA+YFHgAB5gUfAAHmBR4AA+YFHQAD5gUeAAHmBR8AAeYFHgAB5gUBgQEB5gUdAAHmBQGBAQHmBR0AA4EB' +
      'HQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHgABgQEfAAGBAR8AAYEBHgADgQEdAAOBAR0AA4EBHQADgQE+AAHmBb8DAAHm' +
      'BR4AA+YFHQAD5gUdAAHmBQGBAQHmBR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBvgUA' +
      'AeYFHwAB5gUeAAPmBR0AAecFAeYFAeUFHQAB5wUBgQEB5QUdAAOBAR0AA4EBHQADgQEdAAOBARwAAecFA4EBAeUFGwAB5wUDgQEB5QXdBgAB5gUeAAPmBR0A' +
      'AYEBAeYFAYEBHAAB5wUDgQEB5QUbAAHnBQOBAQHlBRsABYEB3QcAAeYFHgAB5gUBgQEB5gWFsAEAAgAEjhg0AAHoBQWBAQHoBRoABYEBGwAFgQEbAAWBARsA' +
      'BYEBGwAFgQEcAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQADgQEdAAOBAR0AA4EBHQAB5wUBgQEB5QUd' +
      'AAHnBQGBAQHlBR4AAYEBHwABgQEfAAGBAR4AAecFAYEBAeUFHgABgQEfAAGBAR8AAYEBHgAB5wUBgQEB5QUdAAHnBQGBAQHlBTsAB4EBGQAHgQEZAAeBARkA' +
      'B4EBGQAB5wUFgQEB5QUZAAHnBQWBAQHlBRoABYEBGwAFgQEbAAWBARsAAecFA4EBAeUFGwAB5wUDgQEB5QUbAAHnBQOBAQHlBRwAA4EBHQADgQEdAAOBAR0A' +
      'A4EBHQAB5wUBgQEB5QUdAAHnBQGBAQHlBR0AAecFAYEBAeUFHQAB5wUBgQEB5QUdAAHnBQGBAQHlBR4AAYEBHwABgQEfAAGBAR4AAecFAYEBAeUFHQABgQEB' +
      '5QMBgQEdAAHnBQGBAQHlBR4AAYEBHwABgQEfAAGBAR4AAecFAYEBAeUFOgAB5wUHgQEB5QUYAAeBARkAB4EBGQAHgQEZAAeBARkAAecFBYEBAeUFGQAB5wUF' +
      'gQEB5QUaAAWBARsABYEBGwAFgQEbAAHnBQOBAQHlBRsAAecFA4EBAeUFGwAB5wUDgQEB5QUcAAOBAR0AA4EBHQAB5wUBgQEB5QUdAAHnBQGBAQHlBR0AAecF' +
      'AYEBAeUFHQAB5wUBgQEB5QUeAAGBAR8AAYEBHwABgQEeAAHnBQGBAQHlBR0AAYEBAeUDAYEBHQABgQEB5QMBgQEdAAGBAQHlAwGBAR0AAYEBAeUDAYEBHQAB' +
      'gQEB5QMBgQEdAAHnBQGBAQHlBR4AAYEBHwABgQE8AAeBARkAB4EBGQAHgQEZAAeBARkAAecFBYEBAeUFGQAB5wUFgQEB5QUaAAWBARsABYEBGwAFgQEbAAHn' +
      'BQOBAQHlBRsAAecFA4EBAeUFGwAB5wUDgQEB5QUcAAOBAR0AA4EBHQADgQEdAAOBAR0AAecFAYEBAeUFHQAB5wUBgQEB5QUdAAHnBQGBAQHlBR0AAecFAYEB' +
      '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' +
      'gQEB5QMFgQEB5QMJgQEB5QMDgQEB5QMMgQEB5QMBgQEB5QMBgQEB5QMJgQEB5QMCgQEB5QMCgQEB5QMDgQEC5QMEgQEC5QMCgQEB5QMCgQEC5QMEgQEC5QMD' +
      'gQED5QMDgQEC5QMJgQED5QMLgQEF5QMOgQEB5QMNgQED5QMegQEB5QMmgQEDAAHoBQYAAegFBgAB6AUHAAHoBZ8DAAHmBR4AAeYFAYcGAeYFHAAB5gUBgQEB' +
      '5gUBgQEB5gUaAAHnBQGBAQGJBgHmBQGLBgGBAQHlBRkAAoEBA+YFAoEBGAAB5wUBgQEBiQYB5gUBiAYB5gUBiwYBgQEB5QUXAAKBAQLmBQGBAQLmBQKBAQIA' +
      'AYEBEwACgQEBiQYC5gUBgQEC5gUBiwYCgQEBAAKBAQHkBQ8AAeQFAoEBBOYFAYEBBOYFAoEBAYcGA4EBAuQFCQAC5AUDgQEBhwYD5gUBiwYBgQEBiQYD5gUB' +
      'hwYBgQEC5gUBhwYEgQEC5AUDAALkBQSBAQGHBgXmBQGLBgGBAQGJBgrmBQGHBgmBAQGHBgjmBQOBAQzmBQGHBgWBAQGHBgnmBQGLBgOBAQGJBgzmBQGLBgGB' +
      'AQGKBgGBAQGJBgnmBQGIBgKBAQHjBQKBAQGIBgPmBQKIBgTmBQKIBgKBAQEAAoEBAogGBOYFAogGA4EBAQABigYBAAOBAQKIBgmBAQGJBgEAAYsGC4EBAeUF' +
      'AYoGAeUDAYoGAecFBYEBAeMFAYEBAeMFAYEBAeMFAYEBAeMFAYEBAeMFAYgGAeMFAYEBAeMFAYEBAeMFAYEBAeMFAYEBAeMFAYEBAeMFAoEBAQABigYBAAKB' +
      'AQHjBQGBAQHjBQGBAQHkBQGBAQHkBQGBAQHkBQGBAQHkBQGBAQHkBQGBAQHkBQGBAQHkBQGBAQHkBQGBAQHkBQGBAQHkBQGBAQHkBQOBAQHkBQOBAQHkBQGB' +
      'AQHkBSCBAQIAA4EBBAADgQEEAAOBAQUAA4EBBwAB6AUBgQEB6AUEAAHoBQGBAQHoBQQAAegFAYEBAegFBQAB6AUBgQEB6AUIAAHoBQYAAegFBgAB6AUHAAHo' +
      'Bb8FAAGKBhAAAYoGDgABigYeAAGKBgEAAYoGDgABigYBAAGKBgsAAYoGAwABigYMAAGKBgMAAYoGCQABigYFAAGKBhoAAYoGAwABigYOAAGKBgwAAYEBAYoG' +
      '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' +
      'AQHlBRcACYEBFgACgQEB5QMFgQEB5QMCgQEDAAHkBQ8AAeQFDYEBAeQFAQACgQEC5AUJAALkBQOBAQHlAwOBAQHlAwGBAQHlAwOBAQHlAwOBAQHlAwSBAQHk' +
      'BQUAAeQFBIEBAeUDBYEBAeUDAYEBAeUDBYEBAeUDBIEBAeUDCYEBAeUDF4EBAeUDBYEBAeUDCYEBAeUDA4EBAeUDDIEBAeUDAYEBAeUDAYEBAeUDCYEBAeUD' +
      'AoEBAeUDAoEBAeUDCYEBAuUDAoEBAeUDAoEBAuUDBIEBAuUDA4EBA+UDA4EBAuUDCYEBA+UDC4EBBeUDDoEBAeUDDYEBA+UDBIEBAeUFAeMFAQAXgQEB5QMF' +
      'gQEDAB2BAQQAAegFBgAB6AUGAAHoBQcAAegFnwMAAeYFHgAB5gUBhwYB5gUcAAHmBQGBAQHmBQGBAQHmBRoAAecFAYEBAYkGAeYFAYsGAYEBAeUFGQACgQED' +
      '5gUCgQEYAAHnBQGBAQGJBgHmBQGIBgHmBQGLBgGBAQHlBRcAAoEBAuYFAYEBAuYFAoEBFgACgQEBiQYC5gUBgQEC5gUBiwYCgQEDAAHkBQ8AAeQFAoEBBOYF' +
      'AYEBBOYFAoEBAeQFAQACgQEC5AUJAALkBQOBAQGHBgPmBQGLBgGBAQGJBgPmBQGHBgOBAQGHBgSBAQLkBQMAAuQFBIEBAYcGBeYFAYsGAYEBAYkGBeYFAYcG' +
      'AYEBA+YFAYcGCYEBAYcGCOYFA4EBDOYFAYcGBYEBAYcGCeYFAYsGA4EBAYkGDOYFAYsGAYEBAYoGAYEBAYkGCeYFAYgGAoEBAeMFAoEBAYgGCeYFAogGAoEB' +
      'AQACgQECiAYE5gUCiAYDgQEBAAGKBgEAA4EBAogGAuYFB4EBAYkGAQABiwYLgQEB5QUBigYB5QMBigYB5wUHgQEB4wUBgQEB4wUBgQEB4wUBgQEB4wUBiAYB' +
      '4wUBgQEB4wUBgQEB4wUBgQEB4wUBgQEB4wUBgQEB4wUCgQEBAAGKBgEAAoEBAeMFAYEBAeMFAYEBAeMFAYEBAeQFAYEBAeQFAYEBAeQFAYEBAeQFAYEBAeQF' +
      'AYEBAeQFAYEBAeQFAYEBAeQFAYEBAeQFAYEBAeQFA4EBAeQFA4EBAeQFAYEBAeQFAgAegQECAAOBAQQAA4EBBAADgQEFAAOBAQcAAegFAYEBAegFBAAB6AUB' +
      'gQEB6AUEAAHoBQGBAQHoBQUAAegFAYEBAegFCAAB6AUGAAHoBQYAAegFBwAB6AW/BQABigYQAAGKBg4AAYoGHgABigYBAAGKBg4AAYoGAQABigYLAAGKBgMA' +
      'AYoGDAABigYDAAGKBgkAAYoGBQABigYaAAGKBgMAAYoGDgABigYMAAGBAQGKBgEAAYoGAYEBBgAB5QUBAAHnBQGBAQLkBQGBAQHlBQEAAecFAYEBAuQFAYEB' +
      'AeUFAQAB5wUBgQED5AUCgQEB5AUCgQED5AUBgQEB5QUBAAGBAQHkBQGBAQHlBQEAAeUFAecFAYEBAeQFAYEBAeUFAecFAQAB5wUBgQEB5AUBgQEB5QUBAAHl' +
      'BQEAAecFA4EBAeUFAQAB5wUBAAHnBQGBAQEAA4EBAgAB5QUBAAOBAQEAAecFAgADgQECAAHlBQEAAecFA4EBAeUFAQAB5wUCAAGBAQHkBQOBAQTjBQOBAQTj' +
      'BQOBAQTjBQWBAQTjBQKBAQGVCAGBAQaVCAGBAQaVCAGBAQaVCAHoBQGBAQHoBQaVCAGBARcAAegF/wYAAeYFHwABgQEIAAHmBQGBAQHmBQQAAeYFAYEBAeYF' +
      'BAAB5gUBgQEB5gUFAAHmBQGBAQHmBQUAAeYFBIEBBAADgQEEAAOBAQQAAecFA4EBAeUFBAACgQEB5wUBgQEB5QUEAAHnBQGBAQHlBQQAAecFAYEBAeUFBQAB' +
      '5wUBgQEB5QUFAAHnBQGBAQEAAYEBBgABgQEGAAGBAQYAAecFAYEBAeUFBgABgQEXAAGBAR8AAeMFqJkBAAAAAAAAAAA=' },
};
const _EXACT_NAMES = {"13": ["Aspen Log"], "16": ["Aspen Wood Planks"], "19": ["Pine Wood Planks"], "20": ["Cedar Wood Planks"], "25": ["Barkless Pine Log"], "28": ["Stone"], "31": ["Smooth Stone"], "34": ["Andesite"], "37": ["Smooth Granite"], "38": ["Sandstone"], "48": ["Block of Gold"], "51": ["White Wool"], "64": ["Green Wool"], "73": ["Lime Baked Clay"], "77": ["Cyan Baked Clay"], "86": ["Black Concrete"], "98": ["Green Concrete"], "105": ["Watermelon"], "126": ["Water", "Placed Water", "Glass"], "129": ["Stone Bricks"], "134": ["Engraved Stone"], "137": ["Smooth Sandstone"], "151": ["Dandelion"], "161": ["Azure Bluet"], "241": ["Green Planks"], "480": ["Dark Green Bricks"], "484": ["Engraved Andesite"], "485": ["Andesite Bricks"], "603": ["Pine Trapdoor|meta|rot1|open", "Pine Trapdoor"], "607": ["Pine Trapdoor|meta|rot3|open", "Pine Trapdoor"], "609": ["Pine Trapdoor|meta|rot4|open", "Pine Trapdoor"], "667": ["Pine Slab"], "669": ["Pine Slab|meta|rot1|side", "Pine Slab"], "670": ["Pine Slab|meta|rot2|side", "Pine Slab"], "671": ["Pine Slab|meta|rot3|side", "Pine Slab"], "672": ["Pine Slab|meta|rot4|side", "Pine Slab"], "673": ["Plum Slab"], "675": ["Plum Slab|meta|rot1|side", "Plum Slab"], "676": ["Plum Slab|meta|rot2|side", "Plum Slab"], "677": ["Plum Slab|meta|rot3|side", "Plum Slab"], "678": ["Plum Slab|meta|rot4|side", "Plum Slab"], "681": ["Cedar Slab|meta|rot1|side", "Cedar Slab"], "683": ["Cedar Slab|meta|rot3|side", "Cedar Slab"], "685": ["Aspen Slab"], "686": ["Aspen Slab|meta|rot1|top", "Aspen Slab"], "687": ["Aspen Slab|meta|rot1|side", "Aspen Slab"], "689": ["Aspen Slab|meta|rot3|side", "Aspen Slab"], "709": ["Grass Slab"], "721": ["Stone Slab"], "722": ["Stone Slab|meta|rot1|top", "Stone Slab"], "723": ["Stone Slab|meta|rot1|side", "Stone Slab"], "724": ["Stone Slab|meta|rot2|side", "Stone Slab"], "725": ["Stone Slab|meta|rot3|side", "Stone Slab"], "726": ["Stone Slab|meta|rot4|side", "Stone Slab"], "727": ["Smooth Stone Slab"], "728": ["Smooth Stone Slab|meta|rot1|top", "Smooth Stone Slab"], "729": ["Smooth Stone Slab|meta|rot1|side", "Smooth Stone Slab"], "730": ["Smooth Stone Slab|meta|rot2|side", "Smooth Stone Slab"], "731": ["Smooth Stone Slab|meta|rot3|side", "Smooth Stone Slab"], "732": ["Smooth Stone Slab|meta|rot4|side", "Smooth Stone Slab"], "739": ["Stone Bricks Slab"], "740": ["Stone Bricks Slab|meta|rot1|top", "Stone Bricks Slab"], "741": ["Stone Bricks Slab|meta|rot1|side", "Stone Bricks Slab"], "742": ["Stone Bricks Slab|meta|rot2|side", "Stone Bricks Slab"], "743": ["Stone Bricks Slab|meta|rot3|side", "Stone Bricks Slab"], "744": ["Stone Bricks Slab|meta|rot4|side", "Stone Bricks Slab"], "775": ["Andesite Bricks Slab"], "776": ["Andesite Bricks Slab|meta|rot1|top", "Andesite Bricks Slab"], "777": ["Andesite Bricks Slab|meta|rot1|side", "Andesite Bricks Slab"], "778": ["Andesite Bricks Slab|meta|rot2|side", "Andesite Bricks Slab"], "779": ["Andesite Bricks Slab|meta|rot3|side", "Andesite Bricks Slab"], "780": ["Andesite Bricks Slab|meta|rot4|side", "Andesite Bricks Slab"], "813": ["Smooth Granite Slab|meta|rot1|side", "Smooth Granite Slab"], "814": ["Smooth Granite Slab|meta|rot2|side", "Smooth Granite Slab"], "815": ["Smooth Granite Slab|meta|rot3|side", "Smooth Granite Slab"], "816": ["Smooth Granite Slab|meta|rot4|side", "Smooth Granite Slab"], "828": ["Granite Bricks Slab|meta|rot4|side", "Granite Bricks Slab"], "830": ["Sandstone Slab|meta|rot1|top", "Sandstone Slab"], "831": ["Sandstone Slab|meta|rot1|side", "Sandstone Slab"], "833": ["Sandstone Slab|meta|rot3|side", "Sandstone Slab"], "835": ["Smooth Sandstone Slab"], "836": ["Smooth Sandstone Slab|meta|rot1|top", "Smooth Sandstone Slab"], "837": ["Smooth Sandstone Slab|meta|rot1|side", "Smooth Sandstone Slab"], "838": ["Smooth Sandstone Slab|meta|rot2|side", "Smooth Sandstone Slab"], "839": ["Smooth Sandstone Slab|meta|rot3|side", "Smooth Sandstone Slab"], "840": ["Smooth Sandstone Slab|meta|rot4|side", "Smooth Sandstone Slab"], "909": ["Pear Log"], "952": ["Board"], "953": ["Board|meta|rot2", "Board"], "954": ["Board|meta|rot3", "Board"], "955": ["Board|meta|rot4", "Board"], "1000": ["Patterned Lime Glass"], "1045": ["Light Gray Carpet"], "1046": ["Green Carpet"], "1048": ["Lime Carpet"], "1123": ["Rocket"], "1167": ["Lime Concrete Slab"], "1168": ["Lime Concrete Slab|meta|rot1|top", "Lime Concrete Slab"], "1185": ["Green Concrete Slab"], "1186": ["Green Concrete Slab|meta|rot1|top", "Green Concrete Slab"], "1187": ["Green Concrete Slab|meta|rot1|side", "Green Concrete Slab"], "1188": ["Green Concrete Slab|meta|rot2|side", "Green Concrete Slab"], "1189": ["Green Concrete Slab|meta|rot3|side", "Green Concrete Slab"], "1190": ["Green Concrete Slab|meta|rot4|side", "Green Concrete Slab"], "1510": ["Code Block"], "1839": ["Blue Chalk Slab"], "1844": ["Blue Chalk Slab|meta|rot4|side", "Blue Chalk Slab"], "2007": ["Mango Block"], "2016": ["Dangling Vine"], "2044": ["Yellow Portal"], "2061": ["Sugar Cane Plant_stage1"], "2062": ["Sugar Cane Plant|FreshlyGrown", "Jungle Leaves"], "2066": ["Lettuce Plant|FreshlyGrown", "Jungle Leaves"], "2072": ["Cauliflower Plant|FreshlyGrown", "Jungle Leaves"], "2078": ["Blueberry Bush_stage2"], "2081": ["Red Cabbage Plant|FreshlyGrown", "Jungle Leaves"], "2087": ["Autumn Fern"], "3019": ["Green Neon"], "3021": ["Cyan Neon"], "3023": ["Blue Neon"], "3036": ["Invisible Magenta Light"], "3196": ["Wire|meta|conn|ny_py", "Wire"], "7138": ["Cedar Fence"], "8069": ["Darkstone"], "8071": ["Cracked Darkstone Bricks"], "8074": ["Smooth Darkstone"]};

/* --- exact owner set pieces: .bloxdschem decode + placement -------------
 * Base64 schems (generated by tools/embed-schems.py) are decoded with the
 * same chunk-RLE layout the Build Explorer viewer writes, then queued as
 * 1x1x1 rects through the normal fallback-probe path (full meta name
 * first, root name second). Local coords are selection-relative. */
function _b64dec(s) {
  const T = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const out = [];
  let acc = 0, nb = 0;
  for (let i = 0; i < s.length; i++) {
    const v = T.indexOf(s[i]);
    if (v < 0) continue;
    acc = (acc << 6) | v;
    nb += 6;
    if (nb >= 8) { nb -= 8; out.push((acc >> nb) & 255); acc &= (1 << nb) - 1; }
  }
  return out;
}
function _schemCells(b64) {
  const b = _b64dec(b64);
  let i = 4;
  const uleb = () => { let v = 0, sh = 0; for (;;) { const c = b[i++]; v |= (c & 127) << sh; if (!(c & 128)) return v; sh += 7; } };
  const zig = () => { const u = uleb(); return (u >>> 1) ^ -(u & 1); };
  const nameLen = zig(); i += nameLen; // schematic name bytes (split: i += zig() reads i before zig() advances it)
  zig(); zig(); zig(); // offset x/y/z
  zig(); zig(); zig(); // dims x/y/z
  const total = zig();
  const cells = [];
  for (let c = 0; c < total; c++) {
    const cx = zig(), cy = zig(), cz = zig(), len = zig();
    const end = i + len;
    let pos = 0;
    while (i < end) {
      const cnt = uleb(), val = uleb();
      for (let k = 0; k < cnt; k++) {
        if (val) {
          const p = Math.floor(pos / 1024), rem = pos - p * 1024;
          cells.push([cx * 32 + p, cy * 32 + Math.floor(rem / 32), cz * 32 + (rem % 32), val]);
        }
        pos++;
      }
    }
  }
  return cells;
}
const _exactCache = {};
SFB._placeExact = function (key, ax, ay, az, crop) {
  const P = _EXACT_PIECES[key];
  if (!P) return;
  let cells = _exactCache[key];
  if (!cells) { cells = _schemCells(P.b64); _exactCache[key] = cells; }
  for (const [x, y, z, id] of cells) {
    const lx = x - P.pos[0], ly = y - P.pos[1], lz = z - P.pos[2];
    if (crop) {
      if (crop.x && (lx < crop.x[0] || lx > crop.x[1])) continue;
      if (crop.y && (ly < crop.y[0] || ly > crop.y[1])) continue;
      if (crop.z && (lz < crop.z[0] || lz > crop.z[1])) continue;
    }
    SFB._rect(ax + lx, ay + ly, az + lz, ax + lx, ay + ly, az + lz,
      _EXACT_NAMES[id] || ["Stone Bricks"]);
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
    // SFA chute floor (frames): zone-coloured 2-tone checkerboard to the walls.
    const chutePair = SFB.ZONE_CHUTE_BLOCKS[z.id] || ["Green Concrete", "Lime Concrete"];
    for (let fx = z.x0; fx <= z.x1 - 1; fx++) for (let fz = -12; fz <= 12; fz++)
      R(fx, Y, fz, fx, Y, fz, [((fx + fz) % 2 === 0) ? chutePair[0] : chutePair[1], "Green Concrete"]);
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
  // --- SFA lane enclosure (frames): tall brown stud walls with grass caps
  // run the whole chute; white lines edge the lane; a white stripe at each
  // zone boundary marks distance; raised sniping ledge at the lane head. ---
  // Frame-verified walls: ~8 dirt blocks over the floor (was 5), zone-tinted
  // faces, grass cap, and a continuous jagged fringe hanging 1-3 teeth below
  // the cap on the inner face (the signature skyline in every lane still).
  // No white edge lines/stripes: the checkerboard runs wall-to-wall and zone
  // bands butt directly (29:59 scope frame: yellow circus -> purple spooky).
  for (const wz of [-13, 13]) {
    const inner = wz > 0 ? wz - 1 : wz + 1;
    R(2, Y + 1, wz, 5, Y + 8, wz, ["Dirt", "Rocky Dirt"]); // ledge head segment
    R(2, Y + 9, wz, 5, Y + 9, wz, ["Grass Block"]);
    for (const z of SFB.cfg.zones) {
      const wallBlk = SFB.ZONE_WALL_BLOCKS[z.id] || ["Dirt", "Rocky Dirt"];
      const fringeBlk = SFB.ZONE_FRINGE_BLOCKS[z.id] || ["Grass Block"];
      R(z.x0, Y + 1, wz, z.x1 - 1, Y + 8, wz, wallBlk);
      R(z.x0, Y + 9, wz, z.x1 - 1, Y + 9, wz, fringeBlk);
      for (let fx = z.x0; fx <= z.x1 - 1; fx++) {
        const hsh = ((fx * 73856093) ^ (wz * 19349663)) >>> 0;
        const depth = 1 + (hsh % 3); // 1-3 teeth every column: continuous fringe
        R(fx, Y + 9 - depth, inner, fx, Y + 8, inner, fringeBlk);
      }
    }
  }
  // Cave dens (frames): arched black openings with pale-blue stepped trim
  // set into the lane walls — two per zone side in the compressed geometry
  // (the stills show them repeated down both walls).
  for (const z of SFB.cfg.zones) {
    for (const cx of [z.x0 + 3, z.x0 + 10]) {
      for (const wz of [-13, 13]) {
        R(cx - 2, Y + 1, wz, cx + 2, Y + 5, wz, ["Ice Bricks"]); // trim panel + lintel
        R(cx - 1, Y + 1, wz, cx + 1, Y + 4, wz, ["Black Concrete"]); // dark opening
        R(cx - 1, Y + 4, wz, cx - 1, Y + 4, wz, ["Ice Bricks"]); // arch shoulders
        R(cx + 1, Y + 4, wz, cx + 1, Y + 4, wz, ["Ice Bricks"]);
      }
    }
  }
  R(-2, Y + 1, -12, 5, Y + 1, 12, ["Smooth Stone"]); // sniping ledge at the lane head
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
  // --- zone-greeter plinths (NPCs at z=-16) ---
  // Frame-verified OPEN corridor: the old entrance arches/lintels/banners
  // spanning the lanes (a generic castle lesson) appear in no gameplay
  // still — zones butt together with a hard floor-colour change, so the
  // cross-lane archwork is removed; only the greeter plinths stay.
  for (const z of SFB.cfg.zones) R(z.x0 + 1, Y + 1, -17, z.x0 + 3, Y + 1, -15, stone);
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
  // --- spawn plaza: plain grass like the SFA hub frames (no stone floor,
  // borders or medallion; orange path + shop pad do the marking) ---
  R(-34, Y, -14, -24, Y, 14, ["Grass Block"]);
  // (plaza lamp/notice pillars removed: SFA hub is open grass)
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
    for (const pz of [-15, 15]) {
      col(xc, pz, Y + 1, Y + 3, ["Maple Log", "Jungle Log"]);
      col(xc, pz, Y + 4, Y + 4, ["Lantern", "Jack o'Lantern", "Pumpkin"]);
    }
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
  // Lane-corridor trees (frames): blocky flat-tiered trees inside the lane
  // against both walls, plus matching canopies on the wall-top grass
  // (pink trees ride the cliff tops in the farm-lane still).
  const LANE_LEAF = {
    farm: ["Jungle Leaves"], forest: ["Pine Leaves"], jungle: ["Jungle Leaves"],
    snow: ["Pine Leaves"], sakura: ["Cherry Leaves"], spooky: ["Purple Wool"],
    circus: ["Jungle Leaves"], volcano: ["Jungle Leaves"],
  };
  for (const z of SFB.cfg.zones) {
    const leaf = LANE_LEAF[z.id] || ["Jungle Leaves"];
    const tlog = ["Jungle Log", "Maple Log"];
    tree(z.x0 + 3, -11, 4, tlog, leaf); tree(z.x0 + 3, 11, 4, tlog, leaf);
    tree(z.x0 + 10, -11, 4, tlog, leaf); tree(z.x0 + 10, 11, 4, tlog, leaf);
    for (const [tx, tz] of [[z.x0 + 6, -13], [z.x0 + 11, 13]]) {
      col(tx, tz, Y + 10, Y + 12, tlog); // trunk on the wall-top grass row (cap Y+9)
      if (z.id === "spooky") { // bare purple branches + glow berries (29:59 frame)
        col(tx - 1, tz, Y + 12, Y + 13, tlog); col(tx + 1, tz, Y + 12, Y + 13, tlog);
        col(tx, tz, Y + 14, Y + 14, ["Glow Lamp"]);
      } else {
        blob(tx, Y + 13, tz, 2, leaf); blob(tx, Y + 14, tz, 1, leaf);
        col(tx, tz, Y + 15, Y + 15, leaf);
      }
    }
  }
  // Christmas cone trees on the hub hill tops (frames 01/02: tiered
  // dark-green cones with light dots ride the grass fringe skyline).
  // Seasonal December dressing, same as the video's capture date.
  for (const [cx2, cz2] of [[-30, -31], [-30, 31]]) {
    col(cx2, cz2, Y + 13, Y + 14, ["Maple Log", "Jungle Log"]);
    box(cx2 - 2, Y + 15, cz2 - 2, cx2 + 2, Y + 16, cz2 + 2, ["Jungle Leaves"]);
    box(cx2 - 1, Y + 17, cz2 - 1, cx2 + 1, Y + 18, cz2 + 1, ["Jungle Leaves"]);
    col(cx2, cz2, Y + 19, Y + 20, ["Jungle Leaves"]);
    col(cx2, cz2, Y + 21, Y + 21, ["Glow Lamp"]);
    col(cx2 - 2, cz2 - 2, Y + 16, Y + 16, ["Glow Lamp"]); col(cx2 + 2, cz2 + 2, Y + 16, Y + 16, ["Glow Lamp"]);
    col(cx2 - 1, cz2 + 1, Y + 18, Y + 18, ["Glow Lamp"]); col(cx2 + 1, cz2 - 1, Y + 18, Y + 18, ["Glow Lamp"]);
  }
  // Gift props in the farm lane (frames 05/06: wrapped presents stacked
  // against the walls beside the tiered trees).
  for (const [gx, gz, base, top] of [[11, -10, "Red Wool", "Blue Wool"], [15, 10, "Blue Wool", "Red Wool"], [17, -11, "Yellow Wool", "Red Wool"]]) {
    box(gx, Y + 1, gz, gx + 1, Y + 2, gz + 1, [base]);
    col(gx, gz, Y + 3, Y + 3, [top]);
    col(gx + 1, gz + 1, Y + 1, Y + 3, ["Yellow Concrete"]); // ribbon corner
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
  // the exact statue build (29) centred on the approach.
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
    SFB._placeExact('29', 260, Y + 1, -7); // exact statue build, centred before the portal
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
    col(-7, zc - 2, Y + 2, Y + 3, ["Maple Log", "Jungle Log"]); col(-7, zc - 2, Y + 4, Y + 4, ["Blue Wool"]); // paw-print capacity sign by the gate (SFA plot sign)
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
  // SFA hub dressing (frames): free-standing wooden training dummies on
  // the open grass (pedestal bases, dark eyes) and the white dashed
  // interact square in front of the shop counter. No fountain/octagon:
  // the SFA hub floor is plain grass.
  const dummyFigure = (dx, dz) => {
    slab(dx - 1, dz - 1, dx + 1, dz + 1, Y + 1, ["Maple Wood Planks", "Jungle Wood Planks"]); // pedestal base
    col(dx, dz, Y + 2, Y + 3, ["Jungle Wood Planks", "Maple Wood Planks"]); // body
    box(dx - 1, Y + 4, dz, dx + 1, Y + 5, dz, ["Jungle Wood Planks", "Maple Wood Planks"]); // shoulders/arms row
    box(dx - 1, Y + 6, dz, dx + 1, Y + 6, dz, ["Jungle Wood Planks"]); // head row
    col(dx - 1, dz, Y + 6, Y + 6, ["Black Wool"]); col(dx + 1, dz, Y + 6, Y + 6, ["Black Wool"]); // dark eyes
    col(dx, dz, Y + 7, Y + 7, ["Pumpkin"]); // cap
  };
  dummyFigure(-26, -2); dummyFigure(-20, 2); dummyFigure(-29, 6);
  for (let wx = -29; wx <= -25; wx += 2) col(wx, -8, Y + 1, Y + 1, ["White Concrete"]); // back dashes (z=-9 row is the stall platform)
  col(-30, -7, Y + 1, Y + 1, ["White Concrete"]); col(-25, -7, Y + 1, Y + 1, ["White Concrete"]); // sides
  col(-30, -6, Y + 1, Y + 1, ["White Concrete"]); col(-25, -6, Y + 1, Y + 1, ["White Concrete"]); // front corners (machine fills mid-front)
  // Warp pads (teleporter technique, see BHUB-ANALYSIS.md): plaza <-> ledge.
  R(-1, Y + 1, 10, 1, Y + 1, 12, ["Yellow Concrete"]);
  col(-1, 10, Y + 2, Y + 3, ["Maple Log"]); col(-1, 10, Y + 4, Y + 4, ["Glow Lamp"]);
  col(1, 12, Y + 2, Y + 3, ["Maple Log"]); col(1, 12, Y + 4, Y + 4, ["Glow Lamp"]);
  R(2, Y + 2, -1, 4, Y + 2, 1, ["Yellow Concrete"]);
  col(2, -1, Y + 3, Y + 4, ["Maple Log"]); col(2, -1, Y + 5, Y + 5, ["Glow Lamp"]);
  col(4, 1, Y + 3, Y + 4, ["Maple Log"]); col(4, 1, Y + 5, Y + 5, ["Glow Lamp"]);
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
  // Big green block hills behind the hub (SFA frames: sheer bright-green
  // voxel cliffs tower over the shop/boards, brown dirt faces below).
  // Kept west of the pens (x -34..-25) so plot strips stay clear.
  for (const s of [-1, 1]) {
    const za = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    let r = za(17, 21); R(-34, Y + 1, r[0], -25, Y + 4, r[1], ["Dirt", "Rocky Dirt"]);
    r = za(22, 27); R(-34, Y + 5, r[0], -25, Y + 8, r[1], ["Grass Block"]);
    r = za(28, 34); R(-34, Y + 9, r[0], -25, Y + 12, r[1], ["Grass Block"]);
  }
  // Framing twee-style trees at the corridor entrance + hub west corners:
  // slender trunks with irregular layered canopies (not cloned blobs).
  // Hero trees: exact build 31 (owner's twee) at the corridor entrance
  // and hub west corners; tweeTree() still dresses the backdrop hills.
  SFB._placeExact('31', -10, Y + 1, -17); SFB._placeExact('31', -10, Y + 1, 3);
  SFB._placeExact('31', -41, Y + 1, -23); SFB._placeExact('31', -41, Y + 1, 9);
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
  // Real gun items on the pegboard shelves (Bloxdhub Item Frames technique)
  // plus two static swivel chairs (Bloxdhub Chairs! parts) by the stations.
  SFB._placeGunDisplays();
  SFB._placeChair(-23.4, SFB.cfg.entY - 0.5, 5.5, Math.PI); // bounty waiting chair
  SFB._placeChair(-24.4, SFB.cfg.entY - 0.5, -5, Math.PI); // frost machine chair
  box(-29, Y + 5, -13, -29, Y + 6, -13, ["Jungle Trapdoor"]); // trapdoor shutters in back wall
  box(-26, Y + 5, -13, -26, Y + 6, -13, ["Jungle Trapdoor"]);
  col(-32, -10, Y + 2, Y + 4, ["Jungle Leaves"]); col(-24, -10, Y + 2, Y + 4, ["Jungle Leaves"]); // ivy corners
  col(-31, -12, Y + 6, Y + 6, ["Blue Wool"]); col(-25, -12, Y + 6, Y + 6, ["Purple Wool"]);
  col(-31, -12, Y + 8, Y + 8, ["Purple Wool"]); col(-25, -12, Y + 8, Y + 8, ["Blue Wool"]);
  for (let ax = -33; ax <= -23; ax++) // striped awning (green/white, SFA icon)
    slab(ax, -14, ax, -8, Y + 10, [ax % 2 === 0 ? "Green Wool" : "White Wool"]);
  // SFA stall roof (gun-shop frame): just the flat striped awning slab
  // above -- no pitched roof/chimney. Slim sign plank on the pegboard top.
  box(-31, Y + 9, -13, -25, Y + 9, -13, ["Jungle Wood Planks", "Maple Wood Planks"]);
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
  // Leaderboards on the north back line east of the stall (SFA hub frame:
  // MOST ANIMALS blue / TOP MONEY green / LUCKIEST CATCH purple west-to-east,
  // tall gold-framed panels; mesh boards mount here, see ensureLeaderboards.)
  R(-21, Y, -16, -9, Y, -16, ["Grass Block"]); // footing strip between pen fences
  const boards = [[-19, "Blue Wool"], [-15, "Green Wool"], [-11, "Purple Wool"]];
  for (const [bcx, header] of boards) {
    box(bcx - 1, Y + 2, -16, bcx + 1, Y + 8, -16, ["Yellow Concrete"]); // gold frame
    box(bcx - 1, Y + 3, -16, bcx + 1, Y + 7, -16, ["Black Wool"]); // board face
    box(bcx - 1, Y + 7, -16, bcx + 1, Y + 7, -16, [header]); // header stripe
    slab(bcx - 1, -16, bcx + 1, -16, Y + 5, ["Light Gray Wool"]); // list rows
    slab(bcx - 1, -16, bcx + 1, -16, Y + 3, ["Light Gray Wool"]);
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
  // Exact owner set pieces (1:1 from .bloxdschem): a pair of wire cages
  // (09) flanking the Subzero statue approach. (The bridge-bay gateway was
  // removed for the SFA-frame rebuild: SFA's lane is an open chute with a
  // ledge and distance stripes, no viaduct slice across the entrance.)
  SFB._placeExact('09', 260, Y + 1, -27);
  SFB._placeExact('09', 260, Y + 1, 4);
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
/* --- Bloxdhub-adopted hub systems (see BHUB-ANALYSIS.md) ---
 * Static Chairs! parts (RedTurtle), Item Frames BloxdBlock item displays
 * (zachy), teleporter step pads (Crownix patterns), Custom Music
 * scheduler shape (RedTurtle; the loop below is an original melody).
 * All mesh decor is created once during the build — no per-tick cost. */
SFB._CHAIR_PARTS = [[{blockName:"Spawn Block (Black)",size:[.2,.2,.2]},[.5549,0,-.4],[-3.1416,0,0],"BloxdBlock"],[{blockName:"Spawn Block (Black)",size:[.2,.2,.2]},[-.2451,0,-.4],[-3.1416,0,0],"BloxdBlock"],[{blockName:"Spawn Block (Black)",size:[.2,.2,.2]},[-.2451,0,.4],[-3.1416,0,0],"BloxdBlock"],[{blockName:"Spawn Block (Black)",size:[.2,.2,.2]},[.5549,0,.4],[-3.1416,0,0],"BloxdBlock"],[{blockName:"Black Planks",size:[.13,.13,.6]},[.4049,.285,-.25],[.7854,-.7854,0],"BloxdBlock"],[{blockName:"Black Planks",size:[.13,.13,.6]},[-.0951,.285,-.25],[.7854,.7854,0],"BloxdBlock"],[{blockName:"Black Planks",size:[.13,.13,.6]},[-.0951,.285,.25],[-.7854,-.7854,0],"BloxdBlock"],[{blockName:"Black Planks",size:[.13,.13,.6]},[.4049,.285,.25],[-.7854,.7854,0],"BloxdBlock"],[{blockName:"Black Planks",size:[.2,.3,.2]},[.1549,.45,0],[0,0,0],"BloxdBlock"],[{blockName:"Black Concrete",size:[1,.15,1]},[.1549,.725,0],[0,0,0],"BloxdBlock"],[{blockName:"Black Concrete",size:[.11,1.5,1]},[-.4451,.8,0],[0,0,-.2094],"BloxdBlock"],[{blockName:"Cyan Wool",size:[.1,1.4,.9]},[-.3951,.83,0],[0,0,-.2094],"BloxdBlock"],[{blockName:"Cyan Wool",size:[.9,.1,.9]},[.1549,.8,0],[0,0,0],"BloxdBlock"],[{blockName:"Black Planks",size:[1,.12,.12]},[.0549,1.24,-.45],[0,0,0],"BloxdBlock"],[{blockName:"Black Planks",size:[1,.12,.12]},[.0549,1.24,.45],[0,0,0],"BloxdBlock"],[{blockName:"Black Planks",size:[.7,.1,.1]},[.1549,1,-.45],[0,0,-.7854],"BloxdBlock"],[{blockName:"Black Planks",size:[.7,.1,.1]},[.1549,1,.45],[0,0,-.7854],"BloxdBlock"],[{blockName:"Black Wool",size:[.15,.3,.5]},[-.4451,1.8,0],[0,0,-.1396],"BloxdBlock"]];
SFB._placeChair = function (x, y, z, yaw) {
  if (!SFB.hasApi("attemptCreateMeshEntity") || !SFB._CHAIR_PARTS) return;
  const PIVOT = [0.1549, 0, 0];
  const c = Math.cos(yaw), sn = Math.sin(yaw);
  const ids = [];
  for (const part of SFB._CHAIR_PARTS) {
    const o = part[1], r = part[2];
    const dx = o[0] - PIVOT[0], dz = o[2] - PIVOT[2];
    const wx = x + PIVOT[0] + dx * c + dz * sn;
    const wz = z + PIVOT[2] - dx * sn + dz * c;
    const id = SFB.safe("chairPart", () => api.attemptCreateMeshEntity("BloxdBlock", { blockName: part[0].blockName, size: part[0].size }), null);
    if (id === null || id === undefined) continue;
    ids.push(id);
    SFB.safe("chairPartPos", () => api.setPosition(id, [wx, y + o[1], wz]));
    SFB.safe("chairPartRot", () => { if (SFB.hasApi("setEntityRotation")) api.setEntityRotation(id, r[0], r[1] + yaw, r[2]); });
  }
  // Click-to-sit registry: any part toggles sitting on the seat (y+0.8).
  const seat = [x + 0.1549, y + 0.8, z];
  if (!SFB._chairParts) SFB._chairParts = new Map();
  for (const id of ids) SFB._chairParts.set(id, { seat: seat, yaw: yaw });
};

SFB._placeGunDisplays = function () {
  if (!SFB.hasApi("attemptCreateMeshEntity")) return;
  const rows = [
    { y: SFB.cfg.entY + 5, items: ["Wood Bow", "M1911", "MP40", "Gold Crossbow", "M16"] },
    { y: SFB.cfg.entY + 7, items: ["Diamond Crossbow", "AK-47", "TAR-21", "Astral Crossbow"] },
  ];
  for (const row of rows) {
    row.items.forEach((item, i) => {
      const gx = -30 + i;
      const id = SFB.safe("gunDisplay", () => api.attemptCreateMeshEntity("BloxdBlock", { blockName: item, size: [1.15, 0.55, 0.2], autoRotate: false }), null);
      if (id === null || id === undefined) return;
      SFB.safe("gunDisplayPos", () => api.setPosition(id, [gx + 0.5, row.y, -11.35]));
    });
  }
};
/* Step-on warp pads: hub plaza <-> snipe ledge (QoL; not in SFA frames).
 * Destinations land BESIDE the far plate so pads never chain-teleport. */
SFB.WARP_PADS = [
  { x0: -1, x1: 1, y: 81, z0: 10, z1: 12, dest: [5.5, 82, 0.5], label: "Snipe ledge" },
  { x0: 2, x1: 4, y: 82, z0: -1, z1: 1, dest: [0.5, 81, 8.5], label: "Hub plaza" },
];
SFB._warpCd = new Map();
SFB.warpTick = function () {
  const ids = SFB.safe("warpIds", () => api.getPlayerIds(), []) || [];
  for (const pid of ids) {
    if (SFB.tickCount - (SFB._warpCd.get(pid) || -9999) < 30) continue;
    const pos = SFB.safe("warpPos", () => api.getPosition(pid), null);
    if (!pos) continue;
    const fx = Math.floor(pos[0]), fz = Math.floor(pos[2]), gy = Math.floor(pos[1]) - 1;
    for (const pad of SFB.WARP_PADS) {
      if (fx < pad.x0 || fx > pad.x1 || fz < pad.z0 || fz > pad.z1 || gy !== pad.y) continue;
      SFB._warpCd.set(pid, SFB.tickCount);
      SFB.safe("warpTp", () => api.setPosition(pid, pad.dest));
      SFB.safe("warpMsg", () => { if (SFB.hasApi("sendFlyingMiddleMessage")) api.sendFlyingMiddleMessage(pid, [pad.label + "!"], 0); });
      SFB.sound(pid, "teleport", 1);
      break;
    }
  }
};
/* Hub music loop: broadcastSound scheduler (original melody, !music). */
SFB._music = { on: true, started: false, start: 0, last: -1 };
SFB._musicEvents = null;
SFB._buildMusicEvents = function () {
  const P = { C3: 0.50, D3: 0.56, E3: 0.63, F3: 0.67, G3: 0.75, A3: 0.84, B3: 0.94, C4: 1.00, D4: 1.12, E4: 1.26, F4: 1.33, G4: 1.50, A4: 1.68, B4: 1.89, C5: 2.00, D5: 2.24, E5: 2.52, F5: 2.66, G5: 3.00, A5: 3.36, B5: 3.78, C6: 4.00, D6: 4.49, E6: 5.04, F6: 5.33, G6: 6.00 };
  const BEAT = 60000 / 112;
  const ev = [];
  const add = (beat, sound, pitch, vol) => ev.push({ time: beat * BEAT, sound: sound, pitch: pitch, vol: vol });
  const mel = [[0, "C5"], [0.5, "E5"], [1, "G5"], [1.5, "E5"], [2, "A5"], [2.5, "G5"], [3, "E5"], [3.5, "D5"], [4, "E5"], [4.5, "F5"], [5, "A5"], [5.5, "G5"], [6, "F5"], [6.5, "E5"], [7, "D5"], [7.5, "B4"], [8, "C5"], [8.5, "E5"], [9, "G5"], [9.5, "C6"], [10, "B5"], [10.5, "A5"], [11, "G5"], [11.5, "E5"], [12, "F5"], [12.5, "A5"], [13, "G5"], [13.5, "E5"], [14, "D5"], [14.5, "E5"], [15, "G5"], [15.5, "E5"]];
  for (const [b, n] of mel) add(b, "harp_pling", P[n], 0.5);
  const mel2 = [[16, "G5"], [18, "E5"], [20, "C5"], [22, "A4"], [24, "F4"], [26, "G5"], [28, "E5"], [30, "C5"]];
  for (const [b, n] of mel2) add(b, "harp", P[n], 0.32);
  const roots = ["C3", "C3", "G3", "C3", "F3", "F3", "C3", "F3", "C3", "C3", "G3", "C3", "G3", "G3", "D3", "G3"];
  for (let i = 0; i < 32; i++) add(i, "bass", P[roots[i % 16]], 0.4);
  for (let i = 0; i < 32; i += 4) add(i, "bassattack", P[roots[i % 16]], 0.34);
  for (let i = 0; i < 32; i += 2) add(i, "bd", 1, 0.4);
  for (let i = 1; i < 32; i += 2) add(i, "snare", 1, 0.3);
  for (let i = 0; i < 64; i++) add(i * 0.5, "hat", i % 4 === 0 ? 1.05 : 0.95, i % 2 === 0 ? 0.16 : 0.12);
  ev.sort((a, b) => a.time - b.time);
  return ev;
};
SFB.musicStep = function (nowMs) {
  const m = SFB._music;
  if (!m || !m.on || !SFB.hasApi("broadcastSound")) return;
  if (!SFB._musicEvents) SFB._musicEvents = SFB._buildMusicEvents();
  const LEN = 32 * (60000 / 112);
  if (!m.started) { m.started = true; m.start = nowMs; m.last = -1; }
  let elapsed = nowMs - m.start;
  if (elapsed >= LEN) { m.start = nowMs; elapsed = 0; m.last = -1; }
  if (elapsed < 0) return;
  for (const e of SFB._musicEvents) {
    if (e.time > m.last && e.time <= elapsed) {
      SFB.safe("musicNote", () => api.broadcastSound(e.sound, e.vol, e.pitch));
    }
  }
  m.last = elapsed;
};
SFB.musicToggle = function (pid) {
  SFB._music.on = !SFB._music.on;
  if (SFB._music.on) SFB._music.started = false;
  if (pid) SFB.send(pid, "Music " + (SFB._music.on ? "ON (hub loop)" : "OFF") + " — !music toggles.", SFB._music.on ? "#4ADE80" : "#F87171");
  return SFB._music.on;
};

/* --- Round 2 (BHUB-ANALYSIS.md): player skins, scope zoom, chair
 * sitting, Creative builder wand (effortless-building pattern). --- */
SFB._chairParts = SFB._chairParts || new Map();
SFB._sitting = new Map();
SFB._standUp = function (pid, stepForward) {
  const cur = SFB._sitting.get(pid);
  if (!cur) return;
  SFB._sitting.delete(pid);
  SFB.safe("standPose", () => { if (SFB.hasApi("setPlayerPose")) api.setPlayerPose(pid, "standing"); });
  if (stepForward) {
    const p = SFB.safe("standPos", () => api.getPosition(pid), null);
    if (p) SFB.safe("standStep", () => api.setPosition(pid, [p[0] + Math.cos(cur.yaw) * 1.2, p[1], p[2] - Math.sin(cur.yaw) * 1.2]));
  }
};
SFB.sitChair = function (pid, partId) {
  const info = SFB._chairParts.get(partId);
  if (!info) return false;
  const cur = SFB._sitting.get(pid);
  if (cur && cur.partId === partId) { SFB._standUp(pid, true); return true; }
  if (cur) SFB._standUp(pid, false);
  SFB._sitting.set(pid, { partId: partId, seat: info.seat, yaw: info.yaw });
  SFB.safe("sitTp", () => api.setPosition(pid, info.seat));
  SFB.safe("sitPose", () => { if (SFB.hasApi("setPlayerPose")) api.setPlayerPose(pid, "sitting"); });
  SFB.safe("sitRot", () => { if (SFB.hasApi("setEntityRotation")) api.setEntityRotation(pid, 0, info.yaw, 0); });
  return true;
};
SFB.sitTick = function () {
  if (!SFB._sitting || !SFB._sitting.size) return;
  for (const [pid, cur] of Array.from(SFB._sitting.entries())) {
    const p = SFB.safe("sitCheck", () => api.getPosition(pid), null);
    if (!p) continue;
    if (Math.hypot(p[0] - cur.seat[0], p[1] - cur.seat[1], p[2] - cur.seat[2]) > 2) SFB._standUp(pid, false);
  }
};
/* Scope zoom (api.setCameraZoom): tiered by gun — first two guns are
 * iron-sighted, Bushwhacker+ glass in. Alt-click with gun out or !zoom. */
SFB._scoped = new Map();
SFB.gunZoom = function (gun) {
  if (!gun) return 1;
  const idx = SFB.cfg.guns.findIndex((g) => g.id === gun.id);
  if (idx < 2) return 1;
  if (idx < 6) return 1.6;
  if (idx < 11) return 2.2;
  if (idx < 16) return 3;
  return 4;
};
SFB.toggleScope = function (pid) {
  const gun = SFB.gunById(SFB.loadState(pid).gunId);
  const z = SFB.gunZoom(gun);
  if (z <= 1) { SFB.send(pid, (gun ? gun.name : "That gun") + " has no scope — Bushwhacker and up glass in.", "#F87171"); return false; }
  const next = (SFB._scoped.get(pid) || 1) > 1 ? 1 : z;
  SFB._scoped.set(pid, next);
  SFB.safe("scopeZoom", () => { if (SFB.hasApi("setCameraZoom")) api.setCameraZoom(pid, next); });
  SFB.send(pid, next > 1 ? "Scoped x" + next + " — alt-click / !zoom to unscope." : "Unscoped.", "#BFEFFF");
  return true;
};
SFB.toggleScopeHeld = function (pid) {
  const held = SFB.safe("scopeHeld", () => (SFB.hasApi("getHeldItem") ? api.getHeldItem(pid) : null), null);
  if (!held) return false;
  const gun = SFB.gunById(SFB.loadState(pid).gunId);
  if (!gun || held.name !== gun.item || SFB.gunZoom(gun) <= 1) return false;
  return SFB.toggleScope(pid);
};
SFB.resetScope = function (pid) {
  if ((SFB._scoped.get(pid) || 1) <= 1) return;
  SFB._scoped.set(pid, 1);
  SFB.safe("scopeReset", () => { if (SFB.hasApi("setCameraZoom")) api.setCameraZoom(pid, 1); });
};
/* Player skins: following Person mesh + hidden avatar (Free.Skins). */
SFB._skinMeshes = new Map();
SFB.ensureSkinMesh = function (pid) {
  if (SFB._skinMeshes.has(pid)) return SFB._skinMeshes.get(pid);
  if (!SFB.hasApi("attemptCreateMeshEntity") || !SFB.hasApi("addFollowingEntityToPlayer")) return null;
  const st = SFB.loadState(pid);
  const tex = (st.skin && SFB.SKINS[st.skin]) ? SFB.SKINS[st.skin] : {};
  const id = SFB.safe("skinMesh", () => api.attemptCreateMeshEntity("Person", { size: 1, pose: "standing", textures: tex }, api.getEntityName(pid)), null);
  if (id === null || id === undefined) return null;
  SFB.safe("skinFollow", () => api.addFollowingEntityToPlayer(pid, id, [0, 0, 0], true));
  SFB.safe("skinHide", () => api.setTargetedPlayerSettingForEveryone(pid, "canSee", false, true));
  SFB._skinMeshes.set(pid, id);
  return id;
};
SFB.setSkin = function (pid, name) {
  const meshId = SFB.ensureSkinMesh(pid);
  const st = SFB.loadState(pid);
  const key = name ? String(name).toLowerCase() : "";
  if (key === "off" || key === "none" || key === "") {
    st.skin = null;
    if (meshId !== null && meshId !== undefined) SFB.safe("skinApplyOff", () => api.updateMeshEntity(meshId, "Person", { size: 1, pose: "standing", textures: {} }));
    SFB.saveState(pid);
    SFB.send(pid, "Skin off — default look restored.", "#FFFFFF");
    return true;
  }
  const preset = SFB.SKINS[key];
  if (!preset) {
    SFB.send(pid, "Unknown skin '" + name + "'. Skins: " + Object.keys(SFB.SKINS).join(", ") + " (or off).", "#F87171");
    return false;
  }
  st.skin = key;
  if (meshId !== null && meshId !== undefined) SFB.safe("skinApply", () => api.updateMeshEntity(meshId, "Person", { size: 1, pose: "standing", textures: preset }));
  SFB.saveState(pid);
  SFB.send(pid, "Skin applied: " + key + " — looking sharp, hunter.", "#4ADE80");
  return true;
};
SFB.removeSkinMesh = function (pid) {
  const id = SFB._skinMeshes.get(pid);
  if (id) {
    SFB.safe("skinDel", () => { if (SFB.hasApi("deleteMeshEntity")) api.deleteMeshEntity(id); });
    SFB._skinMeshes.delete(pid);
  }
  if (SFB._scoped) SFB._scoped.delete(pid);
  if (SFB._wandHolders) SFB._wandHolders.delete(pid);
};
/* Builder wand (effortless-building pattern, integrated with our queue):
 * Creative only. Left-click corner A, alt-click corner B, !fill/!clear
 * through the autobuilder queue, capped at 4000 blocks per operation. */
SFB._wandSel = new Map();
SFB._wandHolders = new Set();
SFB.giveWand = function (pid) {
  const gm = SFB.safe("wandGamemode", () => (SFB.hasApi("getPlayerGamemode") ? api.getPlayerGamemode(pid) : null), null);
  if (gm !== "Creative") {
    SFB.send(pid, "Builder Wand is Creative-mode only (you are: " + (gm || "unknown") + ").", "#F87171");
    return false;
  }
  SFB._wandHolders.add(pid);
  SFB.safe("wandGive", () => { if (SFB.hasApi("giveItem")) api.giveItem(pid, "Stick", 1, { customDisplayName: "Builder Wand" }); });
  SFB.send(pid, "Builder Wand: LEFT-click = corner A, RIGHT-click (alt) = corner B, then !fill <block> or !clear (max 4000 blocks).", "#FACC15");
  return true;
};
SFB._wandTarget = function (pid) {
  const ti = SFB.safe("wandTarget", () => (SFB.hasApi("getPlayerTargetInfo") ? api.getPlayerTargetInfo(pid) : null), null);
  if (!ti) return null;
  const t = Array.isArray(ti) ? ti[0] : (ti.position || ti.targetBlock || ti.block || ti);
  if (!t) return null;
  const x = t.x !== undefined ? t.x : t[0], y = t.y !== undefined ? t.y : t[1], z = t.z !== undefined ? t.z : t[2];
  if (x === undefined || y === undefined || z === undefined) return null;
  return [Math.floor(x), Math.floor(y), Math.floor(z)];
};
SFB.wandClick = function (pid, isAlt) {
  if (!SFB._wandHolders.has(pid)) return false;
  const held = SFB.safe("wandHeld", () => (SFB.hasApi("getHeldItem") ? api.getHeldItem(pid) : null), null);
  if (!held || held.name !== "Stick") return false;
  const t = SFB._wandTarget(pid);
  if (!t) { SFB.send(pid, "Aim at a block first.", "#F87171"); return true; }
  const sel = SFB._wandSel.get(pid) || {};
  if (isAlt) sel.b = t; else sel.a = t;
  SFB._wandSel.set(pid, sel);
  SFB.send(pid, "Corner " + (isAlt ? "B" : "A") + " = [" + t.join(", ") + "]" + (sel.a && sel.b ? " — ready: !fill <block> / !clear" : ""), "#FFFFFF");
  return true;
};
SFB._wandRect = function (pid, names, verb) {
  const sel = SFB._wandSel.get(pid);
  if (!sel || !sel.a || !sel.b) { SFB.send(pid, "Set both corners first (left-click A, right-click B).", "#F87171"); return false; }
  const x0 = Math.min(sel.a[0], sel.b[0]), x1 = Math.max(sel.a[0], sel.b[0]);
  const y0 = Math.min(sel.a[1], sel.b[1]), y1 = Math.max(sel.a[1], sel.b[1]);
  const z0 = Math.min(sel.a[2], sel.b[2]), z1 = Math.max(sel.a[2], sel.b[2]);
  const vol = (x1 - x0 + 1) * (y1 - y0 + 1) * (z1 - z0 + 1);
  if (vol > 4000) { SFB.send(pid, "Selection is " + vol + " blocks — cap is 4000.", "#F87171"); return false; }
  SFB._rect(x0, y0, z0, x1, y1, z1, names);
  SFB.send(pid, verb + " queued: " + vol + " blocks.", "#4ADE80");
  return true;
};
SFB.wandFill = function (pid, blockName) {
  if (!blockName) { SFB.send(pid, "Usage: !fill <block name> (e.g. !fill Grass Block)", "#F87171"); return false; }
  return SFB._wandRect(pid, [blockName], "Fill");
};
SFB.wandClear = function (pid) { return SFB._wandRect(pid, ["Air"], "Clear"); };

/* --- global leaderboard boards (Bloxd native Leaderboard mesh entities,
 * mounted on the gold north-wall frames east of the Gun Shop; values fed
 * by SFB.syncLeaderboardValues via the lobbyLeaderboardValues setting).
 * Facing: yaw 0 turns the board front south toward the plaza (+z); flip
 * to PI if a live world shows the reverse. Frames stay as fallback. --- */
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
    SFB.safe("lbPos", () => api.setPosition(id, [b.cx + 0.5, 86, -15.3]));
    SFB.safe("lbRot", () => {
      if (SFB.hasApi("setEntityRotation")) api.setEntityRotation(id, 0, 0);
    });
  }
};

SFB.plazaNpcs = new Map(); // entityId -> "guns" | "bounty" | "frost" | "gnome" | "guard"
SFB._plazaSpawned = false;
SFB.ensurePlazaNpcs = function () {
  if (SFB._plazaSpawned) return;
  SFB._plazaSpawned = true;
  // Bloxdhub technique (character texture DB + best-NPC pattern): textured
  // Person meshes with name tags + interact prompts; NPC-mob fallback if
  // mesh creation is unavailable. See BHUB-ANALYSIS.md.
  const spots = [
    ["guns", "Gun Shop", "#FACC15", "Open Gun Shop", -28, -11.5, "vendor", 1],
    ["bounty", "Bounty Hunter", "#4ADE80", "Daily Bounties", -25.5, 5.5, "bounty", 1],
    ["frost", "Frost Machine", "#BFEFFF", "Frost Machine", -26, -5, "frost", 1],
    ["giftbot", "GiftBot", "#F87171", "Daily Gift", -22, 10, "giftbot", 1],
    ["gnome", "Gnome", "#FACC15", "Talk", -31.8, -6, "gnome", 0.65],
    ["guard", "Gate Knight", "#93C5FD", "Talk", 257.5, -2, "guard", 1],
  ];
  for (const [kind, name, color, prompt, x, z, skinKey, size] of spots) {
    const skin = SFB.NPC_SKINS && SFB.NPC_SKINS[skinKey];
    let id = null;
    if (skin && SFB.hasApi("attemptCreateMeshEntity")) {
      id = SFB.safe("plazaPerson", () => api.attemptCreateMeshEntity("Person", { size: size || 1, pose: "standing", textures: skin }, name), null);
      if (id !== null && id !== undefined) {
        SFB.safe("personPos", () => api.setPosition(id, [x, SFB.cfg.entY - 0.5, z]));
      }
    }
    if ((id === null || id === undefined) && SFB.hasApi("attemptSpawnMob")) {
      id = SFB.safe("plazaNpc", () => api.attemptSpawnMob("NPC", x, SFB.cfg.entY, z, {
        playSoundOnSpawn: false,
        physicsOpts: { width: 1, height: 2, collidesEntities: false },
      }), null);
      if (id !== null && id !== undefined) {
        SFB.safe("plazaAi", () => api.setMobAiState(id, "disabled", null, { hold: true }));
      }
    }
    if (id === null || id === undefined) continue;
    SFB.plazaNpcs.set(id, kind);
    SFB.setBeastNameTag(id, name, color, prompt);
    SFB.safe("plazaInteract", () => {
      if (SFB.hasApi("setTargetedPlayerSettingForEveryone")) {
        api.setTargetedPlayerSettingForEveryone(id, "interactable", true, true);
        api.setTargetedPlayerSettingForEveryone(id, "interactionPrompt", prompt, true);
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
