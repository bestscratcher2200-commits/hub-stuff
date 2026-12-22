/* ============================================================
 * PEEKABOO — M0.2 — SINGLE FILE WORLD CODE
 * Paste this entire file into your world's Code area.
 *
 * M0.2 vs M0.1:
 *  - mesh: REAL skin (skin_1_3) — body actually renders now;
 *    sockets mask the painted eyes, grin sits on the face
 *  - battery% now DRIVES visible range (display = reality)
 *  - dead-battery message loop fixed (was spamming "the light
 *    dies" every 2s while holding an empty light)
 *  - Mining Helmet supported: steady inbuilt light, no drain
 *  - lethal blow: applyHealthChange(-99999) — setHealth(0) was
 *    a no-op; 3rd hit now really kills
 *  - taunts: 20s→7s cooldowns, idle filler 35%→15%, and
 *    "check the chat. now." now ACTUALLY posts the follow-up
 *  - PRESENCE layer (Herobrine mechanics): leaves vanish,
 *    torches snuff out, footsteps behind you — silent, rare,
 *    blocks restore themselves after 25s
 *
 * Commands:  /grin  /grinoff  /flash  /admin
 * Enable "Enable Lighting" in Graphics for beams to render.
 * ============================================================ */

/* ---------- shared helpers ---------- */
function safe(f) { try { return f(); } catch (e) { return null; } }
/* giveItem returns the amount added — 0 means it FAILED silently
 * (bad name / bad attributes). Always check and fall back. */
function giveItemSafe(pp, nm, amt, attrs) {
  var ok = 0;
  if (attrs) {
    /* attrs are REQUIRED (totem / scare-coin / gibberish names) — never
     * fall back to a nameless item that pretends to succeed; callers
     * refund on0. */
    try { ok = api.giveItem(pp, nm, amt, attrs) || 0; } catch (e1) {}
    return ok;
  }
  try { ok = api.giveItem(pp, nm, amt) || 0; } catch (e2) {}
  return ok;
}
/* SCARE COINS — vendor currency. Pebble base (STACKS), renamed via
 * customDisplayName; only coins named "Scare Coin" ever count or spend
 * (a plain building pebble is never touched — user's complaint). */
var coinHintAt = {};
function isCoin(it) {
  if (!it) return false;
  /* Count plain "Gold Coin" stacks too — if the custom-name attrs ever
   * fail to attach, the item still counts (user: "can't buy anything"). */
  if (it.name === "Gold Coin" || it.name === "Scare Coin" || it.name === "Scare Token")
    return true;
  var cd = it.attributes && it.attributes.customDisplayName;
  return cd === "Scare Coin" || cd === "Scare Token";   // any base, incl. legacy
}
function scareTokens(p, n, quiet) {
  if (!p || !n) return 0;
  var ok = giveItemSafe(p, "Gold Coin", n,
    { customDisplayName: "Scare Coin" });
  if (ok) {
    if (!quiet) tauntSend(p, "+" + n + " scare tokens", ICONS.event);
    if (!coinHintAt[p]) {
      coinHintAt[p] = 1;
      fxTestAt(1500, function () {
        tauntSend(p, "press B \u2014 or hold a coin + right-click \u2014 for the vendor.", ICONS.event);
      });
    }
  }
  return ok;
}
function tokenCount(p) {
  var n = 0;
  for (var i = 0; i < 45; i++) {
    var it = safe(function () { return api.getItemSlot(p, i); });
    if (isCoin(it)) n += it.amount || 1;
  }
  return n;
}
function freeSlots(p) {
  var nF = 0;
  for (var iF = 0; iF < 45; iF++) {
    var itF = safe(function () { return api.getItemSlot(p, iF); });
    if (!itF) nF++;
  }
  return nF;
}
function takeTokens(p, price) {
  var left = price;
  for (var i = 0; i < 45 && left > 0; i++) {
    var it = safe(function () { return api.getItemSlot(p, i); });
    if (!isCoin(it)) continue;
    var amt = it.amount || 1;
    var take = Math.min(amt, left);
    var rest = amt - take;
    if (rest <= 0) safe(function () { api.setItemSlot(p, i, "Air"); });
    else safe(function () { api.setItemSlot(p, i, it.name, rest, it.attributes); });
    left -= take;
  }
  return price - left;
}
/* Killfeed milestone line for the grin fight. */
/* SKY COPY (user: "double worlds... one in the sky" — Inception).
 * During THE ROT a dead island of YOUR world hangs overhead, slowly
 * orbiting, with your clone standing on it looking down. */
/* R54 (#6): flying death texts — many of them, rising out of the
 * ground saying "you did this" and its family. they write, they drift,
 * they vanish. no damage, no death, nothing to respawn from. */
function buildDeathTexts(p) {
  var posT = playerPos(p);
  if (!posT) return;
  var linesT = ["you did this.", "you did this.", "you did this to them.",
    "still your fault.", "they waited for you.", "count them again.",
    "one is missing.", "you left them here.", "this is on you.",
    "you did this.", "nobody counted you.", "you shouldn't have looked.",
    "you did this.", "it's all still your fault."];
  for (var iT = 0; iT < linesT.length; iT++) {
    (function (idx, txt) {
      fxTestAt(400 + idx * 680 + Math.random() * 300, function () {
        if (!hallu) return;
        var ppT = playerPos(p);
        if (!ppT) return;
        var aT = Math.random() * Math.PI * 2;
        var rT = 2.6 + Math.random() * 3.2;
        var xT = ppT[0] + Math.cos(aT) * rT;
        var zT = ppT[2] + Math.sin(aT) * rT;
        var yT = ppT[1] + 1.4 + Math.random() * 2.0;
        var eT = safe(function () { return api.attemptCreateMeshEntity("Box", {
          width: 0.02, height: 0.02, depth: 0.02, diffuseColor: [0, 0, 0]
        }, ""); });
        if (!eT) return;
        safe(function () { api.setPosition(eT, xT, yT, zT); });
        safe(function () { api.setTargetedPlayerSettingForEveryone(eT, "nameTagInfo", {
          backgroundColor: "transparent",
          content: [{ str: txt, style: { color: "#ff5555", colour: "#ff5555" } }]
        }, true); });
        if (!hallu.meshes) hallu.meshes = [];
        hallu.meshes.push(eT);
        fxTestAt(900, function () {
          if (hallu) safe(function () { api.setPosition(eT, xT, yT + 0.9, zT); });
        });
        fxTestAt(1800, function () {
          if (hallu) safe(function () { api.setPosition(eT, xT, yT + 1.8, zT); });
        });
        fxTestAt(3000, function () {
          safe(function () { api.deleteMeshEntity(eT); });
        });
      });
    })(iT, linesT[iT]);
  }
}
/* COPY WORLD v2 (R53): rings the player with twenty of their own.
 * Each one lunges in halfway on a staggered timer, screams, then pops
 * out of existence with a red flash — jumpscare storm, all tracked in
 * R.swarm so halluEnd can sweep stragglers. */
function buildCloneSwarm(p, R) {
  var pos = playerPos(p);
  if (!pos) return;
  var made = [];
  for (var iS = 0; iS < 20; iS++) {
    var aS = (iS / 20) * 6.2832 + (Math.random() - 0.5) * 0.3;
    var rS = 3.4 + Math.random() * 3.6;
    var sxS = pos[0] + Math.cos(aS) * rS;
    var szS = pos[2] + Math.sin(aS) * rS;
    var syS = groundYAny(Math.floor(sxS), Math.floor(szS), pos[1]);
    if (syS == null) syS = Math.floor(pos[1]);
    var mS = spawnClone([sxS + 0.5, syS, szS + 0.5], p, "");
    if (!mS) continue;
    (function (mmS) {
      safe(function () { api.setTargetedPlayerSettingForEveryone(mmS, "nameTagInfo", {
        backgroundColor: "transparent", content: []
      }, true); });
    })(mS);
    galleryIdle(mS);
    made.push({ m: mS, x: sxS + 0.5, y: syS, z: szS + 0.5 });
  }
  R.swarm = made;
  if (!made.length) return;
  soundTry(p, ["cryptWhoosh", "horrorMaleDrone"], 0.85, 0.9);
  dlg(p, "count them. there's twenty of you.", 5500, "dark");
  for (var jS = 0; jS < made.length; jS++) {
    (function (cS, kS) {
      /* LUNGE — rush two thirds of the way in, face you, scream. */
      fxTestAt(1300 + kS * 170 + Math.random() * 450, function () {
        var ppS = playerPos(p);
        if (!ppS) return;
        var lxS = cS.x + (ppS[0] - cS.x) * 0.66;
        var lzS = cS.z + (ppS[2] - cS.z) * 0.66;
        safe(function () { api.setPosition(cS.m, lxS, cS.y, lzS); });
        safe(function () { api.setEntityHeading(cS.m, Math.atan2(ppS[0] - lxS, ppS[2] - lzS)); });
        soundTry(p, ["suspenseRiser", "stalkerAttack1"], 0.7, kS % 2 ? 1.2 : 0.85);
        fxTint(p, [0.4, 0.02, 0.02, 0.28], 200);
      });
      /* VANISH — pop out with a red flash and a line that stings. */
      fxTestAt(2500 + kS * 210 + Math.random() * 650, function () {
        safe(function () { api.deleteMeshEntity(cS.m); });
        soundTry(p, ["horrorFright", "hit1"], 0.6, kS % 2 ? 1.1 : 0.8);
        fxTint(p, [0.5, 0.02, 0.02, 0.38], 240);
        if (kS % 6 === 0)
          safe(function () { api.broadcastMessage(
            ["one less.", "don't count them.", "it was you."][kS % 3], { color: "red" }); });
      });
    })(made[jS], jS);
  }
}
function buildSkyCopy(p, R) {
  R.sky = { parts: [], ang: 0, lastT: now() };
  var bY = R.cy + 26;
  function mkBox(w, h, d, col, lx, ly, lz) {
    var m = safe(function () { return api.attemptCreateMeshEntity("Box", {
      width: w, height: h, depth: d, diffuseColor: col,
      backFaceCulling: true }); });
    if (!m) return;
    safe(function () { api.setPosition(m, R.cx + lx, bY + ly, R.cz + lz); });
    R.sky.parts.push([m, lx, ly, lz, 0]);
    if (hallu && hallu.meshes) hallu.meshes.push(m);
  }
  /* dead ground slab */
  mkBox(16, 1.4, 16, [44, 36, 28], 0, 0, 0);
  /* bare trunks + one dead branch each (LEAVES NEVER — it's the copy) */
  var tr = [[-5, -5], [4, -4], [-4, 5], [5, 4], [0, 0]];
  for (var iT = 0; iT < tr.length; iT++) {
    var hT = 5 + ((Math.random() * 4) | 0);
    mkBox(0.8, hT, 0.8, [30, 24, 18], tr[iT][0], 0.7 + hT / 2, tr[iT][1]);
    mkBox(2.6, 0.5, 0.6, [30, 24, 18], tr[iT][0] + 1.1, 0.7 + hT * 0.75, tr[iT][1]);
  }
  /* YOUR COPY, standing at the edge, looking down at you */
  var clnS = spawnClone([R.cx + 3, bY + 0.7, R.cz + 3], p, "");
  if (clnS) {
    R.sky.parts.push([clnS, 3, 0.7, 3, 1]);
    if (hallu && hallu.meshes) hallu.meshes.push(clnS);
    galleryIdle(clnS);
  }
  soundTry(p, ["suspenseRiser", "cryptWhoosh"], 0.8, 0.85);
  dlg(p, "look up. it's copying you.", 5000, "dark");
}
function orbitSky(R) {
  var sO = R.sky;
  if (!sO || !sO.parts.length) return;
  var tO = now();
  var dtO = Math.min(50, tO - (sO.lastT || tO));
  sO.lastT = tO;
  sO.ang += dtO * 0.00016;                 // full lap ~39s
  var ca = Math.cos(sO.ang), sa = Math.sin(sO.ang);
  for (var iO = 0; iO < sO.parts.length; iO++) {
    var pr = sO.parts[iO];
    var rx = pr[1] * ca - pr[3] * sa;
    var rz = pr[1] * sa + pr[3] * ca;
    (function (idO, axO, ayO, azO, isC) {
      safe(function () { api.setPosition(idO, R.cx + axO, R.cy + 26 + ayO, R.cz + azO); });
      if (isC) safe(function () { api.setEntityHeading(idO, Math.atan2(-axO, -azO)); });
    })(pr[0], rx, pr[2], rz, pr[4]);
  }
}

function killMile(text) {
  safe(function () { api.addCustomKillfeedMessage(
    { name: "Null", colour: "#ff2b2b" },
    { name: text, colour: "#c8d0dc" }, "Flashlight"); });
}
function now() { return Date.now(); }

/* PASSIVE MOB MUTE (user: cows/pigs sound goofy) — engine idle + hurt
 * sounds off for every calm animal. Only the fog makes noise now. */
(function () {
  var calm = ["Cow", "Pig", "Sheep", "Chicken", "Goat", "Horse", "Camel",
              "Rabbit", "Deer", "Villager", "Donkey", "Mooshroom"];
  for (var iC = 0; iC < calm.length; iC++) {
    (function (mt) {
      safe(function () { api.setDefaultMobSetting(mt, "idleSound", null); });
      safe(function () { api.setDefaultMobSetting(mt, "hurtSound", null); });
    })(calm[iC]);
  }
})();

/* ============================================================
 * LIGHT — Flashlight (hand, battery) + Mining Helmet (steady)
 * ============================================================ */

var NIGHT_FOG = "#1e2634";   // VISIBLE wall vs near-black sky
var DARK_RANGE = 13;
var LIT_RANGE = 46;
var HELM_RANGE = 30;       // mining helmet: steady, no drain
var players = {};          // id -> { flickerUntil, fogMode, hits, safePos }

function opt(p, k, v) { safe(function () { api.setClientOption(p, k, v); }); }

function heldItemName(p) {
  var i = safe(function () { return api.getSelectedInventorySlotI(p); });
  var item = i == null ? null : safe(function () { return api.getItemSlot(p, i); });
  if (!item) item = safe(function () { return api.getHeldItem(p); });
  if (!item) return null;
  if (item.name === "Flashlight") return "Flashlight";
  if (item.attributes && item.attributes.customDisplayName === "Flashlight") return "Flashlight";
  return item.name || null;
}

function flashlightHeld(p) { return heldItemName(p) === "Flashlight"; }

/* custom-item helpers (round-21): display name of HELD item, inventory
 * find, consume-one — all attribute-precise. */
function heldDisplay(p) {
  var i = safe(function () { return api.getSelectedInventorySlotI(p); });
  var it = i == null ? null : safe(function () { return api.getItemSlot(p, i); });
  if (!it) it = safe(function () { return api.getHeldItem(p); });
  if (!it) return "";
  return (it.attributes && it.attributes.customDisplayName) || it.name || "";
}
function hasCustomItem(p, nm) {
  for (var i = 0; i < 45; i++) {
    var it = safe(function () { return api.getItemSlot(p, i); });
    if (it && it.attributes && it.attributes.customDisplayName === nm) return true;
  }
  return false;
}
function takeCustomItem(p, nm) {
  for (var i = 0; i < 45; i++) {
    var it = safe(function () { return api.getItemSlot(p, i); });
    if (!it || !it.attributes || it.attributes.customDisplayName !== nm) continue;
    var amt = it.amount || 1;
    if (amt <= 1) { safe(function () { api.setItemSlot(p, i, "Air"); }); return true; }
    safe(function () { api.setItemSlot(p, i, it.name, amt - 1, it.attributes); });
    return true;
  }
  return false;
}

function hasHelm(p) {
  var n = safe(function () { return api.getInventoryItemAmount(p, "Mining Helmet"); });
  return !!n && n > 0;
}

/* Flashlight = constant full range. Battery system deleted. */
function beamRange(p) {
  if (flashlightHeld(p)) return LIT_RANGE;
  if (hasHelm(p)) return HELM_RANGE;
  return DARK_RANGE;
}

function lightApply(p) {
  var s = players[p];
  if (!s) return;
  if (fogTestLock) return;   // FX test owns fog for its duration
  var dark = s.flickerUntil > now();
  if (s.fogMode === "clear") {
    /* explicit CLEAR — no reliance on defaults (user: fog doesn't work) */
    opt(p, "lightingOverride", true);
    opt(p, "fogOnSkybox", false);
    opt(p, "fogBlockDistanceOverride", 512);
    opt(p, "fogChunkDistanceOverride", 512);
    opt(p, "fogColourOverride", "#b9c6dd");
    opt(p, "skyLightColourOverride", "#9fb2d8");
    opt(p, "ambientLightColourOverride", "#7c8db0");
    opt(p, "minChunkAddDist", [4, 4]);
    return;
  }
  /* FOG v4 (user: "fog is too much now, total darkness — dont want
   * that"). Visible moderate fog (solid at 30 blocks) + a LIFTED
   * dark world you can still see. minChunkAddDist [4,4] pins a
   * 64m loaded-chunk floor so fog can never starve loading again. */
  opt(p, "lightingOverride", true);
  opt(p, "fogOnSkybox", true);
  opt(p, "fogBlockDistanceOverride", 30);
  opt(p, "fogChunkDistanceOverride", null);
  opt(p, "minChunkAddDist", [4, 4]);
  if (s.fogMode === "deep") {
    /* explicit DEEP — wall of night, sky swallowed */
    opt(p, "lightingOverride", true);
    opt(p, "fogOnSkybox", true);
    opt(p, "fogBlockDistanceOverride", 15);
    opt(p, "fogChunkDistanceOverride", null);
    opt(p, "minChunkAddDist", [4, 4]);
    opt(p, "skyLightColourOverride", "#1a1f30");
    opt(p, "ambientLightColourOverride", "#0d1017");
    opt(p, "fogColourOverride", "#0e1119");
    return;
  }
  if (dark) {
    /* flicker = lightning: sky light flashes UP, fog lifts */
    opt(p, "skyLightColourOverride", "#5a6480");
    opt(p, "ambientLightColourOverride", "#1d2333");
    opt(p, "fogColourOverride", "#3a4358");
  } else {
    var lit = (beamRange(p) - DARK_RANGE) / (LIT_RANGE - DARK_RANGE);
    if (!(lit > 0)) lit = 0;
    if (lit > 1) lit = 1;
    /* FOG CYCLE (user): ~10min breathing sine — opens at15% deep,
     * builds to full deep, then back down. Smooth, never abrupt. */
    /* FULL VISIBLE SWEEP (user: "can't see clear→deep"): fog wall
     * travels 70 → 14 blocks and the palette dives to near-black
     * across the10-minute cycle, then back up. */
    var fmix = 0.5 - 0.5 * Math.cos(
      ((((now() - (fogEpoch || now())) % 600000) / 600000) * Math.PI * 2));
    /* DAY/NIGHT (user: "the cycle doesn't work ...80% too dark"): the
     * light phase is READABLE moonlit grey, and the dark phase only
     * owns the top third of the sweep. Events keep their own deep dark. */
    /* 70% NIGHT / 30% day (user #6): clear 20% darker, night 15% darker
     * than before — one dim factor slides with the night amount. */
    var dk = fmix > 0.21 ? (fmix - 0.21) / 0.79 : 0;
    var dim = 0.8 + 0.05 * dk;   /* clear (day) ×0.80, night ×0.85 */
    var h2 = function (v) {
      var h3 = Math.max(0, Math.min(255, Math.round(v))).toString(16);
      return h3.length < 2 ? "0" + h3 : h3;
    };
    opt(p, "skyLightColourOverride", "#" +
      h2((150 + lit * 45 - dk * 110) * dim) + h2((158 + lit * 47 - dk * 112) * dim) +
      h2((178 + lit * 52 - dk * 114) * dim));
    opt(p, "ambientLightColourOverride", "#" +
      h2((96 + lit * 26 - dk * 62) * dim) + h2((100 + lit * 28 - dk * 62) * dim) +
      h2((118 + lit * 30 - dk * 66) * dim));
    opt(p, "fogColourOverride", "#" +
      h2((138 - dk * 104) * dim) + h2((146 - dk * 106) * dim) + h2((166 - dk * 112) * dim));
    opt(p, "fogBlockDistanceOverride", Math.round(66 - 49 * dk));
  }
}

/* ---------- screen FX (official client options) ----------
 * cameraTint = RGBA wash over the whole screen
 * cameraRoll = camera tilt (radians), transitioned smoothly
 * Queues restore to null/0 after the duration — bounded. */
var fxTintQueue = [];   // { p, at }
var fxRollQueue = [];   // { p, at }
var fxTests = [];       // staged FX-test steps { at, run }
var fogTestLock = false; // while true, lightApply leaves fog alone

function fxTestAt(ms, fn) { fxTests.push({ at: now() + ms, run: fn }); }

function fxTint(p, rgba, ms) {
  safe(function () { api.setClientOption(p, "cameraTint", rgba); });
  fxTintQueue.push({ p: p, at: now() + ms });
}
var blinkHold = {};   // per player: blackout window — never eat ANOTHER player's blink
function fxRoll(p, rad, ms, blink) {
  if (blink) {
    /* BLINK THEN TURN (user #1): screen goes black, the world snaps
     * while nothing is visible — you only ever see the result. */
    blinkHold[p] = now() + 192;             // R53: blackout -40%
    safe(function () { api.setClientOption(p, "cameraTint", [0, 0, 0, 0.98]); });
    safe(function () { api.setClientOption(p, "cameraRollTransitionMs", 0); });
    safe(function () { api.setClientOption(p, "cameraRoll", rad); });
    fxTestAt(168, function () {
      if (typeof hallu !== "undefined" && hallu && hallu.kind === "rot")
        safe(function () { api.setClientOption(p, "cameraTint", [0.05, 0.24, 0.06, 0.5]); });
      else
        safe(function () { api.setClientOption(p, "cameraTint", null); });
    });
  } else {
    safe(function () { api.setClientOption(p, "cameraRollTransitionMs", 400); });
    safe(function () { api.setClientOption(p, "cameraRoll", rad); });
  }
  fxRollQueue.push({ p: p, at: now() + ms, blink: blink ? 1 : 0 });
}
function fxFrames() {
  var t = now(), i;
  for (i = fxTests.length - 1; i >= 0; i--) {
    if (t >= fxTests[i].at) {
      var step = fxTests[i];
      fxTests.splice(i, 1);
      safe(step.run);
    }
  }
  for (i = fxTintQueue.length - 1; i >= 0; i--) {
    if (t >= fxTintQueue[i].at) {
      (function (q) { safe(function () { api.setClientOption(q.p, "cameraTint", null); }); })(fxTintQueue[i]);
      fxTintQueue.splice(i, 1);
    }
  }
  for (i = fxRollQueue.length - 1; i >= 0; i--) {
    if (t >= fxRollQueue[i].at) {
      (function (q) {
        if (q.blink) {
          /* blink back home the same way it blinked in (user #1) */
          blinkHold[q.p] = now() + 192;     // R53: blackout -40%
          safe(function () { api.setClientOption(q.p, "cameraTint", [0, 0, 0, 0.98]); });
          safe(function () { api.setClientOption(q.p, "cameraRollTransitionMs", 0); });
          safe(function () { api.setClientOption(q.p, "cameraRoll", 0); });
          fxTestAt(168, function () {
            safe(function () { api.setClientOption(q.p, "cameraTint", null); });
          });
        } else {
          safe(function () { api.setClientOption(q.p, "cameraRollTransitionMs", 400); });
          safe(function () { api.setClientOption(q.p, "cameraRoll", 0); });
        }
      })(fxRollQueue[i]);
      fxRollQueue.splice(i, 1);
    }
  }
}

function hud(p, icon, text) {
  safe(function () { api.sendTopRightHelper(p, icon, text, {
    duration: 3, width: 360, height: 78, color: "rgb(12, 14, 20)",
    iconSizeMult: 2, textAndIconColor: "#dfe6f0", fontSize: "14px"
  }); });
}

function lightJoin(p) {
  players[p] = {
    flickerUntil: 0,
    fogMode: "night", hits: 0, safePos: null,
    deaths: 0, t0: now()
  };
  /* Real items: Flashlight + Mining Helmet. */
  var hasFlash = safe(function () { return api.getInventoryItemAmount(p, "Flashlight"); });
  if (hasFlash === 0 || hasFlash == null) {
    giveItemSafe(p, "Flashlight", 1);
  }
  var hasHelmItem = safe(function () { return api.getInventoryItemAmount(p, "Mining Helmet"); });
  if (hasHelmItem === 0 || hasHelmItem == null) {
    giveItemSafe(p, "Mining Helmet", 1);
  }
  lightApply(p);
}

function lightLeave(p) {
  if (hallu && hallu.p === p) safe(function () { halluEnd(); });
  delete players[p];
}

function flashlightStatus(p) {
  var s = players[p];
  if (!s) return;
  safe(function () { api.playSound(p, "uiClick", 0.3, 1.6); });
  var r = beamRange(p);
  var src = flashlightHeld(p) ? "on" : hasHelm(p) ? "helm" : "none";
  hud(p, "fa-solid fa-lightbulb",
    "light: " + src + " · range " + r + " blocks");
}

function fogMode(p, mode) {
  var s = players[p];
  if (!s) return;
  s.fogMode = mode;
  lightApply(p);
}

function nearestPlayer() {
  var ids = safe(function () { return api.getPlayerIds(); }) || [];
  return ids.length ? ids[0] : null;
}
function nearestPlayerTo(pos) {
  var ids = safe(function () { return api.getPlayerIds(); }) || [];
  var best = null, bestD = Infinity;
  for (var i = 0; i < ids.length; i++) {
    var pp = playerPos(ids[i]);
    if (!pp) continue;
    var dx = pp[0] - pos[0], dy = pp[1] - pos[1], dz = pp[2] - pos[2];
    var d = dx * dx + dy * dy + dz * dz;
    if (d < bestD) { bestD = d; best = ids[i]; }
  }
  return best;
}
function playerPos(p) {
  return safe(function () { return api.getPosition(p); });
}

var grinStateFn = null, grinDistFn = null;
function registerGrin(stateFn, distFn) {
  grinStateFn = stateFn; grinDistFn = distFn;
}
function grinState() { return grinStateFn ? grinStateFn() : "hidden"; }
function grinDistance(p) { return grinDistFn ? grinDistFn(p) : null; }

function isFlashlit(p, targetPos) {
  var s = players[p];
  if (!s) return false;
  if (!flashlightHeld(p)) return false;
  var pos = playerPos(p);
  if (!pos) return false;
  var dx = targetPos[0] - pos[0], dy = targetPos[1] - pos[1], dz = targetPos[2] - pos[2];
  var dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (dist > LIT_RANGE) return false;
  var f = safe(function () { return api.getPlayerFacingInfo(p); });
  if (!f || !f.dir) return true;
  var d = f.dir;
  var dot = (dx * d[0] + dy * d[1] + dz * d[2]) / (dist || 1);
  return dot > 0.35;
}

function lightFlicker(p) {
  var s = players[p];
  if (!s) return;
  s.flickerUntil = now() + 320;
  safe(function () { api.shakePlayerCamera(p, 0.12, 180); });
  lightApply(p);
}
function flickerNear(pos, range) {
  var ids = safe(function () { return api.getPlayerIds(); }) || [];
  for (var i = 0; i < ids.length; i++) {
    var pp = playerPos(ids[i]);
    if (!pp) continue;
    var dx = pp[0] - pos[0], dy = pp[1] - pos[1], dz = pp[2] - pos[2];
    if (dx * dx + dy * dy + dz * dz <= range * range) lightFlicker(ids[i]);
  }
}

var joltAt = 0, dreadAt = 0, fogEpoch = 0;
/* JOLT STORM (user: MORE flickering lights) — a burst of light
 * flickers with a whisper jammed in the middle. */
function joltStorm(p) {
  if (!p || !players[p]) return;
  lightFlicker(p);
  fxTestAt(170, function () { if (players[p]) lightFlicker(p); });
  fxTestAt(430, function () {
    if (!players[p]) return;
    lightFlicker(p);
    if (Math.random() < 0.6) tauntSend(p, pickLine("event"), ICONS.event);
    soundTry(p, ["stalkerBreath3"], 0.35, 0.75);
  });
  fxTestAt(700, function () { if (players[p]) lightFlicker(p); });
}

function lightTick(frame) {
  if (frame % 20 !== 0) return;
  var t = now();
  for (var p in players) {
    var s = players[p];
    if (s.flickerUntil && s.flickerUntil <= t) s.flickerUntil = 0;
    if (frame % 100 === 0) {
      var alive = safe(function () { return api.getHealth(p); });
      if (alive && alive > 0) {
        var pp = playerPos(p);
        if (pp) s.safePos = pp;
      }
    }
    lightApply(p);
  }
}

/* ============================================================
 * TAUNT DIRECTOR — rare, situational, one line really lands
 * ============================================================ */

var LINES = {
  proximity: [
    "closer.",
    "i can hear your footsteps.",
    "you walked past me twice.",
    "the hallway is shorter now.",
    "don't look behind you.",
    "i counted your steps. you stopped.",
    "you're breathing loud.",
    "the fog is mine."
  ],
  los: [
    "i see you.",
    "keep it on me. please.",
    "you blinked.",
    "wave at me.",
    "yes — that's me.",
    "don't look at me like that.",
    "i'm closer than the fog."
  ],
  idle: [
    "still there?",
    "your friends left.",
    "check the chat. now.",
    "nobody else can hear this.",
    "count to ten.",
    "i'll wait.",
    "your light is getting dim.",
    "hum for me.",
    "the lights don't work here anymore.",
    "don't count the dark spots."
  ],
  kill: [
    "got you.",
    "your icon went dark.",
    "tell the others.",
    "one less light.",
    "you almost made it.",
    "again?",
    "left the door open for the next one.",
    "that was loud."
  ],
  event: [
    "look up.",
    "behind the door.",
    "light off.",
    "say my name.",
    "you dropped something.",
    "peekaboo.",
    "the trees moved.",
    "check behind you.",
    "flicker means it's close."
  ]
};

/* "check the chat. now." pays off — this lands 1.3s later. */
var CHAT_TRIGGERS = {
  "check the chat. now.": [
    "you found it.",
    "that was me.",
    "one more look behind you.",
    "you read this. so did i."
  ]
};

var ICONS = {
  proximity: "fa-solid fa-shoe-prints",
  los: "fa-solid fa-eye",
  idle: "fa-solid fa-ghost",
  kill: "fa-solid fa-skull",
  event: "fa-solid fa-exclamation"
};

var lastLine = "";
var nextAt = 0;
var freezesSeen = 0;
var cooldownBase = 20000;   // was 12000 — chats were too frequent
var cooldownLate = 7000;    // was 4000
var followUp = null;        // { p, at, text }
var introPending = false;   // one opening line, once per join

function pickLine(cat) {
  var arr = LINES[cat], out;
  do { out = arr[(Math.random() * arr.length) | 0]; }
  while (arr.length > 1 && out === lastLine);
  lastLine = out;
  return out;
}

function tauntSend(p, text, icon) {
  /* CORRUPT WINDOW: even the entity's logs come out ruined (user) */
  if (now() < corruptUntil) text = garble(text);
  try { api.sendMessage(p, [{ icon: icon || ICONS.idle },
    { str: " " + text, style: { color: "#a6ff94", colour: "#a6ff94" } }]); }
  catch (e) { try { api.sendMessage(p, [{ icon: icon || ICONS.idle }, " " + text]); } catch (e2) {} }
}

function directorInit(p) {
  nextAt = now() + 20000;
  introPending = true;      // first tick after quiet sends THE line
}

function directorReset(p) {
  nextAt = 0;
  freezesSeen = 0;
  followUp = null;
}

function directorOnChat(p, msg, channel) {
  return;   // MIMIC (M2) answers here
}

function directorNotify(kind, p) {
  var target = p || nearestPlayer();
  if (!target) return;
  if (kind === "kill") {
    tauntSend(target, pickLine("kill"), ICONS.kill);
  } else if (kind === "spotted") {
    tauntSend(target, pickLine("los"), ICONS.los);
  } else if (kind === "freeze") {
    freezesSeen++;
    tauntSend(target, "hold still.", ICONS.los);
  }
  var scale = Math.max(0.6, 1 - freezesSeen * 0.1);
  nextAt = now() + cooldownLate * scale;
}

function directorStatus() {
  var t = Math.max(0, Math.ceil((nextAt - now()) / 1000));
  return "director: state=" + grinState() + " freezes=" + freezesSeen +
    " nextIn=" + t + "s last=\"" + lastLine + "\"";
}

function directorTick(frame) {
  /* Pay off "check the chat" promises. */
  if (followUp && now() >= followUp.at) {
    tauntSend(followUp.p, followUp.text, ICONS.idle);
    followUp = null;
  }
  /* jolt scheduler: a light-storm every 18-45s (faster when
   * enraged, frantic while ROGUE). */
  var tJ = now();
  if (tJ >= joltAt) {
    var tenJ = grinRogue ? 0.45 : (grinEnraged ? 0.7 : 1);
    joltAt = tJ + (18000 + Math.random() * 27000) * tenJ;
    var jp = nearestPlayer();
    if (jp && !hallu) joltStorm(jp);
  }
  /* FAKE LOBBY LIFE (user #11): joins, chats, wandering fakes */
  var fpAmb = nearestPlayer();
  if (fpAmb && !hallu) ambientFrame(fpAmb);
  /* AMBIENT DREAD (user: more ominous sound) — a far-off bell, drone
   * or breath every 42-82s. No trigger, no reason. */
  if (tJ >= dreadAt) {
    var dp = nearestPlayer();
    dreadAt = tJ + (42000 + Math.random() * 40000) * (grinRogue ? 0.5 : 1) * fearTimeMult(dp);
    if (dp && !hallu) {
      var cpP = playerPos(dp);
      if (cpP) {
        for (var cmI = 0; cmI < corpseMarks.length; cmI++) {
          var cmM = corpseMarks[cmI];
          var cmDx = cpP[0] - cmM[0], cmDy = cpP[1] - cmM[1], cmDz = cpP[2] - cmM[2];
          if (cmDx * cmDx + cmDy * cmDy + cmDz * cmDz < 30 &&
              (!cmM[3] || now() >= cmM[3])) {
            cmM[3] = now() + 22000;
            if (Math.random() < 0.7) soundTry(dp, ["stone2", "stone4"], 0.5, 0.7);
            if (Math.random() < 0.4)
              safe(function () {
                api.broadcastMessage(CORPSE_LINES[(Math.random() * CORPSE_LINES.length) | 0]);
              });
            break;
          }
        }
      }
      var pickD = Math.random();
      if (pickD < 0.3) soundTry(dp, ["horrorMaleDrone"], 0.42, 0.55);
      else if (pickD < 0.55) soundTry(dp, ["ominousBellHit"], 0.34, 0.45);
      else if (pickD < 0.8) soundTry(dp, ["cryptWhoosh", "suspenseRiser"], 0.4, 0.68);
      else {
        /* FOOTSTEPS BEHIND YOU + a lore line (user #11 / #3) */
        var ppD2 = playerPos(dp);
        var fD2 = safe(function () { return api.getPlayerFacingInfo(dp); });
        if (ppD2) {
          var bx2 = ppD2[0] - (fD2 && fD2.dir ? fD2.dir[0] : 0) * 2.6;
          var bz2 = ppD2[2] - (fD2 && fD2.dir ? fD2.dir[2] : 0) * 2.6;
          safe(function () { api.broadcastSound(Math.random() < 0.5 ? "stone2" : "stone4",
            0.5, 0.75, { playerIdOrPos: [bx2, ppD2[1], bz2],
              maxHearDist: 14, refDistance: 4 }); });
          if (Math.random() < 0.55)
            safe(function () { api.broadcastMessage(
              LORE_WHISPER[(Math.random() * LORE_WHISPER.length) | 0]); });
        }
      }
    }
  }
  /* FAKE PLAYERS — ghost chat + walk/run/stare/jump/hit rolls. */
  safe(function () { fakeRoll(); });
  safe(function () { fakeTick(); });
  if (frame % 20 !== 0) return;
  var t = now();
  if (t < nextAt) return;

  var p = nearestPlayer();
  if (!p) return;
  var pos = playerPos(p);
  if (!pos) return;

  /* The opening line — one per join, then it earns its silences. */
  if (introPending) {
    introPending = false;
    tauntSend(p, "i've been in this world longer than you.", ICONS.idle);
    nextAt = t + cooldownBase;
    return;
  }

  var d = grinDistance(p);
  var gs = grinState();

  var cat;
  if (gs === "freeze") cat = "los";
  else if (d != null && d < 12) cat = "proximity";
  else if (d != null && d < 30) cat = Math.random() < 0.5 ? "proximity" : "event";
  else if (Math.random() < 0.15) cat = "idle";   // was 0.35
  else return;

  var line = pickLine(cat);
  tauntSend(p, line, ICONS[cat]);

  /* The one line that promises the chat gets delivered. */
  if (CHAT_TRIGGERS[line]) {
    var pool = CHAT_TRIGGERS[line];
    followUp = {
      p: p,
      at: t + 1300,
      text: pool[(Math.random() * pool.length) | 0]
    };
  }

  var near = d != null && d < 20;
  var scale = Math.max(0.6, 1 - freezesSeen * 0.1);
  nextAt = t + (near ? cooldownLate : cooldownBase) * scale *
    (0.75 + Math.random() * 0.5);
}

/* ============================================================
 * THE GRIN — visible body, face on the face
 * hidden → watching → burst → freeze (4s standoff) → retreat
 * 3 hits kills. Light slows it; at 8 blocks light means nothing.
 * ============================================================ */

var grinMesh = null;
var grinStage = 1;        //1 = Smoke Stalker,2 = Drift Wraith (user's order)
var grinRespawnAt = 0;    // auto (re)spawn timer
var grinHealthMax = 0, grinHealthLast = 0, grinPosNulls = 0, grinHurtSaid = 0;
/* OUR health counter — the number the bar shows (user: "the health bar
 * isn't going down"); engine health is synced when it supports it. */
var grinHP = 0, grinCanAt = 0, grinHPStage = 0;
var grinEnraged = 0, grinMile = 0, grinBarAt = {}, grinFlashT = 0,
    grinDying = 0, grinBarFar = {};
var grinBarVisible = {};   // per-player: last time the bar actually DREW
var grinBarHold = 0;       // spawn grace: the return line plays alone
var grinBarChip = 0, grinBarChipT = 0;  // R55: snowman-style chip damage
var grinRogue = 0, grinRogueT = 0, grinRogueAt = 0;   // ROGUE STATE (photo)
var grinHeading = null;   // smooth-turn current angle (Gumbo teleport_duration)
var grinPullAt = 0;       // pull-grapple cooldown
var grinSeenT = 0, grinDashN = 0;   // stare-vanish timer + dash streak
var grinStateNow = "hidden";
var grinTwitchAt = 0;
var grinStateAt = 0;
var grinHome = null;
var litSince = 0;

var BURST_EVERY = 1100;
var WATCH_RANGE = 46;
var FREEZE_RANGE = 18;
var COMMIT_RANGE = 8;
var COMMIT_MS = 2200;
var KILL_RANGE = 2.4;
var HITS_TO_KILL = 3;

function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function len3(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); }
function mul3(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
function unit3(a) { var l = len3(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

registerGrin(
  function () { return grinStateNow; },
  function (p) {
    if (grinStateNow === "hidden" || !grinMesh) return null;
    var pos = safe(function () { return api.getPosition(grinMesh); });
    var pp = playerPos(p);
    if (!pos || !pp) return null;
    return len3(sub3(pos, pp));
  }
);


function grinSpawn() {
  if (grinMesh) return true;
  if (hallu) { grinRespawnAt = now() + 8000; return false; }
  var at = null;
  var ids = safe(function () { return api.getPlayerIds(); }) || [];
  for (var i = 0; i < ids.length; i++) {
    var pp = playerPos(ids[i]);
    if (pp) { at = pp; break; }
  }
  if (!at) return false;
  grinHome = [Math.floor(at[0]) + 8, Math.floor(at[1]), Math.floor(at[2]) - 8];
  for (var up = 0; up < 5; up++) {
    var solid = safe(function () { return api.getBlockSolidity(grinHome[0], grinHome[1] + up, grinHome[2]); });
    if (solid === false) { grinHome[1] += up; break; }
    if (up === 4) grinHome[1] += 5;
  }
  /* STAGE MESH: build via the gallery builders (user's pasted
   * meshes), then adopt it out of the gallery. */
  galleryClear();
  var spot = { at: grinHome, face: Math.atan2(at[0] - grinHome[0], at[2] - grinHome[2]),
    name: "Null",
    /* PROJECTILES (user #9): a collider so bows actually land —
     * melee already worked through canAttack, arrows need a body. */
    physics: { doPhysics: true, collidesEntities: true, collideBits: 1, collideMask: 1,
               widthExpandAmt: 0.5, heightExpandAmt: 1.0 } };
  var built = grinStage === 2 ? buildDriftWraith(spot) : buildSmokeStalker(spot);
  if (!built || !galleryMeshes.length) { grinMesh = null; return false; }
  grinMesh = galleryMeshes[0];
  galleryMeshes = [];                 // it belongs to the hunt now
  grinHeading = null;
  grinPullAt = 0;
  grinRespawnAt = 0;
  grinSetStateNow("watching");
  grinHealthMax = grinStage === 2 ? 3000 : 1000;   // user's numbers
  /* NO RESET ON RESPAWN (user #4): damage carries across spawns of the
   * same stage; only a real kill (or a stage flip) refills it. */
  if (!grinHP || grinStage !== grinHPStage) { grinHP = grinHealthMax; grinHPStage = grinStage; }
  grinHealthLast = grinHP;
  grinHurtSaid = 0;
  grinEnraged = 0; grinMile = 0; grinBarAt = {}; grinBarChip = 0; grinBarChipT = 0;
  grinBarHold = now() + 4500;   // bar waits — the return line plays first
  grinPosNulls = 0;
  grinRogue = Math.random() < 0.18 ? 1 : 0;          // 18%: it snaps
  grinRogueT = grinRogue ? now() + 26000 : 0;        // 26s (user: 20-30)
  grinRogueAt = 0;
  safe(function () { api.setHealth(grinMesh, grinHP, undefined, true); });
  safe(function () { api.setTargetedPlayerSettingForEveryone(grinMesh,
    "canAttack", true, true); });
  /* healthbar lives INSIDE nameTagInfo (docs) — top-level "healthbar"
   * was an invalid setting that safe() swallowed (user: can't see it). */
  safe(function () { api.setTargetedPlayerSettingForEveryone(grinMesh, "nameTagInfo", {
    backgroundColor: "transparent",
    content: [{ str: "Null",
                style: { color: "#e7dfc8", colour: "#e7dfc8" } }],
    healthbar: { display: "always", backgroundColour: "#101218",
                 foregroundColour: "#ff3b3b" }
  }, true); });
  var gp = nearestPlayer();
  if (gp) {
    soundTry(gp, grinStage === 2 ? ["warperPhase2"] : ["pulseFromTheDark"], 0.7, 1);
    dlg(gp, grinStage === 2 ? "the tall one is here now." : "it's watching again.", 4500, "dark");
  }
  if (grinRogue && gp) {
    if (grinMesh) {
      safe(function () { api.setLifeformScale(grinMesh, 1.45); });
      safe(function () { api.setTargetedPlayerSettingForEveryone(grinMesh,
        "overlayColour", "#ff6a1f", true); });
      soundTry(gp, ["warperPhase1"], 0.9, 0.9);
    }
    joltStorm(gp);
    dlg(gp, "something broke loose.", 5000, "dark");
    tauntSend(gp, "it's not hunting you. it's hunting EVERYTHING.", ICONS.kill);
  }
  /* RISE-IN (user #6): stage II grows out of the ground */
  var riseTo = grinRogue ? 1.45 : 1.0;
  if (grinMesh) {
    safe(function () { api.setLifeformScale(grinMesh, 0.05); });
    fxTestAt(200, function () {
      if (grinMesh) safe(function () { api.setLifeformScale(grinMesh, riseTo * 0.5); });
    });
    fxTestAt(450, function () {
      if (grinMesh) safe(function () { api.setLifeformScale(grinMesh, riseTo * 0.82); });
    });
    fxTestAt(700, function () {
      if (grinMesh) safe(function () { api.setLifeformScale(grinMesh, riseTo); });
    });
  }
  return true;
}

function grinDespawn() {
  if (grinMesh) safe(function () { api.deleteMeshEntity(grinMesh); });
  grinMesh = null;
  grinHeading = null;
  grinStateNow = "hidden";
  grinHome = null;
  litSince = 0;
  grinHealthMax = 0; grinHealthLast = 0; grinPosNulls = 0; grinHurtSaid = 0;
  grinEnraged = 0; grinMile = 0; grinBarAt = {}; grinBarChip = 0; grinBarChipT = 0;
  grinRogue = 0; grinRogueT = 0;
  grinDying = 0;
  var idsBD = safe(function () { return api.getPlayerIds(); }) || [];
  for (var qBD = 0; qBD < idsBD.length; qBD++)
    (function (ppBD) {
      safe(function () { api.setClientOption(ppBD, "middleTextUpper", ""); });
      safe(function () { api.setClientOption(ppBD, "middleTextTop", ""); });
    })(idsBD[qBD]);
}

/* Entity death (health0 or engine-deleted) → stage advance. */
function grinEntityDeath(p, silent) {
  /* R57 CONTRACT BANISH: tasks burned it out — no stage flip, no comeback. */
  if (grinBanned) {
    grinDespawn();
    grinRespawnAt = 0;
    grinHealthMax = 0;
    grinDying = 0;
    return;
  }
  if (grinDying) return;
  grinDying = 1;
  var wasStage = grinStage;
  /* TRANSITION (user #6): white flash -> it COLLAPSES -> STAGE II beats
   * mid-screen -> despawn at950ms -> respawn rises in. */
  if (grinMesh) {
    safe(function () { api.setLifeformScale(grinMesh, 1.7); });
    safe(function () { api.shakePlayerCamera(p, 0.5, 600); });
    fxTint(p, [1, 1, 1, 0.55], 280);
    soundTry(p, ["hauntedHorrorImpact", "warperPhase2", "ominousBellHit"], 1.0, 0.85);
    grinSetStateNow("freeze");
    grinHealthMax = 0;
    if (p && !silent) safe(function () { api.setClientOption(p, "middleTextUpper",
      wasStage === 2 ? "STAGE II ENDS" : "STAGE I ENDS"); });
    fxTestAt(350, function () {
      if (grinMesh) safe(function () { api.setLifeformScale(grinMesh, 0.95); });
    });
    fxTestAt(650, function () {
      if (grinMesh) {
        safe(function () { api.setLifeformScale(grinMesh, 0.5); });
        var gpC = safe(function () { return api.getPosition(grinMesh); });
        if (gpC) safe(function () { api.setPosition(grinMesh, gpC[0], gpC[1] - 0.35, gpC[2]); });
      }
    });
    fxTestAt(950, function () { grinDespawn(); });
  }
  if (p && !silent) {
    fxTestAt(1500, function () {
      safe(function () { api.setClientOption(p, "middleTextUpper", "IT WILL BE BACK."); });
    });
    fxTestAt(3600, function () {
      safe(function () { api.setClientOptionToDefault(p, "middleTextUpper"); });
    });
    safe(function () { api.setClientOption(p, "speedMultiplier", 0.3); });
    fxTestAt(1300, function () {
      safe(function () { api.setClientOptionToDefault(p, "speedMultiplier"); });
    });
    safe(function () { api.addCustomKillfeedMessage(
      { name: "YOU", colour: "#7ef29b" },
      { name: "Null \u00b7 STAGE " + wasStage, colour: "#ff2b2b" }, "Flashlight"); });
    dlg(p, "it's down. it's not done.", 5000, "dark");
    /* COINS (user #1):150 for the stage-1 kill,350 for stage-2 —
     *500 total across the fight, paid at each kill (not banked to the end). */
    scareTokens(p, wasStage === 1 ? 150 : 350);
    if (grinStage === 1) { grinStage = 2; tauntSend(p, "it changed. look at it now.", ICONS.kill); }
    else { grinStage = 1; tauntSend(p, "it went back. for now.", ICONS.kill); }
  }
  grinRespawnAt = now() + (silent ? 15000 : 300000);   /* user: 5 min after any kill */
}

function grinSetStateNow(s) {
  grinStateNow = s; grinStateAt = now();
  grinSeenT = 0; grinDashN = 0;
  if (s === "watching" || s === "burst" || s === "aggro") flickerNear(grinHome || [0, 0, 0], 40);
  /* AGGRO (user: "there no aggro state in admin panel") — enraged red
   * form that never stops chasing. */
  if (s === "aggro") {
    grinEnraged = 1;
    if (grinMesh) {
      safe(function () { api.setLifeformScale(grinMesh, 1.3); });
      safe(function () { api.setTargetedPlayerSettingForEveryone(grinMesh,
        "overlayColour", "#ff2b2b", true); });
    }
  }
  /* STATE-DRIVEN ANIMATION: watching = breathing idle, burst = lunge
   * keyframes, freeze = animation stops DEAD (frozen mid-motion). */
  if (grinMesh) {
    if (s === "burst" || s === "aggro") {
      safe(function () { api.animateEntity(grinMesh, {
        animationDurationMs: 460, loop: false,
        nodeAnimations: {
          TorsoNode: { timeline: [
            { timeFraction: 0, rotation: [0, 0, 0] },
            { timeFraction: 0.4, rotation: [-0.55, 0, 0] },
            { timeFraction: 1, rotation: [-0.2, 0, 0] } ] },
          ArmLeftMesh: { timeline: [
            { timeFraction: 0, rotation: [0, 0, 0.2] },
            { timeFraction: 0.4, rotation: [-1.5, 0, 0.6] },
            { timeFraction: 1, rotation: [-0.9, 0, 0.4] } ] },
          ArmRightMesh: { timeline: [
            { timeFraction: 0, rotation: [0, 0, -0.2] },
            { timeFraction: 0.4, rotation: [-1.5, 0, -0.6] },
            { timeFraction: 1, rotation: [-0.9, 0, -0.4] } ] } }
      }, 0, 1.4); });
    } else if (s === "watching") {
      galleryStalk(grinMesh);
    } else if (s === "freeze") {
      safe(function () { api.animateEntity(grinMesh, null); });  // stop dead
    }
  }
}

function grinSetState(s) {
  if (!grinMesh || grinStateNow === "hidden") return false;
  if (["aggro", "watching", "burst", "freeze", "retreat"].indexOf(s) < 0) return false;
  grinSetStateNow(s);
  return true;
}

function grinTeleportBehind(playerId) {
  if (!grinMesh) return false;
  var pp = playerPos(playerId);
  if (!pp) return false;
  var f = safe(function () { return api.getPlayerFacingInfo(playerId); });
  var dx = f && f.dir ? -f.dir[0] : 0;
  var dz = f && f.dir ? -f.dir[2] : 1;
  var l = Math.sqrt(dx * dx + dz * dz) || 1;
  var at = [pp[0] + (dx / l) * 6,
    ensureClearY(pp[0] + (dx / l) * 6, pp[1], pp[2] + (dz / l) * 6),
    pp[2] + (dz / l) * 6];
  safe(function () { api.setPosition(grinMesh, at[0], at[1], at[2]); });
  grinHeading = null;
  grinSetStateNow("watching");
  return true;
}

function phaseOf(p) {
  var s = players[p];
  return Math.min(3, s ? (s.deaths || 0) : 0);
}

function grinStatus() {
  if (!grinMesh || grinStateNow === "hidden") return "grin: hidden";
  var pos = safe(function () { return api.getPosition(grinMesh); });
  var hps = "";
  if (grinHealthMax) {
    var gh = safe(function () { return api.getHealth(grinMesh); });
    hps = " hp " + (gh == null ? "?" : Math.round(gh)) + "/" + grinHealthMax;
  }
  return "grin[s" + grinStage + "] " + grinStateNow + hps + (pos ? " @ " +
    pos.map(function (n) { return Math.round(n); }).join(",") : "");
}

/* Gumbo's teleport_duration trick: the grin GLIDES to face you
 * (~7 deg/tick) instead of snapping — reads as alive. */
function grinFace(pos, at) {
  if (!grinMesh) return;
  var d = sub3(at, pos);
  var want = Math.atan2(d[0], d[2]);
  if (grinHeading == null) {
    grinHeading = want;
  } else {
    var diff = want - grinHeading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    grinHeading += Math.max(-0.12, Math.min(0.12, diff));
  }
  safe(function () { api.setEntityHeading(grinMesh, grinHeading); });
}

function pathClear(from, to) {
  var steps = 6;
  for (var i = 1; i <= steps; i++) {
    var t = i / steps;
    var x = Math.floor(from[0] + (to[0] - from[0]) * t);
    var y = Math.floor(from[1] + (to[1] - from[1]) * t);
    var z = Math.floor(from[2] + (to[2] - from[2]) * t);
    var solid = safe(function () { return api.getBlockSolidity(x, y, z); });
    if (solid === true) return false;
  }
  return true;
}

function burstToward(from, to, dashN) {
  var d = sub3(to, from);
  var dist = len3(d);
  if (dist < 0.001) return from;
  var step = Math.min(4.5 + (dashN || 0) * 1.1, dist - 0.3);
  var next = add3(from, mul3(unit3(d), step));
  if (!pathClear(from, next)) return from;
  next = [next[0], ensureClearY(next[0], next[1], next[2]), next[2]];
  if (grinMesh) {
    safe(function () { api.setPosition(grinMesh, next[0], next[1], next[2]); });
    safe(function () { api.broadcastSound("hit1", 0.3, 0.55, {
      playerIdOrPos: from, maxHearDist: 26, refDistance: 10
    }); });
  }
  return next;
}

/* ---------- the hit: 3 strikes, real death on the 3rd ---------- */
function grinCatch(p) {
  var s = players[p];
  if (!s) s = players[p] = { flickerUntil: 0, fogMode: "night", hits: 0, safePos: null };

  var h = safe(function () { return api.getHealth(p); }) || 0;
  grinDamageAt = now();
  if (h <= 0) { grinDespawn(); grinRespawnAt = now() + 30000; return; }

  s.hits = (s.hits || 0) + 1;
  /* R57 FEAR: death is the AGGRO form's privilege. Calm-form strikes
   * drain you into the scary zone and leave you breathing. */
  var lethal = s.hits >= HITS_TO_KILL && grinEnraged;
  FE.hitAt = now(); FE.lastStrike = now();

  safe(function () { api.playSound(p, "hit1", 0.9, 0.85); });
  safe(function () { api.shakePlayerCamera(p, lethal ? 0.8 : 0.45, lethal ? 700 : 400); });
  lightFlicker(p);

  if (lethal) {
    dlg(p, "hold still.", 2600, "dark", true);
    directorNotify("kill", p);
    fxTint(p, [1, 0, 0, 0.45], 900);
    /* setHealth(p, 0) was a no-op in-game. Massive negative
     * pierces shield THEN health — this is what actually kills. */
    safe(function () { api.applyHealthChange(p, -99999, undefined, true); });
    s.hits = 0;
    grinDespawn();
    /* NO STAGE FLIP ON A GRAB KILL (user #7): stage 2 starts only when
     * stage 1 is actually KILLED — a walk-away is just a walk-away. */
    soundTry(p, ["ominousBellHit"], 0.9, 0.8);
    grinRespawnAt = now() + 60000;   /* it just killed you — a proper break */
  } else {
    /* R57: gentler strike (was h*0.35 — two hits ended you). Floor at
     * 8 hearts so the low-health fear engine can do its work. */
    var dmg = Math.max(3, Math.min(22, Math.ceil(h * 0.18)));
    if (hasCustomItem(p, "Ashen Plate")) dmg = Math.max(1, Math.round(dmg * 0.8));
    armorDamage(p, dmg);
    var hpN = safe(function () { return api.getHealth(p); }) || 0;
    if (hpN > 0 && hpN < 8)
      safe(function () { api.applyHealthChange(p, 8 - hpN, undefined, true); });
    fxTint(p, [0.55, 0, 0, 0.25], 350);
    directorNotify("spotted", p);
    if (s.hits >= HITS_TO_KILL) {
      /* THIRD STRIKE, calm form: you should be dead — you are not.
       * Blackout, the line, and it leaves for a proper minute. */
      s.hits = 0;
      fxTint(p, [0, 0, 0, 0.92], 1500);
      dlg(p, "you should be dead.", 2600, "dark", true);
      soundTry(p, ["ominousBellHit"], 0.95, 0.7);
      scValley(9000);
      grinDespawn();
      grinRespawnAt = now() + 60000;
    } else {
      grinDespawn();
      grinRespawnAt = now() + 30000;   /* it ALWAYS comes back (user #2) */
    }
  }
}

function grinTick(frame) {
  /* restore grin tint after a hit-flash */
  if (grinFlashT && grinMesh && now() >= grinFlashT) {
    grinFlashT = 0;
    safe(function () { api.setTargetedPlayerSettingForEveryone(grinMesh,
      "overlayColour", grinEnraged ? "#ff2b2b" :
        (grinRogue ? "#ff6a1f" : null), true); });
  }
  if (!grinMesh || grinStateNow === "hidden") return;
  var pos = safe(function () { return api.getPosition(grinMesh); });
  if (!pos) {
    if (grinHealthMax && ++grinPosNulls > 60) grinEntityDeath(nearestPlayer(), 1);   /* glitch death: no payout, no stage flip */
    return;
  }
  grinPosNulls = 0;

  var p = nearestPlayerTo(pos);
  if (!p) return;

  /* twitch only — dialogue is reserved for gut-wrenching moments
   * (user: "too many dialogues"). */
  if (grinMesh && grinStateNow === "watching" &&
      (!grinTwitchAt || now() >= grinTwitchAt)) {
    grinTwitchAt = now() + 3500 + Math.random() * 4500;
    safe(function () { api.animateEntity(grinMesh, {
      animationDurationMs: 260, loop: false,
      nodeAnimations: { HeadMesh: { timeline: [
        { timeFraction: 0, rotation: [0, 0, 0] },
        { timeFraction: 0.45, rotation: [0.1, 0.6, 0.14] },
        { timeFraction: 1, rotation: [0, 0.12, 0] } ] } }
    }, 0, 1); });
    fxTestAt(300, function () {
      if (grinMesh && grinStateNow === "watching") galleryStalk(grinMesh);
    });
  }

  /* HEALTH POOL (1000 /3000): real hits drain it → death → stage. */
  var eh = safe(function () { return api.getHealth(grinMesh); });
  if (grinHealthMax) {
    if (eh != null && eh > 0 && eh < grinHP) grinHP = eh;
    if (grinHP <= 0) { grinEntityDeath(p); return; }
    if (grinHP < grinHealthLast) {
      grinHealthLast = grinHP;
      fxTint(p, [0.55, 0, 0, 0.22], 250);
      if (grinMesh) safe(function () { api.animateEntity(grinMesh, {
        animationDurationMs: 260, loop: false,
        nodeAnimations: { TorsoNode: { timeline: [
          { timeFraction: 0, rotation: [0, 0, 0] },
          { timeFraction: 0.5, rotation: [0.4, 0, 0.12] },
          { timeFraction: 1, rotation: [0, 0, 0] } ] } }
      }, 0, 1); });
      soundTry(p, ["ZombieHurt2"], 0.55, 1.15);
      if (!grinHurtSaid && grinHealthMax && grinHP < grinHealthMax * 0.35) {
        grinHurtSaid = 1;
        grinEnraged = 1;
        grinSetStateNow("aggro");             /* full melee (user #12) */
        dlg(p, "it can be hurt. keep the light on it.", 5000, "dark", true);
        tauntSend(p, "it's bleeding static.", ICONS.kill);
        fxTint(p, [0.45, 0, 0, 0.3], 1200);
        /* AGGRESSIVE FORM (user): it grows + goes red when enraged */
        if (grinMesh) {
          safe(function () { api.setLifeformScale(grinMesh, 1.3); });
          safe(function () { api.setTargetedPlayerSettingForEveryone(grinMesh,
            "overlayColour", "#ff2b2b", true); });
        }
        soundTry(p, ["warperPhase1"], 0.9, 1.1);
      }
      if (grinHealthMax) {
        var pctM = grinHP / grinHealthMax;
        if (!(grinMile & 1) && pctM <= 0.75) { grinMile |= 1; killMile("75% \u00b7 it noticed"); }
        if (!(grinMile & 2) && pctM <= 0.50) { grinMile |= 2; killMile("50% \u00b7 bleeding static"); }
        if (!(grinMile & 4) && pctM <= 0.25) { grinMile |= 4; killMile("25% \u00b7 do not look away"); }
      }
    }
  }
  /* BOSS BAR — throttled500ms, PROXIMITY (user: "middle screen thing
   * whenever entity is close") — far = quiet, close = bar. */
  if (grinHealthMax && grinHP > 0 && !redTintTimers[p]) {
    var tB = now();
    /* R54 FIX: the500ms draw throttle used to be GLOBAL — the first
     * player in the loop starved every other player's bar. Per-player. */
    if (!grinBarAt || typeof grinBarAt !== "object") grinBarAt = {};
    if (!grinBarAt[p] || tB - grinBarAt[p] > 500) {
      grinBarAt[p] = tB;
    /* re-assert canAttack periodically (target-selector race guard) */
    if (tB >= grinCanAt) {
      grinCanAt = tB + 10000;
      if (grinMesh) safe(function () { api.setTargetedPlayerSettingForEveryone(grinMesh,
        "canAttack", true, true); });
    }
      var pdB = playerPos(p);
      var gqB = grinMesh ? safe(function () { return api.getPosition(grinMesh); }) : null;
      var nearB = !pdB || !gqB ||
        ((pdB[0] - gqB[0]) * (pdB[0] - gqB[0]) +
         (pdB[1] - gqB[1]) * (pdB[1] - gqB[1]) +
         (pdB[2] - gqB[2]) * (pdB[2] - gqB[2])) < 1600;
      if (!nearB) {
        if (!grinBarFar[p]) {
          grinBarFar[p] = 1;
          safe(function () { api.setClientOption(p, "middleTextTop", ""); });
        }
      } else {
        grinBarFar[p] = 0;
        /* SPAWN GRACE (polish): after it (re)appears the bar waits so
         * the return line plays ALONE — one thing at a time. */
        if (grinBarHold && tB < grinBarHold) { /* not yet */ }
        else {
          grinBarVisible[p] = tB;
          /* R55 (user): the Frostmaw text-art bar — title, 〔█▓░〕 chip
           * bar, numbers, phase line — ported from the snowman HUD. */
          var slB = 24;
          var hrB = Math.max(0, Math.min(1, grinHP / grinHealthMax));
          if (grinBarChip < grinHP || tB - grinBarChipT > 2500) grinBarChip = grinHP;
          else grinBarChip = Math.max(grinHP, grinBarChip -
            grinHealthMax * 0.15 * ((tB - grinBarChipT) / 1000));
          grinBarChipT = tB;
          var trB = Math.max(hrB, Math.min(1, grinBarChip / grinHealthMax));
          var fnB = Math.round(hrB * slB);
          var tnB = Math.max(0, Math.round(trB * slB) - fnB);
          var enB = Math.max(0, slB - fnB - tnB);
          safe(function () { api.setClientOption(p, "middleTextTop", [
            { str: (grinRogue ? "\u2726 NULL \u00b7 ROGUE \u2726" :
                    "\u2726 NULL \u00b7 STAGE " + grinStage + " \u2726") + "\n",
              style: { color: grinRogue ? "#ff4d6d" : (grinStage === 2 ? "#ff6b4a" : "#f2f4f8"),
                       fontSize: "18px", fontWeight: "bold" } },
            { str: "\u3014", style: { color: "#8b93a1", fontSize: "15px" } },
            { str: "\u2588".repeat(fnB),
              style: { color: grinRogue ? "#ff4d6d" : "#d63a2c", fontSize: "15px" } },
            { str: "\u2593".repeat(tnB), style: { color: "#f6d365", fontSize: "15px" } },
            { str: "\u2591".repeat(enB), style: { color: "#2d3440", fontSize: "15px" } },
            { str: "\u3015 ", style: { color: "#8b93a1", fontSize: "15px" } },
            { str: Math.ceil(grinHP) + " / " + grinHealthMax + "\n",
              style: { color: "#f2f5fa", fontSize: "13px", fontWeight: "bold" } },
            { str: grinStage === 2 ? "Phase II \u00b7 Drift Wraith" :
                                    "Phase I \u00b7 Smoke Stalker",
              style: { color: "#a9d4f5", fontSize: "12px" } }
          ]); });
        }
      }
    }
  }
  var at = playerPos(p);
  if (!at) return;

  var dist = len3(sub3(at, pos));
  var lit = isFlashlit(p, pos);
  var t = now();

  /* PERSISTENCE (idea #4): stand on one of your old spots and it says so. */
  if (deathRecord.length && t >= grinRecAt) {
    grinRecAt = t + 12000 + Math.random() * 8000;
    for (var riP = 0; riP < deathRecord.length; riP++) {
      var drP = deathRecord[riP];
      var rdx = pos[0] - drP[0], rdy = pos[1] - drP[1], rdz = pos[2] - drP[2];
      if (rdx * rdx + rdz * rdz < 14 && rdy * rdy < 16) {
        tauntSend(p, Math.random() < 0.5 ? "you stopped here." :
          "you died on this spot.", ICONS.kill);
        break;
      }
    }
  }

  /* ROGUE STATE (user photo): ~26s of pure aggression — no vanish,
   * max speed, hunts whoever is nearest, then it just leaves. */
  if (grinRogue) {
    if (t >= grinRogueT) {
      grinRogue = 0;
      grinDespawn();
      if (!grinBanned) grinRespawnAt = now() + 45000 + Math.random() * 45000;
      dlg(p, "it got bored.", 4500, "dark");
      tauntSend(p, "back to hunting one of you.", ICONS.kill);
      return;
    }
    grinEnraged = 1;   // max speed for the whole rogue window
  }

  if (!lit) litSince = 0;
  else if (!litSince) litSince = t;

  grinFace(pos, at);

  var committed = dist <= COMMIT_RANGE || (litSince && t - litSince > COMMIT_MS);
  if (lit && !committed && dist < FREEZE_RANGE && grinStateNow !== "aggro") {
    if (grinStateNow !== "freeze") grinSetStateNow("freeze");
    /* it CREEPS closer even while frozen (user: "it should hunt me") */
    if (dist > 6 && grinMesh && pathClear(pos, at)) {
      var cS2 = Math.min(0.07, (dist - 6) * 0.035);
      var cN2 = add3(pos, mul3(unit3(sub3(at, pos)), cS2));
      safe(function () { api.setPosition(grinMesh, cN2[0], cN2[1], cN2[2]); });
      grinFace(cN2, at);
    }
    return;
  }
  if (grinStateNow === "freeze" && (!lit || committed)) {
    grinSetStateNow("burst");
  }

  if (grinStateNow === "watching") {
    /* Phase 1+: it sends the familiar first. */
    /* bats removed (user: they suck) */
    /* SEEN TOO LONG (user): watched ~3s while idle → it VANISHES
     * with a shrink-pop + soul sound, gone for good while. */
    var seenV = false;
    var fvV = safe(function () { return api.getPlayerFacingInfo(p); });
    if (fvV && fvV.dir && dist < 26) {
      var dvx = pos[0] - at[0], dvy = pos[1] - at[1], dvz = pos[2] - at[2];
      var dvl = Math.sqrt(dvx * dvx + dvy * dvy + dvz * dvz) || 1;
      var dotV = (dvx * fvV.dir[0] + dvy * fvV.dir[1] + dvz * fvV.dir[2]) / dvl;
      seenV = dotV > 0.45;
    }
    if (!seenV) grinSeenT = 0;
    else if (!grinSeenT) grinSeenT = t;
    else if (!grinRogue && t - grinSeenT > 3000) {
      grinSeenT = 0;
      soundTry(p, ["wraithGrunt1", "cryptWhoosh"], 0.9, 1.05);
      fxTint(p, [0.12, 0, 0.16, 0.4], 500);
      fxTestAt(0, function () { if (grinMesh) safe(function () { api.setLifeformScale(grinMesh, 1.3); }); });
      fxTestAt(130, function () { if (grinMesh) safe(function () { api.setLifeformScale(grinMesh, 0.85); }); });
      fxTestAt(260, function () { if (grinMesh) safe(function () { api.setLifeformScale(grinMesh, 0.45); }); });
      fxTestAt(390, function () {
        grinDespawn();
        grinRespawnAt = now() + 45000 + Math.random() * 45000;
      });
      tauntSend(p, "you blinked.", ICONS.idle);
      return;
    }
    if (t - grinStateAt > (grinEnraged ? 1700 : 2600) &&
        (!lit || t - grinStateAt > (grinEnraged ? 3400 : 5000))) grinSetStateNow("burst");
    return;
  }

  if (grinStateNow === "retreat" && !grinRogue) {
    var back = add3(pos, mul3(unit3(sub3(pos, at)), 6));
    if (pathClear(pos, back) && grinMesh)
      safe(function () { api.setPosition(grinMesh, back[0], back[1], back[2]); });
    grinSetStateNow("watching");
    return;
  }

  if (grinStateNow === "burst" || grinStateNow === "aggro") {
    if (hallu) return;   // an event owns the stage — it just watches
    /* Escalation: every death buys it 100ms faster bursts
     * (floor 900ms — still teleports, never smooth-walks). */
    var sB = players[p];
    var burstEvery = Math.max(900, BURST_EVERY - (sB ? (sB.deaths || 0) * 100 : 0));
    /* 3rd dash COMMITS (user: definitely hit by the3rd):160ms
     * between teleports — you cannot outrun it after that. */
    var waitB = grinDashN >= 3 ? 160 : burstEvery;
    if (t - grinStateAt < waitB) return;
    grinStateAt = t;
    if (dist <= KILL_RANGE) { grinCatch(p); return; }
    /* PULL-GRAPPLE (Gumbo's yank): mid-range it drags you in,
     * forces your view onto it, and hits — no escape range. */
    if (dist > 3.2 && dist < 7 &&
        (!grinPullAt || t - grinPullAt > (grinEnraged ? 8000 : 14000)) &&
        Math.random() < 0.3 && pathClear(pos, at)) {
      grinPullAt = t;
      var pullDir = unit3(sub3(pos, at));
      var pullTo = add3(at, mul3(pullDir, 3));
      safe(function () { api.setPosition(p, pullTo[0], pullTo[1] + 0.2, pullTo[2]); });
      safe(function () { api.setEntityHeading(p, Math.atan2(pos[0] - pullTo[0], pos[2] - pullTo[2])); });
      jumpHit(p, 0.7);
      fxTint(p, [0.45, 0, 0, 0.3], 400);
      safe(function () { api.broadcastSound("hit1", 0.95, 0.5, {
        playerIdOrPos: pullTo, maxHearDist: 30, refDistance: 8
      }); });
      soundTry(p, ["suspenseRiser"], 0.7, 1.2);
      tauntSend(p, "come here.", ICONS.proximity);
      return;
    }
    burstToward(pos, at, grinDashN);
    grinDashN++;
  }
}

/* SPOOKY SIGNS (user: randomly spawning signs near players,
 * unbreakable). Boards are blocks — we re-place them the moment
 * anyone breaks one, so they effectively can't be broken. */
var spookySigns = [];
var signNextAt = 0;
var signCheckAt = 0;
var SPOOKY_SIGN_TPL = ["still here.", "behind you, {n}.", "it never left.",
  "dont turn around, {n}.", "{n} is mine now.", "you missed something, {n}.",
  "count the trees.", "one of us, {n}.", "i can see you, {n}.",
  "it learned your name, {n}.", "the fog is mine.", "check the chat. now.",
  "{n} blinked first.", "whats behind {n}?", "{n} shouldnt have looked.",
  "say hi to {n} for me.", "the leaves went first.",
  "it walks where you walked, {n}.", "your door is open, {n}.",
  "count backwards from ten.", "we kept your seat, {n}.",
  "stop reading. start running.", "it wears your face poorly, {n}.",
  "flicker means it's close.", "don't count the dark spots.",
  "it counts your blinks.", "the fog is breathing.",
  "one more look behind you.", "i'll wait.",
  "counting is a game you lose.", "green is not your colour."];

/* CREEPY CORRUPT FONT (user: "same creepy corrupt font ish thing") —
 * every sign line gets glitched: lookalike letters, stutters, static. */
var CREEP_MAP = { a: "\u03b1", e: "\u03b5", i: "\u00a1", o: "\u00f8",
                  u: "\u00b5", n: "\u00f1", s: "\u0161", t: "\u2020",
                  c: "\u00e7", r: "\u0155", h: "\u0125", l: "\u013b" };
var SIGN_COL = ["#a6ff94", "#e7dfc8", "#b78cf5", "#f0b45c"];
function creepify(str) {
  var src = String(str == null ? "" : str), out = "";
  for (var iC2 = 0; iC2 < src.length; iC2++) {
    var ch2 = src.charAt(iC2), r2 = Math.random();
    if (ch2 === " ") { out += " "; continue; }
    if (r2 < 0.20 && CREEP_MAP[ch2]) out += CREEP_MAP[ch2];   // lookalike
    else if (r2 < 0.32) out += ch2 + ch2;                     // stutter
    else if (r2 < 0.38) out += "#";                           // static
    else out += ch2;
  }
  return out;
}
function creepCol() {
  return SIGN_COL[(Math.random() * SIGN_COL.length) | 0];
}
function signStyleFor(eid, line, col) {
  /* styled nametag: colour + glitch (belt: entity name already set) */
  safe(function () { api.setTargetedPlayerSettingForEveryone(eid, "nameTagInfo", {
    backgroundColor: "transparent",
    content: [{ str: creepify(line), style: { color: col, colour: col } }]
  }, true); });
}

function signWrite(s) {
  s.col = s.col || creepCol();
  var gl = creepify(s.line);
  safe(function () { api.setBlock(s.x, s.y, s.z, "Noticeboard Standing"); });
  safe(function () { api.setBlockData(s.x, s.y, s.z, { text: gl, size: "small" }); });
  /* TEXT ENTITY FALLBACK (user: can't see any text): nametags DO
   * render — pin a tiny entity with the line as its name. */
  if (!s.eid) {
    var eS = safe(function () { return api.attemptCreateMeshEntity("Box", {
      width: 0.02, height: 0.02, depth: 0.02, diffuseColor: [0, 0, 0]
    }, gl || ""); });
    if (eS) {
      s.eid = eS;
      safe(function () { api.setPosition(eS, s.x + 0.5, s.y + 0.4, s.z + 0.5); });
      signStyleFor(eS, s.line, s.col);
    }
  } else {
    signStyleFor(s.eid, s.line, s.col);
  }
}

function signPlaceOne() {
  var ids = safe(function () { return api.getPlayerIds(); }) || [];
  if (!ids.length) return;
  var p = ids[(Math.random() * ids.length) | 0];
  var pos = playerPos(p);
  if (!pos) return;
  var ang = Math.random() * Math.PI * 2;
  var sx = Math.floor(pos[0] + Math.cos(ang) * (6 + Math.random() * 3));
  var sz = Math.floor(pos[2] + Math.sin(ang) * (6 + Math.random() * 3));
  var loaded = true;
  try { loaded = api.isBlockInLoadedChunk(sx, Math.floor(pos[1]), sz); } catch (e) {}
  if (!loaded) return;
  var sy = groundYAny(sx, sz, pos[1]);
  if (sy == null) return;
  var nmS = "you";
  try {
    var nmIds = safe(function () { return api.getPlayerIds(); }) || ids;
    if (nmIds.length) nmS = api.getEntityName(nmIds[(Math.random() * nmIds.length) | 0]) || "you";
  } catch (e) {}
  var s = { x: sx, y: sy, z: sz,
            line: SPOOKY_SIGN_TPL[(Math.random() * SPOOKY_SIGN_TPL.length) | 0]
              .split("{n}").join(nmS) };
  signWrite(s);
  var cur = safe(function () { return api.getBlock(sx, sy, sz); });
  if (cur !== "Noticeboard Standing") return;
  spookySigns.push(s);
  if (spookySigns.length > 6) {
    var old = spookySigns.shift();
    var oc = safe(function () { return api.getBlock(old.x, old.y, old.z); });
    if (oc === "Noticeboard Standing") safe(function () { api.setBlock(old.x, old.y, old.z, "Air"); });
    if (old.eid) { safe(function () { api.deleteMeshEntity(old.eid); }); old.eid = null; }
  }
  soundTry(p, ["messageReceive"], 0.3, 1.1);
}

function signTick() {
  var t = now();
  if (!signNextAt) signNextAt = t + 25000;
  if (t >= signNextAt) {
    signNextAt = t + 45000 + Math.random() * 45000;
    signPlaceOne();
  }
  if (t >= signCheckAt) {
    signCheckAt = t + 3000;
    for (var i = 0; i < spookySigns.length; i++)
      (function (s) {
        var cur = safe(function () { return api.getBlock(s.x, s.y, s.z); });
        if (cur !== "Noticeboard Standing" && cur !== "Unloaded") signWrite(s);   // unbreakable
      })(spookySigns[i]);
  }
}

/* ============================================================
 * PRESENCE — Herobrine-style ambient tampering
 * Rare, silent, non-destructive: removed blocks restore after
 * 25s (and only if still air — never stomps player builds).
 * ============================================================ */

var presenceRestores = [];      // { x, y, z, name, at }
var presenceNextAt = 0;
var PRESENCE_EVERY = 9000;      // check cadence
var PRESENCE_CHANCE = 0.45;     // fire something on a check
var RESTORE_MS = 25000;

function presenceRestoreSweep() {
  var t = now();
  for (var i = presenceRestores.length - 1; i >= 0; i--) {
    var r = presenceRestores[i];
    if (t < r.at) continue;
    var cur = safe(function () { return api.getBlock(r.x, r.y, r.z); });
    if (cur === "Air") safe(function () { api.setBlock(r.x, r.y, r.z, r.name); });
    presenceRestores.splice(i, 1);
  }
}

function presenceRemove(x, y, z, name) {
  if (presenceRestores.length >= 80) return false;
  safe(function () { api.setBlock(x, y, z, "Air"); });
  presenceRestores.push({ x: x, y: y, z: z, name: name, at: now() + RESTORE_MS });
  return true;
}

/* Find one target block near the player. kind: "leaves" | "torch". */
function presenceFind(pos, kind) {
  for (var tries = 0; tries < 40; tries++) {
    var x = Math.floor(pos[0] + (Math.random() * 18 - 9));
    var y = Math.floor(pos[1] + (Math.random() * 7 - 3));
    var z = Math.floor(pos[2] + (Math.random() * 18 - 9));
    var name = safe(function () { return api.getBlock(x, y, z); });
    if (!name || name === "Unloaded" || name === "Air") continue;
    if (kind === "leaves" && name.toLowerCase().indexOf("leaf") >= 0) return [x, y, z, name];
    if (kind === "torch" && name === "Torch") return [x, y, z, name];
  }
  return null;
}

function footstepsBehind(p, pos) {
  var f = safe(function () { return api.getPlayerFacingInfo(p); });
  var bx = pos[0] - (f && f.dir ? f.dir[0] : 0) * 4 + (Math.random() * 2 - 1);
  var bz = pos[2] - (f && f.dir ? f.dir[2] : 0) * 4 + (Math.random() * 2 - 1);
  safe(function () { api.broadcastSound("grass", 0.55, 1, {
    playerIdOrPos: [bx, pos[1], bz], maxHearDist: 16, refDistance: 5
  }); });
}

function presenceFire(p) {
  var pos = playerPos(p);
  if (!pos) return false;
  var alive = safe(function () { return api.getHealth(p); });
  if (!alive || alive <= 0) return false;

  /* Never stack on an active chase — presence is for the quiet. */
  var d = grinDistance(p);
  if (d != null && d < 14) return false;

  var roll = Math.random();
  if (roll < 0.35) {
    var stripN = presenceStrip(p, pos);
    if (stripN) return true;
  } else if (roll < 0.6) {
    /* A torch snuffs — darkness, briefly. */
    var th = presenceFind(pos, "torch");
    if (th) return presenceRemove(th[0], th[1], th[2], th[3]);
  }
  /* Fallback / quiet option: footsteps that stop when you turn. */
  footstepsBehind(p, pos);
  return true;
}

/* Best-effort sound ids: invalid ids no-op (or throw → caught),
 * valid ones play — layered attempts are fine. */
function soundTry(p, ids, vol, pitch) {
  for (var i = 0; i < ids.length; i++) {
    (function (id) { safe(function () { api.playSound(p, id, vol, pitch); }); })(ids[i]);
  }
}

/* Gumbo's wind-charged creeper: boom WITHOUT terrain damage. */
function safeBoom(pos) {
  var ids = safe(function () { return api.getPlayerIds(); }) || [];
  for (var i = 0; i < ids.length; i++) {
    (function (pp) {
      var pq = playerPos(pp);
      if (!pq) return;
      if (len3(sub3(pq, pos)) > 26) return;
      safe(function () { api.shakePlayerCamera(pp, 0.65, 450); });
      safe(function () { api.playSound(pp, "hit1", 1.0, 0.5); });
      fxTint(pp, [1, 0.72, 0.25, 0.2], 260);
    })(ids[i]);
  }
  safe(function () { api.broadcastSound("hit1", 1.0, 0.45, {
    playerIdOrPos: pos, maxHearDist: 30, refDistance: 8
  }); });
  var npb = nearestPlayer();
  if (npb) soundTry(npb, ["hauntedHorrorImpact"], 1.0, 0.8);
}

var stripQueue = [];     // [x, y, z, name] — drained40/frame, never hitches

function stripDrain() {
  var n = 0;
  while (stripQueue.length && n < 40) {
    var q = stripQueue.shift();
    presenceRemove(q[0], q[1], q[2], q[3]);
    n++;
  }
}

/* Gumbo's fill ... air replace birch_leaves destroy: a whole box
 * of leaves (and some logs) ahead vanishes, then the boom. */
function presenceStrip(p, pos) {
  var f = safe(function () { return api.getPlayerFacingInfo(p); });
  var fx = f && f.dir ? f.dir[0] : 0, fz = f && f.dir ? f.dir[2] : 1;
  var fl = Math.sqrt(fx * fx + fz * fz) || 1; fx /= fl; fz /= fl;
  var cx = Math.floor(pos[0] + fx * 7), cz = Math.floor(pos[2] + fz * 7);
  var cy = Math.floor(pos[1]);
  var found = 0;
  for (var dx = -3; dx <= 3; dx++)
    for (var dy = -4; dy <= 4; dy++)
      for (var dz = -3; dz <= 3; dz++) {
        var x = cx + dx, y = cy + dy, z = cz + dz;
        var name = safe(function () { return api.getBlock(x, y, z); });
        if (!name || name === "Unloaded" || name === "Air") continue;
        if (name.toLowerCase().indexOf("leaf") >= 0 || (name.indexOf("Log") >= 0 && Math.random() < 0.25)) {
          stripQueue.push([x, y, z, name]);
          found++;
        }
      }
  if (found) {
    safeBoom([cx + 0.5, cy + 1, cz + 0.5]);
    tauntSend(p, "gone.", ICONS.event);
  }
  return found;
}

function presenceTick(frame) {
  presenceRestoreSweep();
  if (stripQueue.length) stripDrain();
  if (hallu) return;                               // big events own the stage
  if (frame % (20 * 9) !== 0) return;                 // every 9s
  var t = now();
  if (t < presenceNextAt) return;
  presenceNextAt = t + PRESENCE_EVERY + Math.random() * 6000;
  if (Math.random() > PRESENCE_CHANCE) return;
  var p = nearestPlayer();
  if (!p) return;
  safe(function () { presenceFire(p); });
}

/* ============================================================
 * HALLUCINATIONS — big scripted reality glitches
 * silhouette · empty world · clone room · jumpscare · corrupt chat
 * One at a time, 60-120s gaps, never during an active chase.
 * ============================================================ */

var hallu = null;            // { kind, p, until, t0, ret, ... }
var halluNextAt = 0;
var corruptUntil = 0;
var halluBlocks = [];        // { x, y, z, old } — restored on end

function garble(s) {
  var map = {
    a: "а", e: "е", o: "о", i: "і", u: "υ", s: "ѕ", c: "с",
    p: "р", x: "х", y: "у", A: "А", E: "Е", O: "О",
    H: "Н", B: "В", M: "М", T: "Т", K: "К"
  };
  var marks = ["\u0301", "\u0303", "\u0304", "\u0336", "\u0338", "\u0331"];
  var out = "";
  s = String(s).slice(0, 120);
  for (var i = 0; i < s.length; i++) {
    var ch = s[i], r = Math.random();
    if (map[ch] && r < 0.3) out += map[ch];
    else if (r < 0.42) out += ch + marks[(Math.random() * marks.length) | 0];
    else if (r < 0.5) out += ch + ch;
    else if (r < 0.62) out += ch.toUpperCase() === ch ? ch.toLowerCase() : ch.toUpperCase();
    else out += ch;
  }
  return out;
}

var GIBBERISH = [
  "ǝɯɐ ʇǝlɯǝ ʞɔnq",
  "\u2593\u2592\u2591 i can see the code \u2591\u2592\u2593",
  "help help help help help",
  "ʇɥǝ ʍoʅʞ ıs ƃｏиɠ ʇｏ ｏᴘᴇɴ",
  "error: soul not found",
  "\u2588\u2580\u2590 behind you \u2590\u2580\u2588"
];

function groundY(x, z, fromY) {
  for (var y = Math.floor(fromY) + 8; y > Math.floor(fromY) - 18; y--) {
    var yy = y;
    var n = safe(function () { return api.getBlock(x, yy, z); });
    if (n === "Unloaded") return null;
    if (n && n !== "Air") return yy + 1;
  }
  return null;
}

/* Same scan, but steps sideways when the exact column is unloaded
 * (world edges / chunk seams) before giving up. */
function groundYAny(x, z, fromY) {
  var g = groundY(x, z, fromY);
  if (g != null) return g;
  var offs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1],
              [2,0],[-2,0],[0,2],[0,-2],[2,1],[-2,-1],[1,2],[-1,-2]];
  for (var i = 0; i < offs.length; i++) {
    g = groundY(x + offs[i][0], z + offs[i][1], fromY);
    if (g != null) return g;
  }
  return null;
}

function halluBlock(x, y, z, name) {
  for (var i = 0; i < halluBlocks.length; i++) {
    var b = halluBlocks[i];
    if (b.x === x && b.y === y && b.z === z) return true;   // already tracked
  }
  var old = safe(function () { return api.getBlock(x, y, z); });
  if (!old || old === "Unloaded") return false;
  safe(function () { api.setBlock(x, y, z, name); });
  halluBlocks.push({ x: x, y: y, z: z, old: old });
  return true;
}

var halluClearQueued = false;
function halluClearBlocks() {
  var np = nearestPlayer();
  var pp = np ? playerPos(np) : null;
  var keep = [];
  for (var i = 0; i < halluBlocks.length; i++) {
    var b = halluBlocks[i];
    /* Never entomb the player while restoring — but R53: a skipped
     * cell used to be DROPPED from the list, leaving its glass frame
     * standing forever (image-57). Keep it and retry until clear. */
    if (pp && Math.abs(pp[0] - b.x) < 0.7 && Math.abs(pp[1] - b.y) < 1.7 &&
        Math.abs(pp[2] - b.z) < 0.7) { keep.push(b); continue; }
    (function (bb) {
      safe(function () { api.setBlock(bb.x, bb.y, bb.z, bb.old); });
    })(b);
  }
  halluBlocks = keep;
  if (halluBlocks.length && !halluClearQueued) {
    halluClearQueued = true;
    blockJobs.push(function retryGlass() {
      /* One pass per queue turn; requeue at the TAIL so a player
       * camped on a cell can never stall the whole job queue. */
      halluClearBlocks();
      if (halluBlocks.length) { blockJobs.push(retryGlass); return true; }
      halluClearQueued = false;
      return true;
    });
  }
}

/* REAL DAMAGE SYSTEM (user: "player isnt really taking damage").
 * Every scare that lands costs HP —700ms i-frames so one moment
 * never double-dips. grinCatch keeps its own 3-strike system. */
var hurtAt = {};
/* ARMOR REDUCTION (user #6: "everything is bypassing armor protection").
 * Reads what the player actually wears (equip slots 47-51), sums the
 * official per-piece percentages, cuts incoming damage by that percent. */
var ARMOR_PROT = {
  "Wood Helmet": 5.97, "Wood Chestplate": 11.98, "Wood Leggings": 4.8,
  "Wood Boots": 9.18, "Wood Gauntlets": 4.1,
  "Iron Helmet": 7.98, "Iron Chestplate": 17.16, "Iron Leggings": 6.63,
  "Iron Boots": 13.06, "Iron Gauntlets": 5.97,
  "Gold Helmet": 9.43, "Gold Chestplate": 19.96, "Gold Leggings": 9.18,
  "Gold Boots": 14.88, "Gold Gauntlets": 7.98,
  "Diamond Helmet": 11.98, "Diamond Chestplate": 22.49, "Diamond Leggings": 9.43,
  "Diamond Boots": 17.68, "Diamond Gauntlets": 9.18,
  "Fur Chestplate": 17.16,        /* fur set = iron chest numbers */
  "Spiked Boots": 5.97,
  "Mining Helmet": 5.97           /* mining set = wood helm numbers */
};
function WOOD_DYE(n) {
  return /^Wood (Helmet|Chestplate|Leggings|Boots|Gauntlets)$/.test(n);
}
function armorProtection(p) {
  var pct = 0, i, nm;
  for (i = 47; i <= 51; i++) {
    var it = safe(function () { return api.getItemSlot(p, i); });
    if (!it || !it.name) continue;
    nm = it.name;
    var pctP = ARMOR_PROT[nm] || 0;
    if (!pctP && WOOD_DYE(nm)) pctP = ARMOR_PROT[nm.replace("Wood ", "")] || 5.97;
    pct += pctP;
  }
  if (pct > 75) pct = 75;          /* diminishing returns — never full immunity */
  return pct;
}
/* Always applied — raw kills pass through this too (a -99999 stays lethal). */
function armorDamage(p, dmg) {
  var raw = Math.max(1, Math.round(dmg));
  var real = Math.max(1, Math.round(raw * (1 - armorProtection(p) / 100)));
  safe(function () { api.applyHealthChange(p, -real, undefined, true); });
  return real;
}
function hurtPlayer(p, dmg, src) {
  if (!p || !dmg || dmg <= 0) return false;
  var tH = now();
  if (hurtAt[p] && tH - hurtAt[p] < 700) return false;
  var hH = safe(function () { return api.getHealth(p); }) || 0;
  if (hH <= 0) return false;
  hurtAt[p] = tH;
  if (hasCustomItem(p, "Ashen Plate")) dmg = Math.max(1, Math.round(dmg * 0.8));
  armorDamage(p, Math.max(1, Math.round(dmg)));
  fxTint(p, [0.5, 0, 0, 0.26], 300);
  return true;
}

function jumpHit(p, strength) {
  grinDamageAt = now();
  safe(function () { api.playSound(p, "hit1", 1.0, 0.8); });
  safe(function () { api.shakePlayerCamera(p, strength || 0.9, 600); });
  lightFlicker(p);
  hurtPlayer(p, Math.round(14 + (strength || 0.9) * 4), "jolt");   /* R57: ~18 — tension, not termination */
  FE.hitAt = now(); FE.lastStrike = now();
}

/* Read a player's REAL cosmetics — api.getPlayerCosmetic exists
 * (docs part2), so copies wear the exact skin of their source. */
function playerCosmetics(p) {
  var parts = { skin: "skin_0_0", hat: "hat_none", head: "head_none",
    eyebrows: "eyebrows_none", eyes: "eyes_none", back: "back_none",
    body: "body_none", legs: "legs_none", shoes: "shoes_none" };
  for (var k in parts) {
    var v = safe((function (key) {
      return function () { return api.getPlayerCosmetic(p, key); };
    })(k));
    if (v && typeof v === "string") parts[k] = v;
  }
  return parts;
}

/* A still "player" — EXACT skin of p, engine nametag = their name. */
function spawnClone(at, p, name, sz) {
  var body = safe(function () { return api.attemptCreateMeshEntity("Person", {
    size: sz || 1.0, pose: "standing",
    textures: p ? playerCosmetics(p) : {
      skin: "skin_0_0", hat: "hat_none", head: "head_none",
      eyebrows: "eyebrows_none", eyes: "eyes_none", back: "back_none",
      body: "body_none", legs: "legs_none", shoes: "shoes_none"
    }
  }, name || "", { doPhysics: true, collidesEntities: true, collideBits: 1, collideMask: 1,
                   widthExpandAmt: 0.5, heightExpandAmt: 1.0 }); });
  safe(function () { api.setPosition(body, at[0], at[1], at[2]); });
  if (p) {
    var pp = playerPos(p);
    if (pp) safe(function () { api.setEntityHeading(body, Math.atan2(pp[0] - at[0], pp[2] - at[2])); });
  }
  return body;
}

/* ============ FAKE PLAYERS (user: "fake players would be nice") ====
 * ghost chat from other players' names, walk/run-pasts with real walk
 * cycles, the stare, face-jumpscares, cheap hits. One at a time. */
var fake = null;          // active visual fake { kind, mesh, ... }
var fakeAt = 0;           // next behavior roll
var fakeChatAt = 0;       // next ghost chat line
/* LORE (user: "i want the lore too") — the Green One charges with the
 * world's own words; the fog whispers them too. */
var LORE_GREEN = ["the leaves went first.", "the copy is sloppy.",
  "it counts your blinks.", "eight. it needed eight.",
  "the fog is breathing.", "you will not be the last detail dropped."];
var LORE_WHISPER = ["one more look behind you.", "it counts your blinks.",
  "the fog is breathing.", "dont count the dark spots.",
  "flicker means it's close.", "i'll wait."];
var FAKE_CHAT = [
  "anyone else hear that?", "im at the door", "dont go in the cave",
  "someone is following me", "who just said that", "brb something's wrong",
  "im outside now", "run", "help", "that wasn't me who said that",
  "why is your light off", "i can see you from here", "don't turn around",
  "my game is glitching out", "something is in spawn with me",
  "whos in the tunnel with me", "i didn't join that game", "behind you",
  "flicker means it's close", "the leaves went first",
  "don't count the dark spots", "it counts your blinks now"
];
function fakeName() {
  var ids = safe(function () { return api.getPlayerIds(); }) || [];
  if (!ids.length) return null;
  return ids[(Math.random() * ids.length) | 0];
}
/* GUEST NAMES (user: study bloxd's guest scheme — Adjective+Noun +
 * 7-8 digits, exactly like "SpeedyRaccoon55718888") + BLOXD-EXACT
 * system lines (user screenshot, verbatim): "X left" / "X joined" /
 * "X combat logged and was killed." */
var GUEST_ADJ = ["Speedy", "Cheeky", "Surly", "Beloved", "Crazy",
  "Sneaky", "Grumpy", "Jolly", "Shifty", "Fuzzy", "Dizzy", "Lucky",
  "Wild", "Swift", "Tiny", "Mighty", "Odd", "Salty", "Cozy", "Bouncy"];
var GUEST_NOUN = ["Raccoon", "Wolf", "Wizard", "Cheese", "Fox",
  "Ninja", "Pirate", "Ghost", "Zombie", "Knight", "Panda", "Frog",
  "Robot", "Dragon", "Bandit", "Yeti", "Crab", "Snail", "Goblin",
  "Slime", "Otter", "Hamster", "Pickle", "Waffle"];
function guestName() {
  var a = GUEST_ADJ[(Math.random() * GUEST_ADJ.length) | 0];
  var nn = GUEST_NOUN[(Math.random() * GUEST_NOUN.length) | 0];
  var dgs = "" + (1000000 + ((Math.random() * 9000000) | 0));
  if (Math.random() < 0.3) dgs += (Math.random() * 10) | 0;  /* 8th digit, sometimes */
  return a + nn + dgs;
}
function sysLeaveLine() {
  var g = guestName();
  var r = Math.random();
  return r < 0.62 ? g + " left"
    : r < 0.85 ? g + " joined"
    : g + " combat logged and was killed.";
}
function fakeDespawn(vol, pitch, snd) {
  if (fake && fake.mesh) safe(function () { api.deleteMeshEntity(fake.mesh); });
  if (fake && fake.vic && snd) soundTry(fake.vic, [snd], vol || 0.5, pitch || 0.8);
  fake = null;
}
function fakeChatLine() {
  var src = fakeName();
  if (!src) return;
  var nm = safe(function () { return api.getEntityName(src); }) || "";
  if (!nm) return;
  if (Math.random() < 0.08) {
    /* BLOXD-EXACT system line (user screenshot) — guests only */
    safe(function () { api.broadcastMessage(sysLeaveLine()); });
    return;
  }
  var line;
  if (!grinMesh && !hallu && Math.random() < 0.5)
    line = WARM_FAKE[(Math.random() * WARM_FAKE.length) | 0];
  else
    line = FAKE_CHAT[(Math.random() * FAKE_CHAT.length) | 0];
  safe(function () { api.broadcastMessage(nm + ": " + line); });
}
var FAKE_WALK_ANIM = {
  animationDurationMs: 380, loop: true,
  nodeAnimations: {
    LegLeftMesh: { timeline: [
      { timeFraction: 0, rotation: [0.7, 0, 0] },
      { timeFraction: 0.5, rotation: [-0.7, 0, 0] },
      { timeFraction: 1, rotation: [0.7, 0, 0] } ] },
    LegRightMesh: { timeline: [
      { timeFraction: 0, rotation: [-0.7, 0, 0] },
      { timeFraction: 0.5, rotation: [0.7, 0, 0] },
      { timeFraction: 1, rotation: [-0.7, 0, 0] } ] },
    ArmLeftMesh: { timeline: [
      { timeFraction: 0, rotation: [-0.6, 0, 0.25] },
      { timeFraction: 0.5, rotation: [0.6, 0, 0.25] },
      { timeFraction: 1, rotation: [-0.6, 0, 0.25] } ] },
    ArmRightMesh: { timeline: [
      { timeFraction: 0, rotation: [0.6, 0, -0.25] },
      { timeFraction: 0.5, rotation: [-0.6, 0, -0.25] },
      { timeFraction: 1, rotation: [0.6, 0, -0.25] } ] },
    TorsoNode: { timeline: [
      { timeFraction: 0, rotation: [0.18, 0, 0] },
      { timeFraction: 0.5, rotation: [0.24, 0, 0] },
      { timeFraction: 1, rotation: [0.18, 0, 0] } ] } }
};
function fakeSpawn(kind, vic) {
  if (fake) return;
  var pos = playerPos(vic);
  if (!pos) return;
  var src = fakeName();
  if (!src) return;
  var f = safe(function () { return api.getPlayerFacingInfo(vic); });
  var fx = f && f.dir ? f.dir[0] : 0, fz = f && f.dir ? f.dir[2] : 1;
  var px = -fz, pz = fx;                          // perpendicular
  var nm = safe(function () { return api.getEntityName(src); }) || "";
  var tF = now(), x = 0, y = 0, z = 0, dx = 0, dz = 0, speed = 0,
      maxTrav = 0, until = tF + 14000;
  if (kind === "walk" || kind === "run") {
    var side = Math.random() < 0.5 ? 1 : -1;
    var back = kind === "walk" ? 14 : 17;
    x = pos[0] - fx * back + px * 6 * side;
    z = pos[2] - fz * back + pz * 6 * side;
    y = groundYAny(Math.floor(x), Math.floor(z), pos[1]);
    if (y == null) y = Math.floor(pos[1]);
    /* crossing path, left→right of the view */
    dx = -px * side; dz = -pz * side;
    speed = kind === "walk" ? 3.3 : 7.2;
    maxTrav = kind === "walk" ? 30 : 36;
  } else if (kind === "stare") {
    x = pos[0] - fx * 11 + px * 3;
    z = pos[2] - fz * 11 + pz * 3;
    y = groundYAny(Math.floor(x), Math.floor(z), pos[1]);
    if (y == null) y = Math.floor(pos[1]);
    speed = 0;
    until = tF + 11000;
  } else if (kind === "jump") {
    x = pos[0] + fx * 0.9; z = pos[2] + fz * 0.9;
    y = Math.floor(pos[1]);
    speed = 0; until = tF + 1500;
  } else if (kind === "hit") {
    x = pos[0] + fx * 1.3 + px * 1.1;
    z = pos[2] + fz * 1.3 + pz * 1.1;
    y = Math.floor(pos[1]);
    speed = 0; until = tF + 1000;
  } else return;
  var mesh = spawnClone([x, y, z], src, nm, 1.0);
  if (!mesh) return;
  if (kind === "walk" || kind === "run") {
    safe(function () { api.setEntityHeading(mesh, Math.atan2(dx, dz)); });
    var dur = kind === "walk" ? 380 : 250;
    var anim = {};
    for (var kA in FAKE_WALK_ANIM) anim[kA] = FAKE_WALK_ANIM[kA];
    anim.animationDurationMs = dur;
    safe(function () { api.animateEntity(mesh, anim, 0, 1.6); });
  } else {
    safe(function () { api.setEntityHeading(mesh, Math.atan2(pos[0] - x, pos[2] - z)); });
  }
  fake = { kind: kind, mesh: mesh, vic: vic, x: x, y: y, z: z,
           dx: dx, dz: dz, speed: speed, trav: 0, maxTrav: maxTrav,
           until: until, last: tF, looked: 0, gr: 0 };
  if (kind === "jump") {
    safe(function () { api.shakePlayerCamera(vic, 0.5, 550); });
    safe(function () { api.playSound(vic, "impact", 1.0, 0.9); });
    fxTint(vic, [0.5, 0, 0, 0.3], 250);
    lightFlicker(vic);
  } else if (kind === "hit") {
    safe(function () { api.shakePlayerCamera(vic, 0.32, 380); });
    safe(function () { api.playSound(vic, "hit1", 1.0, 0.85); });
    var hfx = pos[0] - x, hfz = pos[2] - z;
    var hl = Math.sqrt(hfx * hfx + hfz * hfz) || 1;
    safe(function () { api.applyImpulse(vic, (hfx / hl) * 4.5, 2.4, (hfz / hl) * 4.5); });
    hurtPlayer(vic, 5, "jolt");
  } else if (kind === "stare") {
    soundTry(vic, ["wraithGrunt1"], 0.5, 0.9);
  } else {
    soundTry(vic, ["pulseFromTheDark"], 0.6, kind === "run" ? 1.1 : 1);
  }
}
function fakeTick() {
  if (!fake) return;
  var tF = now();
  if (tF >= fake.until) { fakeDespawn(0.4, 0.8, "cryptWhoosh"); return; }
  var vic = fake.vic;
  var pos = playerPos(vic);
  if (!pos) { fakeDespawn(); return; }
  if (fake.speed > 0) {
    var dt = Math.min(0.05, (tF - fake.last) / 1000);
    fake.last = tF;
    var step = fake.speed * dt;
    fake.x += fake.dx * step; fake.z += fake.dz * step;
    fake.trav += step;
    if (++fake.gr % 8 === 0) {
      var gy = groundYAny(Math.floor(fake.x), Math.floor(fake.z), fake.y);
      if (gy != null) fake.y = gy;
    }
    safe(function () { api.setPosition(fake.mesh, fake.x, fake.y, fake.z); });
    if (fake.kind === "walk") {
      var vx = pos[0] - fake.x, vz = pos[2] - fake.z;
      var dd = Math.sqrt(vx * vx + vz * vz) || 1;
      var fv = safe(function () { return api.getPlayerFacingInfo(vic); });
      var ffx = fv && fv.dir ? fv.dir[0] : 0, ffz = fv && fv.dir ? fv.dir[2] : 1;
      if ((ffx * vx + ffz * vz) / dd > 0.94 && dd < 26) fake.looked += dt;
      else fake.looked = 0;
      if (fake.looked > 2.2) {
        /* caught it staring back — freeze + face the player */
        fake.speed = 0;
        fake.until = tF + 2400;
        soundTry(vic, ["wraithGrunt1"], 0.55, 0.9);
      }
    }
    if (fake.trav >= fake.maxTrav) {
      fakeDespawn(0.4, 0.8, "cryptWhoosh");
      return;
    }
  } else if (fake.kind === "stare" || fake.speed === 0 && fake.trav > 0) {
    /* frozen: eyes locked on the player */
    safe(function () { api.setEntityHeading(fake.mesh,
      Math.atan2(pos[0] - fake.x, pos[2] - fake.z)); });
  }
}
function fakeRoll() {
  var tF = now();
  if (tF >= fakeChatAt) {
    fakeChatAt = tF + 35000 + Math.random() * 40000;
    fakeChatLine();
  }
  if (tF >= fakeAt && !fake && !hallu) {
    fakeAt = tF + (35000 + Math.random() * 35000) * fearTimeMult(nearestPlayer());
    var vic = nearestPlayer();
    if (!vic) return;
    /* R53 (user: "remove the fake npc clone models... only chats for
     * them"): no bodies walking around — the fake crowd only TALKS. */
    fakeChatLine();
    if (Math.random() < 0.35) fakeChatLine();
  }
}

/* Rapid-influx message pool: gibberish, fake leaks, binary. */
function corruptLine(p) {
  var r = Math.random();
  var nm = safe(function () { return api.getEntityName(p); }) || "you";
  if (r < 0.24) return GIBBERISH[(Math.random() * GIBBERISH.length) | 0];
  if (r < 0.36) {
    var s = "";
    for (var i = 0; i < 20; i++) s += Math.random() < 0.5 ? "0" : "1";
    return s;
  }
  if (r < 0.46) {
    /* BLOXD-EXACT system lines (user screenshot, verbatim) */
    return sysLeaveLine();
  }
  if (r < 0.56) {
    var a = (Math.random() * 254 + 1) | 0, b = (Math.random() * 254) | 0;
    return "ip 192.168." + a + "." + b + " — open";
  }
  if (r < 0.65) return garble("i am in your walls");
  if (r < 0.72) return garble("behind the screen") + " ███";
  if (r < 0.79) return "session logged · " + ((Math.random() * 99999) | 0);
  if (r < 0.88) return garble(nm) + " is mine now";
  if (r < 0.94) return garble("do not look at the sky");
  return garble("help me it is wearing my face");
}

/* BIG sealed black box: floor/roof/walls + ceiling glow
 * (faces faintly lit), interior carved to air. */
function buildVoidBox(pos, fx, fz, ahead, halfSz) {
  var bx = Math.floor(pos[0] + fx * ahead), bz = Math.floor(pos[2] + fz * ahead);
  var gy = groundYAny(bx, bz, pos[1]);
  if (gy == null) { bx = Math.floor(pos[0]); bz = Math.floor(pos[2]); gy = groundY(bx, bz, pos[1]); }
  if (gy == null) return null;
  var half = halfSz || 9;             // default19x19; silhouette/clone pass4/6
  var ix, iz, hy;
  for (ix = -half; ix <= half; ix++)
    for (iz = -half; iz <= half; iz++) {
      halluBlock(bx + ix, gy - 1, bz + iz, "Black Concrete");
      halluBlock(bx + ix, gy + 6, bz + iz, "Black Concrete");
      if (Math.abs(ix) === half || Math.abs(iz) === half)
        for (hy = 0; hy <= 5; hy++) halluBlock(bx + ix, gy + hy, bz + iz, "Black Concrete");
    }
  halluBlock(bx, gy + 5, bz, "Glowstone");      // faint face light
  var lg = safe(function () { return api.getBlock(bx, gy + 3, bz); });
  if (lg !== "Glowstone") {
    halluBlocks.pop();
    halluBlock(bx, gy + 3, bz, "Sea Lantern");
    var lg2 = safe(function () { return api.getBlock(bx, gy + 3, bz); });
    if (lg2 !== "Sea Lantern") halluBlocks.pop();
  }
  for (ix = -half + 1; ix <= half - 1; ix++)
    for (iz = -half + 1; iz <= half - 1; iz++)
      for (hy = 0; hy <= 5; hy++) halluBlock(bx + ix, gy + hy, bz + iz, "Air");
  return { cx: bx, cz: bz, gy: gy };
}

/* Frame-budget job queue: giant block loops are chunked across
 * ticks so no handler can trip the >5000ms world-code watchdog. */
var blockJobs = [];
function blockJobTick() {
  if (!blockJobs.length) return;
  var doneJ = false;
  try { doneJ = blockJobs[0](); } catch (eJ) { doneJ = true; }
  if (doneJ) blockJobs.shift();
}

/* HIDDEN SCENE SITES (user: build elsewhere, tp the player in —
 * nobody in the lobby sees players standing in boxes). */
var siteCache = {};
function sceneSite(p, key) {
  if (siteCache[key]) return siteCache[key];
  var q0 = playerPos(p);
  if (!q0) return null;
  /* TUNNEL FAR + HIGH (user: "y level should b high too, otherwise
   * terrain affects it") — platform in the air,10k away. site[3] =
   * sky flag; the event teleports you there and back. */
  var off = key === "tunnel" ? [10000, 10000] : [150, 40];
  var skyS = key === "tunnel";
  siteCache[key] = [Math.floor(q0[0]) + off[0],
    Math.floor(q0[1]) + (skyS ? 160 : 0), Math.floor(q0[2]) + off[1]];
  if (skyS) siteCache[key].push(true);
  return siteCache[key];
}
function sceneJob(p, key, buildFn) {
  var site = sceneSite(p, key);
  if (!site) return false;
  var skyJ = !!site[3];
  var origJ = playerPos(p);
  safe(function () { api.setPosition(p, site[0] + 0.5, site[1] + (skyJ ? 1.5 : 14), site[2] + 0.5); });
  /* clean entry (user #3): no leftover roll, full move speed on landing */
  safe(function () { api.setClientOption(p, "cameraRollTransitionMs", 400); });
  safe(function () { api.setClientOption(p, "cameraRoll", 0); });
  safe(function () { api.setClientOptionToDefault(p, "speedMultiplier"); });
  var wAt = now() + (key === "tunnel" ? 3500 : 1200);
  blockJobs.push(function () {
    if (now() < wAt) {
      /* PIN EVERY site while chunks load (user #3): the old code only
       * hovered sky sites — over tunnels you FELL through the unfinished
       * ground for seconds and couldn't move. */
      safe(function () { api.setPosition(p, site[0] + 0.5,
        site[1] + (skyJ ? 1.5 : 14), site[2] + 0.5); });
      safe(function () { api.setVelocity(p, 0, 0, 0); });
      return false;                          // let chunks load around the player
    }
    if (!hallu) {
      if (skyJ && origJ)
        safe(function () { api.setPosition(p, origJ[0], origJ[1], origJ[2]); });
      return true;
    }
    var gyS = skyJ ? site[1] : groundYAny(site[0], site[2], site[1] + 6);
    if (gyS == null) {
      for (var pxS = -14; pxS <= 14; pxS++)
        for (var pzS = -14; pzS <= 14; pzS++)
          (function (a, b) { safe(function () {
            api.setBlock(site[0] + a, site[1] - 1, site[2] + b, "Black Concrete");
          }); })(pxS, pzS);
      gyS = site[1];
    }
    buildFn(gyS, site);
    return true;
  });
  return true;
}

/* THE TUNNELS — huge hidden system (user: ~10x bigger, undiscoverable,
 * teleport in,15s, teleport back, Herobrine-lore signs). */
var TUNNEL_LINES = [
  "he was here.", "don't count the torches.", "one is missing.",
  "i can hear you mining.", "BRB - still watching", "the tunnels go deeper.",
  "you're not alone down here.", "still here.", "no exit this way.",
  "keep walking.", "it digs when you sleep.", "count to ten."
];
/* THE DEAD (user: "dead bodies... graves... of others, yourself") */
var DEAD_NAMES = ["Pim", "Joss", "Mara", "Osk", "Vera", "Tam", "Nel", "Bram"];
var CORPSE_LINES = ["still warm.", "it shifted an hour ago.",
  "dont touch it.", "counted twice.", "this one stayed."];
var WARM_FAKE = ["glad im not the only one in here",
  "this place is kinda cozy tbh", "im staying near spawn, all good",
  "first time in a horror map lol", "gonna just farm a bit, all good"];

/* FAKE LOBBY LIFE (user #11): joins, leaves, elaborate player chats and
 * wandering fake players — the "charon" of this round. */
var AMBIENT_N = 0, AMBIENT_LAST = -999999, AMBIENT_NEXT = 0, AMBIENT_TX = "";
var AMBIENT_Q = [];
var FAKE_BOTS = [];
var CHAT_ELAB = [
  "anyone else's torches going out or is it a me problem",
  "im at -32 y if anyone needs iron. dont come alone.",
  "wait who destroyed the wall at spawn",
  "why does %n keep standing still like that",
  "my skeleton didn't make a sound. it just watched me mine.",
  "ok whoever keeps placing red wool under my floor i can hear you",
  "im getting weird lag. like something is reading my inputs.",
  "dont logout mid-fight. it counts as leaving without saying bye.",
  "i can hear the fog. is that a feature",
  "found a torch tunnel. going in. if i stop typing you know why",
  "my base has one more room than i built. i counted three times.",
  "%n u there? your name walked past me while you were typing",
  "the leaves went first. then the birds. then the chat.",
  "someone keeps saying \"behind you\" but it's not in the chat",
  "im not mining at -32 anymore. something mined BACK.",
  "is it just me or did the fog get closer when i looked away",
  "who's the third one? i only see two of you",
  "my game is fine. my game has always been fine.",
  "dont look at the tree line. it counts looks.",
  "someone's been rebuilding my house. same blocks. worse taste.",
  "i joined this map3 days ago. the sign said welcome BACK.",
  "ok that wasnt me who said that",
  "my hotbar rearranged itself. i like the new order.",
  "%n, your skin looks different from the last time",
  "hold on, someone's at my do—",
  "if %n stops moving again, don't touch them. just watch."
];
var CHAT_THREADS = [
  [["A", "anyone got spare wood"], ["B", "yeah, 24 at my base"],
   ["A", "your base has a door i didn't build"]],
  [["A", "brb2 min"], ["B", "same"], ["A", "he's been saying brb for3 days"]],
  [["A", "im lagging bad"], ["B", "you're not lagging"],
   ["A", "your name just walked past me while you typed that"]],
  [["A", "did %n say anything to you"], ["B", "%n hasn't said anything all night"],
   ["A", "then who's typing"]],
  [["A", "first time on this map, pretty cool"], ["B", "no it isn't"],
   ["A", "..."]]
];
function expandFake(s, nmP) { return s.split("%n").join(nmP); }
function ambientSay(tx) { AMBIENT_TX = tx; AMBIENT_N++; safe(function () { api.broadcastMessage(tx); }); }
function ambientBeat(p) {
  var t = now();
  if (t < AMBIENT_NEXT) return false;
  AMBIENT_NEXT = t + 16000 + Math.random() * 22000;
  AMBIENT_LAST = t;
  AMBIENT_N++;
  var nmP = safe(function () { return api.getEntityName(p); }) || "you";
  var r = Math.random();
  if (r < 0.16) { ambientSay(guestName() + " joined"); }
  else if (r < 0.30) { ambientSay(guestName() + " left"); }
  else if (r < 0.42) {
    ambientSay(guestName() + " combat logged and was killed.");
  } else if (r < 0.76) {
    ambientSay(guestName() + ": " +
      expandFake(CHAT_ELAB[(Math.random() * CHAT_ELAB.length) | 0], nmP));
  } else if (r < 0.80) {
    var line2 = expandFake(CHAT_ELAB[(Math.random() * CHAT_ELAB.length) | 0], nmP);
    ambientSay(nmP + ": " + line2);           /* the replies arrive later */
  } else if (r < 0.96) {
    var th = CHAT_THREADS[(Math.random() * CHAT_THREADS.length) | 0];
    var nA = guestName(), nB = guestName();
    for (var iQ = 0; iQ < th.length; iQ++)
      AMBIENT_Q.push({ at: t + 1200 + iQ * 1900,
        tx: (th[iQ][0] === "A" ? nA : nB) + ": " + expandFake(th[iQ][1], nmP) });
  } else {
    ambientSpawnBot(p);
  }
  return true;
}
function ambientSpawnBot(p) {
  if (FAKE_BOTS.length >= 2) {
    var gL = FAKE_BOTS.shift();
    ambientSay(gL.name + " left");
    fakeDespawn(gL.m, 0.5, "whoosh1");
    return;
  }
  var ppB = playerPos(p); if (!ppB) return;
  var angB = Math.random() * Math.PI * 2, dR = 13 + Math.random() * 9;
  var bx = ppB[0] + Math.cos(angB) * dR, bz = ppB[2] + Math.sin(angB) * dR;
  var gyB = groundYAny(Math.floor(bx), Math.floor(bz), ppB[1]);
  if (gyB == null) gyB = Math.floor(ppB[1]);
  var idsB = safe(function () { return api.getPlayerIds(); }) || [p];
  var skinP = idsB[(Math.random() * idsB.length)|0];
  var mB2 = spawnClone([bx, gyB, bz], skinP, "");
  if (!mB2) return;
  var nmB = guestName();
  safe(function () { api.setTargetedPlayerSettingForEveryone(mB2, "nameTagInfo", {
    backgroundColor: "transparent",
    content: [{ str: nmB, style: { color: "#e7dfc8", colour: "#e7dfc8" } }]
  }, true); });
  safe(function () { api.animateEntity(mB2, FAKE_WALK_ANIM, 0, 1); });
  FAKE_BOTS.push({ m: mB2, name: nmB, x: bx, z: bz, y: gyB,
    ang: Math.random() * 6.28, spd: 0.04 + Math.random() * 0.035,
    turnAt: tNow() + 1500 + Math.random() * 2600, until: tNow() + 45000 });
  ambientSay(nmB + " joined");
}
function tNow() { return now(); }
function ambientFrame(p) {
  var t = now();
  ambientBeat(p);              /* joins/chats/fakes when due (gated inside) */
  /* flush queued thread lines */
  for (var iQ2 = AMBIENT_Q.length - 1; iQ2 >= 0; iQ2--) {
    if (t >= AMBIENT_Q[iQ2].at) {
      var qd = AMBIENT_Q.splice(iQ2, 1)[0];
      if (t - qd.at < 30000) { AMBIENT_TX = qd.tx; safe(function () { api.broadcastMessage(qd.tx); }); }
    }
  }
  /* wandering fake players */
  for (var iB = FAKE_BOTS.length - 1; iB >= 0; iB--) {
    (function (bt, idx) {
      var aliveB = safe(function () { return api.getPosition(bt.m); });
      if (!Array.isArray(aliveB) || t >= bt.until) {
        FAKE_BOTS.splice(idx, 1);
        if (Array.isArray(aliveB)) ambientSay(bt.name + " left");
        if (Array.isArray(aliveB)) fakeDespawn(bt.m, 0.5, "whoosh1");
        return;
      }
      if (t >= bt.turnAt) {
        bt.turnAt = t + 1800 + Math.random() * 2600;
        if (Math.random() < 0.65) bt.ang = Math.random() * Math.PI * 2;
      }
      var ppB2 = playerPos(p);
      if (ppB2) {
        var dxB = ppB2[0] - bt.x, dzB = ppB2[2] - bt.z;
        var dRB = Math.sqrt(dxB * dxB + dzB * dzB);
        if (dRB > 30) bt.ang = Math.atan2(dxB, dzB);
      }
      bt.x += Math.sin(bt.ang) * bt.spd;
      bt.z += Math.cos(bt.ang) * bt.spd;
      safe(function () { api.setPosition(bt.m, bt.x, bt.y, bt.z); });
      safe(function () { api.setEntityHeading(bt.m, bt.ang); });
    })(FAKE_BOTS[iB], iB);
  }
}
var graveEids = [];
var corpseMarks = [];
function corpseLine(x, y, z, text) {
  /* a line floating ON the body (user: "a line on them, creepy") */
  var eL = safe(function () { return api.attemptCreateMeshEntity("Box", {
    width: 0.02, height: 0.02, depth: 0.02, diffuseColor: [0, 0, 0]
  }, ""); });
  if (!eL) return null;
  safe(function () { api.setPosition(eL, x + 0.5, y + 0.8, z + 0.5); });
  safe(function () { api.setTargetedPlayerSettingForEveryone(eL, "nameTagInfo", {
    backgroundColor: "transparent",
    content: [{ str: text, style: { color: "#e7dfc8", colour: "#e7dfc8" } }]
  }, true); });
  if (typeof hallu !== "undefined" && hallu) {
    if (!hallu.meshes) hallu.meshes = [];
    hallu.meshes.push(eL);
  } else {
    graveEids.push(eL);
    while (graveEids.length > 10) {
      var oldG = graveEids.shift();
      safe(function () { api.deleteMeshEntity(oldG); });
    }
  }
  groundRetryAdd(eL, x + 0.5, y, z + 0.5, 0.8);   /* land with the body */
  return eL;
}
/* corpses ONLY on the ground (user #9): snap to real terrain or fail */
/* bodies land on the FLOOR (user: image-31 — corpses hovering over a
 * platform): when the ground chunk was NOT loaded at spawn the snap
 * fails and the fallback y floats. queue those meshes and re-snap
 * every so often until the ground answers. */
var groundRetry = [];
var groundRetryAt = 0;
function groundRetryAdd(m, tx, ty, tz, dy) {
  if (!m) return;
  /* ONE ENTRY PER MESH — a corpse passes through several builders;
   * duplicates triple the settle spam and burn the60-cap early. */
  for (var iR = 0; iR < groundRetry.length; iR++) {
    if (groundRetry[iR].m === m) {
      groundRetry[iR].tx = tx; groundRetry[iR].ty = ty;
      groundRetry[iR].tz = tz; groundRetry[iR].dy = dy || 0;
      return;
    }
  }
  groundRetry.push({ m: m, tx: tx, ty: ty, tz: tz, dy: dy || 0 });
  while (groundRetry.length > 60) groundRetry.shift();
}
function groundRetryTick() {
  var tG = now();
  if (tG < groundRetryAt) return;
  groundRetryAt = tG + 1200;
  for (var iG = groundRetry.length - 1; iG >= 0; iG--) {
    (function (eG, idx) {
      var aliveG = safe(function () { return api.getPosition(eG.m); });
      if (!Array.isArray(aliveG)) { groundRetry.splice(idx, 1); return; }
      /* Re-verify FOREVER from where the body actually is — ground can
       * be carved under a corpse at any time (image-33). */
      var yG = snapGroundY(aliveG[0], aliveG[1] + 4, aliveG[2]);
      if (yG == null) return;               /* still unloaded — next round */
      var tY = yG + eG.dy;
      if (Math.abs(tY - aliveG[1]) > 0.4)
        safe(function () { api.setPosition(eG.m, aliveG[0], tY, aliveG[2]); });
    })(groundRetry[iG], iG);
  }
}
function snapGroundY(x, y, z) {
  var fx2 = Math.floor(x), fz2 = Math.floor(z);
  for (var sy2 = Math.floor(y) + 6; sy2 > Math.floor(y) - 200; sy2--) {
    var bN2 = safe(function () { return api.getBlock(fx2, sy2, fz2); });
    if (bN2 === "Unloaded") return null;
    if (bN2 && bN2 !== "Air") return sy2 + 1;
  }
  return null;
}
var corpseMeshList = [];
function buildCorpse(bX, bY, bZ, face, entity, srcP) {
  /* ACTUAL body (user: "ACTUAL PLAYER BODY, just like the
   * doppelganger" — box anatomy SUCKS): a Person mesh in the SLEEPING
   * pose — lying flat and perfectly still, blood pooled around it.
   * entity=true = the stage-2 wraith's own body; srcP = the exact
   * skin of the player who died. */
  var texC = null;
  if (entity) texC = { skin: "skin_6", eyes: "eyes_13", hat: "hat_none",
    head: "head_none", eyebrows: "eyebrows_none", back: "back_none",
    body: "body_none", legs: "legs_none", shoes: "shoes_none" };
  else if (srcP) texC = playerCosmetics(srcP);
  var mC = safe(function () { return api.attemptCreateMeshEntity("Person", {
    size: entity ? 1.15 : 1, pose: "sleeping",
    textures: texC || { skin: "skin_0_0", hat: "hat_none", head: "head_none",
      eyebrows: "eyebrows_none", eyes: "eyes_0_0", back: "back_none",
      body: "body_none", legs: "legs_none", shoes: "shoes_none" }
  }, ""); });
  if (!mC) return null;
  var ySnap = snapGroundY(bX, bY, bZ);
  if (ySnap != null) bY = ySnap;              /* never float (user #9) */
  safe(function () { api.setPosition(mC, bX + 0.5, bY + 0.4, bZ + 0.5); });
  groundRetryAdd(mC, bX + 0.5, bY, bZ + 0.5, 0.4);   /* re-verify forever — support can vanish (image-33) */
  safe(function () { api.setTargetedPlayerSettingForEveryone(mC,
    "lockHeadToBody", true, true); });
  safe(function () { api.setEntityHeading(mC, face ? 0 : Math.PI / 2); });
  safe(function () { api.setTargetedPlayerSettingForEveryone(mC, "nameTagInfo", {
    backgroundColor: "transparent", content: [] }, true); });
  corpseMeshList.push([mC]);
  while (corpseMeshList.length > 12) {
    var oldC = corpseMeshList.shift();
    for (var oI = 0; oI < oldC.length; oI++)
      (function (mO) { safe(function () { api.deleteMeshEntity(mO); }); })(oldC[oI]);
  }
  /* BLOOD (user: "some blood spilt"): pool by the body + splatter,
   * laid flat on the floor around it. R54 (#2): every cell remembers
   * what was under it so the whole scene can clear itself in a minute. */
  var bloodCells = [];
  var redTry = ["Red Wool", "Red Concrete", "Redstone Block", "Brick Block"];
  var redB = null;
  var oldProbe = safe(function () { return api.getBlock(bX + 1, bY - 1, bZ + 2); });
  for (var rT = 0; rT < redTry.length; rT++) {
    (function (nmR) {
      safe(function () { api.setBlock(bX + 1, bY - 1, bZ + 2, nmR); });
    })(redTry[rT]);
    var chkB = safe(function () { return api.getBlock(bX + 1, bY - 1, bZ + 2); });
    if (chkB === redTry[rT]) { redB = redTry[rT]; break; }
  }
  if (redB) {
    bloodCells.push([bX + 1, bY - 1, bZ + 2, oldProbe || "Air"]);
    var pool = [[0, 2], [1, 2], [2, 2], [1, -2], [0, -2], [3, 1], [3, -1],
                [-1, 1], [-1, -1], [4, 0], [4, 2], [-2, 0]];
    for (var bI2 = 0; bI2 < pool.length; bI2++) {
      if (Math.random() < 0.25) continue;
      /* R54 FIX: pool [1,2] IS the probe cell already recorded above —
       * a second push would capture the red it just laid and the minute
       * restore would write red back (flaky "blood never cleared"). */
      if (pool[bI2][0] === 1 && pool[bI2][1] === 2) continue;
      (function (dxB, dzB) {
        var oldP = safe(function () { return api.getBlock(bX + dxB, bY - 1, bZ + dzB); });
        safe(function () { api.setBlock(bX + dxB, bY - 1, bZ + dzB, redB); });
        bloodCells.push([bX + dxB, bY - 1, bZ + dzB, oldP || "Air"]);
      })(pool[bI2][0], pool[bI2][1]);
    }
  }
  corpseMarks.push([bX, bY, bZ]);
  if (corpseMarks.length > 24) corpseMarks.shift();
  /* R54 (user #2): the blood and the body disappear after a minute. */
  fxTestAt(60000, function () {
    for (var iBC = 0; iBC < bloodCells.length; iBC++)
      (function (cBC) { safe(function () { api.setBlock(cBC[0], cBC[1], cBC[2], cBC[3]); }); })(bloodCells[iBC]);
    safe(function () { api.deleteMeshEntity(mC); });
  });
  return bY;
}

function figSetPos(x, y, z) {
  if (!hallu || !hallu.figIds) return;
  for (var fI = 0; fI < hallu.figIds.length; fI++)
    (function (mF) { if (mF) safe(function () { api.setPosition(mF, x, y, z); }); })(hallu.figIds[fI]);
}
function figSetHead(h) {
  if (!hallu || !hallu.figIds) return;
  for (var fI2 = 0; fI2 < hallu.figIds.length; fI2++)
    (function (mF2) { if (mF2) safe(function () { api.setEntityHeading(mF2, h); }); })(hallu.figIds[fI2]);
}
function figSetScale(s) {
  if (!hallu || !hallu.figIds) return;
  for (var fI3 = 0; fI3 < hallu.figIds.length; fI3++)
    (function (mF3) { if (mF3) safe(function () { api.setLifeformScale(mF3, s); }); })(hallu.figIds[fI3]);
}
function deathCorpse(p) {
  var pd = playerPos(p);
  if (!pd) return;
  var dX = Math.floor(pd[0]), dY = Math.floor(pd[1]), dZ = Math.floor(pd[2]);
  try { if (!api.isBlockInLoadedChunk(dX, dY, dZ)) return; } catch (e) { return; }
  var nmD = safe(function () { return api.getEntityName(p); }) || "you";
  var yDC = buildCorpse(dX, dY, dZ, Math.random() < 0.5 ? 0 : 1, false, p);
  if (yDC == null) yDC = dY;
  var lineE = corpseLine(dX, yDC, dZ, nmD + " stopped here.");
  if (lineE) fxTestAt(60000, function () {
    safe(function () { api.deleteMeshEntity(lineE); });
  });
  lastDeathSpot = [dX, yDC, dZ];
}
var lastDeathSpot = null;
/* PERSISTENCE (idea #4): every death the entity caused, remembered. */
var deathRecord = [];
var grinRecAt = 0;
function buildTunnelSystem(gyT, oxT, ozT, pT) {
  var sbT = function (x, y, z, n) {
    safe(function () { api.setBlock(x, y, z, n); });
  };
  var wallT = function () { return Math.random() < 0.4 ? "Messy Stone" : "Stone"; };
  var iX, kY;
  /* ENTRANCE PAD (user: "holes in the starting end — cover em") */
  for (iX = -9; iX <= 7; iX++)
    for (var jP = -5; jP <= 7; jP++) {
      sbT(oxT + iX, gyT, ozT + jP, "Stone");
      sbT(oxT + iX, gyT - 1, ozT + jP, "Stone");
    }
  /* main corridor: +X,50 long,3 wide, interior4 tall */
  for (iX = 0; iX <= 50; iX++)
    for (var jZ = 0; jZ <= 2; jZ++) {
      sbT(oxT + iX, gyT, ozT + jZ, "Stone");
      for (kY = 1; kY <= 3; kY++) sbT(oxT + iX, gyT + kY, ozT + jZ, "Air");
      sbT(oxT + iX, gyT + 4, ozT + jZ, "Stone");
      if (jZ === 0 || jZ === 2) {
        var wZ = jZ === 0 ? -1 : 3;
        sbT(oxT + iX, gyT, ozT + wZ, "Stone");
        sbT(oxT + iX, gyT + 1, ozT + wZ, wallT());
        sbT(oxT + iX, gyT + 2, ozT + wZ, wallT());
        sbT(oxT + iX, gyT + 3, ozT + wZ, "Stone");
      }
    }
  /* four branches, each ending in a chamber */
  var branches = [[12, -1, 14], [12, 1, 14], [26, -1, 12], [40, 1, 16]];
  for (var bI = 0; bI < branches.length; bI++) {
    var bX = branches[bI][0], bDir = branches[bI][1], bLen = branches[bI][2];
    for (var bS = 0; bS < bLen; bS++) {
      var bz = bDir < 0 ? (ozT - 1 - bS) : (ozT + 3 + bS);
      sbT(oxT + bX - 1, gyT, bz, "Stone");
      sbT(oxT + bX, gyT, bz, "Stone");
      sbT(oxT + bX + 1, gyT, bz, "Stone");
      sbT(oxT + bX + 2, gyT, bz, "Stone");
      for (kY = 1; kY <= 3; kY++) {
        sbT(oxT + bX - 1, gyT + kY, bz, wallT());
        sbT(oxT + bX, gyT + kY, bz, "Air");
        sbT(oxT + bX + 1, gyT + kY, bz, "Air");
        sbT(oxT + bX + 2, gyT + kY, bz, wallT());
      }
      for (kY = 4; kY <= 4; kY++) {
        sbT(oxT + bX - 1, gyT + kY, bz, "Stone");
        sbT(oxT + bX, gyT + kY, bz, "Stone");
        sbT(oxT + bX + 1, gyT + kY, bz, "Stone");
        sbT(oxT + bX + 2, gyT + kY, bz, "Stone");
      }
      if (bS % 5 === 3) sbT(oxT + bX, gyT + 1, bz, "Red Torch");
    }
    /* chamber6x6, taller */
    var endZ = bDir < 0 ? (ozT - 1 - (bLen - 1)) : (ozT + 3 + (bLen - 1));
    for (var chX = -3; chX <= 3; chX++)
      for (var chZ = -3; chZ <= 3; chZ++) {
        var cX2 = oxT + bX + chX, cZ2 = endZ + chZ;
        sbT(cX2, gyT, cZ2, "Stone");
        for (kY = 1; kY <= 4; kY++) sbT(cX2, gyT + kY, cZ2, "Air");
        sbT(cX2, gyT + 5, cZ2, "Stone");
        if (Math.abs(chX) === 3 || Math.abs(chZ) === 3)
          for (kY = 1; kY <= 4; kY++) sbT(cX2, gyT + kY, cZ2, wallT());
      }
    sbT(oxT + bX - 2, gyT + 1, endZ - 2, "Red Torch");
    sbT(oxT + bX + 2, gyT + 1, endZ + 2, "Red Torch");
  }
  /* torch rhythm down the main hall */
  for (iX = 4; iX <= 48; iX += 4) {
    sbT(oxT + iX, gyT + 1, ozT, "Red Torch");
    if ((iX / 4) % 2 === 0) sbT(oxT + iX, gyT + 1, ozT + 2, "Red Torch");
  }
  /* dead-end shrine: cobble pillar + red torch (herobrine lore) */
  sbT(oxT + 50, gyT + 1, ozT + 1, "Cobblestone");
  sbT(oxT + 50, gyT + 2, ozT + 1, "Cobblestone");
  sbT(oxT + 50, gyT + 3, ozT + 1, "Red Torch");
  /* SEAL THE FAR END (user: "it isnt close off at the end") */
  for (var eZ = -1; eZ <= 3; eZ++) {
    sbT(oxT + 51, gyT, ozT + eZ, "Stone");
    for (kY = 1; kY <= 3; kY++) sbT(oxT + 51, gyT + kY, ozT + eZ, "Stone");
    sbT(oxT + 51, gyT + 4, ozT + eZ, "Stone");
  }
  /* lore signs on noticeboards */
  var spots = [[2, -1], [12, -1], [12, 3], [26, -1], [40, 3], [49, -1]];
  for (var sTi = 0; sTi < spots.length; sTi++) {
    (function (sx2, sz2, line2) {
      sbT(sx2, gyT + 1, sz2, "Noticeboard Standing");
      safe(function () { api.setBlockData(sx2, gyT + 1, sz2, {
        text: line2, size: "small" }); });
      var gl2 = creepify(line2);
      var eT2 = safe(function () { return api.attemptCreateMeshEntity("Box", {
        width: 0.02, height: 0.02, depth: 0.02, diffuseColor: [0, 0, 0]
      }, gl2 || ""); });
      if (eT2) {
        safe(function () { api.setPosition(eT2, sx2 + 0.5, gyT + 1.4, sz2 + 0.5); });
        signStyleFor(eT2, line2, creepCol());
        /* LEAK FIX (patch27): these were never deleted —6 per cavern
         * until the mesh cap made EVERY event spawn fail. */
        if (hallu) {
          if (!hallu.meshes) hallu.meshes = [];
          hallu.meshes.push(eT2);
        } else {
          safe(function () { api.deleteMeshEntity(eT2); });
        }
      }
    })(oxT + spots[sTi][0], ozT + spots[sTi][1],
       TUNNEL_LINES[(Math.random() * TUNNEL_LINES.length) | 0]);
  }

  /* THE DEAD (user: "dead bodies... graves... of others, yourself") */
  buildCorpse(oxT + 8, gyT + 1, ozT, 0, false, pT);        // fell in the hall
  buildCorpse(oxT + 33, gyT + 1, ozT + 2, 0, false, pT);   // another, halfway down
  buildCorpse(oxT - 5, gyT + 1, ozT - 3, 1, false, pT);    // by the entrance
  var nmT = "someone";
  var idsT = safe(function () { return api.getPlayerIds(); }) || [];
  if (idsT.length)
    nmT = safe(function () { return api.getEntityName(idsT[0]); }) || "someone";
  /* chamber bodies: one with YOUR name on it — you, but earlier */
  buildCorpse(oxT + 11, gyT + 1, ozT - 14, 1, false, pT);
  corpseLine(oxT + 11, gyT + 1, ozT - 14,
    DEAD_NAMES[(Math.random() * DEAD_NAMES.length) | 0] + " made it this far.");
  buildCorpse(oxT + 39, gyT + 1, ozT + 18, 0, false, pT);
  corpseLine(oxT + 39, gyT + 1, ozT + 18, nmT + " got this far too.");
}

/* DIALOGUE BOX (user: npc-style line under the crosshair) —
 * uses the `dialogue` client option directly (no plugin import). */
var dlgHideSeq = 0;
function dlg(p, text, ms, voice, force) {
  /* ONE THING AT A TIME (user #4): the death screen owns the screen —
   * no lines during it; and no lines while the boss bar is showing on
   * THIS player's screen (proximity bar, redrawn every500ms). */
  if (!force) {
    if (typeof redTintTimers !== "undefined" && redTintTimers[p]) return;
    if (grinHealthMax && grinHP > 0 && grinBarVisible[p] &&
        now() - grinBarVisible[p] < 700) return;
  }
  /* CLEAN PAYLOAD (user: "still no dialogues nothing") — the old value
   * carried unknown keys (text/durationMs) and failed validation
   * silently. Exact schema: { line, speakerName, voice, animateIn }.
   * Fallback: if the panel refuses, the line arrives as a message. */
  var dMs = ms || 4500;
  dlgHideSeq = (dlgHideSeq || 0) + 1;
  var mySeq = dlgHideSeq;
  var okD = false;
  try {
    api.setClientOption(p, "dialogue", {
      line: text, speakerName: "Null",
      voice: voice || "dark", animateIn: true
    });
    okD = true;
  } catch (eD) {}
  if (!okD) tauntSend(p, text, ICONS.idle);
  fxTestAt(dMs + 250, function () {
    if (dlgHideSeq === mySeq)
      safe(function () { api.setClientOption(p, "dialogue", null); });
  });
}

/* WATCHER BEAST v3 (user: pigs won't stand — setEntityRotation
 * doesn't take on vanilla mobs): a hand-built quadruped REARED onto
 * its hind legs. It physically cannot do anything BUT stand. */

/* MIMIC (idea #1): a friendly copy of you — chats in YOUR name. */
var MIMIC_CHAT = ["hey, wait up", "im over here btw", "where'd you go lol",
  "this map is weird", "follow me, i found something"];
var MIMIC_BREAK = ["why do you look like me.", "gotcha."];

function halluStart(kind, p) {
  if (hallu) return false;
  var pos = playerPos(p);
  if (!pos) return false;
  var alive = safe(function () { return api.getHealth(p); });
  if (!alive || alive <= 0) return false;
  var d = grinDistance(p);
  if (d != null && d < 18 && grinState() === "burst") return false;  // only mid-chase

  var f = safe(function () { return api.getPlayerFacingInfo(p); });
  var fx = f && f.dir ? f.dir[0] : 0;
  var fz = f && f.dir ? f.dir[2] : 1;
  var fl = Math.sqrt(fx * fx + fz * fz) || 1;
  fx /= fl; fz /= fl;

  hallu = { kind: kind, p: p, t0: now(), ret: pos.slice(), fx: fx, fz: fz, until: 0 };

  if (kind === "silhouette") {
    /* OFF-SITE (user): hidden box150b away —60% smaller, ONLY the
     * entity with its BACK to you; get close → normal jumpscare. */
    hallu.phase = "wait";
    hallu.dragT = now() + 1500;
    hallu.until = now() + 14000;
    safe(function () { api.setClientOption(p, "cameraTint", [0, 0, 0, 0.97]); });
    soundTry(p, ["cryptWhoosh"], 0.9, 0.7);
    dlg(p, "its back is to you. keep going.", 5500, "dark");
    var silOK = sceneJob(p, "box", function (gyS, siteB) {
      if (!hallu || hallu.kind !== "silhouette") return;
      var box1 = buildVoidBox([siteB[0] + 0.5, gyS + 1, siteB[2] + 0.5], fx, fz, 3, 4);
      if (!box1) return;
      galleryClear();
      var figAt = [box1.cx + 0.5 + fx * 2.6, box1.gy, box1.cz + 0.5 + fz * 2.6];
      if (grinStage === 2) buildDriftWraith({ at: figAt, face: Math.atan2(fx, fz) });
      else buildSmokeStalker({ at: figAt, face: Math.atan2(fx, fz) });
      var nm = galleryMeshes.length ? galleryMeshes[0] : null;
      galleryMeshes = [];
      if (!nm) return;
      hallu.mesh = nm;
      hallu.meshes = [];
      hallu.box = box1;
      hallu.phase = "drag";
      hallu.dragT = now();
    });
    if (!silOK) { hallu = null; return false; }
    return true;
  }

  if (kind === "empty") {
    /* FULLY DEFERRED (user: still timing out): the handler only
     * arms the event — hiding players, fog, sounds and the leaf
     * strip all run inside the frame job. */
    safe(function () { api.setClientOption(p, "cameraTint", [0, 0, 0, 0.96]); });
    hallu.hidden = [];
    hallu.strip = { dx: -14, dz: -14, dy: -8,
      cx: Math.floor(pos[0]), cz: Math.floor(pos[2]), cy: Math.floor(pos[1]),
      stripped: 0, armed: false };
    blockJobs.push(function () {
      var S = hallu && hallu.strip;
      if (!S) return true;
      var stS = now();
      if (!S.armed) {
        S.armed = true;
        var idsE = safe(function () { return api.getPlayerIds(); }) || [];
        for (var qi = 0; qi < idsE.length; qi++) {
          if (idsE[qi] === p) continue;
          (function (q) {
            safe(function () { api.setPlayerOpacityForOnePlayer(p, q, 0); });
            hallu.hidden.push(q);
          })(idsE[qi]);
        }
        var se = players[p];
        if (se) { hallu.prevFog = se.fogMode; se.fogMode = "deep"; lightApply(p); }
        hallu.stepAt = now() + 2200;
        hallu.flick = { next: now() + 3800, times: 0, mesh: null };
        soundTry(p, ["cryptWhoosh"], 0.8, 0.7);
        hallu.w1 = now() + 2600;
        hallu.w2 = now() + 6500;
        hallu.w3 = now() + 11000;
        return false;
      }
      while (now() - stS < 8) {
        if (S.dx > 14 || S.stripped >= 1600) return true;
        var nmE = safe(function () { return api.getBlock(
          S.cx + S.dx, S.cy + S.dy, S.cz + S.dz); });
        if (nmE && nmE !== "Unloaded" && nmE !== "Air" &&
            nmE.toLowerCase().indexOf("leaf") >= 0 &&
            halluBlock(S.cx + S.dx, S.cy + S.dy, S.cz + S.dz, "Air")) S.stripped++;
        S.dy++;
        if (S.dy > 20) { S.dy = -8; S.dz++; }
        if (S.dz > 14) { S.dz = -14; S.dx++; }
      }
      return false;
    });
    hallu.until = now() + 15000;
    /* R54 (user #9): the clone thing lives HERE now; (user #6) the
     * flying "you did this" texts ride along with it — they only
     * write things, they never touch your health. */
    buildCloneSwarm(p, hallu);
    buildDeathTexts(p);
    dlg(p, "everyone is gone. even you.", 5000, "dark");
    return true;
  }

  if (kind === "clone") {
    /* THE ROOM (user: "revive the clone thing, replace like it
     * originally used to be, no dead body there — just the You did
     * this thing"): the original sealed black box off-site — TEN of
     * you inside it, no names — and ONE line beat only. */
    hallu.phase = "wait";
    hallu.dragT = now() + 1500;
    hallu.until = now() + 15000;
    hallu.w1 = now() + 3000;
    safe(function () { api.setClientOption(p, "cameraTint", [0, 0, 0, 0.97]); });
    soundTry(p, ["horrorMaleDrone", "cryptWhoosh"], 0.8, 1);
    dlg(p, "count them. it's your fault.", 5500, "dark");
    var clnOK = sceneJob(p, "box", function (gyS, siteB) {
      if (!hallu || hallu.kind !== "clone") return;
      var box2 = buildVoidBox([siteB[0] + 0.5, gyS + 1, siteB[2] + 0.5], fx, fz, 0, 6);
      if (!box2) return;
      var lobby2 = safe(function () { return api.getPlayerIds(); }) || [p];
      if (!lobby2.length) lobby2 = [p];
      hallu.meshes = [];
      for (var ci = 0; ci < 10; ci++) {
        var srcQ = lobby2[ci % lobby2.length];
        var rx = box2.cx + 0.5 + (Math.random() - 0.5) * 7.0;
        var rz = box2.cz + 0.5 + (Math.random() - 0.5) * 7.0;
        var cm2 = spawnClone([rx, box2.gy, rz], srcQ, "");
        if (cm2) {
          (function (mm) {
            safe(function () { api.setTargetedPlayerSettingForEveryone(mm, "nameTagInfo", {
              backgroundColor: "transparent", content: []
            }, true); });
          })(cm2);
          hallu.meshes.push(cm2);
        }
      }
      if (!hallu.meshes.length) { halluEnd(); return; }
      hallu.box = box2;
      hallu.phase = "drag";
      hallu.dragT = now();
    });
    if (!clnOK) { hallu = null; return false; }
    return true;
  }

  if (kind === "jump") {
    /* THE HUNT v3 (user): first it SHOWS you — blood trail on the
     * ground + red direction arrow from behind — then the camera
     * drags around and SPINS, and only then the face-slam. */
    var jvR = Math.random();
    hallu.phase = jvR < 0.5 ? "dip" : (jvR < 0.78 ? "jdrop" : "jstatic");
    hallu.t0 = now();
    hallu.fx = fx; hallu.fz = fz;
    hallu.until = now() + 8500;
    fxTint(p, [0, 0, 0, 0.9], 420);
    soundTry(p, ["pulseFromTheDark", "doorKnock"], 0.85, 0.75);
    dlg(p, hallu.phase === "jstatic" ? "don't move." :
        (hallu.phase === "jdrop" ? "look up." : "don't turn around."), 4000, "dark");
    return true;
  }

  if (kind === "corrupt") {
    corruptUntil = now() + 12000;
    hallu.until = corruptUntil;
    hallu.nextMsg = now() + 350;
    hallu.msgCount = 0;
    nextAt = corruptUntil + 9000;               // director stays quiet
    fxTint(p, [0.5, 0.5, 0.5, 0.35], 12000);     // monochrome base wash
    fxRoll(p, 0.03, 9000);
    soundTry(p, ["futureStrangePulse", "zapAccent2"], 0.8, 1);
    dlg(p, "they're talking about you.", 4500, "dark");
    /* Circling stage-2 copies around you (user request). */
    var pc = playerPos(p);
    if (pc) {
      galleryClear();
      hallu.orbitYs = [];
      for (var oi = 0; oi < 3; oi++) {
        var oa2 = (oi / 3) * Math.PI * 2;
        var oxx = pc[0] + Math.cos(oa2) * 6.5, ozz = pc[2] + Math.sin(oa2) * 6.5;
        var oyy = groundY(Math.floor(oxx), Math.floor(ozz), pc[1]);
        if (oyy == null) oyy = pc[1];
        buildDriftWraith({ at: [oxx, oyy, ozz],
          face: Math.atan2(pc[0] - oxx, pc[2] - ozz) });
        hallu.orbitYs.push(oyy + 3.5);
      }
      hallu.meshes = galleryMeshes;
      galleryMeshes = [];
      hallu.orbit = { cx: pc[0], cz: pc[2] };
      /* THE BOX (user #9): a5x5 Black Glass pen — step out and bleed */
      var bxC = Math.floor(pc[0]), bzC = Math.floor(pc[2]), byC = Math.floor(pc[1]);
      hallu.boxC = [bxC, byC, bzC];
      for (var qxC = -2; qxC <= 2; qxC++)
        for (var qzC = -2; qzC <= 2; qzC++) {
          if (Math.abs(qxC) !== 2 && Math.abs(qzC) !== 2) continue;
          for (var qyC = 0; qyC <= 1; qyC++)
            halluBlock(bxC + qxC, byC + qyC, bzC + qzC, "Black Glass");
        }
    }
    return true;
  }

  if (kind === "sink") {
    /* SINK v3 (user): camera stops AT the floor (no x-ray), speed
     * pinned + velocity killed (no wobble), and the ENTITY walks
     * toward you while you go down. */
    hallu.sinkFrom = pos.slice();
    hallu.sinkStart = now();
    hallu.sinkDepth = 4.0;    /* v5: actually DESCEND into the ground */
    hallu.sinkDur = 2600;
    /* SINK v4 (user): NO blocks broken — the view phases down while the
     * entity converges on you. */
    safe(function () { api.setClientOption(p, "speedMultiplier", 0.4); });
    fxTint(p, [0.03, 0.03, 0.05, 0.3], 9000);   // lighter — keep the entity visible
    fxRoll(p, 0.03, 9000);
    soundTry(p, ["metalDoorKnock", "sand3"], 0.9, 0.9);
    galleryClear();
    var fSk = safe(function () { return api.getPlayerFacingInfo(p); });
    var skx = fSk && fSk.dir ? fSk.dir[0] : fx, skz = fSk && fSk.dir ? fSk.dir[2] : fz;
    var skl = Math.sqrt(skx * skx + skz * skz) || 1; skx /= skl; skz /= skl;
    var walkX = pos[0] + skx * 9, walkZ = pos[2] + skz * 9;
    var walkY = groundYAny(Math.floor(walkX), Math.floor(walkZ), pos[1]);
    if (walkY == null) walkY = Math.floor(pos[1]);
    /* keep it VISIBLE: side-step around terrain (user: hidden by hills) */
    if (!pathClear([pos[0], pos[1] + 1, pos[2]], [walkX, walkY + 1, walkZ])) {
      var altA = [0.6, -0.6, 1.1, -1.1];
      for (var ai3 = 0; ai3 < 4; ai3++) {
        var caA = Math.cos(altA[ai3]), saA = Math.sin(altA[ai3]);
        var tX3 = pos[0] + (skx * caA - skz * saA) * 7;
        var tZ3 = pos[2] + (skx * saA + skz * caA) * 7;
        var tY3 = groundYAny(Math.floor(tX3), Math.floor(tZ3), pos[1]);
        if (tY3 == null) tY3 = Math.floor(pos[1]);
        if (pathClear([pos[0], pos[1] + 1, pos[2]], [tX3, tY3 + 1, tZ3])) {
          walkX = tX3; walkZ = tZ3; walkY = tY3;
          break;
        }
      }
    }
    if (grinStage === 2) buildDriftWraith({ at: [walkX, walkY, walkZ],
      face: Math.atan2(pos[0] - walkX, pos[2] - walkZ) });
    else buildSmokeStalker({ at: [walkX, walkY, walkZ],
      face: Math.atan2(pos[0] - walkX, pos[2] - walkZ) });
    hallu.mesh = galleryMeshes.length ? galleryMeshes[0] : null;
    galleryMeshes = [];
    hallu.until = now() + 9000;
    hallu.w1 = now() + 1400;
    return true;
  }

  if (kind === "cavern") {
    /* THE TUNNELS v2 (user): huge hidden system150b away —
     * teleport in,15 seconds, teleport back. Lore signs inside. */
    hallu.phase = "wait";
    hallu.until = now() + 15000;
    fxTint(p, [0.3, 0.05, 0.03, 0.2], 14500);
    soundTry(p, ["waterBubble1", "lavaPop1", "pulseFromTheDark"], 0.7, 0.8);
    var tunOK = sceneJob(p, "tunnel", function (gyS, siteT) {
      if (!hallu || hallu.kind !== "cavern") return;
      buildTunnelSystem(gyS, siteT[0], siteT[2], p);
      safe(function () { api.setPosition(p, siteT[0] + 1.5, gyS + 1.6, siteT[2] + 1.5); });
      safe(function () { api.setVelocity(p, 0, 0, 0); });
      hallu.landT = now() + 700;
      hallu.landP = [siteT[0] + 1.5, gyS + 1.1, siteT[2] + 1.5];
      /* THE GREEN ONE (user): waits at the far end of the corridor.
       * Walk up to it and it counts you — survive = heal reward. */
      hallu.figX = siteT[0] + 46;
      hallu.figY = gyS + 1;
      hallu.figZ = siteT[2] + 1.5;
      var g0 = galleryMeshes.length;
      buildGhoul({ at: [hallu.figX, hallu.figY, hallu.figZ], face: -Math.PI / 2 });
      hallu.figIds = galleryMeshes.splice(g0);
      hallu.figState = 0;
      hallu.figDashAt = 0; hallu.figLineN = 0;
      hallu.figLineAt = 0; hallu.figLungeAt = 0; hallu.figHit = 0;
      /* ANIM (user: "no animations for the green one") — breathing: */
      if (hallu.figIds.length) {
        (function (mGB) { safe(function () { api.animateEntity(mGB, {
          animationDurationMs: 2400, loop: true,
          nodeAnimations: {
            HeadMesh: { timeline: [
              { timeFraction: 0, rotation: [0.1, 0.12, 0] },
              { timeFraction: 0.5, rotation: [-0.06, -0.12, 0.04] },
              { timeFraction: 1, rotation: [0.1, 0.12, 0] } ] },
            TorsoNode: { timeline: [
              { timeFraction: 0, rotation: [0.05, 0, 0], position: [0, 0, 0] },
              { timeFraction: 0.5, rotation: [0.1, 0, 0], position: [0, -0.05, 0] },
              { timeFraction: 1, rotation: [0.05, 0, 0], position: [0, 0, 0] } ] },
            ArmLeftMesh: { timeline: [
              { timeFraction: 0, rotation: [0.15, 0, 0.06] },
              { timeFraction: 0.5, rotation: [-0.12, 0, 0.1] },
              { timeFraction: 1, rotation: [0.15, 0, 0.06] } ] },
            ArmRightMesh: { timeline: [
              { timeFraction: 0, rotation: [-0.12, 0, -0.1] },
              { timeFraction: 0.5, rotation: [0.15, 0, -0.06] },
              { timeFraction: 1, rotation: [-0.12, 0, -0.1] } ] } }
        }, 0, 1); }); })(hallu.figIds[0]);
      }
    });
    if (!tunOK) { hallu = null; return false; }
    dlg(p, "the tunnels remember you.", 5500, "dark");
    hallu.w1 = now() + 3500;
    hallu.w2 = now() + 8500;
    return true;
  }

  if (kind === "inv") {
    /* Save inventory → scramble → slot1 = Name Tag "I cAn sEe yOU"
     * → revert everything (best-effort custom name, garble backup). */
    hallu.invSave = [];
    for (var si = 0; si < 36; si++) {
      var it = safe(function () { return api.getItemSlot(p, si); });
      if (it && it.name)
        hallu.invSave.push({ name: it.name, amount: it.amount || 1, attributes: it.attributes || null });
    }
    /* ARMOR (user #8): equip slots47-51 live outside0-35 — save them
     * too or the revert leaves you unarmoured. */
    hallu.armorSave = [];
    /* WIDE: armour/curio/hotbar edge (user #1 — "just place it back") */
    for (var ai = 36; ai <= 55; ai++) {
      var itA = (function (sx) { return safe(function () { return api.getItemSlot(p, sx); }); })(ai);
      if (itA && itA.name)
        hallu.armorSave.push({ idx: ai, name: itA.name,
          amount: itA.amount || 1, attributes: itA.attributes || null });
    }
    safe(function () { api.clearInventory(p); });
    /* slot1 = THE tag (customDisplayName is the documented key),
     * then8 colorful stacks —1-9 items each (user spec). */
    giveItemSafe(p, "Name Tag", 1,
      { customDisplayName: "I cAn sEe yOU" });
    /* FULL BAG (user: "full inventory... non stackable, illegal items"):
     * all36 slots — junk stacks + unstackable gear, everything wearing
     * gibberish names. Per-slot Dirt fallback = never a hole. */
    var gibA = ["mrph", "vwoq", "kthx", "blarg", "shhh", "ntyou", "ook", "eep", "wgh", "zzt", "ioio", "uhh", "ggyy", "plqh"];
    var junkP = ["Dirt", "Cobblestone", "Gravel", "Sand", "Rotten Flesh", "Stick"];
    var uniqP = ["Name Tag", "Wood Pickaxe", "Iron Sword", "Wood Bow", "Compass",
                 "Wood Helmet", "Iron Chestplate", "Gold Helmet", "Wood Chestplate"];
    for (var gi = 1; gi <= 35; gi++)
      (function () {
        var gname = gibA[(Math.random() * gibA.length) | 0] +
          gibA[(Math.random() * gibA.length) | 0] + " " + (100 + ((Math.random() * 900) | 0));
        var useU = gi % 3 === 0;   // every3rd slot = unstackable gear
        var nm2 = useU ? uniqP[(Math.random() * uniqP.length) | 0]
                       : junkP[(Math.random() * junkP.length) | 0];
        var amt2 = useU ? 1 : 1 + ((Math.random() * 9) | 0);
        if (!giveItemSafe(p, nm2, amt2, { customDisplayName: gname }))
          giveItemSafe(p, "Dirt", 1 + ((Math.random() * 5) | 0),
            { customDisplayName: gname });
      })();
    adminAck(p, "inv: saved " + hallu.invSave.length + " · bags stuffed full");
    safe(function () { api.setSelectedInventorySlotI(p, 0); });   // look at slot1
    safe(function () { api.broadcastMessage(garble("I cAn sEe yOU")); });
    dlg(p, "your things remember someone else.", 5000, "dark");
    fxTint(p, [0.5, 0.02, 0.02, 0.3], 9500);
    soundTry(p, ["futureStrangePulse", "messageReceive"], 0.8, 1);
    tauntSend(p, "your pockets aren't yours.", ICONS.event);
    hallu.revertAt = now() + 9500;
    hallu.until = now() + 14000;
    return true;
  }

  if (kind === "dive") {
    /* TRIP (user: "actual LSD-type shit"): the WORLD turns inside
     * out — hue-cycling sky/fog, rolling horizon, breathing speed
     * — then snaps back. No camera hijack, no x-ray. */
    hallu.diveT = now();
    hallu.phase = "trip";
    hallu.tripHue = Math.random() * 360;
    hallu.lastTrip = 0;
    hallu.lastRoll = 0;
    hallu.lastSpeed = 0;
    hallu.tripOrbs = [];
    var orbCols = [[255, 60, 160], [80, 255, 200], [255, 220, 80]];
    for (var oiT = 0; oiT < 3; oiT++) {
      (function (oc) {
        var omT = safe(function () { return api.attemptCreateMeshEntity("Box", {
          width: 0.22, height: 0.22, depth: 0.22,
          diffuseColor: oc, emissiveColor: oc, backFaceCulling: true
        }); });
        if (omT) hallu.tripOrbs.push(omT);
      })(orbCols[oiT]);
    }
    soundTry(p, ["warperPhase1", "suspenseRiser"], 0.9, 0.8);
    dlg(p, "breathe. the colours pass.", 4500, "dark");
    tauntSend(p, "the colours are wrong.", ICONS.event);
    hallu.until = now() + 9500;
    return true;
  }

  if (kind === "rotate") {
    /* ROTATING HALLWAY: the whole horizon rolls — two full spins
     * while the fog corridor breathes in and out. */
    hallu.rotStart = now();
    fxTint(p, [0.1, 0.05, 0.2, 0.3], 8000);
    soundTry(p, ["suspenseRiser", "warperPhase2"], 0.85, 0.9);
    dlg(p, "the floor forgot which way is down.", 4500, "dark");
    hallu.until = now() + 8200;
    return true;
  }

  if (kind === "lsd") {
    /* LSD MORPHS: four pasted forms stacked on one spot — it
     * cycles shapes every340ms, colors flash, whispers leak. */
    galleryClear();
    var lspot = gallerySpot(p);
    if (!lspot) { hallu = null; return false; }
    buildDriftWraith(lspot);
    buildSmokeStalker(lspot);
    buildRedSpecter(lspot);
    buildGhoul(lspot);
    /* AUDIT FIX: builders yield6 — drift(1) smoke(1) specter(2) ghoul(2).
     * Drop specter overlay (idx3) + ghoul overlay (idx5) or the morph
     * cycles wings/green-back-only "forms" and the count check fails. */
    if (galleryMeshes.length === 6) {
      safe(function () { api.deleteMeshEntity(galleryMeshes[5]); });
      galleryMeshes.splice(5, 1);
      safe(function () { api.deleteMeshEntity(galleryMeshes[3]); });
      galleryMeshes.splice(3, 1);
    } else if (galleryMeshes.length === 5) {
      safe(function () { api.deleteMeshEntity(galleryMeshes[3]); });
      galleryMeshes.splice(3, 1);
    }
    if (galleryMeshes.length !== 4) { galleryClear(); hallu = null; return false; }
    hallu.meshes = galleryMeshes;
    galleryMeshes = [];
    hallu.morphSpot = lspot.at.slice();
    hallu.morphIdx = 0;
    hallu.morphAt = now() + 276;              /* 20% slower (user) */
    hallu.lsdHue = Math.random() * 360;
    dlg(p, "your face keeps changing.", 4500, "dark");
    /* three orbiting copies of the SAME animation around the player */
    hallu.orb = [];
    for (var obN = 0; obN < 3; obN++) {
      buildDriftWraith(lspot);
      buildSmokeStalker(lspot);
      buildRedSpecter(lspot);
      buildGhoul(lspot);
      if (galleryMeshes.length === 6) {
        safe(function () { api.deleteMeshEntity(galleryMeshes[5]); });
        galleryMeshes.splice(5, 1);
        safe(function () { api.deleteMeshEntity(galleryMeshes[3]); });
        galleryMeshes.splice(3, 1);
      } else if (galleryMeshes.length === 5) {
        safe(function () { api.deleteMeshEntity(galleryMeshes[3]); });
        galleryMeshes.splice(3, 1);
      }
      hallu.orb.push(galleryMeshes);
      galleryMeshes = [];
    }
    for (var hi = 1; hi < hallu.meshes.length; hi++)
      (function (mm) { safe(function () { api.setPosition(mm,
        hallu.morphSpot[0], hallu.morphSpot[1] - 80, hallu.morphSpot[2]); }); })(hallu.meshes[hi]);
    for (var obH = 0; obH < hallu.orb.length; obH++)
      for (var obH2 = 0; obH2 < hallu.orb[obH].length; obH2++)
        (function (mmH) { safe(function () { api.setPosition(mmH,
          hallu.morphSpot[0], hallu.morphSpot[1] - 80, hallu.morphSpot[2]); }); })(hallu.orb[obH][obH2]);
    fxTint(p, [0.5, 0.1, 0.7, 0.3], 9120);
    soundTry(p, ["futureStrangePulse", "magicAccent2"], 0.8, 1.1);
    tauntSend(p, "it won't hold a shape.", ICONS.event);
    hallu.until = now() + 9600;
    return true;
  }

  if (kind === "mirror") {
    /* MIRROR YOU v2 (user: full actions, NO delay, same everything):
     * an exact copy stands at your side and puppets you in REAL
     * TIME — same heading, same jumps, same held item. */
    var msx = Math.floor(pos[0] + fx * 3.5), msz = Math.floor(pos[2] + fz * 3.5);
    var msy = groundYAny(msx, msz, pos[1]);
    if (msy == null) msy = Math.floor(pos[1]);
    var mir = spawnClone([msx + 0.5, msy, msz + 0.5], p, "");
    if (!mir) { hallu = null; return false; }
    (function (mm) {
      safe(function () { api.setTargetedPlayerSettingForEveryone(mm, "nameTagInfo", {
        backgroundColor: "transparent", content: []
      }, true); });
    })(mir);
    hallu.mesh = mir;
    galleryIdle(mir);                       // breathing sway (user: "not animated")
    /* HITTABLE (user #5): canAttack lets swings land on the copy */
    safe(function () { api.setTargetedPlayerSettingForEveryone(mir, "canAttack", true, true); });
    fxTestAt(7000, function () {
      if (hallu && hallu.kind === "mirror" && hallu.mesh === mir)
        safe(function () { api.setTargetedPlayerSettingForEveryone(mir, "canAttack", true, true); });
    });
    hallu.mimicItem = "\u0000none";
    dlg(p, "it copies everything. even this.", 5000, "dark");
    soundTry(p, ["cryptWhoosh", "suspenseRiser"], 0.8, 0.8);
    tauntSend(p, "same as you. exactly.", ICONS.event);
    hallu.w1 = now() + 6000;
    hallu.until = now() + 15000;
    return true;
  }

  if (kind === "watchers") {
    /* THE WATCHERS v4 (user): no box-mobs — HIS four approved
     * forms standing around you, each wearing someone's NAME. */
    hallu.watch = [];
    var lobbyW = safe(function () { return api.getPlayerIds(); }) || [p];
    var wforms = [buildDriftWraith, buildSmokeStalker, buildRedSpecter, buildGhoul];
    for (var wi = 0; wi < 6; wi++) {
      var wang = (wi / 6) * Math.PI * 2 + 0.4;
      var wx = pos[0] + Math.cos(wang) * 7, wz = pos[2] + Math.sin(wang) * 7;
      var wy = groundYAny(Math.floor(wx), Math.floor(wz), pos[1]);
      if (wy == null) continue;
      var wname = "";
      try {
        var othersW = [];
        for (var lwI = 0; lwI < lobbyW.length; lwI++)
          if (lobbyW[lwI] !== p) othersW.push(lobbyW[lwI]);
        if (othersW.length)
          wname = api.getEntityName(othersW[(Math.random() * othersW.length) | 0]) || "";
      } catch (e) {}
      if (!wname) wname = "it";
      var g0W = galleryMeshes.length;
      wforms[wi % 4]({ at: [wx + 0.5, wy, wz + 0.5],
                      face: Math.atan2(pos[0] - wx, pos[2] - wz) });
      var idsW = galleryMeshes.splice(g0W);
      if (!idsW.length) continue;
      /* nametags OFF for watchers (user) — they watch, they don't speak */
      hallu.watch.push({ ids: idsW, slot: [wx, wy, wz] });
    }
    if (!hallu.watch.length) { hallu = null; return false; }
    fxTint(p, [0.7, 0.72, 0.66, 0.14], 13000);
    soundTry(p, ["horrorMaleDrone", "cryptWhoosh"], 0.5, 0.62);
    tauntSend(p, "they're standing again.", ICONS.idle);
    dlg(p, "don't count them. don't look away.", 5000, "dark");
    hallu.wC = [pos[0], pos[2]];
    hallu.w1 = now() + 4500;
    hallu.w2 = now() + 8000;
    hallu.until = now() + 14000;
    dlg(p, "don't leave the circle.", 5500, "dark");
    return true;
  }

  if (kind === "rot") {
    /* THE ROT (user): a CORRUPTED COPY of your world — trees turn
     * bare, wrong things stand in it, and YOUR copy is waiting. */
    hallu.rot = { cx: Math.floor(pos[0]), cz: Math.floor(pos[2]),
                  cy: Math.floor(pos[1]), dx: -24, dz: -24,
                  changes: [], stage: 0, passes: 0, sky: null };
    safe(function () { api.setClientOption(p, "cameraTint", [0.05, 0.24, 0.06, 0.5]); });
    /* ROT CAM v2 (user: top-down was underground): NORMAL camera stays
     * yours + the world flips upside down ("invert controls or something").
     * Restored by the fxRoll queue and by halluEnd. */
    fxRoll(p, Math.PI, 15500, true);   // blink + instant — no visible turn
    soundTry(p, ["cryptWhoosh", "suspenseRiser"], 0.85, 0.75);
    var rY = groundYAny(Math.floor(pos[0] + fx * 5), Math.floor(pos[2] + fz * 5), pos[1]);
    if (rY == null) rY = Math.floor(pos[1]);
    var clnR = spawnClone([pos[0] + fx * 5, rY, pos[2] + fz * 5], p, "");
    if (clnR) {
      hallu.mesh = clnR;
      /* facing AWAY — its back is to you (hair-up moment) */
      safe(function () { api.setEntityHeading(clnR, Math.atan2(fx, fz)); });
      galleryIdle(clnR);
    }
    blockJobs.push(function () {
      var R = hallu && hallu.rot;
      if (!R) return true;
      var stR = now();
      /* sky island removed (user): the copy is ground-level real trees only */
      while (now() - stR < 8) {
        if (R.stage === 0) {
          /* MOLDY GREEN (user: "more green, more moldy") — leaves turn
           * into patchy wool/glass mold with bald spots, not bare air */
          if (R.dx > 24 || R.changes.length >= 5000) {
          if (++R.passes >= 3) { R.stage = 1; }
          else { R.dx = -24; R.dz = -24; }   // re-scan: catch stragglers
          break;
        }
          var bxR = R.cx + R.dx, bzR = R.cz + R.dz;
          for (var dyr = -10; dyr <= 30 && R.changes.length < 5000; dyr++) {
            var byR = R.cy + dyr;
            var idR = safe(function () { return api.getBlock(bxR, byR, bzR); });
            if (idR && idR !== "Unloaded" && idR !== "Air" &&
                idR.toLowerCase().indexOf("leaf") >= 0) {
              R.changes.push([bxR, byR, bzR, idR]);
              var rollR = Math.random();
              var newR = rollR < 0.40 ? "Green Wool" :
                rollR < 0.65 ? "Lime Wool" :
                rollR < 0.85 ? "Green Glass" : "Air";
              safe(function () { api.setBlock(bxR, byR, bzR, newR); });
            }
          }
          R.dz += 1;
          if (R.dz > 24) { R.dz = -24; R.dx += 1; }
        } else if (R.stage === 1) {
          /* WRONG THINGS: floating torch, stone scar, dead bush, pillar */
          R.oi = (R.oi || 0);
          if (R.oi >= 16) { R.stage = 2; break; }
          R.oi++;
          var rxR = R.cx + (((Math.random() - 0.5) * 34) | 0);
          var rzR = R.cz + (((Math.random() - 0.5) * 34) | 0);
          var tR = R.oi % 4;
          if (tR === 0) {
            var fyR = R.cy + 7;
            var oldR = safe(function () { return api.getBlock(rxR, fyR, rzR); });
            if (oldR === "Air") {
              R.changes.push([rxR, fyR, rzR, "Air"]);
              safe(function () { api.setBlock(rxR, fyR, rzR, "Torch"); });
            }
          } else {
            var gyR = groundYAny(rxR, rzR, R.cy);
            if (gyR == null) continue;
            if (tR === 1) {
              var oldG = safe(function () { return api.getBlock(rxR, gyR, rzR); });
              if (oldG && oldG !== "Unloaded" && oldG !== "Air") {
                R.changes.push([rxR, gyR, rzR, oldG]);
                safe(function () { api.setBlock(rxR, gyR, rzR, "Stone"); });
              }
            } else if (tR === 2) {
              var bz2 = gyR + 1;
              var oldB = safe(function () { return api.getBlock(rxR, bz2, rzR); });
              if (oldB === "Air") {
                R.changes.push([rxR, bz2, rzR, "Air"]);
                safe(function () { api.setBlock(rxR, bz2, rzR, "Dead Bush"); });
              }
            } else {
              for (var pv = 1; pv <= 3; pv++) {
                var pyR = gyR + pv;
                var oldP = safe(function () { return api.getBlock(rxR, pyR, rzR); });
                if (oldP === "Air") {
                  R.changes.push([rxR, pyR, rzR, "Air"]);
                  safe(function () { api.setBlock(rxR, pyR, rzR, "Stone"); });
                }
              }
            }
          }
        } else return true;
      }
      return false;
    });
    dlg(p, "this is your world. it isn't right.", 5500, "dark");
    hallu.w1 = now() + 4000;
    hallu.until = now() + 17000;
    return true;
  }

  if (kind === "mimic") {
    /* MIMIC (idea #1): your twin walks up friendly, chats in your name,
     * breaks character, rushes you, vanishes. */
    var pcMi = playerPos(p);
    if (!pcMi) { hallu = null; return false; }
    var angMi = Math.random() * Math.PI * 2;
    var dMi = 20 + Math.random() * 6;
    var nmMi = safe(function () { return api.getEntityName(p); }) || "you";
    var clMi = spawnClone([pcMi[0] + Math.cos(angMi) * dMi, pcMi[1],
      pcMi[2] + Math.sin(angMi) * dMi], p, "");
    if (!clMi) { hallu = null; return false; }
    safe(function () { api.setTargetedPlayerSettingForEveryone(clMi, "nameTagInfo", {
      backgroundColor: "#161a22",
      content: [{ str: nmMi, style: { color: "#c8d0dc", colour: "#c8d0dc" } }]
    }, true); });
    var animMi = {};
    for (var kMi in FAKE_WALK_ANIM) animMi[kMi] = FAKE_WALK_ANIM[kMi];
    safe(function () { api.animateEntity(clMi, animMi, 0, 1.1); });
    hallu.meshes = [clMi];
    hallu.mm = { mesh: clMi, nm: nmMi, phase: "friendly",
      nextChat: now() + 1800, chats: 0, breakT: 0, hitT: 0, secondT: 0 };
    hallu.until = now() + 42000;
    return true;
  }
  if (kind === "doppel") {
    /* DOPPELGANGER CHASE (idea #13, user pick): YOUR exact copy
     * sprints past — then YOUR own voice says something wrong
     * in chat, attributed to you. */
    var px2 = -fz, pz2 = fx;                       // perpendicular to gaze
    /* IN FRONT + sprinting AT you (user #6) — you see it come. */
    var dSx = pos[0] + fx * 13 + px2 * 4;
    var dSz = pos[2] + fz * 13 + pz2 * 4;
    var dSy = groundYAny(Math.floor(dSx), Math.floor(dSz), pos[1]);
    if (dSy == null) dSy = Math.floor(pos[1]);
    dSy = ensureClearY(dSx, dSy, dSz);
    var dDirX = pos[0] - dSx, dDirZ = pos[2] - dSz;
    var dL = Math.sqrt(dDirX * dDirX + dDirZ * dDirZ) || 1;
    dDirX /= dL; dDirZ /= dL;
    var cmD = spawnClone([dSx, dSy, dSz], p, "");
    if (!cmD) { hallu = null; return false; }
    hallu.mesh = cmD;
    hallu.dop = { x: dSx, y: dSy, z: dSz, dx: dDirX, dz: dDirZ,
                  trav: 0, said: 0, stopAt: 0 };
    safe(function () { api.setEntityHeading(cmD, Math.atan2(dDirX, dDirZ)); });
    safe(function () { api.animateEntity(cmD, {
      animationDurationMs: 380, loop: true,
      nodeAnimations: {
        LegLeftMesh: { timeline: [
          { timeFraction: 0, rotation: [0.7, 0, 0] },
          { timeFraction: 0.5, rotation: [-0.7, 0, 0] },
          { timeFraction: 1, rotation: [0.7, 0, 0] } ] },
        LegRightMesh: { timeline: [
          { timeFraction: 0, rotation: [-0.7, 0, 0] },
          { timeFraction: 0.5, rotation: [0.7, 0, 0] },
          { timeFraction: 1, rotation: [-0.7, 0, 0] } ] },
        ArmLeftMesh: { timeline: [
          { timeFraction: 0, rotation: [-0.6, 0, 0.25] },
          { timeFraction: 0.5, rotation: [0.6, 0, 0.25] },
          { timeFraction: 1, rotation: [-0.6, 0, 0.25] } ] },
        ArmRightMesh: { timeline: [
          { timeFraction: 0, rotation: [0.6, 0, -0.25] },
          { timeFraction: 0.5, rotation: [-0.6, 0, -0.25] },
          { timeFraction: 1, rotation: [0.6, 0, -0.25] } ] },
        TorsoNode: { timeline: [
          { timeFraction: 0, rotation: [0.18, 0, 0] },
          { timeFraction: 0.5, rotation: [0.24, 0, 0] },
          { timeFraction: 1, rotation: [0.18, 0, 0] } ] } }
    }, 0, 1.6); });
    soundTry(p, ["pulseFromTheDark"], 0.7, 1);
    hallu.phase = "run";
    hallu.until = now() + 8000;
    return true;
  }

  if (kind === "blink") {
    /* BLINK REVEAL (idea #5, user pick): the camera CUTS like a bad
     * feed — every time it re-opens, IT is one step closer, and
     * everyone else is frozen mid-pose. */
    var fB = fx, fzB = fz;
    var exB = pos[0] + fB * 16, ezB = pos[2] + fzB * 16;
    var eyB = groundYAny(Math.floor(exB), Math.floor(ezB), pos[1]);
    if (eyB == null) eyB = Math.floor(pos[1]);
    galleryClear();
    if (grinStage === 2) buildDriftWraith({ at: [exB, eyB, ezB],
      face: Math.atan2(pos[0] - exB, pos[2] - ezB) });
    else buildSmokeStalker({ at: [exB, eyB, ezB],
      face: Math.atan2(pos[0] - exB, pos[2] - ezB) });
    hallu.mesh = galleryMeshes.length ? galleryMeshes[0] : null;
    galleryMeshes = [];
    if (!hallu.mesh) { hallu = null; return false; }
    safe(function () { api.setLifeformScale(hallu.mesh, 1.0); });
    /* it SWAYS while you blink (user: "make blink more menacing") */
    safe(function () { api.animateEntity(hallu.mesh, {
      animationDurationMs: 2600, loop: true,
      nodeAnimations: {
        HeadMesh: { timeline: [
          { timeFraction: 0, rotation: [0.22, 0.3, 0] },
          { timeFraction: 0.5, rotation: [0.26, -0.3, 0.05] },
          { timeFraction: 1, rotation: [0.22, 0.3, 0] } ] },
        TorsoNode: { timeline: [
          { timeFraction: 0, rotation: [0.14, 0, 0] },
          { timeFraction: 0.5, rotation: [0.2, 0, 0] },
          { timeFraction: 1, rotation: [0.14, 0, 0] } ] },
        ArmLeftMesh: { timeline: [
          { timeFraction: 0, rotation: [-0.4, 0, 0.28] },
          { timeFraction: 0.5, rotation: [-0.58, 0, 0.34] },
          { timeFraction: 1, rotation: [-0.4, 0, 0.28] } ] },
        ArmRightMesh: { timeline: [
          { timeFraction: 0, rotation: [-0.58, 0, -0.34] },
          { timeFraction: 0.5, rotation: [-0.4, 0, -0.28] },
          { timeFraction: 1, rotation: [-0.58, 0, -0.34] } ] } }
    }, 0, 1); });
    /* freeze everyone else: hide the real player, statue in their place */
    hallu.meshes = [];
    hallu.hidden = [];   // AUDIT FIX: pushed into below — was undefined →
                         // TypeError killed the whole blink start.
    var idsB = safe(function () { return api.getPlayerIds(); }) || [];
    for (var fiB = 0; fiB < idsB.length; fiB++)
      (function (qB) {
        if (qB === p) return;
        var qp = playerPos(qB);
        if (!qp) return;
        safe(function () { api.setPlayerOpacityForOnePlayer(p, qB, 0); });
        hallu.hidden.push(qB);
        var stB = spawnClone([qp[0], qp[1], qp[2]], qB, "");
        if (stB) {
          safe(function () { api.setEntityHeading(stB,
            Math.atan2(pos[0] - qp[0], pos[2] - qp[2])); });
          hallu.meshes.push(stB);
        }
      })(idsB[fiB]);
    hallu.blinkEx = exB; hallu.blinkEz = ezB;
    hallu.blink = { next: now() + 900, n: 0, total: 3, flash: 0, flashAt: 0 };
    hallu.phase = "blinks";
    hallu.until = now() + 9500;
    soundTry(p, ["pulseFromTheDark"], 0.7, 1);
    dlg(p, "don't blink.", 4000, "dark");
    return true;
  }

  hallu = null;  hallu = null;  hallu = null;
  return false;
}

var HALLU_WEIGHTS = [
  ["silhouette", 25], ["empty", 15], ["clone", 15],
  ["jump", 34], ["corrupt", 20], ["sink", 15],
  ["cavern", 14], ["inv", 14], ["dive", 12], ["rotate", 12], ["lsd", 14],
  ["mirror", 13], ["watchers", 13], ["rot", 13], ["doppel", 13],
  ["blink", 13], ["mimic", 14]
];

function halluChoose() {
  var total = 0, i;
  for (i = 0; i < HALLU_WEIGHTS.length; i++) total += HALLU_WEIGHTS[i][1];
  var r = Math.random() * total;
  for (i = 0; i < HALLU_WEIGHTS.length; i++) {
    r -= HALLU_WEIGHTS[i][1];
    if (r <= 0) return HALLU_WEIGHTS[i][0];
  }
  return "jump";
}

function halluFire(p, kind) {
  var want = kind || halluChoose();
  if (halluStart(want, p)) return want;
  /* self-heal: sweep orphaned event meshes (mesh cap), then retry once */
  galleryClear();
  if (halluStart(want, p)) return want;
  if (want !== "jump" && halluStart("jump", p)) return "jump";
  return null;
}

function halluEnd() {
  var h = hallu;
  hallu = null;
  if (!h) return;
  if (h.p) {
    var hpT = safe(function () { return api.getHealth(h.p); });
    if (hpT && hpT > 0) scareTokens(h.p, 5);
  }
  if (h.mesh) safe(function () { api.deleteMeshEntity(h.mesh); });
  if (h.meshes) for (var i = 0; i < h.meshes.length; i++)
    (function (m) { safe(function () { api.deleteMeshEntity(m); }); })(h.meshes[i]);
  if (h.orb) for (var obA = 0; obA < h.orb.length; obA++)
    for (var obB = 0; obB < h.orb[obA].length; obB++)
      (function (mO) { safe(function () { api.deleteMeshEntity(mO); }); })(h.orb[obA][obB]);
  if (h.tripOrbs) for (var oE = 0; oE < h.tripOrbs.length; oE++)
    (function (omE) { safe(function () { api.deleteMeshEntity(omE); }); })(h.tripOrbs[oE]);
  if (h.flick && h.flick.mesh) safe(function () { api.deleteMeshEntity(h.flick.mesh); });
  if (h.hidden) for (var qh = 0; qh < h.hidden.length; qh++)
    (function (q2) { safe(function () { api.setPlayerOpacityForOnePlayer(h.p, q2, 1); }); })(h.hidden[qh]);
  if (now() >= (blinkHold[h.p] || 0))
    safe(function () { api.setClientOption(h.p, "cameraTint", null); });   // never eat a blink
  safe(function () { api.setClientOption(h.p, "cameraRoll", 0); });
  safe(function () { api.setClientOption(h.p, "forcedCameraDirection", null); });
  lightApply(h.p);
  if (h.kind === "inv" && !h.reverted && h.invSave) {
    (function (pp2) {
      safe(function () { api.clearInventory(pp2); });
      for (var rv2 = 0; rv2 < h.invSave.length; rv2++)
        (function (s2) { giveItemSafe(pp2, s2.name, s2.amount, s2.attributes); })(h.invSave[rv2]);
      if (h.armorSave) for (var ra2 = 0; ra2 < h.armorSave.length; ra2++)
        (function (a2) {
          /* back into the INVENTORY (user #1) — same fix as the tick path */
          if (!giveItemSafe(pp2, a2.name, a2.amount, a2.attributes))
            safe(function () {
              api.setItemSlot(pp2, a2.idx, a2.name, a2.amount, a2.attributes, true);
            });
        })(h.armorSave[ra2]);
    })(h.p);
  }
  if (h.kind === "dive") {
    safe(function () { api.setClientOption(h.p, "gameCamera", { mode: "default" }); });
    safe(function () { api.setClientOptionToDefault(h.p, "speedMultiplier"); });
  }
  if (h.kind === "rotate") {
    safe(function () { api.setClientOption(h.p, "cameraRollTransitionMs", 400); });
    safe(function () { api.setClientOption(h.p, "cameraRoll", 0); });
    lightApply(h.p);
  }
  if (h.watch) for (var wd = 0; wd < h.watch.length; wd++)
    (function (wE) {
      for (var wi6 = 0; wi6 < (wE.ids ? wE.ids.length : 0); wi6++)
        (function (mE) { safe(function () { api.deleteMeshEntity(mE); }); })(wE.ids[wi6]);
    })(h.watch[wd]);
  if (h.figIds) for (var fE = 0; fE < h.figIds.length; fE++)
    (function (mFE) { safe(function () { api.deleteMeshEntity(mFE); }); })(h.figIds[fE]);
  if (h.swarm && h.swarm.length) {
    for (var iSw = 0; iSw < h.swarm.length; iSw++)
      (function (mSw) { safe(function () { api.deleteMeshEntity(mSw); }); })(h.swarm[iSw].m);
    h.swarm = [];
  }
  if (h.rot && h.rot.changes && h.rot.changes.length) {
    var chR2 = h.rot.changes.slice().reverse();
    blockJobs.push(function () {
      var stV = now();
      while (now() - stV < 8 && chR2.length) {
        var cV = chR2.pop();
        safe(function () { api.setBlock(cV[0], cV[1], cV[2], cV[3]); });
      }
      return !chR2.length;
    });
  }
  safe(function () { api.setClientOption(h.p, "gameCamera", { mode: "default" }); });
  safe(function () { api.setClientOption(h.p, "cameraPositionOffset", [0, 0, 0]); });
  if (h.kind === "empty" || h.kind === "sink" || h.kind === "silhouette" ||
      h.kind === "clone" || h.kind === "cavern") {
    var se = players[h.p];
    if (se && h.prevFog) { se.fogMode = h.prevFog; lightApply(h.p); }
    /* Return them to exactly where they were. */
    safe(function () { api.setPosition(h.p, h.ret[0], h.ret[1] + 0.2, h.ret[2]); });
  }
  if (h.kind === "sink") {
    safe(function () { api.setVelocity(h.p, 0, 0, 0); });
    safe(function () { api.setClientOptionToDefault(h.p, "speedMultiplier"); });
    safe(function () { api.setClientOption(h.p, "cameraPositionOffset", [0, 0, 0]); });
  }
  halluClearBlocks();
  safe(function () { ctHalluEnd(h); });   /* R57: witnessing it fully counts */
  halluNextAt = now() + 60000 + Math.random() * 10000;
}

function halluScheduler(frame) {
  if (frame % 200 !== 0) return;                 // every 10s
  if (hallu) return;
  var t = now();
  if (t < halluNextAt) return;
  var p = nearestPlayer();
  if (!p) return;
  /* Escalation: every death shrinks the gap between events —
   * floor at 35s so it never becomes spam. */
  var deaths = players[p] ? (players[p].deaths || 0) : 0;
  var gap = Math.max(35000, (60000 + Math.random() * 10000) * Math.pow(0.9, deaths) * fearTimeMult(p));
  halluNextAt = t + gap;
  halluFire(p);
}

function halluTick() {
  if (!hallu) return;
  var t = now();
  var p = hallu.p;

  if (t >= hallu.until) { halluEnd(); return; }

  /* BOX EVENTS (silhouette + clone): blackout → DRAG you in →
   * reveal (faces faintly lit) → stare → blackout → tp back. */
  if (hallu.kind === "silhouette" || hallu.kind === "clone") {
    var el2 = t - hallu.dragT;
    var boxp = playerPos(p);
    if (hallu.kind === "clone") {
      if (hallu.w1 && t >= hallu.w1) {
        hallu.w1 = 0;
        safe(function () { api.broadcastMessage("you did this.", { color: "red" }); });
      }
      if (hallu.w2 && t >= hallu.w2) {
        hallu.w2 = 0;
        safe(function () { api.broadcastMessage("they waited by the door. for you.", { color: "red" }); });
        dlg(p, "they were waiting for you.", 4500, "dark");
      }
      if (hallu.w3 && t >= hallu.w3) {
        hallu.w3 = 0;
        safe(function () { api.broadcastMessage("count them again. one is missing.", { color: "red" }); });
      }
    }
    if (hallu.phase === "drag") {
      if (boxp && hallu.box && el2 < 390) {
        var dfx = (hallu.box.cx + 0.5) - boxp[0];
        var dfz = (hallu.box.cz + 0.5) - boxp[2];
        safe(function () { api.setPosition(p, boxp[0] + dfx * 0.24, hallu.box.gy, boxp[2] + dfz * 0.24); });
      }
      if (el2 >= 390) {
        hallu.phase = "reveal"; hallu.phaseT = t;
        soundTry(p, ["pulseFromTheDark"], 0.8, 1);
      }
      return;
    }
    if (hallu.phase === "reveal") {
      var ra = 1 - Math.min(1, (t - hallu.phaseT) / 330);
      safe(function () { api.setClientOption(p, "cameraTint", [0, 0, 0, ra]); });
      if (ra <= 0) {
        hallu.phase = "stare"; hallu.phaseT = t;
        tauntSend(p, hallu.kind === "clone" ? "they're all yours." : "it has no face for you.", ICONS.event);
        soundTry(p, ["laugh1"], 0.35, 0.6);
      }
      return;
    }
    if (hallu.phase === "stare") {
      var sp3 = playerPos(p);
      /* WHOLE-BODY JERK (user #5): it spasm-dances at you BEFORE the
       * face turn and the jolt — repeat every ~1.5s while you watch. */
      if (hallu.mesh && (!hallu.jerkAt || t >= hallu.jerkAt)) {
        hallu.jerkAt = t + 1500;
        safe(function () { api.animateEntity(hallu.mesh, {
          animationDurationMs: 850, loop: false,
          nodeAnimations: {
            ArmLeftMesh: { timeline: [
              { timeFraction: 0, rotation: [0, 0, 0] },
              { timeFraction: 0.3, rotation: [-2.0, 0, 0.5] },
              { timeFraction: 0.5, rotation: [-0.5, 0.3, 0.1] },
              { timeFraction: 0.7, rotation: [-2.2, 0, 0.6] },
              { timeFraction: 1, rotation: [-1.4, 0, 0.35] } ] },
            ArmRightMesh: { timeline: [
              { timeFraction: 0, rotation: [0, 0, 0] },
              { timeFraction: 0.3, rotation: [-2.1, 0, -0.5] },
              { timeFraction: 0.5, rotation: [-0.6, -0.3, -0.1] },
              { timeFraction: 0.7, rotation: [-1.9, 0, -0.7] },
              { timeFraction: 1, rotation: [-1.5, 0, -0.35] } ] },
            TorsoNode: { timeline: [
              { timeFraction: 0, rotation: [0, 0, 0] },
              { timeFraction: 0.4, rotation: [0.45, 0.35, 0] },
              { timeFraction: 0.7, rotation: [0.2, -0.25, 0] },
              { timeFraction: 1, rotation: [0.3, 0.1, 0] } ] },
            HeadMesh: { timeline: [
              { timeFraction: 0, rotation: [0, 0, 0] },
              { timeFraction: 0.35, rotation: [0.35, 0.9, 0.2] },
              { timeFraction: 0.7, rotation: [-0.25, -0.8, 0] },
              { timeFraction: 1, rotation: [0.1, 0.3, 0] } ] } }
        }, 0, 1); });
      }
      if (hallu.kind !== "silhouette") {
        /* clone copies keep staring; the silhouette keeps facing
         * the wall until THE TURN. */
        var ms3 = hallu.meshes && hallu.meshes.length ? hallu.meshes : (hallu.mesh ? [hallu.mesh] : []);
        for (var si = 0; si < ms3.length; si++) {
          (function (sm) {
            var smp = safe(function () { return api.getPosition(sm); });
            if (smp && sp3) safe(function () { api.setEntityHeading(sm, Math.atan2(sp3[0] - smp[0], sp3[2] - smp[2])); });
          })(ms3[si]);
        }
      }
      var scareNow = false;
      if (hallu.kind === "silhouette" && hallu.mesh && sp3) {
        var mpS = safe(function () { return api.getPosition(hallu.mesh); });
        if (mpS) {
          var dSq = (mpS[0] - sp3[0]) * (mpS[0] - sp3[0]) +
                    (mpS[2] - sp3[2]) * (mpS[2] - sp3[2]);
          if (dSq < 4.0) scareNow = true;           // it reaches for you at ~2 blocks
        }
      }
      if (scareNow || (t - hallu.phaseT > (hallu.kind === "clone" ? 3100 : 2600))) {
        if (hallu.kind === "silhouette") {
          /* DROP JUMPSCARE (user #8): it comes from ABOVE and lands at
           * your eye level — the side-turn version moved to the tunnel. */
          hallu.phase = "scare"; hallu.phaseT = t;
          hallu.turnFrom = null;
          var fDr = safe(function () { return api.getPlayerFacingInfo(p); });
          var sdxr = fDr && fDr.dir ? fDr.dir[0] : 1;
          var sdzr = fDr && fDr.dir ? fDr.dir[2] : 0;
          var slr = Math.sqrt(sdxr * sdxr + sdzr * sdzr) || 1; sdxr /= slr; sdzr /= slr;
          hallu.lungeFrom = [sp3[0] + sdxr * 1.6, sp3[1] + 7.5, sp3[2] + sdzr * 1.6];
          if (hallu.mesh) {
            safe(function () { api.setPosition(hallu.mesh,
              hallu.lungeFrom[0], hallu.lungeFrom[1], hallu.lungeFrom[2]); });
            safe(function () { api.setEntityHeading(hallu.mesh,
              Math.atan2(sp3[0] - hallu.lungeFrom[0], sp3[2] - hallu.lungeFrom[2])); });
            safe(function () { api.setLifeformScale(hallu.mesh, 1.15); });
          }
          soundTry(p, ["cryptWhoosh", "stalkerAttack1"], 0.95, 0.6);
        } else {
          hallu.phase = "out"; hallu.phaseT = t;
          soundTry(p, ["zapAccent1"], 0.7, 0.6);
        }
      }
      return;
    }
    if (hallu.kind === "silhouette" && hallu.phase === "scare") {
      /* Rush into your face: scale-slam + red flash + shake. */
      var ppS2 = playerPos(p);
      if (!ppS2 || !hallu.mesh) { halluEnd(); return; }
      var fS = safe(function () { return api.getPlayerFacingInfo(p); });
      var sfx = fS && fS.dir ? fS.dir[0] : fx, sfz = fS && fS.dir ? fS.dir[2] : fz;
      var sfl = Math.sqrt(sfx * sfx + sfz * sfz) || 1; sfx /= sfl; sfz /= sfl;
      /* DROP to your eye level, THEN JOLT (user #8) */
      var tfS = Math.min(1, (t - hallu.phaseT) / 470);
      var eS = tfS * tfS;
      var txS = ppS2[0] + sfx * 1.1, tyS = ppS2[1] + 0.35, tzS = ppS2[2] + sfz * 1.1;
      if (hallu.lungeFrom) {
        safe(function () { api.setPosition(hallu.mesh,
          hallu.lungeFrom[0] + (txS - hallu.lungeFrom[0]) * eS,
          hallu.lungeFrom[1] + (tyS - hallu.lungeFrom[1]) * eS,
          hallu.lungeFrom[2] + (tzS - hallu.lungeFrom[2]) * eS); });
        safe(function () { api.setEntityHeading(hallu.mesh,
          Math.atan2(ppS2[0] - txS, ppS2[2] - tzS)); });
        safe(function () { api.setLifeformScale(hallu.mesh, 1.15 + eS * 1.15); });
      }
      if (tfS >= 1 && !hallu.hit) {
        hallu.hit = true; hallu.hitAt = t;
        jumpHit(p, 1.2);
        safe(function () { api.shakePlayerCamera(p, 0.3, 420); });
        fxTint(p, [0.75, 0.03, 0.03, 0.55], 500);
        soundTry(p, ["hauntedHorrorImpact", "horrorFright"], 1.0, 0.85);
      }
      if (hallu.hit && t - hallu.hitAt > 240) {
        hallu.phase = "out"; hallu.phaseT = t;
        soundTry(p, ["zapAccent1"], 0.7, 0.6);
      }
      return;
    }
    if (hallu.phase === "out") {
      var oa = Math.min(1, (t - hallu.phaseT) / 400);
      safe(function () { api.setClientOption(p, "cameraTint", [0, 0, 0, 0.9 + 0.1 * oa]); });
      if (oa >= 1) {
        safe(function () { api.setPosition(p, hallu.ret[0], hallu.ret[1] + 0.2, hallu.ret[2]); });
        safe(function () { api.setClientOption(p, "cameraTint", null); });
        tauntSend(p, "still here.", ICONS.los);
        halluEnd();
      }
      return;
    }
  }

  if (hallu.kind === "empty") {
    var eel = t - hallu.t0;
    var eDur = hallu.until - hallu.t0;
    if (eel > eDur - 500) {
      var ba = Math.min(1, (eel - (eDur - 500)) / 500);
      safe(function () { api.setClientOption(p, "cameraTint", [0, 0, 0, ba]); });
    } else if (eel > 1100 && !hallu.revealed) {
      hallu.revealed = 1;
      safe(function () { api.setClientOption(p, "cameraTint", null); });
    }
    if (hallu.w1 && t >= hallu.w1) { hallu.w1 = 0; tauntSend(p, "no one's here.", ICONS.idle); }
    if (hallu.w2 && t >= hallu.w2) { hallu.w2 = 0; tauntSend(p, "the trees are bare.", ICONS.idle); }
    if (hallu.w3 && t >= hallu.w3) { hallu.w3 = 0; tauntSend(p, "you shouldn't have looked.", ICONS.idle); }
    /* A figure at the fog edge — gone the moment you focus. */
    if (hallu.flick && hallu.flick.times < 3 && t >= hallu.flick.next) {
      if (hallu.flick.mesh) {
        (function (m) { safe(function () { api.deleteMeshEntity(m); }); })(hallu.flick.mesh);
        hallu.flick.mesh = null;
        hallu.flick.times++;
        hallu.flick.next = t + 3000;
      } else {
        var fpE = playerPos(p) || hallu.ret;
        var angE = Math.random() * Math.PI * 2, rrE = 11 + Math.random() * 3;
        var fgxE = Math.floor(fpE[0] + Math.cos(angE) * rrE);
        var fgez = Math.floor(fpE[2] + Math.sin(angE) * rrE);
        var fgyE = groundY(fgxE, fgez, fpE[1]);
        if (fgyE != null) {
          var fmE = spawnClone([fgxE + 0.5, fgyE, fgez + 0.5], p, "");
          if (fmE) {
            (function (mm) {
              safe(function () { api.setTargetedPlayerSettingForEveryone(mm, "nameTagInfo", {
                backgroundColor: "transparent", content: []
              }, true); });
            })(fmE);
            hallu.flick.mesh = fmE;
            hallu.flick.next = t + 1700;
          } else hallu.flick.next = t + 4000;
        } else hallu.flick.next = t + 2500;
      }
    }
    /* Wrong footsteps — grass steps with NO source. */
    if (t >= (hallu.stepAt || 0)) {
      hallu.stepAt = t + 850 + Math.random() * 700;
      var spE = playerPos(p);
      if (spE) {
        var oxE = spE[0] + (Math.random() - 0.5) * 7;
        var ozE = spE[2] + (Math.random() - 0.5) * 7;
        (function (a2, b2, c2) {
          safe(function () { api.broadcastSound(Math.random() < 0.5 ? "grass2" : "grass4", 0.55, 0.75, {
            playerIdOrPos: [a2, b2, c2], maxHearDist: 14, refDistance: 4
          }); });
        })(oxE, spE[1], ozE);
      }
    }
  }

  if (hallu.kind === "jump") {
    var jp2 = playerPos(p);
    if (!jp2) { halluEnd(); return; }
    var jel = t - hallu.t0;
    if (hallu.phase === "jstatic") {
      /* STATIC: black frame — it is ALREADY in your face. */
      if (!hallu.sPop && jel > 520) {
        hallu.sPop = 1;
        var sSx = jp2[0] + hallu.fx * 1.2, sSz = jp2[2] + hallu.fz * 1.2;
        var sSy = groundYAny(Math.floor(sSx), Math.floor(sSz), jp2[1]);
        if (sSy == null) sSy = jp2[1];
        galleryClear();
        if (grinStage === 2) buildDriftWraith({ at: [sSx, sSy, sSz],
          face: Math.atan2(-hallu.fx, -hallu.fz) });
        else buildSmokeStalker({ at: [sSx, sSy, sSz],
          face: Math.atan2(-hallu.fx, -hallu.fz) });
        hallu.mesh = galleryMeshes.length ? galleryMeshes[0] : null;
        galleryMeshes = [];
        if (hallu.mesh) {
          safe(function () { api.setLifeformScale(hallu.mesh, 1.9); });
          safe(function () { api.shakePlayerCamera(p, 0.5, 500); });
          fxTint(p, [0.7, 0.02, 0.02, 0.6], 500);
          soundTry(p, ["hauntedHorrorImpact", "horrorFright"], 1.0, 0.9);
          jumpHit(p, 1.3);
          tauntSend(p, "you never blinked.", ICONS.kill);
        }
      }
      if (hallu.sPop && jel > 1700) halluEnd();
      return;
    }
    if (hallu.phase === "jdrop") {
      /* DROP: camera tilts up — it falls out of the dark. */
      if (!hallu.dInit && jel > 400) {
        hallu.dInit = 1; hallu.dAt = t;
        var dX = jp2[0] + hallu.fx * 0.7, dZ = jp2[2] + hallu.fz * 0.7;
        galleryClear();
        if (grinStage === 2) buildDriftWraith({ at: [dX, jp2[1] + 9.5, dZ], face: 0 });
        else buildSmokeStalker({ at: [dX, jp2[1] + 9.5, dZ], face: 0 });
        hallu.mesh = galleryMeshes.length ? galleryMeshes[0] : null;
        galleryMeshes = [];
        if (!hallu.mesh) { halluEnd(); return; }
        safe(function () { api.setPosition(hallu.mesh, dX, jp2[1] + 9.5, dZ); });
        safe(function () { api.setLifeformScale(hallu.mesh, 1.7); });
        safe(function () { api.setClientOption(p, "forcedCameraDirectionTransitionMs", 260); });
        safe(function () { api.setClientOption(p, "forcedCameraDirection", [0, 1, 0]); });
        soundTry(p, ["suspenseRiser"], 0.85, 1.05);
      }
      if (hallu.dInit) {
        var dEl = Math.min(1, (t - hallu.dAt) / 950);
        if (hallu.mesh) {
          var mD = safe(function () { return api.getPosition(hallu.mesh); });
          if (mD) {
            var tyD = (jp2[1] + 9.5) - (dEl * dEl) * 9.1;
            safe(function () { api.setPosition(hallu.mesh, mD[0], tyD, mD[2]); });
            safe(function () { api.setEntityHeading(hallu.mesh,
              Math.atan2(jp2[0] - mD[0], jp2[2] - mD[2])); });
          }
        }
        if (dEl >= 1 && !hallu.hit) {
          hallu.hit = 1;
          safe(function () { api.setClientOption(p, "forcedCameraDirection", null); });
          jumpHit(p, 1.4);
          safe(function () { api.shakePlayerCamera(p, 0.4, 500); });
          fxTint(p, [0.72, 0.02, 0.02, 0.6], 500);
          soundTry(p, ["hauntedHorrorImpact", "stalkerAttack1"], 1.0, 0.9);
          tauntSend(p, "you should have looked up.", ICONS.kill);
          hallu.phase = "dhold"; hallu.dHoldAt = t;
        }
      }
      return;
    }
    if (hallu.phase === "dhold") {
      if (t - hallu.dHoldAt > 450) halluEnd();
      return;
    }
    if (hallu.phase === "dip") {
      if (jel > 460) {
        galleryClear();
        var fJ = safe(function () { return api.getPlayerFacingInfo(p); });
        var jfx = fJ && fJ.dir ? fJ.dir[0] : hallu.fx;
        var jfz = fJ && fJ.dir ? fJ.dir[2] : hallu.fz;
        var jfl = Math.sqrt(jfx * jfx + jfz * jfz) || 1; jfx /= jfl; jfz /= jfl;
        var sX = jp2[0] - jfx * 6.5, sZ = jp2[2] - jfz * 6.5;
        var sY = groundYAny(Math.floor(sX), Math.floor(sZ), jp2[1]);
        if (sY == null) sY = Math.floor(jp2[1]);
        hallu.rushSpot = [sX, sY, sZ];
        hallu.meshes = [];
        for (var bi2 = 1; bi2 <= 7; bi2++) {
          var tX2 = jp2[0] - jfx * bi2 * 0.95 + (Math.random() - 0.5) * 0.5;
          var tZ2 = jp2[2] - jfz * bi2 * 0.95 + (Math.random() - 0.5) * 0.5;
          var tY2 = groundYAny(Math.floor(tX2), Math.floor(tZ2), jp2[1]);
          if (tY2 == null) tY2 = Math.floor(jp2[1]);
          var bm2 = safe(function () { return api.attemptCreateMeshEntity("Box", {
            width: 0.34, height: 0.05, depth: 0.34,
            diffuseColor: [90, 0, 0], emissiveColor: [60, 0, 0], backFaceCulling: true
          }); });
          if (!bm2) continue;
          safe(function () { api.setPosition(bm2, tX2, tY2 + 0.06, tZ2); });
          hallu.meshes.push(bm2);
        }
        /* it STANDS at the trail's end — the camera will turn to it */
        if (grinStage === 2) buildDriftWraith({ at: hallu.rushSpot,
          face: Math.atan2(jp2[0] - sX, jp2[2] - sZ) });
        else buildSmokeStalker({ at: hallu.rushSpot,
          face: Math.atan2(jp2[0] - sX, jp2[2] - sZ) });
        hallu.mesh = galleryMeshes.length ? galleryMeshes[0] : null;
        galleryMeshes = [];
        if (!hallu.mesh) { halluEnd(); return; }
        safe(function () { api.setLifeformScale(hallu.mesh, 1.6); });
        /* THE CAMERA TURNS ITSELF — no arrows, no UI (user) */
        safe(function () { api.setClientOption(p, "forcedCameraDirectionTransitionMs", 1400); });
        safe(function () { api.setClientOption(p, "forcedCameraDirection",
          [-jfx, -0.03, -jfz]); });
        hallu.phase = "turn"; hallu.turnAt = t;
        soundTry(p, ["pulseFromTheDark"], 0.9, 0.7);
      }
      return;
    }
    if (hallu.phase === "turn") {
      if (!hallu.lastInd || t - hallu.lastInd > 400) {
        hallu.lastInd = t;
        fxTint(p, [0.55, 0, 0, 0.32], 380);
        safe(function () { api.shakePlayerCamera(p, 0.07, 240); });
      }
      if (t - hallu.turnAt > 1550) {
        /* it has been LOOKED at — now the screen rotates */
        safe(function () { api.setClientOption(p, "cameraRollTransitionMs", 550); });
        safe(function () { api.setClientOption(p, "cameraRoll", 1.35); });
        safe(function () { api.shakePlayerCamera(p, 0.22, 500); });
        soundTry(p, ["doorKnock", "metalDoorKnock"], 0.9, 0.7);
        hallu.phase = "spin"; hallu.spinAt = t;
      }
      return;
    }
    if (hallu.phase === "spin") {
      if (t - hallu.spinAt > 700) {
        hallu.rushFrom = safe(function () { return api.getPosition(hallu.mesh); });
        if (!hallu.rushFrom) { halluEnd(); return; }
        hallu.rushAt = t;
        hallu.phase = "rush";
        soundTry(p, ["stalkerAttack1", "stalkerIdle1"], 0.9, 0.7);
      }
      return;
    }
    if (hallu.phase === "rush") {
      var fJ2 = safe(function () { return api.getPlayerFacingInfo(p); });
      var rfx = fJ2 && fJ2.dir ? fJ2.dir[0] : hallu.fx;
      var rfz = fJ2 && fJ2.dir ? fJ2.dir[2] : hallu.fz;
      var rfl = Math.sqrt(rfx * rfx + rfz * rfz) || 1; rfx /= rfl; rfz /= rfl;
      var tfR = Math.min(1, (t - hallu.rushAt) / 300);
      var eR = 1 - (1 - tfR) * (1 - tfR);
      var txR = jp2[0] + rfx * 1.3, tyR = jp2[1] + 0.55, tzR = jp2[2] + rfz * 1.3;
      safe(function () { api.setPosition(hallu.mesh,
        hallu.rushFrom[0] + (txR - hallu.rushFrom[0]) * eR,
        hallu.rushFrom[1] + (tyR - hallu.rushFrom[1]) * eR,
        hallu.rushFrom[2] + (tzR - hallu.rushFrom[2]) * eR); });
      safe(function () { api.setEntityHeading(hallu.mesh,
        Math.atan2(jp2[0] - txR, jp2[2] - tzR)); });
      safe(function () { api.setLifeformScale(hallu.mesh, 1.6 + eR * 0.7); });
      if (tfR >= 1 && !hallu.hit) {
        hallu.hit = true; hallu.hitAt = t;
        jumpHit(p, 1.4);
        safe(function () { api.shakePlayerCamera(p, 0.35, 450); });
        fxTint(p, [0.72, 0.02, 0.02, 0.6], 450);
        soundTry(p, ["hauntedHorrorImpact", "horrorFright", "stalkerAttack1"], 1.0, 0.9);
        hallu.phase = "hold"; hallu.holdAt = t;
      }
      return;
    }
    if (hallu.phase === "hold") {
      if (t - hallu.holdAt > 450) {
        tauntSend(p, "told you not to look.", ICONS.kill);
        halluEnd();
        return;
      }
      return;
    }
    return;
  }

  if (hallu.kind === "corrupt") {
    /* RAPID INFLUX: ~55 messages over ~6s, dark-web style. */
    if (!hallu.nextMsg) hallu.nextMsg = hallu.t0 + 350;
    while (hallu.msgCount < 55 && t >= hallu.nextMsg) {
      hallu.msgCount++;
      hallu.nextMsg += 62 + Math.random() * 55;
      (function (n) {
        safe(function () { api.broadcastMessage(corruptLine(p)); });
        if (n % 5 === 0) soundTry(p, ["messageReceive"], 0.3, 1.3);
      })(hallu.msgCount);
    }
    /* MONOCHROME base + white/red/green flashes (user pick). */
    var cel = t - hallu.t0;
    if (!hallu.lastFx || t - hallu.lastFx > 240) {
      hallu.lastFx = t;
      var flash = Math.random();
      var col2;
      if (flash < 0.16) col2 = [1, 1, 1, 0.22];
      else if (flash < 0.30) col2 = [0.75, 0.04, 0.04, 0.4];
      else if (flash < 0.40) col2 = [0.05, 0.55, 0.1, 0.35];
      else col2 = [0.5, 0.5, 0.5, 0.36 + 0.08 * Math.sin(cel / 240)];
      safe(function () { api.setClientOption(p, "cameraTint", col2); });
    }
    /* Nausea: smooth rolling waves. */
    if (!hallu.lastRoll || t - hallu.lastRoll > 450) {
      hallu.lastRoll = t;
      safe(function () { api.setClientOption(p, "cameraRollTransitionMs", 400); });
      safe(function () { api.setClientOption(p, "cameraRoll", Math.sin(cel / 620) * 0.11); });
    }
    /* Shake bursts. */
    if (!hallu.lastShake || t - hallu.lastShake > 2600) {
      hallu.lastShake = t;
      safe(function () { api.shakePlayerCamera(p, 0.5, 320); });
    }
    /* Light flicker. */
    if (!hallu.lastLight || t - hallu.lastLight > 380) {
      hallu.lastLight = t;
      safe(function () { api.setClientOption(p, "lightingOverride", Math.random() < 0.5); });
    }
    /* Reversed-feel stings. */
    if (!hallu.lastSting || t - hallu.lastSting > 2100) {
      hallu.lastSting = t;
      soundTry(p, ["horrorFright"], 0.55, 0.35);
    }
    /* The copies circle you, heads locked on. */
    if (hallu.orbit && hallu.meshes) {
      for (var oi2 = 0; oi2 < hallu.meshes.length; oi2++) {
        (function (m2, idx) {
          var ang2 = (cel / 2600) + idx * 2.094;
          var ox2 = hallu.orbit.cx + Math.cos(ang2) * 6.5;
          var oz2 = hallu.orbit.cz + Math.sin(ang2) * 6.5;
          var oy2 = hallu.orbitYs && hallu.orbitYs[idx] != null ? hallu.orbitYs[idx] : 0;
          safe(function () { api.setPosition(m2, ox2, oy2, oz2); });
          var ppO = playerPos(p);
          if (ppO) safe(function () { api.setEntityHeading(m2, Math.atan2(ppO[0] - ox2, ppO[2] - oz2)); });
        })(hallu.meshes[oi2], oi2);
      }
    }
    /* OUT OF THE BOX (user #9):10 damage per500ms until you return */
    if (hallu.boxC && !hallu.bleedDead) {
      var pcB = playerPos(p);
      if (pcB) {
        var outB = Math.abs(Math.floor(pcB[0]) - hallu.boxC[0]) > 1 ||
          Math.abs(Math.floor(pcB[2]) - hallu.boxC[2]) > 1 ||
          pcB[1] > hallu.boxC[1] + 3.2;
        if (outB) {
          if (!hallu.bleedAt || t >= hallu.bleedAt) {
            hallu.bleedAt = t + 500;
            armorDamage(p, 10);
            fxTint(p, [0.5, 0.02, 0.02, 0.4], 300);
            soundTry(p, ["hit1"], 0.5, 1.2);
            if (!hallu.bleedSaid || t - hallu.bleedSaid > 2500) {
              hallu.bleedSaid = t;
              tauntSend(p, "back in the box.", ICONS.kill);
            }
          }
        } else hallu.bleedAt = 0;
      }
    }
  }

  if (hallu.kind === "mimic" && hallu.mm) {
    var mm2 = hallu.mm;
    var mpm = playerPos(p);
    var mmm = mm2.mesh ? safe(function () { return api.getPosition(mm2.mesh); }) : null;
    if (!mpm || !mmm) { halluEnd(); return; }
    var mdx2 = mpm[0] - mmm[0], mdz2 = mpm[2] - mmm[2];
    var mdl2 = Math.sqrt(mdx2 * mdx2 + mdz2 * mdz2) || 0.001;
    safe(function () { api.setEntityHeading(mm2.mesh, Math.atan2(mdx2, mdz2)); });
    if (mm2.phase === "friendly") {
      if (mdl2 > 3.2) {
        var stpMi = Math.min(0.1, Math.max(0.045, (mdl2 - 3) * 0.05));
        safe(function () { api.setPosition(mm2.mesh,
          mmm[0] + (mdx2 / mdl2) * stpMi, mmm[1],
          mmm[2] + (mdz2 / mdl2) * stpMi); });
      }
      if (t >= mm2.nextChat && mm2.chats < 4) {
        mm2.chats++;
        mm2.nextChat = t + 2200 + Math.random() * 1600;
        var lnMi = MIMIC_CHAT[(Math.random() * MIMIC_CHAT.length) | 0];
        safe(function () { api.broadcastMessage(mm2.nm + ": " + lnMi); });
      }
      if (mdl2 < 9 || (mm2.chats >= 4 && mdl2 < 16) ||
          t - hallu.t0 > 26000) {
        mm2.phase = "break";
        mm2.breakT = t;
        fxTint(p, [0.6, 0.04, 0.04, 0.4], 350);
        soundTry(p, ["cryptWhoosh", "stalkerAttack1"], 0.9, 0.9);
        safe(function () { api.broadcastMessage(mm2.nm + ": " + MIMIC_BREAK[0]); });
      }
    } else if (mm2.phase === "break") {
      if (t - mm2.breakT > 900) {
        mm2.phase = "rush";
        safe(function () { api.broadcastMessage(mm2.nm + ": " + MIMIC_BREAK[1]); });
        soundTry(p, ["stalkerAttack1"], 1.0, 0.9);
      }
    } else if (mm2.phase === "rush") {
      var stR = Math.min(0.34, mdl2 * 0.18);
      safe(function () { api.setPosition(mm2.mesh,
        mmm[0] + (mdx2 / mdl2) * stR, mmm[1],
        mmm[2] + (mdz2 / mdl2) * stR); });
      if (mdl2 < 2.3 && !mm2.hitT) {
        mm2.hitT = t;
        armorDamage(p, 12);
        safe(function () { api.shakePlayerCamera(p, 0.55, 420); });
        fxTint(p, [0.55, 0.03, 0.03, 0.35], 320);
        soundTry(p, ["hit1", "stalkerAttack1"], 1.0, 0.85);
      } else if (mm2.hitT && !mm2.secondT && t - mm2.hitT > 700 && mdl2 < 3.2) {
        mm2.secondT = t;
        armorDamage(p, 8);
        soundTry(p, ["hit1"], 0.9, 0.8);
      }
      if ((mm2.secondT && t - mm2.secondT > 500) ||
          (!mm2.secondT && t - mm2.breakT > 5200)) {
        var gmMi = mm2.mesh;
        mm2.phase = "gone";
        fxTestAt(0, function () { if (gmMi) safe(function () { api.setLifeformScale(gmMi, 0.8); }); });
        fxTestAt(150, function () { if (gmMi) safe(function () { api.setLifeformScale(gmMi, 0.45); }); });
        fxTestAt(320, function () { if (gmMi) safe(function () { api.deleteMeshEntity(gmMi); }); });
        fxTestAt(380, function () { if (hallu && hallu.kind === "mimic") halluEnd(); });
      }
    }
  }

  if (hallu.kind === "clone" && hallu.copies) {
    var pcR = safe(function () { return api.getPosition(p); });
    var gyR = Math.floor(pcR && pcR[1] != null ? pcR[1] : 65) - 1;
    var tR = t - hallu.start;
    for (var qR = 0; qR < hallu.copies.length; qR++) {
      (function (cp) {
        if (!cp || !cp.m) return;
        var aliveR = safe(function () { return api.getPosition(cp.m); });
        if (!Array.isArray(aliveR)) return;
        /* FREE ROAM (user #7): they wander the world like real players —
         * walk, turn, stop and stare at you — no more orbit-and-face. */
        if (t >= cp.turnAt) {
          cp.turnAt = t + 1600 + Math.random() * 2600;
          if (Math.random() < 0.45) cp.stare = t + 900 + Math.random() * 1500;
          else cp.ang = Math.random() * Math.PI * 2;
          var gySnap = snapGroundY(cp.x, gyR + 8, cp.z);   // follow terrain
          if (gySnap != null) cp.gy = gySnap - 1;
        }
        var faceNow = cp.stare && t < cp.stare;
        if (!faceNow) {
          cp.x += Math.sin(cp.ang) * cp.spd;
          cp.z += Math.cos(cp.ang) * cp.spd;
          if (pcR && Array.isArray(pcR)) {
            var dxR = pcR[0] - cp.x, dzR = pcR[2] - cp.z;
            var drR = Math.sqrt(dxR * dxR + dzR * dzR);
            if (drR > 26) cp.ang = Math.atan2(dxR, dzR);        /* wander back */
            else if (drR < 3.5) cp.ang = Math.atan2(-dxR, -dzR); /* give space */
          }
        } else if (pcR && Array.isArray(pcR)) {
          cp.ang = Math.atan2(pcR[0] - cp.x, pcR[2] - cp.z);     /* stare at you */
        }
        if (Math.random() < 0.008) {
          if (!hallu.copyWords || !hallu.copyWords.length) {
            hallu.copyWords = [];
            for (var wR = 0; wR < CHAT_ELAB.length; wR++)
              hallu.copyWords.push(CHAT_ELAB[wR].split("%n").join(hallu.copyNm || "you"));
          }
          if (hallu.copyWords.length) {
            cp.line = hallu.copyWords.splice((Math.random() * hallu.copyWords.length) | 0, 1)[0];
            safe(function () { api.setTargetedPlayerSettingForEveryone(cp.m, "nameTagInfo", {
              backgroundColor: "transparent", visibleThroughWalls: true,
              content: [{ str: cp.line, style: { color: "#a6ff94", colour: "#a6ff94" } },
                { str: "", style: {} }]
            }, true); });
          }
        }
        var gyUse = cp.gy != null ? cp.gy : gyR;
        safe(function () { api.setPosition(cp.m, cp.x, gyUse, cp.z); });
        safe(function () { api.setEntityHeading(cp.m, cp.ang); });
      })(hallu.copies[qR]);
    }
    if (tR > 3500 && !hallu.wC) {
      hallu.wC = 1;
      soundTry(p, ["wraithGrowl"], 0.6, 0.9);
      dlg(p, "that's not your skin. stop looking.", 5500, "dark");
    }
    if (tR > 7800 && !hallu.wC2) {
      hallu.wC2 = 1;
      safe(function () { api.setClientOption(p, "cameraTint", [0.08, 0.01, 0.01, 0.5]); });
      tauntSend(p, "which one is you?", ICONS.clone);
      soundTry(p, ["cryptWhoosh"], 0.9, 0.8);
    }
    if (tR > 15000 && tR < 21000 && Math.random() < 0.003)
      tauntSend(p, (hallu.copyWords && hallu.copyWords.length
        ? hallu.copyWords[(Math.random() * hallu.copyWords.length) | 0]
        : "don't turn around"), ICONS.clone);
    if (tR > 22000) {
      for (var cE = 0; cE < hallu.copies.length; cE++)
        (function (cm, idx) {
          if (cm && cm.m) fxTestAt(idx * 90, function () {
            fakeDespawn(cm.m, 0.5, "whoosh1"); });
        })(hallu.copies[cE], cE);
      fxTestAt(640, function () { halluEnd(); });
      hallu.copies = null;
    }
    return;
  }
  if (hallu.kind === "sink") {
    /* NO holes. Smooth forced Y-descent at your feet (ground
     * swallows the view), buried hold, blackout, tp back. */
    var sp = playerPos(p);
    var el = t - hallu.sinkStart;
    if (hallu.phase === "out") {
      var oa2 = Math.min(1, (t - hallu.outAt) / 350);
      safe(function () { api.setClientOption(p, "cameraTint", [0, 0, 0, oa2]); });
      if (oa2 >= 1) {
        halluClearBlocks();   // shaft sealed BEFORE the teleport lands you
        safe(function () { api.setPosition(p, hallu.ret[0], hallu.ret[1] + 0.2, hallu.ret[2]); });
        safe(function () { api.setClientOption(p, "cameraTint", null); });
        safe(function () { api.setClientOption(p, "cameraPositionOffset", [0, 0, 0]); });
        fxTint(p, [0.05, 0.06, 0.04, 0.3], 1500);    // residue lingers1-2s
        fxRoll(p, 0.03, 1500);
        tauntSend(p, "solid again. for now.", ICONS.event);
        halluEnd();
      }
      return;
    }
    if (hallu.ritualAt && hallu.mesh) {
      /* rise +2.8, slow full spin, arch back — then vanish */
      var mR = safe(function () { return api.getPosition(hallu.mesh); });
      if (mR) {
        var rp2 = Math.min(1, (t - hallu.ritualAt) / 1800);
        var eRise = rp2 * rp2 * (3 - 2 * rp2);
        hallu.ritualH += 0.05;
        safe(function () { api.setPosition(hallu.mesh,
          mR[0], hallu.ritualY0 + eRise * 2.8, mR[2]); });
        safe(function () { api.setEntityRotation(hallu.mesh,
          -0.55 * Math.sin(rp2 * Math.PI), hallu.ritualH, 0); });
        if (rp2 >= 1 && !hallu.ritualGone) {
          hallu.ritualGone = t;
          soundTry(p, ["wraithGrunt1", "cryptWhoosh"], 0.9, 1.05);
          fxTestAt(0, function () { if (hallu && hallu.mesh) safe(function () { api.setLifeformScale(hallu.mesh, 1.0); }); });
          fxTestAt(150, function () { if (hallu && hallu.mesh) safe(function () { api.setLifeformScale(hallu.mesh, 0.6); }); });
          fxTestAt(300, function () { if (hallu && hallu.mesh) safe(function () { api.setLifeformScale(hallu.mesh, 0.25); }); });
          fxTestAt(450, function () { if (hallu && hallu.mesh) safe(function () { api.setLifeformScale(hallu.mesh, 0.03); }); });
          /* THE GIFT (user: what next?) — it BLESSES you… then keeps watching */
          safe(function () { api.applyHealthChange(p, 40, undefined, false); });
          safe(function () { api.setClientOption(p, "speedMultiplier", 1.18); });
          fxTestAt(45000, function () {
            safe(function () { api.setClientOptionToDefault(p, "speedMultiplier"); });
          });
          adminAck(p, "blessed · +40 hp · faster for 45s");
          dlg(p, "walk in the light. it will watch.", 5000, "dark");
          for (var sR = 0; sR < 3; sR++)
            (function (kR) {
              fxTestAt(8000 + kR * 13000, function () {
                if (!hallu || hallu.p !== p) return;
                var ppS = playerPos(p);
                if (!ppS) return;
                var aS = Math.random() * Math.PI * 2;
                var sX2 = ppS[0] + Math.cos(aS) * 19, sZ2 = ppS[2] + Math.sin(aS) * 19;
                var sY2 = groundYAny(Math.floor(sX2), Math.floor(sZ2), ppS[1]);
                if (sY2 == null) sY2 = Math.floor(ppS[1]);
                var g0S = galleryMeshes.length;
                buildDriftWraith({ at: [sX2, sY2, sZ2],
                  face: Math.atan2(ppS[0] - sX2, ppS[2] - sZ2) });
                var idsS = galleryMeshes.splice(g0S);
                fxTestAt(2600, function () {
                  for (var dS = 0; dS < idsS.length; dS++)
                    (function (mS) { safe(function () { api.deleteMeshEntity(mS); }); })(idsS[dS]);
                });
              });
            })(sR);
        }
      }
    }
    if (sp && hallu.sinkFrom && hallu.phase !== "buried") {
      var frac = Math.min(1, el / hallu.sinkDur);
      var eased = frac * frac * frac * (frac * (frac * 6 - 15) + 10);  // quintic silk
      /* SINK v5 (user: "player should ACTUALLY go into the ground ... no
       * breaking blocks"): forced Y-descent straight through solid
       * ground, held pinned down, view darkening as you go under. */
      safe(function () { api.setPosition(p, hallu.sinkFrom[0],
        hallu.sinkFrom[1] - eased * hallu.sinkDepth, hallu.sinkFrom[2]); });
      safe(function () { api.setVelocity(p, 0, -3, 0); });
      safe(function () { api.setClientOption(p, "cameraTint",
        [0, 0, 0, Math.min(0.92, eased * 0.95)]); });
      /* it walks toward you while you sink */
      if (hallu.mesh && !hallu.ritualAt) {
        var mSk = safe(function () { return api.getPosition(hallu.mesh); });
        if (mSk) {
          var dskX = sp[0] - mSk[0], dskZ = sp[2] - mSk[2];
          var dskL = Math.sqrt(dskX * dskX + dskZ * dskZ);
          if (dskL > 3.0) {
            var stepSk = Math.min(0.24, (dskL - 3.0) * 0.14);  // converges fast (user)
            safe(function () { api.setPosition(hallu.mesh,
              mSk[0] + (dskX / dskL) * stepSk, mSk[1],
              mSk[2] + (dskZ / dskL) * stepSk); });
            safe(function () { api.setEntityHeading(hallu.mesh, Math.atan2(dskX, dskZ)); });
          } else if (frac < 0.55) {
            /* it stands at the rim and WATCHES you sink first */
            safe(function () { api.setEntityHeading(hallu.mesh,
              Math.atan2(dskX, dskZ)); });
          } else {
            /* IT STOPS — and begins to ASCEND (user: divine, from hell) */
            hallu.ritualAt = t;
            hallu.ritualY0 = mSk[1];
            hallu.ritualH = Math.atan2(dskX, dskZ);
            soundTry(p, ["ominousBellHit", "warperPhase1"], 0.9, 0.8);
            dlg(p, "it blesses you.", 4200, "dark");
            safe(function () { api.updateEntityNodeMeshAttachment(hallu.mesh, "TorsoNode", "ParticleEmitter", {
              emitterShape: "ring", texture: "soul_0", emitRate: 130,
              width: 1.1, height: 0, depth: 1.1,
              minLifeTime: 0.4, maxLifeTime: 0.85, minEmitPower: 1.5, maxEmitPower: 3,
              minSize: 0.08, maxSize: 0.16, gravity: [0, 1.4, 0],
              colorGradients: [
                { timeFraction: 0, minColor: [255, 45, 30, 1], maxColor: [255, 100, 40, 1] },
                { timeFraction: 1, minColor: [110, 0, 0, 1], maxColor: [170, 8, 0, 1] } ],
              velocityGradients: [ { timeFraction: 0, factor: 1, factor2: 1 } ],
              blendMode: 1
            }, [0, 0.4, 0], [0, 0, 0]); });
          }
        }
      }
      if (frac >= 1) { hallu.phase = "buried"; hallu.buriedAt = t; }
    } else if (hallu.phase === "buried") {
      if (t - hallu.buriedAt > 900) {
        hallu.phase = "out"; hallu.outAt = t; hallu.phaseT = t;
      }
    }
    if (hallu.w1 && t >= hallu.w1) {
      hallu.w1 = 0;
      tauntSend(p, "it's not solid anymore.", ICONS.event);
    }
  }

  if (hallu.kind === "cavern") {
    if (hallu.landT && t < hallu.landT) {
      safe(function () { api.setPosition(p, hallu.landP[0], hallu.landP[1], hallu.landP[2]); });
      safe(function () { api.setVelocity(p, 0, 0, 0); });
    }
    /* the random mid-tunnel slam is GONE (user: "just giving damage
     * and disappearing") — all the scare lives in the Green One now. */
    if (hallu.w1 && t >= hallu.w1) { hallu.w1 = 0; tauntSend(p, "someone's been down here.", ICONS.event); }
    if (hallu.w2 && t >= hallu.w2) { hallu.w2 = 0; tauntSend(p, "don't turn around.", ICONS.kill); }
    if (hallu.figIds && hallu.figIds.length && hallu.figState < 3) {
      var pF = playerPos(p);
      if (pF) {
        var dFx = pF[0] - hallu.figX, dFz = pF[2] - hallu.figZ;
        var dF = Math.sqrt(dFx * dFx + dFz * dFz);
        if (hallu.figState === 0 && dF < 14) {
          /* SEE IT FIRST (user: "actually see the entity, like10 blocks") */
          hallu.figState = 1;
          hallu.figDashAt = t + 150;
          hallu.figLineN = 0;
          dlg(p, "the green one is waiting. do not run.", 5000, "dark");
          soundTry(p, ["ominousBellHit"], 0.8, 0.75);
        }
        if (hallu.figState === 1 && hallu.figIds.length) {
          var mSt = safe(function () { return api.getPosition(hallu.figIds[0]); });
          if (mSt) {
            var stX = pF[0] - mSt[0], stZ = pF[2] - mSt[2];
            var stL = Math.sqrt(stX * stX + stZ * stZ) || 1;
            if (t < hallu.figDashAt) {
              /* it STANDS and lets you get a good look */
              figSetHead(Math.atan2(stX, stZ));
            } else {
              /* DASH + lore spew (user: "dash, spew lore, jumpscare") */
              var stS = Math.min(0.9, stL * 0.30);
              figSetPos(mSt[0] + (stX / stL) * stS, mSt[1],
                mSt[2] + (stZ / stL) * stS);
              figSetHead(Math.atan2(stX, stZ));
              if (!hallu.figLineAt || t >= hallu.figLineAt) {
                hallu.figLineAt = t + 260;
                var loreL = LORE_GREEN[(hallu.figLineN++) % LORE_GREEN.length];
                if (hallu.figLineN % 2 === 1) dlg(p, loreL, 2600, "dark");
                else safe(function () { api.broadcastMessage(loreL); });
                soundTry(p, ["pulseFromTheDark"], 0.4, 1.1);
              }
              if (stL < 3.6) {
                hallu.figState = 2;
                hallu.figLungeAt = t;
                hallu.figTurnFrom = null;
                soundTry(p, ["stalkerAttack1", "cryptWhoosh"], 0.95, 0.7);
              }
            }
          }
        }
        if (hallu.figState === 2 && hallu.figIds.length) {
          /* LUNGE — the entity ITSELF rushes your face, like the others */
          var mLg = safe(function () { return api.getPosition(hallu.figIds[0]); });
          var fLg = safe(function () { return api.getPlayerFacingInfo(p); });
          var lgx = fLg && fLg.dir ? fLg.dir[0] : 1;
          var lgz = fLg && fLg.dir ? fLg.dir[2] : 0;
          var lgl = Math.sqrt(lgx * lgx + lgz * lgz) || 1; lgx /= lgl; lgz /= lgl;
          var tLg = Math.min(1, Math.max(0, (t - hallu.figLungeAt - 420) / 260));
          var eLg = tLg * tLg;
          var txL = pF[0] + lgx * 1.3, tzL = pF[2] + lgz * 1.3;
          if (mLg) {
            if (t - hallu.figLungeAt < 420) {
              /* THE TURN FIRST (user #8): it rotates to face you, then goes */
              if (hallu.figTurnFrom == null)
                hallu.figTurnFrom = safe(function () {
                  return api.getEntityHeading(hallu.figIds[0]); }) || 0;
              var tgtHL = Math.atan2(pF[0] - mLg[0], pF[2] - mLg[2]);
              var dHL = tgtHL - hallu.figTurnFrom;
              while (dHL > Math.PI) dHL -= Math.PI * 2;
              while (dHL < -Math.PI) dHL += Math.PI * 2;
              figSetHead(hallu.figTurnFrom + dHL *
                Math.min(1, (t - hallu.figLungeAt) / 420));
            } else {
              figSetPos(mLg[0] + (txL - mLg[0]) * eLg, mLg[1],
                mLg[2] + (tzL - mLg[2]) * eLg);
              figSetHead(Math.atan2(pF[0] - mLg[0], pF[2] - mLg[2]));
              figSetScale(1 + eLg * 0.85);
            }
          }
          if (tLg >= 1 && !hallu.figHit) {
            hallu.figHit = 1;
            jumpHit(p, 1.3);
            /* it already has scale/shake/red/sound — the screen adds
             * ONLY the corrupted line (user: dont overdo it) */
            runDeathScreen(p, { duration: 2400, phrase: "IT COUNTED YOU",
              noTint: true, noBlocks: true, noJolts: true, noSound: true,
              noRestore: true });
            fxTint(p, [0.7, 0.02, 0.02, 0.6], 500);
            safe(function () { api.shakePlayerCamera(p, 0.5, 500); });
            soundTry(p, ["hauntedHorrorImpact", "horrorFright"], 1.0, 0.9);
            adminAck(p, "it counted you.");
            fxTestAt(2700, function () {
              dlg(p, "once. it counted you once.", 4500, "dark");
            });
            /* do NOT teleport back until the jumpscare is over */
            hallu.until = t + 6500;
          }
          if (hallu.figHit && t - hallu.figLungeAt > 950) {
            for (var fgO = 0; fgO < hallu.figIds.length; fgO++)
              (function (mFO) {
                fxTestAt(fgO * 120, function () {
                  safe(function () { api.setLifeformScale(mFO, 0.55); });
                  fxTestAt(170, function () { safe(function () { api.setLifeformScale(mFO, 0.12); }); });
                  fxTestAt(360, function () { safe(function () { api.deleteMeshEntity(mFO); }); });
                });
              })(hallu.figIds[fgO]);
            hallu.figIds = [];
            hallu.figState = 3;
          }
        }
      }
    }
  }

  if (hallu.kind === "inv") {
    if (!hallu.reverted && t >= hallu.revertAt) {
      hallu.reverted = 1;
      safe(function () { api.clearInventory(p); });
      if (hallu.invSave) for (var rv = 0; rv < hallu.invSave.length; rv++)
        (function (s) { giveItemSafe(p, s.name, s.amount, s.attributes); })(hallu.invSave[rv]);
      if (hallu.armorSave) for (var ra = 0; ra < hallu.armorSave.length; ra++)
        (function (a) {
          /* back into the INVENTORY (user #1): equip-slot restore was
           * dropping armour entirely — hand it back as items first. */
          if (!giveItemSafe(p, a.name, a.amount, a.attributes))
            safe(function () {
              api.setItemSlot(p, a.idx, a.name, a.amount, a.attributes, true);
            });
        })(hallu.armorSave[ra]);
      adminAck(p, "everything's back. (" + (hallu.invSave ? hallu.invSave.length : 0) + " items)");
      safe(function () { api.setSelectedInventorySlotI(p, 0); });
      fxTint(p, [0, 0, 0, 0], 10);
      soundTry(p, ["warperPhase1", "messageReceive"], 0.8, 1);
      tauntSend(p, "everything's normal again. mostly.", ICONS.event);
    }
  }

  if (hallu.kind === "dive") {
    var del = t - hallu.diveT;
    if (!hallu.lastTrip || t - hallu.lastTrip > 90) {
      hallu.lastTrip = t;
      var hR = (hallu.tripHue + ((t - hallu.diveT) / 1000) * 46) % 360;  // continuous river
      var toHex = function (hh, ss, ll) {
        var c2x = (1 - Math.abs(2 * ll - 1)) * ss, hx = hh / 60;
        var xx2 = c2x * (1 - Math.abs(hx % 2 - 1)), rr = 0, gg = 0, bb = 0;
        if (hx < 1) { rr = c2x; gg = xx2; } else if (hx < 2) { rr = xx2; gg = c2x; }
        else if (hx < 3) { gg = c2x; bb = xx2; } else if (hx < 4) { gg = xx2; bb = c2x; }
        else if (hx < 5) { rr = xx2; bb = c2x; } else { rr = c2x; bb = xx2; }
        var mm2 = ll - c2x / 2;
        var h2x = function (v2) {
          var h3 = Math.round(Math.max(0, Math.min(1, v2 + mm2)) * 255).toString(16);
          return h3.length < 2 ? "0" + h3 : h3;
        };
        return "#" + h2x(rr) + h2x(gg) + h2x(bb);
      };
      safe(function () { api.setClientOption(p, "skyLightColourOverride", toHex(hR, 0.75, 0.34)); });
      safe(function () { api.setClientOption(p, "ambientLightColourOverride", toHex(hR, 0.8, 0.16)); });
      safe(function () { api.setClientOption(p, "fogColourOverride", toHex(hR, 0.7, 0.28)); });
      var tintA = 0.15 + 0.06 * Math.sin(del / 900);   // slow wash, no flicker
      safe(function () { api.setClientOption(p, "cameraTint",
        [0.5 + 0.5 * Math.sin(hR * Math.PI / 180),
         0.5 + 0.5 * Math.sin((hR + 120) * Math.PI / 180),
         0.5 + 0.5 * Math.sin((hR + 240) * Math.PI / 180), tintA]); });
    }
    if (!hallu.lastRoll || t - hallu.lastRoll > 500) {
      hallu.lastRoll = t;
      safe(function () { api.setClientOption(p, "cameraRollTransitionMs", 900); });
      safe(function () { api.setClientOption(p, "cameraRoll",
        Math.sin((del / 6500) * Math.PI * 2) * 0.19); });   // silk sine, wider
    }
    if (!hallu.lastSpeed || t - hallu.lastSpeed > 700) {
      hallu.lastSpeed = t;
      var spd = 1.0 + 0.3 * Math.sin(del / 1600);   // deeper breathing slow-mo
      safe(function () { api.setClientOption(p, "speedMultiplier", spd); });
    }
    /* colour orbs orbit you — the trip has OBJECTS now (user: more stuff) */
    if (hallu.tripOrbs && hallu.tripOrbs.length) {
      var ppT = playerPos(p);
      var ocxT = ppT ? ppT[0] : 0, oczT = ppT ? ppT[2] : 0, ocyT = ppT ? ppT[1] : 0;
      for (var oiT2 = 0; oiT2 < hallu.tripOrbs.length; oiT2++) {
        (function (om2, k2) {
          var aT = (del / 2600) + k2 * 2.094;
          var rT = 2.6 + k2 * 0.5;
          safe(function () { api.setPosition(om2,
            ocxT + Math.cos(aT) * rT,
            ocyT + 1.3 + k2 * 0.55 + Math.sin(del / 900 + k2) * 0.4,
            oczT + Math.sin(aT) * rT); });
          safe(function () { api.setEntityHeading(om2, aT + 1.5707); });
        })(hallu.tripOrbs[oiT2], oiT2);
      }
    }
    /* slow cinematic sway — the camera DRIFTS (user: more cam movement) */
    if (!hallu.lastSway || t - hallu.lastSway > 1500) {
      hallu.lastSway = t;
      safe(function () { api.setClientOption(p, "forcedCameraDirectionTransitionMs", 1500); });
      safe(function () { api.setClientOption(p, "forcedCameraDirection",
        [Math.sin(del / 2400) * 0.22, -0.04, Math.cos(del / 2400) * 0.22]); });
    }
    if (del > 7000 && !hallu.tripFlash) {
      hallu.tripFlash = 1;
      fxTint(p, [1, 0.4, 0.9, 0.5], 500);
      soundTry(p, ["laugh1", "warperPhase2"], 0.8, 0.9);
      tauntSend(p, "blink.", ICONS.idle);
    }
    if (del > 8600 && !hallu.tripDone) {
      hallu.tripDone = 1;
      safe(function () { api.setClientOption(p, "cameraRollTransitionMs", 400); });
      safe(function () { api.setClientOption(p, "cameraRoll", 0); });
      safe(function () { api.setClientOptionToDefault(p, "speedMultiplier"); });
      safe(function () { api.setClientOption(p, "cameraTint", null); });
      safe(function () { api.setClientOption(p, "forcedCameraDirection", null); });
      if (hallu.tripOrbs) for (var oD = 0; oD < hallu.tripOrbs.length; oD++)
        (function (omD) { safe(function () { api.deleteMeshEntity(omD); }); })(hallu.tripOrbs[oD]);
      hallu.tripOrbs = [];
      lightApply(p);
      tauntSend(p, "that wasn't sleep.", ICONS.los);
    }
    if (del > 9200) { halluEnd(); return; }
  }

  if (hallu.kind === "rotate") {
    var rel = t - hallu.rotStart;
    if (rel < 7000) {
      if (!hallu.lastRot || t - hallu.lastRot > 130) {
        hallu.lastRot = t;
        var roll2 = ((rel / 7000) * Math.PI * 4) % (Math.PI * 2);
        safe(function () { api.setClientOption(p, "cameraRollTransitionMs", 150); });
        safe(function () { api.setClientOption(p, "cameraRoll", roll2); });
        if (!hallu.lastFogP || t - hallu.lastFogP > 450) {
          hallu.lastFogP = t;
          /* breathing fog via COLOUR — never a distance (loading). */
          var br2 = 0.5 + 0.5 * Math.sin(rel / 420);
          var gh2 = Math.round(26 + br2 * 22).toString(16);
          var bh2 = Math.round(34 + br2 * 30).toString(16);
          if (gh2.length < 2) gh2 = "0" + gh2;
          if (bh2.length < 2) bh2 = "0" + bh2;
          safe(function () { api.setClientOption(p, "fogColourOverride", "#14" + gh2 + bh2); });
        }
        /* reality slides: micro-warps + shake */
        if (!hallu.lastWarp || t - hallu.lastWarp > 700) {
          hallu.lastWarp = t;
          var rp2 = playerPos(p);
          if (rp2) safe(function () { api.setPosition(p,
            rp2[0] + (Math.random() - 0.5) * 0.8, rp2[1], rp2[2] + (Math.random() - 0.5) * 0.8); });
          safe(function () { api.shakePlayerCamera(p, 0.1, 300); });
        }
        /* sickly hue drift across sky + fog */
        if (!hallu.lastHue || t - hallu.lastHue > 900) {
          hallu.lastHue = t;
          var sick = ["#2f3d2b", "#3d2b3f", "#3f3626", "#26393f", "#3f2b31"];
          var sickF = ["#39463a", "#47394a", "#4a4236", "#36454a", "#4a3941"];
          var hi2 = ((rel / 900) | 0) % sick.length;
          safe(function () { api.setClientOption(p, "skyLightColourOverride", sick[hi2]); });
          safe(function () { api.setClientOption(p, "fogColourOverride", sickF[hi2]); });
        }
        /* speed pulses */
        if (!hallu.lastSpd || t - hallu.lastSpd > 1400) {
          hallu.lastSpd = t;
          safe(function () { api.setClientOption(p, "speedMultiplier",
            Math.sin(rel / 700) > 0 ? 1.3 : 0.7); });
          soundTry(p, ["warperPhase2"], 0.4, 1 + Math.random() * 0.4);
        }
      }
    } else if (!hallu.rolled) {
      hallu.rolled = 1;
      safe(function () { api.setClientOption(p, "cameraRollTransitionMs", 500); });
      safe(function () { api.setClientOption(p, "cameraRoll", 0); });
      safe(function () { api.setClientOptionToDefault(p, "speedMultiplier"); });
      lightApply(p);
      tauntSend(p, "still dizzy?", ICONS.idle);
    } else if (rel > 7900) {
      halluEnd();
      return;
    }
  }

  if (hallu.kind === "mirror" && hallu.mesh) {
    var ppM = playerPos(p);
    if (!ppM) { halluEnd(); return; }
    var fM = safe(function () { return api.getPlayerFacingInfo(p); });
    var mdx = fM && fM.dir ? fM.dir[0] : 0, mdz = fM && fM.dir ? fM.dir[2] : 1;
    var mdl = Math.sqrt(mdx * mdx + mdz * mdz) || 1; mdx /= mdl; mdz /= mdl;
    /* ALWAYS ~3.5 blocks in FRONT of you, facing YOU, puppeting
     * your moves — no side-stand, no creeping onto you (user fix). */
    var txM = ppM[0] + mdx * 3.5;
    var tzM = ppM[2] + mdz * 3.5;
    var mPos = safe(function () { return api.getPosition(hallu.mesh); });
    if (mPos) {
      var gyM = groundYAny(Math.floor(txM), Math.floor(tzM), ppM[1]);
      var yM = gyM != null ? gyM : ppM[1];
      safe(function () { api.setPosition(hallu.mesh, txM, yM, tzM); });
      safe(function () { api.setEntityHeading(hallu.mesh,
        Math.atan2(ppM[0] - txM, ppM[2] - tzM)); });
      /* it jumps when you jump */
      var dyM = ppM[1] - (hallu.lastppy == null ? ppM[1] : hallu.lastppy);
      hallu.lastppy = ppM[1];
      if (dyM > 0.08 && t >= (hallu.mJumpAt || 0)) {
        hallu.mJumpAt = t + 750;
        safe(function () { api.setPosition(hallu.mesh, txM, ppM[1] + 0.5, tzM); });
      }
    }
    /* same held item in its hand (best-effort visual) */
    if (!hallu.lastItemT || t - hallu.lastItemT > 250) {
      hallu.lastItemT = t;
      var selM = safe(function () { return api.getSelectedInventorySlotI(p); });
      var itM = (selM != null && selM >= 0) ? safe(function () { return api.getItemSlot(p, selM); }) : null;
      var nmM = itM && itM.name ? itM.name : null;
      if (nmM !== hallu.mimicItem) {
        hallu.mimicItem = nmM;
        try {
          var isBlk = false;
          if (nmM && api.blockNameToBlockId) {
            try { isBlk = api.blockNameToBlockId(nmM) != null; } catch (eB1) {
              try { isBlk = api.blockNameToBlockId(nmM, false) != null; } catch (eB2) { isBlk = false; }
            }
          }
          if (isBlk)
            api.updateEntityNodeMeshAttachment(hallu.mesh, "ArmRightMesh",
              "BloxdBlock", { blockName: nmM, size: 0.4 }, [0, -0.5, 0], [0, 0, 0]);
          else if (nmM)
            api.updateEntityNodeMeshAttachment(hallu.mesh, "ArmRightMesh",
              "Box", { width: 0.12, height: 0.5, depth: 0.12,
                diffuseColor: [90, 90, 96] }, [0, -0.35, 0.1], [0.5, 0, 0]);
          else api.updateEntityNodeMeshAttachment(hallu.mesh, "ArmRightMesh", null);
        } catch (e) {}
      }
    }
    if (hallu.w1 && t >= hallu.w1) {
      hallu.w1 = 0;
      tauntSend(p, "you jumped. it jumped.", ICONS.event);
    }
  }

  if (hallu.kind === "watchers" && hallu.watch) {
    var ppW = playerPos(p);
    if (ppW) {
      var scattered = false;
      for (var wi2 = 0; wi2 < hallu.watch.length; wi2++)
        (function (w) {
          for (var wi4 = 0; wi4 < w.ids.length; wi4++)
            (function (mw) {
              var mpW = safe(function () { return api.getPosition(mw); });
              if (!mpW) return;
              var wHead = Math.atan2(ppW[0] - mpW[0], ppW[2] - mpW[2]);
              safe(function () { api.setEntityHeading(mw, wHead); });
              var pdx = mpW[0] - ppW[0], pdz = mpW[2] - ppW[2];
              if (Math.sqrt(pdx * pdx + pdz * pdz) < 4.5) scattered = true;
            })(w.ids[wi4]);
        })(hallu.watch[wi2]);
      if (scattered && (!hallu.wardAt || t - hallu.wardAt > 2400)) {
        /* THE WARD (user: ritual — you do NOT walk up to watchers) */
        hallu.wardAt = t;
        var wdX = 0, wdZ = 0, wdN = 0;
        for (var wi6 = 0; wi6 < hallu.watch.length; wi6++) {
          var sl6 = hallu.watch[wi6].slot;
          var dx6 = ppW[0] - sl6[0], dz6 = ppW[2] - sl6[2];
          if (Math.sqrt(dx6 * dx6 + dz6 * dz6) < 4.5) { wdX += dx6; wdZ += dz6; wdN++; }
        }
        if (wdN) {
          var wl6 = Math.sqrt(wdX * wdX + wdZ * wdZ) || 1;
          safe(function () { api.setVelocity(p, (wdX / wl6) * 7.5, 3.4, (wdZ / wl6) * 7.5); });
          safe(function () { api.shakePlayerCamera(p, 0.35, 450); });
          flickerNear(ppW, 12);
          soundTry(p, ["warperPhase1", "wraithGrunt1"], 0.85, 1.05);
          tauntSend(p, "the circle is not for you.", ICONS.kill);
          dlg(p, "stay inside the ring.", 4000, "dark");
        }
      }
    }
    if (hallu.w1 && t >= hallu.w1) { hallu.w1 = 0; tauntSend(p, "not one of them blinked.", ICONS.idle); }
    if (hallu.w2 && t >= hallu.w2) {
      hallu.w2 = 0;
      tauntSend(p, "don't leave the circle.", ICONS.kill);
      dlg(p, "i'm counting. don't leave.", 5000, "dark");
    }
    /* LEAVING THE CIRCLE (user #4): red jumpscare, then you die */
    if (hallu.wC && ppW && !hallu.wKilled) {
      var dW2 = Math.sqrt((ppW[0] - hallu.wC[0]) * (ppW[0] - hallu.wC[0]) +
        (ppW[2] - hallu.wC[1]) * (ppW[2] - hallu.wC[1]));
      if (dW2 > 7.5 && !hallu.wWarn) {
        hallu.wWarn = 1;
        tauntSend(p, "don't leave the circle.", ICONS.kill);
        dlg(p, "get back inside. now.", 4000, "dark");
      }
      if (dW2 > 9.5) {
        hallu.wKilled = 1;
        fxTint(p, [0.7, 0.03, 0.03, 0.6], 900);
        safe(function () { api.shakePlayerCamera(p, 0.8, 700); });
        soundTry(p, ["hauntedHorrorImpact", "stalkerAttack1"], 1.0, 0.9);
        safe(function () { api.setClientOption(p, "middleTextUpper", "DON'T LEAVE"); });
        dlg(p, "i said don't leave.", 4500, "dark");
        fxTestAt(650, function () {
          safe(function () { api.setClientOptionToDefault(p, "middleTextUpper"); });
          safe(function () { api.applyHealthChange(p, -99999, undefined, true); });
        });
      }
    }
  }

  if (hallu.kind === "doppel" && hallu.dop && hallu.mesh) {
    var dO = hallu.dop;
    if (hallu.phase === "run") {
      var stepD = 0.55;   // sprint (user #6)
      dO.x += dO.dx * stepD; dO.z += dO.dz * stepD; dO.trav += stepD;
      var dY2 = groundYAny(Math.floor(dO.x), Math.floor(dO.z), dO.y);
      if (dY2 == null) dY2 = dO.y;
      dY2 = ensureClearY(dO.x, dY2, dO.z);
      safe(function () { api.setPosition(hallu.mesh, dO.x, dY2, dO.z); });
      safe(function () { api.setEntityHeading(hallu.mesh, Math.atan2(dO.dx, dO.dz)); });
      if (!dO.said && dO.trav > 12) {
        dO.said = 1;
        /* YOUR voice in chat — attributed to YOU */
        var nmD = safe(function () { return api.getEntityName(p); }) || "you";
        var linesD = ["im going to check something.",
                      "dont wait for me.",
                      "something is wrong with my screen.",
                      "i can see myself from here.",
                      "close the door behind me."];
        safe(function () { api.broadcastMessage(nmD + ": " +
          linesD[(Math.random() * linesD.length) | 0]); });
        soundTry(p, ["cryptWhoosh"], 0.8, 0.9);
        dlg(p, "that was you. that wasn't you.", 4500, "dark");
        tauntSend(p, "your voice sounds wrong.", ICONS.event);
      }
      var ppRun = playerPos(p);
      var stopNow = dO.trav > 24;
      if (ppRun) {
        var drXQ = dO.x - ppRun[0], drZQ = dO.z - ppRun[2];
        if (drXQ * drXQ + drZQ * drZQ < 4.6) stopNow = true;   // stops in your face
      }
      if (stopNow) { hallu.phase = "stop"; dO.stopAt = t; }
    } else if (hallu.phase === "stop") {
      if (!dO.stopped) {
        dO.stopped = 1;
        safe(function () { api.animateEntity(hallu.mesh, null); });  // freeze mid-stride
      }
      var ppD = playerPos(p);
      if (ppD) safe(function () { api.setEntityHeading(hallu.mesh,
        Math.atan2(ppD[0] - dO.x, ppD[2] - dO.z)); });
      if (t - dO.stopAt > 350 && !dO.scared) {
        /* JUMPSCARE on coming close (user #1) — it SLAMS your face */
        dO.scared = 1;
        var ppJ = playerPos(p);
        if (ppJ) {
          var fJ = safe(function () { return api.getPlayerFacingInfo(p); });
          var jx2 = fJ && fJ.dir ? fJ.dir[0] : 1, jz2 = fJ && fJ.dir ? fJ.dir[2] : 0;
          var jl2 = Math.sqrt(jx2 * jx2 + jz2 * jz2) || 1; jx2 /= jl2; jz2 /= jl2;
          safe(function () { api.setPosition(hallu.mesh,
            ppJ[0] + jx2 * 1.05, ppJ[1] + 0.1, ppJ[2] + jz2 * 1.05); });
          safe(function () { api.setEntityHeading(hallu.mesh, Math.atan2(-jx2, -jz2)); });
          safe(function () { api.setLifeformScale(hallu.mesh, 1.35); });
        }
        fxTint(p, [0.75, 0.03, 0.03, 0.55], 450);
        safe(function () { api.shakePlayerCamera(p, 0.6, 450); });
        soundTry(p, ["hauntedHorrorImpact", "stalkerAttack1"], 1.0, 0.9);
        jumpHit(p, 1.0);
        tauntSend(p, "you look like me.", ICONS.kill);
      }
      if (t - dO.stopAt > 1100) {
        fxTestAt(0, function () { if (hallu && hallu.mesh) safe(function () { api.setLifeformScale(hallu.mesh, 1.0); }); });
        fxTestAt(160, function () { if (hallu && hallu.mesh) safe(function () { api.setLifeformScale(hallu.mesh, 0.6); }); });
        fxTestAt(320, function () { if (hallu && hallu.mesh) safe(function () { api.setLifeformScale(hallu.mesh, 0.25); }); });
        fxTestAt(480, function () { if (hallu && hallu.mesh) safe(function () { api.setLifeformScale(hallu.mesh, 0.04); }); });
        soundTry(p, ["warperPhase1"], 0.7, 1.1);
        halluEnd();
        return;
      }
    }
    return;
  }

  if (hallu.kind === "blink" && hallu.blink && hallu.mesh) {
    var bO = hallu.blink;
    if (hallu.phase === "blinks") {
      if (!bO.flash && t >= bO.next) {
        /* CUT — black frame, tiny roll glitch, thud */
        bO.flash = 1; bO.flashAt = t;
        fxTint(p, [0, 0, 0, 0.97], 160);
        safe(function () { api.setClientOption(p, "cameraRollTransitionMs", 60); });
        safe(function () { api.setClientOption(p, "cameraRoll",
          (Math.random() - 0.5) * 0.16); });
        soundTry(p, ["doorKnock", "metalDoorKnock"], 0.55, 1.1);
        soundTry(p, ["suspenseRiser"], 0.5, 1.2);   // menace (user #9)
        safe(function () { api.shakePlayerCamera(p, 0.1, 180); });
      } else if (bO.flash && t - bO.flashAt >= 150) {
        /* RE-OPEN — it jumped closer along the same bearing */
        bO.flash = 0; bO.n++;
        var ppB = playerPos(p);
        if (ppB) {
          var want = Math.max(1.8, 16 - bO.n * 4.9);
          var ex0 = hallu.blinkEx, ez0 = hallu.blinkEz;
          if (ex0 == null) { ex0 = ppB[0] + hallu.fx * 16; ez0 = ppB[2] + hallu.fz * 16;
            hallu.blinkEx = ex0; hallu.blinkEz = ez0; }
          var angB = Math.atan2(ex0 - ppB[0], ez0 - ppB[2]);
          var nx2 = ppB[0] + Math.sin(angB) * want;
          var nz2 = ppB[2] + Math.cos(angB) * want;
          var ny2 = groundYAny(Math.floor(nx2), Math.floor(nz2), ppB[1]);
          if (ny2 == null) ny2 = ppB[1];
          ny2 = ensureClearY(nx2, ny2, nz2);
          safe(function () { api.setPosition(hallu.mesh, nx2, ny2, nz2); });
          safe(function () { api.setEntityHeading(hallu.mesh,
            Math.atan2(ppB[0] - nx2, ppB[2] - nz2)); });
          hallu.blinkEx = nx2; hallu.blinkEz = nz2;
        }
        if (bO.n >= bO.total) {
          hallu.phase = "lunge"; hallu.lungeAt = t;
          dlg(p, "it counted every one.", 4500, "dark");
          safe(function () { api.animateEntity(hallu.mesh, {
            animationDurationMs: 340, loop: false,
            nodeAnimations: {
              ArmLeftMesh: { timeline: [
                { timeFraction: 0, rotation: [0, 0, 0] },
                { timeFraction: 0.5, rotation: [-1.7, 0, 0.5] },
                { timeFraction: 1, rotation: [-2.1, 0, 0.6] } ] },
              ArmRightMesh: { timeline: [
                { timeFraction: 0, rotation: [0, 0, 0] },
                { timeFraction: 0.5, rotation: [-1.7, 0, -0.5] },
                { timeFraction: 1, rotation: [-2.1, 0, -0.6] } ] },
              TorsoNode: { timeline: [
                { timeFraction: 0, rotation: [0, 0, 0] },
                { timeFraction: 1, rotation: [0.5, 0, 0] } ] } }
          }, 0, 1.5); });
        } else {
          bO.next = t + Math.max(540, 950 - bO.n * 55);  // speeding up
        }
      }
      return;
    }
    if (hallu.phase === "lunge") {
      var ppLb = playerPos(p);
      if (!ppLb) { halluEnd(); return; }
      var eLb = Math.min(1, (t - hallu.lungeAt) / 320);
      var mB = safe(function () { return api.getPosition(hallu.mesh); });
      if (mB) {
        var txB = ppLb[0] + hallu.fx * 1.1, tzB = ppLb[2] + hallu.fz * 1.1;
        safe(function () { api.setPosition(hallu.mesh,
          mB[0] + (txB - mB[0]) * (eLb * 0.5 + 0.1),
          mB[1],
          mB[2] + (tzB - mB[2]) * (eLb * 0.5 + 0.1)); });
        safe(function () { api.setLifeformScale(hallu.mesh, 1.0 + eLb * 1.1); });
        safe(function () { api.setEntityHeading(hallu.mesh,
          Math.atan2(ppLb[0] - mB[0], ppLb[2] - mB[2])); });
      }
      if (eLb >= 1 && !hallu.hit) {
        hallu.hit = true;
        jumpHit(p, 1.2);
        safe(function () { api.shakePlayerCamera(p, 0.3, 420); });
        fxTint(p, [0.7, 0.02, 0.02, 0.55], 450);
        soundTry(p, ["hauntedHorrorImpact", "stalkerAttack1"], 1.0, 0.9);
        fxTestAt(140, function () { if (hallu && hallu.mesh) safe(function () { api.setLifeformScale(hallu.mesh, 0.6); }); });
        fxTestAt(300, function () { if (hallu && hallu.mesh) safe(function () { api.setLifeformScale(hallu.mesh, 0.22); }); });
        fxTestAt(460, function () { if (hallu && hallu.mesh) safe(function () { api.setLifeformScale(hallu.mesh, 0.03); }); });
        tauntSend(p, "three blinks. it needed three.", ICONS.kill);
        halluEnd();
        return;
      }
      return;
    }
    return;
  }

  if (hallu.kind === "lsd") {
    var lel = t - hallu.t0;
    if (t >= (hallu.morphAt || 0) && hallu.meshes && hallu.morphSpot) {
      hallu.morphAt = t + 276;                 /* 20% slower (user) */
      hallu.prevIdx = hallu.morphIdx;
      hallu.morphIdx = (hallu.morphIdx + 1) % hallu.meshes.length;
      hallu.morphT = t;
      var ppL = playerPos(p);
      for (var mi = 0; mi < hallu.meshes.length; mi++) {
        (function (mm, idx) {
          var show = idx === hallu.morphIdx;
          var wasPrev = idx === hallu.prevIdx &&
            (t - (hallu.morphT || 0)) < 200;
          var yv = (show || wasPrev) ? hallu.morphSpot[1] : hallu.morphSpot[1] - 80;
          safe(function () { api.setPosition(mm, hallu.morphSpot[0], yv, hallu.morphSpot[2]); });
          var scF = [1.0, 1.14, 0.9, 1.24][idx % 4];
          if (show) {
            if (ppL) safe(function () { api.setEntityHeading(mm,
              Math.atan2(ppL[0] - hallu.morphSpot[0], ppL[2] - hallu.morphSpot[2])); });
            var mIn = Math.min(1, (t - (hallu.morphT || t)) / 180);
            safe(function () { api.setLifeformScale(mm,
              scF * Math.max(0.02, mIn) * (1 + 0.07 * Math.sin(t / 240))); });
          } else if (wasPrev) {
            var mOut = 1 - Math.min(1, (t - (hallu.morphT || 0)) / 180);
            safe(function () { api.setLifeformScale(mm, scF * Math.max(0.02, mOut)); });
          }
        })(hallu.meshes[mi], mi);
      }
      /* three copies of the SAME active form circling the player */
      if (hallu.orb) {
        var ppO = playerPos(p);
        var ocx = ppO ? ppO[0] : hallu.morphSpot[0];
        var ocz = ppO ? ppO[2] : hallu.morphSpot[2];
        var ocy = hallu.morphSpot[1];
        for (var bX = 0; bX < hallu.orb.length; bX++) {
          var batchO = hallu.orb[bX];
          for (var bY = 0; bY < batchO.length; bY++) {
            (function (mmO, fi, xi) {
              var showO = fi === hallu.morphIdx;
              var angO = (xi / 3) * Math.PI * 2 + (t / 1000) * 0.7;
              var ox2 = ocx + Math.cos(angO) * 4.6;
              var oz2 = ocz + Math.sin(angO) * 4.6;
              var yvO = showO ? ocy : ocy - 80;
              safe(function () { api.setPosition(mmO, ox2, yvO, oz2); });
              if (showO) {
                if (ppO) safe(function () { api.setEntityHeading(mmO,
                  Math.atan2(ppO[0] - ox2, ppO[2] - oz2)); });
                safe(function () { api.setLifeformScale(mmO,
                  [1.0, 1.14, 0.9, 1.24][fi % 4] *
                  Math.min(1, (t - (hallu.morphT || t)) / 180)); });
              }
            })(batchO[bY], bY, bX);
          }
        }
      }
      /* full-spectrum chaos: hue wheel + world recolour + roll flicker */
      hallu.lsdHue = ((hallu.lsdHue || 0) + 47) % 280;  /* skip red — that's the JUMPSCARE */
      var lh = 40 + hallu.lsdHue, lr = 0, lg = 0, lb = 0;
      var lhx = lh / 60, lx2 = 1 - Math.abs(lhx % 2 - 1);
      if (lhx < 1) { lr = 1; lg = lx2; } else if (lhx < 2) { lr = lx2; lg = 1; }
      else if (lhx < 3) { lg = 1; lb = lx2; } else if (lhx < 4) { lg = lx2; lb = 1; }
      else if (lhx < 5) { lr = lx2; lb = 1; } else { lr = 1; lb = lx2; }
      var invF = (lel % 2100) < 150;   /* negative-film flash — psychedelic, not scary */
      safe(function () { api.setClientOption(p, "cameraTint", invF ?
        [1 - lr, 1 - lg, 1 - lb, 0.55] : [lr, lg, lb, 0.27]); });
      var dim2 = function (v3) { var h3 = Math.round(v3 * 0.4 * 255).toString(16); return h3.length < 2 ? "0" + h3 : h3; };
      safe(function () { api.setClientOption(p, "skyLightColourOverride",
        "#" + dim2(lr) + dim2(lg) + dim2(lb)); });
      safe(function () { api.setClientOption(p, "cameraRollTransitionMs", 90); });
      safe(function () { api.setClientOption(p, "cameraRoll", Math.sin(t / 700) * 0.12); });
      /* slow SPIRAL gaze — jumpscare drags straight; LSD drifts in circles */
      if (!hallu.lastLsdCam || t - hallu.lastLsdCam > 1600) {
        hallu.lastLsdCam = t;
        safe(function () { api.setClientOption(p, "forcedCameraDirectionTransitionMs", 1600); });
        var spA = lel / 1500;
        safe(function () { api.setClientOption(p, "forcedCameraDirection",
          [Math.cos(spA) * 0.18, -0.03 + Math.sin(spA * 0.7) * 0.05, Math.sin(spA) * 0.18]); });
      }
      soundTry(p, ["zapAccent1", "magicAccent2"], 0.5, 0.9 + Math.random() * 0.9);
      if (Math.random() < 0.35) safe(function () { api.broadcastMessage(corruptLine(p)); });
    }
    if (lel > 7200 && !hallu.morphDone) {
      hallu.morphDone = 1;
      safe(function () { api.setClientOption(p, "cameraTint", null); });
      safe(function () { api.setClientOption(p, "cameraRoll", 0); });
      lightApply(p);
      tauntSend(p, "hold still.", ICONS.event);
    } else if (lel > 7900 && hallu.morphDone) {
      halluEnd();
      return;
    }
  }
}

/* ============================================================
 * MESH GALLERY — the user's pasted meshes, spawnable in-world.
 * Admin buttons: spawn each one6 blocks ahead, face the player,
 * hide tags. Anim buttons re-pose whatever is standing there.
 * ============================================================ */
var galleryMeshes = [];

function galleryClear() {
  for (var i = 0; i < galleryMeshes.length; i++) {
    (function (m) { safe(function () { api.deleteMeshEntity(m); }); })(galleryMeshes[i]);
  }
  galleryMeshes = [];
}

function gallerySpot(p) {
  var pos = playerPos(p);
  if (!pos) return null;
  var f = safe(function () { return api.getPlayerFacingInfo(p); });
  var fx = f && f.dir ? f.dir[0] : 0, fz = f && f.dir ? f.dir[2] : 1;
  var fl = Math.sqrt(fx * fx + fz * fz) || 1; fx /= fl; fz /= fl;
  var gx = Math.floor(pos[0] + fx * 6), gz = Math.floor(pos[2] + fz * 6);
  var gy = groundYAny(gx, gz, pos[1]);
  if (gy == null) { gx = Math.floor(pos[0]); gz = Math.floor(pos[2]); gy = groundY(gx, gz, pos[1]); }
  if (gy == null) gy = Math.floor(pos[1]);   // never fail: same plane as you
  return { at: [gx + 0.5, gy, gz + 0.5], face: Math.atan2(pos[0] - (gx + 0.5), pos[2] - (gz + 0.5)) };
}

function ensureClearY(x, y, z) {
  /* never spawn inside blocks (user #10): bump up until feet + head
   * sit in a clear column. returns the corrected feet-y. */
  var fx0 = Math.floor(x), fz0 = Math.floor(z), g = Math.floor(y);
  for (var cU = 0; cU < 16; cU++) {
    var okC = true;
    for (var cB = 0; cB <= 2; cB++) {
      var bC = safe(function () { return api.getBlock(fx0, g + cB, fz0); });
      if (bC && bC !== "Air" && bC !== "Unloaded") { okC = false; break; }
    }
    if (okC) break;
    g++;
  }
  return g;
}
function galleryPlace(m, spot) {
  if (!m) return;
  var yP = ensureClearY(spot.at[0], spot.at[1], spot.at[2]);
  safe(function () { api.setPosition(m, spot.at[0], yP, spot.at[2]); });
  safe(function () { api.setEntityHeading(m, spot.face); });
  safe(function () { api.setTargetedPlayerSettingForEveryone(m, "lockHeadToBody", true, true); });
  safe(function () { api.setTargetedPlayerSettingForEveryone(m, "nameTagInfo", {
    backgroundColor: "transparent", content: []
  }, true); });
  galleryMeshes.push(m);
}

function galleryIdle(m) {
  safe(function () { api.animateEntity(m, {
    animationDurationMs: 3000, loop: true,
    nodeAnimations: {
      HeadMesh: { timeline: [
        { timeFraction: 0, rotation: [0.3, 0, 0], position: [0, 0, 0] },
        { timeFraction: 0.5, rotation: [0.34, 0, 0], position: [0, 0, 0] },
        { timeFraction: 1, rotation: [0.3, 0, 0], position: [0, 0, 0] } ] },
      ArmLeftMesh: { timeline: [
        { timeFraction: 0, rotation: [-0.2, 0, 0.45], position: [0, 0, 0] },
        { timeFraction: 0.5, rotation: [-0.1, 0, 0.45], position: [0, 0, 0] },
        { timeFraction: 1, rotation: [-0.2, 0, 0.45], position: [0, 0, 0] } ] },
      ArmRightMesh: { timeline: [
        { timeFraction: 0, rotation: [-0.2, 0, -0.45], position: [0, 0, 0] },
        { timeFraction: 0.5, rotation: [-0.1, 0, -0.45], position: [0, 0, 0] },
        { timeFraction: 1, rotation: [-0.2, 0, -0.45], position: [0, 0, 0] } ] },
      TorsoNode: { timeline: [
        { timeFraction: 0, position: { point: [0, 0.1, 0] } },
        { timeFraction: 0.5, position: { point: [0, 0, 0] } },
        { timeFraction: 1, position: { point: [0, 0.1, 0] } } ] },
      LegLeftMesh: { timeline: [
        { timeFraction: 0, rotation: [0.2, 0, -0.05] },
        { timeFraction: 1, rotation: [0.2, 0, -0.05] } ] },
      LegRightMesh: { timeline: [
        { timeFraction: 0, rotation: [0.2, 0, 0.05] },
        { timeFraction: 1, rotation: [0.2, 0, 0.05] } ] }
    } }); });
}

/* STALK IDLE (user: "cool entity animations. more menacing") — slow
 * head pan, hunched lean, arms hanging ready. */
function galleryStalk(m) {
  safe(function () { api.animateEntity(m, {
    animationDurationMs: 3600, loop: true,
    nodeAnimations: {
      HeadMesh: { timeline: [
        { timeFraction: 0, rotation: [0.24, -0.4, 0.06] },
        { timeFraction: 0.35, rotation: [0.3, 0, 0] },
        { timeFraction: 0.65, rotation: [0.26, 0.4, -0.06] },
        { timeFraction: 1, rotation: [0.24, -0.4, 0.06] } ] },
      TorsoNode: { timeline: [
        { timeFraction: 0, rotation: [0.2, 0, 0], position: { point: [0, 0.05, 0] } },
        { timeFraction: 0.5, rotation: [0.27, 0, 0], position: { point: [0, 0, 0] } },
        { timeFraction: 1, rotation: [0.2, 0, 0], position: { point: [0, 0.05, 0] } } ] },
      ArmLeftMesh: { timeline: [
        { timeFraction: 0, rotation: [-0.55, 0, 0.35] },
        { timeFraction: 0.5, rotation: [-0.78, 0, 0.42] },
        { timeFraction: 1, rotation: [-0.55, 0, 0.35] } ] },
      ArmRightMesh: { timeline: [
        { timeFraction: 0, rotation: [-0.78, 0, -0.42] },
        { timeFraction: 0.5, rotation: [-0.55, 0, -0.35] },
        { timeFraction: 1, rotation: [-0.78, 0, -0.42] } ] } }
  }, 0, 1); });
}

/* ---- the five pasted meshes, adapted to spawn-at-coords ---- */

function buildDriftWraith(spot) {
  var v = safe(function () { return api.attemptCreateMeshEntity("Person", {
    textures: { back: "back_none", skin: "skin_6", legs: "legs_none", body: "body_none",
      head: "head_none", shoes: "shoes_none", hat: "hat_none", eyes: "eyes_13" }
  }, (spot && spot.name) || "", (spot && spot.physics) || undefined); });
  if (!v) return false;
  galleryPlace(v, spot);
  safe(function () { api.updateEntityNodeMeshAttachment(v, "TorsoNode", "ParticleEmitter", {
    texture: "drift", emitRate: 50, width: 0.8, height: 1.2, depth: 0.5,
    minLifeTime: 2, maxLifeTime: 2.5, minEmitPower: 0.3, maxEmitPower: 0.8,
    minSize: 0.1, maxSize: 0.25, gravity: [0, 0, 0],
    dir1: [-1, -1, -1], dir2: [1, 1, 1],
    colorGradients: [
      { color: [77, 173, 158] }, { color: [84, 42, 134] },
      { color: [24, 34, 46] }, { color: [10, 121, 79] } ],
    velocityGradients: [
      { timeFraction: 0, factor: 1, factor2: 1 },
      { timeFraction: 1, factor: 0.3, factor2: 0.3 } ],
    blendMode: 4
  }, [0, 0.3, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(v, "HeadMesh", "ParticleEmitter", {
    texture: "square_particle", emitRate: 50, width: 0.8, height: 0.8, depth: 0.8,
    minLifeTime: 2, maxLifeTime: 2.5, minEmitPower: 0.3, maxEmitPower: 0.8,
    minSize: 0.05, maxSize: 0.075, gravity: [0, 0, 0],
    dir1: [-0.25, -0.25, -0.25], dir2: [0.25, 0.25, 0.25],
    colorGradients: [
      { color: [255, 0, 0] }, { color: [220, 0, 0] },
      { color: [160, 0, 0] }, { color: [100, 0, 0] } ],
    velocityGradients: [
      { timeFraction: 0, factor: 1, factor2: 1 },
      { timeFraction: 1, factor: 0.3, factor2: 0.3 } ],
    blendMode: 1
  }, [0, 0.3, 0]); });
  galleryStalk(v);
  return true;
}

function buildSmokeStalker(spot) {
  var v = safe(function () { return api.attemptCreateMeshEntity("Person", {
    size: 1, pose: "standing",
    textures: { skin: "skin_12", hat: "hat_none", head: "head_none",
      eyebrows: "eyebrows_none", eyes: "eyes_14", back: "back_none",
      body: "body_none", legs: "legs_none", shoes: "shoes_none" }
  }, (spot && spot.name) || "", (spot && spot.physics) || undefined); });
  if (!v) return false;
  galleryPlace(v, spot);
  safe(function () { api.updateEntityNodeMeshAttachment(v, "TorsoNode", "ParticleEmitter", {
    texture: "square_particle", emitRate: 50, width: 0.8, height: 1.2, depth: 0.5,
    minLifeTime: 2, maxLifeTime: 2.5, minEmitPower: 0.3, maxEmitPower: 0.8,
    minSize: 0.1, maxSize: 0.25, gravity: [0, 0, 0],
    dir1: [-1, -1, -1], dir2: [1, 1, 1],
    colorGradients: [ { color: [0, 0, 0] }, { color: [25, 25, 25] } ],
    velocityGradients: [
      { timeFraction: 0, factor: 1, factor2: 1 },
      { timeFraction: 1, factor: 0.3, factor2: 0.3 } ],
    blendMode: 1
  }, [0, 0.3, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(v, "HeadMesh", "ParticleEmitter", {
    texture: "square_particle", emitRate: 25, width: 0.8, height: 0.8, depth: 0.8,
    minLifeTime: 2, maxLifeTime: 2.5, minEmitPower: 0.3, maxEmitPower: 0.8,
    minSize: 0.05, maxSize: 0.075, gravity: [0, 0, 0],
    dir1: [-0.25, -0.25, -0.25], dir2: [0.25, 0.25, 0.25],
    colorGradients: [
      { color: [255, 0, 0] }, { color: [220, 0, 0] },
      { color: [160, 0, 0] }, { color: [100, 0, 0] } ],
    velocityGradients: [
      { timeFraction: 0, factor: 1, factor2: 1 },
      { timeFraction: 1, factor: 0.3, factor2: 0.3 } ],
    blendMode: 1
  }, [0, 0.3, 0]); });
  galleryStalk(v);
  return true;
}

/* Red Specter: dual entity — his exact offsets/anim (the -25
 * trick hides the overlay body so only the glowing boxes + halo
 * read). Ported verbatim, only spawn coords changed. */
function buildRedSpecter(spot) {
  var SKIN = { skin: "skin_12", hat: "hat_39", head: "head_none",
    eyebrows: "eyebrows_none", eyes: "eyes_13", body: "body_51",
    back: "back_none", legs: "legs_35", shoes: "shoes_14" };
  var SKIN1 = { back: "back_15", skin: "skin_none", legs: "legs_none",
    body: "body_none", head: "head_27", shoes: "shoes_none",
    hat: "hat_39", eyes: "eyes_13", eyebrows: "eyebrows_none" };
  var v = safe(function () { return api.attemptCreateMeshEntity("Person", { size: 1, textures: SKIN }); });
  var o = safe(function () { return api.attemptCreateMeshEntity("Person", { size: 1, textures: SKIN1 }); });
  if (!v || !o) { if (v) safe(function () { api.deleteMeshEntity(v); }); return false; }
  galleryPlace(v, spot);
  galleryPlace(o, spot);
  var RED = [255, 0, 0];
  safe(function () { api.updateEntityNodeMeshAttachment(v, "TorsoNode", "Box", {
    width: -0.6, height: -0.6, depth: -0.6,
    diffuseColor: [0, 0, 0], emissiveColor: RED, backFaceCulling: true
  }, [0, 0.955, 0.08], [0.3, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(v, "HeadMesh", "ParticleEmitter", {
    emitRate: 2000, emitterShape: "ring", meshOffset: 0,
    width: 0.6, height: 0, depth: 0.6, texture: "square_particle",
    minLifeTime: 0.0125, maxLifeTime: 0.0125, minEmitPower: 0, maxEmitPower: 0,
    minSize: 0.04, maxSize: 0.06, manualEmitCount: 5000, gravity: [0, 0, 0],
    colorGradients: [
      { timeFraction: 0, minColor: [100, 0, 0, 1], maxColor: [255, 0, 0, 1] },
      { timeFraction: 1, minColor: [255, 0, 0, 1], maxColor: [100, 0, 0, 1] } ],
    velocityGradients: [ { timeFraction: 0, factor: 1, factor2: 1 } ],
    blendMode: 1
  }, [0, 0.85, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "TorsoNode", "ParticleEmitter", {
    emitterShape: "ring", texture: "square_particle", emitRate: 50,
    width: 0.2, height: 0, depth: 0.2, minLifeTime: 0.5, maxLifeTime: 0.75,
    minEmitPower: 10, maxEmitPower: -0.5, minSize: 0.015, maxSize: 0.025,
    gravity: [0, 0, 0], dir1: [-1, -1, -1], dir2: [1, 1, 1],
    colorGradients: [
      { timeFraction: 0, minColor: [98, 0, 0, 1], maxColor: [255, 0, 0, 1] },
      { timeFraction: 1, minColor: [65, 0, 0, 1], maxColor: [255, 0, 0, 1] } ],
    velocityGradients: [
      { timeFraction: 0, factor: 1, factor2: 1 },
      { timeFraction: 1, factor: 0.3, factor2: 0.3 } ],
    blendMode: 4
  }, [0.05, -0.8125, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "HeadMesh", "Box", {
    width: 0.125, height: 0.125, depth: 0.125,
    diffuseColor: [0, 0, 0], emissiveColor: RED, backFaceCulling: true
  }, [0, 24.75, 0.9], [0, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(v, "ArmLeftMesh", "ParticleEmitter", {
    texture: "square_particle", emitRate: 50, width: 0.1, height: 0.1, depth: 0.1,
    minLifeTime: 0.5, maxLifeTime: 0.75, minEmitPower: 4, maxEmitPower: 6,
    minSize: 0.015, maxSize: 0.025, gravity: [0, 0, 0],
    dir1: [-1, -1, -1], dir2: [1, 1, 1],
    colorGradients: [
      { timeFraction: 0, minColor: [98, 0, 0, 1], maxColor: [255, 0, 0, 1] },
      { timeFraction: 1, minColor: [65, 0, 0, 1], maxColor: [255, 0, 0, 1] } ],
    velocityGradients: [
      { timeFraction: 0, factor: 1, factor2: 1 },
      { timeFraction: 1, factor: 0.3, factor2: 0.3 } ],
    blendMode: 4
  }, [0.05, -0.975, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(v, "ArmRightMesh", "ParticleEmitter", {
    texture: "square_particle", emitRate: 50, width: 0.1, height: 0.1, depth: 0.1,
    minLifeTime: 0.5, maxLifeTime: 0.75, minEmitPower: 4, maxEmitPower: 6,
    minSize: 0.015, maxSize: 0.025, gravity: [0, 0, 0],
    dir1: [-1, -1, -1], dir2: [1, 1, 1],
    colorGradients: [
      { timeFraction: 0, minColor: [98, 0, 0, 1], maxColor: [255, 0, 0, 1] },
      { timeFraction: 1, minColor: [65, 0, 0, 1], maxColor: [255, 0, 0, 1] } ],
    velocityGradients: [
      { timeFraction: 0, factor: 1, factor2: 1 },
      { timeFraction: 1, factor: 0.3, factor2: 0.3 } ],
    blendMode: 4
  }, [-0.05, -0.975, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "ArmLeftMesh", "Box", {
    width: 0.375, height: 0.375, depth: 0.375,
    diffuseColor: [0, 0, 0], emissiveColor: RED, backFaceCulling: true
  }, [0, 48.325, 0], [0, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "ArmRightMesh", "Box", {
    width: 0.375, height: 0.375, depth: 0.375,
    diffuseColor: [0, 0, 0], emissiveColor: RED, backFaceCulling: true
  }, [0, 48.325, 0], [0, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "LegRightMesh", "Box", {
    width: 0.111, height: 0.155, depth: 0.105,
    diffuseColor: [0, 0, 0], emissiveColor: RED, backFaceCulling: true
  }, [-0.0325, 25.1915, 0.29], [0.3, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "LegLeftMesh", "Box", {
    width: 0.111, height: 0.155, depth: 0.105,
    diffuseColor: [0, 0, 0], emissiveColor: RED, backFaceCulling: true
  }, [0.0325, 25.1915, 0.29], [0.3, 0, 0]); });
  safe(function () { api.animateEntity(o, {
    animationDurationMs: 2750, loop: true,
    nodeAnimations: {
      HeadMesh: { timeline: [
        { timeFraction: 0, rotation: [0, 0, 0], position: [0, -25, 0.125] },
        { timeFraction: 0.5, rotation: [0, 2 * 1.5707, 0] },
        { timeFraction: 1, rotation: [0, 4 * 1.5707, 0], position: [0, -25, 0.125] } ] },
      ArmLeftMesh: { timeline: [
        { timeFraction: 0, rotation: [0, 0, 0], position: [0.475, -25, 0.125], scale: [0.5, 0.5, 0.5] },
        { timeFraction: 0.25, rotation: [0, -1.5707, 0] },
        { timeFraction: 0.5, rotation: [0, -1.5707 * 2, 0] },
        { timeFraction: 0.75, rotation: [0, -1.5707 * 3, 0] },
        { timeFraction: 1, rotation: [0, -1.5707 * 4, 0], position: [0.475, -25, 0.125], scale: [0.5, 0.5, 0.5] } ] },
      ArmRightMesh: { timeline: [
        { timeFraction: 0, rotation: [0, 0, 0], position: [-0.475, -25, 0.125], scale: [0.5, 0.5, 0.5] },
        { timeFraction: 0.25, rotation: [0, 1.5707, 0] },
        { timeFraction: 0.5, rotation: [0, 1.5707 * 2, 0] },
        { timeFraction: 0.75, rotation: [0, 1.5707 * 3, 0] },
        { timeFraction: 1, rotation: [0, 1.5707 * 4, 0], position: [-0.475, -25, 0.125], scale: [0.5, 0.5, 0.5] } ] },
      TorsoNode: { timeline: [
        { timeFraction: 0, position: { point: [0, 0.1, 0] } },
        { timeFraction: 0.5, position: { point: [0, 0, 0] } },
        { timeFraction: 1, position: { point: [0, 0.1, 0] } } ] },
      LegRightMesh: { timeline: [
        { timeFraction: 0, position: { point: [0, -25, 0] } },
        { timeFraction: 0.5, position: { point: [0, -25, 0] } },
        { timeFraction: 1, position: { point: [0, -25, 0] } } ] },
      LegLeftMesh: { timeline: [
        { timeFraction: 0, position: { point: [0, -25, 0] } },
        { timeFraction: 0.5, position: { point: [0, -25, 0] } },
        { timeFraction: 1, position: { point: [0, -25, 0] } } ] }
    } }); });
  galleryIdle(v);
  return true;
}

/* Ghoul Green: skin_1_3 + overlay glow + green everything. */
function buildGhoul(spot) {
  var v = safe(function () { return api.attemptCreateMeshEntity("Person", { size: 1, textures: {
    back: "back_none", skin: "skin_1_3", legs: "legs_none", body: "body_none",
    head: "head_none", shoes: "shoes_none", hat: "hat_none",
    eyes: "eyes_none", eyebrows: "eyebrows_none" } }); });
  var o = safe(function () { return api.attemptCreateMeshEntity("Person", { size: 1, textures: {
    back: "back_11", skin: "skin_none", legs: "legs_none", body: "body_none",
    head: "head_none", shoes: "shoes_none", hat: "hat_none",
    eyes: "eyes_none", eyebrows: "eyebrows_none" } }); });
  if (!v || !o) { if (v) safe(function () { api.deleteMeshEntity(v); }); return false; }
  galleryPlace(v, spot);
  galleryPlace(o, spot);
  safe(function () { api.setTargetedPlayerSettingForEveryone(o, "overlayColour", "#7cfc00", true); });
  var GRN = [173, 255, 47];
  safe(function () { api.updateEntityNodeMeshAttachment(v, "TorsoNode", "Box", {
    width: -0.6, height: -0.6, depth: -0.6,
    diffuseColor: [0, 0, 0], emissiveColor: GRN, backFaceCulling: true
  }, [0, 0.955, 0.08], [0.3, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(v, "HeadMesh", "ParticleEmitter", {
    emitRate: 2000, emitterShape: "ring", meshOffset: 0,
    width: 0.7, height: 0, depth: 0.7, texture: "square_particle",
    minLifeTime: 0.0125, maxLifeTime: 0.0125, minEmitPower: 0, maxEmitPower: 0,
    minSize: 0.04, maxSize: 0.06, manualEmitCount: 5000, gravity: [0, 0, 0],
    colorGradients: [
      { timeFraction: 0, minColor: [173, 255, 47, 1], maxColor: [120, 220, 20, 1] },
      { timeFraction: 1, minColor: [140, 255, 30, 1], maxColor: [80, 180, 0, 1] } ],
    velocityGradients: [ { timeFraction: 0, factor: 1, factor2: 1 } ],
    blendMode: 1
  }, [0, 0.75, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "TorsoNode", "ParticleEmitter", {
    emitterShape: "ring", texture: "square_particle", emitRate: 50,
    width: 0.2, height: 0, depth: 0.2, minLifeTime: 0.5, maxLifeTime: 0.75,
    minEmitPower: 10, maxEmitPower: -0.5, minSize: 0.015, maxSize: 0.025,
    gravity: [0, 0, 0], dir1: [-1, -1, -1], dir2: [1, 1, 1],
    colorGradients: [
      { timeFraction: 0, minColor: [98, 255, 47, 1], maxColor: [120, 220, 20, 1] },
      { timeFraction: 1, minColor: [65, 255, 30, 1], maxColor: [80, 180, 0, 1] } ],
    velocityGradients: [
      { timeFraction: 0, factor: 1, factor2: 1 },
      { timeFraction: 1, factor: 0.3, factor2: 0.3 } ],
    blendMode: 4
  }, [0.05, -0.8125, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "HeadMesh", "Box", {
    width: 0.125, height: 0.125, depth: 0.125,
    diffuseColor: [0, 0, 0], emissiveColor: GRN, backFaceCulling: true
  }, [0, 24.75, 0.9], [0, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "ArmLeftMesh", "Box", {
    width: 0.375, height: 0.375, depth: 0.375,
    diffuseColor: [0, 0, 0], emissiveColor: GRN, backFaceCulling: true
  }, [0, 48.325, 0], [0, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "ArmRightMesh", "Box", {
    width: 0.375, height: 0.375, depth: 0.375,
    diffuseColor: [0, 0, 0], emissiveColor: GRN, backFaceCulling: true
  }, [0, 48.325, 0], [0, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "LegRightMesh", "Box", {
    width: 0.185, height: 0.155, depth: 0.105,
    diffuseColor: [0, 0, 0], emissiveColor: GRN, backFaceCulling: true
  }, [-0.0325, 25.1915, 0.29], [0.3, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "LegLeftMesh", "Box", {
    width: 0.185, height: 0.155, depth: 0.105,
    diffuseColor: [0, 0, 0], emissiveColor: GRN, backFaceCulling: true
  }, [0.0325, 25.1915, 0.29], [0.3, 0, 0]); });
  safe(function () { api.animateEntity(o, {
    animationDurationMs: 2000, loop: true,
    nodeAnimations: {
      HeadMesh: { timeline: [
        { timeFraction: 0, rotation: [0, 0, 0], position: [0, -25, 0.125] },
        { timeFraction: 0.5, rotation: [0, 2 * 1.5707, 0] },
        { timeFraction: 1, rotation: [0, 4 * 1.5707, 0], position: [0, -25, 0.125] } ] },
      ArmLeftMesh: { timeline: [
        { timeFraction: 0, rotation: [0, 0, 0], position: [0.475, -25, 0.125], scale: [0.5, 0.5, 0.5] },
        { timeFraction: 0.5, rotation: [0, -1.5707 * 2, 0] },
        { timeFraction: 1, rotation: [0, -1.5707 * 4, 0], position: [0.475, -25, 0.125], scale: [0.5, 0.5, 0.5] } ] },
      ArmRightMesh: { timeline: [
        { timeFraction: 0, rotation: [0, 0, 0], position: [-0.475, -25, 0.125], scale: [0.5, 0.5, 0.5] },
        { timeFraction: 0.5, rotation: [0, 1.5707 * 2, 0] },
        { timeFraction: 1, rotation: [0, 1.5707 * 4, 0], position: [-0.475, -25, 0.125], scale: [0.5, 0.5, 0.5] } ] },
      TorsoNode: { timeline: [
        { timeFraction: 0, position: { point: [0, 0.1, 0] } },
        { timeFraction: 0.5, position: { point: [0, 0, 0] } },
        { timeFraction: 1, position: { point: [0, 0.1, 0] } } ] },
      LegRightMesh: { timeline: [
        { timeFraction: 0, position: { point: [0, -25, 0] } },
        { timeFraction: 0.5, position: { point: [0, -25, 0] } },
        { timeFraction: 1, position: { point: [0, -25, 0] } } ] },
      LegLeftMesh: { timeline: [
        { timeFraction: 0, position: { point: [0, -25, 0] } },
        { timeFraction: 0.5, position: { point: [0, -25, 0] } },
        { timeFraction: 1, position: { point: [0, -25, 0] } } ] }
    } }); });
  galleryIdle(v);
  return true;
}

/* White Wraith: ghost variant, white emissive + halo. */
function buildWhiteWraith(spot) {
  var SKIN = { back: "back_none", skin: "skin_0", legs: "legs_none",
    body: "body_none", head: "head_none", shoes: "shoes_none",
    hat: "hat_none", eyes: "eyes_6_2", eyebrows: "eyebrows_none" };
  var v = safe(function () { return api.attemptCreateMeshEntity("Person", { size: 1, textures: SKIN }); });
  var o = safe(function () { return api.attemptCreateMeshEntity("Person", { size: 1, textures: SKIN }); });
  if (!v || !o) { if (v) safe(function () { api.deleteMeshEntity(v); }); return false; }
  galleryPlace(v, spot);
  galleryPlace(o, spot);
  var WHT = [255, 255, 255];
  safe(function () { api.updateEntityNodeMeshAttachment(v, "TorsoNode", "Box", {
    width: -0.6, height: -0.6, depth: -0.6,
    diffuseColor: [0, 0, 0], emissiveColor: WHT, backFaceCulling: true
  }, [0, 0.955, 0.08], [0.3, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(v, "HeadMesh", "ParticleEmitter", {
    emitRate: 2000, emitterShape: "ring", meshOffset: 0,
    width: 0.7, height: 0, depth: 0.7, texture: "square_particle",
    minLifeTime: 0.0125, maxLifeTime: 0.0125, minEmitPower: 0, maxEmitPower: 0,
    minSize: 0.04, maxSize: 0.06, manualEmitCount: 5000, gravity: [0, 0, 0],
    colorGradients: [
      { timeFraction: 0, minColor: [255, 255, 255, 1], maxColor: [255, 255, 255, 1] },
      { timeFraction: 1, minColor: [255, 255, 255, 1], maxColor: [255, 255, 255, 1] } ],
    velocityGradients: [ { timeFraction: 0, factor: 1, factor2: 1 } ],
    blendMode: 0
  }, [0, 0.75, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "HeadMesh", "Box", {
    width: 0.125, height: 0.125, depth: 0.125,
    diffuseColor: [0, 0, 0], emissiveColor: WHT, backFaceCulling: true
  }, [0, 24.75, 0.9], [0, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "ArmLeftMesh", "Box", {
    width: 0.375, height: 0.375, depth: 0.375,
    diffuseColor: [0, 0, 0], emissiveColor: WHT, backFaceCulling: true
  }, [0, 48.325, 0], [0, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "ArmRightMesh", "Box", {
    width: 0.375, height: 0.375, depth: 0.375,
    diffuseColor: [0, 0, 0], emissiveColor: WHT, backFaceCulling: true
  }, [0, 48.325, 0], [0, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "LegRightMesh", "Box", {
    width: 0.185, height: 0.155, depth: 0.105,
    diffuseColor: [0, 0, 0], emissiveColor: WHT, backFaceCulling: true
  }, [-0.0325, 25.1915, 0.29], [0.3, 0, 0]); });
  safe(function () { api.updateEntityNodeMeshAttachment(o, "LegLeftMesh", "Box", {
    width: 0.185, height: 0.155, depth: 0.105,
    diffuseColor: [0, 0, 0], emissiveColor: WHT, backFaceCulling: true
  }, [0.0325, 25.1915, 0.29], [0.3, 0, 0]); });
  safe(function () { api.animateEntity(o, {
    animationDurationMs: 2000, loop: true,
    nodeAnimations: {
      HeadMesh: { timeline: [
        { timeFraction: 0, rotation: [0, 0, 0], position: [0, -25, 0.125] },
        { timeFraction: 0.5, rotation: [0, 2 * 1.5707, 0] },
        { timeFraction: 1, rotation: [0, 4 * 1.5707, 0], position: [0, -25, 0.125] } ] },
      ArmLeftMesh: { timeline: [
        { timeFraction: 0, rotation: [0, 0, 0], position: [0.475, -25, 0.125], scale: [0.5, 0.5, 0.5] },
        { timeFraction: 0.5, rotation: [0, -1.5707 * 2, 0] },
        { timeFraction: 1, rotation: [0, -1.5707 * 4, 0], position: [0.475, -25, 0.125], scale: [0.5, 0.5, 0.5] } ] },
      ArmRightMesh: { timeline: [
        { timeFraction: 0, rotation: [0, 0, 0], position: [-0.475, -25, 0.125], scale: [0.5, 0.5, 0.5] },
        { timeFraction: 0.5, rotation: [0, 1.5707 * 2, 0] },
        { timeFraction: 1, rotation: [0, 1.5707 * 4, 0], position: [-0.475, -25, 0.125], scale: [0.5, 0.5, 0.5] } ] },
      TorsoNode: { timeline: [
        { timeFraction: 0, position: { point: [0, 0.1, 0] } },
        { timeFraction: 0.5, position: { point: [0, 0, 0] } },
        { timeFraction: 1, position: { point: [0, 0.1, 0] } } ] },
      LegRightMesh: { timeline: [
        { timeFraction: 0, position: { point: [0, -25, 0] } },
        { timeFraction: 0.5, position: { point: [0, -25, 0] } },
        { timeFraction: 1, position: { point: [0, -25, 0] } } ] },
      LegLeftMesh: { timeline: [
        { timeFraction: 0, position: { point: [0, -25, 0] } },
        { timeFraction: 0.5, position: { point: [0, -25, 0] } },
        { timeFraction: 1, position: { point: [0, -25, 0] } } ] }
    } }); });
  galleryIdle(v);
  return true;
}

/* ---- animation test rig: re-pose whatever stands in the gallery ---- */
function galleryAnim(mode) {
  if (!galleryMeshes.length) return false;
  for (var i = 0; i < galleryMeshes.length; i++) {
    (function (m) {
      if (mode === "spin") {
        safe(function () { api.animateEntity(m, {
          animationDurationMs: 2750, loop: true,
          nodeAnimations: {
            HeadMesh: { timeline: [
              { timeFraction: 0, rotation: [0, 0, 0] },
              { timeFraction: 0.5, rotation: [0, 2 * 1.5707, 0] },
              { timeFraction: 1, rotation: [0, 4 * 1.5707, 0] } ] },
            ArmLeftMesh: { timeline: [
              { timeFraction: 0, rotation: [0, 0, 0.45] },
              { timeFraction: 0.25, rotation: [0, -1.5707, 0.45] },
              { timeFraction: 0.5, rotation: [0, -3.1414, 0.45] },
              { timeFraction: 0.75, rotation: [0, -4.7121, 0.45] },
              { timeFraction: 1, rotation: [0, -6.2828, 0.45] } ] },
            ArmRightMesh: { timeline: [
              { timeFraction: 0, rotation: [0, 0, -0.45] },
              { timeFraction: 0.25, rotation: [0, 1.5707, -0.45] },
              { timeFraction: 0.5, rotation: [0, 3.1414, -0.45] },
              { timeFraction: 0.75, rotation: [0, 4.7121, -0.45] },
              { timeFraction: 1, rotation: [0, 6.2828, -0.45] } ] }
          } }); });
      } else if (mode === "lunge") {
        safe(function () { api.animateEntity(m, {
          animationDurationMs: 1200, loop: true,
          nodeAnimations: {
            TorsoNode: { timeline: [
              { timeFraction: 0, position: { point: [0, 0, 0] }, rotation: [0, 0, 0] },
              { timeFraction: 0.4, position: { point: [0, 0, 0.3] }, rotation: [0.9, 0, 0] },
              { timeFraction: 1, position: { point: [0, 0, 0] }, rotation: [0, 0, 0] } ] },
            ArmLeftMesh: { timeline: [
              { timeFraction: 0, rotation: [0, 0, 0.1] },
              { timeFraction: 0.4, rotation: [-1.5, 0, 0.35] },
              { timeFraction: 1, rotation: [0, 0, 0.1] } ] },
            ArmRightMesh: { timeline: [
              { timeFraction: 0, rotation: [0, 0, -0.1] },
              { timeFraction: 0.4, rotation: [-1.5, 0, -0.35] },
              { timeFraction: 1, rotation: [0, 0, -0.1] } ] },
            HeadMesh: { timeline: [
              { timeFraction: 0, rotation: [0.3, 0, 0] },
              { timeFraction: 0.4, rotation: [0.7, 0, 0] },
              { timeFraction: 1, rotation: [0.3, 0, 0] } ] }
          } }); });
      } else if (mode === "idle") {
        galleryIdle(m);
      } else {
        safe(function () { api.animateEntity(m, {
          animationDurationMs: 1, loop: "hold-on-last-frame",
          nodeAnimations: {
            HeadMesh: { timeline: [{ timeFraction: 0, rotation: [0, 0, 0], position: [0, 0, 0] }] },
            ArmLeftMesh: { timeline: [{ timeFraction: 0, rotation: [0, 0, 0.05], position: [0, 0, 0] }] },
            ArmRightMesh: { timeline: [{ timeFraction: 0, rotation: [0, 0, -0.05], position: [0, 0, 0] }] },
            TorsoNode: { timeline: [{ timeFraction: 0, position: { point: [0, 0, 0] }, rotation: [0, 0, 0] }] },
            LegLeftMesh: { timeline: [{ timeFraction: 0, position: { point: [0, 0, 0] }, rotation: [0, 0, 0] }] },
            LegRightMesh: { timeline: [{ timeFraction: 0, position: { point: [0, 0, 0] }, rotation: [0, 0, 0] }] }
          } }); });
      }
    })(galleryMeshes[i]);
  }
  return true;
}

function gallerySpawn(kind, p) {
  var spot = gallerySpot(p);
  if (!spot) return false;
  galleryClear();
  var ok = false;
  if (kind === "drift") ok = buildDriftWraith(spot);
  else if (kind === "smoke") ok = buildSmokeStalker(spot);
  else if (kind === "red") ok = buildRedSpecter(spot);
  else if (kind === "ghoul") ok = buildGhoul(spot);
  else if (kind === "white") ok = buildWhiteWraith(spot);
  return ok;
}

/* ============================================================
 * ADMIN PANEL — shop-API test console (L0nera only)
 * ============================================================ */

var ADMINS = ["L0nera"];
var ADMIN_CAT = "peekaboo_admin";
var VENDOR_CAT = "peekaboo_vendor";
var KIT_CAT = "peekaboo_supplies";
var VENDOR_PRICES = { v_arrows: 15, v_ibow: 40, v_isword: 40,
  v_iarmor: 120, v_pspeed: 600, v_totem: 200, v_pregen: 1000,
  v_diamond: 800, v_nvsoup: 80, v_info: 0,
  v_m1911: 1600, v_adminpanel: 45000};
var kitCd = {};
function kitMMSS(ms) {
  var sK = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(sK / 60) + ":" + ("0" + (sK % 60)).slice(-2);
}
var kitCdNext = 0;
function kitCdTick() {
  var tK = now();
  if (tK < kitCdNext) return;
  kitCdNext = tK + 1000;
  for (var pk in kitCd) {
    var anyA = false;
    for (var ik in kitCd[pk]) {
      if (tK < kitCd[pk][ik]) anyA = true;
      else delete kitCd[pk][ik];
    }
    if (anyA) (function (qp) { safe(function () { kitRegister(qp); }); })(pk);
    else delete kitCd[pk];
  }
}

/* R54 (#7): regen nerfed50% — the inbuilt effect has no half strength,
 * so run it at half duty cycle:8s on,8s off, repeating. */
function halfRegenApply(p) {
  safe(function () {
    api.applyEffect(p, "Health Regen", 8000, { inbuiltLevel: 1,
      onEndCb: function () {
        fxTestAt(8000, function () { halfRegenApply(p); });
      } });
  });
}
function vendorRegister(p) {
  var heldNow = tokenCount(p);
  safe(function () { api.configureShopCategoryForPlayer(p, VENDOR_CAT, {
    customTitle: "Stall",
    description: "press B, or hold a coin and right-click. you earn them out there.",
    sortPriority: 99
  }); });
  /* HUMAN SHELF (user: "make the ui seem human... icons a bit weird")
   * — plain titles, real item icons, natural one-liners, no emoji. */
  var stock = [
    ["v_info", shopTile("Gold Coin", "your tokens: " + heldNow,
      "Counted fresh every time you open this.", 11,
      { canBuy: false, buyButtonText: "yours" })],
    ["v_arrows", shopTile("Arrow", "Arrow \u00d710",
      "15 tokens. Ten arrows.", 10, { buyButtonText: "take it" })],
    ["v_ibow", shopTile("Iron Bow", "Iron Bow",
      "40 tokens. For fighting from a distance.", 9, { buyButtonText: "take it" })],
    ["v_isword", shopTile("Iron Sword", "Iron Sword",
      "40 tokens. For fighting up close.", 8, { buyButtonText: "take it" })],
    ["v_iarmor", shopTile("Iron Chestplate", "Iron Set",
      "120 tokens. Helmet, chest, legs, boots and gauntlets.", 7, { buyButtonText: "take it" })],
    ["v_pspeed", shopTile("Speed Potion", "Permanent Speed I",
      "600 tokens. Stays on you, always.", 6, { buyButtonText: "take it" })],
    ["v_totem", shopTile("Choir Bell", "Totem",
      "200 tokens. Saves your life once, then it breaks.", 5, { buyButtonText: "take it" })],
    ["v_pregen", shopTile("Instant Healing Potion", "Permanent Regen I",
      "1000 tokens. You heal over time, without doing anything.", 4, { buyButtonText: "take it" })],
    ["v_diamond", shopTile("Diamond Sword", "Diamond Set",
      "800 tokens. Bow, sword and the full five-piece armor.", 3, { buyButtonText: "take it" })],
    ["v_nvsoup", shopTile("?", "Night Vision Soup",
      "80 tokens. See in the dark for a few minutes.", 2, { buyButtonText: "take it" })],
    ["v_m1911", shopTile("M1911", "M1911",
      "1600 tokens. Pistol with 25 rounds.", 1.5, { buyButtonText: "take it" })],
    ["v_adminpanel", shopTile("Diamond", "Admin Panel",
      "45000 tokens. The panel itself.", 1.4, { buyButtonText: "take it" })]
  ];
  for (var i = 0; i < stock.length; i++)
    (function (row) {
      safe(function () { api.createShopItemForPlayer(p, VENDOR_CAT, row[0], row[1]); });
    })(stock[i]);
}
function kitRegister(p) {
  /* SUPPLIES (user Q3: normal B shop wants titles) — a small,
   * plainly-titled shelf of the basics. free; the world hands the
   * real item over on purchase. */
  safe(function () { api.configureShopCategoryForPlayer(p, KIT_CAT, {
    customTitle: "Rations",
    description: "the basics. someone has to restock you.",
    sortPriority: 98
  }); });
  var kit = [
    ["k_torch", shopTile("Torch", "Torch",
      "it burns while you walk.", 10, { buyButtonText: "take" })],
    ["k_bread", shopTile("Bread", "Stale Bread",
      "eat. dont ask what's in it.", 9, { buyButtonText: "take" })],
    ["k_pick", shopTile("Wood Pickaxe", "Old Pickaxe",
      "digs. mostly.", 8, { buyButtonText: "take" })],
    ["k_bow", shopTile("Wood Bow", "Wood Bow",
      "keep your distance.", 7, { buyButtonText: "take" })],
    ["k_wool", shopTile("Maple Log", "Logs",
      "four logs. build something small.", 6, { buyButtonText: "take" })],
    ["k_spawn", shopTile("Bone", "Spawn Entity",
      "it comes. 15 minutes of quiet after.", 5, { buyButtonText: "release" })]
  ];
  for (var i = 0; i < kit.length; i++)
    (function (row) {
      var tileR = row[1];
      var cdAt = (kitCd[p] && kitCd[p][row[0]]) || 0;
      if (cdAt > now()) {
        tileR = shopTile(tileR.image, tileR.customTitle,
          "ready in " + kitMMSS(cdAt - now()), tileR.sortPriority,
          { canBuy: false, buyButtonText: "wait" });
      }
      safe(function () { api.createShopItemForPlayer(p, KIT_CAT, row[0], tileR); });
    })(kit[i]);
}
function vendorOpen(p) {
  vendorRegister(p);
  tauntSend(p, "the stall \u00b7 you have " + tokenCount(p) + " tokens", ICONS.event);
}

function vendorBought(p, itemKey) {
  if (itemKey === "v_info") {
    tauntSend(p, "you have " + tokenCount(p) + " scare tokens.", ICONS.event);
    return;
  }
  var price = VENDOR_PRICES[itemKey] || 0;
  var have = tokenCount(p);
  if (have < price) {
    tauntSend(p, "need " + price + " scare tokens (you have " + have + ")", ICONS.kill);
    return;
  }
  /* ROOM FIRST — never charge for gear that can't fit (armor never stacks) */
  if ((itemKey === "v_iarmor" && freeSlots(p) < 5) ||
      (itemKey === "v_diamond" && freeSlots(p) < 7) ||
      ((itemKey === "v_m1911" || itemKey === "v_adminpanel") && freeSlots(p) < 1)) {
    tauntSend(p, "not enough room in your bag.", ICONS.kill);
    return;
  }
  if (price > 0) takeTokens(p, price);
  var got = "";
  if (itemKey === "v_arrows") {
    if (!giveItemSafe(p, "Arrow", 10)) {
      scareTokens(p, price); tauntSend(p, "no room \u2014 coins returned.", ICONS.kill); return;
    } got = "10 Arrows";
  }
  else if (itemKey === "v_ibow") {
    if (!giveItemSafe(p, "Iron Bow", 1)) {
      scareTokens(p, price); tauntSend(p, "no room \u2014 coins returned.", ICONS.kill); return;
    } got = "Iron Bow";
  }
  else if (itemKey === "v_isword") {
    if (!giveItemSafe(p, "Iron Sword", 1)) {
      scareTokens(p, price); tauntSend(p, "no room \u2014 coins returned.", ICONS.kill); return;
    } got = "Iron Sword";
  }
  else if (itemKey === "v_iarmor") {
    giveItemSafe(p, "Iron Helmet", 1);
    giveItemSafe(p, "Iron Chestplate", 1);
    giveItemSafe(p, "Iron Leggings", 1);
    giveItemSafe(p, "Iron Boots", 1);
    giveItemSafe(p, "Iron Gauntlets", 1);   // 5-piece set (user #4)
    got = "Iron Set";
  }
  else if (itemKey === "v_pspeed") {
    safe(function () { api.applyEffect(p, "Speed", null, { inbuiltLevel: 1 }); });
    safe(function () { api.setPlayerDbValue(p, "permSpeed", 1); });
    got = "Permanent Speed I";
  }
  else if (itemKey === "v_totem") {
    if (giveItemSafe(p, "Choir Bell", 1,
      { customDisplayName: "Totem" })) got = "Totem";
    else { scareTokens(p, price); got = ""; tauntSend(p, "the totem is gone.", ICONS.kill); }
  }
  else if (itemKey === "v_pregen") {
    safe(function () { halfRegenApply(p); });
    safe(function () { api.setPlayerDbValue(p, "permRegen", 1); });
    got = "Permanent Regen I";
  }
  else if (itemKey === "v_diamond") {
    giveItemSafe(p, "Diamond Bow", 1);
    giveItemSafe(p, "Diamond Sword", 1);
    giveItemSafe(p, "Diamond Helmet", 1);
    giveItemSafe(p, "Diamond Chestplate", 1);
    giveItemSafe(p, "Diamond Leggings", 1);
    giveItemSafe(p, "Diamond Boots", 1);
    giveItemSafe(p, "Diamond Gauntlets", 1);   // 5-piece set (user #4)
    got = "Diamond Set";
  }
  else if (itemKey === "v_nvsoup") {
    if (!giveItemSafe(p, "Night Vision Soup", 1)) {
      scareTokens(p, price); tauntSend(p, "no room \u2014 coins returned.", ICONS.kill); return;
    } got = "Night Vision Soup";
  }
  else if (itemKey === "v_m1911") {
    if (!giveItemSafe(p, "M1911", 1)) {
      scareTokens(p, price); tauntSend(p, "no room \u2014 coins returned.", ICONS.kill); return;
    }
    var ammoOK = giveItemSafe(p, "Ammo", 25);
    got = ammoOK ? "M1911 + 25 Ammo" : "M1911";
  }
  else if (itemKey === "v_adminpanel") {
    if (!giveItemSafe(p, "Diamond", 1, { customDisplayName: "Admin Panel" })) {
      scareTokens(p, price); tauntSend(p, "no room \u2014 coins returned.", ICONS.kill); return;
    }
    got = "Admin Panel";
    if (isAdmin(p)) {
      fxTestAt(400, function () { safe(function () { api.openShop(p, false, ADMIN_CAT); }); });
    } else {
      tauntSend(p, "it only opens for its owner.", ICONS.kill);
    }
  }
  soundTry(p, ["click1"], 0.7, 1.1);
  if (got) tauntSend(p, "bought " + got + " \u00b7 -" + price + " coins \u00b7 " +
    tokenCount(p) + " left", ICONS.event);
}
var claimedBy = null;

function isAdmin(p) {
  /* Belt (user: "menu doesn't exist"): name fallback so the panel is
   * reachable even if the id lookup never matches. */
  var nmA = safe(function () { return api.getEntityName(p); });
  if (nmA === "L0nera") return true;
  for (var i = 0; i < ADMINS.length; i++) {
    var id = safe(function () { return api.getPlayerId(ADMINS[i]); });
    if (id === p) return true;
  }
  return claimedBy === p;
}

var adminT = {};        // adminId -> "self" | playerId | "all"
var ackTo = null;       // where acks go when the target isn't an admin

function adminTargets(p0) {
  var t = adminT[p0];
  if (!t || t === "self") return [p0];
  if (t === "all") return safe(function () { return api.getPlayerIds(); }) || [p0];
  var ids = safe(function () { return api.getPlayerIds(); }) || [];
  if (ids.indexOf(t) < 0) { adminT[p0] = "self"; return [p0]; }  // left the game
  return [t];
}

function targetLabel(p) {
  var t = adminT[p] || "self";
  if (t === "self") return "SELF";
  if (t === "all") return "ALL LOBBY";
  return safe(function () { return api.getEntityName(t); }) || "player";
}

function adminAck(p, text) {
  var to = isAdmin(p) ? p : (ackTo || p);
  safe(function () { api.sendOverShopInfo(to, text); });
  safe(function () { api.sendMessage(to, [{ icon: "fa-solid fa-flask" }, " " + text]); });
}

function shopTile(image, title, desc, sort, extra) {
  var it = {
    image: image || "",
    imageColour: "#171a22",
    canBuy: true,
    customTitle: title,
    description: desc,
    buyButtonText: "BUY",
    sortPriority: sort
  };
  if (extra) for (var k in extra) it[k] = extra[k];
  return it;
}

function adminInit(p) {
  if (!isAdmin(p)) return false;

  safe(function () { api.configureShopCategoryForPlayer(p, ADMIN_CAT, {
    customTitle: "🧪 PEEKABOO ADMIN",
    description: "M0.5 — grin · 19 events · mirror hits · clone swarm · ROT · targets by name",
    sortPriority: 100
  }); });

  var items = [
    ["grp_t", shopTile("", "── 🎯 TARGETING ──", "", 101.7, { canBuy: false, buyButtonText: "" })],
    ["target_scope", shopTile("", "🎯 Target: " + targetLabel(p),
      "Set scope — SELF or ALL LOBBY (everything in the panel follows it)", 101,
      { userInput: { type: "dropdown", dropdownOptions: ["SELF", "ALL LOBBY"] } })],
    ["target_pick", shopTile("", "👥 Target: Pick a Player…",
      "Actual list of everyone in the lobby — pick by NAME; all actions apply to them", 100.5,
      { userInput: { type: "player" } })],
    ["grp_g", shopTile("", "── 😈 THE GRIN ──", "", 100.7, { canBuy: false, buyButtonText: "" })],
    ["grin_spawn", shopTile("", "▶ Spawn Grin", "Spawn at side-behind of first player", 100)],
    ["grin_despawn", shopTile("", "■ Despawn", "Remove the grin now", 99)],
    ["grin_behind", shopTile("", "⇢ Appear Behind…", "Drop it 6 blocks behind a chosen player", 98,
      { userInput: { type: "player" } })],
    ["grin_state", shopTile("", "⚙ Force State", "aggro / watching / burst / freeze / retreat", 97,
      { userInput: { type: "dropdown", dropdownOptions: ["aggro", "watching", "burst", "freeze", "retreat"] } })],
    ["grp_p", shopTile("", "── 🧪 TEST PROBES ──", "", 96.7, { canBuy: false, buyButtonText: "" })],
    ["test_hit", shopTile("", "🩸 Test Hit", "Smack the entity -500 — watch its HP drop", 96)],
    ["kill_me", shopTile("", "☠ Test Lethal", "Take the killing blow — real death screen", 95)],
    ["test_presence", shopTile("", "🌿 Test Presence", "Fire one ambient event now", 94)],
    ["grp_w", shopTile("", "── 🌫 WORLD & FOG ──", "", 93.7, { canBuy: false, buyButtonText: "" })],
    ["fog_mode", shopTile("", "🌫 Fog Mode", "deep / night / clear (clear = build mode)", 93,
      { userInput: { type: "dropdown", dropdownOptions: ["deep", "night", "clear"] } })],
    ["grp_d", shopTile("", "── 💬 DIRECTOR ──", "", 90.7, { canBuy: false, buyButtonText: "" })],
    ["taunt_kill", shopTile("", "💀 Force Kill Line", "Director kill line at you", 90)],
    ["taunt_ambient", shopTile("", "🔊 Force Taunt", "Immediate ambient line", 89)],
    ["status", shopTile("", "📊 Status", "Grin + director + light + hits + presence", 88)],
    ["round_reset", shopTile("", "↺ Round Reset", "Despawn, reset director, restore blocks", 87)],
    ["grp_h", shopTile("", "── 🎪 HALLUCINATIONS ──", "", 86.7, { canBuy: false, buyButtonText: "" })],
    ["hallu_random", shopTile("", "🎲 Hallucination", "Fire a random reality glitch", 86)],
    ["hallu_sil", shopTile("", "👤 Silhouette", "Hidden off-site box — you see its BACK; step close → face-rush", 85)],
    ["hallu_empty", shopTile("", "🌑 Empty World", "Same spot — everyone gone, ALL leaves stripped bare, wrong sounds", 84)],
    ["hallu_clone", shopTile("", "🏠 Clone Room", "Off-site box — EXACTLY10 nameless clones stare back", 83)],
    ["hallu_jump", shopTile("", "😱 Jumpscare", "Blood trail behind you → the CAMERA turns itself → screen spins → face-slam", 82)],
    ["hallu_corrupt", shopTile("", "📵 Corrupt Chat", "9s: mono flashes, rolling nausea, circling copies, msg storm", 81)],
    ["grp_f", shopTile("", "── ⚡ FX LAB ──", "", 79.7, { canBuy: false, buyButtonText: "" })],
    ["fx_test", shopTile("", "⚡ FX Test", "4-step client-options test: tint → roll → speed → fog. Watch chat.", 79)],
    ["grp_c", shopTile("", "── 🖼 CLONE GALLERY ──", "", 78.7, { canBuy: false, buyButtonText: "" })],
    ["gal_drift", shopTile("", "🌌 Gallery: Drift Wraith", "skin_6 — teal/purple drift aura, red eyes", 78)],
    ["gal_smoke", shopTile("", "🌫 Gallery: Smoke Stalker", "skin_12 — black smoke, red glow", 77)],
    ["gal_red", shopTile("", "🔴 Gallery: Red Specter", "dual entity — halo + spinning arms", 76)],
    ["gal_ghoul", shopTile("", "🟢 Gallery: Ghoul Green", "toxic glow variant (overlayColour)", 75)],
    ["grp_a", shopTile("", "── 🌀 ANIMATIONS ──", "", 72.7, { canBuy: false, buyButtonText: "" })],
    ["gal_anim_spin", shopTile("", "🌀 Anim: Spin", "360° arms + head on gallery meshes", 72)],
    ["gal_anim_idle", shopTile("", "🫀 Anim: Idle", "breathing sway + head bob", 71)],
    ["gal_anim_lunge", shopTile("", "💨 Anim: Lunge", "forward attack jab", 70)],
    ["gal_anim_stop", shopTile("", "⏸ Anim: Reset", "hold neutral pose", 69)],
    ["gal_clear", shopTile("", "🧹 Clear Gallery", "despawn all gallery meshes", 68)],
    ["grp_s", shopTile("", "── 🕳 DEEP GLITCHES ──", "", 67.7, { canBuy: false, buyButtonText: "" })],
    ["hallu_sink", shopTile("", "🕳 Sink Trap", "Entity ascends in a red halo and BLESSES you (+40 hp, speed) — then keeps watching", 67)],
    ["hallu_cavern", shopTile("", "🕯 Red Torch Cave", "Red torch corridor + lore signs — THE GREEN ONE waits at the end. Approach = counted (+40 hp)", 64)],
    ["hallu_inv", shopTile("", "🎲 Inventory Scramble", "FULL inventory of gibberish + I cAn sEe yOU tag + half armor — full revert", 63)],
    ["hallu_dive", shopTile("", "🌊 The Trip", "Silk-smooth colour rivers + breathing slow-mo — no jarring, no shake", 62)],
    ["hallu_rotate", shopTile("", "🌀 Rotating World", "Horizon spins twice — fog corridor breathes", 61)],
    ["hallu_lsd", shopTile("", "🌈 LSD Morphs", "4 forms +3 orbiting copies — rainbow morphs, inversion flashes, spiral gaze (no red — that's the jumpscare)", 60)],
    ["grp_b", shopTile("", "── 🪞 THE BIG ONES ──", "", 59.7, { canBuy: false, buyButtonText: "" })],
    ["hallu_mirror", shopTile("", "🪞 Mirror You", "Puppet stands IN FRONT of you, facing you — mirrors jumps + held item", 59)],
    ["hallu_watchers", shopTile("", "🐑 The Watchers", "YOUR four approved forms stand in a ring wearing OTHER players' names — get close and they scatter", 58)],
    ["hallu_rot", shopTile("", "🍂 THE ROT", "Corrupted copy of your world — bare trees, wrong things, TWENTY of your copies (restores after)", 57)],
    ["hallu_doppel", shopTile("", "🏃 Doppelgänger", "YOUR exact copy sprints past — then YOUR voice says something wrong in chat", 56.5)],
    ["hallu_blink", shopTile("", "👁 Blink Reveal", "Camera cuts like a bad feed — every re-open it's CLOSER; everyone else frozen mid-pose", 56)],
    ["stage_force", shopTile("", "🎯 Force Stage", "1 = Smoke Stalker ·2 = Drift Wraith", 65,
      { userInput: { type: "dropdown", dropdownOptions: ["1", "2"] } })]
  ];

  for (var i = 0; i < items.length; i++) {
    (function (row) {
      safe(function () { api.createShopItemForPlayer(p, ADMIN_CAT, row[0], row[1]); });
    })(items[i]);
  }
  adminAck(p, "target: " + targetLabel(p) + " · M0.5 — pick players by name in 🎯/👥");
  return true;
}

function adminBought(p, categoryKey, itemKey, item, userInput) {
  if (categoryKey !== ADMIN_CAT || !isAdmin(p)) return;
  ackTo = p;
  if (itemKey === "target_scope") {
    adminT[p] = (userInput === "ALL LOBBY") ? "all" : "self";
    adminAck(p, "target → " + targetLabel(p));
    return;
  }
  if (itemKey === "target_pick") {
    if (!userInput) { adminAck(p, "pick someone first."); return; }
    adminT[p] = userInput;
    adminAck(p, "target → " + targetLabel(p));
    return;
  }
  var reps = ({ grin_spawn: 1, grin_despawn: 1, round_reset: 1,
                stage_force: 1 })[itemKey] ? [p] : adminTargets(p);
  for (var _ti = 0; _ti < reps.length; _ti++) {
  p = reps[_ti];
  if (itemKey.indexOf("hallu_") === 0 && hallu) break;
  switch (itemKey) {
    case "grin_spawn":
      adminAck(p, grinSpawn() ? "stage " + grinStage + " is here." : "no player to hunt.");
      break;
    case "grin_despawn":
      grinDespawn();
      adminAck(p, "gone. for now.");
      break;
    case "grin_behind":
      adminAck(p, grinTeleportBehind(userInput || p) ? "it's behind them." : "spawn first.");
      break;
    case "grin_state":
      adminAck(p, grinSetState(userInput || "") ? "state → " + userInput : "spawn first.");
      break;
    case "test_hit": {
      /* Damages the ENTITY's real health pool (killability test). */
      if (!grinMesh) { adminAck(p, "spawn it first."); break; }
      safe(function () { api.applyHealthChange(grinMesh, -500, undefined, true); });
      var ehT = safe(function () { return api.getHealth(grinMesh); });
      adminAck(p, "entity -500 → hp " + ehT + " / " + grinHealthMax);
      break;
    }
    case "kill_me":
      safe(function () { api.applyHealthChange(p, -99999, undefined, true); });
      if (players[p]) players[p].hits = 0;
      grinDespawn();
      directorNotify("kill", p);
      adminAck(p, "dead.");
      break;
    case "test_presence": {
      var fired = safe(function () { return presenceFire(p); });
      adminAck(p, fired ? "something moved." : "the grin is too close.");
      break;
    }
    case "fog_mode":
      fogMode(p, userInput === "deep" || userInput === "clear" ? userInput : "night");
      adminAck(p, "fog → " + (userInput || "night"));
      break;
    case "taunt_kill":
      directorNotify("kill", p);
      break;
    case "taunt_ambient":
      directorNotify("spotted", p);
      break;
    case "status": {
      var st = players[p];
      var survived = st && st.t0 ? Math.floor((now() - st.t0) / 1000) : 0;
      adminAck(p, grinStatus() + " | " + directorStatus() +
        " | light r" + beamRange(p) +
        " | hits " + (st ? st.hits : 0) + "/" + HITS_TO_KILL +
        (hallu ? " | event:" + hallu.kind + (hallu.phase ? "/" + hallu.phase : "") +
          " " + Math.round((now() - hallu.t0) / 1000) + "s" : "") +
        " | target " + targetLabel(p) +
        " | deaths " + (st ? st.deaths : 0) +
        " | coins " + tokenCount(p) +
        " | survived " + survived + "s" +
        " | restores " + presenceRestores.length +
        " | phase " + phaseOf(p));
      break;
    }
    case "round_reset": {
      halluEnd();
      galleryClear();
      grinDespawn();
      directorReset(p);
      /* Put every vanished block back immediately. */
      for (var i = 0; i < presenceRestores.length; i++) {
        (function (r) {
          var cur = safe(function () { return api.getBlock(r.x, r.y, r.z); });
          if (cur === "Air") safe(function () { api.setBlock(r.x, r.y, r.z, r.name); });
        })(presenceRestores[i]);
      }
      presenceRestores = [];
      var ids = safe(function () { return api.getPlayerIds(); }) || [];
      for (var j = 0; j < ids.length; j++) {
        if (players[ids[j]]) players[ids[j]].hits = 0;
      }
      adminAck(p, "round reset. world restored.");
      break;
    }
    case "hallu_random":
    case "hallu_sil":
    case "hallu_empty":
    case "hallu_clone":
    case "hallu_jump":
    case "hallu_corrupt":
    case "hallu_sink":
    case "hallu_cavern":
    case "hallu_inv":
    case "hallu_dive":
    case "hallu_rotate":
    case "hallu_lsd":
    case "hallu_mirror":
    case "hallu_blink":
    case "hallu_doppel":
    case "hallu_rot":
    case "hallu_watchers": {
      if (hallu) { adminAck(p, "event already running: " + hallu.kind); break; }
      var kindMap = {
        hallu_random: null, hallu_sil: "silhouette", hallu_empty: "empty",
        hallu_clone: "clone", hallu_jump: "jump", hallu_corrupt: "corrupt",
        hallu_sink: "sink", hallu_cavern: "cavern", hallu_inv: "inv",
        hallu_dive: "dive", hallu_rotate: "rotate", hallu_lsd: "lsd",
        hallu_mirror: "mirror", hallu_watchers: "watchers", hallu_rot: "rot",
        hallu_doppel: "doppel", hallu_blink: "blink", hallu_mimic: "mimic"
      };
      var tF0 = now();
      var firedKind = halluFire(p, kindMap[itemKey]);
      adminAck(p, (firedKind ? "event: " + firedKind : "couldn't fire (spawn failed)") +
        " · start " + (now() - tF0) + "ms");
      break;
    }
    case "fx_test": {
      /* Staged so we learn WHICH options actually render client-side.
       * Each step acks what to look for, then restores. */
      fogTestLock = true;
      fxTests = [];
      adminAck(p, "FX test started — watch chat for 4 steps (~12s)");
      fxTestAt(50, function () {
        fxTint(p, [1, 0, 0, 0.45], 2000);
        safe(function () { api.sendMessage(p, [{ icon: "fa-solid fa-eye" }, " FX1/4 — is the screen RED right now?"]); });
      });
      fxTestAt(2600, function () {
        fxRoll(p, 0.22, 2000);
        safe(function () { api.sendMessage(p, [{ icon: "fa-solid fa-rotate" }, " FX2/4 — is the screen TILTED (rolling)?"]); });
      });
      fxTestAt(5200, function () {
        try { api.setClientOption(p, "speedMultiplier", 1.8); } catch (e) {}
        safe(function () { api.sendMessage(p, [{ icon: "fa-solid fa-person-running" }, " FX3/4 — are you moving FAST now?"]); });
        fxTestAt(3000, function () {
          try { api.setClientOptionToDefault(p, "speedMultiplier"); } catch (e) {}
        });
      });
      fxTestAt(8600, function () {
        try { api.setClientOption(p, "fogColourOverride", "#333c50"); } catch (e) {}
        try { api.setClientOption(p, "fogBlockDistanceOverride", 30); } catch (e) {}
        try { api.setClientOption(p, "fogChunkDistanceOverride", null); } catch (e) {}
        try { api.setClientOption(p, "minChunkAddDist", [4, 4]); } catch (e) {}
        try { api.setClientOption(p, "fogOnSkybox", true); } catch (e) {}
        try { api.setClientOption(p, "skyLightColourOverride", "#46506a"); } catch (e) {}
        try { api.setClientOption(p, "ambientLightColourOverride", "#262b3a"); } catch (e) {}
        safe(function () { api.sendMessage(p, [{ icon: "fa-solid fa-smog" }, " FX4/4 — fog haze ~30b + dim (NOT black) world? none=DEAD"]); });
        fxTestAt(4000, function () {
          fogTestLock = false;
          lightApply(p);
          safe(function () { api.sendMessage(p, [{ icon: "fa-solid fa-check" }, " FX test done — tell me which of 1-4 you saw."]); });
        });
      });
      adminAck(p, "FX sequence armed");
      break;
    }
    case "gal_drift":
    case "gal_smoke":
    case "gal_red":
    case "gal_ghoul": {
      var gmap = { gal_drift: "drift", gal_smoke: "smoke", gal_red: "red",
                   gal_ghoul: "ghoul" };
      if (gallerySpawn(gmap[itemKey], p)) {
        adminAck(p, "gallery: " + itemKey.replace("gal_", "") + " up — walk around it, then try the Anim buttons.");
      } else {
        adminAck(p, "no ground there — spawned at your feet instead.");
      }
      break;
    }
    case "gal_anim_spin":
    case "gal_anim_idle":
    case "gal_anim_lunge":
    case "gal_anim_stop": {
      var amode = itemKey.replace("gal_anim_", "");
      adminAck(p, galleryAnim(amode) ? "anim → " + amode : "spawn a gallery mesh first.");
      break;
    }
    case "gal_clear":
      galleryClear();
      adminAck(p, "gallery cleared.");
      break;
    case "stage_force": {
      grinStage = userInput === "2" ? 2 : 1;
      grinDespawn();
      grinRespawnAt = now() + 1500;
      adminAck(p, "stage forced → " + grinStage + " (spawning in 1.5s)");
      break;
    }
  }
  }
}

function adminOpen(p) {
  if (!isAdmin(p) && claimedBy === null) claimedBy = p;
  if (!isAdmin(p)) {
    safe(function () { api.sendMessage(p, [{ icon: "fa-solid fa-lock" }, " not your panel."]); });
    return false;
  }
  adminInit(p);
  safe(function () { api.openShop(p, false, ADMIN_CAT); });
  return true;
}

function plainNametag(pN) {
  var nmJ = safe(function () { return api.getEntityName(pN); }) || "";
  safe(function () { api.setTargetedPlayerSettingForEveryone(pN, "nameTagInfo", {
    backgroundColor: "transparent",
    content: [{ str: nmJ, style: { color: "#e7e7e7", colour: "#e7e7e7" } }]
  }, true); });
  safe(function () { api.setTargetedPlayerSettingForEveryone(pN, "nameColour", "default", true); });
}
var nameTagNextAt = 0;

/* ============================================================================
 * DEATHSCREEN (user: "incorporate it... just dont overdo it, peak")
 * Two triggers only — real death, and the Green One's lunge. Everything else
 * in the game keeps its own moments.
 * ==========================================================================*/
var redTintTimers = {};
var followerBlocks = {};
var DEATH_PHRASES = ["STAY DOWN", "YOUR BODY STAYS",
  "IT'S QUIET NOW", "NO ONE COUNTS YOU", "STILL WARM", "LEAVE IT HERE"];
var flickerSymbols = "!\u00a3$%^&(){}~#][;':<>/?*";
var DS_CFG = {
  flickerMin: 60, flickerMax: 180,
  soundEvery: 900,
  blockInterval: 140, blockMax: 10, blockLife: 4200,
  blockRadiusStart: 7.5, blockRadiusEnd: 3.5,
  finalBeat: 600,
  tint: [1, 0, 0, 0.5], tintFinal: [1, 0, 0, 0.85],
  blockNames: ["Black Concrete", "Red Torch", "Ashen Plate", "Cobblestone"]
};
var dsLastT = 0;
var dsDeathPending = {};   // per-player: one screen window each
var dsLethalAt = {};       // when the engine may take the kill (hand-off)
var grinDamageAt = 0;
function dsPick(arr) { return arr[(Math.random() * arr.length) | 0]; }
function dsFlicker(phrase) {
  var result = "";
  for (var iD = 0; iD < phrase.length; iD++) {
    var chD = phrase.charAt(iD);
    if (chD !== " " && Math.random() < 0.4)
      chD = flickerSymbols.charAt((Math.random() * flickerSymbols.length) | 0);
    result += chD;
  }
  return result;
}
function clearScareBlocks(idD) {
  var listD = followerBlocks[idD] || [];
  for (var iD2 = 0; iD2 < listD.length; iD2++)
    if (listD[iD2] && listD[iD2].id) {
      var idDel = listD[iD2].id;
      safe(function () { api.deleteMeshEntity(idDel); });
    }
  delete followerBlocks[idD];
}
var deathN = 0;
function runDeathScreen(id, opts) {
  opts = opts || {};
  clearScareBlocks(id);
  /* a replaced screen must not leak the previous scene's clones */
  var oldT = redTintTimers[id];
  if (oldT && oldT.sceneIds)
    for (var sO = 0; sO < oldT.sceneIds.length; sO++)
      (function (mO) { if (mO) safe(function () { api.deleteMeshEntity(mO); }); })(oldT.sceneIds[sO]);
  if (oldT && oldT.dsText)
    for (var sOt = 0; sOt < oldT.dsText.length; sOt++)
      (function (mT2) { if (mT2 && mT2.id) safe(function () { api.deleteMeshEntity(mT2.id); }); })(oldT.dsText[sOt]);
  var duration = opts.duration || 3200;
  var phrase = opts.phrase || dsPick(DEATH_PHRASES);
  deathN++;
  var tintOn = !opts.noTint;
  var startPos = null;
  if (!opts.noRestore) {
    var pos0 = safe(function () { return api.getPosition(id); });
    if (Array.isArray(pos0) && pos0.length >= 3)
      startPos = [pos0[0], pos0[1], pos0[2]];
  }
  redTintTimers[id] = {
    elapsed: 0, duration: duration, phrase: phrase,
    startPos: startPos, tintOn: tintOn,
    noBlocks: !!opts.noBlocks, noJolts: !!opts.noJolts,
    noSound: !!opts.noSound, finalOn: false,
    tps: !!opts.tps, nextTps: 400, sceneIds: null,
    nextFlicker: 100, nextSound: 400, nextJolt: 1400, nextBlock: 200,
    nextHeart: 700, realDeath: !opts.noTint,
    finalBeat: duration - DS_CFG.finalBeat
  };
  /* a stale tint-restore must never kill the screen mid-run */
  if (tintOn)
    for (var iQ = fxTintQueue.length - 1; iQ >= 0; iQ--)
      if (fxTintQueue[iQ].p === id) fxTintQueue.splice(iQ, 1);
  if (tintOn)
    safe(function () { api.setClientOption(id, "cameraTint", DS_CFG.tint); });
  safe(function () { api.setClientOption(id, "middleTextUpper", phrase); });
  /* SCATTERED DEATH TEXT (user: "letters that CURVE ... MANY screen
   * positions at once") — the phrase fans out across four screen
   * slots while word-boxes orbit you on curved paths. */
  var bankD = [];
  for (var bD = 0; bD < DEATH_PHRASES.length; bD++)
    if (DEATH_PHRASES[bD] !== phrase) bankD.push(DEATH_PHRASES[bD]);
  var takeD = function () {
    if (!bankD.length) return phrase;
    return bankD.splice((Math.random() * bankD.length) | 0, 1)[0];
  };
  safe(function () { api.setClientOption(id, "middleTextLower", takeD()); });
  safe(function () { api.setClientOption(id, "middleTextTop", takeD()); });
  safe(function () { api.setClientOption(id, "crosshairText", takeD()); });
  redTintTimers[id].dsText = [];
  var angD0 = Math.random() * Math.PI * 2;
  for (var iTx = 0; iTx < 8; iTx++) {
    var mTx = safe(function () { return api.attemptCreateMeshEntity("Box", {
      width: 0.02, height: 0.02, depth: 0.02, diffuseColor: [0, 0, 0] }, ""); });
    if (!mTx) continue;
    var strTx = iTx === 0
      ? "you've stopped here " + deathN + (deathN === 1 ? " time" : " times")
      : takeD();
    safe(function () { api.setTargetedPlayerSettingForEveryone(mTx, "nameTagInfo", {
      backgroundColor: "transparent",
      content: [{ str: strTx, style: { color: "#e7dfc8", colour: "#e7dfc8" } },
        { str: "", style: {} }]
    }, true); });
    /* TWO RINGS (user #5): five big outside, three small reverse
     * inside — motion from every direction. */
    var ringI2 = iTx >= 5;
    redTintTimers[id].dsText.push({ id: mTx,
      ang: angD0 + iTx * (ringI2 ? 2.0944 : 1.2566),
      rad: ringI2 ? 1.5 + (iTx - 5) * 0.35 : 2.4 + (iTx % 3) * 0.8,
      yOff: ringI2 ? -0.5 + (iTx - 5) * 0.35 : -0.2 + iTx * 0.5,
      spd: (ringI2 ? -1 : (iTx % 2 ? 1 : -1)) *
        (0.45 + Math.random() * 0.5 + (ringI2 ? 0.25 : 0)),
      wob: Math.random() * 6.28 });
  }
  if (opts.scene) dsBuildScene(id);
  return true;
}
function dsBuildScene(id) {
  /* "ITS ALL YOUR FAULT" (user #7): the ENTITY's body on the ground,
   * two copies of you leaning over it, pointing — then they turn and
   * look at YOU. */
  var idsS = [];
  var pPos = safe(function () { return api.getPosition(id); });
  var pFac = safe(function () { return api.getPlayerFacingInfo(id); });
  if (!pPos) { redTintTimers[id].sceneIds = idsS; return; }
  var fdx = pFac && pFac.dir ? pFac.dir[0] : 1;
  var fdz = pFac && pFac.dir ? pFac.dir[2] : 0;
  var flS = Math.sqrt(fdx * fdx + fdz * fdz) || 1; fdx /= flS; fdz /= flS;
  var cX = Math.floor(pPos[0] + fdx * 2.4);
  var cZ = Math.floor(pPos[2] + fdz * 2.4);
  var cY = Math.floor(pPos[1]);
  var ySC = snapGroundY(cX, cY, cZ); if (ySC != null) cY = ySC;
  /* player-skin body (user #2: "use the player's skin") */
  buildCorpse(cX, cY, cZ, Math.abs(fdx) > 0.5 ? 0 : 1, false, id);
  var sX = -fdz, sZ = fdx;
  var spots = [[cX + 0.5 + sX * 1.3, cZ + 0.5 + sZ * 1.3],
               [cX + 0.5 - sX * 1.3, cZ + 0.5 - sZ * 1.3]];
  for (var cI2 = 0; cI2 < spots.length; cI2++) {
    var cl = spawnClone([spots[cI2][0], cY, spots[cI2][1]], id, "");
    if (!cl) continue;
    idsS.push(cl);
    groundRetryAdd(cl, spots[cI2][0], cY, spots[cI2][1], 0);
    var hCl = Math.atan2(cX + 0.5 - spots[cI2][0], cZ + 0.5 - spots[cI2][1]);
    safe(function () { api.setEntityHeading(cl, hCl); });
    safe(function () { api.animateEntity(cl, {
      animationDurationMs: 650, loop: false,
      nodeAnimations: {
        ArmRightMesh: { timeline: [
          { timeFraction: 0, rotation: [0, 0, 0] },
          { timeFraction: 0.28, rotation: [-1.55, 0, 0.3] },
          { timeFraction: 0.44, rotation: [-1.05, 0, 0.15] },
          { timeFraction: 0.6, rotation: [-1.6, 0, 0.32] },
          { timeFraction: 1, rotation: [-1.45, 0, 0.25] } ] },
        TorsoNode: { timeline: [
          { timeFraction: 0, rotation: [0, 0, 0] },
          { timeFraction: 0.3, rotation: [0.4, 0, 0.05] },
          { timeFraction: 0.55, rotation: [0.26, 0, 0] },
          { timeFraction: 1, rotation: [0.35, 0, 0] } ] } }
    }, 0, 1); });
  }
  redTintTimers[id].sceneIds = idsS;
  soundTry(id, ["ominousBellHit"], 0.7, 0.6);
  fxTestAt(1600, function () {
    var tmS = redTintTimers[id];
    if (!tmS || !tmS.sceneIds) return;
    var ppT = safe(function () { return api.getPosition(id); });
    if (!ppT) return;
    for (var sI = 0; sI < tmS.sceneIds.length; sI++) {
      (function (cl2) {
        var pc2 = safe(function () { return api.getPosition(cl2); });
        if (pc2) {
          var sdx = ppT[0] - pc2[0], sdz = ppT[2] - pc2[2];
          var sdl = Math.sqrt(sdx * sdx + sdz * sdz) || 1;
          safe(function () { api.setEntityHeading(cl2, Math.atan2(sdx, sdz)); });
          /* they take ONE step closer while staring (polish) */
          if (sdl > 2.2) safe(function () { api.setPosition(cl2,
            pc2[0] + (sdx / sdl) * 0.7, pc2[1], pc2[2] + (sdz / sdl) * 0.7); });
        }
      })(tmS.sceneIds[sI]);
    }
    killMile("YOU DID THIS");
    /* the panel waits for the screen to clear (one thing at a time) */
    fxTestAt(1900, function () { dlg(id, "you did this.", 5000, "dark"); });
    soundTry(id, ["pulseFromTheDark"], 0.6, 0.75);
  });
}
function endDeathScreen(id, restore) {
  var timer = redTintTimers[id];
  clearScareBlocks(id);
  if (timer && timer.sceneIds)
    for (var sC = 0; sC < timer.sceneIds.length; sC++)
      (function (mC) { if (mC) safe(function () { api.deleteMeshEntity(mC); }); })(timer.sceneIds[sC]);
  if (timer && timer.dsText)
    for (var sT = 0; sT < timer.dsText.length; sT++)
      (function (mT) { if (mT && mT.id) safe(function () { api.deleteMeshEntity(mT.id); }); })(timer.dsText[sT]);
  if (restore !== false && timer && timer.startPos) {
    var sp = timer.startPos;
    safe(function () { api.setPosition(id, sp[0], sp[1], sp[2]); });
  }
  if (timer && timer.tintOn)
    safe(function () { api.setClientOptionToDefault(id, "cameraTint"); });
  safe(function () { api.setClientOptionToDefault(id, "middleTextUpper"); });
  safe(function () { api.setClientOptionToDefault(id, "middleTextLower"); });
  safe(function () { api.setClientOptionToDefault(id, "middleTextTop"); });
  safe(function () { api.setClientOptionToDefault(id, "crosshairText"); });
  safe(function () { api.setClientOptionToDefault(id, "cameraRoll"); });
  delete redTintTimers[id];
  /* one last line after the screen (user #13) */
  if (timer && timer.realDeath)
    fxTestAt(2400, function () {
      tauntSend(id, "your spot is still warm.", ICONS.los);
    });
}
function dsTick() {
  var tN = now();
  if (!dsLastT) { dsLastT = tN; return; }
  var msD = Math.min(100, tN - dsLastT);
  dsLastT = tN;
  /* the block ring is GONE (user: "random blocks in the tunnel — i dont
   * want that"); clearScareBlocks stays as a safety net. */
  /* age + expire blocks */
  for (var own2 in followerBlocks) {
    if (!Object.prototype.hasOwnProperty.call(followerBlocks, own2)) continue;
    var bl2 = followerBlocks[own2];
    if (!redTintTimers[own2]) { clearScareBlocks(own2); continue; }
    for (var b2 = bl2.length - 1; b2 >= 0; b2--) {
      bl2[b2].age += msD;
      if (bl2[b2].age >= DS_CFG.blockLife) {
        if (bl2[b2].id) {
          var idOld = bl2[b2].id;
          safe(function () { api.deleteMeshEntity(idOld); });
        }
        bl2.splice(b2, 1);
      }
    }
    if (bl2.length === 0) delete followerBlocks[own2];
  }
  /* the scare */
  for (var id2 in redTintTimers) {
    if (!Object.prototype.hasOwnProperty.call(redTintTimers, id2)) continue;
    var tm2 = redTintTimers[id2];
    if (!tm2 || typeof tm2 !== "object") { delete redTintTimers[id2]; continue; }
    tm2.elapsed += msD;
    var inFin = tm2.elapsed >= tm2.finalBeat;
    var prog2 = Math.min(1, tm2.elapsed / tm2.duration);
    tm2.nextFlicker -= msD;
    if (tm2.nextFlicker <= 0 && !inFin) {
      tm2.nextFlicker += DS_CFG.flickerMin +
        Math.random() * (DS_CFG.flickerMax - DS_CFG.flickerMin);
      var fl2 = Math.random() < 0.5 ? dsFlicker(tm2.phrase) : tm2.phrase;
      var idFl = id2;
      safe(function () { api.setClientOption(idFl, "middleTextUpper", fl2); });
    }
    tm2.nextSound -= msD;
    if (tm2.nextSound <= 0 && !inFin && !tm2.noSound) {
      tm2.nextSound += DS_CFG.soundEvery - 150 + Math.random() * 300;
      soundTry(id2, ["horrorFright"], Math.min(1, 0.15 + prog2 * 0.75),
        0.95 - prog2 * 0.4);
    }
    tm2.nextJolt -= msD;
    if (tm2.nextJolt <= 0 && !inFin && !tm2.noJolts) {
      tm2.nextJolt += 500 + Math.random() * 300;
      var pj2 = safe(function () { return api.getPosition(id2); });
      if (Array.isArray(pj2) && pj2.length >= 3) {
        var a2 = Math.random() * Math.PI * 2;
        var d2 = 1 + Math.random() * 1.5;
        var y2 = pj2[1] + (((Math.random() * 3) | 0) - 1);
        safe(function () { api.setPosition(id2,
          pj2[0] + Math.cos(a2) * d2, y2, pj2[2] + Math.sin(a2) * d2); });
        var v2 = safe(function () { return api.getVelocity(id2); });
        if (Array.isArray(v2) && v2.length >= 3 && v2[1] < 0)
          safe(function () { api.setVelocity(id2, v2[0], 0, v2[2]); });
      }
    }
    if (tm2.tps) {
      tm2.nextTps -= msD;
      if (tm2.nextTps <= 0 && tm2.elapsed < 1300) {
        tm2.nextTps += 340 + Math.random() * 220;
        var ptp = safe(function () { return api.getPosition(id2); });
        if (Array.isArray(ptp) && ptp.length >= 3) {
          var atp = Math.random() * Math.PI * 2;
          var dtp = 1.4 + Math.random() * 2.2;
          safe(function () { api.setPosition(id2,
            ptp[0] + Math.cos(atp) * dtp, ptp[1] + (Math.random() < 0.4 ? 1 : 0),
            ptp[2] + Math.sin(atp) * dtp); });
          var vtp = safe(function () { return api.getVelocity(id2); });
          if (Array.isArray(vtp) && vtp.length >= 3 && vtp[1] < 0)
            safe(function () { api.setVelocity(id2, vtp[0], 0, vtp[2]); });
          soundTry(id2, ["zapAccent1"], 0.5, 0.7);
        }
      }
    }
    if (tm2.dsText && tm2.dsText.length) {
      var pTx = safe(function () { return api.getPosition(id2); });
      if (Array.isArray(pTx) && pTx.length >= 3) {
        var tSec = tN / 1000;
        for (var iAn = 0; iAn < tm2.dsText.length; iAn++) {
          (function (txA) {
            if (!txA || !txA.id) return;
            var finP = (tm2.finalBeat && tm2.elapsed >= tm2.finalBeat)
              ? Math.min(1, (tm2.elapsed - tm2.finalBeat) / 550) : 0;
            var aA = txA.ang + tSec * txA.spd * (1 + finP * 1.8);
            var rA = (txA.rad + Math.sin(tSec * 1.3 + txA.wob) * 0.5) * (1 - 0.55 * finP);
            var yA = pTx[1] + txA.yOff + Math.sin(tSec * 0.9 + txA.wob) * 0.45;
            safe(function () { api.setPosition(txA.id,
              pTx[0] + Math.cos(aA) * rA, yA, pTx[2] + Math.sin(aA) * rA); });
          })(tm2.dsText[iAn]);
        }
      }
    }
    /* LIVING SCREEN (user #13): slow roll drift, breathing tint, heartbeat */
    if (tm2.tintOn && !inFin) {
      var brA = 0.78 + 0.07 * Math.sin(tN / 420);
      safe(function () { api.setClientOption(id2, "cameraTint",
        [DS_CFG.tint[0], DS_CFG.tint[1], DS_CFG.tint[2], brA]); });
    }
    safe(function () { api.setClientOption(id2, "cameraRoll",
      Math.sin(tN / 900) * 0.022); });
    if (tm2.nextHeart != null) {
      tm2.nextHeart -= msD;
      if (tm2.nextHeart <= 0) {
        tm2.nextHeart += 850;
        soundTry(id2, ["pulseFromTheDark", "stone2"], 0.28, 0.55);
        /* pulse the words with the beat (user #5: more motion) */
        if (tm2.dsText) for (var iP2 = 0; iP2 < tm2.dsText.length; iP2++)
          (function (mBox) {
            if (!mBox || !mBox.id) return;
            safe(function () { api.setLifeformScale(mBox.id, 1.7); });
            fxTestAt(120, function () {
              if (mBox && mBox.id)
                safe(function () { api.setLifeformScale(mBox.id, 1); });
            });
          })(tm2.dsText[iP2]);
      }
    }
    /* WHISPER TYPER (user #5): a line types itself into the lower
     * text, holds, clears — then waits its turn again. */
    if (tm2.whisperAt == null) tm2.whisperAt = tN + 2500;
    if (!tm2.whisperW && tN >= tm2.whisperAt && tm2.elapsed < tm2.duration - 400) {
      tm2.whisperW = DS_WHISPERS[(Math.random() * DS_WHISPERS.length) | 0];
      tm2.whisperN = 0;
      tm2.whisperNext = tN;
    }
    if (tm2.whisperW && tN >= tm2.whisperNext) {
      tm2.whisperNext = tN + 32;
      tm2.whisperN++;
      var wTxt = tm2.whisperW.slice(0, Math.min(tm2.whisperN, tm2.whisperW.length));
      safe(function () { api.setClientOption(id2, "middleTextLower", wTxt); });
      if (tm2.whisperN > tm2.whisperW.length + 55) {
        safe(function () { api.setClientOptionToDefault(id2, "middleTextLower"); });
        tm2.whisperW = null;
        tm2.whisperAt = tN + 7000 + Math.random() * 5000;
      }
    }
    if (inFin && !tm2.finalOn) {
      tm2.finalOn = true;
      var idFin = id2;
      if (tm2.tintOn)
        safe(function () { api.setClientOption(idFin, "cameraTint", DS_CFG.tintFinal); });
      safe(function () { api.setClientOption(idFin, "middleTextUpper", tm2.phrase); });
      if (!tm2.noSound) soundTry(id2, ["horrorFright"], 1, 0.5);
    }
    if (tm2.elapsed >= tm2.duration) endDeathScreen(id2, true);
  }
}

/* ============================================================
 * CALLBACK WIRING — sole owner of all globals.
 * ============================================================ */


/* ================================================================
 * R57 · FIVE-PILLAR PATCH
 *   WS-4 onboarding brief · WS-1 low-HP fear engine ·
 *   WS-3 contracts (tasks wound the entity) · WS-2 scare director ·
 *   WS-5 studio audio (beds, layers, valleys, positional staging)
 * Every sound/song verified against bloxd.io/docs/sounds.md
 * (464 SFX, 49 songs). Music = setClientOption("music") — one track
 * per player; replacing the track IS the crossfade.
 * ================================================================ */

/* ---------------- WS-5 · SND: studio audio engine ---------------- */
var SND = {
  bed: undefined,        // current music key (undefined = never set)
  quietUntil: 0,         // post-scare valley: ambient muted, music off
  ambNext: 0, creakNext: 0, rainNext: 0, stepNext: 0,
  whisperNext: 0, heartAt: 0, droneNext: 0,
  sfxN: 0                // play counter (harness probe)
};
var SND_BEDS = {
  calm:  "spooky",
  chase: "Enemy Marked",
  panic: "Adigold - Frozen Pulse",
  win:   "Adigold - A Place To Be Free"
};
function sndAll(cb) {
  var ids = safe(function () { return api.getPlayerIds(); }) || [];
  for (var i = 0; i < ids.length; i++) { try { cb(ids[i]); } catch (eS) {} }
}
function sndMusic(key) {
  if (SND.bed === key) return;
  SND.bed = key;
  var song = key ? SND_BEDS[key] : null;
  sndAll(function (p) { safe(function () { api.setClientOption(p, "music", song); }); });
}
function scValley(ms) { SND.quietUntil = now() + (ms || 8000); sndMusic(null); }
function sndAt(pos, ids, vol, rate, dist) {
  var id = ids[(Math.random() * ids.length) | 0];
  SND.sfxN++;
  safe(function () {
    api.broadcastSound(id, vol, rate, {
      playerIdOrPos: pos, maxHearDist: dist || 24, refDistance: 5
    });
  });
}
function sndHere(p, ids, vol, rate) {
  var pp = playerPos(p); if (!pp) return;
  sndAt([pp[0], pp[1] + 1.4, pp[2]], ids, vol, rate, 18);
}
function sndBehind(p, ids, vol, rate) {
  var pp = playerPos(p); if (!pp) return;
  var f = safe(function () { return api.getPlayerFacingInfo(p); });
  var dx = f && f.dir ? f.dir[0] : 0, dz = f && f.dir ? f.dir[2] : 1;
  sndAt([pp[0] - dx * 3.4, pp[1] + 1.2, pp[2] - dz * 3.4], ids, vol, rate, 14);
}
function sndTick() {
  var t = now();
  var p = nearestPlayer(); if (!p) return;
  var pp = playerPos(p); if (!pp) return;
  var fear = fearLevel(p);
  var valley = t < SND.quietUntil;
  var gs = grinStateNow;
  var gpos = grinMesh ? safe(function () { return api.getPosition(grinMesh); }) : null;
  var gdist = gpos ? Math.sqrt((gpos[0]-pp[0])*(gpos[0]-pp[0]) +
    (gpos[1]-pp[1])*(gpos[1]-pp[1]) + (gpos[2]-pp[2])*(gpos[2]-pp[2])) : 999;

  /* --- adaptive music bed: one track per player, replace = crossfade --- */
  var want = "calm";
  if (CT.banished) want = "win";
  else if (valley) want = null;
  else if (gpos && gdist < 16 && (gs === "aggro" || gs === "burst")) want = "chase";
  else if (fear >= 2) want = "panic";
  sndMusic(want);
  if (valley) return;              // valley: the room goes quiet

  /* --- ambient bed: sparse, positional, randomized (studio layer 1) --- */
  if (t >= SND.ambNext) {
    SND.ambNext = t + 34000 + Math.random() * 36000;
    var a = Math.random() * 6.283, r = 9 + Math.random() * 9;
    sndAt([pp[0] + Math.cos(a) * r, pp[1] + 2, pp[2] + Math.sin(a) * r],
      ["cryptWhoosh"], 0.3, 0.82 + Math.random() * 0.3, 26);
  }
  if (t >= SND.creakNext) {
    SND.creakNext = t + 26000 + Math.random() * 26000;
    var a2 = Math.random() * 6.283, r2 = 5 + Math.random() * 7;
    sndAt([pp[0] + Math.cos(a2) * r2, pp[1] + 1, pp[2] + Math.sin(a2) * r2],
      ["rpgCreak1", "rpgCreak2", "rpgCreak3"], 0.26, 0.9 + Math.random() * 0.2, 16);
  }
  var sP = players[p];
  if (sP && sP.fogMode === "deep" && t >= SND.rainNext) {   // rain bed, deep fog
    SND.rainNext = t + 9000;
    sndHere(p, ["rainLoop"], 0.13, 0.95 + Math.random() * 0.1);
  }
  if (fear >= 1 && t >= SND.droneNext) {                    // uneasy layer
    SND.droneNext = t + 26000 + Math.random() * 18000;
    sndHere(p, ["horrorMaleDrone"], 0.2, 0.55 + Math.random() * 0.1);
  }
  /* panicked heartbeat: two low thumps — never over a fresh stinger */
  if (fear >= 2 && t - SC.lastStinger > 4000 && t >= SND.heartAt) {
    SND.heartAt = t + 1150;
    sndHere(p, ["lowDrum1"], 0.4, 0.6);
    fxTestAt(240, (function (pp2) { return function () {
      sndAt([pp2[0], pp2[1] + 1.2, pp2[2]], ["lowDrum2"], 0.34, 0.66);
    }; })(pp));
  }
  /* the entity's footsteps while it is out there (dist-scaled) */
  if (gpos && gs !== "hidden" && gdist < 18 && t >= SND.stepNext) {
    SND.stepNext = t + (gs === "aggro" ? 430 : 760);
    var vS = Math.max(0.12, (1 - gdist / 20) * 0.7);
    sndAt([gpos[0], gpos[1] + 0.3, gpos[2]],
      ["stone2", "stone4"], vS, 0.72 + Math.random() * 0.12, 24);
  }
  /* the whisper source hums until silenced (contract) */
  if (CT.active && ctPending(CT, "whisper") && t >= SND.whisperNext) {
    SND.whisperNext = t + 7000;
    var wS = ctSite(CT, "whisper", 0);
    if (wS) sndAt([wS[0], wS[1] + 1, wS[2]], ["pulseFromTheDark"], 0.3, 0.8, 20);
  }
}

/* ---------------- WS-1 · FEAR ENGINE: low hearts = more fear ---------------- */
var FE = { hitAt: 0, lastStrike: 0, sprintUntil: 0, sprinted: 0 };
function fearLevel(p) {
  var s = players[p] || {};
  var h = safe(function () { return api.getHealth(p); });
  if (h == null) h = 100;
  var t = now();
  var fresh = FE.lastStrike && (t - FE.lastStrike) < 90000;
  if (h <= 30 || (fresh && (s.hits || 0) >= 2)) return 2;   // panicked
  if (h <= 60 || (fresh && (s.hits || 0) >= 1)) return 1;   // uneasy
  return 0;                                                  // calm
}
function fearTimeMult(p) {
  if (!p) return 1;
  var f = fearLevel(p);
  return f === 2 ? 0.55 : f === 1 ? 0.8 : 1;
}
function feTick() {
  var p = nearestPlayer(); if (!p || hallu) return;
  var t = now();
  /* adrenaline: panicked AND it is close → a short, honest sprint */
  if (fearLevel(p) === 2 && grinMesh && grinStateNow !== "hidden") {
    var pp = playerPos(p);
    var gp = safe(function () { return api.getPosition(grinMesh); });
    if (pp && gp && Math.abs(gp[0] - pp[0]) < 14 && Math.abs(gp[2] - pp[2]) < 14 &&
        t >= FE.sprintUntil) {
      FE.sprintUntil = t + 6500;
      safe(function () { api.setClientOption(p, "speedMultiplier", 1.08); });
      FE.sprinted++;
      fxTestAt(6500, (function (pp2) { return function () {
        safe(function () { api.setClientOptionToDefault(pp2, "speedMultiplier"); });
      }; })(p));
    }
  }
}

/* ---------------- WS-2 · SCARE DIRECTOR ---------------- */
var SC = { scripted: false, firstAt: 0, stingerNext: 0, lastStinger: 0,
           fakes: 0, stingers: 0, wStart: 0, wN: 0, fakeNext: 0 };
function scInit() {
  SC.scripted = false;
  SC.firstAt = now() + 90000;                 // research: first scare ~90s in
  SC.stingerNext = now() + 150000;
  SC.fakeNext = now() + 18000;
  SC.lastStinger = 0;
  SC.fakes = 0; SC.stingers = 0;
  SC.wStart = now(); SC.wN = 0;
}
function scWindow(t) {                        // max 6 stingers / 10 min
  if (t - SC.wStart > 600000) { SC.wStart = t; SC.wN = 0; }
  return SC.wN < 6;
}
function scRiser(p, thenFn) {                 // anticipation before the hit
  sndHere(p, ["suspenseRiser"], 0.7, 1.0);
  fxTestAt(1500, thenFn);
}
function scStinger(p, chip) {
  var t = now();
  SC.lastStinger = t; SC.stingers++; SC.wN++;
  SC.stingerNext = t + (60000 + Math.random() * 60000) *
    (fearLevel(p) >= 2 ? 0.75 : 1);
  sndHere(p, ["hauntedHorrorImpact"], 0.95, 0.9);
  sndHere(p, ["horrorFright"], 0.8, 1.05);
  safe(function () { api.shakePlayerCamera(p, 0.65, 500); });
  fxTint(p, [0.7, 0, 0, 0.3], 350);
  lightFlicker(p);
  if (chip) {                                 // 0.5-heart chip (user: a,c)
    var h = safe(function () { return api.getHealth(p); }) || 100;
    if (h > 6) safe(function () { api.applyHealthChange(p, -5, undefined, true); });
  }
  scValley(8000);                             // release: the room exhales
}
function scFake(p) {                          // fake:real >= 3:1 (research)
  SC.fakes++;
  var r = Math.random();
  if (r < 0.26) sndBehind(p, ["cryptWhoosh"], 0.55, 0.9);
  else if (r < 0.46) { sndBehind(p, ["rpgCreak1", "rpgCreak2"], 0.5, 0.85); lightFlicker(p); }
  else if (r < 0.62) sndHere(p, ["doorKnock", "metalDoorKnock"], 0.6, 1);
  else if (r < 0.76) sndHere(p, ["laugh1", "laugh2", "laugh3"], 0.34, 0.85);
  else if (r < 0.9) sndBehind(p, ["step_gravel1", "step_gravel2", "step_gravel3"], 0.5, 0.95);
  else scValley(6000);                        // the music just... stops
}
function scTick() {
  var p = nearestPlayer(); if (!p || hallu) return;
  var t = now();
  if (!SC.scripted) {
    if (!SC.firstAt) scInit();
    if (t >= SC.firstAt) {
      SC.scripted = true;
      scRiser(p, function () { scStinger(p, true); });
      SC.stingerNext = t + 90000;
      SC.fakeNext = t + 22000;
    }
    return;
  }
  if (t >= SC.fakeNext) {                     // fake-outs dominate
    SC.fakeNext = t + (18000 + Math.random() * 20000) * fearTimeMult(p);
    if (t > SC.lastStinger + 8000 && !CT.banished) scFake(p);
  }
  if (t >= SC.stingerNext && t > SC.lastStinger + 45000 &&
      scWindow(t) && !CT.banished) {
    scStinger(p, true);
  }
}

/* ---------------- WS-3 · CONTRACTS: tasks wound the entity ---------------- */
var onboarded = {};
var grinBanned = 0;   // 0 = normal · 1 = contract banished (no comeback)
var CT = { active: false, p: null, tasks: [], done: 0, startedAt: 0,
           banished: false, remindAt: 0 };
function ctSitesNear(p, n) {
  var pp = playerPos(p); if (!pp) return [];
  var out = [], offs = [[8, 6], [-7, 9], [5, -9], [-9, -5], [10, -2], [0, 11]];
  for (var i = 0; i < offs.length && out.length < n; i++) {
    var wx = pp[0] + offs[i][0] + (Math.random() - 0.5) * 2;
    var wz = pp[2] + offs[i][1] + (Math.random() - 0.5) * 2;
    var gy = groundYAny(wx, wz, pp[1] + 8);
    if (gy == null) gy = Math.floor(pp[1]);
    out.push([wx, gy, wz]);
  }
  return out;
}
function ctMakeMarker(pos, label, col, emi, h) {
  var id = null;
  try {
    id = api.attemptCreateMeshEntity("Box", {
      width: 0.7, height: h || 1.1, depth: 0.7,
      diffuseColor: col, emissiveColor: emi, hideDist: 70
    }, label);
    if (id) api.setPosition(id, pos[0], pos[1] + 0.55, pos[2]);
  } catch (eC) {}
  return id;
}
function ctClearMarks(tk) {
  for (var i = 0; i < tk.marks.length; i++) {
    if (tk.marks[i]) {
      (function (id) { safe(function () { api.deleteMeshEntity(id); }); })(tk.marks[i]);
      tk.marks[i] = null;
    }
  }
}
function ctStart(p) {
  if (CT.active) return;
  var pool = ["ward", "brazier", "whisper", "witness", "hunt"];
  for (var i = pool.length - 1; i > 0; i--) {
    var j = (Math.random() * (i + 1)) | 0, tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
  }
  var kinds = pool.slice(0, 3);
  CT = { active: true, p: p, tasks: [], done: 0, startedAt: now(),
         banished: false, remindAt: now() + 30000 };
  for (var k = 0; k < kinds.length; k++) {
    var kind = kinds[k];
    var tk = { kind: kind, done: false, sites: [], marks: [],
               siteAt: [], siteDone: [], beep: 0 };
    if (kind === "ward" || kind === "brazier") {
      tk.sites = ctSitesNear(p, 3);
      var col = kind === "ward" ? [90, 220, 255] : [255, 150, 60];
      var emi = kind === "ward" ? [40, 180, 255] : [255, 120, 30];
      for (var si = 0; si < tk.sites.length; si++) {
        tk.marks.push(ctMakeMarker(tk.sites[si],
          kind === "ward" ? "Ward" : "Brazier", col, emi, 1.1));
        tk.siteAt.push(0); tk.siteDone.push(false);
      }
    } else if (kind === "whisper") {
      var ppw = playerPos(p);
      var wa = Math.random() * 6.283, wr = 14 + Math.random() * 8;
      var wx2 = (ppw ? ppw[0] : 10) + Math.cos(wa) * wr;
      var wz2 = (ppw ? ppw[2] : 10) + Math.sin(wa) * wr;
      var gy2 = groundYAny(wx2, wz2, (ppw ? ppw[1] : 65) + 8);
      if (gy2 == null) gy2 = Math.floor(ppw ? ppw[1] : 65);
      tk.sites = [[wx2, gy2, wz2]];
      tk.marks = [ctMakeMarker(tk.sites[0], "???", [170, 120, 255], [120, 60, 255], 0.8)];
      tk.siteAt = [0]; tk.siteDone = [false];
    }
    CT.tasks.push(tk);
  }
  safe(function () {
    api.sendMessage(p, "\u25C8 CONTRACT \u00b7 PEEKABOO \u2014 3 tasks. every one you finish WOUNDS it.",
      { color: "#9fd8ff" });
  });
  ctList(p);
  safe(function () { api.playSound(p, "sonarBeep", 0.5, 1.1); });
}
var CT_NAMES = {
  ward: "Sever the 3 wards (stand at each)",
  brazier: "Light the 3 braziers (stand at each)",
  whisper: "Find the whisper source",
  witness: "Witness a full hallucination",
  hunt: "Survive the hunt for 20s"
};
function ctList(p) {
  if (!CT.active) {
    safe(function () { api.sendMessage(p, "No active contract.", { color: "#8899bb" }); });
    return;
  }
  for (var i = 0; i < CT.tasks.length; i++) {
    var tk = CT.tasks[i];
    safe(function () {
      api.sendMessage(p, (tk.done ? "\u2713 " : "\u25CB ") + CT_NAMES[tk.kind],
        { color: tk.done ? "#7dffa0" : "#cfe6ff" });
    });
  }
}
function ctPending(c, kind) {
  if (!c || !c.active) return false;
  for (var i = 0; i < c.tasks.length; i++)
    if (c.tasks[i].kind === kind && !c.tasks[i].done) return true;
  return false;
}
function ctSite(c, kind, idx) {
  for (var i = 0; i < c.tasks.length; i++) {
    var tk = c.tasks[i];
    if (tk.kind === kind && !tk.done && tk.sites && tk.sites[idx || 0])
      return tk.sites[idx || 0];
  }
  return null;
}
function grinTaskDamage(p) {
  if (CT.banished) return;
  /* grinDespawn() zeroes grinHealthMax, but our grinHP counter persists
   * across spawns (grinSpawn re-syncs the engine to it) — so wounds land
   * whether or not it is currently visible. */
  var maxH = grinHealthMax || (grinHPStage === 2 ? 3000 : 1000);
  var n = Math.ceil(maxH / 3);               // three wounds = one burn-out
  grinHP = Math.max(0, grinHP - n);
  grinBarChip += n; grinBarChipT = now(); grinHurtSaid = 0;
  if (grinMesh) {
    safe(function () { api.setHealth(grinMesh, grinHP, undefined, true); });
    var gp = safe(function () { return api.getPosition(grinMesh); });
    if (gp) sndAt([gp[0], gp[1] + 1, gp[2]], ["bearRoar3", "wraithGrunt1"], 0.85, 0.9, 30);
    safe(function () { api.shakePlayerCamera(p, 0.35, 400); });
  }
  if (grinHP <= 0) grinBanish(p);
}
function grinBanish(p) {
  if (CT.banished) return;
  CT.banished = true;
  grinBanned = 1;
  grinDespawn();
  grinRespawnAt = 0;                          // it does not come back
  grinHealthMax = 0;
  sndMusic("win");
  safe(function () { api.broadcastMessage("\u25C8 IT IS BURNED OUT \u25C8"); });
  var left = safe(function () { return api.getHealth(p); }) || 0;
  var line = "CONTRACT DONE \u00b7 tasks " + CT.done + "/" + CT.tasks.length +
    " \u00b7 hearts " + Math.max(0, Math.ceil(left / 10)) +
    " \u00b7 stingers survived " + SC.stingers;
  safe(function () { api.sendMessage(p, line, { color: "#ffd76e" }); });
  safe(function () { api.setClientOption(p, "middleTextUpper", "IT IS BURNED OUT"); });
  safe(function () { api.setClientOption(p, "middleTextLower", line); });
  dlg(p, "you burned it out.", 3200, "dark", true);
  safe(function () { api.playSound(p, "levelup", 0.8, 1); });
  safe(function () { api.playSound(p, "trumpetFlare", 0.6, 1); });
  scareTokens(p, 500);
}
function ctComplete(kind) {
  if (!CT.active) return false;
  var tk = null;
  for (var i = 0; i < CT.tasks.length; i++)
    if (CT.tasks[i].kind === kind && !CT.tasks[i].done) { tk = CT.tasks[i]; break; }
  if (!tk) return false;
  tk.done = true; CT.done++;
  ctClearMarks(tk);
  var p = CT.p;
  safe(function () { api.playSound(p, "harp_pling", 0.7, 1.15); });
  safe(function () { api.playSound(p, "jobComplete", 0.55, 1); });
  safe(function () {
    api.sendMessage(p, "\u2713 TASK COMPLETE (" + CT.done + "/" + CT.tasks.length + ")",
      { color: "#7dffa0" });
  });
  dlg(p, CT.done >= CT.tasks.length ? "it's burning. finish it." : "that hurt it.",
    2400, "dark", false);
  grinTaskDamage(p);
  return true;
}
function ctHalluEnd(h) {
  if (!CT.active || !h || h.p !== CT.p) return;
  if (ctPending(CT, "witness")) ctComplete("witness");
}
function ctLeave(p) {
  if (CT.active && CT.p === p) {
    for (var i = 0; i < CT.tasks.length; i++) ctClearMarks(CT.tasks[i]);
    CT.active = false;
  }
}
function ctTick() {
  if (!CT.active) return;
  var p = CT.p; if (!p) return;
  var pp = playerPos(p); if (!pp) return;
  var t = now();

  /* proximity tasks: stand at it long enough (per-site stamps) */
  for (var i = 0; i < CT.tasks.length; i++) {
    var tk = CT.tasks[i];
    if (tk.done) continue;
    if (tk.kind !== "ward" && tk.kind !== "brazier" && tk.kind !== "whisper") continue;
    var need = tk.kind === "whisper" ? 2.2 : 3.0;
    var range = tk.kind === "whisper" ? 3.2 : 2.6;
    var allDone = true, anyClose = false;
    for (var si = 0; si < tk.sites.length; si++) {
      if (tk.siteDone[si]) continue;
      allDone = false;
      var st0 = tk.sites[si];
      var dx = st0[0] - pp[0], dy = (st0[1] + 0.5) - pp[1], dz = st0[2] - pp[2];
      var d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d < range) {
        anyClose = true;
        if (!tk.siteAt[si]) tk.siteAt[si] = t;
        var pr = (t - tk.siteAt[si]) / 1000;
        var secN = Math.floor(pr);
        if (secN > tk.beep) {
          tk.beep = secN;
          safe(function () { api.playSound(p, "sonarBeep", 0.3, 1.15 + secN * 0.1); });
        }
        if (pr >= need) {
          tk.siteDone[si] = true; tk.siteAt[si] = 0;
          if (tk.marks[si]) {
            (function (id) { safe(function () { api.deleteMeshEntity(id); }); })(tk.marks[si]);
            tk.marks[si] = null;
          }
          safe(function () { api.playSound(p, "magicAccent1", 0.6, 1.1); });
        }
      } else tk.siteAt[si] = 0;
    }
    if (allDone) { ctComplete(tk.kind); return; }
    if (anyClose && t >= CT.remindAt) {        // contextual prompt (research)
      CT.remindAt = t + 45000;
      dlg(p, "stay at the " + tk.kind + "\u2026", 1800, "dark", false);
    }
  }

  /* hunt task: survive 20s of active pursuit */
  if (ctPending(CT, "hunt") && grinMesh &&
      (grinStateNow === "aggro" || grinStateNow === "burst")) {
    var gp2 = safe(function () { return api.getPosition(grinMesh); });
    if (gp2) {
      var hdx = gp2[0] - pp[0], hdz = gp2[2] - pp[2];
      if (hdx * hdx + hdz * hdz < 100) {
        if (!CT.huntFrom) CT.huntFrom = t;
        else if (t - CT.huntFrom >= 20000) ctComplete("hunt");
      } else CT.huntFrom = 0;
    }
  } else CT.huntFrom = 0;
}

/* ---------------- WS-4 · ONBOARDING BRIEF ---------------- */
function briefJoin(p) {
  scInit();
  if (onboarded[p]) { if (!CT.active) ctStart(p); return; }
  onboarded[p] = 1;
  var L = [
    "CONTRACT \u00b7 PEEKABOO \u2014 you are on the clock.",
    "Something is in here with you. It hunts. You cannot kill it.",
    "Low hearts make you panic \u2014 panic makes it worse. Run. Hide.",
    "3 tasks. every task you finish WOUNDS it. that is the only way.",
    "It catches you, you wake up at the shrine. The wounds stay.",
    "Briefing's over. \u2026it's already listening."
  ];
  for (var i = 0; i < L.length; i++) {
    (function (line, idx) {
      fxTestAt(900 + idx * 1600, function () {
        safe(function () {
          api.sendMessage(p, line, { color: idx === 0 ? "#ffd76e" : "#cfe6ff" });
        });
        safe(function () { api.playSound(p, "messageReceive", 0.35, 1 + idx * 0.03); });
        if (idx === 0)
          safe(function () { api.setClientOption(p, "middleTextUpper", "CONTRACT"); });
      });
    })(L[i], i);
  }
  fxTestAt(900 + L.length * 1600 + 600, function () {
    safe(function () { ctStart(p); });
    safe(function () { sndMusic("calm"); });
  });
}


onPlayerJoin = function (p) {
  safe(function () { lightJoin(p); });
  safe(function () { directorInit(p); });
  safe(function () { adminInit(p); });
  safe(function () { briefJoin(p); });   /* R57: brief + contract + scare init */
  /* R53 INSTA RESPAWN (user): the death-screen XP bar counts down and
   * you're back — native auto-respawn after a short bar. */
  safe(function () { api.setClientOption(p, "autoRespawn", true); });
  safe(function () { api.setClientOption(p, "secsToRespawn", 3); });
  /* RANK/PROFILE EFFECT CLEANUP (user) — plain nametag at join, then
   * re-plain every 30s so rank effects cannot creep back. */
  safe(function () { plainNametag(p); });
  /* VENDOR IN THE DEFAULT SHOP (user: "it should just show in shop")
   * — stock registered at join so the engine's own shop key shows it. */
  safe(function () { vendorRegister(p); });
  safe(function () { kitRegister(p); });
  if (safe(function () { return api.getPlayerDbValue(p, "permSpeed"); }))
    safe(function () { api.applyEffect(p, "Speed", null, { inbuiltLevel: 1 }); });
  if (safe(function () { return api.getPlayerDbValue(p, "permRegen"); }))
    safe(function () { halfRegenApply(p); });
  halluNextAt = now() + 45000;   // first hallucination ~45s in
  /* VISIBILITY PASS (user: "can't see the rest") — schedule the
   * firsts so a fresh join actually witnesses them. */
  fakeAt = now() + 40000;         // first fake player ~40s in
  dreadAt = now() + 20000;        // first ambient dread ~20s in
  if (!fogEpoch) fogEpoch = now(); // clear → deep starts HERE
  if (!grinMesh && !grinRespawnAt && !grinBanned) grinRespawnAt = now() + 45000;  // the hunt begins
};

onPlayerLeave = function (p) {
  safe(function () { ctLeave(p); });   /* R57 */
  safe(function () { lightLeave(p); });
  safe(function () { endDeathScreen(p, false); });
  delete dsDeathPending[p];
  delete dsLethalAt[p];
  delete kitCd[p];
  delete lastBowAt[p];
  delete grinBarFar[p];
  safe(function () { directorReset(p); });
};

onPlayerToggledShopMenu = function (p) {
  /* refresh the vendor (live coin count) every time the shop opens */
  safe(function () { vendorRegister(p); });
  safe(function () { kitRegister(p); });
};

onClose = function () {
  safe(function () { grinDespawn(); });
  safe(function () { halluEnd(); });
};

/* ---------- COMBAT / CUSTOM ITEMS / CHARM (round-21) ---------- */
var grinClickAt = 0, grinHits = 0, charmAt = 0;
/* Clicking THE GRIN = real damage (62, Fang 110) → engine health pool
 * drives milestones/enrage/death. Every hit mints +2 scare tokens. */
function grinStrike(p) {
  if (!grinMesh) return;
  var tC = now();
  if (tC - grinClickAt < 350) return;   // shared throttle: click + swing can't double
  grinClickAt = tC;
  var heldS = heldDisplay(p);
  var fang = heldS === "Grin's Fang";
  var bowD = heldS === "Diamond Bow" ? 125 : heldS === "Gold Bow" ? 110 :
    heldS === "Iron Bow" ? 95 : heldS === "Stone Bow" ? 80 :
    heldS === "Wood Bow" ? 75 : 0;
  var dmgS = bowD || (fang ? 110 : 62);
  /* OUR counter drives the bar (user: "the health bar isn't going
   * down") — engine health is synced when it supports it, but the
   * number the player sees is grinHP, always. */
  grinHP = Math.max(0, grinHP - dmgS);
  var hG = safe(function () { return api.getHealth(grinMesh); });
  if (hG != null && hG > 0 && hG < grinHP) grinHP = hG;
  safe(function () { api.setHealth(grinMesh, grinHP, p); });
  soundTry(p, ["hit1", "ZombieHurt2"], 0.7, 1.15);
  fxTint(p, [0.35, 0, 0, 0.18], 160);
  grinFlashT = now() + 170;
  safe(function () { api.setTargetedPlayerSettingForEveryone(grinMesh,
    "overlayColour", "#fff0e8", true); });
  /* IT FIGHTS BACK (user #12): getting hit yanks it out of watching */
  if (grinStateNow === "watching" || grinStateNow === "freeze")
    grinSetStateNow("burst");
  grinHits++;
  scareTokens(p, 2, grinHits % 5 !== 0);
  if (fang && Math.random() < 0.22) tauntSend(p, "it felt that.", ICONS.kill);
}
onPlayerClick = function (p, wasAltClick, x, y, z, block, targetEId) {
  if (wasAltClick || !grinMesh) return;
  if (targetEId && targetEId !== grinMesh) return;
  /* MOBILE BELT (user: "cant seem to hit the entity") — taps can come
   * through with no target id; a grin close AND in your face still
   * gets hit. */
  if (!targetEId) {
    var gq = safe(function () { return api.getPosition(grinMesh); });
    var pq = playerPos(p);
    if (!gq || !pq) return;
    var dq = Math.sqrt((gq[0] - pq[0]) * (gq[0] - pq[0]) +
      (gq[1] - pq[1]) * (gq[1] - pq[1]) + (gq[2] - pq[2]) * (gq[2] - pq[2]));
    if (dq > 4.2) return;
    var fq = safe(function () { return api.getPlayerFacingInfo(p); });
    if (fq && fq.dir) {
      var uxQ = gq[0] - pq[0], uzQ = gq[2] - pq[2];
      var ulQ = Math.sqrt(uxQ * uxQ + uzQ * uzQ) || 1;
      if ((uxQ * fq.dir[0] + uzQ * fq.dir[2]) / ulQ < 0.35) return;
    }
  }
  grinStrike(p);
};
/* Engine melee on entities — swings land too: the engine never
 * damages this mesh itself, so the strike is ours. */
var mirrorNullAt = 0;
function mirrorExchange(p, dmgX) {
  /* one exchange per swing (300ms) + a Null line at most every1.1s */
  var tMr = now();
  if (tMr - (hallu.mHitAt || 0) < 300) return;
  hallu.mHitAt = tMr;
  if (tMr - (mirrorNullAt || 0) > 1100) {
    mirrorNullAt = tMr;
    var linesM = ["you're hitting yourself.", "it's you in there.",
      "same face. same hands.", "the mirror doesn't bruise. you do.",
      "why are you hitting yourself?"];
    safe(function () { api.broadcastMessage("Null: " +
      linesM[Math.floor(Math.random() * linesM.length)], { color: "#ff2b2b" }); });
  }
  armorDamage(p, dmgX);
  fxTint(p, [0.5, 0.03, 0.03, 0.3], 260);
  soundTry(p, ["hit1", "ZombieHurt2"]);
  safe(function () { api.setClientOption(p, "overlayColour", "#ffe8e8"); });
  fxTestAt(140, function () {
    safe(function () { api.setClientOption(p, "overlayColour", null); });
  });
}
onPlayerDamagingMeshEntity = function (p, eId, damageDealt, withItem) {
  if (!eId) return;
  if (grinMesh && eId === grinMesh) { grinStrike(p); return; }
  /* THE MIRROR (user #5): you hit your copy — it costs YOU the same
   * damage, routed through armor like everything else. */
  if (typeof hallu !== "undefined" && hallu && hallu.kind === "mirror" &&
      hallu.mesh && eId === hallu.mesh) {
    mirrorExchange(p, damageDealt || 62);          // iron sword default
    return;
  }
};
/* the mirror shatters if the engine reports it broken — clean end */
onPlayerBreakMeshEntity = function (p, eId) {
  if (typeof hallu !== "undefined" && hallu && hallu.kind === "mirror" &&
      hallu.mesh && eId === hallu.mesh) {
    fxTint(p, [0.8, 0.8, 0.9, 0.5], 250);
    soundTry(p, ["hauntedHorrorImpact"]);
    halluEnd();
  }
};
/* ARROWS (user: "cant shoot the entity") — the engine never reports
 * ranged damage on this mesh, so a collision with a projectile IS the
 * hit. damage tier reads from the shooter's held bow. */
var lastBowAt = {};   // player -> t of last bow release (arrow credit)
onEntityCollision = function (eId, otherEId) {
  /* R54 (#4): arrows land on the MIRROR too — and the grin's collider
   * already exists, so make the projectile test forgiving: the engine
   * doesn't always label projectile entities. */
  var proj = null, host = null;
  if (grinMesh) {
    if (otherEId === grinMesh && eId !== grinMesh) { proj = eId; host = grinMesh; }
    else if (eId === grinMesh && otherEId !== grinMesh) { proj = otherEId; host = grinMesh; }
  }
  var mirM = (!host && typeof hallu !== "undefined" && hallu &&
    hallu.kind === "mirror" && hallu.mesh) ? hallu.mesh : null;
  if (mirM) {
    if (eId === mirM && otherEId !== mirM) { proj = otherEId; host = mirM; }
    else if (otherEId === mirM && eId !== mirM) { proj = eId; host = mirM; }
  }
  if (!host || !proj) return;
  var tE = safe(function () { return api.getEntityType(proj); }) || "";
  var isProj = /arrow|projectile|bolt|throwable|shot|bullet|dart|shuriken/i.test(tE);
  if (!isProj) {
    /* untyped = thrown thing; typed players/meshes/drops just bump */
    var idsC = safe(function () { return api.getPlayerIds(); }) || [];
    if (idsC.indexOf(proj) >= 0) return;
    if (/person|box/i.test(tE)) return;
    if (/item|drop|coin/i.test(tE)) return;
    if (tE) return;
    isProj = true;
  }
  if (host === mirM) {
    if (typeof hallu !== "undefined" && hallu) mirrorExchange(hallu.p, 30);
    return;
  }
  /* credit the SHOOTER when we know who just fired (bow finish-charge),
   * not whoever happens to stand closest to the boss */
  var sp2 = null, ageBest = 2500;
  for (var pB in lastBowAt) {
    var ageB = now() - lastBowAt[pB];
    if (ageB >= 0 && ageB < ageBest) { ageBest = ageB; sp2 = pB; }
  }
  if (!sp2) sp2 = nearestPlayer();
  if (sp2) grinStrike(sp2);
};
onPlayerFinishChargingItem = function (p, itemName) {
  if (itemName && /bow/i.test(itemName)) lastBowAt[p] = now();
};
/* R54 (#3): a player's hit must never read as "the entity killed you" —
 * remember the most recent PvP damage per victim. */
var lastPvpHitAt = {};
onPlayerDamagingOtherPlayer = function (attackingPlayer, damagedPlayer) {
  if (damagedPlayer) lastPvpHitAt[damagedPlayer] = now();
};
/* BONE CHARM — cheats death once, then breaks (S2-relic / shop). */
onAttemptKillPlayer = function (p, attackingLifeform) {
  /* MID-SCREEN HITS (user: "make sure i dont die before the screen is
   * complete"): while the screen owns the player every later kill is
   * held — top the health back up and PREVENT until the countdown ends
   * and WE bring them back (user: "respawning in 3s, 2s, 1s"). */
  if (dsDeathPending[p]) {
    if (dsLethalAt[p] && now() >= dsLethalAt[p]) {
      /* the screen is over — hand the kill to the ENGINE so BLOXD's own
       * death UI takes over (image-35: "You died! / Respawn in 4"). */
      delete dsDeathPending[p];
      delete dsLethalAt[p];
      return;
    }
    var hD2 = safe(function () { return api.getHealth(p); }) || 0;
    if (hD2 < 30)
      safe(function () { api.applyHealthChange(p, 30 - hD2 + 5, undefined, false); });
    return "preventDeath";
  }
  var tCH = now();
  var willLive = (tCH - charmAt >= 4000) &&
    (hasCustomItem(p, "Bone Charm") || hasCustomItem(p, "Totem"));
  if (!willLive) {
    /* R54 FLASHY = ENTITY ONLY (user: "only when ure killed by entity…
     * not on normal kills by like player"): everyone else gets the plain
     * native death screen + the auto-respawn bar. The corpse still drops
     * either way — and cleans itself up again in60s (#2). */
    var byEntity = (!!attackingLifeform && attackingLifeform === grinMesh) ||
      (!attackingLifeform && (now() - grinDamageAt < 4000) &&
       grinDamageAt >= (lastPvpHitAt[p] || 0));
    deathCorpse(p);
    if (!byEntity) return;
    /* PRE-DEATH SCREEN (user: "BEFORE i die, not after") — plays while
     * you are still alive; the countdown then brings you straight back. */
    dsDeathPending[p] = 1;
    dsLethalAt[p] = now() + 3200;   // when the engine may take over
    if (byEntity && lastDeathSpot) {
      deathRecord.push([lastDeathSpot[0], lastDeathSpot[1], lastDeathSpot[2], now()]);
      if (deathRecord.length > 40) deathRecord.shift();
    }
    runDeathScreen(p, {
      duration: 3200,
      phrase: byEntity ? "ITS ALL YOUR FAULT" : dsPick(DEATH_PHRASES),
      noJolts: true, noRestore: true,
      scene: byEntity, tps: byEntity });
    safe(function () { api.setClientOption(p, "invincible", true); });
    /* HAND OFF (user #2 + image-35): our screen plays while we hold the
     * death; at its end the blow lands and BLOXD's own death UI takes
     * over — native "You died! / Respawn in 4", native respawn. */
    fxTestAt(3200, function () {
      if (!dsDeathPending[p]) return;
      safe(function () { api.setClientOption(p, "invincible", false); });
      safe(function () { api.applyHealthChange(p, -99999,
        (byEntity && grinMesh) ? grinMesh : undefined, true); });
    });
    return "preventDeath";
  }
  charmAt = tCH;
  var spentC = hasCustomItem(p, "Totem") ? "Totem" : "Bone Charm";
  if (spentC === "Totem") takeCustomItem(p, "Totem");
  else takeCustomItem(p, "Bone Charm");
  safe(function () { api.applyHealthChange(p, 35, undefined, false); });
  safe(function () { api.shakePlayerCamera(p, 0.45, 600); });
  fxTint(p, [1, 0.9, 0.6, 0.55], 700);
  soundTry(p, ["ominousBellHit", "hauntedHorrorImpact"], 1.0, 0.9);
  dlg(p, spentC === "Totem" ? "the bell rang. you're still here." :
    "the charm broke.", 5000, "dark", true);
  tauntSend(p, spentC + " spent \u2014 you live.", ICONS.kill);
  var nmC = safe(function () { return api.getEntityName(p); }) || "someone";
  safe(function () { api.addCustomKillfeedMessage(
    { name: spentC.toUpperCase(), colour: "#ffd27a" },
    { name: nmC, colour: "#7ef29b" }, "Compass"); });
  return "preventDeath";
};
/* coins can't be charged (throw windup) or crafted away */
onPlayerStartChargingItem = function (p, itemName) {
  if ((itemName === "Pebble" || itemName === "Gold Coin") &&
      heldDisplay(p) === "Scare Coin") return "preventCharge";
};
onPlayerAttemptCraft = function (p, itemName, idx, recipe) {
  try {
    if (recipe && (JSON.stringify(recipe).indexOf('"Pebble"') >= 0 ||
        JSON.stringify(recipe).indexOf('"Gold Coin"') >= 0) &&
        tokenCount(p) > 0) {
      tauntSend(p, "the coins won't craft.", ICONS.event);
      return "preventCraft";
    }
  } catch (e) {}
};
onPlayerUsedThrowable = function (p, nm) {
  if ((nm === "Pebble" || nm === "Gold Coin") &&
      heldDisplay(p) === "Scare Coin") return "preventThrow";
};
onPlayerAttemptAltAction = function (p) {
  /* HOLD A COIN + right-click = THE VENDOR (no commands, user). */
  if (heldDisplay(p) === "Scare Coin") {
    vendorOpen(p);
    safe(function () { api.openShop(p, false, VENDOR_CAT); });
    return "preventAction";
  }
  if (!flashlightHeld(p)) return;
  flashlightStatus(p);
  return "preventAction";
};

onRespawnRequest = function (p) {
  endDeathScreen(p, false);
  delete dsDeathPending[p];
  delete dsLethalAt[p];
  /* a mid-countdown engine respawn must not leave our count text */
  safe(function () { api.setClientOptionToDefault(p, "middleTextUpper"); });
  directorReset(p);
  if (lastDeathSpot) {
    lastDeathSpot = null;
    fxTestAt(2500, function () {
      safe(function () {
        api.broadcastMessage("your body is still where you left it.");
      });
    });
  }
  if (hallu && hallu.p === p) safe(function () { halluEnd(); });
  var s = players[p];
  if (s) {
    s.hits = 0;
    s.deaths = (s.deaths || 0) + 1;
    lightApply(p);
    if (s.safePos) {
      var pos = s.safePos;
      return [pos[0], pos[1] + 1, pos[2]];
    }
  }
  return undefined;
};

onPlayerBoughtShopItem = function (p, categoryKey, itemKey, item, userInput) {
  if (categoryKey === VENDOR_CAT) { vendorBought(p, itemKey); return; }
  if (categoryKey === KIT_CAT) {
    if (itemKey === "k_spawn") {
      /* FREE SHOP (user #10): release the entity yourself — but it
       * needs a15-minute break after every visit. */
      if (grinMesh) { tauntSend(p, "it's already hunting.", ICONS.event); return; }
      if (kitCd[p] && kitCd[p].k_spawn > now()) {
        tauntSend(p, "it's resting — " + kitMMSS(kitCd[p].k_spawn - now()) + " left.",
          ICONS.event);
        return;
      }
      var okSpawn = grinSpawn();
      if (!okSpawn) { tauntSend(p, "not now — it can't come.", ICONS.event); return; }
      if (!kitCd[p]) kitCd[p] = {};
      kitCd[p].k_spawn = now() + 900000;
      safe(function () { kitRegister(p); });
      tauntSend(p, "released — quiet for 15:00.", ICONS.kill);
      return;
    }
    var kitG = { k_torch: ["Torch", 8], k_bread: ["Bread", 4],
      k_pick: ["Wood Pickaxe", 1], k_bow: ["Wood Bow", 1],
      k_wool: ["Maple Log", 4] }[itemKey];
    if (kitG && !giveItemSafe(p, kitG[0], kitG[1])) {
      tauntSend(p, "no room in your bag.", ICONS.kill);
      return;   /* don't start the cooldown for a kit that never landed */
    }
    if (!kitCd[p]) kitCd[p] = {};
    kitCd[p][itemKey] = now() + 120000;
    safe(function () { kitRegister(p); });
    tauntSend(p, "restocked in 2:00.", ICONS.event);
    return;
  }
  if (categoryKey !== ADMIN_CAT) return;
  safe(function () { adminBought(p, categoryKey, itemKey, item, userInput); });
};

playerCommand = function (p, cmd) {
  var c = (cmd || "").trim().toLowerCase();
  /* dev harness only (user: "no /commands" for players — vendor is
   * now hold-coin + right-click, fog runs itself, light = alt key) */
  if (c === "grin") { grinSpawn(); return true; }
  if (c === "grinoff") { grinDespawn(); return true; }
  if (c === "admin") { adminOpen(p); return true; }
  return false;
};

var ENT_REPLY_N = 0, entReplyAt = {};
var DS_WHISPERS = ["it counts your blinks.", "your name sounds borrowed.",
  "don't look behind you.", "the fog is patient.", "someone is using your face.",
  "you stopped here before.", "it knows the way home.", "the copies remember."];
var ENT_HI = ["you say hello like it can hear you.", "hello, %n. it can.",
  "wave all you want — it counts waves."];
var ENT_NAME = ["you know my name now.", "careful, %n — it knows yours too.",
  "say it again. it rewards repetition."];
var ENT_SMILE = ["it's always smiling.", "teeth are just smiles that stayed.",
  "it smiled before you were born, %n."];
var ENT_HELP = ["nobody is coming.", "help is a word it likes to hear",
  "the help that's coming is it, %n."];
var ENT_STOP = ["stop is not in its vocabulary.", "it doesn't stop — you do.",
  "%n, you're the one who should stop."];
var ENT_FRIEND = ["friend is a temporary state here.", "it had a friend once.",
  "you can be its friend for four seconds, %n."];
var ENT_WHERE = ["behind. always behind.", "closer than the fog.",
  "count the trees — one moved, %n."];
var ENT_Q = ["it answers questions with more questions.",
  "why do you think it's listening, %n?", "the answer is behind you."];
/* THE ENTITY ANSWERS CHAT (user #8): say certain things and it
 * replies DIRECTLY to you, in red, as Null — with a cooldown. */
function entityReplyCheck(p, msg) {
  var mR = (msg || "").toLowerCase();
  if (!mR || mR.length > 160) return;
  if (now() < (entReplyAt[p] || 0)) return;
  var nmR = safe(function () { return api.getEntityName(p); }) || "you";
  var pool = null;
  if (/\b(hi|hello|hey|yo|hola)\b/.test(mR)) pool = ENT_HI;
  else if (mR.indexOf("null") >= 0) pool = ENT_NAME;
  else if (/\b(grin|smile|teeth|grinning)\b/.test(mR)) pool = ENT_SMILE;
  else if (mR.indexOf("help") >= 0) pool = ENT_HELP;
  else if (/\b(stop|scared|afraid|please|sorry)\b/.test(mR)) pool = ENT_STOP;
  else if (mR.indexOf("friend") >= 0) pool = ENT_FRIEND;
  else if (/\b(where|behind|looking|see you)\b/.test(mR)) pool = ENT_WHERE;
  else if (/[?]|\b(who|what|why|when|how)\b/.test(mR)) pool = ENT_Q;
  if (!pool) return;
  entReplyAt[p] = now() + 20000;               // per-player cooldown
  ENT_REPLY_N++;
  var lineR = pool[(Math.random() * pool.length) | 0].split("%n").join(nmR);
  fxTestAt(700 + Math.random() * 1100, function () {
    safe(function () { api.broadcastMessage("Null: " + lineR, { color: "#ff5b5b" }); });
  });
}
onPlayerChat = function (p, msg, channel) {
  /* DEV TRIO via chat too (user: admin menu "doesn't exist"): the
   * command hook may never fire — handle it here, never broadcast. */
  var cmM = (msg || "").trim().toLowerCase();
  if (cmM === "admin" || cmM === "grin" || cmM === "grinoff") {
    if (isAdmin(p)) playerCommand(p, cmM);
    return false;
  }
  /* R57: contract + brief commands — answered locally, never echoed. */
  if (cmM === "!tasks" || cmM === "!objective") { ctList(p); return false; }
  if (cmM === "!brief") { delete onboarded[p]; briefJoin(p); return false; }
  /* Corruption window: original suppressed, garbled copy out. */
  if (now() < corruptUntil) {
    var sender = safe(function () { return api.getEntityName(p); }) || "Null";
    var garbled = garble(msg);
    /* deferred one frame: a message sent WHILE handling the chat is
     * attributed to the sender (profile frame). next tick = plain. */
    fxTestAt(0, function () {
      safe(function () { api.broadcastMessage(sender + ": " + garbled); });
    });
    return false;
  }
  entityReplyCheck(p, msg);   // the entity answers you (user #8)
  directorOnChat(p, msg, channel);
  /* MONOCHROME CHAT (user): engine-rendered messages carry rank
   * colours/badges — re-send EVERYTHING plain so real and fake
   * messages look identical. */
  var sender2 = safe(function () { return api.getEntityName(p); }) || "Null";
  /* deferred a frame (user: "indistinguishable from the fake ones") —
   * the engine attributes in-handler messages to the sender (frame). */
  fxTestAt(0, function () {
    safe(function () { api.broadcastMessage(sender2 + ": " + msg); });
  });
  return false;
};

var frame = 0;
tick = function () {
  frame++;
  safe(function () { fxFrames(); });
  safe(function () { dsTick(); });
  safe(function () { kitCdTick(); });
  /* rank effects creep back (user #4B) — re-plain every 30s */
  if (now() >= nameTagNextAt) {
    nameTagNextAt = now() + 30000;
    var idsNT = safe(function () { return api.getPlayerIds(); }) || [];
    for (var iNT = 0; iNT < idsNT.length; iNT++)
      (function (qNT) { safe(function () { plainNametag(qNT); }); })(idsNT[iNT]);
  }
  safe(function () { lightTick(frame); });
  safe(function () { blockJobTick(); });
  safe(function () { groundRetryTick(); });
  if (!grinMesh && grinRespawnAt && now() >= grinRespawnAt) {
    grinRespawnAt = 0;
    var rp = nearestPlayer();
    var buildMode = rp && players[rp] && players[rp].fogMode === "clear";
    var spawned = false;
    if (rp && !buildMode)
      spawned = !!safe(function () { return grinSpawn(); });
    /* NEVER STAYS DEAD (user #2): a skipped spawn re-arms the timer
     * instead of dropping it forever (clear fog, busy event, no target). */
    if (!spawned && !grinRespawnAt) grinRespawnAt = now() + 15000;
  }
  safe(function () { grinTick(frame); });
  safe(function () { signTick(); });
  safe(function () { directorTick(frame); });
  safe(function () { halluTick(frame); });
  safe(function () { halluScheduler(frame); });
  /* R57: fear engine · studio audio · scare director · contract */
  safe(function () { feTick(); });
  safe(function () { sndTick(); });
  safe(function () { scTick(); });
  safe(function () { ctTick(); });
};



