/* ============================================================================
   MINE FOR UPGRADES  -  Bloxd.io WORLD CODE  (v18.0 - POLISHED & TUTORIAL)
   ----------------------------------------------------------------------------
   Key updates in this version:





Max cap levelling mining increase: raised to 500 blocks/level (was 400).



Fixed instamine bug on normal tools:





break speed properly resets immediately whenever switching off Spectral Staff.



Haste formula balanced so standard tools cannot accidentally instamine.



Fixed Spectral Staff drops for Stone (drops "Stone", not invalid "Cobblestone")
and all raw ores (Diamond, Moonstone, Raw Gold, Raw Iron, Coal, Lunite).



Best Contrast for Owner Tag:





Single clean gold crown icon (removed redundant duplicate crown emoji).



Radiant Gold [OWNER] tag with brilliant Electric Cyan username (#00FFFF)
giving the ultimate high-contrast visibility against green cosmetic skins!



Bulletproof Data Persistence:





Automatic data migration (Dig -> Haste).



Lightweight DB payload (< 350 bytes) prevents database size errors.



Instant boot reload for all active players on script updates.



Interactive New Player Tutorial:





Directional arrow guiding 1st-time players out of spawn to the RTP / Wild.



Guided step-by-step prompts: RTP -> Mine blocks to fill bar -> /menu to upgrade.



WORLD SHIFT: every hard-coded coordinate displaced by (+2, +1, -4) vs. the original build
 (spawn standing position is now 27.5, 2, 19.5).



RANKS: ... Immortal(1000) -> Ascendant(1500) -> Godly(2000) -> Admin(10000);
 hotbar colour follows rank via the inventoryColourOverride client option.



RTP / tutorial pointer is now always cleared after teleporting.
============================================================================ */

/* ------------------------------ CONFIG ---------------------------------- /
var BASE_BLOCKS              = 20;
var EXTRA_BLOCKS_PER_LVL     = 2;
var MAX_BLOCKS_PER_POINT     = Infinity; / Block limiter removed (no limit at all) */
var REFUND_KEEP              = 0.7;
var MAX_LEVEL                = 30;
var LB_REFRESH_TICKS         = 40;
var RTP_RADIUS               = 10000;
var RTP_COOLDOWN_MS          = 10000;
var UTILITY_TAB_KEY          = "classicGame:utilities";
var GAME_NAME                = "Mine = Power";
var LEAD_DEV                 = "L0ne_Surviv0r";

/* Player Limit (15 max per lobby) */
var MAX_PLAYERS              = 15;
var SOFT_PLAYERS             = 14;

/* Spawn & Explosives Protection (Spawn Block: 27.5, 1, 19.5 -> standing y+1 = 2.0) /
var SPAWN_PROTECT            = true;
var SPAWN_X                  = 27.5;
var SPAWN_Y                  = 2.0;
var SPAWN_Z                  = 19.5;
var SPAWN_RADIUS             = 20; / Covers spawn area and RTP block cleanly /
var EXPLOSIVE_PROTECT_RADIUS = 200; / 200 block radius disables all throwables/explosives */
var SPAWN_MIN_Y              = null;
var SPAWN_MAX_Y              = null;
var SPAWN_BYPASS             = ["L0ne_Surviv0r", "WOLF_PR"];
var ADMINS                   = ["L0ne_Surviv0r", "WOLF_PR"];
var HELPERS                  = ["MZrtal", "bloodyJester", "Red_Python"];

/* Whole Spawn Build Bounding Box: (60.75, 1, 29.75) to (-3.5, 34.5, -4.5) */
var SPAWN_BUILD_MIN_X        = -3.5;
var SPAWN_BUILD_MAX_X        = 60.75;
var SPAWN_BUILD_MIN_Y        = 1.0;
var SPAWN_BUILD_MAX_Y        = 34.5;
var SPAWN_BUILD_MIN_Z        = -4.5;
var SPAWN_BUILD_MAX_Z        = 29.75;

/* Starter Kit Code Block Position (Block: 24.5, 4, 16.5) - Accessible ONCE during tutorial */
var STARTER_KIT_X            = 24.5;
var STARTER_KIT_Y            = 3.0;
var STARTER_KIT_Z            = 16.5;

/* RTP Code Block Position (Block: 27.5, 6, 8.5 -> standing y+1 = 7.0) */
var RTP_BLOCK_X              = 27.5;
var RTP_BLOCK_Y              = 6.0;
var RTP_BLOCK_Z              = 8.5;

/* Pickaxe & Tool Multipliers (Serpentite is 1x + 3x3, Astral/Spectral Staff is 6x) */
var PICKAXE_MULT = {
"Amethist Pickaxe":   4,
"Amethite Pickaxe":   4,
"Magmasteel Pickaxe": 2,
"Spectral Staff":     6,
"Astral Staff":       6,
"Venom Drill":        1,
"Serpentite Pickaxe": 1
};

/* Real Bloxd Icons from ITEM_NAMES.txt & ICONS.md */
var STAT_ICONS = {
Health:     "Health",
Damage:     "Damage",
Speed:      "Speed",
JumpCount:  "Double Jump",
JumpHeight: "Jump Boost",
KnockBack:  "Horizontal Knockback Enchantment",
KnockUp:    "Vertical Knockback Enchantment",
Haste:      "Haste",
Defense:    "Defense Potion",
Regen:      "Regeneration Potion",
Curse:      "fa-solid fa-question"
};

/* Stats Configuration (Knockback/Knockup 4 pts & 50% nerf, Regen 3 lvls 45 pts each, cheeky 400 Lv Curse) */
var STATS = {
Health:     { cost: 2,   maxLv: 30, desc: "+10 Max HP per level (Base 20 HP)" },
Damage:     { cost: 2,   maxLv: 30, desc: "+1 True Damage & +15% damage per level" },
Speed:      { cost: 4,   maxLv: 30, desc: "+8% move speed per level" },
JumpCount:  { cost: 15,  maxLv: 30, desc: "+1 air jump per level" },
JumpHeight: { cost: 4,   maxLv: 30, desc: "+0.25 jump height per level" },
KnockBack:  { cost: 4,   maxLv: 30, desc: "punch targets further (cost 4 pts/lvl)" },
KnockUp:    { cost: 4,   maxLv: 30, desc: "launch targets upward (cost 4 pts/lvl)" },
Haste:      { cost: 4,   maxLv: 30, desc: "mine faster per level" },
Defense:    { cost: 5,   maxLv: 30, desc: "+2.5% damage resistance per level" },
Regen:      { cost: 45,  maxLv: 3,  desc: "Health regen (Max Lv 3, 45 pts each)" },
Curse:      { cost: 400, maxLv: 1,  minPlayerLevel: 400, desc: "I wonder what this could do...." }
};

var STAT_KEYS = ["Health", "Damage", "Speed", "JumpCount",
            "JumpHeight", "KnockBack", "KnockUp", "Haste", "Defense", "Regen"];

/* Rank System according to level (0, 10, 25, 50, 100, 250, 500, 1000, 1500, 2000, 10000)
color = rank text colour, inv = hotbar/inventory background colour (inventoryColourOverride) */
var RANKS = [
{ minLevel: 10000, name: "ADMIN",      color: "#FF4081", inv: "#FF4081", icon: "fa-solid fa-shield-halved" },
{ minLevel: 2000,  name: "GODLY",      color: "#FFD700", inv: "#FFC400", icon: "fa-solid fa-crown" },
{ minLevel: 1500,  name: "ASCENDANT",  color: "#1DE9B6", inv: "#00BFA5", icon: "fa-solid fa-star" },
{ minLevel: 1000,  name: "IMMORTAL",   color: "#FF1744", inv: "#D50000", icon: "Amethist Pickaxe" },
{ minLevel: 500,   name: "MYTHIC",     color: "#D500F9", inv: "#D500F9", icon: "Golem Pickaxe" },
{ minLevel: 250,   name: "CHAMPION",   color: "#FF9100", inv: "#EF6C00", icon: "Moonstone Pickaxe" },
{ minLevel: 100,   name: "MASTER",     color: "#AA00FF", inv: "#6A1B9A", icon: "Diamond Pickaxe" },
{ minLevel: 50,    name: "EXCAVATOR",  color: "#2979FF", inv: "#2962FF", icon: "Gold Pickaxe" },
{ minLevel: 25,    name: "PROSPECTOR", color: "#00E5FF", inv: "#0097A7", icon: "Iron Pickaxe" },
{ minLevel: 10,    name: "APPRENTICE", color: "#00E676", inv: "#2E9E5B", icon: "Stone Pickaxe" },
{ minLevel: 0,     name: "NOVICE",     color: "#B0BEC5", inv: "#78909C", icon: "Wood Pickaxe" }
];

/* Ore drops mapping for Spectral Staff */
var ORE_DROPS = {
"Coal Ore": "Coal",
"Iron Ore": "Raw Iron",
"Gold Ore": "Raw Gold",
"Diamond Ore": "Diamond",
"Moonstone Ore": "Moonstone",
"Lunite Ore": "Lunite",
"Stone": "Stone"
};

/* ------------------------------ STATE ----------------------------------- /
var P = {};
var placedByPlayer = {};
var sessionMinedCoords = {}; / In-memory only (never saved to DB to prevent argument too large) /
var tickCount = 0;
var rtpAt = {};
var lastMult = {};
var spawnMsgAt = {};
var restoringBlock = false;
var isBreakingArea = false;
var lastKnownHeldItem = {};
var tutArrowOn = {};   / player id -> true while tutorial arrows may be on screen /
var tutClearAt = {};   / player id -> timestamp for a delayed re-clear of tutorial arrows /
var victimBlindTimer = {}; / Victim ID -> expiry timestamp for 10s Blindness & Slowness II /
var victimFrozenTimer = {}; / Victim ID -> expiry timestamp for 5s Frozen Mist immobilization /
var mobFrozenTimer = {};
var lastFrozenMistShot = {};
var frozenMistProjectiles = {};
var isSpawningMultishot = false;
var homeCooldownUntil = {}; / Player ID -> timestamp for 5s home cooldown */
var cachedPlayerIds = [];
var lastPlayerIdsFetch = 0;

function safeGetPlayerIds() {
var now = getNow();
if (now - lastPlayerIdsFetch < 1000 && cachedPlayerIds.length > 0) {
return cachedPlayerIds;
}
try {
if (api.getPlayerIds) {
 var res = api.getPlayerIds();
 if (res && Array.isArray(res)) {
   cachedPlayerIds = res;
   lastPlayerIdsFetch = now;
   return cachedPlayerIds;
 }
}
} catch (eChunkThrottle) {}
if (cachedPlayerIds && cachedPlayerIds.length > 0) return cachedPlayerIds;
return Object.keys(P);
}

/* Safe client option helper */
function setOpt(id, opt, val) {
try { api.setClientOption(id, opt, val); } catch (e) {}
}

/* Safe timestamp helper */
function getNow() {
try { if (typeof Date !== "undefined" && Date.now) return Date.now(); } catch (e) {}
try { if (typeof api !== "undefined" && api.now) return api.now(); } catch (e2) {}
return 0;
}

function getTodayString() {
var ms = getNow();
return String(Math.floor(ms / 86400000));
}

function freshState() {
var lv = {};
for (var i = 0; i < STAT_KEYS.length; i++) lv[STAT_KEYS[i]] = 0;
lv.Curse = 0;
return {
pts: 0,
mined: 0,
prog: 0,
level: 1,
customRank: null,
auraActive: true,
auraUntil: 0,
auraType: "upgrade",
lv: lv,
homes: {},
dailyDay: getTodayString(),
dailySeconds: 0,
dailyWindow16h: get16hWindow(),
lastLobby: "",
lobbySwitchCooldownUntil: 0,
tutorialStep: 0,
hasCompletedTutorial: false,
hasClaimedStarterKit: false,
uiHidden: false,
graphicsMode: "High",
showStaffTitle: true,
showTitle: true,
lastMinedTime: 0,
miningStreakStartTime: 0,
isAfkWarning: false,
afkCountdown: 7
};
}

function st(id) {
if (!P[id]) P[id] = freshState();
return P[id];
}

function totalLv(id) {
var s = st(id), t = 0;
for (var i = 0; i < STAT_KEYS.length; i++) t += (s.lv[STAT_KEYS[i]] || 0);
return t;
}

function blocksForNextPoint(id) {
/* Block limiter removed - no limit at all */
return BASE_BLOCKS + (st(id).level - 1) * EXTRA_BLOCKS_PER_LVL;
}

/* --------------------------- STAFF & RANKS ------------------------------ */
var HELPERS = ["mzrtal", "bloodyjester", "red_python"];

function isOwner(id) {
var pName = (playerName(id) || "").toLowerCase();
if (pName === "l0ne_surviv0r") return true;
try {
if (api.ownerDbId && api.getPlayerDbId && api.getPlayerDbId(id) === api.ownerDbId) return true;
} catch (e) {}
return false;
}

function isHelper(id) {
var pName = (playerName(id) || "").toLowerCase();
for (var i = 0; i < HELPERS.length; i++) {
if (String(HELPERS[i]).toLowerCase() === pName) return true;
}
return false;
}

function getStaffTitle(id) {
if (isOwner(id)) {
return {
 name: "OWNER",
 color: "#FFD700",
 icon: "fa-solid fa-crown",
 prefix: "👑 [OWNER] ",
 subtitle: "⚡ SERVER OWNER & LEAD DEVELOPER ⚡",
 badgeColor: "#FFD700"
};
}
var pName = (playerName(id) || "").toLowerCase();
for (var a = 0; a < ADMINS.length; a++) {
if (String(ADMINS[a]).toLowerCase() === pName) {
 return {
   name: "ADMIN",
   color: "#FF3366",
   icon: "fa-solid fa-shield-halved",
   prefix: "🛡️ [ADMIN] ",
   subtitle: "⚡ SERVER ADMINISTRATOR ⚡",
   badgeColor: "#FF3366"
 };
}
}
if (isHelper(id)) {
return {
 name: "HELPER",
 color: "#00E5FF",
 icon: "fa-solid fa-hand-holding-heart",
 prefix: "💙 [HELPER] ",
 subtitle: "✨ COMMUNITY HELPER ✨",
 badgeColor: "#00E5FF"
};
}
return null;
}

function getNormalRankProgress(id, level) {
var s = st(id);
if (s && s.customRank) {
for (var k = 0; k < RANKS.length; k++) {
 if (RANKS[k].name === s.customRank) {
   var curR = RANKS[k];
   var nxtR = (k > 0) ? RANKS[k - 1] : null;
   return {
     current: curR,
     next: nxtR,
     progress: 1,
     needed: nxtR ? Math.max(0, nxtR.minLevel - level) : 0,
     span: 0,
     isOwner: false,
     isStaff: false
   };
 }
}
}

for (var i = 0; i < RANKS.length; i++) {
if (level >= RANKS[i].minLevel) {
 var cur = RANKS[i];
 var next = (i > 0) ? RANKS[i - 1] : null;
 var curMin = cur.minLevel;
 var nextMin = next ? next.minLevel : curMin;
 var span = nextMin - curMin;
 var prog = span > 0 ? (level - curMin) / span : 1;
 return {
   current: cur,
   next: next,
   progress: Math.min(1, Math.max(0, prog)),
   needed: next ? (nextMin - level) : 0,
   span: span,
   isOwner: false,
   isStaff: false
 };
}
}
var base = RANKS[RANKS.length - 1];
return { current: base, next: null, progress: 1, needed: 0, span: 0, isOwner: false, isStaff: false };
}

function matchRank(str) {
if (!str) return null;
var upper = String(str).toUpperCase().trim();
for (var i = 0; i < RANKS.length; i++) {
if (RANKS[i].name === upper) return RANKS[i];
}
return null;
}

function getRankProgress(id, level) {
var s = st(id);
var staff = getStaffTitle(id);
var normal = getNormalRankProgress(id, level);

/* If player has a staff title and hasn't toggled to normal rank, staff title takes full priority */
if (staff && s.showStaffTitle !== false) {
return {
 current: { name: staff.name, color: staff.color, icon: staff.icon },
 next: normal.next,
 progress: normal.progress,
 needed: normal.needed,
 span: normal.span,
 isOwner: isOwner(id),
 isStaff: true,
 staffTitle: staff,
 normalRank: normal.current
};
}

/* Otherwise, return normal mining progression (or admin customRank if set) */
return normal;
}

function updatePlayerHeadRank(id) {
var s = st(id);
var staff = getStaffTitle(id);
var pName = playerName(id) || "Player";
var isStaffActive = (staff && s.showStaffTitle !== false);

try {
if (isStaffActive) {
 /* Staff Title above head: [OWNER], [ADMIN], or [HELPER] /
 api.setTargetedPlayerSettingForEveryone(id, "nameTagInfo", {
   content: [
     { str: "[" + staff.name + "] ", style: { color: staff.color, fontWeight: "bold" } },
     { str: pName, style: { color: isOwner(id) ? "#00FFFF" : "#FFFFFF", fontWeight: "bold" } }
   ],
   subtitle: [
     { str: "⭐ Level " + s.level, style: { color: "#FFD700" } }
   ],
   subtitleBackgroundColor: "rgba(0, 0, 0, 0.75)"
 }, true);
} else if (s.showTitle === false) {
 / Hidden title: clean player name only /
 api.setTargetedPlayerSettingForEveryone(id, "nameTagInfo", {
   content: [
     { str: pName, style: { color: isOwner(id) ? "#00FFFF" : "#FFFFFF", fontWeight: "bold" } }
   ],
   subtitle: [
     { str: "⭐ Level " + s.level, style: { color: "#FFD700" } }
   ],
   subtitleBackgroundColor: "rgba(0, 0, 0, 0.65)"
 }, true);
} else {
 / Normal Mining Rank above head: [IMMORTAL], [MASTER], [GODLY], etc. */
 var normR = getNormalRankProgress(id, s.level).current;
 api.setTargetedPlayerSettingForEveryone(id, "nameTagInfo", {
   content: [
     { str: "[" + normR.name + "] ", style: { color: normR.color, fontWeight: "bold" } },
     { str: pName, style: { color: isOwner(id) ? "#00FFFF" : "#FFFFFF", fontWeight: "bold" } }
   ],
   subtitle: [
     { str: "⭐ Level " + s.level, style: { color: "#FFD700" } }
   ],
   subtitleBackgroundColor: "rgba(0, 0, 0, 0.65)"
 }, true);
}
} catch (e) {}
}

function get16hWindow() {
return Math.floor(getNow() / (16 * 60 * 60 * 1000));
}

/* -------- DAILY MULTIPLIER (Resets every 16h stealthily, max cap 2.0x) ------- */
function checkDailyReset(id) {
var s = st(id);
var curWindow = get16hWindow();
if (s.dailyWindow16h !== curWindow) {
s.dailyWindow16h = curWindow;
s.dailySeconds = 0;
}
}

function getDailyStatsMult(dailySeconds) {
var secs = dailySeconds || 0;
/* Increments by +0.1x every 10 min (600s), capping at 2.0x (10 tiers = 100 min) */
var tier = Math.min(10, Math.floor(secs / 600));
var mult = Math.min(2.0, Math.round((1.0 + tier * 0.1) * 10) / 10);
var isMax = (mult >= 2.0);
var nextMult = isMax ? 2.0 : Math.min(2.0, Math.round((1.0 + (tier + 1) * 0.1) * 10) / 10);
var secInTier = isMax ? 600 : (secs % 600);
var secLeft = isMax ? 0 : (600 - secInTier);
var minLeft = Math.floor(secLeft / 60);
var remSec = secLeft % 60;
var timeStr = isMax ? "MAX" : (minLeft + "m " + (remSec < 10 ? "0" : "") + remSec + "s");

return {
mult: mult,
nextMult: nextMult,
isMax: isMax,
secInTier: secInTier,
secLeft: secLeft,
timeStr: timeStr,
tier: tier
};
}

/* ------------------- CLEAN BLOCK PROGRESS BAR --------------------------- */
function makeBlockBar(prog, need, barLen) {
var frac = need > 0 ? Math.min(1, Math.max(0, prog / need)) : 0;
var filled = Math.floor(frac * barLen);
var bar = "";
for (var i = 0; i < barLen; i++) {
if (i < filled) bar += "█";
else if (i === filled && (frac * barLen - filled) > 0.3) bar += "▒";
else bar += "░";
}
return bar;
}

/* --------------------------- SAVE / LOAD (JSON) ------------------------- /
function save(id) {
try {
/ Lightweight save data (< 350 bytes, zero coordinate bloat) */
api.setPlayerDbValue(id, "mineForUpgrades", JSON.stringify(P[id]));
} catch (e) {}
}

function load(id) {
var d = null;
try { d = api.getPlayerDbValue(id, "mineForUpgrades"); } catch (e) {}
if (!d) return;
var data = null;
try { data = JSON.parse(d); } catch (e) { return; }
var s = st(id);
if (typeof data.pts === "number") s.pts = data.pts;
if (typeof data.mined === "number") s.mined = data.mined;
if (typeof data.prog === "number") s.prog = data.prog;
if (typeof data.level === "number" && data.level >= 1) s.level = data.level;
if (data.lv) {
for (var i = 0; i < STAT_KEYS.length; i++) {
 var k = STAT_KEYS[i];
 if (typeof data.lv[k] === "number") s.lv[k] = data.lv[k];
}
/* Backward compatibility for renamed "Dig" -> "Haste" */
if (typeof data.lv.Dig === "number" && typeof s.lv.Haste === "undefined") {
 s.lv.Haste = data.lv.Dig;
}
if (typeof data.lv.Curse === "number") {
 s.lv.Curse = data.lv.Curse;
}
}
if (data.homes && typeof data.homes === "object") s.homes = data.homes;
if (typeof data.customRank === "string") s.customRank = data.customRank;
if (typeof data.auraActive === "boolean") s.auraActive = data.auraActive;
if (typeof data.dailyDay === "string") s.dailyDay = data.dailyDay;
if (typeof data.dailySeconds === "number") s.dailySeconds = data.dailySeconds;
if (typeof data.dailyWindow16h === "number") s.dailyWindow16h = data.dailyWindow16h;
if (typeof data.lastLobby === "string") s.lastLobby = data.lastLobby;
if (typeof data.hasCompletedTutorial === "boolean") s.hasCompletedTutorial = data.hasCompletedTutorial;
if (typeof data.hasClaimedStarterKit === "boolean") s.hasClaimedStarterKit = data.hasClaimedStarterKit;
if (typeof data.tutorialStep === "number") s.tutorialStep = data.tutorialStep;
if (typeof data.uiCollapsed === "boolean") s.uiCollapsed = data.uiCollapsed;
if (typeof data.uiHidden === "boolean") s.uiHidden = data.uiHidden;
if (typeof data.graphicsMode === "string") s.graphicsMode = data.graphicsMode;
if (typeof data.showStaffTitle === "boolean") s.showStaffTitle = data.showStaffTitle;
if (typeof data.showTitle === "boolean") s.showTitle = data.showTitle;
}

function saveSpawnCfg() {
var data = {
ver: 3, /* v3 = world layout shifted (+2, +1, -4) vs original */
on: SPAWN_PROTECT, x: SPAWN_X, y: SPAWN_Y, z: SPAWN_Z, r: SPAWN_RADIUS,
minY: SPAWN_MIN_Y, maxY: SPAWN_MAX_Y
};
try { api.setWorldDbValue("spawnProtect", JSON.stringify(data)); } catch (e) {}
}

function loadSpawnCfg() {
var d = null;
try { d = api.getWorldDbValue("spawnProtect"); } catch (e) {}
if (!d) return;
var data = null;
try { data = JSON.parse(d); } catch (e) { return; }
if (typeof data.on === "boolean") SPAWN_PROTECT = data.on;
/* Only trust a saved spawn position if it was saved by the current (v3) layout.
Older saves hold the pre-shift coordinates and would undo the world shift. */
if (data.ver === 3) {
if (typeof data.x === "number" && (data.x !== 0 || data.z !== 0)) SPAWN_X = data.x;
if (typeof data.y === "number") SPAWN_Y = data.y;
if (typeof data.z === "number" && (data.x !== 0 || data.z !== 0)) SPAWN_Z = data.z;
if (typeof data.minY === "number") SPAWN_MIN_Y = data.minY;
if (typeof data.maxY === "number") SPAWN_MAX_Y = data.maxY;
}
if (typeof data.r === "number" && data.r > 0) SPAWN_RADIUS = data.r;
}

