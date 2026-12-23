import { castBlastBurn } from "./blast_burn.js";
import { castEarthquake } from "./earthquake.js";
import { castIcicleCrash } from "./icicle_crash.js";
import { castAstralBarrage } from "./astral_barrage.js";
import { castDrillRun } from "./drill_run.js";
import { castHurricane } from "./hurricane.js";
import { castIceWand, castLightningWand, castFireCannon } from "./spells.js";
import { COST_ICE, COST_LIGHTNING, COST_FIRE, MAX_MANA, DEVELOPERS } from "./constants.js";
import { playerMana, getManaBarStr, spellMultipliers } from "./state.js";

export const SP_REWARD = { mob: 2, boss: 25 };
const START_POINTS = 0;
const CD_PER_LEVEL = 0.06;
const DMG_PER_LEVEL = 0.15;
const GIVE_WAND_ON_JOIN = false;

const TOOL = "Purple Quick Paintball Explosive Item";
const NAME = "Arcane Table";
const SOLID = "Invisible Solid";
const DB_T = "arcanetable:tables";
const DB_I = "arcanetable:ids";
const DB_P = "arcane_spells";
const SHOP_CAT = "arcane_search";
const CUR = "SP";
const WAND_NAME = "Wand";
const CAM_DIST = 2.3;
const CAM_H = 1.9;
const CARD_Y = 1.25;
const PX = 0.058;
const ICON_Y = 0.17;
const STICK_Y = 0.9;
const STICK_Z = 0.56;
const MAX_SLOTS = 3;
const COLOR_SCALE = 255;
const BOX_CENTER_ORIGIN = true;
const MIRROR = 1;
const HUD = { x: -0.42, y: -0.3, d: 0.6, size: 0.1, gap: 0.016, px: 0.011, mirror: 1 };

const COLORS = { Fire: [1, 0.4, 0.15], Ice: [0.45, 0.85, 1], Storm: [1, 0.9, 0.25], Earth: [0.7, 0.5, 0.25], Wind: [0.6, 0.9, 0.85], Cosmic: [0.6, 0.35, 1] };
const HEX = { Fire: "#ff6b35", Ice: "#7fd8ff", Storm: "#ffe14d", Earth: "#c08a40", Wind: "#a0f0e0", Cosmic: "#b06cff" };

const sp = (id, name, el, desc, learn, up, cd, mana, selfMana, cast) => ({ id, name, el, desc, learn, up, max: 5, cd, mana, selfMana, cast });
export const SPELLS = [
  sp("earthquake", "Earthquake", "Earth", "Shake the ground around you.", 20, 12, 8, 0, false, castEarthquake),
  sp("ice", "Ice", "Ice", "Freeze and slow your target.", 10, 8, 2, COST_ICE, true, castIceWand),
  sp("lightning", "Lightning", "Storm", "Call down a bolt from the sky.", 15, 10, 3, COST_LIGHTNING, true, castLightningWand),
  sp("fire_cannon", "Fire Cannon", "Fire", "Fire a blazing cannonball.", 18, 11, 4, COST_FIRE, true, castFireCannon),
  sp("astral_barrage", "Astral Barrage", "Cosmic", "Rain down a barrage of stars.", 30, 18, 10.5, 0, false, castAstralBarrage),
  sp("drill_run", "Drill Run", "Earth", "Spin like a drill and pierce.", 16, 10, 6, 0, false, castDrillRun),
  sp("hurricane", "Hurricane", "Wind", "Summon a violent wind storm.", 25, 15, 9, 0, false, castHurricane),
  sp("icicle_crash", "Icicle Crash", "Ice", "Crash giant icicles down.", 22, 14, 6.5, 0, false, castIcicleCrash),
  sp("blast_burn", "Blast Burn", "Fire", "Unleash a huge explosion.", 35, 20, 14, 0, false, castBlastBurn)
];

const PAL = { Y: [1, 0.9, 0.2], W: [1, 1, 1], O: [1, 0.5, 0.1], R: [0.9, 0.2, 0.1], B: [0.3, 0.6, 1], L: [0.7, 0.9, 1], N: [0.45, 0.3, 0.15], G: [0.55, 0.55, 0.6], K: [0.25, 0.25, 0.3], P: [0.7, 0.4, 1] };
const ICONS = {
  earthquake: ["..G.G..", ".GGGGG.", "GGKGKGG", "NNNKNNN", "NNKNNKN", "NKNNNNK", "KNNKNNN"],
  ice: ["...L...", "..LWL..", ".LWLBL.", "LWLBLBL", ".LBLBL.", "..LBL..", "...L..."],
  lightning: ["....YY.", "...YY..", "..YY...", ".YYYYY.", "...YY..", "..YY...", ".Y....."],
  fire_cannon: ["....OO.", "...OYYO", "...OYYO", "GG..OO.", "KGGG...", "KGGGG..", ".KK.KK."],
  astral_barrage: ["W...W..", ".P.P..P", "..W....", "P..W..P", "..P.P..", ".W...W.", "..P...P"],
  drill_run: ["...G...", "..GWG..", "..GKG..", ".GWGKG.", ".GKGWG.", "GGGGGGG", "NKNNNKN"],
  hurricane: ["WWWWWWW", ".LLLLL.", "..WWW..", "..LLL..", "...W...", "...L...", "...W..."],
  icicle_crash: ["LLLLLLL", "LWLWLWL", ".LBLBL.", "..BWB..", "..LWL..", "...L...", "...W..."],
  blast_burn: ["R..O..R", ".OYYYO.", "OYWWWYO", "OYWWWYO", ".OYYYO.", "..O.O..", "R.....R"]
};

