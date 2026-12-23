/* Fonctions de formatage et de calcul partagées (pures, testables). */

export function clamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

export function round(value, decimals = 0) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

/** Entier sûr : jamais NaN, jamais négatif par accident, borné. */
export function int(value, fallback = 0, min = 0, max = Number.MAX_SAFE_INTEGER) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

/** 1234567 -> "1,234,567" (séparateur stable, indépendant de la locale). */
export function formatNumber(value) {
  const n = Math.round(Number(value) || 0);
  const sign = n < 0 ? "-" : "";
  const digits = String(Math.abs(n));
  let out = "";
  for (let i = 0; i < digits.length; i += 1) {
    const fromEnd = digits.length - i;
    out += digits[i];
    if (fromEnd > 1 && (fromEnd - 1) % 3 === 0) out += ",";
  }
  return sign + out;
}

/** 1500 -> "1.5k", 2_400_000 -> "2.4M". Utilisé dans les tags et la sidebar. */
export function shortNumber(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs < 1000) return sign + String(Math.round(abs));
  if (abs < 1_000_000) return sign + round(abs / 1000, abs < 10_000 ? 1 : 0) + "k";
  return sign + round(abs / 1_000_000, 1) + "M";
}

/** "02:35" à partir de millisecondes. */
export function formatDuration(ms) {
  const total = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

export function percent(fraction) {
  return Math.round(clamp(fraction, 0, 1) * 100) + "%";
}

export function distance(a, b) {
  if (!a || !b) return Infinity;
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}

export function distance2D(a, b) {
  if (!a || !b) return Infinity;
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[2] - b[2]) ** 2);
}

/** Nom lisible : "the_stone_road" -> "The Stone Road". */
export function titleCase(value) {
  return String(value || "")
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(" ");
}
