/*
 * Service de progression (roadmap Phase 3 et 4).
 *
 * Orchestre `src/core/progression.js` : XP et niveaux, choix de classe,
 * évolution, attribution de points, montée de niveau et annonce.
 */

import { ATTRIBUTES, ATTRIBUTE_INFO, LEVELING, PALETTE } from "../config.js";
import {
  canEvolve,
  chooseClass,
  evolve,
  grantXp,
  progressOf,
  skillLevel,
  spendAttributePoint,
  upgradeSkill,
} from "../core/progression.js";
import { CLASSES, CLASS_BY_ID, findEvolution } from "../data/classes.js";
import { PASSIVES } from "../data/passives.js";
import { bold, icon, t } from "../utils/text.js";
import { hasApi, reportError } from "../utils/safe.js";
import { markDirty, recomputeStats } from "./session.js";
import { notify } from "./hud.js";
import { checkAchievements } from "./achievements.js";

/** Annonce une montée de niveau : chat, son, effet visuel. */
function announceLevelUp(playerId, session, level) {
  if (hasApi("sendMessage")) {
    try {
      api.sendMessage(playerId, [
        icon("Gold Crop", PALETTE.brandStrong),
        bold(` Level ${level}`, PALETTE.brandStrong),
        t(`  +${LEVELING.pointsPerLevel} points`, PALETTE.text),
      ]);
    } catch (error) {
      reportError("levelUp:message", error);
    }
  }
  if (hasApi("playSound")) {
    try {
      api.playSound(playerId, "levelup", 1, 1);
    } catch (_) {}
  }
  if (hasApi("playParticleEffect")) {
    try {
      const pos = hasApi("getPosition") ? api.getPosition(playerId) : null;
      const point = Array.isArray(pos) ? pos : pos ? [pos.x, pos.y, pos.z] : null;
      if (point) {
        api.playParticleEffect({
          pos1: point,
          pos2: [point[0], point[1] + 2, point[2]],
          dir1: [-1, -1, -1],
          dir2: [1, 1, 1],
          texture: "glint",
          minLifeTime: 0.5,
          maxLifeTime: 1.2,
          manualEmitCount: 40,
          gravity: [0, -2, 0],
          blendMode: 1,
          colorGradients: [{ timeFraction: 0, minColor: [242, 210, 122, 1], maxColor: [242, 210, 122, 1] }],
        });
      }
    } catch (_) {}
  }
}

/**
 * Ajoute de l'XP à un joueur. `returns` le détail pour l'appelant (messages de
 * butin, contrats, succès).
 */
export function addXp(playerId, session, amount, { reason = "" } = {}) {
  const before = session.character.level;
  const result = grantXp(session.character, amount);
  markDirty(session);
  if (result.levelsGained > 0) {
    recomputeStats(session);
    announceLevelUp(playerId, session, session.character.level);
    notify(session, [
      t("Level ", PALETTE.soft),
      bold(String(session.character.level), PALETTE.brandStrong),
      reason ? t(` (${reason})`, PALETTE.soft) : t(""),
    ]);
    checkAchievements(playerId, session);
  }
  return { ...result, previousLevel: before };
}

export function addMoney(session, amount) {
  const value = Math.max(0, Math.floor(Number(amount) || 0));
  session.character.money += value;
  markDirty(session);
  return session.character.money;
}

export function spendMoney(session, amount) {
  const value = Math.max(0, Math.floor(Number(amount) || 0));
  if (session.character.money < value) return false;
  session.character.money -= value;
  markDirty(session);
  return true;
}

/** Attribution d'un point de statistique : `/eld points strength 3`. */
export function assignAttribute(playerId, session, attribute, amount = 1) {
  const result = spendAttributePoint(session.character, attribute, amount);
  if (!result) {
    return { ok: false, message: "No points for that, or not enough points." };
  }
  recomputeStats(session);
  markDirty(session);
  notify(session, [
    t("+", PALETTE.soft),
    bold(`${result.amount} ${ATTRIBUTE_INFO[result.attribute].label}`, ATTRIBUTE_INFO[result.attribute].colour),
    t(` (now ${result.total}, ${result.spent} points)`, PALETTE.soft),
  ]);
  return { ok: true, ...result };
}