function loadAdmins() {
var d = null;
try { d = api.getWorldDbValue("customAdmins"); } catch (e) {}
if (!d) return;
try {
var arr = JSON.parse(d);
if (Array.isArray(arr)) {
 for (var i = 0; i < arr.length; i++) {
   if (ADMINS.indexOf(arr[i]) === -1) ADMINS.push(arr[i]);
 }
}
} catch (e) {}
}

function saveAdmins() {
try { api.setWorldDbValue("customAdmins", JSON.stringify(ADMINS)); } catch (e) {}
}

doPeriodicSave = function () {
for (var id in P) save(id);
saveSpawnCfg();
saveAdmins();
};

onClose = function () {
for (var id in P) save(id);
saveSpawnCfg();
saveAdmins();
};

/* ------------------- COMPLETE & FIXED STATS ENGINE ---------------------- */
function applyStats(id) {
var s = st(id);
var tool = heldToolInfo(id);

/* 1. HASTE (mine speed):
   ONLY Spectral Staff gets 0.04 break speed!
   Standard tools use balanced Haste bonus (caps around 0.40 at Lv30). /
var hasteLv = (s.lv.Haste || 0);
var finalTtb = 1.0;
if (tool.isSpectralStaff) {
finalTtb = 0.04; / Breaks all blocks instantly */
} else {
finalTtb = Math.max(0.40, 1.0 - (0.015 * hasteLv));
}

/* 2. MAX HEALTH: Base HP 20! +10 HP per level (Lv0 = 20 HP, Lv30 = 320 HP) */
var hpLv = (s.lv.Health || 0);
var targetMaxHp = Math.round(20 + 10 * hpLv);

/* 3. SPEED MULTIPLIER: Default 1.0, +8% per level /
var spdLv = (s.lv.Speed || 0);
var spdMult = 1.0 + (0.08 * spdLv);
var isFrozen = (victimFrozenTimer[id] && getNow() < victimFrozenTimer[id]);
if (isFrozen) {
spdMult = 0.0; / Complete freeze immobilization /
} else if (victimBlindTimer[id] && getNow() < victimBlindTimer[id]) {
spdMult = 0.45; / Enforce Slowness II during active curse */
}

/* 4. JUMP AMOUNT: Default 8.0, +0.25 per level (nerfed) */
var jmpLv = (s.lv.JumpHeight || 0);
var jumpPwr = isFrozen ? 0.0 : (8.0 + (0.25 * jmpLv));

/* 5. AIR JUMPS */
var airJumps = s.lv.JumpCount || 0;

/* 6. DAMAGE MULTIPLIER: Scales weapons & punches */
var dmgLv = (s.lv.Damage || 0);
var dmgMult = 1.0 + (0.15 * dmgLv);

/* 7. DEFENSE: Incoming damage reduction (caps at 75%) */
var defLv = (s.lv.Defense || 0);
var defReduction = Math.min(0.75, 0.025 * defLv);
var receivingDmgMult = Math.max(0.20, 1.0 - defReduction);

/* 8. KNOCKBACK MULTIPLIERS (Nerfed by 50% ability-wise) */
var kbLv = (s.lv.KnockBack || 0);
var kuLv = (s.lv.KnockUp || 0);
var horizKb = 1.0 + (0.2 * kbLv);
var vertKb = 1.0 + (0.2 * kuLv);

/* 9. REGEN (Now 3 levels, each level is 1/3 of original regen) */
var regenLv = (s.lv.Regen || 0);
var regenFraction = 0.05 + (regenLv / 3) * 0.05;
var regenInterval = Math.round(4000 - (regenLv / 3) * 2500);
var regenDelay = Math.round(5000 - (regenLv / 3) * 3500);

/* Apply EACH Client Option individually so one never prevents others */
setOpt(id, "maxHealth", targetMaxHp);
setOpt(id, "initialHealth", targetMaxHp);
setOpt(id, "speedMultiplier", spdMult);
setOpt(id, "runningSpeed", Math.min(25, 7 * spdMult));
setOpt(id, "walkingSpeed", Math.min(15, 4 * spdMult));
setOpt(id, "airJumpCount", airJumps);
setOpt(id, "jumpAmount", jumpPwr);
setOpt(id, "ttbMultiplier", finalTtb);
setOpt(id, "dealingDamageMultiplier", dmgMult);
setOpt(id, "receivingDamageMultiplier", receivingDmgMult);
setOpt(id, "horizontalKnockbackMultiplier", horizKb);
setOpt(id, "verticalKnockbackMultiplier", vertKb);
setOpt(id, "healthRegenAmount", regenFraction);
setOpt(id, "healthRegenInterval", regenInterval);
setOpt(id, "healthRegenStartAfter", regenDelay);

/* Also apply native Bloxd status effects */
try {
if (dmgLv > 0) api.applyEffect(id, "Damage", null, { inbuiltLevel: Math.min(5, Math.ceil(dmgLv / 6)) });
else api.removeEffect(id, "Damage");

if (spdLv > 0) api.applyEffect(id, "Speed", null, { inbuiltLevel: Math.min(5, Math.ceil(spdLv / 6)) });
else api.removeEffect(id, "Speed");

if (jmpLv > 0) api.applyEffect(id, "Jump Boost", null, { inbuiltLevel: Math.min(3, Math.ceil(jmpLv / 10)) });
else api.removeEffect(id, "Jump Boost");

if (defLv > 0) api.applyEffect(id, "Damage Reduction", null, { inbuiltLevel: Math.min(5, Math.ceil(defLv / 6)) });
else api.removeEffect(id, "Damage Reduction");

if (hasRegen) api.applyEffect(id, "Health Regen", null, { inbuiltLevel: 1 });
else api.removeEffect(id, "Health Regen");

if (hasteLv > 0 || hasStarterHaste) {
 var hEffectLv = hasStarterHaste ? 2 : Math.min(5, Math.ceil(hasteLv / 6));
 api.applyEffect(id, "Haste", null, { inbuiltLevel: hEffectLv, displayName: hasStarterHaste ? "Starter Haste" : "Haste" });
} else {
 api.removeEffect(id, "Haste");
}
} catch (e) {}
}

/* --------------------- HELD TOOL & MULTIPLIER --------------------------- */
function getHeldItemData(id) {
var item = null;
try { item = api.getHeldItem(id); } catch (e) {}
if (!item) {
try {
 var slotI = api.getSelectedInventorySlotI ? api.getSelectedInventorySlotI(id) : api.getClientOption(id, "selectedInventorySlot");
 if (typeof slotI === "number" && api.getItemSlot) item = api.getItemSlot(id, slotI);
} catch (e) {}
}
return item;
}

function getItemNames(item) {
if (!item) return { base: "", display: "", desc: "", full: "" };
if (typeof item === "string") {
var clean = item.split("|")[0].trim();
return { base: clean, display: clean, desc: "", full: clean };
}
var base = (item.name || "").split("|")[0].trim();
var display = "";
if (item.attributes && item.attributes.customDisplayName) {
display = item.attributes.customDisplayName;
} else if (item.customDisplayName) {
display = item.customDisplayName;
} else if (item.customAttributes && item.customAttributes.customDisplayName) {
display = item.customAttributes.customDisplayName;
} else if (item.displayName) {
display = item.displayName;
}
display = String(display || "").split("|")[0].trim();

var desc = "";
if (item.attributes && item.attributes.customDescription) {
desc = item.attributes.customDescription;
} else if (item.customDescription) {
desc = item.customDescription;
} else if (item.customAttributes && item.customAttributes.customDescription) {
desc = item.customAttributes.customDescription;
}

var full = (display ? (display + " " + base) : base).trim();
return { base: base, display: display || base, desc: desc, full: full };
}

function heldItemName(id) {
var item = getHeldItemData(id);
if (!item) return null;
var names = getItemNames(item);
return names.display || names.base || null;
}

function isFrozenMistItem(item) {
if (!item) return false;
var names = getItemNames(item);
var d = (names.display || "").toLowerCase();
var b = (names.base || "").toLowerCase();
var desc = (names.desc || "").toLowerCase();
var full = (names.full + " " + names.desc).toLowerCase();
if (d === "frozen mist" || b === "frozen mist" || full.indexOf("frozen mist") !== -1) return true;
if ((d.indexOf("astral bow") !== -1 || b.indexOf("astral bow") !== -1 ||
  d.indexOf("diamond bow") !== -1 || b.indexOf("diamond bow") !== -1 ||
  d.indexOf("bow") !== -1 || b.indexOf("bow") !== -1) &&
 (desc.indexOf("freeze") !== -1 || desc.indexOf("multishot") !== -1 || desc.indexOf("frozen") !== -1)) {
return true;
}
return false;
}

function heldToolInfo(id) {
var item = getHeldItemData(id);
if (!item) return { name: null, displayName: null, mult: 1, label: null, isVenomDrill: false, isSerpentite: false, isSpectralStaff: false, isFrozenMist: false };

var names = getItemNames(item);
var base = names.base;
var display = names.display;
var fullLower = (names.full + " " + names.desc).toLowerCase();

var mult = 1;
var isStaff = false;
var isVenom = false;
var isMist = isFrozenMistItem(item);

/* 1. Check Astral Staff / Spectral Staff: matches display name, base name, or custom description */
var isAstral = (display === "Astral Staff" || base === "Astral Staff" ||
             (fullLower.indexOf("astral") !== -1 && fullLower.indexOf("staff") !== -1));
var isSpectral = (display === "Spectral Staff" || base === "Spectral Staff" ||
               (fullLower.indexOf("spectral") !== -1 && fullLower.indexOf("staff") !== -1));

if (isAstral || isSpectral) {
isStaff = true;
mult = 6;
}
/* 2. Check Venom Drill / Serpentite Pickaxe: 3x3 area mining /
else if (display === "Venom Drill" || base === "Venom Drill" ||
      display === "Serpentite Pickaxe" || base === "Serpentite Pickaxe" ||
      fullLower.indexOf("venom drill") !== -1 ||
      (fullLower.indexOf("serpent") !== -1 && (fullLower.indexOf("pick") !== -1 || fullLower.indexOf("axe") !== -1 || fullLower.indexOf("drill") !== -1))) {
isVenom = true;
mult = 1; / Strictly 3x3 area miner, no point multiplier /
}
/ 3. Pickaxe Multipliers */
else if (PICKAXE_MULT[display]) {
mult = PICKAXE_MULT[display];
} else if (PICKAXE_MULT[base]) {
mult = PICKAXE_MULT[base];
} else if ((fullLower.indexOf("amethist") !== -1 || fullLower.indexOf("amethite") !== -1) && (fullLower.indexOf("pick") !== -1 || fullLower.indexOf("axe") !== -1)) {
mult = 4;
} else if (fullLower.indexOf("magmasteel") !== -1 && (fullLower.indexOf("pick") !== -1 || fullLower.indexOf("axe") !== -1)) {
mult = 2;
}

var label = null;
if (isStaff) {
var sTitle = isAstral ? "Astral Staff" : "Spectral Staff";
label = sTitle + " (x6 Universal Multitool)";
} else if (isVenom) {
label = (display && display.indexOf("Serpentite") !== -1) ? "Serpentite Pickaxe (3x3 Area)" : "Venom Drill (3x3 Area)";
} else if (isMist) {
label = "Frozen Mist (Multishot Freeze Bow)";
} else if (mult > 1) {
label = (display || base) + " (x" + mult + ")";
} else if (display && (display.indexOf("Pickaxe") !== -1 || base.indexOf("Pickaxe") !== -1)) {
label = (display || base) + " (x1)";
}

return {
name: base,
displayName: display || base,
mult: mult,
label: label,
isVenomDrill: isVenom,
isSerpentite: isVenom,
isSpectralStaff: isStaff,
isFrozenMist: isMist
};
}

function pointMultiplier(id) {
return heldToolInfo(id).mult;
}

/* ----------------- SPAWN & EXPLOSIVES PROTECTION ------------------------ */
function playerName(id) {
try { if (api.getPlayerName) return api.getPlayerName(id) || ""; } catch (e) {}
try { if (api.getEntityName) return api.getEntityName(id) || ""; } catch (e) {}
return "";
}

function canBypassSpawn(id) {
var n = String(playerName(id)).toLowerCase();
if (!n) return false;
for (var i = 0; i < SPAWN_BYPASS.length; i++) {
if (String(SPAWN_BYPASS[i]).toLowerCase() === n) return true;
}
return isAdmin(id) || isOwner(id);
}

function inSpawn(x, y, z) {
if (!SPAWN_PROTECT) return false;
/* Exact whole spawn build bounding box: (-3.5, 1, -4.5) to (60.75, 34.5, 29.75) /
/ Integer bounds with buffer for subsoil foundation (Y: -14) and roof space (Y: 41) */
if (x >= -4 && x <= 61 && z >= -5 && z <= 30 && y >= -14 && y <= 41) return true;
if (Math.abs(x - SPAWN_X) <= SPAWN_RADIUS && Math.abs(z - SPAWN_Z) <= SPAWN_RADIUS) return true;
return false;
}

function inExplosiveProtectRange(x, z) {
return Math.abs(x - SPAWN_X) <= EXPLOSIVE_PROTECT_RADIUS && Math.abs(z - SPAWN_Z) <= EXPLOSIVE_PROTECT_RADIUS;
}

function denySpawnEdit(id) {
var now = getNow();
if (!spawnMsgAt[id] || now - spawnMsgAt[id] > 2500) {
spawnMsgAt[id] = now;
try {
 api.sendMessage(id, "Spawn is protected. Mine outside this area.", { color: "red" });
} catch (e) {}
}
}

function denySpawnExplosive(id) {
var now = getNow();
if (!spawnMsgAt[id] || now - spawnMsgAt[id] > 2500) {
spawnMsgAt[id] = now;
try {
 api.sendMessage(id, "💥 Explosives & throwables disabled within 200 blocks of spawn!", { color: "red" });
} catch (e) {}
}
}

/* ============================================================================
EXACT SPAWN BOUNDING BOX RESET & RESTORATION ENGINE
Target region: (-4, -13, -5) to (61, 36, 30)
Fills all crater holes, removes floating grief blocks/pillars/TNT debris,
restores level ground at Y=1, and rebuilds the walkway to the RTP block.
============================================================================ */
var RESET_MIN_X = -4;
var RESET_MAX_X = 61;
var RESET_MIN_Y = -13;
var RESET_MAX_Y = 36;
var RESET_MIN_Z = -5;
var RESET_MAX_Z = 30;
var RESET_GROUND_Y = 1;

var isResettingSpawn = false;
var resetSliceIndex = 0;
var resetSlices = [];

function resetRegionText() {
return "[(" + RESET_MIN_X + "," + RESET_MIN_Y + "," + RESET_MIN_Z + ") to (" +
    RESET_MAX_X + "," + RESET_MAX_Y + "," + RESET_MAX_Z + ")]";
}

function generateResetSlices() {
resetSlices = [];
var stepX = 25;
var stepZ = 25;
for (var x = RESET_MIN_X; x <= RESET_MAX_X; x += stepX) {
for (var z = RESET_MIN_Z; z <= RESET_MAX_Z; z += stepZ) {
 resetSlices.push({
   x1: x,
   x2: Math.min(x + stepX - 1, RESET_MAX_X),
   z1: z,
   z2: Math.min(z + stepZ - 1, RESET_MAX_Z)
 });
}
}
}

function startSpawnRadiusReset(callerId) {
if (isResettingSpawn) {
if (callerId) api.sendMessage(callerId, "Spawn reset is already running...", { color: "orange" });
return;
}
generateResetSlices();
isResettingSpawn = true;
resetSliceIndex = 0;

try {
api.broadcastMessage([
 { icon: "fa-solid fa-broom", style: { color: "gold" } },
 { str: " [SERVER] Resetting spawn area " + resetRegionText() + "...", style: { color: "yellow", fontWeight: "bold" } }
]);
} catch (e) {}
}
globalThis.startSpawnRadiusReset = startSpawnRadiusReset;
globalThis.resetLobby = startSpawnRadiusReset;

function processSpawnResetTick() {
if (!isResettingSpawn) return;

var slicesPerTick = 2;
for (var s = 0; s < slicesPerTick; s++) {
if (resetSliceIndex >= resetSlices.length) {
 finishSpawnRadiusReset();
 return;
}

var slice = resetSlices[resetSliceIndex];
resetSliceIndex++;

try {
 /* 1. Clear floating grief blocks, TNT debris, and pillars above ground up to RESET_MAX_Y /
 api.setBlockRect([slice.x1, RESET_GROUND_Y + 1, slice.z1], [slice.x2, RESET_MAX_Y, slice.z2], "Air");
 / 2. Restore flat grass ground surface at Y = RESET_GROUND_Y /
 api.setBlockRect([slice.x1, RESET_GROUND_Y, slice.z1], [slice.x2, RESET_GROUND_Y, slice.z2], "Grass Block");
 / 3. Natural subsoil dirt layer /
 api.setBlockRect([slice.x1, RESET_GROUND_Y - 3, slice.z1], [slice.x2, RESET_GROUND_Y - 1, slice.z2], "Dirt");
 / 4. Fill deep bomb crater holes and tunnels down to RESET_MIN_Y */
 api.setBlockRect([slice.x1, RESET_MIN_Y, slice.z1], [slice.x2, RESET_GROUND_Y - 4, slice.z2], "Stone");
} catch (e) {}
}
}

function finishSpawnRadiusReset() {
isResettingSpawn = false;

/* Rebuild pristine spawn block and RTP code block (no ladder/walkway blocks generated) */
try {
// Spawn block at [27, 1, 19]
api.setBlock(27, 1, 19, "Block of Gold");
api.setBlock(27, 2, 19, "Air");
api.setBlock(27, 3, 19, "Air");

// RTP code block at [27, 6, 8]
api.setBlock(27, 6, 8, "Code Block");
api.setBlock(27, 7, 8, "Air");
} catch (e) {}

try {
api.setWorldDbValue("spawn_area_v200_reset_done", "true");
api.broadcastMessage([
 { icon: "fa-solid fa-check", style: { color: "lime" } },
 { str: " [SERVER] ✨ Spawn area " + resetRegionText() + " restored and cleared! ✨", style: { color: "lime", fontWeight: "bold" } }
]);
} catch (e2) {}
}

/* Spawn reset is strictly manual (/resetlobby or /resetspawn) */

/* ------------------------ ANTI-LOBBY-FARM ------------------------------- */
function getLobbyIdentifier() {
try {
if (api.getLobbyName) return api.getLobbyName() || "default";
} catch (e) {}
return "default";
}

function checkLobbySwitch(id) {
var s = st(id);
var curLobby = getLobbyIdentifier();
if (s.lastLobby && s.lastLobby !== curLobby) {
s.lobbySwitchCooldownUntil = getNow() + 45000;
try {
 api.sendMessage(id, "⚠️ Lobby switch detected! Anti-Farm: Mining points paused for 45s.", { color: "orange" });
} catch (e) {}
}
s.lastLobby = curLobby;
}

function isLobbyFarmCoord(id, x, y, z) {
var s = st(id);
var now = getNow();
if (s.lobbySwitchCooldownUntil && now < s.lobbySwitchCooldownUntil) {
var rem = Math.ceil((s.lobbySwitchCooldownUntil - now) / 1000);
shopInfo(id, "⏳ Anti-Lobby-Farm: Points paused for " + rem + "s after switching lobbies.");
return true;
}
var coordKey = id + "" + x + "" + y + "_" + z;
if (sessionMinedCoords[coordKey]) {
shopInfo(id, "⚠️ Anti-Lobby-Farm: Already mined this spot!");
return true;
}
return false;
}

function recordMinedCoord(id, x, y, z) {
var coordKey = id + "" + x + "" + y + "_" + z;
sessionMinedCoords[coordKey] = true;
}

/* ------------------------ LEADERBOARD ----------------------------------- */
function setupLeaderboard(id) {
try {
api.setClientOption(id, "lobbyLeaderboardInfo", {
 name:  { displayName: "Name",   sortPriority: 0 },
 rank:  { displayName: "Rank",   sortPriority: 5 },
 lv:    { displayName: "Level",  sortPriority: 4 },
 hp:    { displayName: "HP",     sortPriority: 3 },
 pts:   { displayName: "Points", sortPriority: 2 },
 mined: { displayName: "Mined",  sortPriority: 1 }
});
} catch (e) {}
updateLeaderboard(id);
}

/* Hotbar / inventory background colour follows the player's displayed rank.
Staff titles (OWNER/ADMIN/HELPER) fall back to their title colour. */
function updateHotbarColour(id) {
try {
var r = getRankProgress(id, st(id).level).current;
var col = r.inv || r.color;
if (col) setOpt(id, "inventoryColourOverride", col);
} catch (e) {}
}

function updateLeaderboard(id) {
var s = st(id);
var rInfo = getRankProgress(id, s.level);
var cur = rInfo.current;
var hp = 0;
try { hp = Math.round(api.getHealth(id)); } catch (e) {}
try {
api.setTargetedPlayerSettingForEveryone(id, "lobbyLeaderboardValues", {
 rank: cur.name,
 lv: s.level,
 hp: hp,
 pts: s.pts,
 mined: s.mined
});
api.setTargetedPlayerSettingForEveryone(id, "colorInLobbyLeaderboard", cur.color);
} catch (e) {}
updatePlayerHeadRank(id);
updateHotbarColour(id);
}

function updateAllLeaderboards() {
var ids = safeGetPlayerIds();
for (var i = 0; i < ids.length; i++) updateLeaderboard(ids[i]);
}

