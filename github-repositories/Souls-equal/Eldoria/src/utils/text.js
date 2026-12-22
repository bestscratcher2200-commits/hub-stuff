/*
 * Construction bornée de `CustomTextStyling` et `NameTagInfo` (API Bloxd).
 *
 * Règles appliquées partout :
 *   - zéro emoji : uniquement des icônes Bloxd natives ou Font Awesome ;
 *   - couleurs CSS simples uniquement (hex, rgb(), noms CSS) ;
 *   - budget de charge utile borné (`fitTextStyling`) : l'erreur QuickJS
 *     `InternalError: Argument too large` n'est pas attrapable et couperait le tick ;
 *   - `nameTagInfo` strict : `content` et `subtitle` ne portent que du `StyledText`,
 *     jamais d'icône.
 */

import { PALETTE } from "../config.js";

export const BUDGET_MESSAGE = 1350;
/*
 * La sidebar est ré-envoyée toutes les secondes : son budget compte. 1350 était
 * déjà saturé par les six blocs fixes (niveau, XP, PV, stamina, région, argent),
 * donc tout ajout (contrat, buffs, points) était silencieusement coupé par
 * `fitTextStyling`. Les valeurs ci-dessous laissent de la marge aux lignes rares.
 */
export const BUDGET_SIDEBAR = 2100;
export const BUDGET_SHOP = 1400;

export function measurePayload(value) {
  if (value === undefined || value === null) return 0;
  try {
    return JSON.stringify(value).length;
  } catch (_) {
    return 0;
  }
}

/** Morceau de texte stylisé (`StyledText`). */
export function t(str, color = PALETTE.text, extra = null) {
  const style = { color };
  if (extra) {
    if (extra.bold) style.fontWeight = "bold";
    if (extra.fontWeight !== undefined) style.fontWeight = extra.fontWeight;
    if (extra.fontSize) style.fontSize = extra.fontSize;
    if (extra.opacity !== undefined) style.opacity = extra.opacity;
  }
  return { str: String(str), style };
}

export function bold(str, color = PALETTE.text, fontSize = null) {
  const style = { color, fontWeight: "bold" };
  if (fontSize) style.fontSize = fontSize;
  return { str: String(str), style };
}

/** Icône native ou Font Awesome, réservée à `CustomTextStyling`. */
export function icon(name, color = null, fontSize = null) {
  const part = { icon: String(name) };
  if (color || fontSize) {
    part.style = {};
    if (color) part.style.color = color;
    if (fontSize) part.style.fontSize = fontSize;
  }
  return part;
}

export function progressBar(fraction, colour, background = PALETTE.barBg) {
  return {
    type: "ProgressBar",
    progress: Math.max(0, Math.min(1, Number(fraction) || 0)),
    colours: [colour || PALETTE.brandStrong],
    backgroundColour: background,
  };
}

/**
 * Tronque une liste de morceaux jusqu'au budget. Renvoie toujours un tableau
 * dont la charge utile sérialisée tient sous `budget` octets.
 */
export function fitTextStyling(parts, budget = BUDGET_MESSAGE) {
  const list = Array.isArray(parts) ? parts.filter(Boolean) : [];
  if (measurePayload(list) <= budget) return list;
  const out = [];
  let used = 2; // les crochets du tableau
  for (const part of list) {
    const size = measurePayload(part) + 1;
    if (used + size > budget) break;
    out.push(part);
    used += size;
  }
  return out;
}

/** `nameTagInfo` n'accepte que du texte : on retire toute icône. */
export function sanitizeNameTag(content, subtitle) {
  const clean = (list) =>
    (Array.isArray(list) ? list : [list])
      .filter((part) => part && typeof part.str === "string")
      .map((part) => ({ str: part.str, style: part.style || { color: PALETTE.text } }));
  return { content: fitTextStyling(clean(content)), subtitle: fitTextStyling(clean(subtitle)) };
}

/** Envoi de chat tolérant : l'API peut manquer dans les tests. */
export function sendChat(send, parts) {
  try {
    send(fitTextStyling(parts, BUDGET_MESSAGE));
    return true;
  } catch (_) {
    return false;
  }
}