const pick = (n, f) => {
  try {
    const i = api.blockNameToBlockId(n);
    if (typeof i === "number" && i > 0) return n;
  } catch (e) {}
  return f;
};
const DARK = pick("Obsidian", "Stone Bricks");
const GOLD = pick("Gold Block", "Yellow Wool");
const RUNE = pick("Lapis Block", "Blue Wool");
const GEM = pick("Diamond Block", "Blue Wool");
const PARTS = [
  [0, 0, 0, 0.8, 0.1, 0.8, DARK], [0, 0.1, 0, 0.4, 0.5, 0.4, DARK], [0, 0.6, 0, 1, 0.1, 1, DARK],
  [0, 0.7, 0.46, 1, 0.06, 0.08, GOLD], [0, 0.7, -0.46, 1, 0.06, 0.08, GOLD],
  [0.46, 0.7, 0, 0.08, 0.06, 0.84, GOLD], [-0.46, 0.7, 0, 0.08, 0.06, 0.84, GOLD],
  [0.44, 0.7, 0.44, 0.12, 0.14, 0.12, GOLD], [-0.44, 0.7, 0.44, 0.12, 0.14, 0.12, GOLD],
  [0.44, 0.7, -0.44, 0.12, 0.14, 0.12, GOLD], [-0.44, 0.7, -0.44, 0.12, 0.14, 0.12, GOLD],
  [0, 0.7, 0, 0.5, 0.02, 0.5, RUNE], [0, 0.72, 0, 0.3, 0.01, 0.3, GOLD], [0, 0.72, 0, 0.1, 0.015, 0.1, RUNE]
];
const CRYSTAL_Y = 0.9;

const tables = {};
const lastAct = {};
const players = {};
const sessions = {};
const wands = {};
const cooldowns = {};
const pending = [];
let frame = 0;

const keyOf = (p) => p.join(",");
const rotOff = (x, z, k) => (k === 1 ? [-z, x] : k === 2 ? [-x, -z] : k === 3 ? [z, -x] : [x, z]);
const sc = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const findSpell = (id) => SPELLS.find((s) => s.id === id);
const isDev = (pid) => {
  try { return DEVELOPERS.has(api.getEntityName(pid)); } catch (e) { return false; }
};
const hideFrom = (id, viewer) => {
  try { api.setOtherEntitySetting(viewer, id, "canSee", false); } catch (e) {}
  try { api.setOtherEntitySetting(viewer, id, "opacity", 0); } catch (e) {}
};
const delMesh = (id) => {
  try { api.deleteMeshEntity(id); } catch (e) {}
};
const clearList = (list) => {
  for (const id of list.splice(0)) delMesh(id);
};
const flash = (pid, text, color) => {
  try {
    api.sendFlyingMiddleMessage(pid, [{ str: "\n".repeat(11) + text, style: { color: color || "#FFFFFF", opacity: 1, fontSize: "24px" } }], 0, 1200);
  } catch (e) {}
};

const spellCd = (s, lv) => Math.max(0.5, s.cd * (1 - CD_PER_LEVEL * (Math.max(1, lv) - 1)));
const dmgMult = (lv) => 1 + DMG_PER_LEVEL * (Math.max(1, lv) - 1);
const upgradeCost = (s, lv) => s.up * lv;

const warnSave = (pid, message) => {
  try { api.sendMessage(pid, message, { color: "#FFAA55" }); } catch (e) {}
};
const getState = (pid) => {
  if (players[pid]) return players[pid];
  let st, blocked = false;
  try {
    const raw = api.getPlayerDbValue(pid, DB_P);
    if (raw === null || raw === undefined) st = { points: START_POINTS, levels: {}, equipped: [] };
    else {
      if (typeof raw !== "string" || !raw) throw new Error("Invalid arcane save");
      st = JSON.parse(raw);
      if (!st || typeof st !== "object" || Array.isArray(st) ||
          !Number.isSafeInteger(st.points) || st.points < 0 ||
          !st.levels || typeof st.levels !== "object" || Array.isArray(st.levels) ||
          !Object.values(st.levels).every(n => Number.isSafeInteger(n) && n >= 0) ||
          (st.equipped !== undefined && (!Array.isArray(st.equipped) || st.equipped.length > MAX_SLOTS)))
        throw new Error("Invalid arcane save");
      const equip = st.equipped || [];
      if (!equip.every(id => id === null || (typeof id === "string" && findSpell(id) && (st.levels[id] || 0) > 0)))
        throw new Error("Invalid arcane loadout");
    }
  } catch (e) {
    blocked = true;
    st = { points: START_POINTS, levels: {}, equipped: [] };
    warnSave(pid, "Arcane progress could not be loaded. Spell rewards and changes are disabled for this session; contact an owner.");
  }
  const eq = st.equipped || [];
  st.equipped = [0, 1, 2].map(i => eq[i] || null);
  st.query = ""; st.dirty = false; st.writeBlocked = blocked; st.saveWarned = false;
  players[pid] = st;
  return st;
};
const savePlayer = (pid) => {
  const st = players[pid];
  if (!st || st.writeBlocked) return false;
  try {
    api.setPlayerDbValue(pid, DB_P, JSON.stringify({ points: st.points, levels: st.levels, equipped: st.equipped }));
    st.dirty = false; st.saveWarned = false;
    return true;
  } catch (e) {
    st.dirty = true;
    if (!st.saveWarned) { st.saveWarned = true; warnSave(pid, "Arcane progress could not be saved yet. It will be retried while you remain in this world."); }
    return false;
  }
};
const getLoadout = (pid) => getState(pid).equipped.slice();
const matches = (s, st) => !st.query || (s.name + " " + s.el + " " + s.desc).toLowerCase().indexOf(st.query) >= 0;

export const awardSpellPoints = (pid, amount) => {
  const st = getState(pid);
  if (st.writeBlocked) return false;
  st.points += amount;
  st.dirty = true;
  try {
    api.sendFlyingMiddleMessage(pid, [{ str: "\n".repeat(9) + "+" + amount + " " + CUR, style: { color: "#FFD700", opacity: 1, fontSize: "16px" } }], 0, 800);
  } catch (e) {}
};