/* ------------------- RESTORED RICH SIDEBAR HUD -------------------------- */
function toTitleCase(str) {
if (!str) return "";
return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function pushRainbowTitle(t) {
var sz = "19px";
t.push({ icon: "Diamond Pickaxe", style: { fontSize: sz } });
t.push({ str: " ", style: { fontSize: sz } });
/* Electric Neon Cyan 'Mine', Crisp White '=', Blazing Power Red-Orange 'Power' (#FF3D00) */
t.push({ str: "Mine", style: { color: "#00F5FF", fontWeight: "bold", fontSize: sz } });
t.push({ str: " = ", style: { color: "#FFFFFF", fontWeight: "bold", fontSize: sz } });
t.push({ str: "Power\n", style: { color: "#FF3D00", fontWeight: "bold", fontSize: sz } });
}

function hud(id) {
var s = st(id);

/* If UI is hidden (/ui fully hides UI, no sidebar at all) */
if (s.uiHidden) {
try { api.setClientOption(id, "RightInfoText", ""); } catch (e1) {}
return;
}

var need = blocksForNextPoint(id);
var rInfo = getRankProgress(id, s.level);
var curR = rInfo.current;
var nxtR = rInfo.next;
var dInfo = getDailyStatsMult(s.dailySeconds);
var tool = heldToolInfo(id);

/* No decimals in mining HUD - strictly integer */
var intProg = Math.floor(s.prog);
var barStr = makeBlockBar(intProg, need, 10);

var t = [];
/* 1. Game Title: Mine = Power (Rainbow Colors & Larger 19px Font) */
pushRainbowTitle(t);

/* 2. Lead Dev with space after */
t.push({ str: " Lead Dev: ", style: { color: "#FFFFFF" } });
t.push({ str: LEAD_DEV + "\n\n", style: { color: "#00FFFF", fontWeight: "bold" } });

/* Points & Level Bar */
t.push({ icon: "fa-solid fa-star", style: { color: "gold" } });
t.push({ str: " " + s.pts + " Points  •  Level " + s.level + "\n", style: { color: "yellow" } });
t.push({ str: " [" + barStr + "] " + intProg + "/" + need + "\n", style: { color: "lime" } });

/* Rank info (clean text, no brackets, Next rank on new line, no short forms) */
if (rInfo.isOwner && s.showStaffTitle !== false) {
t.push({ icon: "fa-solid fa-crown", style: { color: "#FFD700" } });
t.push({ str: " Rank: OWNER\n", style: { color: "#FFD700", fontWeight: "bold" } });
t.push({ icon: "fa-solid fa-trophy", style: { color: "#FFD700" } });
t.push({ str: " Next rank: MAX\n", style: { color: "#FFD700", fontWeight: "bold" } });
} else if (rInfo.isStaff && s.showStaffTitle !== false) {
t.push({ icon: curR.icon });
t.push({ str: " Rank: " + curR.name + "\n", style: { color: curR.color, fontWeight: "bold" } });
if (nxtR) {
 var nextTitle = toTitleCase(nxtR.name);
 var leftStr = rInfo.needed === 1 ? "1 lvl left" : (rInfo.needed + " lvls left");
 t.push({ icon: nxtR.icon || "fa-solid fa-arrow-right" });
 t.push({ str: " Next rank: " + nextTitle + " (" + leftStr + ")\n",
          style: { color: nxtR.color, fontWeight: "bold" } });
} else {
 t.push({ icon: "fa-solid fa-trophy", style: { color: "gold" } });
 t.push({ str: " Next rank: MAX\n", style: { color: "gold", fontWeight: "bold" } });
}
} else {
t.push({ icon: curR.icon });
t.push({ str: " Rank: " + curR.name + "\n", style: { color: curR.color, fontWeight: "bold" } });
if (nxtR) {
 var nextTitle = toTitleCase(nxtR.name);
 var leftStr = rInfo.needed === 1 ? "1 lvl left" : (rInfo.needed + " lvls left");
 t.push({ icon: nxtR.icon || "fa-solid fa-arrow-right" });
 t.push({ str: " Next rank: " + nextTitle + " (" + leftStr + ")\n",
          style: { color: nxtR.color, fontWeight: "bold" } });
} else {
 t.push({ icon: "fa-solid fa-trophy", style: { color: "gold" } });
 t.push({ str: " Next rank: MAX\n", style: { color: "gold", fontWeight: "bold" } });
}
}

/* Daily Mining Multiplier with space after */
t.push({ icon: "fa-solid fa-bolt", style: { color: "gold" } });
t.push({ str: " Daily Stats: " + dInfo.mult.toFixed(1) + "x" + (dInfo.isMax ? " (MAX CAP)\n\n" : " (" + dInfo.timeStr + " to " + dInfo.nextMult.toFixed(1) + "x)\n\n"),
      style: { color: "lime" } });

/* Stats summary with neat column alignment - High contrast & No short forms */
t.push({ str: "── STATS UPGRADES ──\n", style: { color: "#FFE082", fontWeight: "bold" } });

/* Row 1: Damage & Defense */
t.push({ icon: STAT_ICONS.Damage });
t.push({ str: " Damage " + (s.lv.Damage || 0) + ((s.lv.Damage || 0) >= 10 ? "  " : "   ") });
t.push({ icon: STAT_ICONS.Defense });
t.push({ str: " Defense " + (s.lv.Defense || 0) + "\n" });

/* Row 2: Speed & Haste */
t.push({ icon: STAT_ICONS.Speed });
t.push({ str: " Speed " + (s.lv.Speed || 0) + ((s.lv.Speed || 0) >= 10 ? "   " : "    ") });
t.push({ icon: STAT_ICONS.Haste });
t.push({ str: " Haste " + (s.lv.Haste || 0) + "\n" });

/* Row 3: Health & Regeneration (Max 3) */
t.push({ icon: STAT_ICONS.Health });
t.push({ str: " Health " + (s.lv.Health || 0) + ((s.lv.Health || 0) >= 10 ? "  " : "   ") });
t.push({ icon: STAT_ICONS.Regen });
t.push({ str: " Regeneration " + (s.lv.Regen || 0) + "/3\n" });

/* Row 4: Air Jump & Jump Height */
t.push({ icon: STAT_ICONS.JumpCount });
t.push({ str: " Air Jump " + (s.lv.JumpCount || 0) + ((s.lv.JumpCount || 0) >= 10 ? " " : "  ") });
t.push({ icon: STAT_ICONS.JumpHeight });
t.push({ str: " Jump Height " + (s.lv.JumpHeight || 0) + "\n" });

/* Row 5: Knockback & Knockup */
t.push({ icon: STAT_ICONS.KnockBack });
t.push({ str: " Knockback " + (s.lv.KnockBack || 0) + ((s.lv.KnockBack || 0) >= 10 ? " " : "  ") });
t.push({ icon: STAT_ICONS.KnockUp });
t.push({ str: " Knockup " + (s.lv.KnockUp || 0) + "\n" });

/* Held Tool Info - real in-game icon */
if (tool.label) {
t.push({ icon: tool.name || "Diamond Pickaxe" });
t.push({ str: " " + tool.label + "\n", style: { color: "gold", fontWeight: "bold" } });
} else {
t.push({ str: "No tool bonus (Hold pickaxe/Astral Staff)\n", style: { color: "#ECEFF1", fontWeight: "bold" } });
}

/* Last lines of sidebar: /ui to remove ui and /help for commands! */
t.push({ str: "/ui to remove ui\n", style: { color: "yellow", fontWeight: "bold" } });
t.push({ str: "/help for commands!", style: { color: "#00FFFF", fontWeight: "bold" } });

setOpt(id, "RightInfoText", t);
}

/* ------------------- MINIMAL-LAG LIGHTWEIGHT EFFECTS (MAX 2) ------------
Per user instruction: ONLY triggered on level up, on upgrading, and on curse hit.
Max 2 particle effects, one-shot only, zero continuous loop lag.
------------------------------------------------------------------------ */
function playLevelUpEffect(id) {
if (!id) return;
var s = st(id);
if (s.graphicsMode === "Low") return;

var pos = null;
try { pos = api.getPosition ? api.getPosition(id) : null; } catch (e) {}
if (!pos) return;
var px = pos[0], py = pos[1], pz = pos[2];

/* Chime sound */
try { api.playSound(id, "harp_pling", 1.0, 1.8); } catch (eSnd) {}

/* Effect 1 (Max 2): Native small purple firecracker */
try {
api.playParticleEffect({
 presetId: "purpleFirecrackerSmall",
 pos1: [px - 0.5, py + 0.4, pz - 0.5],
 pos2: [px + 0.5, py + 1.8, pz + 0.5]
});
} catch (e1) {}

/* Effect 2 (Max 2): Lightweight purple glint sparkles (10 particles, short lifetime) */
try {
api.playParticleEffect({
 texture: "glint",
 pos1: [px - 0.4, py + 0.4, pz - 0.4],
 pos2: [px + 0.4, py + 1.8, pz + 0.4],
 dir1: [-0.6, 0.4, -0.6],
 dir2: [0.6, 1.4, 0.6],
 minLifeTime: 0.25,
 maxLifeTime: 0.5,
 minEmitPower: 0.5,
 maxEmitPower: 1.2,
 minSize: 0.25,
 maxSize: 0.45,
 manualEmitCount: 10,
 gravity: [0, 0.1, 0],
 blendMode: 1,
 colorGradients: [
   { timeFraction: 0, minColor: [180, 0, 255, 1], maxColor: [220, 50, 255, 1] },
   { timeFraction: 1, minColor: [100, 0, 180, 0], maxColor: [150, 0, 220, 0] }
 ]
});
} catch (e2) {}
}

function playUpgradeEffect(id) {
if (!id) return;
var s = st(id);
if (s.graphicsMode === "Low") return;

var pos = null;
try { pos = api.getPosition ? api.getPosition(id) : null; } catch (e) {}
if (!pos) return;
var px = pos[0], py = pos[1], pz = pos[2];

/* Chime sound */
try { api.playSound(id, "harp_pling", 0.9, 1.6); } catch (eSnd) {}

/* Effect 1 (Max 2): Native small purple burst */
try {
api.playParticleEffect({
 presetId: "purpleFirecrackerSmall",
 pos1: [px - 0.4, py + 0.3, pz - 0.4],
 pos2: [px + 0.4, py + 1.6, pz + 0.4]
});
} catch (e1) {}

/* Effect 2 (Max 2): Quick soft glint sparkles (8 particles) */
try {
api.playParticleEffect({
 texture: "glint",
 pos1: [px - 0.3, py + 0.3, pz - 0.3],
 pos2: [px + 0.3, py + 1.6, pz + 0.3],
 dir1: [-0.4, 0.3, -0.4],
 dir2: [0.4, 1.0, 0.4],
 minLifeTime: 0.2,
 maxLifeTime: 0.45,
 minEmitPower: 0.4,
 maxEmitPower: 1.0,
 minSize: 0.2,
 maxSize: 0.4,
 manualEmitCount: 8,
 gravity: [0, 0.1, 0],
 blendMode: 1,
 colorGradients: [
   { timeFraction: 0, minColor: [180, 0, 255, 1], maxColor: [230, 80, 255, 1] },
   { timeFraction: 1, minColor: [100, 0, 180, 0], maxColor: [140, 0, 220, 0] }
 ]
});
} catch (e2) {}
}

/* Backwards-compatible aura call (maps to upgrade / levelup) */
function playAuraEffect(id, type) {
if (type === "levelup") playLevelUpEffect(id);
else if (type === "upgrade") playUpgradeEffect(id);
}

function burst(pos, id) {
/* No-op: per requirement, only level up, upgrading, and curse hit trigger effects */
}

function fly(id, lines, speed) {
if (id && st(id).graphicsMode === "Low") return;
try { api.sendFlyingMiddleMessage(id, lines, speed || 60); } catch (e) {}
}

function shopInfo(id, msg) {
try { api.sendOverShopInfo(id, msg); } catch (e) {}
}

/* -------------------- INTERACTIVE NEWBIE TUTORIAL & STARTER KIT --------- */
function clearTutorialTrail(id) {
delete tutArrowOn[id];
var arrowIds = ["tutorial_arrow", "tut_target", "tut_kit", "tut_step_0", "tut_step_1", "tut_step_2", "tut_step_3"];
for (var i = 0; i < arrowIds.length; i++) {
try { api.clearDirectionArrow(id, arrowIds[i]); } catch (e) {}
}
try { api.clearDirectionArrow(id, null); } catch (e2) {}
}

/* Starter Kit Claim Engine: Only accessible ONCE, during tutorial (Stone Pick, Stone Axe, 5 Bread) */
function claimStarterKit(id) {
var s = st(id);
if (s.hasClaimedStarterKit) {
api.sendMessage(id, "❌ You have already claimed your Starter Kit! (Only accessible once).", { color: "red" });
try { api.playSound(id, "anvil_land", 0.7, 0.7); } catch (e) {}
fly(id, [
 { icon: "fa-solid fa-lock", style: { color: "red" } },
 { str: " Starter Kit already claimed! ", style: { color: "yellow", fontWeight: "bold" } }
], 50);
return false;
}

s.hasClaimedStarterKit = true;
save(id);

/* Give Starter Items: 1 Stone Pickaxe, 1 Stone Axe, 5 Bread */
try { api.giveItem(id, "Stone Pickaxe", 1); } catch (e1) {}
try { api.giveItem(id, "Stone Axe", 1); } catch (e2) {}
try { api.giveItem(id, "Bread", 5); } catch (e3) {}

try { api.playSound(id, "harp_pling", 1.0, 1.6); } catch (eSnd) {}
playUpgradeEffect(id);

api.sendMessage(id, "🎒 [STARTER KIT] You received: 1x Stone Pickaxe, 1x Stone Axe, and 5x Bread!", { color: "lime" });
fly(id, [
{ icon: "Stone Pickaxe", style: { color: "#00E676" } },
{ str: " 🎒 STARTER KIT CLAIMED! (Stone Pick, Axe, 5 Bread) 🎒", style: { color: "gold", fontWeight: "bold" } }
], 80);

/* Advance tutorial to RTP block step */
if (!s.hasCompletedTutorial && s.tutorialStep === 0) {
s.tutorialStep = 1;
save(id);
clearTutorialTrail(id);

tutArrowOn[id] = true;
try {
 api.setDirectionArrow(id, "tut_target", [RTP_BLOCK_X, RTP_BLOCK_Y + 0.5, RTP_BLOCK_Z], "⭐ RTP CODE BLOCK ⭐", true, { color: "#00FFFF" });
 api.setDirectionArrow(id, "tutorial_arrow", [RTP_BLOCK_X, RTP_BLOCK_Y + 0.5, RTP_BLOCK_Z], "⭐ RTP CODE BLOCK ⭐", true, { color: "#00FFFF" });
} catch (eArr) {}

api.sendMessage(id, "🧭 STEP 2: Great job! Now head straight ahead to the RTP Code Block at [27.5, 6, 8.5] (or type /rtp) to enter the wild!", { color: "#00FFFF" });
try { api.sendTopRightHelper(id, "fa-solid fa-compass", "Follow cyan trail to RTP block!"); } catch (eHlp) {}
}

return true;
}
globalThis.claimStarterKit = claimStarterKit;

function advanceTutorialToStep2(id) {
var s = st(id);
if (s.hasCompletedTutorial || s.tutorialStep >= 2) {
/* Tutorial already past the RTP step: make sure no pointer is left on screen */
clearTutorialTrail(id);
return;
}
s.tutorialStep = 2;
save(id);

/* Clear all trail arrows and pointers immediately */
clearTutorialTrail(id);

fly(id, [
{ icon: "Diamond Pickaxe" },
{ str: " ⛏️ STEP 3: Mine blocks to fill your bar! ⛏️", style: { color: "gold", fontWeight: "bold" } }
], 80);

api.sendMessage(id, "⛏️ STEP 3: You made it to the wilderness! Mine stone, dirt, or ores to fill your progress bar on the right!", { color: "yellow" });
try { api.sendTopRightHelper(id, "fa-solid fa-gem", "Mine blocks to fill your bar!"); } catch (e) {}
}

function startNewbieTutorial(id) {
var s = st(id);
if (s.hasCompletedTutorial) return;

clearTutorialTrail(id);

if (!s.hasClaimedStarterKit) {
/* Step 1: Guide player to the Starter Kit Code Block at (24.5, 4.0, 16.5) */
tutArrowOn[id] = true;
try {
 api.setDirectionArrow(id, "tut_kit", [STARTER_KIT_X, STARTER_KIT_Y + 0.5, STARTER_KIT_Z], "🎒 STARTER KIT 🎒", true, { color: "#00E676" });
 api.setDirectionArrow(id, "tutorial_arrow", [STARTER_KIT_X, STARTER_KIT_Y + 0.5, STARTER_KIT_Z], "🎒 STARTER KIT 🎒", true, { color: "#00E676" });
} catch (eKitArr) {}

fly(id, [
 { icon: "Stone Pickaxe", style: { color: "#00E676" } },
 { str: " 🧭 TUTORIAL: Claim your Starter Kit at (24.5, 4, 16.5)! 🧭", style: { color: "gold", fontWeight: "bold" } }
], 75);

api.sendMessage(id, "🧭 STEP 1: Head to the Starter Kit code block at (24.5, 4, 16.5) to claim your Stone Pickaxe, Stone Axe, and 5 Bread!", { color: "#00FFFF" });
try { api.sendTopRightHelper(id, "fa-solid fa-gift", "Click Starter Kit code block!"); } catch (eHlpKit) {}
} else {
/* If kit already claimed, guide directly to RTP block at (27.5, 6, 8.5) */
tutArrowOn[id] = true;
try {
 api.setDirectionArrow(id, "tut_step_0", [27.5, 2.6, 17.5], "▲ START HERE ▲", false, { color: "#00FFFF" });
 api.setDirectionArrow(id, "tut_step_1", [27.5, 3.5, 14.5], "▲ FOLLOW TRAIL ▲", false, { color: "#00FFFF" });
 api.setDirectionArrow(id, "tut_step_2", [27.5, 4.8, 11.5], "▲ STAIRS UP ▲", false, { color: "#00FFFF" });
 api.setDirectionArrow(id, "tut_target", [RTP_BLOCK_X, RTP_BLOCK_Y + 0.5, RTP_BLOCK_Z], "⭐ RTP CODE BLOCK ⭐", true, { color: "#00FFFF" });
 api.setDirectionArrow(id, "tutorial_arrow", [RTP_BLOCK_X, RTP_BLOCK_Y + 0.5, RTP_BLOCK_Z], "⭐ RTP CODE BLOCK ⭐", true, { color: "#00FFFF" });
} catch (eRtpArr) {}

fly(id, [
 { icon: "fa-solid fa-compass", style: { color: "cyan" } },
 { str: " 🧭 TUTORIAL: Follow the glowing cyan trail to the RTP block! 🧭", style: { color: "aqua", fontWeight: "bold" } }
], 75);

api.sendMessage(id, "🧭 STEP 2: Follow the glowing cyan runway straight ahead to the RTP Code Block at [27.5, 6, 8.5] (or type /rtp) to enter the wild!", { color: "aqua" });
try { api.sendTopRightHelper(id, "fa-solid fa-compass", "Follow cyan trail to RTP block!"); } catch (eHlpRtp) {}
}
}

/* ------------------------------ RTP ------------------------------------- /
function doRTP(id) {
var now = getNow();
if (rtpAt[id] && now - rtpAt[id] < RTP_COOLDOWN_MS) {
shopInfo(id, "RTP cooldown: " + Math.ceil((RTP_COOLDOWN_MS - (now - rtpAt[id])) / 1000) + "s");
return;
}
/ RTP area centre shifted with the world: (2, -4) instead of (0, 0) /
var x = Math.floor(2 + (Math.random() * 2 - 1) * RTP_RADIUS);
var z = Math.floor(-4 + (Math.random() * 2 - 1) * RTP_RADIUS);
var ty = null;
try {
for (var y = 89; y >= 2; y--) {
 if (api.getBlockSolidity(x, y, z) && !api.getBlockSolidity(x, y + 1, z) && !api.getBlockSolidity(x, y + 2, z)) {
   ty = y + 1; break;
 }
}
} catch (e) {}
if (ty === null) ty = 81;
try { api.setPosition(id, x + 0.5, ty + 0.2, z + 0.5); } catch (e) {}
rtpAt[id] = now;
/ Always remove the RTP pointer (and any tutorial arrow) after teleporting,
and again ~1.5s later in case the first clear raced with the teleport. */
clearTutorialTrail(id);
tutClearAt[id] = now + 1500;
burst([x, ty, z]);
fly(id, [{ icon: "fa-solid fa-compass", style: { color: "cyan" } },
      { str: " RTP! -> " + x + ", " + z, style: { color: "aqua" } }], 70);

/* Advance Tutorial to Step 2 */
advanceTutorialToStep2(id);
}
globalThis.doRTP = doRTP;

/* ----------------- FORGING ENGINE & REAL PLAYER BROADCAST --------------- */
function getForgePlayerName(pId) {
var name = "";
try {
if (typeof api !== "undefined") {
 if (api.getEntityName) name = api.getEntityName(pId) || api.getEntityName(String(pId)) || "";
 if (!name && api.getPlayerName) name = api.getPlayerName(pId) || api.getPlayerName(String(pId)) || "";
 if (!name && api.getPlayerNames) {
   var namesObj = api.getPlayerNames();
   if (namesObj && namesObj[pId]) name = namesObj[pId];
 }
 if (!name && api.getPlayerIds) {
   var ids = api.getPlayerIds();
   for (var i = 0; i < ids.length; i++) {
     if (String(ids[i]) === String(pId)) {
       if (api.getEntityName) name = api.getEntityName(ids[i]);
       if (!name && api.getPlayerName) name = api.getPlayerName(ids[i]);
       if (name) break;
     }
   }
 }
}
} catch (e) {}
if (!name && typeof playerName === "function") {
try { name = playerName(pId); } catch (e2) {}
}
return name || "Miner";
}

