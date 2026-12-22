# MESH · TOOL · BOSS CATALOG

Every mesh, tool, and boss across the two worlds, with the code that defines them.

| Source | Lines | Contents |
|---|---|---|
| `PEEKABOO_M0_worldcode.js` | 7,415 | main horror world — gallery meshes, vendor, kit, the Grin, hallu events |
| `STAG_TEST_WORLD.js` | 1,653 | standalone stag world — the Stag, aurora curtains, 🧪 STAG LAB |

> Line numbers refer to the current snapshot and shift after patches — grep for the
> function/variable names instead. Snippets are verbatim (trimmed with `…` only where noted).

---

## 1 · MESHES

### 1.1 The Five Pasted Meshes — MESH GALLERY (user-uploaded)

The pasted mesh set, adapted to spawn-at-coords (`PEEKABOO` L5285+). Each builder
registers its ids in `galleryMeshes` via `galleryPlace`. Spawnable from the admin
panel (`gal_*` tiles → `gallerySpawn(kind, p)`, L5726) and reused by the Grin and
the hallu events.

| # | Kind | Builder | Line | Form |
|---|---|---|---|---|
| 1 | `drift` | `buildDriftWraith(spot)` | 5287 | bare `skin_6`, `eyes_13` + **drift** particle emitter on `TorsoNode` |
| 2 | `smoke` | `buildSmokeStalker(spot)` | 5324 | `skin_12`, `eyes_14` + smoke emitter on `TorsoNode` |
| 3 | `red` | `buildRedSpecter(spot)` | 5364 | **two** Persons: full fit (`skin_12, hat_39, body_51, legs_35, shoes_14`) + floating `head_27`/`back_15` echo; red emissive box on torso |
| 4 | `ghoul` | `buildGhoul(spot)` | 5488 | **two** Persons: `skin_1_3` + `back_11` echo; lime `#7cfc00` overlay on the echo |
| 5 | `white` | `buildWhiteWraith(spot)` | 5583 | **two** Persons: `skin_0`, `eyes_6_2`; **white** emissive box on torso (the only pure-white emissive in the codebase) |

**Drift Wraith (code):**
```js
function buildDriftWraith(spot) {
  var v = safe(function () { return api.attemptCreateMeshEntity("Person", {
    textures: { back: "back_none", skin: "skin_6", legs: "legs_none", body: "body_none",
      head: "head_none", shoes: "shoes_none", hat: "hat_none", eyes: "eyes_13" }
  }, (spot && spot.name) || "", (spot && spot.physics) || undefined); });
  if (!v) return false;
  galleryPlace(v, spot);
  safe(function () { api.updateEntityNodeMeshAttachment(v, "TorsoNode", "ParticleEmitter", {
    texture: "drift", emitRate: 50, width: 0.8, height: 1.2, depth: 0.5,
    minLifeTime: 2, maxLifeTime: 2.5, minEmitPower: 0.3, maxEmitPower: 0.8, …
  }); });
  galleryStalk(v);
  return true;
}
```

**Red Specter skins (code):**
```js
function buildRedSpecter(spot) {
  var SKIN  = { skin: "skin_12", hat: "hat_39", head: "head_none",
    eyebrows: "eyebrows_none", eyes: "eyes_13", body: "body_51",
    back: "back_none", legs: "legs_35", shoes: "shoes_14" };
  var SKIN1 = { back: "back_15", skin: "skin_none", legs: "legs_none",
    body: "body_none", head: "head_27", shoes: "shoes_none",
    hat: "hat_39", eyes: "eyes_13", eyebrows: "eyebrows_none" };
  var v = safe(function () { return api.attemptCreateMeshEntity("Person", { size: 1, textures: SKIN }); });
  var o = safe(function () { return api.attemptCreateMeshEntity("Person", { size: 1, textures: SKIN1 }); });
  …
  safe(function () { api.updateEntityNodeMeshAttachment(v, "TorsoNode", "Box", {
    width: -0.6, height: -0.6, depth: -0.6,
    diffuseColor: [0, 0, 0], emissiveColor: [255, 0, 0], backFaceCulling: true
  }); });
```

**Ghoul echo (code):**
```js
function buildGhoul(spot) {
  var v = … textures: { skin: "skin_1_3", eyes: "eyes_none", … };
  var o = … textures: { back: "back_11", … };
  galleryPlace(v, spot); galleryPlace(o, spot);
  safe(function () { api.setTargetedPlayerSettingForEveryone(o, "overlayColour", "#7cfc00", true); });
```