export const getArcaneSpLines = (pid) => {
  const st = getState(pid);
  return [
    { icon: "star", style: { color: "#FFD700", fontSize: "0.8em" } },
    { str: " Spell Points:\n", style: { color: "#FFD700", fontWeight: "bold", fontSize: "0.8em" } },
    { str: st.points + " " + CUR + "\n\n", style: { color: "#FFE680", fontSize: "0.8em" } }
  ];
};

const castSpell = (pid, spellId, level) => {
  const s = findSpell(spellId);
  if (!s) return false;
  const now = api.now();
  const cds = cooldowns[pid] || (cooldowns[pid] = {});
  if (now < (cds[s.id] || 0)) {
    flash(pid, s.name + " cooldown: " + Math.ceil((cds[s.id] - now) / 1000) + "s", "#FFAA00");
    return false;
  }
  const mana = playerMana[pid] === undefined ? MAX_MANA : playerMana[pid];
  if (s.mana > 0 && mana < s.mana) {
    flash(pid, "Not enough mana (need " + s.mana + ")", "#FF5555");
    return false;
  }
  const cd = spellCd(s, level);
  cds[s.id] = now + cd * 1000;
  try { api.initiateMiddleScreenBar(pid, Math.round(cd * 1000), true); } catch (e) {}
  if (!s.selfMana && s.mana > 0) playerMana[pid] = mana - s.mana;
  spellMultipliers[pid] = dmgMult(level);
  try { s.cast(pid); } catch (e) {}
  return true;
};

const buildTable = (p, rot) => {
  const cx = p[0] + 0.5;
  const cz = p[2] + 0.5;
  const ids = [];
  const fail = () => {
    for (const d of ids) delMesh(d);
    return null;
  };
  for (const part of PARTS) {
    const o = rotOff(part[0], part[2], rot);
    const odd = rot % 2 === 1;
    const size = odd ? [part[5], part[4], part[3]] : [part[3], part[4], part[5]];
    const id = api.attemptCreateMeshEntity("BloxdBlock", { blockName: part[6], size: size });
    if (!id) return fail();
    api.setPosition(id, cx + o[0], p[1] + part[1], cz + o[1]);
    ids.push(id);
  }
  const crystal = api.attemptCreateMeshEntity("BloxdBlock", { blockName: GEM, size: [0.16, 0.16, 0.16], autoRotate: false });
  if (!crystal) return fail();
  api.setPosition(crystal, cx, p[1] + CRYSTAL_Y, cz);
  return { ids: ids, crystal: crystal };
};
const saveTables = () => {
  const list = [];
  const ids = [];
  for (const k of Object.keys(tables)) {
    const t = tables[k];
    list.push({ p: t.p, r: t.rot });
    for (const i of t.ids) ids.push(i);
    ids.push(t.crystal);
  }
  for (const t of pending) list.push({ p: t.p, r: t.r });
  try {
    api.setLobbyDbValue(DB_T, JSON.stringify(list));
    api.setLobbyDbValue(DB_I, JSON.stringify(ids));
  } catch (e) {}
};
const placeTable = (p, rot, silent) => {
  const k = keyOf(p);
  const here = api.getBlock(p[0], p[1], p[2]);
  if (tables[k] || (here !== "Air" && here !== SOLID)) return false;
  const built = buildTable(p, rot);
  if (!built) return false;
  api.setBlock(p[0], p[1], p[2], SOLID);
  tables[k] = { p: p, rot: rot, ids: built.ids, crystal: built.crystal };
  if (!silent) saveTables();
  return true;
};
const removeTable = (k, pid) => {
  const t = tables[k];
  if (!t) return;
  for (const i of t.ids.concat([t.crystal])) delMesh(i);
  if (api.getBlock(t.p[0], t.p[1], t.p[2]) === SOLID) api.setBlock(t.p[0], t.p[1], t.p[2], "Air");
  if (pid) api.giveItem(pid, TOOL, 1);
  else api.createItemDrop(t.p[0] + 0.5, t.p[1] + 0.5, t.p[2] + 0.5, TOOL, 1, false, {});
  delete tables[k];
  saveTables();
};
const loadTables = () => {
  try {
    const old = api.getLobbyDbValue(DB_I);
    if (typeof old === "string" && old) {
      for (const i of JSON.parse(old)) delMesh(i);
    }
    const raw = api.getLobbyDbValue(DB_T);
    if (typeof raw === "string" && raw) {
      for (const t of JSON.parse(raw)) pending.push({ p: t.p, r: t.r });
    }
  } catch (e) {}
};
const restorePending = () => {
  let changed = false;
  for (let i = pending.length - 1; i >= 0; i--) {
    const t = pending[i];
    if (!api.isBlockInLoadedChunk(t.p[0], t.p[1], t.p[2])) continue;
    const here = api.getBlock(t.p[0], t.p[1], t.p[2]);
    if (here !== "Air" && here !== SOLID) {
      pending.splice(i, 1);
      changed = true;
    } else if (placeTable(t.p, t.r, true)) {
      pending.splice(i, 1);
      changed = true;
    }
  }
  if (changed) saveTables();
};
const setupPlayer = (pid) => {
  try {
    api.setItemStat(pid, TOOL, "displayName", NAME);
    api.setItemStat(pid, TOOL, "description", "Right click the top of a block to place. Right click the table to use.");
  } catch (e) {}
  try { api.setWalkThroughType(pid, SOLID); } catch (e) {}
  try {
    api.editItemCraftingRecipes(pid, TOOL, [
      { requires: [{ items: ["Stick"], amt: 6 }, { items: ["Gold Bar"], amt: 2 }], produces: 1, isStarterRecipe: true }
    ]);
  } catch (e) {}
};
const facingRot = (pid) => {
  try {
    const d = api.getPlayerFacingInfo(pid).dir;
    if (d) return (((Math.round(Math.atan2(d[0], d[2]) / (Math.PI / 2)) % 4) + 4) % 4);
  } catch (e) {}
  return 0;
};