function executeForge(pId, tier) {
var pName = getForgePlayerName(pId);

function findItemSlot(targetName) {
for (var s = 0; s < 40; s++) {
 var it = null;
 try { it = api.getItemSlot(pId, s); } catch (e) {}
 if (it) {
   var dName = (it.attributes && (it.attributes.customDisplayName || it.attributes.displayName)) || "";
   var baseName = it.name || "";
   if (targetName === "BaseMoonstonePick") {
     if (baseName === "Moonstone Pickaxe" && (!dName || dName === "Moonstone Pickaxe")) return s;
   } else if (targetName === "Magmasteel") {
     if (dName === "Magmasteel Pickaxe" || baseName === "Magmasteel Pickaxe") return s;
   } else if (targetName === "Amethist") {
     if (dName === "Amethist Pickaxe" || baseName === "Amethist Pickaxe" || dName === "Amethite Pickaxe" || baseName === "Amethite Pickaxe") return s;
   } else if (targetName === "Spectral") {
     if (dName === "Spectral Staff" || baseName === "Spectral Staff" || dName === "Astral Staff" || baseName === "Astral Staff") return s;
   } else if (targetName === "BaseBow") {
     if (baseName === "Astral Bow" || dName === "Astral Bow" || baseName === "Diamond Bow" || dName === "Diamond Bow" || (baseName.indexOf("Bow") !== -1 && dName !== "Frozen Mist")) return s;
   }
 }
}
return -1;
}

function getAmt(itemName) {
try { return api.getInventoryItemAmount(pId, itemName) || 0; } catch (e) { return 0; }
}

function removeAmt(itemName, count) {
try { api.removeItemName(pId, itemName, count); } catch (e) {}
}

function clearSlot(slot) {
try { api.setItemSlot(pId, slot, "Air"); } catch (e) {}
}

/* TIER 1: MAGMASTEEL PICKAXE (x2) */
if (tier === 1) {
var pickSlot = findItemSlot("BaseMoonstonePick");
var magmaCount = getAmt("Magma");
var diaCount = getAmt("Diamond");
var tulipCount = getAmt("Orange Tulip") || getAmt("Orange Flower");

var missing = [];
if (pickSlot === -1) missing.push("1x Moonstone Pickaxe");
if (magmaCount < 350) missing.push((350 - magmaCount) + "x more Magma");
if (diaCount < 60) missing.push((60 - diaCount) + "x more Diamond");
if (tulipCount < 30) missing.push((30 - tulipCount) + "x more Orange Tulip");

if (missing.length > 0) {
 api.sendMessage(pId, "⚒️ [TIER 1 FORGE: MAGMASTEEL PICKAXE (x2)]", { color: "#FF6D00" });
 api.sendMessage(pId, "❌ Missing ingredients: " + missing.join(", "), { color: "red" });
 try { api.playSound(pId, "anvil_land", 0.8, 0.6); } catch (eS) {}
 return;
}

clearSlot(pickSlot);
removeAmt("Magma", 350);
removeAmt("Diamond", 60);
if (getAmt("Orange Tulip") >= 30) removeAmt("Orange Tulip", 30);
else removeAmt("Orange Flower", 30);

try {
 var givenM = false;
try { api.giveItem(pId, "Magmasteel Pickaxe", 1, { customDisplayName: "Magmasteel Pickaxe", customAttributes: { customDescription: "Tier 1 Forged Tool • x2 Mining Multiplier" } }); givenM = true; } catch (eM1) {}
if (!givenM) { try { api.giveItem(pId, "Magmasteel Pickaxe", 1); } catch (eM2) {} }
} catch (eG) {}

try { api.playSound(pId, "anvil_use", 1.0, 1.4); } catch (eP) {}
playUpgradeEffect(pId);

/* Broadcast real player name */
try {
 api.broadcastMessage([
   { icon: "fa-solid fa-fire", style: { color: "#FF6D00" } },
   { str: " [LEGENDARY FORGE] ", style: { color: "#FF6D00", fontWeight: "bold" } },
   { str: pName, style: { color: "#00FFFF", fontWeight: "bold" } },
   { str: " has forged the ", style: { color: "#FFFFFF" } },
   { str: "MAGMASTEEL PICKAXE (x2 MULTIPLIER)!", style: { color: "#FF6D00", fontWeight: "bold" } }
 ]);
} catch (eB) {}
fly(pId, [
 { icon: "Diamond Pickaxe", style: { color: "#FF6D00" } },
 { str: " LEGENDARY FORGE: MAGMASTEEL PICKAXE (x2)! ", style: { color: "#FFD700", fontWeight: "bold" } }
], 70);
return;
}

/* TIER 2: AMETHIST PICKAXE (x4) */
if (tier === 2) {
var magSlot = findItemSlot("Magmasteel");
var diaCount2 = getAmt("Diamond");
var moonCount2 = getAmt("Moonstone");
var goldCount2 = getAmt("Gold Bar");
var alliumCount2 = getAmt("Allium");

var missing2 = [];
if (magSlot === -1) missing2.push("1x Magmasteel Pickaxe");
if (diaCount2 < 140) missing2.push((140 - diaCount2) + "x more Diamond");
if (moonCount2 < 80) missing2.push((80 - moonCount2) + "x more Moonstone");
if (goldCount2 < 100) missing2.push((100 - goldCount2) + "x more Gold Bar");
if (alliumCount2 < 60) missing2.push((60 - alliumCount2) + "x more Allium");

if (missing2.length > 0) {
 api.sendMessage(pId, "⚒️ [TIER 2 FORGE: AMETHIST PICKAXE (x4)]", { color: "#D500F9" });
 api.sendMessage(pId, "❌ Missing ingredients: " + missing2.join(", "), { color: "red" });
 try { api.playSound(pId, "anvil_land", 0.8, 0.6); } catch (eS2) {}
 return;
}

clearSlot(magSlot);
removeAmt("Diamond", 140);
removeAmt("Moonstone", 80);
removeAmt("Gold Bar", 100);
removeAmt("Allium", 60);

try {
 var givenA = false;
try { api.giveItem(pId, "Amethist Pickaxe", 1, { customDisplayName: "Amethist Pickaxe", customAttributes: { customDescription: "Tier 2 Forged Tool • x4 Mining Multiplier" } }); givenA = true; } catch (eA1) {}
if (!givenA) { try { api.giveItem(pId, "Amethite Pickaxe", 1, { customDisplayName: "Amethist Pickaxe", customAttributes: { customDescription: "Tier 2 Forged Tool • x4 Mining Multiplier" } }); givenA = true; } catch (eA2) {} }
if (!givenA) { try { api.giveItem(pId, "Amethite Pickaxe", 1); } catch (eA3) {} }
} catch (eG2) {}

try { api.playSound(pId, "anvil_use", 1.0, 1.5); } catch (eP2) {}
playUpgradeEffect(pId);

/* Broadcast real player name */
try {
 api.broadcastMessage([
   { icon: "fa-solid fa-gem", style: { color: "#D500F9" } },
   { str: " [LEGENDARY FORGE] ", style: { color: "#D500F9", fontWeight: "bold" } },
   { str: pName, style: { color: "#00FFFF", fontWeight: "bold" } },
   { str: " has forged the ", style: { color: "#FFFFFF" } },
   { str: "AMETHIST PICKAXE (x4 MULTIPLIER)!", style: { color: "#D500F9", fontWeight: "bold" } }
 ]);
} catch (eB2) {}
fly(pId, [
 { icon: "Diamond Pickaxe", style: { color: "#D500F9" } },
 { str: " LEGENDARY FORGE: AMETHIST PICKAXE (x4)! ", style: { color: "#E040FB", fontWeight: "bold" } }
], 70);
return;
}

/* TIER 3: SPECTRAL STAFF (x6 MULTITOOL) */
if (tier === 3) {
var ameSlot = findItemSlot("Amethist");
var diaCount3 = getAmt("Diamond");
var moonCount3 = getAmt("Moonstone");
var goldCount3 = getAmt("Gold Bar");
var ironCount3 = getAmt("Iron Bar");
var flowerCount3 = getAmt("Forget-Me-Not");
var stickCount3 = getAmt("Stick") || getAmt("Sticks") || getAmt("Wood");

var missing3 = [];
if (ameSlot === -1) missing3.push("1x Amethist Pickaxe");
if (diaCount3 < 220) missing3.push((220 - diaCount3) + "x more Diamond");
if (moonCount3 < 150) missing3.push((150 - moonCount3) + "x more Moonstone");
if (goldCount3 < 150) missing3.push((150 - goldCount3) + "x more Gold Bar");
if (ironCount3 < 100) missing3.push((100 - ironCount3) + "x more Iron Bar");
if (flowerCount3 < 100) missing3.push((100 - flowerCount3) + "x more Forget-Me-Not");
if (stickCount3 < 40) missing3.push((40 - stickCount3) + "x more Sticks");

if (missing3.length > 0) {
 api.sendMessage(pId, "⚒️ [TIER 3 FORGE: SPECTRAL STAFF (x6 MULTITOOL)]", { color: "#00E5FF" });
 api.sendMessage(pId, "❌ Missing ingredients: " + missing3.join(", "), { color: "red" });
 try { api.playSound(pId, "anvil_land", 0.8, 0.6); } catch (eS3) {}
 return;
}

clearSlot(ameSlot);
removeAmt("Diamond", 220);
removeAmt("Moonstone", 150);
removeAmt("Gold Bar", 150);
removeAmt("Iron Bar", 100);
removeAmt("Forget-Me-Not", 100);
if (getAmt("Stick") >= 40) removeAmt("Stick", 40);
else if (getAmt("Sticks") >= 40) removeAmt("Sticks", 40);
else removeAmt("Wood", 40);

try {
 var givenS = false;
try { api.giveItem(pId, "Spectral Staff", 1, { customDisplayName: "Spectral Staff", customAttributes: { customDescription: "Tier 3 Legendary Tool • x6 Mining Multiplier • Universal Instant Mining Speed" } }); givenS = true; } catch (eS1) {}
if (!givenS) { try { api.giveItem(pId, "Astral Staff", 1, { customDisplayName: "Spectral Staff", customAttributes: { customDescription: "Tier 3 Legendary Tool • x6 Mining Multiplier • Universal Instant Mining Speed" } }); givenS = true; } catch (eS2) {} }
if (!givenS) { try { api.giveItem(pId, "Spectral Staff", 1); } catch (eS3) {} }
} catch (eG3) {}

try { api.playSound(pId, "anvil_use", 1.0, 1.6); } catch (eP3) {}
playUpgradeEffect(pId);

/* Broadcast real player name */
try {
 api.broadcastMessage([
   { icon: "fa-solid fa-wand-magic-sparkles", style: { color: "#00E5FF" } },
   { str: " [LEGENDARY FORGE] ", style: { color: "#00E5FF", fontWeight: "bold" } },
   { str: pName, style: { color: "#00FFFF", fontWeight: "bold" } },
   { str: " has forged the mystical ", style: { color: "#FFFFFF" } },
   { str: "SPECTRAL STAFF (x6 MULTITOOL)!", style: { color: "#00F5FF", fontWeight: "bold" } }
 ]);
} catch (eB3) {}
fly(pId, [
 { icon: "Diamond Pickaxe", style: { color: "#00E5FF" } },
 { str: " LEGENDARY FORGE: SPECTRAL STAFF (x6)! ", style: { color: "#00F5FF", fontWeight: "bold" } }
], 75);
return;
}

/* TIER 4: VENOM DRILL (3x3 AREA MINER) */
if (tier === 4) {
var specSlot = findItemSlot("Spectral");
var diaCount4 = getAmt("Diamond");
var moonCount4 = getAmt("Moonstone");
var ironCount4 = getAmt("Iron Bar");
var goldCount4 = getAmt("Gold Bar");
var coalCount4 = getAmt("Coal");
var daisyCount4 = getAmt("Daisy") || getAmt("White Flower");

var missing4 = [];
if (specSlot === -1) missing4.push("1x Spectral Staff");
if (diaCount4 < 350) missing4.push((350 - diaCount4) + "x more Diamond");
if (moonCount4 < 250) missing4.push((250 - moonCount4) + "x more Moonstone");
if (ironCount4 < 300) missing4.push((300 - ironCount4) + "x more Iron Bar");
if (goldCount4 < 300) missing4.push((300 - goldCount4) + "x more Gold Bar");
if (coalCount4 < 300) missing4.push((300 - coalCount4) + "x more Coal");
if (daisyCount4 < 150) missing4.push((150 - daisyCount4) + "x more Daisy");

if (missing4.length > 0) {
 api.sendMessage(pId, "⚒️ [TIER 4 FORGE: VENOM DRILL (3x3 AREA)]", { color: "#00E676" });
 api.sendMessage(pId, "❌ Missing ingredients: " + missing4.join(", "), { color: "red" });
 try { api.playSound(pId, "anvil_land", 0.8, 0.6); } catch (eS4) {}
 return;
}

clearSlot(specSlot);
removeAmt("Diamond", 350);
removeAmt("Moonstone", 250);
removeAmt("Iron Bar", 300);
removeAmt("Gold Bar", 300);
removeAmt("Coal", 300);
if (getAmt("Daisy") >= 150) removeAmt("Daisy", 150);
else removeAmt("White Flower", 150);

try {
 var givenV = false;
try { api.giveItem(pId, "Venom Drill", 1, { customDisplayName: "Venom Drill", customAttributes: { customDescription: "Tier 4 Master Tool • 3x3 Area Mining Machine" } }); givenV = true; } catch (eV1) {}
if (!givenV) { try { api.giveItem(pId, "Serpentite Pickaxe", 1, { customDisplayName: "Venom Drill", customAttributes: { customDescription: "Tier 4 Master Tool • 3x3 Area Mining Machine" } }); givenV = true; } catch (eV2) {} }
if (!givenV) { try { api.giveItem(pId, "Serpentite Pickaxe", 1); } catch (eV3) {} }
} catch (eG4) {}

try { api.playSound(pId, "anvil_use", 1.0, 1.8); } catch (eP4) {}
playUpgradeEffect(pId);

/* Broadcast real player name */
try {
 api.broadcastMessage([
   { icon: "fa-solid fa-dragon", style: { color: "#00E676" } },
   { str: " [LEGENDARY FORGE] ", style: { color: "#00E676", fontWeight: "bold" } },
   { str: pName, style: { color: "#00FFFF", fontWeight: "bold" } },
   { str: " has forged the ultimate ", style: { color: "#FFFFFF" } },
   { str: "VENOM DRILL (3x3 AREA)!", style: { color: "#00E676", fontWeight: "bold" } }
 ]);
} catch (eB4) {}
fly(pId, [
 { icon: "fa-solid fa-dragon", style: { color: "#00E676" } },
 { str: " LEGENDARY FORGE: VENOM DRILL (3x3 AREA)! ", style: { color: "#00E676", fontWeight: "bold" } }
], 80);
return;
}

/* WEAPON: FROZEN MIST (MULTISHOT BOW • 5S FREEZE) */
if (tier === "bow" || tier === 5) {
var bowSlot = findItemSlot("BaseBow");
var diaCount5 = getAmt("Diamond");
var moonCount5 = getAmt("Moonstone");
var iceCount5 = getAmt("Ice") + getAmt("Snow") + getAmt("Bluebell") + getAmt("Forget-Me-Not");

var missing5 = [];
if (bowSlot === -1) missing5.push("1x Bow (Astral Bow or Diamond Bow)");
if (diaCount5 < 120) missing5.push((120 - diaCount5) + "x more Diamond");
if (moonCount5 < 100) missing5.push((100 - moonCount5) + "x more Moonstone");
if (iceCount5 < 50) missing5.push((50 - iceCount5) + "x more Ice / Snow / Bluebell");

if (missing5.length > 0) {
 api.sendMessage(pId, "❄️ [FORGE: FROZEN MIST (MULTISHOT FREEZE BOW)]", { color: "#00E5FF" });
 api.sendMessage(pId, "❌ Missing ingredients: " + missing5.join(", "), { color: "red" });
 try { api.playSound(pId, "anvil_land", 0.8, 0.6); } catch (eS5) {}
 return;
}

clearSlot(bowSlot);
removeAmt("Diamond", 120);
removeAmt("Moonstone", 100);

var iceNeeded = 50;
var iceItems = ["Ice", "Snow", "Bluebell", "Forget-Me-Not"];
for (var k = 0; k < iceItems.length; k++) {
 var curAmt = getAmt(iceItems[k]);
 if (curAmt > 0 && iceNeeded > 0) {
   var rem = Math.min(curAmt, iceNeeded);
   removeAmt(iceItems[k], rem);
   iceNeeded -= rem;
 }
}

var given = false;
try {
 api.giveItem(pId, "Astral Bow", 1, {
   customDisplayName: "Frozen Mist",
   customAttributes: { customDescription: "Legendary Weapon • Shoots 3 Arrows (Multishot) • Freezes targets for 5 seconds!" }
 });
 given = true;
} catch (eA) {}

if (!given) {
 try {
   api.giveItem(pId, "Diamond Bow", 1, {
     customDisplayName: "Frozen Mist",
     customAttributes: { customDescription: "Legendary Weapon • Shoots 3 Arrows (Multishot) • Freezes targets for 5 seconds!" }
   });
 } catch (eD) {}
}

try { api.giveItem(pId, "Arrow", 64); } catch (eArr) {}
try { api.playSound(pId, "glass_break", 1.0, 1.5); } catch (eP5) {}
playUpgradeEffect(pId);

/* Broadcast real player name */
try {
 api.broadcastMessage([
   { icon: "fa-solid fa-snowflake", style: { color: "#00E5FF" } },
   { str: " [LEGENDARY FORGE] ", style: { color: "#00E5FF", fontWeight: "bold" } },
   { str: pName, style: { color: "#00FFFF", fontWeight: "bold" } },
   { str: " has forged the legendary weapon ", style: { color: "#FFFFFF" } },
   { str: "FROZEN MIST (MULTISHOT BOW)!", style: { color: "#00E5FF", fontWeight: "bold" } }
 ]);
} catch (eB5) {}
fly(pId, [
 { icon: "fa-solid fa-snowflake", style: { color: "#00E5FF" } },
 { str: " LEGENDARY FORGE: FROZEN MIST (MULTISHOT BOW)! ", style: { color: "#00E5FF", fontWeight: "bold" } }
], 80);
return;
}
}
globalThis.executeForge = executeForge;

/* ----------------- PURGE LEGACY SHOP CATEGORIES ----------------------- */
function purgeOldShopCategories() {
var legacyItems = ["graphics_toggle", "graphics", "mode", "toggle", "graphics_mode"];
for (var i = 0; i < legacyItems.length; i++) {
try { api.deleteShopItem("graphics", legacyItems[i]); } catch (e1) {}
}
try {
if (api.removeShopCategory) api.removeShopCategory("graphics");
} catch (e2) {}
}

/* --------------------------- BUILD THE MENUS ---------------------------- */
function buildCategories() {
try { purgeOldShopCategories(); } catch (e0) {}
try {
api.configureShopCategory("power", {
 customTitle: "Power Upgrade",
 description: [{ icon: "fa-solid fa-star", style: { color: "gold" } }, " Upgrade your power with Points"],
 sortPriority: 10, autoSelectCategory: true
});
api.configureShopCategory("remove", {
 customTitle: "Remove Upgrade",
 description: [{ icon: "fa-solid fa-rotate-left", style: { color: "aqua" } }, " Refund levels for Points back (30% loss)"],
 sortPriority: 7
});
api.configureShopCategory("homes", {
 customTitle: "Homes",
 description: [{ icon: "fa-solid fa-house", style: { color: "yellow" } }, " Set, delete, and teleport to infinite homes"],
 sortPriority: 5
});
api.configureShopCategory("info", {
 customTitle: "How To Play",
 description: "Mine blocks, level up, become unstoppable",
 sortPriority: 1
});
} catch (e) {}
}

function buildInfoItems() {
try {
api.createShopItem("info", "how", {
 image: "Diamond Pickaxe", customTitle: "Mine = Points",
 description: "Fill the bar (Lv1 = " + BASE_BLOCKS + " blocks) to get +1 point AND level up. No limiter - scales infinitely with your level!",
 canBuy: false
});
api.createShopItem("info", "spend", {
 image: "Gold Coin", customTitle: "Spend Points",
 description: "Power tab: pick +1 / +5 / +10 / +all then BUY. Defense max 30, Regen max 3.",
 canBuy: false
});
api.createShopItem("info", "refund", {
 image: "Book", customTitle: "Refunds",
 description: "Remove Upgrade tab gives back " + Math.floor(REFUND_KEEP * 100) + "% of spent points.",
 canBuy: false
});
api.createShopItem("info", "tools", {
 image: "Amethist Pickaxe", customTitle: "Special Tools",
 description: "Amethist = x4, Magmasteel = x2, Spectral Staff = x6 Multitool, Venom Drill = 3x3 Area, Frozen Mist = Multishot Bow! Type /recipes to view forge recipes.",
 canBuy: false
});
api.createShopItem("info", "daily", {
 image: "Gold Clock", customTitle: "Daily Stats Multiplier",
 description: "+0.1x blocks mined multiplier every 10 min played today (caps at 2.0x). Resets daily.",
 canBuy: false
});
api.createShopItem("info", "homes_info", {
 image: "Compass", customTitle: "Infinite Homes",
 description: "Use Homes tab or /sethome, /delhome, /home to manage infinite homes!",
 canBuy: false
});
} catch (e) {}
}

function buildUtilityItems() {
try {
api.createShopItem(UTILITY_TAB_KEY, "rtp", {
 image: "Compass", customTitle: "Random Teleport (RTP)",
 description: "Teleports you up to " + RTP_RADIUS + " blocks away. Cooldown " + (RTP_COOLDOWN_MS / 1000) + "s.",
 userInput: { type: "dropdown", dropdownOptions: ["GO!"], initialValue: "GO!" },
 buyButtonText: [{ icon: "fa-solid fa-compass", style: { color: "cyan" } }, " TELEPORT"],
 canBuy: true,
 sortPriority: 100
});
api.createShopItem(UTILITY_TAB_KEY, "graphics_toggle", {
 image: "Diamond",
 customTitle: "Graphics Options",
 description: "High = Show Flying Text & Animations | Low = Disable Flying Text & Animations",
 userInput: { type: "dropdown", dropdownOptions: ["High (Normal)", "Low (Disable Flying Text & Animations)"], initialValue: "High (Normal)" },
 buyButtonText: "APPLY",
 canBuy: true,
 sortPriority: 50
});
} catch (e) {}
}

function refreshUtilityItems(id) {
var s = st(id);
var isHigh = (s.graphicsMode !== "Low");
var title = isHigh ? "Graphics: HIGH [Animations & Flying Text ON]" : "Graphics: LOW [Animations & Flying Text OFF]";
var desc = isHigh ? "High Graphics (Default): Particle effects & flying text are ENABLED. Select Low to disable." : "Low Graphics: Particle effects & flying text are DISABLED for max performance. Select High to enable.";
var btnText = isHigh ? "SWITCH TO LOW" : "SWITCH TO HIGH";
var itemData = {
image: isHigh ? "Diamond" : "Stone",
customTitle: title,
description: desc,
userInput: {
 type: "dropdown",
 dropdownOptions: ["High (Animations & Flying Text ON)", "Low (Disable Flying Text & Animations)"],
 initialValue: isHigh ? "High (Animations & Flying Text ON)" : "Low (Disable Flying Text & Animations)"
},
buyButtonText: btnText,
canBuy: true,
sortPriority: 50
};
try {
api.createShopItemForPlayer(id, UTILITY_TAB_KEY, "graphics_toggle", itemData);
} catch (e) {}
}

/* Global templates for Homes tab using authentic Compass icon */
function buildHomesTemplateItems() {
try {
api.createShopItem("homes", "set_home", {
 image: "Compass",
 badge: { text: "Create Home!", type: "new" },
 customTitle: "Set Home",
 description: "Sets a home at your current position",
 userInput: { type: "text", placeholderText: "Name of Home", wordCharsOnly: false },
 buyButtonText: "Set",
 canBuy: true,
 sortPriority: 1000
});
api.createShopItem("homes", "del_home", {
 image: "Compass",
 badge: { text: "Delete Home!", type: "new" },
 customTitle: "Delete Home",
 description: "Delets a home",
 userInput: { type: "text", placeholderText: "Name of Home", wordCharsOnly: false },
 buyButtonText: "Delete",
 canBuy: true,
 sortPriority: 999
});
} catch (e) {}
}

function refreshHomesForPlayer(id) {
var s = st(id);
try {
api.createShopItemForPlayer(id, "homes", "set_home", {
 image: "Compass",
 badge: { text: "Create Home!", type: "new" },
 customTitle: "Set Home",
 description: "Sets a home at your current position",
 userInput: { type: "text", placeholderText: "Name of Home", wordCharsOnly: false },
 buyButtonText: "Set",
 canBuy: true,
 sortPriority: 1000
});
api.createShopItemForPlayer(id, "homes", "del_home", {
 image: "Compass",
 badge: { text: "Delete Home!", type: "new" },
 customTitle: "Delete Home",
 description: "Delets a home",
 userInput: { type: "text", placeholderText: "Name of Home", wordCharsOnly: false },
 buyButtonText: "Delete",
 canBuy: true,
 sortPriority: 999
});

var homes = s.homes || {};
var names = Object.keys(homes);
for (var i = 0; i < names.length; i++) {
 var name = names[i];
 var c = homes[name];
 var coordsStr = c[0] + " " + c[1] + " " + c[2];
 api.createShopItemForPlayer(id, "homes", "home_tp_" + name, {
   badge: { text: "Infinte Homes!", type: "lucky" },
   image: "Compass",
   customTitle: name,
   description: coordsStr,
   buyButtonText: "TP",
   canBuy: true,
   sortPriority: 500 - i
 });
}
} catch (e) {}
}

