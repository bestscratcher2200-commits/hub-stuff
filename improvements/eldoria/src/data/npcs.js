/*
 * PNJ du village - données pures (roadmap 8.2, 9.3).
 *
 * Chaque PNJ a une position (relative au centre du village, donc déplaçable avec
 * `BASE`), un rôle et un dialogue. Un rôle est traité par
 * `src/game/npcService.js` ; les dialogues sont de courts textes locaux, sans
 * quête imposée.
 *
 * Positions : le village est un plateau de 52 blocs ; les PNJ forment un arc face
 * au spawn, ce qui laisse le passage libre.
 */

export const NPC_DEFINITIONS = [
  {
    id: "quartermaster",
    name: "Quartermaster Rowan",
    role: "contracts",
    offset: [-7, 0, -9],
    yaw: 180,
    colour: "#f2d27a",
    subtitle: "Contracts and bounty",
    lines: [
      "Something is thinning the herds near the Stone Road.",
      "Take a contract. Coin first, questions never.",
      "Bring the goods back here and I will pay on the spot.",
    ],
  },
  {
    id: "blacksmith",
    name: "Brenna the Smith",
    role: "crafting",
    offset: [0, 0, -12],
    yaw: 180,
    colour: "#ff8866",
    subtitle: "Forge and upgrades",
    lines: [
      "Ore in, steel out. That is the whole trade.",
      "Bring me raw iron and coal if you want something worth swinging.",
      "A blade is only as good as the arm behind it.",
    ],
  },
  {
    id: "merchant",
    name: "Sable the Merchant",
    role: "shop",
    offset: [7, 0, -9],
    yaw: 180,
    colour: "#7fe07f",
    subtitle: "Weapons, armour, supplies",
    lines: [
      "Everything has a price. Some of it is even fair.",
      "Potions save lives. Mine, mostly.",
      "New stock every hour. Old prices, unfortunately.",
    ],
  },
  {
    id: "keeper",
    name: "Keeper Ilse",
    role: "trainer",
    offset: [-13, 0, 4],
    yaw: 90,
    colour: "#9fd8ff",
    subtitle: "Class and skills",
    lines: [
      "Your path is yours to choose, once.",
      "Strength, defence, agility, vitality, precision. Spend well.",
      "Every five levels, a new technique.",
    ],
  },
  {
    id: "farmer",
    name: "Old Marta",
    role: "farm",
    offset: [13, 0, 4],
    yaw: 270,
    colour: "#a8d8a8",
    subtitle: "Fields and harvests",
    lines: [
      "Five beds. Plant, wait, harvest. Simple as bread.",
      "The soil does not care how strong your sword arm is.",
      "Come back when the grain is gold.",
    ],
  },
  {
    id: "chronicler",
    name: "Chronicler Vale",
    role: "lore",
    offset: [0, 0, 12],
    yaw: 0,
    colour: "#c9a227",
    subtitle: "Regions and records",
    lines: [
      "Eldoria was not always this quiet.",
      "The Rift is not a place. It is a wound.",
      "Ask me where to go, and I will tell you where not to.",
    ],
  },
];

export const NPC_BY_ID = Object.fromEntries(NPC_DEFINITIONS.map((npc) => [npc.id, npc]));

/** Rôles traités par le service : tout autre rôle ouvre un simple dialogue. */
export const NPC_ROLES = ["contracts", "crafting", "shop", "trainer", "farm", "lore"];