const mkBox = (sess, w, h, d, ox, oy, oz, color, emissive) => {
  const ax = sess.f[0] !== 0;
  const diffuse = color.map((v) => Math.round(v * COLOR_SCALE));
  const glow = emissive.map((v, i) => Math.round(Math.max(v, color[i] * 0.45) * COLOR_SCALE));
  const id = api.attemptCreateMeshEntity("Box", { width: ax ? d : w, height: h, depth: ax ? w : d, diffuseColor: diffuse, emissiveColor: glow }, "");
  if (!id) return;
  api.setPosition(id, sess.c[0] + sess.r[0] * ox + sess.f[0] * oz, sess.c[1] + oy - (BOX_CENTER_ORIGIN ? 0 : h / 2), sess.c[2] + sess.r[1] * ox + sess.f[1] * oz);
  (sess.into || sess.meshes).push(id);
  for (const other of api.getPlayerIds()) {
    if (other !== sess.owner) hideFrom(id, other);
  }
};
const drawIcon = (sess, spell, ox, cy, oz, px, dim, glow) => {
  const rows = ICONS[spell.id];
  if (!rows) return;
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    let c = 0;
    while (c < row.length) {
      const ch = row[c];
      if (ch === ".") {
        c++;
        continue;
      }
      let e = c;
      while (e < row.length && row[e] === ch) e++;
      const col = PAL[ch] || [1, 1, 1];
      mkBox(sess, (e - c) * px, px, 0.03, ox + ((c + e) / 2 - row.length / 2) * px, cy + (3 - r) * px, oz + 0.045, sc(col, Math.max(0.35, dim)), sc(col, glow));
      c = e;
    }
  }
};
const buildCards = (sess, pid) => {
  clearList(sess.meshes);
  const st = getState(pid);
  for (let o = -2; o <= 2; o++) {
    const spell = sess.list[sess.idx + o];
    if (!spell) continue;
    const sel = o === 0;
    const S = sel ? 1 : 0.78;
    const lv = st.levels[spell.id] || 0;
    const col = COLORS[spell.el];
    const dim = (lv > 0 ? 1 : 0.4) * (sel ? 1 : 0.65);
    const glow = sel ? (lv > 0 ? 0.55 : 0.2) : 0;
    const ox = o * 0.82;
    const oz = sel ? 0.3 : -0.06 * Math.abs(o);
    const oy = CARD_Y + (sel ? 0.12 : 0);
    mkBox(sess, 0.64 * S, 0.9 * S, 0.03, ox, oy, oz, sel ? [0.85, 0.7, 0.25] : [0.42, 0.35, 0.12], sel ? [0.25, 0.2, 0.05] : [0, 0, 0]);
    mkBox(sess, 0.56 * S, 0.82 * S, 0.03, ox, oy, oz + 0.02, sc(col, dim * 0.55), sc(col, glow * 0.5));
    if (Math.abs(o) <= 1) drawIcon(sess, spell, ox, oy + ICON_Y * S, oz, PX * S, dim + 0.2, sel ? 0.3 : 0);
    mkBox(sess, 0.46 * S, 0.06 * S, 0.03, ox, oy - 0.3 * S, oz + 0.04, [0.08, 0.08, 0.1], [0, 0, 0]);
    if (lv > 0) {
      const w = 0.46 * S * (lv / spell.max);
      mkBox(sess, w, 0.06 * S, 0.03, ox - 0.23 * S + w / 2, oy - 0.3 * S, oz + 0.06, [0.3, 1, 0.4], [0.2, 0.6, 0.25]);
    }
  }
};
const buildLoadout = (sess, pid) => {
  clearList(sess.slotMeshes);
  sess.into = sess.slotMeshes;
  const st = getState(pid);
  const gold = [0.85, 0.7, 0.25];
  const goldGlow = [0.25, 0.2, 0.05];
  mkBox(sess, 1.3, 0.05, 0.05, 0, STICK_Y - 0.2, STICK_Z, [0.5, 0.33, 0.15], [0.1, 0.06, 0.02]);
  mkBox(sess, 0.08, 0.1, 0.08, -0.68, STICK_Y - 0.2, STICK_Z, gold, goldGlow);
  mkBox(sess, 0.08, 0.1, 0.08, 0.68, STICK_Y - 0.2, STICK_Z, gold, goldGlow);
  for (let i = 0; i < MAX_SLOTS; i++) {
    const ox = (i - 1) * 0.42;
    const spell = findSpell(st.equipped[i]);
    const col = spell ? COLORS[spell.el] : [0.15, 0.15, 0.2];
    mkBox(sess, 0.3, 0.3, 0.03, ox, STICK_Y, STICK_Z, gold, goldGlow);
    mkBox(sess, 0.26, 0.26, 0.03, ox, STICK_Y, STICK_Z + 0.02, sc(col, spell ? 0.55 : 1), sc(col, spell ? 0.3 : 0));
    if (spell) drawIcon(sess, spell, ox, STICK_Y, STICK_Z - 0.005, 0.03, 1, 0.3);
    else mkBox(sess, 0.1, 0.02, 0.03, ox, STICK_Y, STICK_Z + 0.04, [0.4, 0.4, 0.5], [0, 0, 0]);
  }
  sess.into = null;
};