function refreshShop(id) {
var s = st(id);
for (var i = 0; i < STAT_KEYS.length; i++) {
var key = STAT_KEYS[i];
var cfg = STATS[key];
var icon = STAT_ICONS[key];
var lv = s.lv[key] || 0;
var maxStatLv = cfg.maxLv || MAX_LEVEL;
var maxBuy = Math.min(Math.floor(s.pts / cfg.cost), maxStatLv - lv);
if (maxBuy < 0) maxBuy = 0;
var refund1 = Math.floor(cfg.cost * REFUND_KEEP);

var buyOptions = [];
var refundOptions = [];

if (maxStatLv === 1) {
 buyOptions = [{ option: "+1", cost: cfg.cost }];
 refundOptions = [{ option: "-1", cost: -refund1 }];
} else {
 buyOptions = [
   { option: "+1",   cost: cfg.cost },
   { option: "+5",   cost: cfg.cost * 5 },
   { option: "+10",  cost: cfg.cost * 10 },
   { option: "+all", cost: maxBuy * cfg.cost }
 ];
 refundOptions = [
   { option: "-1",   cost: -refund1 },
   { option: "-5",   cost: -refund1 * Math.min(5, lv) },
   { option: "-10",  cost: -refund1 * Math.min(10, lv) },
   { option: "-all", cost: -refund1 * lv }
 ];
}

try {
 api.createShopItemForPlayer(id, "power", key, {
   image: icon,
   customTitle: [{ str: key + "  ", style: { color: "white" } },
                 { str: "Lv " + lv + "/" + maxStatLv, style: { color: lv > 0 ? (lv >= maxStatLv ? "gold" : "green") : "red" } }],
   description: [
     { icon: icon }, { str: " " + cfg.desc, style: { color: "orange" } }
   ],
   userInput: {
     type: "dropdown",
     dropdownOptions: buyOptions,
     initialValue: "+1"
   },
   buyButtonText: [{ icon: "fa-solid fa-star", style: { color: "gold" } },
                   " BUY (" + cfg.cost + "/lvl)"],
   canBuy: s.pts >= cfg.cost && lv < maxStatLv,
   onBoughtMessage: key + " upgraded!"
 });
 api.createShopItemForPlayer(id, "remove", key, {
   image: icon,
   customTitle: [{ str: key + "  ", style: { color: "white" } },
                 { str: "Lv " + lv + "/" + maxStatLv, style: { color: lv > 0 ? "green" : "red" } }],
   description: [
     { icon: icon },
     { str: " Remove " + key + " levels", style: { color: "gray" } }
   ],
   userInput: {
     type: "dropdown",
     dropdownOptions: refundOptions,
     initialValue: "-1"
   },
   buyButtonText: [{ icon: "fa-solid fa-star", style: { color: "gold" } }, " REFUND"],
   canBuy: lv > 0
 });
} catch (e) {}
}

/* Cheeky 400 Level Ability (Does not show in sidebar, only in shop with '?' icon) */
var curseLv = s.lv.Curse || 0;
var canBuyCurse = (s.level >= 400 && curseLv === 0 && s.pts >= 400);
try {
api.createShopItemForPlayer(id, "power", "Curse", {
 image: "Question Mark",
 customTitle: [
   { icon: "fa-solid fa-question", style: { color: "#D500F9" } },
   { str: " ? ", style: { color: "#D500F9", fontWeight: "bold" } },
   { str: curseLv > 0 ? (s.curseEnabled !== false ? "[ENABLED]" : "[DISABLED]") : "(Lv 400 Ability)",
     style: { color: curseLv > 0 ? (s.curseEnabled !== false ? "#00E676" : "#FF5252") : "gray", fontWeight: "bold" } }
 ],
 description: curseLv > 0 ? (s.curseEnabled !== false ? "Curse: ENABLED! Hits against players inflict Blindness & Slowness II for 10s (Click to Toggle OFF)." : "Curse: DISABLED! Effects paused (Click to Toggle ON).") : "I wonder what this could do....",
 buyButtonText: curseLv > 0 ? (s.curseEnabled !== false ? "TOGGLE OFF" : "TOGGLE ON") : [{ icon: "fa-solid fa-star", style: { color: "gold" } }, " BUY (400 pts)"],
 canBuy: canBuyCurse || curseLv > 0,
 onBoughtMessage: curseLv > 0 ? "Curse toggled!" : "Curse Unlocked: Hits against players inflict Blindness & Slowness II for 10 seconds!"
});
} catch (eCurse) {}

/* Purge any stale legacy graphics tab items for player */
var legacyItems = ["graphics_toggle", "graphics", "mode", "toggle", "graphics_mode"];
for (var k = 0; k < legacyItems.length; k++) {
try { api.deleteShopItemForPlayer(id, "graphics", legacyItems[k]); } catch (eP) {}
try { api.resetShopItemForPlayer(id, "graphics", legacyItems[k]); } catch (eR) {}
}
try {
if (api.removeShopCategoryForPlayer) api.removeShopCategoryForPlayer(id, "graphics");
} catch (eRC) {}

/* Guaranteed +0.1x Daily Multiplier Info Item (overrides any stale cached string) */
try {
api.createShopItemForPlayer(id, "info", "daily", {
 image: "Gold Clock",
 customTitle: "Daily Stats Multiplier",
 description: "+0.1x blocks mined multiplier every 10 min played today (caps at 2.0x). Resets daily.",
 canBuy: false
});
} catch (eDailyInfo) {}

refreshUtilityItems(id);
refreshHomesForPlayer(id);
}

function openMenu(id) {
refreshShop(id);
refreshHomesForPlayer(id);
var s = st(id);
try { api.openShop(id, true, "power"); } catch (e) {}
shopInfo(id, [{ icon: "fa-solid fa-star", style: { color: "gold" } },
" Points: " + s.pts + " - bar at " + Math.floor(s.prog) + "/" + blocksForNextPoint(id) + " (Lv " + s.level + ")"]);
}

function openHomesMenu(id) {
refreshHomesForPlayer(id);
try { api.openShop(id, true, "homes"); } catch (e) {}
}

/* ------------------------------ CALLBACKS ------------------------------- /
onPlayerJoin = function (id) {
try {
/ 1. ALWAYS spawn player at exact spawn position on join */
try {
 if (api.setPosition) {
   api.setPosition(id, SPAWN_X, SPAWN_Y, SPAWN_Z);
 }
} catch (eSpawn) {}

/* 2. Enforce Lobby Player Limit: 15 max */
var currentIds = [];
try { currentIds = api.getPlayerIds(); } catch (e) {}
if (currentIds.length > MAX_PLAYERS && !isAdmin(id) && !isOwner(id)) {
 try {
   api.sendMessage(id, "Lobby is full (15/15)! Please join another lobby.", { color: "red" });
   api.kickPlayer(id, "Lobby full (15/15)");
 } catch (e) {}
 return;
}

load(id);
purgeOldShopCategories();
st(id).auraActive = true;
checkLobbySwitch(id);
checkDailyReset(id);

var s = st(id);
var pName = playerName(id) || "Player";

/* Simple owner join message (no glaze, no particle explosion, no big screen popup) */
if (isOwner(id)) {
 try {
   api.broadcastMessage([
     { icon: "fa-solid fa-crown", style: { color: "#FFD700" } },
     { str: " [OWNER] ", style: { color: "#FFD700", fontWeight: "bold" } },
     { str: pName, style: { color: "#00FFFF", fontWeight: "bold" } },
     { str: " joined the game.", style: { color: "#FFFFFF" } }
   ]);
 } catch (e) {}
}

/* Launch tutorial runway for first-time miner (no starter kit given - separate code block) */
if (!s.hasCompletedTutorial && !s.tutorialStep) {
 startNewbieTutorial(id);
}

applyStats(id);
setupLeaderboard(id);
hud(id);
refreshShop(id);

setOpt(id, "showProgressBar", true);
setOpt(id, "touchscreenActionButton", [{ icon: "fa-solid fa-star", style: { color: "gold" } }, " UPGRADES"]);

api.sendMessage(id, [{ icon: "Diamond Pickaxe" },
 " MINE FOR UPGRADES: /menu for stats, /homes for homes, G = leaderboard!"],
 { color: "yellow" });
} catch (eJoin) {}
};

onPlayerLeave = function (id) {
try {
save(id);
delete P[id];
delete rtpAt[id];
delete lastMult[id];
delete spawnMsgAt[id];
delete lastKnownHeldItem[id];
delete victimBlindTimer[id];
delete victimFrozenTimer[id];
delete homeCooldownUntil[id];
delete tutArrowOn[id];
delete tutClearAt[id];
} catch (eLeave) {}
};

onRespawnRequest = function (id) {
try {
if (victimBlindTimer[id]) {
 try { api.setClientOptionToDefault(id, "fogChunkDistanceOverride"); } catch (e1) {}
 try { api.setClientOptionToDefault(id, "fogColourOverride"); } catch (e2) {}
 try { api.setClientOptionToDefault(id, "cameraTint"); } catch (e3) {}
 delete victimBlindTimer[id];
}
if (victimFrozenTimer[id]) {
 try { api.setClientOptionToDefault(id, "speedMultiplier"); } catch (eF1) {}
 try { api.setClientOptionToDefault(id, "jumpAmount"); } catch (eF2) {}
 try { api.setClientOptionToDefault(id, "cameraTint"); } catch (eF3) {}
 try { api.setClientOptionToDefault(id, "fogColourOverride"); } catch (eF4) {}
 try { api.setClientOptionToDefault(id, "fogChunkDistanceOverride"); } catch (eF5) {}
 delete victimFrozenTimer[id];
delete homeCooldownUntil[id];
}
applyStats(id);
var maxHp = Math.round(20 + 10 * (st(id).lv.Health || 0));
try { api.setHealth(id, maxHp); } catch (e) {}
hud(id);
updateLeaderboard(id);
} catch (eRespawn) {}
return [SPAWN_X, SPAWN_Y, SPAWN_Z];
};

onPlayerAttemptAltAction = function (id, x, y, z, blockName) {
if (typeof x === "number" && typeof y === "number" && typeof z === "number") {
/* Starter Kit Code Block direct right-click interaction at (24.5, 4, 16.5) */
if (Math.abs(x - STARTER_KIT_X) <= 1.5 && Math.abs(y - STARTER_KIT_Y) <= 1.5 && Math.abs(z - STARTER_KIT_Z) <= 1.5) {
 claimStarterKit(id);
 return true;
}

/* RTP Code Block direct right-click interaction at (27.5, 6, 8.5) */
if (Math.abs(x - RTP_BLOCK_X) <= 1.5 && Math.abs(y - RTP_BLOCK_Y) <= 1.5 && Math.abs(z - RTP_BLOCK_Z) <= 1.5) {
 doRTP(id);
 return true;
}
}
};

tick = function () {
try {
tickCount++;
if (tickCount % 100 === 0) doPeriodicSave();

/* Curse Expiry Check: Restores visual blindness and slowness 2 after 10s */
var nowCurse = getNow();
for (var bId in victimBlindTimer) {
if (victimBlindTimer.hasOwnProperty(bId)) {
 if (nowCurse >= victimBlindTimer[bId]) {
   try { api.setClientOptionToDefault(bId, "fogChunkDistanceOverride"); } catch (e1) {}
   try { api.setClientOptionToDefault(bId, "fogColourOverride"); } catch (e2) {}
   try { api.setClientOptionToDefault(bId, "cameraTint"); } catch (e3) {}
   delete victimBlindTimer[bId];
   applyStats(bId);
   try { api.sendMessage(bId, "✨ [CURED] Curse expired: Blindness & Slowness have worn off!", { color: "lime" }); } catch (e4) {}
 }
}
}

/* Frozen Mist Expiry Check: Enforces immobilization for 5s then thaws */
var nowFreeze = getNow();
for (var fId in victimFrozenTimer) {
if (victimFrozenTimer.hasOwnProperty(fId)) {
 if (nowFreeze < victimFrozenTimer[fId]) {
   try { api.setClientOption(fId, "speedMultiplier", 0.0); } catch (eF1) {}
   try { api.setClientOption(fId, "jumpAmount", 0.0); } catch (eF2) {}
 } else {
   delete victimFrozenTimer[fId];
   try { api.setClientOptionToDefault(fId, "speedMultiplier"); } catch (eFR1) {}
   try { api.setClientOptionToDefault(fId, "jumpAmount"); } catch (eFR2) {}
   try { api.setClientOptionToDefault(fId, "cameraTint"); } catch (eFR3) {}
   try { api.setClientOptionToDefault(fId, "fogColourOverride"); } catch (eFR4) {}
   try { api.setClientOptionToDefault(fId, "fogChunkDistanceOverride"); } catch (eFR5) {}
   applyStats(fId);
   try { api.playSound(fId, "glass_break", 0.7, 1.8); } catch (eFThaw) {}
   try { api.sendMessage(fId, "❄️ [THAWED] You broke free from the ice!", { color: "aqua" }); } catch (eFMsg) {}
   fly(fId, [
     { icon: "fa-solid fa-water", style: { color: "aqua" } },
     { str: " You thawed from the ice! ", style: { color: "aqua", fontWeight: "bold" } }
   ], 50);
 }
}
}

for (var mId in mobFrozenTimer) {
if (mobFrozenTimer.hasOwnProperty(mId)) {
 if (nowFreeze >= mobFrozenTimer[mId]) {
   delete mobFrozenTimer[mId];
   try { api.resetMobSetting(mId, "speed"); } catch (eMR) {}
 }
}
}

/* 200-BLOCK SPAWN RADIUS RESET PROCESSING */
if (isResettingSpawn) {
processSpawnResetTick();
}

/* FAST TOOL SWITCH DETECTION: Runs every tick for instantaneous response.
Prevents normal tools from retaining the Spectral Staff 0.04 break speed! */
var pIds = safeGetPlayerIds();
for (var pi = 0; pi < pIds.length; pi++) {
var pId = pIds[pi];
var currentItem = heldItemName(pId);
if (currentItem !== lastKnownHeldItem[pId]) {
 lastKnownHeldItem[pId] = currentItem;
 applyStats(pId);
 hud(pId);
}
}

/* Periodic checks (every 4 ticks = 200ms) - Zero particle loops for minimal lag */
if (tickCount % 4 === 0) {
var nowAura = getNow();
for (var pi = 0; pi < pIds.length; pi++) {
 var pId = pIds[pi];
 var ps = st(pId);

 /* Tutorial arrow safety sweep: delayed re-clear after RTP, and clear stale arrows
    once the tutorial has moved past the RTP step */
 if (tutClearAt[pId] && nowAura >= tutClearAt[pId]) {
   delete tutClearAt[pId];
   clearTutorialTrail(pId);
 } else if (tutArrowOn[pId] && (ps.hasCompletedTutorial || ps.tutorialStep >= 2)) {
   clearTutorialTrail(pId);
 }

 /* AFK Mining Instant Abort: if player stopped mining even for 1 second (>= 1000ms), cancel warning immediately! */
 if (ps.isAfkWarning && ps.lastMinedTime && (nowAura - ps.lastMinedTime >= 1000)) {
   ps.isAfkWarning = false;
   ps.afkCountdown = 7;
   ps.miningStreakStartTime = 0;
   api.sendMessage(pId, "✅ [AFK CHECK] Safe! You stopped mining. Timer reset.", { color: "lime" });
   try { api.playSound(pId, "harp_pling", 1.0, 1.5); } catch (e) {}
   fly(pId, [
     { icon: "fa-solid fa-check", style: { color: "lime" } },
     { str: " AFK Check Passed - You're safe! ", style: { color: "lime", fontWeight: "bold" } }
   ], 50);
 }

 if (!ps.hasCompletedTutorial && ps.tutorialStep < 1) {
   var pPos = null;
   try { pPos = api.getPosition(pId); } catch (e) {}
   if (pPos) {
     var dx = Math.abs(pPos[0] - SPAWN_X);
     var dz = Math.abs(pPos[2] - SPAWN_Z);
     if (dx > 20 || dz > 20) {
       advanceTutorialToStep2(pId);
     } else if (dx <= 3 && Math.abs(pPos[2] - RTP_BLOCK_Z) <= 3 && Math.abs(pPos[1] - RTP_BLOCK_Y) <= 3) {
       try { api.sendTopRightHelper(pId, "fa-solid fa-compass", "Click RTP Block or type /rtp!"); } catch (e3) {}
     }
   }
 }
}
}

/* Every second (20 ticks): update daily playtime, AFK mining checks, passive regen */
if (tickCount % 20 === 0) {
for (var pi = 0; pi < pIds.length; pi++) {
 var pId = pIds[pi];
 var ps = st(pId);
 var curNow = getNow();
 checkDailyReset(pId);
 ps.dailySeconds = (ps.dailySeconds || 0) + 1;

 /* AFK Mining Check: if mining constantly for 90s, warning countdown from 7s, stop = good /
 if (ps.lastMinedTime && (curNow - ps.lastMinedTime >= 1000)) {
   if (ps.isAfkWarning) {
     ps.isAfkWarning = false;
     ps.afkCountdown = 7;
     api.sendMessage(pId, "✅ [AFK CHECK] Safe! You stopped mining. Timer reset.", { color: "lime" });
     try { api.playSound(pId, "harp_pling", 1.0, 1.5); } catch (e) {}
     fly(pId, [
       { icon: "fa-solid fa-check", style: { color: "lime" } },
       { str: " AFK Check Passed - You're safe! ", style: { color: "lime", fontWeight: "bold" } }
     ], 50);
   }
   ps.miningStreakStartTime = 0;
 } else if (ps.isAfkWarning) {
   ps.afkCountdown = (typeof ps.afkCountdown === "number") ? (ps.afkCountdown - 1) : 7;
   if (ps.afkCountdown > 0) {
     fly(pId, [
       { icon: "fa-solid fa-triangle-exclamation", style: { color: "red" } },
       { str: " ⚠️ AFK MINING: STOP IN " + ps.afkCountdown + "s! ⚠️", style: { color: ps.afkCountdown <= 3 ? "red" : "yellow", fontWeight: "bold" } }
     ], 20);
     api.sendMessage(pId, "⚠️ [AFK CHECK] Continuous mining detected (90s). Please STOP MINING in " + ps.afkCountdown + "s to cancel teleport!", { color: ps.afkCountdown <= 3 ? "red" : "orange" });
     try { api.playSound(pId, "harp_pling", 1.0, 0.4 + (7 - ps.afkCountdown) * 0.1); } catch (e) {}
   } else {
     / Countdown expired while still mining: teleport back to spawn */
     ps.isAfkWarning = false;
     ps.afkCountdown = 7;
     ps.miningStreakStartTime = 0;
     ps.lastMinedTime = 0;
     try { api.setPosition(pId, SPAWN_X, SPAWN_Y, SPAWN_Z); } catch (e) {}
     fly(pId, [
       { icon: "fa-solid fa-bed", style: { color: "red" } },
       { str: " TELEPORTED TO SPAWN: AFK MINING DETECTED! ", style: { color: "red", fontWeight: "bold" } }
     ], 80);
     api.sendMessage(pId, "🚨 [AFK CHECK] Teleported to spawn for 90s+ continuous mining without stopping.", { color: "red" });
   }
 }

 /* Daily multiplier tier announcement every 10 min (600s), up to 2.0x (tier 10 = 6000s) */
 if (ps.dailySeconds > 0 && ps.dailySeconds % 600 === 0 && ps.dailySeconds <= 6000) {
   var dInfo = getDailyStatsMult(ps.dailySeconds);
   fly(pId, [
     { icon: "fa-solid fa-bolt", style: { color: "gold" } },
     { str: " ⚡ DAILY STATS " + (dInfo.isMax ? "MAXED OUT -> 2.0x (MAX CAP)!" : "UPGRADED -> " + dInfo.mult.toFixed(1) + "x!") + " ⚡", style: { color: "yellow", fontWeight: "bold" } }
   ], 60);
   save(pId);
 }

 /* Active Health Regen: now 3 levels, each level is 1/3 of original (+2 HP) */
 if (ps.lv && ps.lv.Regen > 0) {
   var rLv = ps.lv.Regen;
   var shouldRegen = false;
   if (rLv >= 3) shouldRegen = true; // Every 1s (3/3 = 100%)
   else if (rLv === 2 && tickCount % 30 === 0) shouldRegen = true; // Every 1.5s (2/3)
   else if (rLv === 1 && tickCount % 60 === 0) shouldRegen = true; // Every 3s (1/3)
   if (shouldRegen) {
     try {
       var curHp = api.getHealth(pId);
       var maxHp = Math.round(20 + 10 * (ps.lv.Health || 0));
       if (curHp < maxHp) {
         api.setHealth(pId, Math.min(maxHp, curHp + 2));
       }
     } catch (e) {}
   }
 }

 /* Tutorial proximity prompt if player approaches Starter Kit or RTP Code Block */
 if (!ps.hasCompletedTutorial) {
   try {
     var pPos = api.getPosition(pId);
     if (pPos) {
       if (!ps.hasClaimedStarterKit && Math.abs(pPos[0] - STARTER_KIT_X) <= 3 && Math.abs(pPos[2] - STARTER_KIT_Z) <= 3 && Math.abs(pPos[1] - STARTER_KIT_Y) <= 3) {
         api.sendTopRightHelper(pId, "fa-solid fa-gift", "Click Starter Kit block!");
       } else if (ps.tutorialStep < 2 && Math.abs(pPos[0] - RTP_BLOCK_X) <= 3 && Math.abs(pPos[2] - RTP_BLOCK_Z) <= 3 && Math.abs(pPos[1] - RTP_BLOCK_Y) <= 3) {
         api.sendTopRightHelper(pId, "fa-solid fa-compass", "Click RTP Block or type /rtp!");
       }
     }
   } catch (eKitProx) {}
 }
}
}

/* HUD update every 20 ticks (1s) */
if (tickCount % 20 === 0) {
for (var i = 0; i < pIds.length; i++) {
 var m = pointMultiplier(pIds[i]);
 lastMult[pIds[i]] = m;
 hud(pIds[i]);
}
}

if (tickCount % LB_REFRESH_TICKS === 0) updateAllLeaderboards();
} catch (eTickFatal) {}
};

function processMinedIncrement(id, progressAdd) {
var s = st(id);
s.prog += progressAdd;
var need = blocksForNextPoint(id);
var gained = 0;
var oldLevel = s.level;

while (s.prog >= need) {
s.prog -= need;
gained += 1;
s.level += 1;
need = blocksForNextPoint(id);
}
if (gained === 0) return null;
s.pts += gained;
return { gained: gained, totalPts: gained, oldLevel: oldLevel };
}

/* Level Up: only display rank if this level actually reached a NEW rank */
function triggerLevelUp(id, res, mult) {
var s = st(id);
var pos = api.getPosition(id);
playLevelUpEffect(id);

var prevRankName = getRankProgress(id, res.oldLevel).current.name;
var newRankObj = getRankProgress(id, s.level);
var newRankName = newRankObj.current.name;
var hasUnlockedNewRank = (!isOwner(id) && newRankName !== prevRankName);

var msg = [
{ icon: "fa-solid fa-star", style: { color: "gold" } },
{ str: " +" + res.totalPts + " Point" + (res.totalPts === 1 ? "" : "s") + "!  ", style: { color: "yellow" } }
];

/* Only show tool multiplier if mult > 1 (Serpentite has mult 1, so no x6) */
if (mult > 1) {
msg.push({ str: "(x" + mult + " tool) ", style: { color: "orange" } });
}

if (hasUnlockedNewRank) {
msg.push({ str: "LEVEL UP -> Lv " + s.level + " [NEW RANK: " + newRankName + "]!", style: { color: newRankObj.current.color, fontWeight: "bold" } });
} else {
msg.push({ str: "LEVEL UP -> Lv " + s.level + "!", style: { color: "lime", fontWeight: "bold" } });
}

fly(id, msg, 60);

/* Tutorial Step 3: first level-up completion */
if (!s.hasCompletedTutorial) {
s.hasCompletedTutorial = true;
s.tutorialStep = 2;
clearTutorialTrail(id);
fly(id, [
 { icon: "fa-solid fa-star", style: { color: "gold" } },
 { str: " 🌟 TUTORIAL COMPLETE: Type /menu to upgrade stats!", style: { color: "gold", fontWeight: "bold" } }
], 80);
api.sendMessage(id, "🎉 Congratulations on your first Point! Type /menu or tap UPGRADES to enhance your stats!", { color: "lime" });
}

refreshShop(id);
updateLeaderboard(id);
save(id);
}

/* ------------------- ILLEGAL LIQUIDS & SOFTLOCK PREVENTION ------------- */
function isIllegalLiquid(name) {
if (!name) return false;
var low = String(name).toLowerCase();
return low.indexOf("water") !== -1 || low.indexOf("lava") !== -1;
}

function purgeLiquidsAround(cx, cy, cz, radius) {
var r = radius || 2;
for (var dx = -r; dx <= r; dx) {
for (var dy = -r; dy <= r; dy) {
 for (var dz = -r; dz <= r; dz++) {
   try {
     var blk = api.getBlock(cx + dx, cy + dy, cz + dz);
     if (blk && isIllegalLiquid(blk)) {
       api.setBlock(cx + dx, cy + dy, cz + dz, "Air");
     }
   } catch (e) {}
 }
}
}
}