**Spawn dispatcher (code):**
```js
function gallerySpawn(kind, p) {            // L5726
  var spot = gallerySpot(p);
  if (!spot) return false;
  galleryClear();
  var ok = false;
  if (kind === "drift")  ok = buildDriftWraith(spot);
  else if (kind === "smoke") ok = buildSmokeStalker(spot);
  else if (kind === "red")   ok = buildRedSpecter(spot);
  else if (kind === "ghoul") ok = buildGhoul(spot);
  else if (kind === "white") ok = buildWhiteWraith(spot);
  return ok;
}
// admin panel tiles:  gal_drift · gal_smoke · gal_red · gal_ghoul   (L6267 gmap)
```

**Gallery helpers:** `galleryClear()` (5183) · `gallerySpot(p)` (5190) ·
`galleryPlace(m, spot)` (5218) · `galleryIdle(m)` breathing sway (5230) ·
`galleryStalk(m)` turn-to-player (5261) · `galleryAnim(mode)` (5661).

### 1.2 Clone & Corpse meshes

| Mesh | Line | What |
|---|---|---|
| `spawnClone(at, p, name, sz)` | 1969 | still "player" with the **exact cosmetics of p**, engine nametag = their name, physics body for arrows |
| `buildCorpse(bX,bY,bZ,face,entity,srcP)` | 2573 | `Person` `pose:"sleeping"`; entity deaths use `skin_6`/`eyes_13` at size 1.15, player deaths keep the victim's skin |

```js
function spawnClone(at, p, name, sz) {          // L1969
  var body = safe(function () { return api.attemptCreateMeshEntity("Person", {
    size: sz || 1.0, pose: "standing",
    textures: p ? playerCosmetics(p) : { skin: "skin_0_0", … }
  }, name || "", { doPhysics: true, collidesEntities: true, collideBits: 1, collideMask: 1,
                   widthExpandAmt: 0.5, heightExpandAmt: 1.0 }); });
```

### 1.3 FX meshes (tiny Boxes + nametag text / emissive props)

| Mesh | Line | What |
|---|---|---|
| Creep-text pin | 124 | `0.02³` black Box, `nameTagInfo` red `#ff5555` floating line |
| Sign text fallback | 1576 | same trick pinned on `Noticeboard Standing` signs |
| Corpse line | 2502 | floating `#e7dfc8` line above a body ("a line on them, creepy") |
| Cavern signs | 2768 | noticeboard + text entity per tunnel spot (leak-fixed patch27: tracked & deleted) |
| Trip orbs | 3219 | 3 emissive Boxes `0.22³` — pink `[255,60,160]`, teal `[80,255,200]`, yellow `[255,220,80]` (hallu `lsd`) |
| Blood trail | 4081 | 7 emissive Boxes `0.34×0.05×0.34`, red `[90,0,0]`/`[60,0,0]` leading to the silhouette (hallu `silhouette`) |

### 1.4 STAG_TEST_WORLD meshes

**The Stag —93 Boxes** (spawn `spawnPatronus`, mist→form over1.5s, dissolve into motes):

| Assembly | Parts | Notes |
|---|---|---|
| Body barrel: `chest, withers, ribs, flank, rump, belly, shoulder, haunch` | 8 | fuller V2 build, `C_BODY #cce4fd` on `E_BODY` |
| Aura shell + heart | 2 | translucent mist shell; glowing heart core |
| Tail | 2 | fluffy (0.21 → 0.14) |
| Neck + ruff | 5 | thick neck, mist ruff + lavender ruff |
| Mane crest | 3 | `mane1-3` riding the neck curve |
| Head: `skull, muzzle, jaw, earL, earR, eyeL, eyeR` | 7 | bigger skull, eyes `#ebf5ff` emissive |
| Antlers | 18 | **9 tines per side** (main beam → brow → trez → crown → a5 tip → bez2) |
| Legs | 20 | 4 × `cap, s1, s2, s3, hoof` — FK-driven, tapered, run/fly pose blends |
| Ribbons / sparks / hoof prints / halo / trail | 10+4+4+4+6 | aura layer (pulse `0.8+0.2·sin`), emitters |