export const getArcaneRightInfo = (pid) => {
  const sess = sessions[pid];
  if (!sess) return null;
  const st = getState(pid);
  const spell = sess.list[sess.idx];
  const seg = (s, c, fs) => ({ str: s, style: { color: c || "#FFFFFF", fontSize: fs || "0.8em" } });
  const out = [seg("Arcane Table\n", "#FFB347", "1.1em")];
  if (!spell) {
    out.push(seg("No spell found\n", "#FF5555"), seg("Press F to search again\n", "#AAAAAA", "0.7em"));
  } else {
    const lv = st.levels[spell.id] || 0;
    const shown = Math.max(1, lv);
    const rem = Math.max(0, ((cooldowns[pid] && cooldowns[pid][spell.id]) || 0) - api.now());
    out.push(seg(spell.name + "\n", HEX[spell.el], "1em"));
    out.push(seg(spell.el + " | " + (lv > 0 ? "Lv." + lv + "/" + spell.max : "Not learned") + (st.equipped.indexOf(spell.id) >= 0 ? " | On Stick" : "") + "\n", "#DDDDDD", "0.7em"));
    out.push(seg(spell.desc + "\n", "#AAAAAA", "0.7em"));
    out.push(seg("Cooldown: " + spellCd(spell, shown).toFixed(1) + "s" + (lv > 0 && lv < spell.max ? " > " + spellCd(spell, lv + 1).toFixed(1) + "s" : "") + (rem > 0 ? "  (" + Math.ceil(rem / 1000) + "s left)" : "") + "\n", "#9DE0FF", "0.75em"));
    out.push(seg("Power: x" + dmgMult(shown).toFixed(2) + (lv > 0 && lv < spell.max ? " > x" + dmgMult(lv + 1).toFixed(2) : "") + "\n", "#FF9D9D", "0.75em"));
    if (spell.mana > 0) out.push(seg("Mana cost: " + spell.mana + "\n", "cyan", "0.75em"));
    out.push(seg(lv === 0 ? "Learn cost: " + spell.learn + " " + CUR + "\n" : lv < spell.max ? "Upgrade cost: " + upgradeCost(spell, lv) + " " + CUR + "\n" : "MAX LEVEL\n", "#FFD700", "0.75em"));
    out.push(seg(sess.idx + 1 + "/" + sess.list.length + (st.query ? " (filtered)" : "") + "\n", "#888888", "0.6em"));
  }
  out.push(seg("\n" + CUR + ": " + st.points + "\n", "#FFD700", "0.9em"));
  out.push(seg("Stick: " + st.equipped.map((id, i) => "[" + (i + 1) + "] " + (id ? findSpell(id).name : "-")).join("  ") + "\n\n", "#9DE0FF", "0.6em"));
  const mana = playerMana[pid] === undefined ? MAX_MANA : playerMana[pid];
  out.push({ icon: "fire", style: { color: "#00ffff", fontSize: "0.8em" } });
  out.push(seg(" Weapon Regen:\n", "#00ffff", "0.8em"));
  out.push(seg(getManaBarStr(mana) + " " + Math.floor(mana) + "%", mana > 25 ? "cyan" : "pink", "0.8em"));
  return out;
};

const refreshList = (sess, pid) => {
  sess.list = SPELLS.filter((s) => matches(s, getState(pid)));
  sess.idx = 0;
  buildCards(sess, pid);
  buildLoadout(sess, pid);
  if (sess.list[0]) flash(pid, sess.list[0].name, HEX[sess.list[0].el]);
};

const BUTTONS = [
  { id: "sp_upgrade", icon: "arrow-up", keycode: "KeyS", description: "Upgrade spell" },
  { id: "sp_learn", icon: "book", keycode: "KeyL", description: "Learn this spell" },
  { id: "sp_pick", icon: "plus", keycode: "KeyV", description: "Pick spell" },
  { id: "sp_unpick", icon: "minus", keycode: "KeyN", description: "Unpick spell" },
  { id: "sp_search", icon: "magnifying-glass", keycode: "KeyF", description: "Search spell" },
  { id: "sp_left", icon: "arrow-left", keycode: "ArrowLeft", description: "Previous spell" },
  { id: "sp_right", icon: "arrow-right", keycode: "ArrowRight", description: "Next spell" },
  { id: "sp_close", icon: "xmark", keycode: "KeyX", description: "Close" }
];