/* ----------------------- 3x3 AREA MINING -------------------------------- */
function mine3x3Area(id, cx, cy, cz, baseMult) {
var normal = null;
try {
var tInfo = api.getPlayerTargetInfo(id);
if (tInfo && tInfo.normal) normal = tInfo.normal;
} catch (e) {}

/* Purge liquids around the 3x3 mining volume so water never softlocks and lava never drops */
purgeLiquidsAround(cx, cy, cz, 3);

var offsets = [];
if (normal && Math.abs(normal[1]) > 0.5) {
for (var dx = -1; dx <= 1; dx) {
 for (var dz = -1; dz <= 1; dz) {
   if (dx === 0 && dz === 0) continue;
   offsets.push([dx, 0, dz]);
 }
}
} else if (normal && Math.abs(normal[0]) > 0.5) {
for (var dy = -1; dy <= 1; dy) {
 for (var dz = -1; dz <= 1; dz) {
   if (dy === 0 && dz === 0) continue;
   offsets.push([0, dy, dz]);
 }
}
} else if (normal && Math.abs(normal[2]) > 0.5) {
for (var dx = -1; dx <= 1; dx) {
 for (var dy = -1; dy <= 1; dy) {
   if (dx === 0 && dy === 0) continue;
   offsets.push([dx, dy, 0]);
 }
}
} else {
for (var dx = -1; dx <= 1; dx) {
 for (var dz = -1; dz <= 1; dz) {
   if (dx === 0 && dz === 0) continue;
   offsets.push([dx, 0, dz]);
 }
}
}

var s = st(id);
var dailyMult = getDailyStatsMult(s.dailySeconds).mult;
var effMult = baseMult * dailyMult;
var extraMined = 0;

for (var i = 0; i < offsets.length; i++) {
var ox = cx + offsets[i][0];
var oy = cy + offsets[i][1];
var oz = cz + offsets[i][2];
var oKey = ox + "," + oy + "," + oz;

if (inSpawn(ox, oy, oz)) continue;
var bName = null;
try { bName = api.getBlock(ox, oy, oz); } catch (e) {}
if (!bName || bName === "Air" || bName === "Bedrock") continue;

if (isIllegalLiquid(bName)) {
 try { api.setBlock(ox, oy, oz, "Air"); } catch (e) {}
 continue;
}

if (placedByPlayer[oKey]) {
 delete placedByPlayer[oKey];
 try { api.setBlock(ox, oy, oz, "Air"); } catch (e) {}
 continue;
}

if (isLobbyFarmCoord(id, ox, oy, oz)) {
 try { api.setBlock(ox, oy, oz, "Air"); } catch (e) {}
 continue;
}
recordMinedCoord(id, ox, oy, oz);

try {
 api.setBlock(ox, oy, oz, "Air");
 purgeLiquidsAround(ox, oy, oz, 1);
 var rootBlock = String(bName).split("|")[0].trim();
 if (!isIllegalLiquid(rootBlock)) {
   var dropItem = ORE_DROPS[rootBlock] || rootBlock;
   if (rootBlock === "Messy Stone" || rootBlock === "Stone") {
     dropItem = "Stone";
   }
   if (!isIllegalLiquid(dropItem)) {
     var dropped = false;
     try {
       api.createItemDrop(ox + 0.5, oy + 0.5, oz + 0.5, dropItem, 1);
       dropped = true;
     } catch (e) {}
     if (!dropped) {
       try { api.giveItem(id, dropItem, 1); } catch (e) {}
     }
   }
 }
 extraMined++;
} catch (e) {}
}

if (extraMined > 0) {
burst([cx, cy, cz]);
s.mined += extraMined;
var res = processMinedIncrement(id, extraMined * effMult);
if (res) {
 triggerLevelUp(id, res, baseMult);
}
}
}

/* ---------------------- BLOCK BREAKING & PLACING ------------------------ */
onPlayerChangeBlock = function (id, x, y, z, fromBlock, toBlock) {
if (restoringBlock) return;

/* Spawn edit protection */
if (inSpawn(x, y, z) && !canBypassSpawn(id)) {
denySpawnEdit(id);
if (fromBlock) {
 restoringBlock = true;
 try { api.setBlock(x, y, z, fromBlock); } catch (e) {}
 restoringBlock = false;
}
return "preventChange";
}

/* Explosive & illegal liquid block placement protection */
if (toBlock !== "Air") {
if (isIllegalLiquid(toBlock)) {
 try { api.setBlock(x, y, z, "Air"); } catch (e) {}
 api.sendMessage(id, "⚠️ Water and Lava are restricted to prevent softlocks!", { color: "red" });
 return "preventChange";
}
var lowBlock = toBlock.toLowerCase();
if (inExplosiveProtectRange(x, z) && (lowBlock.indexOf("tnt") !== -1 || lowBlock.indexOf("bomb") !== -1 || lowBlock.indexOf("c4") !== -1 || lowBlock.indexOf("explosive") !== -1) && !canBypassSpawn(id)) {
 denySpawnExplosive(id);
 return "preventChange";
}
}

/* Purge adjacent liquids in a 2-block radius upon breaking blocks to prevent water softlocks */
purgeLiquidsAround(x, y, z, 2);

/* If broken block was liquid, clear and prevent drop */
if (isIllegalLiquid(fromBlock)) {
try { api.setBlock(x, y, z, "Air"); } catch (e) {}
return;
}

var key = x + "," + y + "," + z;
if (toBlock !== "Air") {
placedByPlayer[key] = true;
if (Object.keys(placedByPlayer).length > 5000) placedByPlayer = {};
return;
}
if (placedByPlayer[key]) { delete placedByPlayer[key]; return; }

/* Anti-Lobby-Farm check */
if (isLobbyFarmCoord(id, x, y, z)) {
return;
}
recordMinedCoord(id, x, y, z);

var s = st(id);
var tool = heldToolInfo(id);

/* AFK Mining Tracker: continuous mining detector (90 seconds = 90000ms) /
var now = getNow();
if (s.lastMinedTime && (now - s.lastMinedTime >= 1000)) {
/ Player took a break (even 1 second >= 1000ms) - reset continuous streak and clear warning /
s.miningStreakStartTime = now;
if (s.isAfkWarning) {
 s.isAfkWarning = false;
 s.afkCountdown = 7;
 api.sendMessage(id, "✅ [AFK CHECK] Safe! You stopped mining. Timer reset.", { color: "lime" });
 try { api.playSound(id, "harp_pling", 1.0, 1.5); } catch (e) {}
}
} else {
/ Continuous mining */
if (!s.miningStreakStartTime) s.miningStreakStartTime = now;
if (now - s.miningStreakStartTime >= 90000 && !s.isAfkWarning) {
 s.isAfkWarning = true;
 s.afkCountdown = 7;
}
}
s.lastMinedTime = now;

/* Advance tutorial to Step 2 if player is breaking blocks in the wild */
if (!s.hasCompletedTutorial && s.tutorialStep < 1) {
advanceTutorialToStep2(id);
}

/* Spectral Staff Ores and Stone Block Drops Guarantee (Liquids never drop) /
var shouldPreventDrop = false;
if (tool.isSpectralStaff && fromBlock && fromBlock !== "Air" && fromBlock !== "Bedrock" && !isIllegalLiquid(fromBlock)) {
var rootBlock = String(fromBlock).split("|")[0].trim();
if (!isIllegalLiquid(rootBlock)) {
 var dropItem = ORE_DROPS[rootBlock] || rootBlock;
 if (rootBlock === "Stone" || rootBlock === "Messy Stone") {
   dropItem = "Stone";
 }
 if (!isIllegalLiquid(dropItem)) {
   / Spawn physical drop in the world so player sees & collects the block */
   var dropped = false;
   try {
     api.createItemDrop(x + 0.5, y + 0.5, z + 0.5, dropItem, 1);
     dropped = true;
   } catch (e) {}

   /* Safety fallback: give directly to inventory if drop entity wasn't created */
   if (!dropped) {
     try { api.giveItem(id, dropItem, 1); } catch (e) {}
   }
   shouldPreventDrop = true;
 }
}
}

/* Stats multiplier applies ONLY to blocks mined progress bar */
var dailyMult = getDailyStatsMult(s.dailySeconds).mult;
var totalMult = tool.mult * dailyMult;

lastMult[id] = tool.mult;
s.mined += 1;

var res = processMinedIncrement(id, totalMult);
try { api.progressBarUpdate(id, Math.min(1, Math.floor(s.prog) / blocksForNextPoint(id)), 1200); } catch (e) {}

if (res) {
triggerLevelUp(id, res, tool.mult);
}

/* 3x3 Venom Drill (and legacy Serpentite Pickaxe) execution */
if ((tool.isVenomDrill || tool.isSerpentite) && !isBreakingArea) {
isBreakingArea = true;
mine3x3Area(id, x, y, z, 1);
isBreakingArea = false;
}

hud(id);

if (shouldPreventDrop) return "preventDrop";
};

/* ---------------- 200 BLOCK EXPLOSIVES SPAWN PROTECTION ----------------- */
onWorldChangeBlock = function (x, y, z, fromBlock, toBlock, initiatorDbId, extraInfo) {
if (inExplosiveProtectRange(x, z)) {
if (extraInfo && (extraInfo.cause === "Explosion" || extraInfo.cause === "Paintball")) {
 return "preventChange";
}
if (inSpawn(x, y, z)) {
 return "preventChange";
}
}
};

onPlayerThrowableHitTerrain = function (playerId, throwableName, thrownEntityId) {
try {
var pPos = api.getPosition(playerId);
if (pPos && inExplosiveProtectRange(pPos[0], pPos[2])) {
 api.deleteThrowable(thrownEntityId);
 denySpawnExplosive(playerId);
}
} catch (e) {}
};

onPlayerUsedThrowable = function (playerId, throwableName, thrownEntityId) {
/* Prevent recursive re-entry when api.attemptCreateThrowable creates sub-arrows */
if (isSpawningMultishot) return;
if (thrownEntityId && frozenMistProjectiles[thrownEntityId]) return;

var tLow = String(throwableName || "").toLowerCase();
var isArr = (tLow.indexOf("arrow") !== -1);

try {
var pPos = api.getPosition(playerId);
if (pPos && !canBypassSpawn(playerId)) {
 if (inSpawn(pPos[0], pPos[1], pPos[2])) {
   api.deleteThrowable(thrownEntityId);
   denySpawnEdit(playerId);
   return;
 }
 if (inExplosiveProtectRange(pPos[0], pPos[2]) && !isArr) {
   api.deleteThrowable(thrownEntityId);
   denySpawnExplosive(playerId);
   return;
 }
}
} catch (e) {}

/* Frozen Mist (Astral Bow): Multishot 3 arrows in spread consuming 1 arrow /
try {
if (isArr) {
 var held = getHeldItemData(playerId);
 if (isFrozenMistItem(held)) {
   var nowShot = getNow();
   / Debounce: ignore duplicate rapid triggers within 200ms */
   if (lastFrozenMistShot[playerId] && (nowShot - lastFrozenMistShot[playerId] < 200)) {
     return;
   }
   lastFrozenMistShot[playerId] = nowShot;
   if (thrownEntityId) frozenMistProjectiles[thrownEntityId] = playerId;

   /* Minecraft Multishot spread: aim direction rotated +/- 10 degrees */
   var facing = null;
   try { facing = api.getPlayerFacingInfo ? api.getPlayerFacingInfo(playerId) : null; } catch (eF) {}
   var dir = (facing && facing.dir) ? facing.dir : [0, 0, 1];
   var dx = dir[0], dy = dir[1], dz = dir[2];
   var mag = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
   dx /= mag; dy /= mag; dz /= mag;

   var spawnPos = null;
   if (facing && facing.camPos) {
     spawnPos = [facing.camPos[0] + dx * 0.4, facing.camPos[1] + dy * 0.4, facing.camPos[2] + dz * 0.4];
   } else {
     var pp = api.getPosition(playerId);
     if (pp) spawnPos = [pp[0] + dx * 0.4, pp[1] + 1.4 + dy * 0.4, pp[2] + dz * 0.4];
   }

   if (spawnPos && api.attemptCreateThrowable) {
     /* Angle: 10 degrees = 0.1745 radians */
     var cosA = Math.cos(0.1745);
     var sinA = Math.sin(0.1745);

 /* Left arrow (+10 deg around Y) */
 var leftDir = [
   dx * cosA - dz * sinA,
   dy,
   dx * sinA + dz * cosA
 ];

 /* Right arrow (-10 deg around Y) */
 var rightDir = [
   dx * cosA + dz * sinA,
   dy,
   -dx * sinA + dz * cosA
 ];

 /* Lock recursion flag before calling attemptCreateThrowable */
 isSpawningMultishot = true;
 try {
   var leftTId = api.attemptCreateThrowable(playerId, "Arrow", spawnPos, leftDir, 1.0, 1.0);
   if (leftTId) frozenMistProjectiles[leftTId] = playerId;
 } catch (eL) {}

 try {
   var rightTId = api.attemptCreateThrowable(playerId, "Arrow", spawnPos, rightDir, 1.0, 1.0);
   if (rightTId) frozenMistProjectiles[rightTId] = playerId;
 } catch (eR) {}
 isSpawningMultishot = false;

   }

   /* Frost Blizzard Audio & Glint Particle Burst */
   try { api.playSound(playerId, "bow_shoot", 0.9, 1.4); } catch (eS1) {}
   try {
     var pNow = api.getPosition(playerId);
     if (pNow) {
       api.playParticleEffect({
         texture: "bubble",
         pos1: [pNow[0] - 0.5, pNow[1] + 1.0, pNow[2] - 0.5],
         pos2: [pNow[0] + 0.5, pNow[1] + 2.0, pNow[2] + 0.5],
         dir1: [dx * 3 - 0.5, dy * 3 - 0.2, dz * 3 - 0.5],
         dir2: [dx * 3 + 0.5, dy * 3 + 0.4, dz * 3 + 0.5],
         manualEmitCount: 16,
         minSize: 0.3,
         maxSize: 0.7,
         colorGradients: [
           { timeFraction: 0, minColor: [100, 220, 255, 1], maxColor: [200, 255, 255, 1] },
           { timeFraction: 1, minColor: [0, 150, 255, 0], maxColor: [80, 200, 255, 0] }
         ]
       });
     }
   } catch (eP1) {}
 }
}
} catch (eMist) {
isSpawningMultishot = false;
}
};

/* ---------------------- SHOP & HOMES PURCHASES -------------------------- */
onPlayerBoughtShopItem = function (id, categoryKey, itemKey, item, userInput) {
var s = st(id);
if (itemKey === "rtp") { doRTP(id); return; }

/* Graphics option toggle in classicGame:Utilities (High/Low Animations) */
if (categoryKey === UTILITY_TAB_KEY && (itemKey === "graphics_toggle" || itemKey === "graphics")) {
var cur = s.graphicsMode || "High";
var nextMode = (cur === "Low") ? "High" : "Low";
var rawInput = String(userInput || "").toLowerCase().trim();
if (rawInput === "low" || rawInput.indexOf("to low") !== -1 || rawInput === "disable") {
 nextMode = "Low";
} else if (rawInput === "high" || rawInput.indexOf("to high") !== -1 || rawInput === "enable") {
 nextMode = "High";
}
s.graphicsMode = nextMode;
save(id);
refreshUtilityItems(id);
if (s.graphicsMode === "Low") {
 api.sendMessage(id, "🖥️ Graphics: LOW [Animations & Flying Text DISABLED].", { color: "yellow" });
 shopInfo(id, "Graphics: LOW (Animations OFF)");
} else {
 api.sendMessage(id, "🖥️ Graphics: HIGH [Animations & Flying Text ENABLED].", { color: "lime" });
 shopInfo(id, "Graphics: HIGH (Animations ON)");
 playAuraEffect(id, "upgrade");
}
return;
}

/* Homes category actions */
if (categoryKey === "homes") {
if (itemKey === "set_home") {
 var rawName = (userInput || "").trim();
 if (!rawName) rawName = "home" + (Object.keys(s.homes).length + 1);
 rawName = rawName.substring(0, 16);
 var pos = null;
 try { pos = api.getPosition(id); } catch (e) {}
 if (!pos) {
   shopInfo(id, "Could not determine position.");
   return;
 }
 var hCoords = [Math.floor(pos[0]), Math.floor(pos[1]), Math.floor(pos[2])];
 s.homes[rawName] = hCoords;
 save(id);
 refreshHomesForPlayer(id);
 fly(id, [
   { icon: "fa-solid fa-house", style: { color: "lime" } },
   { str: " Set Home \"" + rawName + "\" at " + hCoords.join(" "), style: { color: "green" } }
 ], 60);
 burst(pos);
 return;
}

if (itemKey === "del_home") {
 var rawName = (userInput || "").trim();
 if (s.homes[rawName]) {
   delete s.homes[rawName];
   save(id);
   try { api.resetShopItemForPlayer(id, "homes", "home_tp_" + rawName); } catch (e) {}
   try { api.createShopItemForPlayer(id, "homes", "home_tp_" + rawName, { image: "Compass", hidden: true, canBuy: false }); } catch (e) {}
   refreshHomesForPlayer(id);
   fly(id, [
     { icon: "fa-solid fa-trash", style: { color: "red" } },
     { str: " Deleted Home \"" + rawName + "\"!", style: { color: "orange" } }
   ], 60);
 } else {
   shopInfo(id, "Home \"" + rawName + "\" not found!");
 }
 return;
}

if (itemKey.indexOf("home_tp_") === 0) {
 var hName = itemKey.substring("home_tp_".length);
 if (s.homes[hName]) {
   var nowHome = getNow();
   if (homeCooldownUntil[id] && nowHome < homeCooldownUntil[id]) {
     var secLeft = Math.ceil((homeCooldownUntil[id] - nowHome) / 1000);
     api.sendMessage(id, "⏳ Home cooldown: Please wait " + secLeft + "s before teleporting again!", { color: "yellow" });
     shopInfo(id, "Home CD: wait " + secLeft + "s");
     return;
   }
   homeCooldownUntil[id] = nowHome + 5000;
   var dest = s.homes[hName];
   try { api.setPosition(id, dest[0] + 0.5, dest[1] + 0.2, dest[2] + 0.5); } catch (e) {}
   fly(id, [
     { icon: "fa-solid fa-house", style: { color: "cyan" } },
     { str: " Teleported to home \"" + hName + "\"!", style: { color: "aqua" } }
   ], 70);
 }
 return;
}
}

var cfg = STATS[itemKey];
if (!cfg) return;

/* Cheeky 400 level ability unlock restriction */
if (itemKey === "Curse" && s.level < 400) {
shopInfo(id, "Requires Mining Level 400 to unlock!");
return;
}

var maxStatLv = cfg.maxLv || MAX_LEVEL;
var currentLv = s.lv[itemKey] || 0;

/* If already unlocked Curse, clicking toggles it ON/OFF */
if (categoryKey === "power" && itemKey === "Curse" && currentLv > 0) {
s.curseEnabled = (s.curseEnabled === false) ? true : false;
save(id);
refreshShop(id);
hud(id);
if (s.curseEnabled) {
 api.sendMessage(id, "🔮 Curse Ability: ENABLED! (PvP hits inflict Blindness & Slowness II for 10s)", { color: "#D500F9" });
 shopInfo(id, "Curse: ENABLED");
 fly(id, [
   { icon: "fa-solid fa-eye-slash", style: { color: "#D500F9" } },
   { str: " Curse: ENABLED ", style: { color: "#D500F9", fontWeight: "bold" } }
 ], 60);
} else {
 api.sendMessage(id, "🔮 Curse Ability: DISABLED! (Curse effects paused on PvP hits)", { color: "yellow" });
 shopInfo(id, "Curse: DISABLED");
 fly(id, [
   { icon: "fa-solid fa-eye", style: { color: "yellow" } },
   { str: " Curse: DISABLED ", style: { color: "yellow", fontWeight: "bold" } }
 ], 60);
}
return;
}

var n;
if (userInput === "+all") n = Math.min(Math.floor(s.pts / cfg.cost), maxStatLv - currentLv);
else if (userInput === "-all") n = currentLv;
else n = Math.abs(parseInt(userInput, 10) || 1);

if (categoryKey === "power") {
var space = maxStatLv - currentLv;
if (space <= 0) { shopInfo(id, itemKey === "Curse" ? "Ability already unlocked!" : (itemKey + " is MAX level!")); return; }
if (n > space) n = space;
var cost = cfg.cost * n;
if (n <= 0 || s.pts < cost) {
 shopInfo(id, [{ icon: "fa-solid fa-star", style: { color: "red" } },
   " Need " + cost + " pts for " + (itemKey === "Curse" ? "this ability" : (itemKey + " x" + n))]);
 return;
}
s.pts -= cost;
s.lv[itemKey] = currentLv + n;
applyStats(id);

/* Immediately increase health upon buying Health upgrade */
if (itemKey === "Health") {
 try {
   var curHp = api.getHealth(id);
   var newMaxHp = Math.round(20 + 10 * s.lv.Health);
   api.setHealth(id, Math.min(newMaxHp, curHp + 10 * n));
 } catch (e) {}
}

var pos = api.getPosition(id);
playUpgradeEffect(id);
if (itemKey === "Curse") {
 s.curseEnabled = true;
 api.sendMessage(id, "🔮 [CURSE UNLOCKED] Secret Ability Revealed: Every PvP hit against another player now inflicts BLINDNESS and SLOWNESS II for 10 seconds! Type /curse to toggle ON/OFF.", { color: "#D500F9" });
 shopInfo(id, "Curse Unlocked! Hits inflict Blindness & Slowness 2 for 10s.");
 fly(id, [
   { icon: "fa-solid fa-eye-slash", style: { color: "#D500F9" } },
   { str: " CURSE UNLOCKED: PvP hits inflict Blindness & Slowness 2 for 10s!", style: { color: "#D500F9", fontWeight: "bold" } }
 ], 80);
} else {
 fly(id, [{ icon: STAT_ICONS[itemKey] },
          { str: " " + itemKey + " Lv " + s.lv[itemKey] + "!", style: { color: "green" } },
          { icon: "fa-solid fa-star", style: { color: "gold" } },
          { str: " -" + cost + " pts", style: { color: "yellow" } }], 70);
}
}

if (categoryKey === "remove") {
if (currentLv <= 0) return;
if (itemKey === "Curse") { shopInfo(id, "This ability cannot be refunded!"); return; }
if (n > currentLv) n = currentLv;
var refund = Math.floor(cfg.cost * n * REFUND_KEEP);
s.lv[itemKey] = currentLv - n;
s.pts += refund;
applyStats(id);

/* No effects on refund */

fly(id, [{ icon: "fa-solid fa-rotate-left" },
        { str: " -" + n + " " + itemKey + "  ", style: { color: "red" } },
        { icon: "fa-solid fa-star", style: { color: "gold" } },
        { str: " +" + refund + " refunded", style: { color: "aqua" } }], 70);
shopInfo(id, "Refunded " + refund + " points");
}

refreshShop(id);
hud(id);
updateLeaderboard(id);
save(id);
};

/* --------------------- COMBAT & DAMAGE BONUSES -------------------------- /
function knock(id, victimId) {
var s = st(id);
var kb = (s.lv.KnockBack || 0);
var ku = (s.lv.KnockUp || 0);
if (kb <= 0 && ku <= 0) return;
try {
var a = api.getPosition(id);
var v = api.getPosition(victimId);
var dx = v[0] - a[0], dz = v[2] - a[2];
var len = Math.sqrt(dx * dx + dz * dz) || 1;
/ 50% nerf ability-wise */
api.applyImpulse(victimId, (dx / len) * (2 + 1.5 * kb), 2 + 1.5 * ku, (dz / len) * (2 + 1.5 * kb));
} catch (e) {}
}

onPlayerDamagingOtherPlayer = function (attackerId, victimId, damageDealt, withItem, bodyPartHit, damagerDbId) {
try {
var vPos = api.getPosition(victimId);
if (vPos && inSpawn(vPos[0], vPos[1], vPos[2])) {
 return "preventDamage";
}
} catch (e) {}

var as = st(attackerId);
var vs = st(victimId);

/* True damage: applies cleanly without dailyMult bloating */
var rawDmg = (as.lv.Damage || 0);
var defMult = Math.max(0.20, 1.0 - Math.min(0.75, 0.025 * (vs.lv.Defense || 0)));
var finalBonusDmg = Math.round(rawDmg * defMult);
if (finalBonusDmg > 0) {
try { api.applyHealthChange(victimId, -finalBonusDmg, attackerId, true); } catch (e) {}
}

/* Cheeky 400 Level Ability: Inflicts Blindness & Slowness 2 for 10 seconds (if enabled) */
if (as.lv && as.lv.Curse > 0 && as.curseEnabled !== false) {
applyCurseEffects(victimId);
}

/* Frozen Mist Weapon: Freezes hit target for 5 seconds */
var aHeld = getHeldItemData(attackerId);
var isMistHit = isFrozenMistItem(aHeld) ||
             (withItem && String(withItem).indexOf("Frozen Mist") !== -1) ||
             (lastFrozenMistShot[attackerId] && (getNow() - lastFrozenMistShot[attackerId] <= 5000));
if (isMistHit) {
applyFreezeTarget(victimId, attackerId, false);
}

knock(attackerId, victimId);
};