Palette (silvery-blue only, no pure white): `C_CORE [215,236,255]` · `E_CORE [186,224,255]` ·
`C_BODY [204,228,253]` · `E_BODY [162,210,252]` · `C_LIMB [184,218,251]` ·
`C_ANT [214,232,252]` · `C_TIP [225,240,255]` · `C_MIST [176,216,255]` · `C_LAV [190,186,252]`.

| Other stag-world mesh/asset | What |
|---|---|
| **Carried light** | invisible block `Invisible Light Blue Light` placed at the chest each move — the stag *illuminates*; `isAir` ignores its own light cell |
| **Aurora curtains ×8** | huge emissive Boxes (`34-66 × 2.2-5.2 × 5-9`) hung `SCENE.y+26…+41`, opacity0 until the aurora, drift + pulse, painted through `EVT_AURORA_RGB` |
| **Snow** | `playParticleEffect { texture: "snowflake", … }` around the player during the scene |
| Scene blocks | snow floor 27×27 + drift lumps +8 pine trees (`Pine Log`/`Pine Leaves`) at `420,88,-360` |

---

## 2 · TOOLS

### 2.1 Vendor stall — `peekaboo_vendor` (L5790, prices L5747)

| Key | Tool | Price (scare tokens) |
|---|---|---|
| `v_arrows` | Arrow ×10 | 15 |
| `v_ibow` | Iron Bow | 40 |
| `v_isword` | Iron Sword | 40 |
| `v_iarmor` | Iron Set (5-piece) | 120 |
| `v_pspeed` | Permanent Speed I | 600 |
| `v_totem` | **Choir Bell (Totem)** — save once | 200 |
| `v_pregen` | Permanent Regen I | 1000 |
| `v_diamond` | Diamond Set (bow+sword+armor) | 800 |
| `v_nvsoup` | Night Vision Soup | 80 |
| `v_m1911` | **M1911 +25 Ammo** | 1600 |
| `v_adminpanel` | Admin Panel (the panel itself) | 45000 |

```js
var VENDOR_PRICES = { v_arrows: 15, v_ibow: 40, v_isword: 40,
  v_iarmor: 120, v_pspeed: 600, v_totem: 200, v_pregen: 1000,
  v_diamond: 800, v_nvsoup: 80, v_info: 0,
  v_m1911: 1600, v_adminpanel: 45000};
// L5936: else if (itemKey === "v_m1911") { giveItemSafe(p, "M1911", 1); … "M1911 + 25 Ammo" }
```

### 2.2 Rations kit — `peekaboo_supplies` (L5831, free, some on cooldown)

| Key | Tool | Note |
|---|---|---|
| `k_torch` | Torch | "it burns while you walk." |
| `k_bread` | Stale Bread | "eat. dont ask what's in it." |
| `k_pick` | Old Pickaxe | "digs. mostly." |
| `k_bow` | Wood Bow | "keep your distance." |
| `k_wool` | Logs ×4 | "build something small." |
| `k_spawn` | **Spawn Entity (Bone)** | releases the Grin —15:00 cooldown |

```js
// k_spawn — L7254: release the entity yourself
if (grinMesh) { tauntSend(p, "it's already hunting.", ICONS.event); return; }
if (kitCd[p] && kitCd[p].k_spawn > now()) { … "it's resting — " + kitMMSS(…) … return; }
var okSpawn = grinSpawn();
kitCd[p].k_spawn = now() + 900000;              //15 min
tauntSend(p, "released — quiet for 15:00.", ICONS.kill);
```

### 2.3 Special items with effects

| Item | Effect | Where |
|---|---|---|
| **Bone Charm** | cheats death once, then breaks | `onAttemptKillPlayer` L7137 |
| **Totem** (Choir Bell) | same save, +35 hp, "the bell rang. you're still here." | same |
| **Ashen Plate** | incoming damage ×0.8 (−20%) | L1215, L1937 |
| **Flashlight** + **Mining Helmet** | auto-given on mine entry | L458-462 |
| **Gold Coin** | currency for the stall | `tokenCount` |

```js
// the death-save (L7137)
var tCH = now();
var willLive = (tCH - charmAt >= 4000) &&
  (hasCustomItem(p, "Bone Charm") || hasCustomItem(p, "Totem"));
if (!willLive) { …hand the kill to the engine… return; }
charmAt = tCH;
var spentC = hasCustomItem(p, "Totem") ? "Totem" : "Bone Charm";
if (spentC === "Totem") takeCustomItem(p, "Totem"); else takeCustomItem(p, "Bone Charm");
safe(function () { api.applyHealthChange(p, 35, undefined, false); });
safe(function () { api.shakePlayerCamera(p, 0.45, 600); });
fxTint(p, [1, 0.9, 0.6, 0.55], 700);
dlg(p, spentC === "Totem" ? "the bell rang. you're still here." : "the charm broke.", …);

// Ashen Plate (L1215)
if (hasCustomItem(p, "Ashen Plate")) dmg = Math.max(1, Math.round(dmg * 0.8));
```

