/*
 * HUD et sidebar (roadmap 12.1, 12.9).
 *
 * La sidebar est la seule surface d'information permanente : niveau, XP, vie,
 * stamina, région, contrat, argent. Elle passe par `setClientOption` avec un
 * budget borné, et elle est mise à jour à cadence fixe plutôt qu'à chaque coup.
 */

import { ATTRIBUTE_INFO, GAME, PALETTE, TIMING } from "../config.js";
import { progressOf } from "../core/progression.js";
import { healthFraction, staminaFraction } from "../core/health.js";
import { regionAt } from "../data/regions.js";
import { contractProgress } from "../data/quests.js";
import { BUDGET_SIDEBAR, bold, fitTextStyling, icon, progressBar, t } from "../utils/text.js";
import { formatNumber, shortNumber } from "../utils/format.js";
import { hasApi, positionOf, reportError } from "../utils/safe.js";
import { getNow } from "../utils/safe.js";

const SIDEBAR_BAR = { height: "12px", width: "150px" };

/**
 * Buffs actifs, en texte court : `STR 25% 41s`. Les dates de fin viennent de
 * `session.buffs`, remplies par `useConsumable`. Un buff expiré disparaît de
 * lui-même, sans nettoyage.
 */
export function describeBuffs(session, now = getNow()) {
  const buffs = session.buffs || {};
  const out = [];
  const add = (label, bonus, until) => {
    if (!(bonus > 0) || !until || now >= until) return;
    const seconds = Math.max(0, Math.ceil((until - now) / 1000));
    out.push(`${label} ${Math.round(bonus * 100)}% ${seconds}s`);
  };
  add("STR", buffs.attackBonus, buffs.attackUntil);
  add("SPD", buffs.hasteBonus, buffs.hasteUntil);
  add("MINE", buffs.miningBonus, buffs.miningUntil);
  if (buffs.regenUntil && now < buffs.regenUntil && buffs.regenPerSecond > 0) {
    out.push(`REGEN ${Math.round(buffs.regenPerSecond)}/s ${Math.ceil((buffs.regenUntil - now) / 1000)}s`);
  }
  return out;
}

function bar(fraction, colour) {
  const value = progressBar(fraction, colour);
  value.size = SIDEBAR_BAR;
  return value;
}

/** Région courante d'une session, recalculée au besoin. */
export function refreshRegion(session, playerId) {
  const pos = positionOf(playerId);
  if (!pos) return session.region;
  const region = regionAt(pos);
  session.region = region.id;
  if (!session.visitedRegions.has(region.id)) {
    session.visitedRegions.add(region.id);
    session.character.region = region.id;
    session.character.lastSeenRegion = region.id;
    session.dirty = true;
  }
  return region.id;
}

/**
 * Construit les morceaux de la sidebar. Séparé de l'envoi pour être testable :
 * un test peut vérifier qu'aucune couleur ni aucun budget n'est violé.
 */
