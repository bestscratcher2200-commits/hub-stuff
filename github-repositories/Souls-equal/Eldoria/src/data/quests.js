/*
 * Contrats et quêtes - données pures (roadmap Phase 9).
 *
 * Il n'y a pas d'histoire imposée : un contrat est proposé au joueur, il peut
 * l'accepter, l'abandonner ou le remplacer. Trois familles :
 *   - `hunt`     : tuer N monstres d'une famille dans une région ;
 *   - `gather`   : récolter N ressources ;
 *   - `deliver`  : rapporter des objets à un PNJ.
 *
 * Un contrat est décrit de façon **déterministe** à partir de son index
 * (`contractFor(index)`), pour que la même proposition revienne tant qu'elle n'est
 * pas acceptée ni passée, et pour qu'un test puisse la prédire.
 */

export const CONTRACT_KINDS = ["hunt", "gather", "deliver"];

const HUNT_TARGETS = [
  { id: "bandit", label: "bandits", family: "bandit" },
  { id: "beast", label: "beasts", family: "beast" },
  { id: "undead", label: "undead", family: "undead" },
  { id: "goblin", label: "goblins", family: "goblin" },
  { id: "construct", label: "constructs", family: "construct" },
];

const GATHER_TARGETS = [
  { id: "wood", label: "Maple Logs", item: "Maple Log" },
  { id: "stone", label: "Pebbles", item: "Pebble" },
  { id: "raw_iron", label: "Raw Iron", item: "Raw Iron" },
  { id: "coal", label: "Coal", item: "Coal" },
  { id: "raw_gold", label: "Raw Gold", item: "Raw Gold" },
];

/**
 * Le contrat d'indice `index`. Les niveaux tirent des cibles plus dangereuses.
 * `returns` un objet immuable, jamais `null`.
 */
export function contractFor(index, level = 1) {
  const i = Math.max(0, Math.floor(Number(index) || 0));
  const kind = CONTRACT_KINDS[i % CONTRACT_KINDS.length];
  const lvl = Math.max(1, Math.floor(Number(level) || 1));
  const tier = Math.min(4, Math.floor(lvl / 12));

  if (kind === "hunt") {
    const target = HUNT_TARGETS[(i + tier) % HUNT_TARGETS.length];
    const need = 5 + (i % 4) * 2 + tier * 2;
    return {
      id: `hunt_${target.id}_${i}`,
      kind: "hunt",
      title: `Cull the ${target.label}`,
      target: target.id,
      targetLabel: target.label,
      need,
      rewardMoney: 60 + need * 14 + tier * 45,
      rewardXp: 40 + need * 22 + tier * 60,
      summary: `Defeat ${need} ${target.label}.`,
    };
  }

  if (kind === "gather") {
    const target = GATHER_TARGETS[(i + tier) % GATHER_TARGETS.length];
    const need = 8 + (i % 5) * 3 + tier * 4;
    return {
      id: `gather_${target.id}_${i}`,
      kind: "gather",
      title: `Stock the ${target.label}`,
      target: target.id,
      targetLabel: target.label,
      item: target.item,
      need,
      rewardMoney: 45 + need * 9 + tier * 30,
      rewardXp: 30 + need * 13 + tier * 40,
      summary: `Gather ${need} ${target.label}.`,
    };
  }

  const target = GATHER_TARGETS[(i + tier + 2) % GATHER_TARGETS.length];
  const need = 4 + (i % 3) * 2 + tier * 2;
  return {
    id: `deliver_${target.id}_${i}`,
    kind: "deliver",
    title: `Courier: ${target.label}`,
    target: target.id,
    targetLabel: target.label,
    item: target.item,
    need,
    rewardMoney: 90 + need * 22 + tier * 60,
    rewardXp: 55 + need * 30 + tier * 80,
    summary: `Bring ${need} ${target.label} to the Quartermaster.`,
  };
}

/** Progression d'un contrat à partir du compteur du joueur. */
export function contractProgress(contract, done) {
  if (!contract) return { done: 0, need: 0, fraction: 0, complete: false };
  const need = Math.max(1, Number(contract.need) || 1);
  const value = Math.max(0, Math.min(need, Number(done) || 0));
  return {
    done: value,
    need,
    fraction: value / need,
    complete: value >= need,
  };
}

/** Succès : débloqués une fois, jamais retirés (roadmap 9.8). */
export const ACHIEVEMENTS = [
  { id: "first_blood", name: "First Blood", description: "Defeat your first monster.", money: 40, xp: 30 },
  { id: "hunter_10", name: "Hunter", description: "Defeat 10 monsters.", money: 120, xp: 90 },
  { id: "hunter_100", name: "Veteran", description: "Defeat 100 monsters.", money: 600, xp: 500 },
  { id: "hunter_1000", name: "Slayer", description: "Defeat 1,000 monsters.", money: 4000, xp: 3500 },
  { id: "level_10", name: "Apprentice", description: "Reach level 10.", money: 150, xp: 0 },
  { id: "level_50", name: "Adept", description: "Reach level 50.", money: 900, xp: 0 },
  { id: "level_100", name: "Master", description: "Reach level 100.", money: 3000, xp: 0 },
  { id: "level_500", name: "Legend of Eldoria", description: "Reach level 500.", money: 50000, xp: 0 },
  { id: "evolved", name: "Chosen Path", description: "Unlock an evolution.", money: 400, xp: 300 },
  { id: "boss_1", name: "Giant Slayer", description: "Defeat a world boss.", money: 1200, xp: 900 },
  { id: "first_contract", name: "Reliable", description: "Complete your first contract.", money: 80, xp: 40 },
  { id: "contracts_25", name: "Contractor", description: "Complete 25 contracts.", money: 1500, xp: 900 },
  { id: "artisan", name: "Artisan", description: "Craft your first item.", money: 200, xp: 120 },
  { id: "farmer", name: "Green Thumb", description: "Harvest your first crop.", money: 60, xp: 40 },
  { id: "explorer", name: "Wayfarer", description: "Set foot in every region.", money: 1000, xp: 700 },
];

export const ACHIEVEMENT_BY_ID = Object.fromEntries(ACHIEVEMENTS.map((entry) => [entry.id, entry]));