### 2.4 🧪 STAG LAB tools — `stag_lab` in `STAG_TEST_WORLD.js` (18 tiles)

| Tile | Does |
|---|---|
| ☄ Summon — From The Sky | cartoon swoop-in entrance (default) |
| 🌱 Gentle Ground | forms on the ground beside you |
| ■ Despawn / ✦ Dissolve | remove / fade into motes over1.2s |
| ⚙ Mode | dropdown: beside (2.5 m companion) · wander |
| 🐴 Gait | dropdown: walk · run (bounding gallop) · fly (airborne) |
| ⇣ Come Here | moves it right next to you (cancels entrance) |
| 🌫 Re-form | replays mist→body condensation |
| ✨ Glow Pulse | dropdown on/off — aura breathing |
| 🌑 Deepest Dark / 🌕 Restore Light | deep-fog values ↔ defaults |
| 🦌 Full Sequence | sky swoop → run → walk → dissolve showcase |
| ✦ THE SCENE | the whole ~22 s save event (also `!notyet`) |

Opened with `!admin` (same panel system as PEEKABOO: `shopTile`/`adminAck`/
`adminInit`/`adminBought`/`onPlayerBoughtShopItem` dispatch).

---

## 3 · BOSSES & ENTITIES

### 3.1 THE GRIN — "Null" (the main boss, `PEEKABOO` L836+)

Built **from your pasted meshes**: `grinStage1 = Smoke Stalker (1000 hp)`,
`grinStage 2 = Drift Wraith (3000 hp)` — user's order.

```js
var grinMesh = null;
var grinStage = 1;        //1 = Smoke Stalker,2 = Drift Wraith (user's order)

// spawn — grinSpawn() L913
grinHome = [Math.floor(at[0]) + 8, Math.floor(at[1]), Math.floor(at[2]) - 8];
galleryClear();
var spot = { at: grinHome, face: …, name: "Null",
  physics: { doPhysics: true, collidesEntities: true, collideBits: 1, collideMask: 1,
             widthExpandAmt: 0.5, heightExpandAmt: 1.0 } };   // collider so bows land
var built = grinStage === 2 ? buildDriftWraith(spot) : buildSmokeStalker(spot);
grinMesh = galleryMeshes[0];
galleryMeshes = [];                 // it belongs to the hunt now

// health + bar (L913+)
grinHealthMax = grinStage === 2 ? 3000 : 1000;   // user's numbers
api.setHealth(grinMesh, grinHP, undefined, true);
api.setTargetedPlayerSettingForEveryone(grinMesh, "nameTagInfo", {
  content: [{ str: "Null", style: { color: "#e7dfc8" } }],
  healthbar: { display: "always", backgroundColour: "#101218", foregroundColour: "#ff3b3b" }
}, true);
grinRogue = Math.random() < 0.18 ? 1 : 0;        //18%: it snaps,26s
```

**Combat constants (L858):**
```js
var BURST_EVERY = 1100;   var FREEZE_RANGE = 18;
var COMMIT_RANGE = 8;     var COMMIT_MS = 2200;
var KILL_RANGE = 2.4;     var HITS_TO_KILL = 3;
```
Also: pull-grapple (`grinPullAt`, drags you in at3.2-7 m), stare-vanish + dash streak,
snowman chip damage (`grinBarChip`), damage carries across same-stage respawns,
`registerGrin(...)` exposes state/distance to other systems. Spawned by `k_spawn`
(Bone) or auto-timer `grinRespawnAt`.

### 3.2 Hallucination events — `HALLU_WEIGHTS` (L3626)