/** Choix définitif de classe. */
export function selectClass(playerId, session, classId) {
  const key = String(classId || "").toLowerCase();
  const entry = CLASS_BY_ID[key];
  if (!entry) return { ok: false, message: `Unknown class. Choose: ${CLASSES.map((c) => c.id).join(", ")}.` };
  if (session.character.class) {
    return { ok: false, message: "Your class is already chosen. It cannot be changed." };
  }
  chooseClass(session.character, key);
  session.character.equipment.weapon = null;
  recomputeStats(session);
  markDirty(session);
  notify(session, [icon(entry.icon, entry.colour), bold(` ${entry.name}`, entry.colour), t(" chosen. ", PALETTE.text), t(entry.blurb, PALETTE.soft)]);
  checkAchievements(playerId, session);
  return { ok: true, class: entry };
}

export function selectEvolution(playerId, session, evolutionId) {
  const found = findEvolution(String(evolutionId || "").toLowerCase());
  if (!found) return { ok: false, message: "Unknown evolution." };
  const requirement = 30;
  const check = canEvolve(session.character, found.evolution.id, found.class.id, requirement);
  if (!check.ok) {
    if (check.reason === "level") return { ok: false, message: `Requires level ${requirement}.` };
    if (check.reason === "class") return { ok: false, message: `Only a ${found.class.name} can take that path.` };
    if (check.reason === "already") return { ok: false, message: "Already on that path." };
    return { ok: false, message: "Choose a class first." };
  }
  evolve(session.character, found.evolution.id);
  recomputeStats(session, { keepFraction: true });
  markDirty(session);
  notify(session, [icon("Knight Heart", found.evolution.colour), bold(` ${found.evolution.name}`, found.evolution.colour), t(" unlocked.", PALETTE.text)]);
  checkAchievements(playerId, session);
  return { ok: true, evolution: found.evolution };
}

export function upgradeSkillFor(playerId, session, skillId) {
  const result = upgradeSkill(session.character, skillId);
  if (!result.ok) {
    if (result.reason === "max") return { ok: false, message: "That skill is already at maximum." };
    if (result.reason === "points") return { ok: false, message: "No skill point available." };
    return { ok: false, message: "Unknown skill." };
  }
  markDirty(session);
  notify(session, [bold(`${skillId}`, PALETTE.brandStrong), t(` -> level ${result.level}`, PALETTE.text)]);
  return { ok: true, level: result.level };
}

/** Résumé de progression pour les commandes. */
export function progressSummary(session) {
  const progress = progressOf(session.character);
  const profile = session.profile;
  const passive = profile ? PASSIVES[profile.passiveId] : null;
  const skills = Object.entries(session.character.skills || {}).map(([id, level]) => `${id}: ${level}`);
  return {
    progress,
    className: profile ? profile.class.name : "None",
    evolutionName: profile && profile.evolution ? profile.evolution.name : null,
    passive: passive ? passive.name : null,
    skills,
    attributes: ATTRIBUTES.map((key) => `${ATTRIBUTE_INFO[key].label}: ${session.character.attributes[key]}`),
    skillLevel: skillLevel,
  };
}

/** Formate la liste des évolutions accessibles (menu du Keeper). */
export function evolutionList(character) {
  if (!character.class) return [];
  const entry = CLASS_BY_ID[character.class];
  if (!entry) return [];
  return entry.evolutions.map((evolution) => ({
    id: evolution.id,
    name: evolution.name,
    blurb: evolution.blurb,
    unlocked: character.level >= 30,
    active: character.evolution === evolution.id,
  }));
}