/* ----------------- FROZEN MIST WEAPON FREEZE HELPER ---------------------- */
function applyFreezeTarget(victimId, attackerId, isMob) {
if (!victimId) return;
var now = getNow();

if (isMob) {
try { api.applyEffect(victimId, "Slowness", 5000, { inbuiltLevel: 255 }); } catch (e) {}
try { api.setMobSetting(victimId, "speed", 0.0); } catch (e) {}
mobFrozenTimer[victimId] = now + 5000;
} else {
/* Freeze Player for 5 seconds */
victimFrozenTimer[victimId] = now + 5000;

/* Complete physical immobilization */
try { api.setClientOption(victimId, "speedMultiplier", 0.0); } catch (e) {}
try { api.setClientOption(victimId, "jumpAmount", 0.0); } catch (e) {}

/* Deep Frost Visuals & Tint */
try {
 api.setClientOption(victimId, "cameraTint", [0.1, 0.6, 1.0, 0.45]);
 api.setClientOption(victimId, "fogColourOverride", [0.3, 0.75, 1.0, 1]);
 api.setClientOption(victimId, "fogChunkDistanceOverride", 1.2);
} catch (eVis) {}

try { api.applyEffect(victimId, "Slowness", 5000, { inbuiltLevel: 255 }); } catch (eS) {}

/* Frost Ice Particles around frozen victim */
try {
 var vp = api.getPosition(victimId);
 if (vp) {
   api.playParticleEffect({
     texture: "bubble",
     pos1: [vp[0] - 0.7, vp[1], vp[2] - 0.7],
     pos2: [vp[0] + 0.7, vp[1] + 2.2, vp[2] + 0.7],
     dir1: [-0.5, 0.1, -0.5],
     dir2: [0.5, 1.5, 0.5],
     manualEmitCount: 35,
     minSize: 0.4,
     maxSize: 1.0,
     colorGradients: [
       { timeFraction: 0, minColor: [150, 235, 255, 1], maxColor: [220, 255, 255, 1] },
       { timeFraction: 1, minColor: [0, 160, 255, 0], maxColor: [60, 210, 255, 0] }
     ]
   });
 }
} catch (ePart) {}

try { api.playSound(victimId, "glass_break", 1.0, 0.8); } catch (eSnd) {}
if (attackerId) {
 try { api.playSound(attackerId, "glass_break", 0.8, 1.4); } catch (eAttSnd) {}
}

fly(victimId, [
 { icon: "fa-solid fa-snowflake", style: { color: "#00E5FF" } },
 { str: " FROZEN! Completely immobilized for 5s! ", style: { color: "#00E5FF", fontWeight: "bold" } }
], 70);

try {
 api.sendMessage(victimId, "❄️ [FROZEN] You were hit by Frozen Mist! You are frozen in ice for 5 seconds!", { color: "#00E5FF" });
} catch (eMsg) {}

if (attackerId) {
 var victimName = (api.getEntityName ? api.getEntityName(victimId) : "") || (api.getPlayerName ? api.getPlayerName(victimId) : "") || "Target";
 try {
   api.sendMessage(attackerId, "❄️ [FROZEN TARGET] You froze " + victimName + " for 5 seconds!", { color: "#00E5FF" });
 } catch (eAttMsg) {}
}
}
}

/* ------------------- CHEEKY 400 LV CURSE ABILITY HELPER ----------------- */
function applyCurseEffects(victimId) {
if (!victimId) return;
try { api.applyEffect(victimId, "Slowness", 10000, { inbuiltLevel: 2 }); } catch (eS) {}
try { api.applyEffect(victimId, "Blindness", 10000, { inbuiltLevel: 1 }); } catch (eB) {}
try {
api.setClientOption(victimId, "fogChunkDistanceOverride", 0.15);
api.setClientOption(victimId, "fogColourOverride", [0, 0, 0, 1]);
api.setClientOption(victimId, "cameraTint", [0, 0, 0, 0.94]);
api.setClientOption(victimId, "speedMultiplier", 0.45);
victimBlindTimer[victimId] = getNow() + 10000;
} catch (eOpts) {}
try {
var vp = api.getPosition(victimId);
if (vp) {
 api.playParticleEffect({ presetId: "blindnessInner", pos1: [vp[0]-0.8, vp[1], vp[2]-0.8], pos2: [vp[0]+0.8, vp[1]+2.0, vp[2]+0.8] });
 api.playParticleEffect({ presetId: "slownessInner", pos1: [vp[0]-0.8, vp[1], vp[2]-0.8], pos2: [vp[0]+0.8, vp[1]+2.0, vp[2]+0.8] });
}
} catch (ePart) {}
fly(victimId, [
{ icon: "fa-solid fa-eye-slash", style: { color: "purple" } },
{ str: " You are BLINDED and SLOWED for 10s! ", style: { color: "#D500F9", fontWeight: "bold" } }
], 60);
try {
api.sendMessage(victimId, "🔮 [CURSED] You were struck by a Curse! Blindness & Slowness II applied for 10 seconds!", { color: "#D500F9" });
} catch (eMsg) {}
}

onPlayerDamagingMob = function (attackerId, mobId, damageDealt, withItem) {
var as = st(attackerId);
var rawDmg = Math.round(as.lv.Damage || 0);
if (rawDmg > 0) {
try { api.applyHealthChange(mobId, -rawDmg, attackerId, true); } catch (e) {}
}
if (as.lv && as.lv.Curse > 0 && as.curseEnabled !== false) {
try { api.applyEffect(mobId, "Slowness", 10000, { inbuiltLevel: 2 }); } catch (eMS) {}
try { api.applyEffect(mobId, "Blindness", 10000, { inbuiltLevel: 1 }); } catch (eMB) {}
}
var aHeldMob = getHeldItemData(attackerId);
var isMistMob = isFrozenMistItem(aHeldMob) ||
             (withItem && String(withItem).indexOf("Frozen Mist") !== -1) ||
             (lastFrozenMistShot[attackerId] && (getNow() - lastFrozenMistShot[attackerId] <= 5000));
if (isMistMob) {
applyFreezeTarget(mobId, attackerId, true);
}
knock(attackerId, mobId);
};

/* ---------------------- CHAT & ADMIN COMMANDS --------------------------- */
function isAdmin(id) {
if (isOwner(id)) return true;
var n = String(playerName(id)).toLowerCase();
for (var i = 0; i < ADMINS.length; i++) {
if (String(ADMINS[i]).toLowerCase() === n) return true;
}
return false;
}

function findTargetPlayer(search) {
if (!search) return null;
var low = search.toLowerCase().trim();
if (low.charAt(0) === "@") low = low.substring(1);
var ids = api.getPlayerIds();

/* 1. Exact ID match */
for (var k = 0; k < ids.length; k++) {
if (String(ids[k]).toLowerCase() === low) return ids[k];
}

/* 2. Exact DB ID match */
try {
if (api.getPlayerDbId) {
 for (var d = 0; d < ids.length; d++) {
   if (String(api.getPlayerDbId(ids[d])).toLowerCase() === low) return ids[d];
 }
}
} catch (eDb) {}

/* 3. Exact Name match */
for (var i = 0; i < ids.length; i++) {
var pName = (playerName(ids[i]) || "").toLowerCase();
if (pName === low) return ids[i];
}

/* 4. Substring / Prefix Name match */
for (var j = 0; j < ids.length; j++) {
var pName2 = (playerName(ids[j]) || "").toLowerCase();
if (pName2.indexOf(low) !== -1) return ids[j];
}
return null;
}

playerCommand = function (id, command) {
var raw = (command || "").trim();
if (raw.charAt(0) === "/" || raw.charAt(0) === "!") raw = raw.substring(1).trim();
var parts = raw.split(/\s+/);
var c = (parts[0] || "").toLowerCase();

/* Player Commands */
if (c === "starterkit" || c === "kit" || c === "claimkit" || c === "starter") {
claimStarterKit(id);
return true;
}
if (c === "menu" || c === "upgrades" || c === "upgrade" || c === "m") {
openMenu(id);
return true;
}
if (c === "homes" || c === "homegui") {
openHomesMenu(id);
return true;
}
if (c === "held") {
var tool = heldToolInfo(id);
api.sendMessage(id, "Holding: \"" + (tool.name || "nothing") + "\"  ->  " +
 (tool.label || "no tool bonus"),
 { color: tool.mult > 1 ? "lime" : "orange" });
return true;
}
if (c === "rtp") {
doRTP(id);
return true;
}

/* Test Tutorial Command: /testtutorial, /tutorial, /tut, /restarttutorial */
if (c === "testtutorial" || c === "tutorial" || c === "tut" || c === "restarttutorial") {
var targetId = id;
if (parts[1] && isAdmin(id)) {
 var found = findTargetPlayer(parts[1]);
 if (found) targetId = found;
 else {
   api.sendMessage(id, "Player \"" + parts[1] + "\" not found.", { color: "red" });
   return true;
 }
}

var ts = st(targetId);
ts.hasCompletedTutorial = false;
ts.tutorialStep = 0;
save(targetId);

/* Teleport player to exact spawn standing position (27.5, 2, 19.5) */
try {
 api.setPosition(targetId, SPAWN_X, SPAWN_Y, SPAWN_Z);
} catch (e) {}

/* Clear any old trail first, then launch full tutorial trail */
clearTutorialTrail(targetId);
startNewbieTutorial(targetId);

if (targetId !== id) {
 api.sendMessage(id, "🧭 Restarted tutorial test for " + playerName(targetId) + "!", { color: "lime" });
}
api.sendMessage(targetId, "🧭 [TUTORIAL TEST] Tutorial reset! Follow the glowing cyan trail straight ahead to the RTP block at (27.5, 6, 8.5) or type /rtp.", { color: "#00FFFF" });
return true;
}

/* Manual Lobby / Spawn Reset Command: /resetlobby or /resetspawn */
if (c === "resetlobby" || c === "resetspawn" || c === "lobbyreset" || c === "cleanupspawn" || c === "repairspawn") {
if (!isAdmin(id) && !isOwner(id)) {
 api.sendMessage(id, "You do not have permission to reset the lobby area.", { color: "red" });
 return true;
}
startSpawnRadiusReset(id);
api.sendMessage(id, "🧹 Manual lobby reset started! Restoring spawn area...", { color: "gold" });
return true;
}

/* Curse toggle command: /curse [on|off|toggle] */
if (c === "curse") {
var s = st(id);
if (!s.lv || !s.lv.Curse) {
 api.sendMessage(id, "❌ You have not unlocked the Curse ability yet! (Requires Level 400 secret ability in shop).", { color: "red" });
 return true;
}
var sub = String(parts[1] || "").toLowerCase().trim();
if (sub === "on" || sub === "enable" || sub === "1" || sub === "true") {
 s.curseEnabled = true;
} else if (sub === "off" || sub === "disable" || sub === "0" || sub === "false") {
 s.curseEnabled = false;
} else {
 s.curseEnabled = (s.curseEnabled === false) ? true : false;
}
save(id);
refreshShop(id);
hud(id);
if (s.curseEnabled) {
 api.sendMessage(id, "🔮 Curse Ability: ENABLED! (PvP hits inflict Blindness & Slowness II for 10s)", { color: "#D500F9" });
 fly(id, [
   { icon: "fa-solid fa-eye-slash", style: { color: "#D500F9" } },
   { str: " Curse: ENABLED ", style: { color: "#D500F9", fontWeight: "bold" } }
 ], 60);
} else {
 api.sendMessage(id, "🔮 Curse Ability: DISABLED! (Curse effects paused on PvP hits)", { color: "yellow" });
 fly(id, [
   { icon: "fa-solid fa-eye", style: { color: "yellow" } },
   { str: " Curse: DISABLED ", style: { color: "yellow", fontWeight: "bold" } }
 ], 60);
}
return true;
}

/* Test Freeze Command: /testfreeze [player] or /freezetest */
if (c === "testfreeze" || c === "freezetest") {
var targetName = parts[1];
var tId = targetName ? findTargetPlayer(targetName) : id;
if (!tId) {
 api.sendMessage(id, "Player not found.", { color: "red" });
 return true;
}
applyFreezeTarget(tId, id, false);
api.sendMessage(id, "❄️ Applied 5-second complete Freeze to " + (playerName(tId) || "Player") + "!", { color: "#00E5FF" });
return true;
}

/* Test Curse Command: /testcurse [player] or /cursetest */
if (c === "testcurse" || c === "cursetest") {
var targetName = parts[1];
var tId = targetName ? findTargetPlayer(targetName) : id;
if (!tId) {
 api.sendMessage(id, "Player not found.", { color: "red" });
 return true;
}
applyCurseEffects(tId);
api.sendMessage(id, "🔮 Applied 10-second Curse (Blindness & Slowness II) to " + (playerName(tId) || "Player") + "!", { color: "#D500F9" });
return true;
}

/* Aura Effect Command: /aura [on|off|test|surge] /
if (c === "aura" || c === "testaura" || c === "auratest") {
var arg = (parts[1] || "").toLowerCase();
var aState = st(id);
if (aState.graphicsMode === "Low") {
 aState.graphicsMode = "High";
 save(id);
 api.sendMessage(id, "🖥️ Graphics set to HIGH to enable aura animations.", { color: "lime" });
}
if (arg === "off" || arg === "disable") {
 aState.auraActive = false;
 aState.auraUntil = 0;
 save(id);
 api.sendMessage(id, "✨ [AURA] Purple particle aura DISABLED.", { color: "yellow" });
 return true;
}
/ Toggle or enable continuous aura /
aState.auraActive = true;
aState.auraUntil = getNow() + 5000; / 5s massive surge */
save(id);
playAuraEffect(id, "upgrade");
fly(id, [
 { icon: "fa-solid fa-bolt", style: { color: "#D500F9" } },
 { str: " ⚡ SUPA COOL PURPLE AURA ENABLED! ⚡", style: { color: "#D500F9", fontWeight: "bold" } }
], 100);
api.sendMessage(id, "✨ [AURA] SUPA COOL PURPLE AURA ENABLED! Continuous glowing purple energy surrounds you! (Type /aura off to disable)", { color: "#D500F9" });
return true;
}

/* Title Command: /title [staff|rank|on|off] */
if (c === "title" || c === "titles" || c === "tag") {
var pState = st(id);
var staff = getStaffTitle(id);
var arg = (parts[1] || "").toLowerCase();

if (staff) {
 if (arg === "staff" || arg === "owner" || arg === "admin" || arg === "helper") {
   pState.showStaffTitle = true;
   pState.customRank = null;
 } else if (arg === "rank" || arg === "normal" || arg === "mining") {
   pState.showStaffTitle = false;
 } else {
   pState.showStaffTitle = (pState.showStaffTitle === false);
   if (pState.showStaffTitle) pState.customRank = null;
 }
 save(id);
 updatePlayerHeadRank(id);
 hud(id);
 updateLeaderboard(id);

 if (pState.showStaffTitle) {
   api.sendMessage(id, "🏷️ Title switched to Staff Title: [" + staff.name + "]!", { color: "gold" });
 } else {
   var normRank = getNormalRankProgress(id, pState.level).current.name;
   api.sendMessage(id, "🏷️ Title switched to Normal Mining Rank: [" + normRank + "]!", { color: "lime" });
 }
 return true;
} else {
 if (arg === "on") {
   pState.showTitle = true;
 } else if (arg === "off" || arg === "hide") {
   pState.showTitle = false;
 } else {
   pState.showTitle = (pState.showTitle === false);
 }
 save(id);
 updatePlayerHeadRank(id);
 hud(id);
 updateLeaderboard(id);

 var curRankName = getNormalRankProgress(id, pState.level).current.name;
 if (pState.showTitle) {
   api.sendMessage(id, "🏷️ Rank title display ENABLED: [" + curRankName + "]!", { color: "lime" });
 } else {
   api.sendMessage(id, "🏷️ Rank title display HIDDEN (showing clean name).", { color: "yellow" });
 }
 return true;
}
}

/* UI Toggle Command: /ui or /hud (Fully hides UI, no 2nd sidebar) */
if (c === "ui" || c === "hud" || c === "toggleui" || c === "togglehud" || c === "/ui" || c === "/hud") {
var uState = st(id);
uState.uiHidden = !uState.uiHidden;
save(id);
if (uState.uiHidden) {
 try { api.setClientOption(id, "RightInfoText", ""); } catch (e1) {}
 api.sendMessage(id, "🖥️ UI fully hidden! Type /ui in chat anytime to bring it back.", { color: "yellow" });
} else {
 hud(id);
 api.sendMessage(id, "🖥️ UI restored to full view.", { color: "lime" });
}
return true;
}

/* Graphics Option Command: /graphics [high|low] */
if (c === "graphics" || c === "gfx" || c === "animations" || c === "anim") {
var gArg = (parts[1] || "").toLowerCase();
var gState = st(id);
if (gArg === "low" || gArg === "off" || gArg === "disable") {
 gState.graphicsMode = "Low";
} else if (gArg === "high" || gArg === "on" || gArg === "enable") {
 gState.graphicsMode = "High";
} else {
 gState.graphicsMode = (gState.graphicsMode === "Low") ? "High" : "Low";
}
save(id);
refreshUtilityItems(id);
if (gState.graphicsMode === "Low") {
 api.sendMessage(id, "🖥️ Graphics: LOW [Animations DISABLED]. Particle effects turned off.", { color: "yellow" });
} else {
 api.sendMessage(id, "🖥️ Graphics: HIGH [Animations ENABLED]. Particle effects turned on.", { color: "lime" });
 playAuraEffect(id, "upgrade");
}
return true;
}

/* Player Stats Command: /stats */
if (c === "stats" || c === "mystats") {
var sInfo = st(id);
var rk = getRankProgress(id, sInfo.level);
var dM = getDailyStatsMult(sInfo.dailySeconds);
var tInfo = heldToolInfo(id);
api.sendMessage(id, "══════════ YOUR MINING STATS ══════════", { color: "gold" });
api.sendMessage(id, "⭐ Level: " + sInfo.level + " | Points: " + sInfo.pts + " | Mined: " + sInfo.mined, { color: "yellow" });
api.sendMessage(id, "👑 Current Title: [" + rk.current.name + "] " + (rk.next ? "-> Next: " + rk.next.name + " (" + rk.needed + " lvls)" : "(MAX)"), { color: rk.current.color });
api.sendMessage(id, "⚡ Daily Multiplier: " + dM.mult.toFixed(1) + "x" + (dM.isMax ? " (MAX CAP)" : " (" + dM.timeStr + " to " + dM.nextMult.toFixed(1) + "x)"), { color: "lime" });
api.sendMessage(id, "⛏️ Held Tool: " + (tInfo.label || "No bonus"), { color: tInfo.mult > 1 ? "aqua" : "gray" });
api.sendMessage(id, "═══════════════════════════════════════", { color: "gold" });
return true;
}

/* Leaderboard Command: /top or /lb */
if (c === "top" || c === "lb" || c === "leaderboard") {
var allIds = safeGetPlayerIds();
var pList = [];
for (var li = 0; li < allIds.length; li) {
 var pId = allIds[li];
 var ps = st(pId);
 pList.push({ id: pId, name: playerName(pId) || "Player", mined: ps.mined, level: ps.level, pts: ps.pts });
}
pList.sort(function (a, b) { return (b.mined - a.mined) || (b.level - a.level); });
api.sendMessage(id, "══════════ TOP MINERS (LOBBY) ══════════", { color: "gold" });
var showCount = Math.min(5, pList.length);
for (var si = 0; si < showCount; si) {
 var entry = pList[si];
 var rankNum = si + 1;
 var icon = rankNum === 1 ? "🥇" : (rankNum === 2 ? "🥈" : (rankNum === 3 ? "🥉" : "#" + rankNum));
 api.sendMessage(id, icon + " " + entry.name + " - " + entry.mined + " mined (Lv " + entry.level + ", " + entry.pts + " pts)", { color: si === 0 ? "gold" : "yellow" });
}
api.sendMessage(id, "════════════════════════════════════════", { color: "gold" });
return true;
}

/* Refined Clean Help Command: /help */
if (c === "help" || c === "commands" || c === "cmds") {
api.sendMessage(id, "Commands", { color: "#00F5FF", fontWeight: "bold" });
api.sendMessage(id, "• /menu - Open Stats Upgrade Shop", { color: "#FFF176" });
api.sendMessage(id, "• /stats - View your level, points, rank & multipliers", { color: "#FFF176" });
api.sendMessage(id, "• /held - View current held tool multiplier", { color: "#FFF176" });
api.sendMessage(id, "• /rtp - Teleport to random mining wilderness", { color: "#81C784" });
api.sendMessage(id, "• /sethome <name> - Set a custom home waypoint", { color: "#81C784" });
api.sendMessage(id, "• /home <name> - Teleport to your saved home", { color: "#81C784" });
api.sendMessage(id, "• /homes - View and manage all your homes", { color: "#81C784" });
api.sendMessage(id, "• /delhome <name> - Delete a saved home", { color: "#81C784" });
api.sendMessage(id, "• /top - View top lobby miners leaderboard", { color: "#FFD54F" });
api.sendMessage(id, "• /ui - Toggle sidebar HUD display on/off", { color: "#64B5F6" });
api.sendMessage(id, "• /graphics - Toggle animations & flying text (High/Low)", { color: "#64B5F6" });
if (getStaffTitle(id)) {
 api.sendMessage(id, "• /title - Toggle staff title vs mining rank", { color: "#E040FB" });
}
return true;
}

/* Forging Recipes & Crafting Execution: /recipes, /forge, /craft */
if (c === "recipes" || c === "recipe" || c === "forge" || c === "forging" || c === "craft") {
var subForge = (parts[1] || "").toLowerCase().trim();
if (subForge === "1" || subForge === "t1" || subForge === "magma" || subForge === "magmasteel") {
 executeForge(id, 1);
 return true;
}
if (subForge === "2" || subForge === "t2" || subForge === "amethist" || subForge === "amethite") {
 executeForge(id, 2);
 return true;
}
if (subForge === "3" || subForge === "t3" || subForge === "spectral" || subForge === "staff" || subForge === "astral") {
 executeForge(id, 3);
 return true;
}
if (subForge === "4" || subForge === "t4" || subForge === "venom" || subForge === "drill" || subForge === "serpentite") {
 executeForge(id, 4);
 return true;
}
if (subForge === "bow" || subForge === "frozen" || subForge === "mist" || subForge === "frozenmist" || subForge === "5") {
 executeForge(id, "bow");
 return true;
}

api.sendMessage(id, "╔══════════════ ⚒️ CUSTOM FORGING RECIPES ⚒️ ══════════════╗", { color: "#00F5FF" });
api.sendMessage(id, "🔥 T1: Magmasteel Pickaxe (x2 Point Multiplier)", { color: "#FF9100" });
api.sendMessage(id, "   • 350 Magma, 60 Diamond, 30 Orange Tulip, 1 Moonstone Pickaxe", { color: "#FFE082" });
api.sendMessage(id, "   • Type /forge 1 or craft at Anvil Code Block", { color: "#B0BEC5" });
api.sendMessage(id, "💜 T2: Amethist Pickaxe (x4 Point Multiplier)", { color: "#E040FB" });
api.sendMessage(id, "   • 1 Magmasteel Pickaxe, 140 Diamond, 80 Moonstone, 100 Gold Bar, 60 Allium", { color: "#F48FB1" });
api.sendMessage(id, "   • Type /forge 2 or craft at Anvil Code Block", { color: "#B0BEC5" });
api.sendMessage(id, "✨ T3: Spectral Staff (x6 Universal Multitool)", { color: "#00F5FF" });
api.sendMessage(id, "   • 1 Amethist Pickaxe, 220 Diamond, 150 Moonstone, 150 Gold Bar, 100 Iron Bar, 100 Forget-Me-Not, 40 Sticks", { color: "#80DEEA" });
api.sendMessage(id, "   • Type /forge 3 or craft at Anvil Code Block", { color: "#B0BEC5" });
api.sendMessage(id, "🐉 T4: Venom Drill (3x3 Area Mining Machine)", { color: "#00E676" });
api.sendMessage(id, "   • 1 Spectral Staff, 350 Diamond, 250 Moonstone, 300 Iron Bar, 300 Gold Bar, 300 Coal, 150 Daisy", { color: "#A5D6A7" });
api.sendMessage(id, "   • Type /forge 4 or craft at Anvil Code Block", { color: "#B0BEC5" });
api.sendMessage(id, "❄️ WEAPON: Frozen Mist (Multishot Freeze Bow)", { color: "#00E5FF" });
api.sendMessage(id, "   • 1 Astral Bow (or Bow), 120 Diamond, 100 Moonstone, 50 Ice (or Snow/Bluebell)", { color: "#80DEEA" });
api.sendMessage(id, "   • Type /forge bow or craft at Anvil Code Block", { color: "#B0BEC5" });
api.sendMessage(id, "👉 Craft at Anvil Code Blocks or type /forge <1|2|3|4|bow>!", { color: "gold" });
api.sendMessage(id, "╚══════════════════════════════════════════════════════════════╝", { color: "#00F5FF" });
return true;
}

