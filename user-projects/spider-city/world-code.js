/* ============================================================
 * ARACHNID KIT — Bloxd.io World Code
 * Eight tools: Web Slinger, Web Shooter, Web Lasso, Venom Fang,
 * Impact Web, Web Wings, Wall Climber, Webheart Catalyst.
 * Replace your entire World Code with this file.
 * ============================================================ */

var CFG = {
  /* Slinger projectile */
  projectileSpeed: 3, projectileLifeTicks: 40,
  returnSpeed: 12, maxReturning: 30,
  projectileRenderDistance: 1000,
  minAnchorDist: 2.3, shotFlight: 3,   // lasso only

  /* Slinger reel */
  reelSpeed: 15, reelSteer: 0.14, reelReleaseDistance: 4,
  reelProbeStep: 0.15, reelBodyRadius: 0.28,
  climbSpeed: 3, climbWallReach: 1.25,
  protectLanding: true,

  /* Lasso */
  lassoRange: 32, lassoRadius: 1.5, lassoStop: 2.7,
  lassoSpeed: 22, lassoMaxTicks: 48, lassoCooldown: 6,

  /* Web Shooter */
  shooterSpread: 3, shooterCone: 0.09,
  shooterProjectileSpeed: 9, shooterProjectileTicks: 10,
  shooterRecoil: 7, shooterShake: 0.25, shooterMinGap: 3,
  cobwebLifetimeTicks: 40, cobwebBlock: "Cobweb",
  maxLiveCobwebs: 400, maxPellets: 80,

  /* Meshes & sounds */
  slingerBlock: "Cobweb", slingerProjectileSize: 0.35,
  slingerSize: 0.22, shooterBlock: "White Wool", shooterSize: 0.22,
  lassoBlock: "Cobweb", lassoSize: 0.3,
  shootSound: "bow", splatSound: "splash1", hitSound: "hit1",
  detachSound: "cloth2", refillEveryTicks: 80,

  /* Combat — damage in health points, gated by the game's attack permissions */
  bladeDamage: 5, bladePoisonHits: 3, bladePoisonEvery: 20, bladeMinGap: 8,
  damageWebDamage: 10, damageWebRadius: 0.95,
  damageWebCount: 2, damageWebCone: 0.075,
  damageWebSpeed: 8, damageWebLifeTicks: 12, damageWebMinGap: 8,
  damageWebMaxLive: 70,
  healInstant: 20, healPulse: 5, healPulses: 3,
  healPulseEvery: 20, healCooldownTicks: 240, healFullHealth: 100,
  wingSpeedMultiplier: 0.5, wingGravityMultiplier: 2,
  spawnArmorDelayTicks: 8,   // let the native respawn inventory reset finish first
  oldSkinKey: "arachnid_skin_v1"
};

/* Sword attacks stay on native left click. Every other base is
 * non-placeable and non-throwable, so right click fires the custom ability. */
var TOOLS = {
  slinger: { base: "Stick", name: "Web Slinger",
    desc: "Attach to a block: smooth ~15-block/s pull with gentle steering. Tap to release." },
  shooter: { base: "Empty Bottle", name: "Web Shooter",
    desc: "Fire three web pellets: recoil and temporary cobweb splatter." },
  lasso: { base: "Bone", name: "Web Lasso",
    desc: "Aim at a player in sight; reel them toward you. Tap again to release." },
  blade: { base: "Iron Sword", name: "Venom Fang",
    desc: "Enchanted venom sword: 5-damage slash plus three 1-damage poison pulses." },
  damageWeb: { base: "Diamond", name: "Impact Web",
    desc: "Right-click shoots two red webs. Each hit deals 10 damage; aura appears on enemy hits only." },
  wings: { base: "Wood Hang Glider", name: "Web Wings",
    desc: "Hold while airborne to glide. Native wood glider with a speed handicap." },
  climb: { base: "Leather", name: "Wall Climber",
    desc: "Right-click facing a solid wall to climb at 3 blocks/s. Tap again to stop." },
  heal: { base: "Moonstone Fragment", name: "Webheart Catalyst",
    desc: "Right-click while hurt: +20 health, then three +5 pulses (capped at max HP). 12s recharge." }
};

/* ---------- state ---------- */

var active = {}, returning = [], pellets = [], damageShots = [], bursts = [], cobwebs = [];
var lastShooter = {}, lastLasso = {}, lastDamageWeb = {}, lastBlade = {};
var lastSlingerInput = {};
var venom = {}, wingOptions = {}, climbers = {}, lastClimbInput = {};
var lastHeal = {}, healing = {}, pendingRespawns = {}, ticks = 0;

/* ---------- math & api helpers ---------- */

