/* Real SFA roster (see SFB_ROSTER note below). */
/* Brainrot roster — REAL Snipe For Animals animals (index.wiki in-game data,
 * verified 2026-12-22): 144 zone species (8 x 18 zones, index order) + 12
 * Subzero + 19 Mystery + 6 Scaled. Rows: [id, name, mob, variation, tint,
 * scale]. Mob types/variations are Bloxd-verified (MOB_SETTINGS variations
 * list) — closest silhouette per animal; tint is the overlay colour, scale
 * the lifeform scale multiplier. Incomes derive from the zone stage cash
 * (slot-1 base, planner-exact) x slot multipliers [1,1.5,2.5,4,6,10,15,25];
 * Mystery = 5x slot-8 (wiki-confirmed per zone). */
const SFB_ROSTER = {
  farm: [["chick","Chick","Slime",null,"#FFD34D",0.5],["bunny","Bunny","Pig",null,"#F5F5F5",0.55],["pig","Pig","Pig",null,"#F2A7BB",1],["sheep","Sheep","Sheep",null,null,1],["horse","Horse","Horse",null,null,1],["cow","Cow","Cow",null,null,1],["scarecrow","Scarecrow","Skeleton",null,"#D9A441",1],["bull","Bull","Cow",null,"#8B5A2B",1.15]],
  forest: [["mushroom_man","Mushroom Man","Slime",null,"#E74C3C",0.9],["fox","Fox","Wolf","brown","#E67E22",0.8],["owl","Owl","Crone",null,"#8D6E63",0.9],["deer","Deer","Deer",null,null,1],["boar","Boar","Pig",null,"#6E4B3A",1.1],["bear","Bear","Bear",null,null,1.1],["moose","Moose","Stag",null,"#7A5C3D",1.15],["forest_stag","Forest Stag","Gold Watermelon Stag",null,null,1.2]],
  savanna: [["meerkat","Meerkat","Wolf",null,"#C9A86A",0.5],["zebra","Zebra","Horse",null,"#E8E8E8",1],["hyena","Hyena","Wolf","grey","#9B8B7A",0.9],["rhino","Rhino","Cave Golem",null,"#8E8E93",1.2],["rhino_guard","Rhino Guard","Iron Guardian",null,null,1.1],["giraffe","Giraffe","Stag",null,"#E9C46A",1.25],["lion","Lion","Wildcat","tabby","#E0A458",1.1],["elephant","Elephant","Cave Golem",null,"#9AA5B1",1.35]],
  jungle: [["monkey","Monkey","Gorilla",null,"#8D6E63",0.8],["sloth","Sloth","Slime",null,"#7A9B5A",0.9],["tapir","Tapir","Pig",null,"#5D4A42",1.05],["tiki_man","Tiki Man","Tiki Terror",null,null,1.1],["jaguar","Jaguar","Wildcat","leopard","#D9A441",1.05],["gorilla","Gorilla","Gorilla",null,"#4A4A4A",1.15],["peacock_emperor","Peacock Emperor","Lil Knight",null,"#4FA8D8",1.1],["feathered_serpent","Feathered Serpent","Stalker",null,"#2ECC71",1.1]],
  desert: [["fennec","Fennec","Desert Fennec",null,null,0.7],["vulture","Vulture","Stalker",null,"#3B3327",1],["mummy","Mummy","Mummy",null,null,1.05],["cobra","Cobra","Stalker",null,"#C9A227",0.9],["mummy_croc","Mummy Croc","Zombie",null,"#7A9B5A",1.15],["sandworm","Sandworm","Cave Golem",null,"#D9B380",1.3],["scorpion_king","Scorpion King","Scorpion",null,"#E0A458",1.25],["anubis","Anubis","Draugr Knight",null,"#2B2B2B",1.15]],
  snow: [["walrus","Walrus","Bear",null,"#C9B8A3",0.9],["snowman","Snowman","Frost Golem",null,"#FFFFFF",1],["polar_bear","Polar Bear","Bear",null,"#F2F2F2",1.15],["mammoth","Mammoth","Frost Golem",null,"#B8A99A",1.3],["sabertooth","Sabertooth","Wolf","white","#E8E8E8",1.05],["wendigo","Wendigo","Frost Wraith",null,null,1.15],["glacier_bear","Glacier Bear","Bear",null,"#BFEFFF",1.25],["yeti","Yeti","Frost Golem",null,"#E8F4FF",1.35]],
  swamp: [["troll","Troll","Cave Golem",null,"#6B8E5A",1.15],["anaconda","Anaconda","Stalker",null,"#3E7C4F",1.1],["crocodile","Crocodile","Zombie",null,"#5A6E46",1.2],["plague_doctor","Plague Doctor","Crone",null,"#2B2B2B",1.05],["witch","Witch","Draugr Knight",null,"#6C3483",1.05],["swamp_thing","Swamp Thing","Draugr Reaver",null,"#4A6741",1.2],["basilisk","Basilisk","Stalker",null,"#27AE60",1.1],["bone_centipede","Bone Centipede","Scorpion",null,"#E8E0C8",1.2]],
  ocean: [["dolphin","Dolphin","Wolf",null,"#7FB3D5",0.9],["orca","Orca","Wildcat","black","#2C3E50",1.15],["whale","Whale","Cave Golem",null,"#5D8AA8",1.5],["coral_whale","Coral Whale","Cave Golem",null,"#F1948A",1.45],["sea_serpent","Sea Serpent","Stalker",null,"#2E86AB",1.2],["star_jelly","Star Jelly","Slime",null,"#F5B7D4",1.1],["ghost_pirate","Ghost Pirate","Draugr Zombie",null,"#BFEFFF",1.05],["world_serpent","World Serpent","Draugr Warper",null,"#1F618D",1.3]],
  deepsea: [["pufferfish","Pufferfish","Slime",null,"#F9E79F",0.8],["anglerfish","Anglerfish","Stalker",null,"#2C3E50",1.05],["shark","Shark","Wolf","grey","#85929E",1.2],["narwhal","Narwhal","Stag",null,"#AED6F1",1.1],["sea_king","Sea King","Draugr Knight",null,"#2E6B8A",1.2],["void_angler","Void Angler","Frost Wraith",null,"#5D3A8E",1.15],["kraken","Kraken","Cave Golem",null,"#8E44AD",1.4],["leviathan","Leviathan","Draugr Reaver",null,"#1A5276",1.45]],
  dino: [["raptor","Raptor","Wolf",null,"#A0402A",0.9],["triceratops","Triceratops","Cave Golem",null,"#935116",1.35],["stegosaurus","Stegosaurus","Cave Golem",null,"#7D6608",1.3],["stego_fortress","Stego Fortress","Iron Guardian",null,"#616A6B",1.2],["bone_chief","Bone Chief","Skeleton",null,"#EDEDED",1.15],["pterodactyl","Pterodactyl","Stalker",null,"#A569BD",1.05],["t_rex","T-Rex","Draugr Reaver",null,"#7B241C",1.45],["brachiosaurus","Brachiosaurus","Frost Golem",null,"#935116",1.6]],
  circus: [["jack_in_the_box","Jack-in-the-Box","Slime",null,"#F39C12",0.9],["circus_seal","Circus Seal","Wildcat",null,"#EAECEE",0.95],["boxer_kangaroo","Boxer Kangaroo","Zombie",null,"#D5A679",1.05],["jester_monkey","Jester Monkey","Gorilla",null,"#8E44AD",1.05],["strongman_gorilla","Strongman Gorilla","Gorilla",null,"#2E4053",1.3],["clown_lion","Clown Lion","Wildcat","tabby","#E74C3C",1.15],["puppet_master","Puppet Master","Tiki Terror",null,"#7D3C98",1.15],["balloon_hydra","Balloon Hydra","Stalker",null,"#F1948A",1.25]],
  spooky: [["skeleton_horse","Skeleton Horse","Horse",null,"#E8E8E8",1.1],["werewolf","Werewolf","Wolf","grey","#2C3E50",1.15],["skeleton_king","Skeleton King","Draugr Knight",null,"#EDEDED",1.25],["headless_horseman","Headless Horseman","Horse",null,"#1A1A1A",1.2],["spider_queen","Spider Queen","Scorpion",null,"#6C3483",1.35],["bone_dragon","Bone Dragon","Draugr Reaver",null,"#E8E8E8",1.4],["vampire","Vampire","Stalker",null,"#7B241C",1.1],["nightmare","Nightmare","Horse",null,"#1A1A2E",1.25]],
  volcano: [["lava_bull","Lava Bull","Cow",null,"#E67E22",1.15],["volcano_turtle","Volcano Turtle","Magma Golem",null,null,1.1],["lava_titan","Lava Titan","Vulcanite",null,null,1.4],["fire_demon","Fire Demon","Lord Vulcan",null,null,1.2],["demon_bull","Demon Bull","Cow",null,"#922B21",1.2],["hellhound","Hellhound","Wolf",null,"#E74C3C",1.15],["magma_dragon","Magma Dragon","Draugr Reaver",null,"#D35400",1.45],["demon_king","Demon King","Furnace Knight",null,null,1.3]],
  sakura: [["mountain_ram","Mountain Ram","Sheep",null,"#BDC3C7",1.1],["paper_tiger","Paper Tiger","Wildcat",null,"#FDFEFE",1.05],["samurai","Samurai","Lil Knight",null,"#C0392B",1.1],["lucky_cat","Lucky Cat","Wildcat",null,"#F9E79F",0.7],["hoard_dragon","Hoard Dragon","Draugr Warper",null,"#B7950B",1.3],["kirin","Kirin","Deer",null,"#F9E79F",1.15],["kitsune","Kitsune","Wolf",null,"#F39C12",1.05],["cloud_dragon","Cloud Dragon","Spirit Golem",null,"#FFFFFF",1.4]],
  robotcity: [["drill_mole","Drill Mole","Cave Golem","iron","#616A6B",1.05],["ufo_cow","UFO Cow","Cow","cream","#AEB6BF",1.05],["saw_mantis","Saw Mantis","Stalker",null,"#7FB3D5",1.1],["rocket_rhino","Rocket Rhino","Iron Guardian",null,"#808B96",1.25],["mecha_gorilla","Mecha Gorilla","Gorilla",null,"#616A6B",1.25],["mecha_rex","Mecha Rex","Draugr Reaver",null,"#808B96",1.45],["clockwork_owl","Clockwork Owl","Lil Knight",null,"#B7950B",1.05],["laser_shark","Laser Shark","Wolf",null,"#E74C3C",1.2]],
  kingdom: [["war_boar","War Boar","Pig",null,"#4D5656",1.2],["fenrir","Fenrir","Wolf",null,"#5D6D7E",1.5],["unicorn","Unicorn","Deer",null,"#FFFFFF",1.15],["wyvern","Wyvern","Stalker",null,"#7D6608",1.2],["dragon","Dragon","Draugr Reaver",null,"#B03A2E",1.45],["chick_emperor","Chick Emperor","Slime",null,"#F1C40F",1.1],["dragon_knight","Dragon Knight","Furnace Knight",null,"#2E4053",1.25],["shadow_dragon","Shadow Dragon","Draugr Reaver",null,"#1B1B2F",1.5]],
  myth: [["centaur","Centaur","Horse",null,"#935116",1.25],["griffin","Griffin","Wildcat",null,"#D5D8DC",1.25],["minotaur","Minotaur","Cow",null,"#4D2C0A",1.3],["cerberus","Cerberus","Wolf",null,"#1A1A1A",1.35],["hydra","Hydra","Stalker",null,"#1E8449",1.35],["pegasus","Pegasus","Horse",null,"#FFFFFF",1.2],["three_headed_dragon","Three-Headed Dragon","Draugr Reaver",null,"#922B21",1.5],["thunder_dragon","Thunder Dragon","Spirit Golem",null,"#F4D03F",1.5]],
  alien: [["float_beast","Float Beast","Slime",null,"#A569BD",1.1],["alien_hound","Alien Hound","Wolf","spectral","#8E44AD",1.15],["hammer_raptor","Hammer Raptor","Stalker",null,"#616A6B",1.2],["six_arm_ape","Six-Arm Ape","Gorilla",null,"#512E5F",1.3],["nebula_ray","Nebula Ray","Slime",null,"#7D3C98",1.3],["acid_rex","Acid Rex","Draugr Reaver",null,"#229954",1.45],["plasma_dragon","Plasma Dragon","Draugr Reaver",null,"#884EA0",1.5],["antenna_elk","Antenna Elk","Gold Watermelon Stag",null,"#A569BD",1.35]],
};