export function buildSidebar(session) {
  const { character } = session;
  const stats = session.stats;
  const progress = progressOf(character);
  const region = session.lastPosition ? regionAt(session.lastPosition) : null;
  const contract = character.contract;
  const lines = [];

  lines.push(bold(`${GAME.title} `, PALETTE.brandStrong, "20px"), t(`v${GAME.version}`, PALETTE.soft, { fontSize: "12px" }));
  lines.push(t("\n"));

  if (session.profile) {
    const label = session.profile.evolution ? session.profile.evolution.name : session.profile.class.name;
    const colour = session.profile.evolution ? session.profile.evolution.colour : session.profile.class.colour;
    lines.push(bold(label, colour), t(`  Lv ${character.level}`, PALETTE.text));
  } else {
    lines.push(bold("No class", PALETTE.warn), t(`  Lv ${character.level}`, PALETTE.text));
  }
  lines.push(t(progress.capped ? "  (max level)" : "", PALETTE.soft, { fontSize: "11px" }));
  lines.push(t("\n"));

  lines.push(t("XP  ", PALETTE.soft, { fontSize: "11px" }));
  lines.push(bar(progress.fraction, PALETTE.xp));
  lines.push(t(progress.capped ? " MAX" : ` ${shortNumber(character.xp)}/${shortNumber(progress.need)}`, PALETTE.soft, { fontSize: "11px" }));
  lines.push(t("\n"));

  lines.push(t("HP  ", PALETTE.soft, { fontSize: "11px" }));
  lines.push(bar(healthFraction(session.vitals), PALETTE.health));
  lines.push(t(` ${Math.round(session.vitals.health)}/${session.vitals.maxHealth}`, PALETTE.soft, { fontSize: "11px" }));
  lines.push(t("\n"));

  lines.push(t("STA ", PALETTE.soft, { fontSize: "11px" }));
  lines.push(bar(staminaFraction(session.vitals), PALETTE.stamina));
  lines.push(t(` ${Math.round(session.vitals.stamina)}/${session.vitals.maxStamina}`, PALETTE.soft, { fontSize: "11px" }));
  lines.push(t("\n"));

  if (region) {
    lines.push(icon(region.icon, region.colour, "13px"), bold(` ${region.name}`, region.colour));
    lines.push(t(`\nLevels ${region.minLevel}-${region.maxLevel}${region.safe ? " - safe" : ""}\n`, PALETTE.soft, { fontSize: "11px" }));
  }

  const buffLines = describeBuffs(session);
  if (buffLines.length) {
    lines.push(t(`\n${buffLines.join("  ")}`, PALETTE.buff, { fontSize: "11px" }));
  }

  if (contract) {
    const progressInfo = contractProgress(contract, session.contractDone);
    lines.push(t("Contract: ", PALETTE.soft, { fontSize: "11px" }), bold(contract.title, PALETTE.text, "12px"));
    lines.push(t(`\n${Math.min(progressInfo.done, progressInfo.need)}/${progressInfo.need} ${contract.targetLabel || ""}\n`, PALETTE.soft, { fontSize: "11px" }));
  }

  lines.push(icon("Gold Coin", PALETTE.money, "13px"), t(` ${formatNumber(character.money)}`, PALETTE.money));
  lines.push(t(`   Points ${character.points}`, PALETTE.soft, { fontSize: "11px" }));
  if (character.skillPoints > 0) {
    lines.push(t(`\nSkill points: ${character.skillPoints}`, PALETTE.brandStrong, { fontSize: "11px" }));
  }

  const top = Object.entries(session.stats ? session.stats.attributes : character.attributes)
    .map(([key, value]) => `${ATTRIBUTE_INFO[key] ? ATTRIBUTE_INFO[key].label.slice(0, 3) : key} ${value}`)
    .join("  ");
  lines.push(t(`\n${top}\n`, PALETTE.soft, { fontSize: "10px" }));

  return fitTextStyling(lines, BUDGET_SIDEBAR);
}

/** Envoie la sidebar si le joueur la veut et si son heure est venue. */
export function pushSidebar(session, playerId, now = getNow(), { force = false } = {}) {
  if (!session.character.settings.hud) return false;
  if (!force && now - session.lastHudAt < TIMING.sidebarEveryTicks * 50) return false;
  session.lastHudAt = now;
  if (!hasApi("setClientOption")) return false;
  try {
    api.setClientOption(playerId, "RightInfoText", buildSidebar(session));
    return true;
  } catch (error) {
    reportError("sidebar", error);
    return false;
  }
}

/** Bandeau du haut : nom de la région et niveau, façon carte d'identité. */
export function pushHeader(session, playerId) {
  if (!hasApi("setClientOption")) return false;
  const region = session.lastPosition ? regionAt(session.lastPosition) : null;
  try {
    api.setClientOption(playerId, "headerChips", [
      {
        content: [
          icon(region ? region.icon : "Maple Log", PALETTE.brandStrong),
          t(` ${region ? region.name : GAME.title}`, PALETTE.text),
        ],
        showBackground: true,
      },
      {
        content: [t(`Level ${session.character.level}`, PALETTE.brandStrong)],
        showBackground: true,
      },
    ]);
    return true;
  } catch (error) {
    reportError("headerChips", error);
    return false;
  }
}

/** Notification courte, empilée côté session pour ne pas noyer le chat. */
export function notify(session, parts) {
  session.messages.push(parts);
  if (session.messages.length > 6) session.messages.shift();
}

/** Vident les notifications de la session vers le chat du joueur. */
export function flushMessages(session, playerId) {
  if (!session.messages.length) return;
  if (!hasApi("sendMessage")) return;
  for (const parts of session.messages) {
    try {
      api.sendMessage(playerId, fitTextStyling(parts));
    } catch (error) {
      reportError("sendMessage", error);
    }
  }
  session.messages.length = 0;
}
