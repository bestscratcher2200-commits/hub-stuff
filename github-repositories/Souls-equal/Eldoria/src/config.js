/*
 * Eldoria - configuration centrale.
 *
 * Tout ce qu'un réglage de gameplay a besoin de connaître vit ici : identité du
 * monde, base posée par le propriétaire, clés de sauvegarde, échelle de niveaux,
 * temporisation et palette. Les modules de `src/core/` sont purs : ils reçoivent
 * ces valeurs en argument, ce qui les rend testables hors du jeu.
 */

export const GAME = {
  title: "Eldoria",
  version: "0.1.0",
  /** Ticks Bloxd par seconde. Toutes les temporisations du code sont en ticks. */
  ticksPerSecond: 20,
  /** Nom du propriétaire : accès aux commandes `/eld`. */
  ownerName: "K4miNoK4mi",
  /** Comptes admins en plus du propriétaire. */
  admins: ["1tsReallyChewiez", "K4miNoK4mi"],
  /** Limite du World Code côté Bloxd : le build échoue au-delà. */
  maxWorldCodeChars: 512_000,
};

/*
 * Clés de persistance. Elles ne changent jamais sans migration explicite :
 * une clé renommée est une sauvegarde perdue.
 */
export const DB_KEYS = {
  player: "EldoriaData",
  playerVersion: 1,
};

/*
 * La base du monde. Le village central est **construit par le code** (`src/world/`
 * le pose bloc par bloc au démarrage), donc tout est relatif à cette origine :
 * déplacer le village revient à changer un seul nombre.
 */
export const BASE = {
  x: 0,
  y: 80,
  z: 0,
  /** Rayon du plateau en blocs, autour de l'origine. */
  plateauRadius: 26,
  /** Hauteur maximale d'un monument posé par le code. */
  maxBuildHeight: 30,
};

/*
 * Échelle de progression. Le niveau 500 est le plafond de la roadmap ; l'XP
 * requise suit une courbe en puissance douce pour que chaque palier reste
 * atteignable en une session de jeu honorable (voir `src/core/leveling.js`).
 */
export const LEVELING = {
  maxLevel: 500,
  baseXp: 60,
  exponent: 1.45,
  /** Points de statistique gagnés par niveau. */
  pointsPerLevel: 3,
  /** Niveaux « jalon » qui débloquent un point de compétence. */
  skillPointEvery: 5,
};

/** Statistiques du personnage (roadmap 3.4). */
export const ATTRIBUTES = ["strength", "defense", "agility", "vitality", "precision"];

export const ATTRIBUTE_INFO = {
  strength: { label: "Strength", colour: "#ff8866", blurb: "Damage per hit" },
  defense: { label: "Defense", colour: "#88bbff", blurb: "Damage reduction" },
  agility: { label: "Agility", colour: "#99ff99", blurb: "Speed and dodge" },
  vitality: { label: "Vitality", colour: "#ffcc66", blurb: "Max health" },
  precision: { label: "Precision", colour: "#dd99ff", blurb: "Critical chance" },
};

/** Palette unique : aucune couleur hors de cette liste n'est écrite dans l'UI. */
export const PALETTE = {
  text: "#e8eef7",
  soft: "#b6c2d2",
  brand: "#c9a227",
  brandStrong: "#f2d27a",
  divider: "#5a6474",
  gold: "#f2c14e",
  xp: "#7ad0ff",
  health: "#ff5f5f",
  stamina: "#7fe07f",
  money: "#f2c14e",
  success: "#7fe07f",
  warn: "#ffb347",
  error: "#ff6b6b",
  barBg: "#1c2230",
  panel: "#101620",
  buff: "#c9b6ff",
};

export const TIMING = {
  /** Sauvegarde périodique des sessions (ticks). */
  saveEveryTicks: 20 * 15,
  /** Intervalle du second souffle des messages (action bar). */
  hudEveryTicks: 10,
  /** Fréquence de mise à jour de la sidebar (ticks). */
  sidebarEveryTicks: 20,
  /** Fréquence de la régénération de vie / stamina (ticks). */
  regenEveryTicks: 20,
  /** Durée minimale entre deux interactions avec le même PNJ (ms). */
  npcCooldownMs: 350,
};