// Mystery animals: [zone, id, name, mob, odds] — odds guide-exact; base
// income = 5x the zone's slot-8 base. Completing all 18: Mystic Trail +20%.
// Mystery animals: [zone, id, name, mob, variation, tint, scale, odds,
// incomeOverride?] — names/odds/incomes wiki-exact (5x slot-8, Subzero x2).
const SFB_MYSTERY = [
  ["farm","zombie_cow","Zombie Cow","Zombie",null,"#5A6E46",1.1,33],
  ["forest","wizard_owl","Wizard Owl","Crone",null,"#6C3483",1.05,40],
  ["savanna","ostrich","Ostrich","Stag",null,"#E8E8E8",1.1,43],
  ["jungle","flytrap","Flytrap","Slime",null,"#E74C3C",1.0,50],
  ["desert","genie","Genie","Spirit Golem",null,"#4FA8D8",1.15,60],
  ["snow","viking","Viking","Draugr Knight",null,"#7FB3D5",1.15,67],
  ["swamp","frog_prince","Frog Prince","Slime",null,"#58D68D",0.9,80],
  ["ocean","mermaid","Mermaid","Draugr Zombie",null,"#F1948A",1.05,93],
  ["deepsea","diver_squid","Diver Squid","Stalker",null,"#F39C12",1.1,107],
  ["dino","fossil_rex","Fossil Rex","Draugr Reaver",null,"#EAEDED",1.5,123],
  ["circus","cannon_elephant","Cannon Elephant","Cave Golem",null,"#BDC3C7",1.5,143],
  ["spooky","reaper","Reaper","Frost Wraith","accursed","#1A1A1A",1.25,167],
  ["volcano","phoenix","Phoenix","Stalker","crimson","#F39C12",1.25,190],
  ["sakura","oni","Oni","Cave Golem",null,"#C0392B",1.3,220],
  ["robotcity","hologram_dragon","Hologram Dragon","Draugr Warper",null,"#85C1E9",1.4,253],
  ["kingdom","gargoyle","Gargoyle","Cave Golem","corrupted","#4D4D4D",1.35,293],
  ["myth","six_wing_angel","Six-Wing Angel","Spirit Golem",null,"#FFFFFF",1.4,333],
  ["alien","comet_dragon","Comet Dragon","Draugr Reaver",null,"#F4D03F",1.55,373],
  ["subzero","frost_giant_king","Frost Giant King","Frost Wraith","frostKing","#E8F4FF",1.6,373,16500000000000000],
];

