/*
 * Le village d'Eldoria - construit par le code (roadmap 2.1, 2.3, 2.8).
 *
 * Le propriétaire peut poser l'essentiel à la main ; ce module garantit qu'il y a
 * **toujours** un sol, un spawn et une place de marché, même dans un monde vide.
 * Il est idempotent : la première colonne lue sert de test, et une colonne déjà
 * construite n'est pas reconstruite.
 *
 * Coût : `plateauRadius` = 26 blocs, soit environ 2 700 `setBlock` étalés sur
 * plusieurs ticks (`blocksPerTick`), jamais dans le tick d'un joueur qui arrive :
 * le sol est posé depuis le premier `tick` du monde, avant toute connexion.
 *
 * Le module n'écrit **jamais** par-dessus un bloc non-air : une construction du
 * propriétaire sur l'emplacement du village est respectée.
 */

import { BASE } from "../config.js";
import { BLOCKS } from "../data/blocks.js";
import { NPC_DEFINITIONS } from "../data/npcs.js";
import { hasApi, reportError } from "../utils/safe.js";
import { regionAt } from "../data/regions.js";

const BLOCKS_PER_TICK = 220;

export const VILLAGE = {
  /** Sol du plateau. */
  ground: BLOCKS.grass,
  /** Sol du chemin central. */
  path: BLOCKS.dirtPath,
  /** Blocs de fondation sous le plateau. */
  foundation: BLOCKS.stone,
  /** Nombre de couches de fondation sous le sol. */
  foundationDepth: 3,
  /** Le village n'est posé que si la colonne du centre est vide. */
  probeOffsets: [
    [0, 0],
    [6, 6],
    [-6, -6],
  ],
};

/**
 * Construit la liste des blocs du village **sans toucher à l'API** : c'est une
 * fonction pure, ce qui permet de tester la forme du village (rayon, chemin,
 * trous par rapport aux PNJ) sans serveur.
 */
export function planVillage(base = BASE) {
  const blocks = [];
  const radius = base.plateauRadius;
  const centreX = base.x;
  const centreZ = base.z;
  const top = base.y;

  for (let dx = -radius; dx <= radius; dx += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      if (dx * dx + dz * dz > radius * radius) continue;
      const x = centreX + dx;
      const z = centreZ + dz;
      const onPath = Math.abs(dx) <= 5 || Math.abs(dz) <= 5;
      const surface = onPath ? VILLAGE.path : VILLAGE.ground;
      blocks.push({ x, y: top, z, block: surface });
      for (let depth = 1; depth <= VILLAGE.foundationDepth; depth += 1) {
        blocks.push({ x, y: top - depth, z, block: VILLAGE.foundation });
      }
    }
  }

  // La place des PNJ : une dalle de pierre sous chacun, pour qu'il ne flotte pas.
  for (const npc of NPC_DEFINITIONS) {
    const x = centreX + npc.offset[0];
    const z = centreZ + npc.offset[2];
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        blocks.push({ x: x + dx, y: top, z: z + dz, block: BLOCKS.cobblestone });
      }
    }
  }

  // Un muret bas sur le pourtour : il retient un joueur qui tombe du plateau.
  // Il laisse une brèche de 8 blocs à l'est et à l'ouest, les deux sorties.
  for (let angle = 0; angle < 360; angle += 5) {
    const rad = (angle * Math.PI) / 180;
    const eastWest = Math.abs(Math.cos(rad)) > 0.93;
    if (eastWest) continue;
    const x = Math.round(centreX + Math.cos(rad) * (radius - 2));
    const z = Math.round(centreZ + Math.sin(rad) * (radius - 2));
    for (let height = 1; height <= 2; height += 1) {
      blocks.push({ x, y: top + height, z, block: height === 1 ? BLOCKS.stone : BLOCKS.stoneBricks });
    }
  }

  // Déduplication : deux boucles peuvent viser la même case (dalle + chemin).
  const seen = new Map();
  for (const block of blocks) seen.set(`${block.x}|${block.y}|${block.z}`, block);
  return [...seen.values()];
}

let plan = null;
let cursor = 0;
let done = false;
let placed = 0;

/**
 * Construit le village au fil des ticks. `returns` `{ done, placed, total }`.
 * Un appel répété ne relit jamais une colonne : le plan est mémorisé.
 */
export function tickVillage() {
  if (done) return { done: true, placed, total: plan ? plan.length : 0 };
  if (!hasApi("setBlock") || !hasApi("getBlock")) {
    done = true;
    return { done: true, placed, total: 0 };
  }
  if (!plan) {
    if (!needsBuilding()) {
      done = true;
      return { done: true, placed: 0, total: 0, skipped: true };
    }
    plan = planVillage(BASE);
  }
  const end = Math.min(plan.length, cursor + BLOCKS_PER_TICK);
  for (; cursor < end; cursor += 1) {
    const block = plan[cursor];
    try {
      const current = api.getBlock(block.x, block.y, block.z);
      // Un bloc existant n'est jamais écrasé : une construction du propriétaire
      // sur l'emplacement du village est respectée.
      if (current !== null && current !== undefined && current !== BLOCKS.air && current !== block.block) continue;
      api.setBlock(block.x, block.y, block.z, block.block);
      placed += 1;
    } catch (error) {
      reportError("village:setBlock", error);
    }
  }
  if (cursor >= plan.length) {
    done = true;
    try {
      if (hasApi("log")) api.log(`[Eldoria] village built: ${placed} blocks`);
    } catch (_) {}
  }
  return { done, placed, total: plan.length };
}

/** Le village est-il déjà construit ? Trois sondes suffisent. */
function needsBuilding() {
  let air = 0;
  let checked = 0;
  for (const [dx, dz] of VILLAGE.probeOffsets) {
    try {
      const block = api.getBlock(BASE.x + dx, BASE.y, BASE.z + dz);
      checked += 1;
      if (block === BLOCKS.air || block === null || block === undefined) air += 1;
    } catch (_) {}
  }
  // Un seul bloc solide suffit à considérer le village comme posé.
  return checked === 0 || air === checked;
}

/** Réinitialise l'état de construction (commandes admin, tests). */
export function resetVillageBuild() {
  plan = null;
  cursor = 0;
  done = false;
  placed = 0;
}

export function villageStatus() {
  return { done, placed, total: plan ? plan.length : 0 };
}

/** Le village est-il une zone sûre ? (une seule source de vérité : `regions.js`) */
export function villageIsSafe(pos) {
  return regionAt(pos).safe;
}