function safe(f) { try { return f(); } catch (e) { return null; } }
function add(a, b) { return [a[0]+b[0], a[1]+b[1], a[2]+b[2]]; }
function sub(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
function mul(a, k) { return [a[0]*k, a[1]*k, a[2]*k]; }
function dot(a, b) { return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }
function len(a) { return Math.sqrt(dot(a, a)); }
function unit(a) { return mul(a, 1 / (len(a) || 1)); }
function cap(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

function playerPos(p) { return safe(function(){ return api.getPosition(p); }); }
function blk(x, y, z) { return safe(function(){ return api.getBlock(x, y, z); }); }
function slotItem(p, i) { return safe(function(){ return api.getItemSlot(p, i); }); }
function tell(p, msg) { safe(function(){ api.sendMessage(p, msg); }); }
function setVel(p, x, y, z) { safe(function(){ api.setVelocity(p, x, y, z); }); }
function getOpt(p, k) { return safe(function(){ return api.getClientOption(p, k); }); }
function setOpt(p, k, v) { safe(function(){ api.setClientOption(p, k, v); }); }
function defOpt(p, k) { safe(function(){ api.setClientOptionToDefault(p, k); }); }
function impulse(p, v) { safe(function(){ api.applyImpulse(p, v[0], v[1], v[2]); }); }
function play(p, s, v, r) { safe(function(){ api.playSound(p, s, v, r); }); }
function fx(at, preset) {
  safe(function(){ api.playParticleEffect({ presetId: preset, pos1: at, pos2: at }); });
}
function protect(p) {
  if (CFG.protectLanding) safe(function(){ api.preventFallDamageNextGrounding(p); });
}
function alive(p) { return safe(function(){ return api.isAlive(p); }) === true; }

function face(p) {
  var f = safe(function(){ return api.getPlayerFacingInfo(p); });
  return f && f.camPos && f.dir ? { from: f.camPos, dir: unit(f.dir) } : null;
}

/* getHeldItem can omit attributes, so the selected slot is the source of truth. */
function held(p) {
  var i = safe(function(){ return api.getSelectedInventorySlotI(p); });
  var item = i == null ? null : slotItem(p, i);
  if (!item) item = safe(function(){ return api.getHeldItem(p); });
  if (!item || !item.attributes) return null;
  var a = item.attributes;
  var tagged = a.customAttributes && a.customAttributes.webTool;
  if (tagged && TOOLS[tagged] && item.name === TOOLS[tagged].base) return tagged;
  for (var k in TOOLS)
    if (item.name === TOOLS[k].base && a.customDisplayName === TOOLS[k].name) return k;
  return null;
}

function attrs(k) {
  var custom = { webTool: k };
  if (k === "blade") {
    // Enchantment metadata sells the enchanted look; the venom script
    // below owns the sword's actual combat damage.
    custom.enchantmentTier = "Tier 3";
    custom.enchantments = { "Damage": 2, "Attack Speed": 1 };
  }
  return { customDisplayName: TOOLS[k].name,
           customDescription: TOOLS[k].desc,
           customAttributes: custom };
}

function ownsTool(p, k) {
  var t = TOOLS[k];
  if (safe(function(){ return api.getInventoryItemAmount(p, t.base); }) === 0) return false;
  for (var i = 0; i < 45; i++) {
    var item = slotItem(p, i);
    if (!item || item.name !== t.base || !item.attributes) continue;
    if (item.attributes.customDisplayName === t.name) return true;
  }
  return false;
}

/* Retire items left over from earlier kit versions: old suit selectors,
 * scripted Coal wings, and the old Arachnid Blade tag. */
function migrateOldTools(p) {
  for (var i = 0; i < 45; i++) {
    var item = slotItem(p, i);
    var a = item && item.attributes;
    if (!a) continue;
    var tag = a.customAttributes && a.customAttributes.webTool;
    var oldSuit = tag === "skins" &&
      (item.name === "Book" || item.name === "Coal") &&
      (a.customDisplayName === "Skin Selector" || a.customDisplayName === "Suit Shifter");
    var oldWings = tag === "wings" && a.customDisplayName === "Spider Wings" &&
      (item.name === "Coal" || item.name === "Wood Hang Glider");
    var oldBlade = tag === "blade" && item.name === "Iron Sword" &&
      a.customDisplayName === "Arachnid Blade";
    if (oldSuit || oldWings)
      safe(function(s){ return function(){
        api.setItemSlot(p, s, TOOLS.wings.base, 1, attrs("wings"));
      }; }(i));
    else if (oldBlade)
      safe(function(s){ return function(){
        api.setItemSlot(p, s, TOOLS.blade.base, null, attrs("blade"));
      }; }(i));
  }
}

function ensureTools(p) {
  for (var k in TOOLS) if (!ownsTool(p, k))
    safe(function(key){ return function(){
      api.giveItem(p, TOOLS[key].base, 1, attrs(key));
    }; }(k));
}

/* ---------- meshes ---------- */

function mesh(pos, block, size, owner) {
  var m = safe(function(){ return api.attemptCreateMeshEntity("BloxdBlock", {
    blockName: block, size: size, lineToEId: owner,
    hideDist: CFG.projectileRenderDistance }, ""); });
  if (!m) m = safe(function(){ return api.attemptCreateMeshEntity("Box", {
    width: size, height: size, depth: size,
    diffuseColor: [245, 245, 255], lineToEId: owner,
    hideDist: CFG.projectileRenderDistance }, ""); });
  if (m) moveMesh(m, pos);
  return m;
}
function moveMesh(m, pos) {
  if (m) safe(function(){ api.setPosition(m, pos[0], pos[1], pos[2]); });
}
function removeMesh(m) { if (m) safe(function(){ api.deleteMeshEntity(m); }); }

/* Collapse the stuck web to one compact tip with its own tether —
 * no second dot or overlapping glow at the anchor. */
function shrinkWeb(p, w) {
  removeMesh(w.mesh);
  w.mesh = mesh(w.anchor, CFG.slingerBlock, CFG.slingerSize, p);
}

/* ---------- raycast ---------- */

/* Voxel-boundary DDA that returns the face the shot actually enters.
 * A fixed-step ray could pick a diagonal neighbour's face and stick a
 * valid-looking anchor behind nearby building trim. */
function ray(from, dir, maxDist, diagnostic) {
  if (maxDist <= 0) return null;
  var cell = [Math.floor(from[0]), Math.floor(from[1]), Math.floor(from[2])];
  var step = [], edge = [], delta = [];
  for (var a = 0; a < 3; a++) {
    step[a] = dir[a] > 0 ? 1 : (dir[a] < 0 ? -1 : 0);
    delta[a] = step[a] ? 1 / Math.abs(dir[a]) : Infinity;
    edge[a] = step[a] > 0 ? (cell[a] + 1 - from[a]) * delta[a] :
      (step[a] < 0 ? (from[a] - cell[a]) * delta[a] : Infinity);
  }
  var limit = Math.ceil(3 * maxDist) + 6;
  for (var n = 0; n < limit; n++) {
    var axis = edge[0] <= edge[1] && edge[0] <= edge[2] ? 0 :
      (edge[1] <= edge[2] ? 1 : 2);
    var t = edge[axis];
    if (!isFinite(t) || t > maxDist + 1e-7) return null;
    cell[axis] += step[axis];
    edge[axis] += delta[axis];
    var b = blk(cell[0], cell[1], cell[2]);
    if (b == null) {
      if (diagnostic) diagnostic.unloaded = true;
      return null;
    }
    if (b !== "Air" && b !== "Water") {
      var normal = [0, 0, 0]; normal[axis] = -step[axis];
      var contact = add(from, mul(dir, t));   // exact crosshair contact
      return { pos: cell.slice(), normal: normal,
               anchor: add(contact, mul(normal, 0.04)), dist: t };
    }
  }
  return null;
}

/* ---------- slinger ---------- */

var AIR_OPTS = ["airAccScale", "airFrictionScale", "groundFrictionScale", "gravityMultiplier"];

function webAirControl(p, w) {
  w.airBefore = {};
  for (var i = 0; i < AIR_OPTS.length; i++) w.airBefore[AIR_OPTS[i]] = getOpt(p, AIR_OPTS[i]);
  for (var j = 0; j < AIR_OPTS.length; j++) setOpt(p, AIR_OPTS[j], 0);
}
function restoreAirControl(p, w) {
  if (!w || !w.airBefore) return;
  for (var k in w.airBefore) {
    if (w.airBefore[k] == null) defOpt(p, k); else setOpt(p, k, w.airBefore[k]);
  }
  w.airBefore = null;
}

function detach(p, reason) {
  var w = active[p]; if (!w) return;
  removeMesh(w.mesh); delete active[p];
  if (w.kind === "slinger") {
    // Regular release keeps momentum; only death/disconnect/shutdown zeroes it.
    if (w.phase === "attached" && reason === "cleanup") setVel(p, 0, 0, 0);
    restoreAirControl(p, w);
    safe(function(){ api.setPlayerPose(p, "standing"); });
    protect(p);
  } else if (w.kind === "lasso" && w.phase === "attached" && alive(w.victim)) {
    setVel(w.victim, 0, 0, 0);
  }
}

function flight(w) {
  w.flightTick++;
  var t = cap(w.flightTick / w.flightTotal, 0, 1);
  moveMesh(w.mesh, add(w.from, mul(sub(w.to, w.from), t)));
  return t >= 1;
}

/* March only this tick's segment: no target or range math on firing,
 * so a miss still flies visibly. Unloaded chunks simply never attach. */
function stepProjectile(o) {
  o.age++;
  var hit = ray(o.tip, o.dir, o.speed, o);
  if (hit) { moveMesh(o.mesh, hit.anchor); return hit; }
  o.tip = add(o.tip, mul(o.dir, o.speed));
  moveMesh(o.mesh, o.tip);
  return null;
}

function startReturn(p, w) {
  delete active[p];   // returning webs are independent; the next web can fire now
  if (returning.length >= CFG.maxReturning) {
    removeMesh(returning[0].mesh); returning.shift();
  }
  returning.push({ owner: p, mesh: w.mesh, tip: w.tip, age: 0 });
}
function returnStep(r) {
  var pos = playerPos(r.owner);
  if (!pos) return true;
  var hand = [pos[0], pos[1] + 1.25, pos[2]];
  var off = sub(hand, r.tip), distance = len(off);
  if (distance <= CFG.returnSpeed) return true;
  r.tip = add(r.tip, mul(off, CFG.returnSpeed / distance));
  moveMesh(r.mesh, r.tip);
  return false;
}

function slingerTick(p, w) {
  var pos = playerPos(p);
  if (!pos) { detach(p, "cleanup"); return; }
  w.age++;
  // Release as soon as the player is within four blocks of the stuck web.
  if (len(sub(w.anchor, pos)) < CFG.reelReleaseDistance) { detach(p, "pass"); return; }
  var chest = add(pos, [0, 1.15, 0]);
  var aim = unit(sub(w.anchor, chest));
  w.travelDir = unit(add(mul(w.travelDir, 1 - CFG.reelSteer), mul(aim, CFG.reelSteer)));
  if (dot(w.travelDir, w.originDir) < 0.5) w.travelDir = w.originDir;
  var desired = mul(w.travelDir, CFG.reelSpeed);
  setVel(p, desired[0], desired[1], desired[2]);
  protect(p);
}

/* ---------- lasso ---------- */

function lassoTarget(p, f) {
  var ids = safe(function(){ return api.getPlayerIds(); }) || [];
  var best = null;
  for (var i = 0; i < ids.length; i++) {
    var id = ids[i]; if (id === p || !alive(id)) continue;
    var pos = playerPos(id); if (!pos) continue;
    var chest = add(pos, [0, 1, 0]), v = sub(chest, f.from);
    var t = dot(v, f.dir);
    if (t < 2 || t > CFG.lassoRange) continue;
    var miss = len(sub(v, mul(f.dir, t)));
    if (miss > CFG.lassoRadius || (best && t >= best.t)) continue;
    // Line of sight per candidate, so a nearer player behind a wall
    // can't hide a farther visible player in the crosshair.
    if (ray(f.from, unit(v), len(v) - 0.55)) continue;
    best = { id: id, t: t, chest: chest };
  }
  return best;
}

function lassoTick(p, w) {
  if (!alive(w.victim)) { detach(p); return; }
  if (active[w.victim] && active[w.victim].kind === "slinger")
    detach(w.victim, "cleanup");   // don't fight the victim's own rail
  var owner = playerPos(p), victim = playerPos(w.victim);
  if (!owner || !victim || w.age++ >= CFG.lassoMaxTicks) { detach(p); return; }
  var start = add(victim, [0, 1, 0]), end = add(owner, [0, 1, 0]);
  var diff = sub(end, start), d = len(diff), u = unit(diff);
  moveMesh(w.mesh, start);         // line tracks the moving player
  if (d <= CFG.lassoStop) { detach(p); return; }
  if (w.age % 3 === 0 && ray(end, unit(sub(start, end)), d - 0.6)) {
    detach(p); return;             // never pull a player through a wall
  }
  // Capped continuous velocity, player only — no per-tick teleports.
  var speed = Math.min(CFG.lassoSpeed, Math.max(4, (d - CFG.lassoStop) * 6));
  var next = add(victim, mul(u, speed / 20));
  if (railBlocked(victim, next)) { detach(p); return; }
  var desired = mul(u, speed);
  setVel(w.victim, desired[0], desired[1], desired[2]);
  protect(w.victim);
}

/* Body-sized solid-terrain probe for confirmed wall contact and the lasso.
 * Unloaded space counts as solid; pre-existing overlap is not a new hit. */
function railBlocked(from, to) {
  var dist = len(sub(to, from));
  var steps = Math.max(1, Math.ceil(dist / CFG.reelProbeStep));
  var radius = CFG.reelBodyRadius, heights = [0.12, 0.9, 1.68, 1.84];
  var seen = {}, originCells = {};
  for (var h = 0; h < heights.length; h++)
    for (var cx = -1; cx <= 1; cx += 2)
      for (var cz = -1; cz <= 1; cz += 2)
        originCells[Math.floor(from[0] + cx * radius) + "," +
          Math.floor(from[1] + heights[h]) + "," +
          Math.floor(from[2] + cz * radius)] = true;
  for (var i = 1; i <= steps; i++) {
    var at = add(from, mul(sub(to, from), i / steps));
    for (var y = 0; y < heights.length; y++)
      for (var x = -1; x <= 1; x += 2)
        for (var z = -1; z <= 1; z += 2) {
          var bx = Math.floor(at[0] + x * radius),
              by = Math.floor(at[1] + heights[y]),
              bz = Math.floor(at[2] + z * radius);
          var key = bx + "," + by + "," + bz;
          if (originCells[key]) continue;      // standing against a slab already
          if (seen[key] === true) return true;
          if (seen[key] === false) continue;
          var solid = safe(function(){ return api.getBlockSolidity(bx, by, bz); });
          if (typeof solid !== "boolean") {
            var block = blk(bx, by, bz);
            solid = block == null || (block !== "Air" && block !== "Water");
          }
          seen[key] = solid;
          if (solid) return true;
        }
  }
  return false;
}

/* ---------- web shooter ---------- */

function shooterFire(p, f) {
  if (lastShooter[p] != null && ticks - lastShooter[p] < CFG.shooterMinGap) return;
  lastShooter[p] = ticks;
  impulse(p, [-f.dir[0] * CFG.shooterRecoil,
    -f.dir[1] * CFG.shooterRecoil * 0.2 + 1.5,
    -f.dir[2] * CFG.shooterRecoil]);
  safe(function(){ api.shakePlayerCamera(p, CFG.shooterShake, 140); });
  var right = unit([f.dir[2], 0, -f.dir[0]]);
  for (var i = 0; i < CFG.shooterSpread; i++) {
    var off = (i - (CFG.shooterSpread - 1) / 2) * CFG.shooterCone;
    var dir = unit(add(f.dir, [right[0] * off, off * 0.6, right[2] * off]));
    if (pellets.length >= CFG.maxPellets) continue;
    pellets.push({ mesh: mesh(f.from, CFG.shooterBlock, CFG.shooterSize, p),
      tip: f.from.slice(), dir: dir, speed: CFG.shooterProjectileSpeed, age: 0 });
  }
}

/* ---------- venom fang ---------- */

function poisonHit(attacker, target) {
  if (attacker === target || !alive(target)) return;
  if (lastBlade[attacker] != null && ticks - lastBlade[attacker] < CFG.bladeMinGap) return;
  lastBlade[attacker] = ticks;
  venom[target] = { source: attacker, left: CFG.bladePoisonHits,
    next: ticks + CFG.bladePoisonEvery };
  var at = playerPos(target);
  if (at) fx(at, "bonemeal");
}

/* Native sword hits deal the damage; we only listen and mark poison. */
function bladeAttack(attacker, target, withItem) {
  if (held(attacker) !== "blade") return;
  if (withItem && withItem !== TOOLS.blade.base && withItem !== TOOLS.blade.name) return;
  poisonHit(attacker, target);
  return CFG.bladeDamage;
}
onPlayerDamagingOtherPlayer = function(attacker, target, damage, withItem) {
  return bladeAttack(attacker, target, withItem);
};
onPlayerDamagingMob = function(attacker, target, damage, withItem) {
  return bladeAttack(attacker, target, withItem);
};

function venomStep() {
  for (var id in venom) {
    var o = venom[id];
    if (!alive(id) || !alive(o.source)) { delete venom[id]; continue; }
    if (ticks < o.next) continue;
    safe(function(victim, source){ return function(){
      api.applyHealthChange(victim, -1,
        { lifeformId: source, withItem: TOOLS.blade.base }, true);
    }; }(id, o.source));
    o.left--; o.next += CFG.bladePoisonEvery;
    if (o.left <= 0) delete venom[id];
  }
}

/* ---------- impact web ---------- */

/* Two red, untethered shots — one strike each for 10 damage (both can land
 * on the same target). The aura particle fires only on a player/mob hit. */
function fireDamageWeb(p, f) {
  if (lastDamageWeb[p] != null && ticks - lastDamageWeb[p] < CFG.damageWebMinGap) return;
  if (damageShots.length + CFG.damageWebCount > CFG.damageWebMaxLive) return;
  lastDamageWeb[p] = ticks;
  var right = unit([f.dir[2], 0, -f.dir[0]]);
  if (len(right) < 0.5) right = [1, 0, 0];
  for (var i = 0; i < CFG.damageWebCount; i++) {
    var off = (i - (CFG.damageWebCount - 1) / 2) * CFG.damageWebCone;
    var dir = unit(add(f.dir, [right[0] * off, off * 0.35, right[2] * off]));
    var meshId = safe(function(){ return api.attemptCreateMeshEntity("Box", {
      width: 0.42, height: 0.42, depth: 0.42,
      diffuseColor: [222, 23, 38], emissiveColor: [70, 5, 8],
      hideDist: CFG.projectileRenderDistance }, ""); });
    if (!meshId) meshId = mesh(f.from, "Red Wool", 0.4, null);
    moveMesh(meshId, f.from);
    damageShots.push({ owner: p, mesh: meshId,
      tip: f.from.slice(), dir: dir, speed: CFG.damageWebSpeed, age: 0 });
  }
  fx(f.from, "cyanFirecrackerSmall");   // fire cue; aura is for hits only
}

function dropDamageShot(i) {
  removeMesh(damageShots[i].mesh);
  damageShots.splice(i, 1);
}

function damageWebStep(o, ids) {
  o.age++;
  var wall = ray(o.tip, o.dir, o.speed, o);
  var reach = wall ? wall.dist : o.speed;
  var closest = null;
  for (var j = 0; j < ids.length; j++) {
    var id = ids[j]; if (id === o.owner || !alive(id)) continue;
    var pos = playerPos(id); if (!pos) continue;
    var chest = add(pos, [0, 1, 0]), v = sub(chest, o.tip), t = dot(v, o.dir);
    if (t < 0 || t > reach || (closest && t >= closest.t)) continue;
    if (len(sub(v, mul(o.dir, t))) <= CFG.damageWebRadius) closest = { id: id, t: t, at: chest };
  }
  if (closest) {
    moveMesh(o.mesh, closest.at);
    safe(function(){ api.attemptApplyDamage({
      eId: o.owner, hitEId: closest.id, attemptedDmgAmt: CFG.damageWebDamage,
      withItem: TOOLS.damageWeb.base,
      attackDir: o.dir, horizontalKbMultiplier: 0.45, verticalKbMultiplier: 0.2
    }); });
    fx(closest.at, "aura");
    return true;
  }
  if (wall) { moveMesh(o.mesh, wall.anchor); return true; }
  o.tip = add(o.tip, mul(o.dir, o.speed));
  moveMesh(o.mesh, o.tip);
  return o.age >= CFG.damageWebLifeTicks;
}

/* ---------- web wings (native glider) ---------- */

/* The real Wood Hang Glider owns jumping, steering, animation and landing.
 * We only nudge its speed/gravity while it's actually engaged. */
function restoreWingOptions(p) {
  var before = wingOptions[p]; if (!before) return;
  for (var k in before) {
    if (before[k] == null) defOpt(p, k); else setOpt(p, k, before[k]);
  }
  delete wingOptions[p];
}

function wingsStep() {
  var ids = safe(function(){ return api.getPlayerIds(); }) || [];
  for (var i = 0; i < ids.length; i++) {
    var p = ids[i];
    var gliding = held(p) === "wings" &&
      safe(function(){ return api.hasEffect(p, "Gliding"); }) === true;
    if (!gliding || climbers[p]) { restoreWingOptions(p); continue; }
    if (!wingOptions[p]) {
      var speed = getOpt(p, "speedMultiplier");
      var gravity = getOpt(p, "gravityMultiplier");
      wingOptions[p] = { speedMultiplier: speed, gravityMultiplier: gravity };
      setOpt(p, "speedMultiplier",
        (typeof speed === "number" ? speed : 1) * CFG.wingSpeedMultiplier);
      setOpt(p, "gravityMultiplier",
        (typeof gravity === "number" ? gravity : 1) * CFG.wingGravityMultiplier);
    }
    protect(p);
  }
  for (var old in wingOptions) {
    var found = false;
    for (var j = 0; j < ids.length; j++) if (String(ids[j]) === old) found = true;
    if (!found) restoreWingOptions(old);
  }
}

/* ---------- wall climber ---------- */

function solidWallHit(chest, dir) {
  var hit = ray(chest, dir, CFG.climbWallReach);
  if (!hit) return null;
  var cell = hit.pos;
  return safe(function(){ return api.getBlockSolidity(cell[0], cell[1], cell[2]); }) === true ? hit : null;
}
/* Waist-height contact too, or the player crests the lip and drops back down. */
function climbWall(pos, dir) {
  return solidWallHit(add(pos, [0, 1.15, 0]), dir) ||
         solidWallHit(add(pos, [0, 0.45, 0]), dir);
}

function stopClimb(p, reason) {
  var c = climbers[p]; if (!c) return;
  delete climbers[p];
  if (reason === "top") setVel(p, c.dir[0] * 2.5, CFG.climbSpeed, c.dir[2] * 2.5);
  else setVel(p, 0, 0, 0);
  if (c.gravity == null) defOpt(p, "gravityMultiplier"); else setOpt(p, "gravityMultiplier", c.gravity);
  if (c.accel == null) defOpt(p, "airAccScale"); else setOpt(p, "airAccScale", c.accel);
  protect(p);
}

function toggleClimb(p) {
  if (climbers[p]) { stopClimb(p); return; }
  if (active[p] && active[p].kind === "slinger") {
    tell(p, "Release your web before climbing.");
    return;
  }
  var pos = playerPos(p), f = face(p);
  if (!pos || !f) return;
  var dir = unit([f.dir[0], 0, f.dir[2]]);
  if (len(dir) < 0.2 || !climbWall(pos, dir)) {
    tell(p, "Face a nearby solid wall to climb.");
    return;
  }
  restoreWingOptions(p);
  climbers[p] = { dir: dir, gravity: getOpt(p, "gravityMultiplier"), accel: getOpt(p, "airAccScale") };
  setOpt(p, "gravityMultiplier", 0);
  setOpt(p, "airAccScale", 0);
  setVel(p, 0, CFG.climbSpeed, 0);
}

function climbStep() {
  for (var p in climbers) {
    if (!alive(p)) { stopClimb(p); continue; }
    var pos = playerPos(p), dir = climbers[p].dir;
    if (!pos) { stopClimb(p); continue; }
    if (!climbWall(pos, dir)) { stopClimb(p, "top"); continue; }
    if (railBlocked(pos, add(pos, [0, CFG.climbSpeed / 20, 0]))) {
      stopClimb(p); continue;   // overhead obstruction
    }
    setVel(p, 0, CFG.climbSpeed, 0);
    protect(p);
  }
}

/* ---------- webheart catalyst ---------- */

function healCeiling(p) {
  var max = getOpt(p, "maxHealth");
  return typeof max === "number" && isFinite(max) && max > 0 ? max : CFG.healFullHealth;
}
function healAmount(p, amount) {
  var hp = safe(function(){ return api.getHealth(p); });
  if (typeof hp !== "number" || !isFinite(hp)) return 0;
  var diff = Math.max(0, Math.min(amount, healCeiling(p) - hp));
  if (!diff) return 0;
  var ok = safe(function(){ return api.applyHealthChange(p, diff); });
  return ok === false ? 0 : diff;
}

function stopHealing(p) {
  var h = healing[p]; if (!h) return;
  for (var i = 0; i < h.orbs.length; i++) removeMesh(h.orbs[i]);
  delete healing[p];
}

function useHealing(p) {
  if (!alive(p)) return;
  var hp = safe(function(){ return api.getHealth(p); });
  if (typeof hp !== "number" || !isFinite(hp)) return;
  if (hp >= healCeiling(p)) { tell(p, "Webheart is already full."); return; }
  if (lastHeal[p] != null && ticks - lastHeal[p] < CFG.healCooldownTicks) {
    var seconds = Math.ceil((CFG.healCooldownTicks - (ticks - lastHeal[p])) / 20);
    tell(p, "Webheart recharging: " + seconds + "s");
    return;
  }
  if (!healAmount(p, CFG.healInstant)) return;
  lastHeal[p] = ticks;
  stopHealing(p);
  var orbs = [];
  for (var i = 0; i < 2; i++) {
    var id = safe(function(colour){ return function(){
      return api.attemptCreateMeshEntity("Box", {
        width: 0.22, height: 0.22, depth: 0.22,
        diffuseColor: colour, emissiveColor: colour, hideDist: 60 }, "");
    }; }(i ? [110, 255, 210] : [30, 200, 255]));
    if (id) orbs.push(id);
  }
  healing[p] = { orbs: orbs, left: CFG.healPulses,
    next: ticks + CFG.healPulseEvery, start: ticks };
  var pos = playerPos(p);
  if (pos) { fx(add(pos, [0, 1.2, 0]), "heart"); fx(add(pos, [0, 1.2, 0]), "whiteFirecrackerSmall"); }
  play(p, "magicAccent1", 0.55, 1.3);
}

function healingStep() {
  for (var p in healing) {
    var h = healing[p];
    if (!alive(p)) { stopHealing(p); continue; }
    var pos = playerPos(p);
    if (pos) for (var i = 0; i < h.orbs.length; i++) {
      var a = (ticks - h.start) * 0.3 + i * Math.PI;
      moveMesh(h.orbs[i], [pos[0] + Math.cos(a) * 0.65,
        pos[1] + 1.3 + Math.sin(a * 2) * 0.18,
        pos[2] + Math.sin(a) * 0.65]);
    }
    if (ticks < h.next) continue;
    healAmount(p, CFG.healPulse);
    if (pos) fx(add(pos, [0, 1, 0]), "heart");
    h.left--; h.next += CFG.healPulseEvery;
    if (h.left <= 0) { stopHealing(p); play(p, "exp_collect", 0.55, 1.3); }
  }
}

/* ---------- cobweb splatter ---------- */

function splat(hit) {
  var n = hit.normal, base = add(hit.pos, n);   // open air in front of the face
  var a, b;
  if (n[0])      { a = [0, 1, 0]; b = [0, 0, 1]; }
  else if (n[2]) { a = [1, 0, 0]; b = [0, 1, 0]; }
  else           { a = [1, 0, 0]; b = [0, 0, 1]; }
  var first = [base], corners = [];
  for (var s = -1; s <= 1; s += 2) {
    first.push(add(base, mul(a, s)), add(base, mul(b, s)));
    for (var t = -1; t <= 1; t += 2) corners.push(add(add(base, mul(a, s)), mul(b, t)));
  }
  bursts.push({ at: ticks, delay: 0, spots: first });
  bursts.push({ at: ticks, delay: 1, spots: corners });
}

function putCobweb(pos) {
  if (cobwebs.length >= CFG.maxLiveCobwebs) return;
  var x = pos[0], y = pos[1], z = pos[2];
  if (blk(x, y, z) !== "Air") return;
  safe(function(){ api.setBlock(x, y, z, CFG.cobwebBlock); });
  if (blk(x, y, z) === CFG.cobwebBlock) cobwebs.push({ pos: pos, at: ticks });
}

/* ---------- tool router ---------- */

function fire(p, k) {
  if (k === "climb") {
    if (lastClimbInput[p] != null && ticks - lastClimbInput[p] < 2) return;
    lastClimbInput[p] = ticks;
    toggleClimb(p); return;
  }
  if (k === "wings") return;   // native item: hold while airborne
  if (k === "heal") { useHealing(p); return; }
  if (k === "blade") return;   // native left-click combat

  // Touchscreen and alt-action can report the same tap; don't let the
  // duplicate detach the web we just fired.
  if (k === "slinger") {
    if (lastSlingerInput[p] != null && ticks - lastSlingerInput[p] < 2) return;
    lastSlingerInput[p] = ticks;
    if (climbers[p]) stopClimb(p);
    restoreWingOptions(p);
  }
  if (active[p]) {
    if (active[p].kind !== "slinger") play(p, CFG.detachSound, 0.4, 1.5);
    detach(p); return;
  }
  var f = face(p); if (!f) return;
  if (k === "lasso" && lastLasso[p] != null && ticks - lastLasso[p] < CFG.lassoCooldown) return;
  if (k === "shooter" && lastShooter[p] != null && ticks - lastShooter[p] < CFG.shooterMinGap) return;
  play(p, CFG.shootSound, k === "slinger" ? 0.23 : 0.45, 1.7);
  if (k === "shooter") { shooterFire(p, f); return; }
  if (k === "damageWeb") { fireDamageWeb(p, f); return; }
  if (k === "lasso") {
    lastLasso[p] = ticks;
    var target = lassoTarget(p, f); if (!target) return;
    active[p] = { kind: k, victim: target.id,
      mesh: mesh(f.from, CFG.lassoBlock, CFG.lassoSize, p),
      from: f.from, to: target.chest, flightTick: 0, flightTotal: CFG.shotFlight,
      phase: "flight", age: 0 };
    return;
  }
  // Fire even at empty sky — the moving tip finds its own first hit.
  active[p] = { kind: k, mesh: mesh(f.from, CFG.slingerBlock, CFG.slingerProjectileSize, p),
    tip: f.from.slice(), dir: f.dir, speed: CFG.projectileSpeed,
    phase: "projectile", age: 0 };
}

function land(p, w) {
  if (w.kind === "slinger") {
    var pos = playerPos(p);
    if (!pos) { detach(p); return; }
    var chest = add(pos, [0, 1.15, 0]);
    if (len(sub(w.anchor, chest)) <= CFG.minAnchorDist) {
      tell(p, "Web hit too close to reel.");
      detach(p); return;
    }
    w.originDir = unit(sub(w.anchor, chest));
    w.travelDir = w.originDir;
    w.age = 0;
    shrinkWeb(p, w);
    webAirControl(p, w);
    protect(p);   // the reel starts next tick at a clean 15 blocks/s
  } else {
    if (!alive(w.victim)) { detach(p); return; }
    if (active[w.victim] && active[w.victim].kind === "slinger")
      detach(w.victim, "cleanup");
    stopClimb(w.victim);
    restoreWingOptions(w.victim);   // the pull owns target velocity now
    play(p, CFG.splatSound, 0.6, 1.05);
  }
  w.phase = "attached";
}

/* ---------- spawn armor ---------- */

/* Real colored wood armor in the equipment slots — helmet, chestplate,
 * gauntlets, leggings, boots. */
var SPAWN_ARMOR = [
  [46, "Red Wood Helmet"],
  [47, "Red Wood Chestplate"],
  [48, "Blue Wood Gauntlets"],
  [49, "Blue Wood Leggings"],
  [50, "Red Wood Boots"]
];

function equipSpawnArmor(p) {
  for (var i = 0; i < SPAWN_ARMOR.length; i++) {
    var slot = SPAWN_ARMOR[i][0], name = SPAWN_ARMOR[i][1];
    var current = slotItem(p, slot);
    if (current && current.name === name) continue;
    if (current && current.name !== "Air") {
      // Hand the replaced gear back first; if there's no room, keep it
      // on the player instead of deleting it.
      var amount = current.amount || 1;
      var given = safe(function(){ return api.giveItem(p, current.name, amount, current.attributes); });
      if (typeof given !== "number" || given < amount) {
        tell(p, "Make inventory space to receive your old armor before the spawn set replaces it.");
        continue;
      }
    }
    safe(function(){ api.setItemSlot(p, slot, name, null); });
  }
}

function showSpawnBanner(p) {
  safe(function(){ api.sendTopRightHelper(p, "heart",
    "Every time you play, you brighten the creator's day. Thank you for being here. ♥",
    { duration: 10, width: 480, height: 120, color: "rgb(38, 21, 42)",
      iconSizeMult: 3, textAndIconColor: "#ffe9f3", fontSize: "16px" }); });
}

/* ---------- events ---------- */

/* RespawnRequest fires before the game's own inventory reset, so the
 * armor equip is deferred a few ticks. */
onRespawnRequest = function(p) {
  pendingRespawns[p] = { ready: ticks + CFG.spawnArmorDelayTicks, until: ticks + 400 };
};

onPlayerJoin = function(p) {
  migrateOldTools(p);
  ensureTools(p);
  safe(function(){ api.setClientOption(p, "touchscreenActionButton", "USE"); });
  clearLegacySuit(p);
  equipSpawnArmor(p);
  showSpawnBanner(p);
  tell(p,
    "Slinger: smooth ~15-block/s pull; a missed web returns in 2s. " +
    "Shooter: slowing cobwebs. Lasso: pull players. " +
    "Venom Fang: poison sword. Impact Web: two red 10-damage webs. " +
    "Web Wings: hold the wood glider to glide. Wall Climber (Leather): right-click a wall. " +
    "Webheart: +20 now, then three +5 pulses if still hurt.");
};

onPlayerLeave = function(p) {
  detach(p, "cleanup");
  for (var q in active) if (active[q].victim === p) detach(q);
  for (var i = returning.length - 1; i >= 0; i--) if (returning[i].owner === p) {
    removeMesh(returning[i].mesh); returning.splice(i, 1);
  }
  for (var j = damageShots.length - 1; j >= 0; j--)
    if (damageShots[j].owner === p) dropDamageShot(j);
  delete venom[p];
  for (var v in venom) if (venom[v].source === p) delete venom[v];
  stopClimb(p); restoreWingOptions(p); delete lastClimbInput[p];
  stopHealing(p); delete lastHeal[p];
  delete lastShooter[p]; delete lastLasso[p];
  delete lastDamageWeb[p]; delete lastBlade[p];
  delete lastSlingerInput[p]; delete pendingRespawns[p];
};

onClose = function() {
  for (var p in active) detach(p, "cleanup");
  for (var i = 0; i < returning.length; i++) removeMesh(returning[i].mesh);
  for (var j = 0; j < pellets.length; j++) removeMesh(pellets[j].mesh);
  for (var n = damageShots.length - 1; n >= 0; n--) dropDamageShot(n);
  for (var h in healing) stopHealing(h);
  for (var c in climbers) stopClimb(c);
  for (var w in wingOptions) restoreWingOptions(w);
};

onPlayerAttemptAltAction = function(p) {
  var k = held(p); if (!k || k === "blade" || k === "wings") return;
  fire(p, k);
  return "preventAction";
};

onTouchscreenActionButton = function(p, down) {
  if (down) { var k = held(p); if (k && k !== "blade" && k !== "wings") fire(p, k); }
};

/* ---------- legacy suit cleanup ---------- */

var OLD_SUIT_NODES = ["HeadMesh", "TorsoNode", "ArmRightMesh", "ArmLeftMesh",
  "LegRightMesh", "LegLeftMesh"];

function clearLegacySuit(p) {
  for (var i = 0; i < OLD_SUIT_NODES.length; i++)
    safe(function(n){ return function(){ api.updateEntityNodeMeshAttachment(p, n, null); }; }(OLD_SUIT_NODES[i]));
  var old = safe(function(){ return api.getPlayerDbValue(p, CFG.oldSkinKey); });
  if (old != null && old !== "" && +old >= 0 && +old <= 4)
    safe(function(){ api.removeAppliedSkin(p); });
  safe(function(){ api.setPlayerDbValue(p, CFG.oldSkinKey, null); });
}

/* ---------- main tick ---------- */

tick = function() {
  ticks++;

  for (var spawned in pendingRespawns) {
    var pending = pendingRespawns[spawned];
    if (ticks > pending.until) { delete pendingRespawns[spawned]; continue; }
    if (ticks < pending.ready || !alive(spawned)) continue;
    var hp = safe(function(){ return api.getHealth(spawned); });
    if (typeof hp === "number" && hp <= 0) continue;
    equipSpawnArmor(spawned);
    ensureTools(spawned);
    showSpawnBanner(spawned);
    delete pendingRespawns[spawned];
  }

  for (var p in active) {
    var w = active[p];
    if (!alive(p)) { detach(p, "cleanup"); continue; }
    if (w.phase === "projectile") {
      var hit = stepProjectile(w);
      if (hit) {
        var me = playerPos(p);
        if (!me) { detach(p); continue; }
        if (len(sub(hit.anchor, add(me, [0, 1.15, 0]))) < CFG.minAnchorDist) {
          tell(p, "Web hit too close to pull you. Aim farther away.");
          detach(p); continue;
        }
        w.anchor = hit.anchor; w.block = hit.pos; w.normal = hit.normal;
        land(p, w);
        if (active[p] === w && w.phase === "attached") slingerTick(p, w);
      } else if (w.age >= CFG.projectileLifeTicks) {
        if (w.unloaded) tell(p, "That terrain was not loaded; move closer to attach a web there.");
        startReturn(p, w);
      }
    } else if (w.phase === "flight") {
      if (flight(w)) land(p, w);
    } else if (w.kind === "slinger") slingerTick(p, w);
    else lassoTick(p, w);
  }

  for (var ri = returning.length - 1; ri >= 0; ri--) {
    if (returnStep(returning[ri])) {
      removeMesh(returning[ri].mesh); returning.splice(ri, 1);
    }
  }

  for (var i = pellets.length - 1; i >= 0; i--) {
    var pellet = pellets[i], impact = stepProjectile(pellet);
    if (impact) {
      safe(function(at){ return function(){ api.broadcastSound(
        CFG.splatSound, 0.7, 0.8,
        { playerIdOrPos: at, maxHearDist: 30, refDistance: 10 }); }; }(impact.anchor));
      fx(impact.anchor, "bonemeal");
      splat(impact);
    }
    if (impact || pellet.age >= CFG.shooterProjectileTicks) {
      removeMesh(pellet.mesh); pellets.splice(i, 1);
    }
  }

  for (var b = bursts.length - 1; b >= 0; b--) {
    if (ticks - bursts[b].at < bursts[b].delay) continue;
    for (var s = 0; s < bursts[b].spots.length; s++) putCobweb(bursts[b].spots[s]);
    bursts.splice(b, 1);
  }

  for (var c = cobwebs.length - 1; c >= 0; c--) {
    var cw = cobwebs[c];
    if (ticks - cw.at < CFG.cobwebLifetimeTicks) continue;
    cobwebs.splice(c, 1);
    var a = cw.pos;
    if (blk(a[0], a[1], a[2]) === CFG.cobwebBlock)
      safe(function(){ api.setBlock(a[0], a[1], a[2], "Air"); });
  }

  if (damageShots.length) {
    var players = safe(function(){ return api.getPlayerIds(); }) || [];
    var mobs = safe(function(){ return api.getMobIds(); }) || [];
    var targets = players.concat(mobs);
    for (var di = damageShots.length - 1; di >= 0; di--)
      if (damageWebStep(damageShots[di], targets)) dropDamageShot(di);
  }

  venomStep();
  healingStep();
  climbStep();
  wingsStep();

  if (CFG.refillEveryTicks > 0 && ticks % CFG.refillEveryTicks === 0) {
    var ids = safe(function(){ return api.getPlayerIds(); }) || [];
    for (var z = 0; z < ids.length; z++) ensureTools(ids[z]);
  }
};

/* Paste-safe: equip anyone already online; ownsTool prevents duplicates
 * when this file replaces a running script. */
var alreadyHere = safe(function(){ return api.getPlayerIds(); }) || [];
for (var existing = 0; existing < alreadyHere.length; existing++)
  onPlayerJoin(alreadyHere[existing]);