// Scaled animals: [id, name, mob, hatch chance, income % of best pen animal].
// Normal size, no mutation, cannot be sold (SFA). All 6: Scaled Trail +18% Range.
// Scaled animals: [id, name, mob, hatch chance, income % of best pen animal,
// tint, scale]. Real SFA roster (wiki). All 6: Scaled Trail +18% Range.
const SFB_SCALED = [
  ["gecko","Gecko","Slime",0.40,0.75,"#58D68D",0.6],
  ["pangolin","Pangolin","Cave Golem",0.27,1.00,"#8D6E63",0.9],
  ["frilled_lizard","Frilled Lizard","Stalker",0.18,1.25,"#A569BD",0.9],
  ["ankylosaurus","Ankylosaurus","Cave Golem",0.10,2.00,"#935116",1.3],
  ["ember_phoenix","Ember Phoenix","Stalker",0.04,3.50,"#E67E22",1.1],
  ["jade_dragon","Jade Dragon","Spirit Golem",0.01,6.00,"#58D68D",1.3],
];

// Subzero (zone 19, Dec 2026): 12 animals with explicit incomes/odds
// (wiki zone page, in-game data). [id, name, mob, variation, tint, scale,
// rarity, baseIncome, odds]
const SFB_SUBZERO = [
  ["frost_bat","Frost Bat","Stalker","frost","#BFEFFF",0.8,"Divine",330e12,3],
  ["crystal_scorpion","Crystal Scorpion","Scorpion",null,"#AED6F1",1.1,"Divine",495e12,4],
  ["frost_wolf","Frost Wolf","Wolf","white",null,1.1,"Ethereal",825e12,6],
  ["glacier_behemoth","Glacier Behemoth","Cave Golem",null,"#AED6F1",1.5,"Ethereal",1.32e15,8],
  ["glacier_rhino","Glacier Rhino","Frost Golem",null,"#D6EAF8",1.4,"Cosmic",1.98e15,12],
  ["frost_sabertooth","Frost Sabertooth","Wolf","white","#F4ECF7",1.2,"Cosmic",3.3e15,16],
  ["frost_stallion","Frost Stallion","Horse",null,"#FFFFFF",1.3,"Eternal",4.95e15,145],
  ["blizzard_dragon","Blizzard Dragon","Draugr Reaver",null,"#5DADE2",1.55,"Eternal",8.25e15,560],
  ["ice_shark","Ice Shark","Wolf","grey","#85C1E9",1.35,"Ascended",1.32e16,2500],
  ["ice_wyrm","Ice Wyrm","Stalker","frost","#AED6F1",1.5,"Ascended",1.98e16,10000],
  ["mammoth_titan","Mammoth Titan","Frost Golem",null,"#D6EAF8",1.7,"Infinite",4.95e16,40000],
  ["frost_hydra","Frost Hydra","Draugr Reaver",null,"#85C1E9",1.7,"Infinite",9.9e16,100000],
];