const openSpellTable = (pid, table) => {
  if (sessions[pid]) return;
  const pos = api.getPosition(pid);
  const p = table.p;
  const c = [p[0] + 0.5, p[1], p[2] + 0.5];
  const dx = pos[0] - c[0];
  const dz = pos[2] - c[2];
  const f = Math.abs(dx) > Math.abs(dz) ? [dx > 0 ? 1 : -1, 0] : [0, dz >= 0 ? 1 : -1];
  const sess = { owner: pid, key: keyOf(p), c: c, f: f, r: [f[1] * MIRROR, -f[0] * MIRROR], idx: 0, list: [], meshes: [], slotMeshes: [], into: null, fixAt: api.now() + 1000 };
  try { sess.oldButtons = api.getClientOption(pid, "customButtons"); } catch (e) {}
  try { sess.oldSpeed = api.getClientOption(pid, "speedMultiplier"); } catch (e) {}
  sess.cam = { position: [c[0] + f[0] * CAM_DIST, c[1] + CAM_H, c[2] + f[1] * CAM_DIST], lookAt: [c[0], c[1] + CARD_Y, c[2]], fov: 55 };
  sessions[pid] = sess;
  try {
    api.setClientOption(pid, "speedMultiplier", 0);
    api.setClientOption(pid, "customButtons", BUTTONS);
    api.setClientOption(pid, "gameCamera", {
      mode: "path",
      keyframes: [
        { timeMs: 0, position: [pos[0], pos[1] + 1.6, pos[2]], lookAt: sess.cam.lookAt, fov: 70 },
        { timeMs: 900, position: sess.cam.position, lookAt: sess.cam.lookAt, fov: sess.cam.fov }
      ],
      hideHud: false
    });
  } catch (e) {}
  getState(pid).query = "";
  refreshList(sess, pid);
};
const closeSpellTable = (pid) => {
  const sess = sessions[pid];
  if (!sess) return;
  clearList(sess.meshes);
  clearList(sess.slotMeshes);
  try {
    api.setClientOption(pid, "gameCamera", { mode: "default", blendInMs: 600 });
    api.setClientOption(pid, "customButtons", Array.isArray(sess.oldButtons) ? sess.oldButtons : []);
    api.setClientOption(pid, "speedMultiplier", typeof sess.oldSpeed === "number" ? sess.oldSpeed : 1);
  } catch (e) {}
  delete sessions[pid];
  savePlayer(pid);
};
const moveSel = (sess, pid, step) => {
  const n = sess.idx + step;
  if (n < 0 || n >= sess.list.length) return;
  sess.idx = n;
  buildCards(sess, pid);
  flash(pid, sess.list[n].name, HEX[sess.list[n].el]);
};
const buySpell = (sess, pid, isLearn) => {
  const spell = sess.list[sess.idx];
  if (!spell) return;
  const st = getState(pid);
  if (st.writeBlocked) return flash(pid, "Arcane progress is unavailable", "#FF5555");
  const lv = st.levels[spell.id] || 0;
  if (isLearn && lv > 0) return flash(pid, "Already learned", "#FFAA00");
  if (!isLearn && lv === 0) return flash(pid, "Learn it first (L)", "#FFAA00");
  if (!isLearn && lv >= spell.max) return flash(pid, "Max level", "#FFAA00");
  const cost = isLearn ? spell.learn : upgradeCost(spell, lv);
  if (st.points < cost) return flash(pid, "Not enough " + CUR + " (need " + cost + ")", "#FF5555");
  st.points -= cost;
  st.levels[spell.id] = lv + 1;
  savePlayer(pid);
  buildCards(sess, pid);
  flash(pid, (isLearn ? "Learned " : "Upgraded ") + spell.name + " Lv." + (lv + 1), "#55FF55");
};
const equipSpell = (sess, pid, doPick) => {
  const spell = sess.list[sess.idx];
  if (!spell) return;
  const st = getState(pid);
  if (st.writeBlocked) return flash(pid, "Arcane progress is unavailable", "#FF5555");
  const at = st.equipped.indexOf(spell.id);
  if (doPick) {
    if ((st.levels[spell.id] || 0) === 0) return flash(pid, "Learn it first (L)", "#FFAA00");
    if (at >= 0) return flash(pid, "Already on the Stick", "#FFAA00");
    const free = st.equipped.indexOf(null);
    if (free < 0) return flash(pid, "Stick is full (max " + MAX_SLOTS + ")", "#FF5555");
    st.equipped[free] = spell.id;
    flash(pid, "Picked " + spell.name + " > slot " + (free + 1), "#55FF55");
  } else {
    if (at < 0) return flash(pid, "Not on the Stick", "#FFAA00");
    st.equipped[at] = null;
    flash(pid, "Unpicked " + spell.name, "#FFAA00");
  }
  savePlayer(pid);
  buildLoadout(sess, pid);
};