/* Admin Command: /givemined [player] <amount> or /addmined [player] <amount> */
if (c === "givemined" || c === "addmined" || c === "giveblocks" || c === "addblocks") {
if (!isAdmin(id)) {
 api.sendMessage(id, "You do not have permission to use admin commands.", { color: "red" });
 return true;
}
var targetId = id;
var amt = 0;
if (parts.length >= 3) {
 targetId = findTargetPlayer(parts[1]);
 amt = parseInt(parts[2], 10) || 0;
} else if (parts.length === 2) {
 amt = parseInt(parts[1], 10) || 0;
} else {
 api.sendMessage(id, "Usage: /givemined [player] <amount> (e.g. /givemined 5000 or /givemined Notch 5000)", { color: "yellow" });
 return true;
}

if (!targetId || !st(targetId)) {
 api.sendMessage(id, "❌ Player \"" + parts[1] + "\" not found in this lobby!", { color: "red" });
 return true;
}
if (amt <= 0) {
 api.sendMessage(id, "❌ Please enter a positive number of blocks.", { color: "red" });
 return true;
}

var ts = st(targetId);
ts.mined += amt;
var res = processMinedIncrement(targetId, amt);
if (res) {
 triggerLevelUp(targetId, res, 1);
}
hud(targetId);
updateLeaderboard(targetId);
save(targetId);

var tName = playerName(targetId) || "Player";
api.sendMessage(id, "⛏️ Gave " + amt + " mined blocks to " + tName + "! (Total Mined: " + ts.mined + ", Lv " + ts.level + ")", { color: "lime" });
if (targetId !== id) {
 api.sendMessage(targetId, "⛏️ You received " + amt + " mined blocks from Admin " + (playerName(id) || "") + "! (Total Mined: " + ts.mined + ")", { color: "gold" });
}
return true;
}

/* Admin Command: /setmined [player] <amount> */
if (c === "setmined" || c === "setblocks") {
if (!isAdmin(id)) {
 api.sendMessage(id, "You do not have permission to use admin commands.", { color: "red" });
 return true;
}
var targetId = id;
var amt = 0;
if (parts.length >= 3) {
 targetId = findTargetPlayer(parts[1]);
 amt = parseInt(parts[2], 10) || 0;
} else if (parts.length === 2) {
 amt = parseInt(parts[1], 10) || 0;
} else {
 api.sendMessage(id, "Usage: /setmined [player] <amount>", { color: "yellow" });
 return true;
}
if (!targetId || !st(targetId)) {
 api.sendMessage(id, "❌ Player not found!", { color: "red" });
 return true;
}
var ts = st(targetId);
ts.mined = Math.max(0, amt);
hud(targetId);
updateLeaderboard(targetId);
save(targetId);
api.sendMessage(id, "⛏️ Set " + (playerName(targetId) || "Player") + "\'s mined blocks to " + ts.mined + "!", { color: "lime" });
return true;
}

/* Admin Command: /setrank [player] <rank_name> or /giverank [player] <rank_name> */
if (c === "setrank" || c === "giverank") {
if (!isAdmin(id)) {
 api.sendMessage(id, "You do not have permission to use admin commands.", { color: "red" });
 return true;
}

if (parts.length < 2) {
 api.sendMessage(id, "Usage: /setrank [player] <rank> (e.g. /setrank GODLY or /setrank Notch MASTER)", { color: "yellow" });
 api.sendMessage(id, "Available ranks: NOVICE, APPRENTICE, PROSPECTOR, EXCAVATOR, MASTER, CHAMPION, MYTHIC, IMMORTAL, ASCENDANT, GODLY, ADMIN (or 'reset')", { color: "gray" });
 return true;
}

var targetId = id;
var rankStr = "";
var targetName = playerName(id) || "Yourself";

if (parts.length >= 3) {
 var r1 = matchRank(parts[1]);
 var r2 = matchRank(parts[2]);
 if (r1) {
   rankStr = parts[1];
   targetName = parts[2];
   targetId = findTargetPlayer(parts[2]);
 } else {
   targetId = findTargetPlayer(parts[1]);
   targetName = parts[1];
   rankStr = parts[2];
 }
} else {
 rankStr = parts[1];
 targetId = id;
}

if (!targetId || !st(targetId)) {
 api.sendMessage(id, "❌ Player \"" + targetName + "\" not found in this lobby! Make sure they are online.", { color: "red" });
 return true;
}

var ts = st(targetId);

/* Reset rank option */
if (rankStr.toLowerCase() === "reset") {
 ts.customRank = null;
 ts.showStaffTitle = true;
 hud(targetId);
 updateLeaderboard(targetId);
 updatePlayerHeadRank(targetId);
 save(targetId);
 api.sendMessage(id, "👑 Reset rank of " + (playerName(targetId) || "Player") + " to level-based progression!", { color: "gold" });
 if (targetId !== id) {
   api.sendMessage(targetId, "👑 Your rank was reset to level-based progression by Admin!", { color: "gold" });
 }
 return true;
}

var matchedRank = matchRank(rankStr);
if (!matchedRank) {
 api.sendMessage(id, "❌ Unknown rank \"" + rankStr + "\"! Valid ranks: NOVICE, APPRENTICE, PROSPECTOR, EXCAVATOR, MASTER, CHAMPION, MYTHIC, IMMORTAL, ASCENDANT, GODLY, ADMIN", { color: "red" });
 return true;
}

ts.customRank = matchedRank.name;
ts.showStaffTitle = false;
if (ts.level < matchedRank.minLevel) {
 ts.level = matchedRank.minLevel;
}
hud(targetId);
updateLeaderboard(targetId);
updatePlayerHeadRank(targetId);
save(targetId);
playAuraEffect(targetId, "upgrade");

var tName = playerName(targetId) || "Player";
api.sendMessage(id, "👑 Set rank of " + tName + " to [" + matchedRank.name + "] (Lv " + ts.level + ")!", { color: "gold" });
if (targetId !== id) {
 api.sendMessage(targetId, "👑 Your rank was set to [" + matchedRank.name + "] by Admin " + (playerName(id) || "") + "!", { color: "gold" });
}
return true;
}

/* Set Home Command: /sethome <name> */
if (c === "sethome") {
var hName = parts[1] || "home" + (Object.keys(st(id).homes).length + 1);
var pPos = api.getPosition(id);
if (!pPos) { api.sendMessage(id, "Could not find your position.", { color: "red" }); return true; }
st(id).homes[hName] = [Math.floor(pPos[0]), Math.floor(pPos[1]), Math.floor(pPos[2])];
save(id);
refreshHomesForPlayer(id);
api.sendMessage(id, "🏡 Home \"" + hName + "\" set at " + st(id).homes[hName].join(" ") + "!", { color: "lime" });
return true;
}

/* Del Home Command: /delhome <name> */
if (c === "delhome") {
var hName = parts[1];
if (st(id).homes[hName]) {
 delete st(id).homes[hName];
 save(id);
 try { api.resetShopItemForPlayer(id, "homes", "home_tp_" + hName); } catch (e) {}
 try { api.createShopItemForPlayer(id, "homes", "home_tp_" + hName, { image: "Compass", hidden: true, canBuy: false }); } catch (e) {}
 refreshHomesForPlayer(id);
 api.sendMessage(id, "🗑️ Deleted home \"" + hName + "\"!", { color: "gold" });
} else {
 api.sendMessage(id, "❌ Home \"" + hName + "\" not found!", { color: "red" });
}
return true;
}

/* TP Home Command: /home <name> with 5-Second Cooldown */
if (c === "home") {
var hName = parts[1] || "home";
if (st(id).homes[hName]) {
 var nowHome = getNow();
 if (homeCooldownUntil[id] && nowHome < homeCooldownUntil[id]) {
   var secLeft = Math.ceil((homeCooldownUntil[id] - nowHome) / 1000);
   api.sendMessage(id, "⏳ Home cooldown: Please wait " + secLeft + "s before teleporting again!", { color: "yellow" });
   return true;
 }
 homeCooldownUntil[id] = nowHome + 5000;
 var dest = st(id).homes[hName];
 try { api.setPosition(id, dest[0] + 0.5, dest[1] + 0.2, dest[2] + 0.5); } catch (e) {}
 api.sendMessage(id, "🏡 Teleported to home \"" + hName + "\"!", { color: "aqua" });
} else {
 var list = Object.keys(st(id).homes).join(", ") || "None";
 api.sendMessage(id, "Home \"" + hName + "\" not found! Your homes: " + list, { color: "red" });
}
return true;
}

/* Admin Commands: /admin <action> ... */
if (c === "admin" || c === "a") {
if (!isAdmin(id)) {
 api.sendMessage(id, "You do not have permission to use admin commands.", { color: "red" });
 return true;
}

var sub = (parts[1] || "help").toLowerCase();

if (sub === "help") {
 api.sendMessage(id, "=== ADMIN COMMANDS ===", { color: "gold" });
 api.sendMessage(id, "/givemined [player] <amount> - Give blocks mined", { color: "yellow" });
 api.sendMessage(id, "/setmined [player] <amount> - Set blocks mined", { color: "yellow" });
 api.sendMessage(id, "/setrank [player] <rank> - Set player rank", { color: "yellow" });
 api.sendMessage(id, "/aura [on|off|test] - Continuous or burst aura", { color: "yellow" });
 api.sendMessage(id, "/admin givepts <player> <amount>", { color: "yellow" });
 api.sendMessage(id, "/admin setlevel <player> <level>", { color: "yellow" });
 api.sendMessage(id, "/admin reset <player>", { color: "yellow" });
 api.sendMessage(id, "/admin give <player> <item> [amount]", { color: "yellow" });
 api.sendMessage(id, "/admin kick <player> [reason]", { color: "yellow" });
 api.sendMessage(id, "/admin tp <player> | /admin tphere <player>", { color: "yellow" });
 api.sendMessage(id, "/admin setspawn [radius] [minY] [maxY]", { color: "yellow" });
 api.sendMessage(id, "/admin togglespawn", { color: "yellow" });
 api.sendMessage(id, "/admin broadcast <message>", { color: "yellow" });
 api.sendMessage(id, "/admin addadmin <name> | removeadmin <name>", { color: "yellow" });
 api.sendMessage(id, "/admin clearhomes <player>", { color: "yellow" });
 api.sendMessage(id, "/resetlobby - Manually restore spawn area", { color: "yellow" });
 return true;
}

if (sub === "givemined" || sub === "addmined") {
 var targetId = findTargetPlayer(parts[2]);
 var amt = parseInt(parts[3], 10);
 if (!targetId || isNaN(amt) || amt <= 0) {
   api.sendMessage(id, "Usage: /admin givemined <player> <amount>", { color: "red" });
   return true;
 }
 var ts = st(targetId);
 ts.mined += amt;
 var res = processMinedIncrement(targetId, amt);
 if (res) triggerLevelUp(targetId, res, 1);
 hud(targetId);
 updateLeaderboard(targetId);
 save(targetId);
 api.sendMessage(id, "Gave " + amt + " mined blocks to " + (playerName(targetId) || "Player"), { color: "lime" });
 if (targetId !== id) api.sendMessage(targetId, "⛏️ You received " + amt + " mined blocks from Admin!", { color: "gold" });
 return true;
}

if (sub === "setmined") {
 var targetId = findTargetPlayer(parts[2]);
 var amt = parseInt(parts[3], 10);
 if (!targetId || isNaN(amt)) {
   api.sendMessage(id, "Usage: /admin setmined <player> <amount>", { color: "red" });
   return true;
 }
 st(targetId).mined = Math.max(0, amt);
 hud(targetId);
 updateLeaderboard(targetId);
 save(targetId);
 api.sendMessage(id, "Set " + (playerName(targetId) || "Player") + "'s mined blocks to " + amt, { color: "lime" });
 return true;
}

if (sub === "setrank" || sub === "giverank") {
 var targetId = findTargetPlayer(parts[2]);
 var rankName = (parts[3] || "").trim();
 if (!targetId || !rankName) {
   api.sendMessage(id, "Usage: /admin setrank <player> <rank>", { color: "red" });
   return true;
 }
 var ts = st(targetId);
 if (rankName.toLowerCase() === "reset") {
   ts.customRank = null;
   ts.showStaffTitle = true;
   hud(targetId);
   updateLeaderboard(targetId);
   updatePlayerHeadRank(targetId);
   save(targetId);
   api.sendMessage(id, "👑 Reset rank of " + (playerName(targetId) || "Player") + " to level progression!", { color: "gold" });
   if (targetId !== id) api.sendMessage(targetId, "👑 Your rank was reset by Admin!", { color: "gold" });
   return true;
 }
 var matchedRank = matchRank(rankName);
 if (!matchedRank) {
   api.sendMessage(id, "❌ Unknown rank! Available: NOVICE, APPRENTICE, PROSPECTOR, EXCAVATOR, MASTER, CHAMPION, MYTHIC, IMMORTAL, ASCENDANT, GODLY, ADMIN", { color: "red" });
   return true;
 }
 ts.customRank = matchedRank.name;
 ts.showStaffTitle = false;
 if (ts.level < matchedRank.minLevel) ts.level = matchedRank.minLevel;
 hud(targetId);
 updateLeaderboard(targetId);
 updatePlayerHeadRank(targetId);
 save(targetId);
 playAuraEffect(targetId, "upgrade");
 api.sendMessage(id, "👑 Set rank of " + (playerName(targetId) || "Player") + " to [" + matchedRank.name + "]!", { color: "gold" });
 if (targetId !== id) api.sendMessage(targetId, "👑 Your rank was set to [" + matchedRank.name + "] by Admin!", { color: "gold" });
 return true;
}

if (sub === "givepts") {
 var targetId = findTargetPlayer(parts[2]);
 var pts = parseInt(parts[3], 10);
 if (!targetId || isNaN(pts)) {
   api.sendMessage(id, "Usage: /admin givepts <player> <amount>", { color: "red" });
   return true;
 }
 st(targetId).pts += pts;
 save(targetId);
 refreshShop(targetId);
 hud(targetId);
 updateLeaderboard(targetId);
 api.sendMessage(id, "Gave " + pts + " points to " + playerName(targetId), { color: "lime" });
 api.sendMessage(targetId, "⭐ Admin gave you " + pts + " Points!", { color: "gold" });
 return true;
}

if (sub === "setlevel") {
 var targetId = findTargetPlayer(parts[2]);
 var lv = parseInt(parts[3], 10);
 if (!targetId || isNaN(lv) || lv < 1) {
   api.sendMessage(id, "Usage: /admin setlevel <player> <level>", { color: "red" });
   return true;
 }
 st(targetId).level = lv;
 st(targetId).prog = 0;
 save(targetId);
 applyStats(targetId);
 refreshShop(targetId);
 hud(targetId);
 updateLeaderboard(targetId);
 api.sendMessage(id, "Set " + playerName(targetId) + "'s level to " + lv, { color: "lime" });
 api.sendMessage(targetId, "⭐ Your level was set to " + lv + " by admin!", { color: "aqua" });
 return true;
}

if (sub === "reset") {
 var targetId = findTargetPlayer(parts[2]);
 if (!targetId) { api.sendMessage(id, "Player not found.", { color: "red" }); return true; }
 P[targetId] = freshState();
 save(targetId);
 applyStats(targetId);
 refreshShop(targetId);
 hud(targetId);
 updateLeaderboard(targetId);
 api.sendMessage(id, "Reset stats for " + playerName(targetId), { color: "lime" });
 return true;
}

if (sub === "give") {
 var targetId = findTargetPlayer(parts[2]);
 if (!targetId) { api.sendMessage(id, "Player not found.", { color: "red" }); return true; }
 var amt = parseInt(parts[parts.length - 1], 10);
 var itemEndIdx = isNaN(amt) ? parts.length : parts.length - 1;
 if (isNaN(amt)) amt = 1;
 var itemName = parts.slice(3, itemEndIdx).join(" ");
 if (!itemName) {
   api.sendMessage(id, "Usage: /admin give <player> <item name> [amount]", { color: "red" });
   return true;
 }
 try {
   api.giveItem(targetId, itemName, amt);
   api.sendMessage(id, "Gave " + amt + "x " + itemName + " to " + playerName(targetId), { color: "lime" });
   api.sendMessage(targetId, "🎁 You received " + amt + "x " + itemName + " from Admin!", { color: "gold" });
 } catch (e) {
   api.sendMessage(id, "Failed to give item: " + e, { color: "red" });
 }
 return true;
}

if (sub === "kick") {
 var targetId = findTargetPlayer(parts[2]);
 if (!targetId) { api.sendMessage(id, "Player not found.", { color: "red" }); return true; }
 var reason = parts.slice(3).join(" ") || "Kicked by admin";
 api.kickPlayer(targetId, reason);
 api.sendMessage(id, "Kicked " + playerName(targetId) + " (" + reason + ")", { color: "lime" });
 return true;
}

if (sub === "tp") {
 var targetId = findTargetPlayer(parts[2]);
 if (!targetId) { api.sendMessage(id, "Player not found.", { color: "red" }); return true; }
 var pos = api.getPosition(targetId);
 if (pos) {
   api.setPosition(id, pos[0], pos[1], pos[2]);
   api.sendMessage(id, "Teleported to " + playerName(targetId), { color: "lime" });
 }
 return true;
}

if (sub === "tphere") {
 var targetId = findTargetPlayer(parts[2]);
 if (!targetId) { api.sendMessage(id, "Player not found.", { color: "red" }); return true; }
 var pos = api.getPosition(id);
 if (pos) {
   api.setPosition(targetId, pos[0], pos[1], pos[2]);
   api.sendMessage(id, "Teleported " + playerName(targetId) + " to you", { color: "lime" });
 }
 return true;
}

if (sub === "setspawn") {
 var pos = api.getPosition(id);
 if (!pos) { api.sendMessage(id, "Could not get your position.", { color: "red" }); return true; }
 var rad = parseInt(parts[2], 10);
 SPAWN_X = Math.floor(pos[0]);
 SPAWN_Z = Math.floor(pos[2]);
 if (rad > 0 && rad < 1000) SPAWN_RADIUS = rad;
 if (parts.length >= 5) {
   SPAWN_MIN_Y = parseInt(parts[3], 10);
   SPAWN_MAX_Y = parseInt(parts[4], 10);
 }
 SPAWN_PROTECT = true;
 saveSpawnCfg();
 api.sendMessage(id, "Spawn set to " + SPAWN_X + ", " + SPAWN_Z + " (Radius: " + SPAWN_RADIUS + ")", { color: "lime" });
 return true;
}

if (sub === "togglespawn") {
 SPAWN_PROTECT = !SPAWN_PROTECT;
 saveSpawnCfg();
 api.sendMessage(id, "Spawn protection: " + (SPAWN_PROTECT ? "ENABLED" : "DISABLED"), { color: SPAWN_PROTECT ? "lime" : "red" });
 return true;
}

if (sub === "broadcast") {
 var bMsg = parts.slice(2).join(" ");
 if (bMsg) {
   api.broadcastMessage([
     { icon: "fa-solid fa-bullhorn", style: { color: "gold" } },
     { str: " [BROADCAST] " + bMsg, style: { color: "yellow", fontWeight: "bold" } }
   ]);
 }
 return true;
}

if (sub === "addadmin") {
 var newAdmin = parts[2];
 if (newAdmin && ADMINS.indexOf(newAdmin) === -1) {
   ADMINS.push(newAdmin);
   saveAdmins();
   api.sendMessage(id, "Added admin: " + newAdmin, { color: "lime" });
 }
 return true;
}

if (sub === "removeadmin") {
 var remAdmin = parts[2];
 var idx = ADMINS.indexOf(remAdmin);
 if (idx !== -1) {
   ADMINS.splice(idx, 1);
   saveAdmins();
   api.sendMessage(id, "Removed admin: " + remAdmin, { color: "orange" });
 }
 return true;
}

if (sub === "clearhomes") {
 var targetId = findTargetPlayer(parts[2]);
 if (!targetId) { api.sendMessage(id, "Player not found.", { color: "red" }); return true; }
 st(targetId).homes = {};
 save(targetId);
 refreshHomesForPlayer(targetId);
 api.sendMessage(id, "Cleared homes for " + playerName(targetId), { color: "lime" });
 return true;
}
}
};

/* ------------------- SUPA COOL HIGH-CONTRAST CHAT ----------------------- */
onPlayerChat = function (id, msg) {
var raw = (msg || "").trim();
if (raw.charAt(0) === "/" || raw.charAt(0) === "!") {
var handled = playerCommand(id, raw);
if (handled) return false;
}
if (raw === "!menu" || raw === "!upgrades" || raw === "!m") { openMenu(id); return false; }
if (raw === "!homes" || raw === "!home") { openHomesMenu(id); return false; }

var s = st(id);
var staff = getStaffTitle(id);
var rInfo = getRankProgress(id, s.level);
var pName = playerName(id) || "Player";

try {
if (staff && s.showStaffTitle !== false) {
 api.broadcastMessage([
   { icon: staff.icon, style: { color: staff.color } },
   { str: " [" + staff.name + "] ", style: { color: staff.color, fontWeight: "bold" } },
   { str: pName + ": ", style: { color: isOwner(id) ? "#00FFFF" : "#FFFFFF", fontWeight: "bold" } },
   { str: msg, style: { color: "#FFFFFF" } }
 ]);
} else if (s.showTitle === false) {
 api.broadcastMessage([
   { str: pName + ": ", style: { color: "#FFFFFF", fontWeight: "bold" } },
   { str: msg, style: { color: "#EEEEEE" } }
 ]);
} else {
 api.broadcastMessage([
   { str: "[" + rInfo.current.name + "] ", style: { color: rInfo.current.color, fontWeight: "bold" } },
   { str: pName + ": ", style: { color: "#FFFFFF", fontWeight: "bold" } },
   { str: msg, style: { color: "#EEEEEE" } }
 ]);
}
} catch (e) {}

return false;
};

onTouchscreenActionButton = function (id) { openMenu(id); };

/* ------------------------------ BOOT ------------------------------------ /
try {
try { api.setMaxPlayers(SOFT_PLAYERS, MAX_PLAYERS); } catch (e) {}
try { loadSpawnCfg(); } catch (e) {}
try { loadAdmins(); } catch (e) {}
/ Lobby reset is strictly manual (/resetlobby) - no auto-reset on boot */
try { purgeOldShopCategories(); } catch (e) {}
try { buildCategories(); } catch (e) {}
try { buildInfoItems(); } catch (e) {}
try { buildUtilityItems(); } catch (e) {}
try { buildHomesTemplateItems(); } catch (e) {}

var bootIds = [];
try { bootIds = api.getPlayerIds(); } catch (e) {}
if (bootIds && Array.isArray(bootIds)) {
for (var bi = 0; bi < bootIds.length; bi++) {
 (function (id) {
   try {
     load(id);
     checkDailyReset(id);
     applyStats(id);
     setupLeaderboard(id);
     hud(id);
     refreshShop(id);
   } catch (eBootPlayer) {}
 })(bootIds[bi]);
}
}
} catch (eBoot) {}