// Per-slot catch odds ladders: Farm (guide-exact) -> Alien Planet (reported).
const ODDS_FARM = [3, 5, 6, 8, 13, 17, 25, 50];
const ODDS_ALIEN = [3, 4, 6, 8, 12, 16, 135, 500];
SFB.slotOdds = function (zoneIdx, slotIdx) {
  const t = zoneIdx / 17;
  const a = Math.log(ODDS_FARM[slotIdx]), b = Math.log(ODDS_ALIEN[slotIdx]);
  return Math.max(2, Math.round(Math.exp(a + (b - a) * t)));
};
// 12-tier rarity ladders per zone (slot 1..8), from zone tier spans in guides.
// 12-tier rarity ladders per zone (slot 1..8). Documented per-zone spans
// (wiki zone pages); early-zone slot patterns follow the same pair rhythm.
const RARITY_LADDERS = {
  farm: ["Common", "Common", "Common", "Uncommon", "Uncommon", "Uncommon", "Rare", "Rare"],
  forest: ["Common", "Common", "Uncommon", "Uncommon", "Rare", "Rare", "Epic", "Epic"],
  savanna: ["Common", "Uncommon", "Uncommon", "Rare", "Rare", "Epic", "Epic", "Epic"],
  jungle: ["Uncommon", "Uncommon", "Rare", "Rare", "Rare", "Epic", "Epic", "Legendary"],
  desert: ["Uncommon", "Uncommon", "Rare", "Rare", "Epic", "Epic", "Legendary", "Legendary"],
  snow: ["Uncommon", "Rare", "Rare", "Epic", "Epic", "Legendary", "Legendary", "Mythic"],
  swamp: ["Rare", "Rare", "Epic", "Epic", "Legendary", "Legendary", "Mythic", "Mythic"],
  ocean: ["Rare", "Epic", "Epic", "Legendary", "Legendary", "Mythic", "Mythic", "Secret"],
  deepsea: ["Epic", "Epic", "Legendary", "Legendary", "Mythic", "Mythic", "Secret", "Secret"],
  dino: ["Epic", "Legendary", "Legendary", "Mythic", "Mythic", "Secret", "Secret", "Ancient"],
  circus: ["Legendary", "Legendary", "Mythic", "Mythic", "Secret", "Secret", "Ancient", "Ancient"],
  spooky: ["Legendary", "Mythic", "Mythic", "Secret", "Secret", "Ancient", "Divine", "Divine"],
  volcano: ["Mythic", "Mythic", "Secret", "Secret", "Ancient", "Ancient", "Divine", "Divine"],
  sakura: ["Mythic", "Secret", "Secret", "Ancient", "Ancient", "Divine", "Divine", "Ethereal"],
  robotcity: ["Secret", "Secret", "Ancient", "Ancient", "Divine", "Divine", "Ethereal", "Ethereal"],
  kingdom: ["Secret", "Ancient", "Ancient", "Divine", "Divine", "Ethereal", "Ethereal", "Cosmic"],
  myth: ["Ancient", "Ancient", "Divine", "Divine", "Ethereal", "Ethereal", "Cosmic", "Cosmic"],
  alien: ["Ancient", "Divine", "Divine", "Ethereal", "Ethereal", "Cosmic", "Cosmic", "Eternal"],
};