const isWand = (item) => !!item && item.name === "Stick" && !!item.attributes && item.attributes.customDisplayName === WAND_NAME;
const wandState = (pid) => wands[pid] || (wands[pid] = { sel: -1, on: false, parts: [], sig: "", textSig: "", textSet: false, lastCast: 0 });
const hudClear = (w) => {
  for (const p of w.parts) delMesh(p.id);
  w.parts = [];
};
const hudAdd = (w, pid, bw, bh, bd, lx, ly, lz, color, emissive) => {
  const diffuse = color.map((v) => Math.round(v * COLOR_SCALE));
  const glow = emissive.map((v, i) => Math.round(Math.max(v, color[i] * 0.45) * COLOR_SCALE));
  const id = api.attemptCreateMeshEntity("Box", { width: bw, height: bh, depth: bd, diffuseColor: diffuse, emissiveColor: glow }, "");
  if (!id) return;
  w.parts.push({ id: id, lx: lx, ly: ly, lz: lz });
  for (const other of api.getPlayerIds()) {
    if (other !== pid) hideFrom(id, other);
  }
};
const hudIcon = (w, pid, spell, cx, cy, dim, glow) => {
  const rows = ICONS[spell.id];
  if (!rows) return;
  const px = HUD.px;
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    let c = 0;
    while (c < row.length) {
      const ch = row[c];
      if (ch === ".") {
        c++;
        continue;
      }
      let e = c;
      while (e < row.length && row[e] === ch) e++;
      const col = PAL[ch] || [1, 1, 1];
      hudAdd(w, pid, (e - c) * px, px, 0.002, cx + ((c + e) / 2 - row.length / 2) * px, cy + (3 - r) * px, 0.006, sc(col, dim), sc(col, glow));
      c = e;
    }
  }
};
const hudBuild = (pid) => {
  const w = wandState(pid);
  hudClear(w);
  const slots = getLoadout(pid);
  for (let i = 0; i < MAX_SLOTS; i++) {
    const sel = i === w.sel;
    const spell = findSpell(slots[i]);
    const S = sel ? HUD.size * 1.12 : HUD.size;
    const lx = (i - 1) * (HUD.size + HUD.gap);
    const ly = sel ? 0.012 : 0;
    const col = spell ? COLORS[spell.el] : [0.2, 0.2, 0.25];
    hudAdd(w, pid, S + 0.012, S + 0.012, 0.002, lx, ly, 0, sel ? [1, 0.85, 0.3] : [0.35, 0.3, 0.12], sel ? [0.6, 0.45, 0.1] : [0, 0, 0]);
    hudAdd(w, pid, S, S, 0.002, lx, ly, 0.002, sc(col, spell ? (sel ? 0.6 : 0.3) : 0.5), sc(col, sel ? 0.4 : 0));
    if (spell) hudIcon(w, pid, spell, lx, ly, sel ? 1.1 : 0.55, sel ? 0.3 : 0);
  }
};
const hudFollow = (pid) => {
  const w = wandState(pid);
  if (!w.parts.length) return;
  let cam = null;
  let dir = null;
  try {
    const f = api.getPlayerFacingInfo(pid);
    cam = f.camPos;
    dir = f.dir;
  } catch (e) {}
  if (!dir) return;
  if (!cam) {
    const p = api.getPosition(pid);
    cam = [p[0], p[1] + 1.62, p[2]];
  }
  const yaw = Math.atan2(dir[0], dir[2]);
  const pitch = Math.asin(-Math.max(-1, Math.min(1, dir[1])));
  const sy = Math.sin(yaw);
  const cy = Math.cos(yaw);
  const sp2 = Math.sin(pitch);
  const cp = Math.cos(pitch);
  const R = [-cy * HUD.mirror, 0, sy * HUD.mirror];
  const U = [sy * sp2, cp, cy * sp2];
  for (const p of w.parts) {
    const a = HUD.x + p.lx;
    const b = HUD.y + p.ly;
    const c = HUD.d - p.lz;
    api.setPosition(p.id, cam[0] + dir[0] * c + R[0] * a + U[0] * b, cam[1] + dir[1] * c + R[1] * a + U[1] * b, cam[2] + dir[2] * c + R[2] * a + U[2] * b);
    api.setEntityRotation(p.id, pitch, yaw, 0);
  }
};
const wandText = (pid, force) => {
  const w = wandState(pid);
  const slots = getLoadout(pid);
  const spell = w.sel >= 0 ? findSpell(slots[w.sel]) : null;
  let sig = "";
  let text = "";
  if (spell) {
    const lv = getState(pid).levels[spell.id] || 1;
    const rem = Math.max(0, ((cooldowns[pid] && cooldowns[pid][spell.id]) || 0) - api.now());
    sig = spell.id + lv + ":" + Math.ceil(rem / 1000);
    text = [
      { str: "[ " + spell.name + " Lv." + lv + " ]", style: { color: HEX[spell.el], fontSize: "20px", fontWeight: "bold" } },
      { str: "\n" + (rem > 0 ? "CD " + Math.ceil(rem / 1000) + "s" : "Ready") + (spell.mana > 0 ? "  |  Mana " + spell.mana : ""), style: { color: rem > 0 ? "#FFAA00" : "#55FF55", fontSize: "14px" } }
    ];
  }
  if (!force && sig === w.textSig) return;
  w.textSig = sig;
  w.textSet = !!spell;
  try { api.setClientOption(pid, "middleTextLower", text); } catch (e) {}
};
const wandRender = (pid, force) => {
  const w = wandState(pid);
  const slots = getLoadout(pid);
  const st = getState(pid);
  if (w.sel < 0 || !slots[w.sel]) w.sel = slots.findIndex(Boolean);
  const sig = slots.join("|") + ":" + w.sel + ":" + slots.map((id) => (id ? st.levels[id] : 0)).join(",");
  if (force || sig !== w.sig || !w.parts.length) {
    w.sig = sig;
    hudBuild(pid);
    hudFollow(pid);
  }
  wandText(pid, force);
};
const wandCycle = (pid) => {
  const w = wandState(pid);
  const slots = getLoadout(pid);
  for (let k = 1; k <= MAX_SLOTS; k++) {
    const i = (w.sel + k + MAX_SLOTS) % MAX_SLOTS;
    if (slots[i]) {
      w.sel = i;
      wandRender(pid, true);
      return;
    }
  }
  flash(pid, "Pick spells at the Arcane Table first", "#FF5555");
};
const wandTick = () => {
  for (const pid of api.getPlayerIds()) {
    const w = wandState(pid);
    const on = !sessions[pid] && isWand(api.getHeldItem(pid));
    if (on) {
      if (!w.on) {
        w.on = true;
        w.sig = "";
        w.textSig = "";
      }
      if (frame % 4 === 0) wandRender(pid, false);
      hudFollow(pid);
    } else if (w.on) {
      w.on = false;
      hudClear(w);
      if (w.textSet) {
        w.textSet = false;
        try { api.setClientOption(pid, "middleTextLower", ""); } catch (e) {}
      }
    }
  }
};

export const arcaneInit = () => {
  try {
    api.createShopItem(SHOP_CAT, "find", { image: "magnifying-glass", customTitle: "Search spell", description: "Type a name, element or keyword then press Search. Empty shows all.", buyButtonText: "Search", userInput: { type: "text", placeholderText: "Fire, ice, storm..." }, sortPriority: 90 });
    api.configureShopCategory(SHOP_CAT, { customTitle: "Search Spells", autoSelectCategory: true });
  } catch (e) {}
  loadTables();
  restorePending();
  for (const id of api.getPlayerIds()) setupPlayer(id);
};

export const arcaneOnPlayerJoin = (pid) => {
  setupPlayer(pid);
  getState(pid);
  for (const k of Object.keys(sessions)) {
    for (const id of sessions[k].meshes.concat(sessions[k].slotMeshes)) hideFrom(id, pid);
  }
  for (const k of Object.keys(wands)) {
    for (const p of wands[k].parts) hideFrom(p.id, pid);
  }
  if (GIVE_WAND_ON_JOIN && !api.getPlayerDbValue(pid, "arcane_wand")) {
    api.giveItem(pid, "Stick", 1, { customDisplayName: WAND_NAME });
    api.setPlayerDbValue(pid, "arcane_wand", 1);
  }
};

export const arcaneOnPlayerLeave = (pid) => {
  closeSpellTable(pid);
  if (wands[pid]) hudClear(wands[pid]);
  delete wands[pid];
  delete cooldowns[pid];
  savePlayer(pid);
  delete players[pid];
};

export const arcaneOnButton = (pid, id) => {
  const sess = sessions[pid];
  if (!sess || id.indexOf("sp_") !== 0) return false;
  if (id === "sp_left") moveSel(sess, pid, -1);
  else if (id === "sp_right") moveSel(sess, pid, 1);
  else if (id === "sp_learn") buySpell(sess, pid, true);
  else if (id === "sp_upgrade") buySpell(sess, pid, false);
  else if (id === "sp_pick") equipSpell(sess, pid, true);
  else if (id === "sp_unpick") equipSpell(sess, pid, false);
  else if (id === "sp_search") api.openShop(pid, false, SHOP_CAT);
  else if (id === "sp_close") closeSpellTable(pid);
  return true;
};

