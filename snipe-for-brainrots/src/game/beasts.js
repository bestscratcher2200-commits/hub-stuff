/* Lane beasts + training dummies.
 * Movement follows Tsunami-Game's carrier pattern:
 *   api.attemptSpawnMob(type, x, y, z, { playSoundOnSpawn:false, physicsOpts })
 *   api.setMobAiState(id, "walkingToPosition", { pos }, { hold:true })
 * then sample positions and re-target the next waypoint on arrival. */
SFB.beasts = new Map(); // mobId -> beast
SFB.dummies = new Map(); // mobId -> pen slot
SFB.dummyBySlot = new Map(); // slot -> mobId
SFB.nextGoldenTick = 4000;

SFB.setBeastNameTag = function (mobId, text, color) {
  SFB.safe("nameTag", () => {
    if (SFB.hasApi("setTargetedPlayerSettingForEveryone")) {
      api.setTargetedPlayerSettingForEveryone(mobId, "nameTagInfo", {
        content: [{ str: text, style: { color: color || "#FFFFFF", fontWeight: "bold" } }],
        healthbar: { display: "always" },
      }, true);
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

SFB.beastTierLabel = function (sp) {
  return SFB.tierOf(sp.chance).label;
};

SFB.spawnBeast = function (zoneId, opts) {
  opts = opts || {};
  if (!SFB.hasApi("attemptSpawnMob")) return null;
  const zone = SFB.zoneById(zoneId);
  const pool = SFB.zonePool(zone.id);
  if (!pool.length) return null;
  const species = opts.species || pool[Math.floor(SFB.rng() * pool.length)];
  const start = zone.waypoints[0];
  const spawnOpts = {
    playSoundOnSpawn: false,
    physicsOpts: { width: 1, height: 1, collidesEntities: false },
  };
  const variation = SFB.variationFor ? SFB.variationFor(zone.id, species.mob) : null;
  if (variation) spawnOpts.variation = variation;
  const mobId = SFB.safe("spawnBeast", () => api.attemptSpawnMob(species.mob, start[0], start[1], start[2], spawnOpts), null);
  if (mobId === null || mobId === undefined) return null;
  const beast = {
    mobId, zoneId: zone.id, speciesId: species.id,
    wp: 1, target: zone.waypoints[1].slice(),
    captured: false, golden: !!opts.golden,
    bornTick: SFB.tickCount,
  };
  SFB.beasts.set(mobId, beast);
  const tier = SFB.tierOf(species.chance);
  SFB.setBeastNameTag(mobId, species.name + " [" + SFB.fmtChance(species.chance) + "]", tier.color);
  SFB.tintEntity(mobId, opts.golden ? "#FFD34D" : zone.tint);
  SFB.scaleEntity(mobId, opts.golden ? 2.6 : 1);
  SFB.safe("beastWalk", () => api.setMobAiState(mobId, "walkingToPosition", { pos: beast.target.slice() }, { hold: true }));
  return beast;
};

SFB.despawnBeast = function (mobId) {
  if (!SFB.beasts.has(mobId)) return;
  SFB.beasts.delete(mobId);
  SFB.safe("deleteEntity", () => { if (SFB.hasApi("deleteEntity")) api.deleteEntity(mobId); });
};

SFB.spawnGoldenBeast = function () {
  const top = SFB.zonePool("cosmic").slice().sort((a, b) => b.chance - a.chance)[0];
  const beast = SFB.spawnBeast("cosmic", { golden: true, species: top });
  if (beast) {
    SFB.setBeastNameTag(beast.mobId, "GOLDEN " + top.name + " [" + SFB.fmtChance(top.chance) + "]", "#FFD34D");
    SFB.broadcast("A GOLDEN BEAST stalks the Cosmic lane! Capture it for a guaranteed cosmic roll!", "#FFD34D");
  }
  SFB.nextGoldenTick = SFB.tickCount + SFB.cfg.goldenEveryTicks;
  return beast;
};

/* Striped sampling: each beast checked every 4th tick (rotation by index). */
SFB.sampleBeasts = function () {
  let i = 0;
  for (const beast of Array.from(SFB.beasts.values())) {
    const slot = i++;
    if (beast.captured) continue;
    if ((SFB.tickCount + slot) % 4 !== 0) continue;
    if (SFB.tickCount - beast.bornTick > SFB.cfg.beastMaxAgeTicks && !beast.golden) {
      SFB.despawnBeast(beast.mobId);
      continue;
    }
    const pos = SFB.safe("getPosition", () => api.getPosition(beast.mobId), null);
    if (!pos) continue;
    if (SFB.dist(pos, beast.target) < 2.5) {
      const zone = SFB.zoneById(beast.zoneId);
      beast.wp = (beast.wp + 1) % zone.waypoints.length;
      beast.target = zone.waypoints[beast.wp].slice();
      SFB.safe("beastWalkNext", () => api.setMobAiState(beast.mobId, "walkingToPosition", { pos: beast.target.slice() }, { hold: true }));
    }
  }
};

SFB.maintainBeasts = function () {
  for (const zone of SFB.cfg.zones) {
    let count = 0;
    for (const b of SFB.beasts.values()) if (b.zoneId === zone.id && !b.golden) count++;
    while (count < SFB.cfg.beastsPerZone) {
      if (!SFB.spawnBeast(zone.id)) break;
      count++;
    }
  }
  if (SFB.tickCount >= SFB.nextGoldenTick) SFB.spawnGoldenBeast();
};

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
  SFB.setBeastNameTag(mobId, d.name + " (+" + d.gain + " Range/shot)", "#FFFFFF");
};

/* Debug/testing spawns used by chat commands and the mock test harness. */
SFB.debugSpawnBeastNear = function (playerId, extraX) {
  const pos = SFB.safe("getPosition", () => api.getPosition(playerId), null);
  if (!pos) return null;
  const zone = SFB.zoneById("meadow");
  const species = SFB.zonePool("meadow")[0];
  const mobId = SFB.safe("spawnBeast", () => api.attemptSpawnMob(species.mob, pos[0] + 10 + (extraX || 0), SFB.cfg.entY, pos[2], {
    playSoundOnSpawn: false,
    physicsOpts: { width: 1, height: 1, collidesEntities: false },
  }), null);
  if (mobId === null || mobId === undefined) return null;
  const beast = {
    mobId, zoneId: "meadow", speciesId: species.id, wp: 1,
    target: zone.waypoints[1].slice(), captured: false, golden: false, bornTick: SFB.tickCount,
  };
  SFB.beasts.set(mobId, beast);
  SFB.setBeastNameTag(mobId, species.name + " [debug]", "#FFFFFF");
  SFB.safe("beastWalk", () => api.setMobAiState(mobId, "walkingToPosition", { pos: beast.target.slice() }, { hold: true }));
  return beast;
};