| Event | Wt | Entity | What |
|---|---|---|---|
| `jump` | 34 | — | jumpscare tinchip (−1 hp /4 hits, never fatal) |
| `silhouette` | 25 | blood trail ×7 + distant figure | it stands at the trail's end |
| `corrupt` | 20 | — | world corruption |
| `clone` | 15 | clone swarm | see below |
| `empty` / `sink` | 15 | — | emptiness / floor-sink |
| `cavern` | 14 | signs + text entities | tunnel system |
| `mimic` | 14 | clone | friendly copy that chats **in your name** (`MIMIC_CHAT` L2840) |
| `inv` / `lsd` / `dive` / `rotate` / `blink` |12-14 | trip orbs (lsd) | invulnerability, colour orbs, dive, world-rotate, blink |
| **`mirror`** | 13 | `spawnClone` | **Mirror You** — below |
| **`watchers`** | 13 | pasted meshes ×6 | **The Watchers** — below |
| **`rot`** | 13 | clone + block edits | **The Rot** — below |
| **`doppel`** | 13 | `spawnClone` | **Doppelganger** — below |

**Mirror You (L3308):**
```js
/* an exact copy stands at your side and puppets you in REAL TIME */
var mir = spawnClone([msx + 0.5, msy, msz + 0.5], p, "");
galleryIdle(mir);                       // breathing sway
api.setTargetedPlayerSettingForEveryone(mir, "canAttack", true, true);  // hittable
dlg(p, "it copies everything. even this.", 5000, "dark");
// mirrorExchange(p, dmgX) L7022: you hit your copy — it costs YOU the same;
// arrows land on the mirror too (R54 #4)
```

**The Watchers (L3338):**
```js
/* HIS four approved forms standing in a ring, each wearing someone's NAME */
var wforms = [buildDriftWraith, buildSmokeStalker, buildRedSpecter, buildGhoul];
for (var wi = 0; wi < 6; wi++) {
  var wang = (wi / 6) * Math.PI * 2 + 0.4;         // ring, radius7
  … wname = other players' names, else "it" …
  wforms[wi % 4]({ at: […], face: … });             // nametags OFF — they watch
  hallu.watch.push({ ids: idsW, slot: [wx, wy, wz] });
}
// get close → they scatter; THE WARD ritual (L4871): you do NOT walk up to watchers
```

**The Rot (L3379):**
```js
/* a CORRUPTED COPY of your world — trees turn bare, YOUR copy is waiting */
api.setClientOption(p, "cameraTint", [0.05, 0.24, 0.06, 0.5]);
fxRoll(p, Math.PI, 15500, true);   // blink + world flip (R57d: blackout black-only, −50%)
var clnR = spawnClone([pos[0] + fx * 5, rY, pos[2] + fz * 5], p, "");
api.setEntityHeading(clnR, Math.atan2(fx, fz));    // facing AWAY — its back is to you
```

**Doppelganger (L3506):**
```js
/* YOUR exact copy sprints past — then your own voice says something wrong */
var cmD = spawnClone([dSx, dSy, dSz], p, "");
api.animateEntity(cmD, { animationDurationMs: 380, loop: true,
  nodeAnimations: { LegLeftMesh: { timeline: [{ timeFraction: 0, rotation: [0.7, 0, 0] }, …] } } });
hallu.dop = { x: dSx, y: dSy, z: dSz, dx: dDirX, dz: dDirZ, trav: 0, said: 0, stopAt: 0 };
```

**Clone Swarm (L152) — `buildCloneSwarm(p, R`:**
```js
for (var iS = 0; iS < 20; iS++) {                 //20 clones, ring r3.4-7
  var mS = spawnClone([sxS + 0.5, syS, szS + 0.5], p, "");
  … nametag OFF, galleryIdle …
  made.push({ m: mS, x: …, y: …, z: … });
}
R.swarm = made;
// R57c: clone jumpscare = tinchip −1 hp every4th hit, h>6 guard, never fatal
```

**Mimic (L2840):** friendly copy of you that chats in your name —
`MIMIC_CHAT = ["hey, wait up", "im over here btw", …]`, breaks character with
`"why do you look like me."` / `"gotcha."`

---

## Quick reference — grep anchors

```
buildDriftWraith · buildSmokeStalker · buildRedSpecter · buildGhoul · buildWhiteWraith
gallerySpawn · galleryPlace · galleryIdle · galleryStalk · spawnClone · buildCorpse
grinSpawn · grinStage · grinMesh · grinHealthMax · BURST_EVERY · registerGrin
HALLU_WEIGHTS · halluStart · mirrorExchange · buildCloneSwarm · MIMIC_CHAT
VENDOR_PRICES · vendorBought · kitRegister · k_spawn · hasCustomItem · charmAt
spawnPatronus · stagLightUpdate · auroraBands · evtStart · sceneBuild · adminBought
```