export const arcaneOnShopBought = (pid, categoryKey, itemKey, item, userInput) => {
  if (categoryKey !== SHOP_CAT) return false;
  const sess = sessions[pid];
  if (sess && itemKey === "find") {
    getState(pid).query = String(userInput || "").trim().toLowerCase();
    try { api.openShop(pid, true); } catch (e) {}
    refreshList(sess, pid);
  }
  return true;
};

export const arcaneOnAltAction = (pid) => {
  if (sessions[pid]) return true;
  const held = api.getHeldItem(pid);
  const info = api.getPlayerTargetInfo(pid);
  const hit = info ? tables[keyOf(info.position)] : null;
  if (isWand(held) && !hit) {
    wandCycle(pid);
    return true;
  }
  const holding = !!held && held.name === TOOL;
  if (!info) return holding;
  const now = api.now();
  if (now - (lastAct[pid] || 0) < 250) return holding || !!hit;
  if (hit) {
    lastAct[pid] = now;
    openSpellTable(pid, hit);
    return true;
  }
  if (!holding) return false;
  lastAct[pid] = now;
  if (info.normal[1] !== 1) {
    api.sendMessage(pid, "Place the Arcane Table on top of a block", { color: "#FF5555" });
    return true;
  }
  const cell = [info.position[0], info.position[1] + 1, info.position[2]];
  if (placeTable(cell, facingRot(pid), false)) api.removeItemName(pid, TOOL, 1);
  else api.sendMessage(pid, "Not enough room for an Arcane Table here", { color: "#FF5555" });
  return true;
};

export const arcaneOnClick = (pid, wasAltClick) => {
  if (wasAltClick || sessions[pid]) return;
  const w = wandState(pid);
  if (!w.on || w.sel < 0) return;
  const now = api.now();
  if (now - w.lastCast < 300) return;
  const id = getLoadout(pid)[w.sel];
  if (!id) return;
  w.lastCast = now;
  if (castSpell(pid, id, getState(pid).levels[id] || 1)) wandText(pid, true);
};

export const arcaneOnAttemptChangeBlock = (pid, x, y, z, from, to) => {
  const k = keyOf([x, y, z]);
  if (tables[k]) {
    if (to === "Air") removeTable(k, pid);
    return "preventChange";
  }
};

export const arcaneOnWorldChangeBlock = (x, y, z, from, to) => {
  const k = keyOf([x, y, z]);
  if (tables[k] && to !== SOLID) removeTable(k, null);
};

export const arcaneTick = () => {
  frame++;
  const now = api.now();
  for (const pid of Object.keys(sessions)) {
    const sess = sessions[pid];
    if (sess.fixAt && now >= sess.fixAt) {
      sess.fixAt = 0;
      try { api.setClientOption(pid, "gameCamera", { mode: "fixed", position: sess.cam.position, lookAt: sess.cam.lookAt, fov: sess.cam.fov }); } catch (e) {}
    }
    if (!tables[sess.key]) closeSpellTable(pid);
  }
  wandTick();
  if (pending.length > 0 && frame % 20 === 0) restorePending();
  const a = frame * 0.06;
  for (const k of Object.keys(tables)) {
    const t = tables[k];
    if (frame % 30 === 0 && api.isBlockInLoadedChunk(t.p[0], t.p[1] - 1, t.p[2]) && api.getBlock(t.p[0], t.p[1] - 1, t.p[2]) === "Air") {
      removeTable(k, null);
      continue;
    }
    api.setEntityRotation(t.crystal, 0.6, a, 0.6);
    api.setPosition(t.crystal, t.p[0] + 0.5, t.p[1] + CRYSTAL_Y + Math.sin(a * 1.5) * 0.05, t.p[2] + 0.5);
  }
  if (frame % 200 === 0) {
    for (const pid of Object.keys(players)) {
      if (players[pid].dirty) savePlayer(pid);
    }
  }
};

export const arcaneCommand = (pid, command) => {
  const parts = String(command || "").trim().replace(/^\//, "").split(/\s+/);
  const name = parts[0].toLowerCase();
  if (["arcane", "wand", "spellpoints", "hudpos"].indexOf(name) < 0) return false;
  if (!isDev(pid)) return false;
  const num = (i) => (parts[i] !== undefined && !isNaN(Number(parts[i])) ? Number(parts[i]) : null);
  if (name === "arcane") {
    const amount = Math.max(1, Math.min(999, Math.floor(num(1)) || 1));
    api.giveItem(pid, TOOL, amount);
    api.sendMessage(pid, "Gave " + amount + " " + NAME, { color: "#55FF55" });
  } else if (name === "wand") {
    api.giveItem(pid, "Stick", 1, { customDisplayName: WAND_NAME, customDescription: "Right click to switch spell, left click to cast" });
    api.sendMessage(pid, "Gave a Wand", { color: "#55FF55" });
  } else if (name === "spellpoints") {
    const st = getState(pid);
    if (st.writeBlocked) { warnSave(pid, "Arcane progress is unavailable for this session."); return true; }
    st.points += Math.floor(num(1)) || 10;
    savePlayer(pid);
    api.sendMessage(pid, "You now have " + st.points + " " + CUR, { color: "#55FF55" });
  } else {
    if (parts[1] === "flip") HUD.mirror = -HUD.mirror;
    if (num(1) !== null) HUD.x = num(1);
    if (num(2) !== null) HUD.y = num(2);
    if (num(3) !== null) HUD.d = num(3);
    api.sendMessage(pid, "HUD x=" + HUD.x + " y=" + HUD.y + " d=" + HUD.d + " mirror=" + HUD.mirror, { color: "#9DE0FF" });
  }
  return true;
};