/* Lookups defined before the build loop below (it uses zoneById at load). */
SFB.gunById = function (id) {
  return SFB.cfg.guns.find((g) => g.id === id) || SFB.cfg.guns[0];
};
SFB.dummyById = function (id) {
  return SFB.cfg.dummies.find((d) => d.id === id) || SFB.cfg.dummies[0];
};
SFB.zoneById = function (id) {
  return SFB.cfg.zones.find((z) => z.id === id) || SFB.cfg.zones[0];
};

SFB.species = [];
SFB.speciesById = {};
for (const zone of SFB.cfg.zones) {
  const rows = SFB_ROSTER[zone.id] || [];
  for (let s = 0; s < rows.length; s++) {
    const row = rows[s];
    const sp = {
      kind: "zone", zone: zone.id, slot: s + 1,
      id: row[0], name: row[1], mob: row[2],
      variation: row[3] || null, tint: row[4] || null, scale: row[5] || 1,
      odds: SFB.slotOdds(zone.idx, s),
      rarity: (RARITY_LADDERS[zone.id] || [])[s] || "Common",
      baseIncome: zone.stageCash * SFB.cfg.slotMults[s],
    };
    SFB.species.push(sp);
    SFB.speciesById[sp.id] = sp;
  }
}
SFB_SUBZERO.forEach((r, i) => {
  const sp = {
    kind: "zone", zone: "subzero", slot: i + 1,
    id: r[0], name: r[1], mob: r[2],
    variation: r[3] || null, tint: r[4] || null, scale: r[5] || 1,
    rarity: r[6], baseIncome: r[7], odds: r[8],
  };
  SFB.species.push(sp);
  SFB.speciesById[sp.id] = sp;
});
for (const m of SFB_MYSTERY) {
  const zone = SFB.zoneById(m[0]);
  const sp = {
    kind: "mystery", zone: m[0], slot: 9,
    id: m[1], name: m[2], mob: m[3],
    variation: m[4] || null, tint: m[5] || null, scale: m[6] || 1, odds: m[7],
    rarity: "Mystery",
    baseIncome: m[8] || zone.stageCash * 25 * 5,
  };
  SFB.species.push(sp);
  SFB.speciesById[sp.id] = sp;
}
for (const sc of SFB_SCALED) {
  const sp = {
    kind: "scaled", zone: null, slot: 0,
    id: sc[0], name: sc[1], mob: sc[2],
    variation: null, tint: sc[5] || null, scale: sc[6] || 1,
    hatchChance: sc[3], incomePct: sc[4],
    odds: Math.round(1 / sc[3]), rarity: "Scaled", baseIncome: 0,
  };
  SFB.species.push(sp);
  SFB.speciesById[sp.id] = sp;
}
/* Blizzard Yeti (SFA Frost Rewards milestone 30): event species, not in any
 * zone pool. Base $10B/s so the milestone Huge+Frost roll pays $750B/s
 * (multiplicative: 10B x 5 x 15) — the SFA figure. */
{
  const yeti = {
    kind: "event", zone: "snow", slot: 0,
    id: "blizzard_yeti", name: "Blizzard Yeti", mob: "Frost Golem",
    odds: 1, rarity: "Secret", baseIncome: 10000000000, variation: null, tint: "#BFEFFF", scale: 1.5,
  };
  SFB.species.push(yeti);
  SFB.speciesById[yeti.id] = yeti;
}

SFB.zonePool = function (zoneId) {
  return SFB.species.filter((s) => s.kind === "zone" && s.zone === zoneId);
};
SFB.zonePoolAll = function (zoneId) {
  return SFB.species.filter((s) => (s.kind === "zone" || s.kind === "mystery") && s.zone === zoneId);
};
SFB.mysteryOf = function (zoneId) {
  return SFB.species.find((s) => s.kind === "mystery" && s.zone === zoneId) || null;
};

/* Zone-flavored mob variations (verified in MOB_SETTINGS.md). */
SFB.variationFor = function (zoneId, mobType) {
  const table = {
    desert: { Wolf: "brown", "Cave Golem": "iron", Cow: "cream" },
    snow: { Wolf: "white", Stalker: "frost" },
    volcano: { Stalker: "crimson", "Cave Golem": "corrupted" },
    spooky: { Wolf: "grey" },
    alien: { Stalker: "void", Wolf: "spectral", Wildcat: "black" },
  };
  const byMob = table[zoneId];
  return byMob && byMob[mobType] ? byMob[mobType] : null;
};
