/* Brainrot roster — 144 zone species (8 x 18 zones) + 18 Mystery + 6 Scaled,
 * ALL original brainrot creations for this game (no canonical animals,
 * names or artwork). Structure mirrors Snipe For Animals: per-zone stage
 * cash x slot multipliers [1,1.5,2.5,4,6,10,15,25], per-slot catch odds
 * ("1 in X" scan thresholds; Farm ladder guide-exact, Alien ladder
 * guide-reported, mid zones log-interpolated), 12-tier rarity ladders per
 * zone slot. Mob types verified against MOB_SETTINGS (Bloxdy/code-api). */
const SFB_ROSTER = {
  farm: [["pollo_razzo", "Pollo Razzo", "Slime"], ["coniglio_nube", "Coniglio Nube", "Wolf"], ["porco_pallone", "Porco Pallone", "Zombie"], ["pecora_piuma", "Pecora Piuma", "Sheep"], ["cavallo_calzino", "Cavallo Calzino", "Horse"], ["mucca_moka", "Mucca Moka", "Cow"], ["spaventapasseri", "Spaventapasseri", "Skeleton"], ["toro_tuono", "Toro Tuono", "Cave Golem"]],
  forest: [["fungo_uomo", "Fungo Uomo", "Slime"], ["volpe_violino", "Volpe Violino", "Wolf"], ["gufo_giardino", "Gufo Giardino", "Lil Knight"], ["cervo_cervello", "Cervo Cervello", "Deer"], ["cinghiale_ciambella", "Cinghiale Ciambella", "Zombie"], ["orso_pancake", "Orso Pancake", "Bear"], ["alce_astronave", "Alce Astronave", "Stag"], ["re_cervino", "Re Cervino", "Gold Watermelon Stag"]],
  savanna: [["suricato_dj", "Suricato DJ", "Wolf"], ["zebra_zeppola", "Zebra Zeppola", "Horse"], ["iena_yoyo", "Iena Yoyo", "Wolf"], ["rinoceronte_roller", "Rinoceronte Roller", "Cave Golem"], ["ippopotamo_hiphop", "Ippopotamo Hip-Hop", "Zombie"], ["giraffa_golfista", "Giraffa Golfista", "Stag"], ["leone_limo", "Leone Limousine", "Wildcat"], ["elefante_stereo", "Elefante Stereo", "Cave Golem"]],
  jungle: [["scimmia_sax", "Scimmia Sax", "Gorilla"], ["bradipo_ballerino", "Bradipo Ballerino", "Slime"], ["tapiro_tromba", "Tapiro Tromba", "Stalker"], ["tiki_tamburino", "Tiki Tamburino", "Tiki Terror"], ["giaguaro_giocatore", "Giaguaro Giocatore", "Wildcat"], ["gorilla_golosone", "Gorilla Golosone", "Gorilla"], ["pavone_popstar", "Pavone Popstar", "Lil Knight"], ["serpente_piumato", "Serpente Piumato", "Stalker"]],
  desert: [["cammello_cannone", "Cammello Cannone", "Camel"], ["scorpione_sax", "Scorpione Saxofono", "Scorpion"], ["serpente_spaghetti", "Serpente Spaghetti", "Stalker"], ["fennec_fotografo", "Fennec Fotografo", "Desert Fennec"], ["avvoltoio_vip", "Avvoltoio VIP", "Skeleton"], ["geco_granata", "Geco Granata", "Slime"], ["tartaruga_tank", "Tartaruga Tank", "Cave Golem"], ["cobra_calzino", "Cobra Calzino", "Scorpion"]],
  snow: [["pinguino_chef", "Pinguino Chef", "Lil Knight"], ["orso_cannella", "Orso Cannella", "Bear"], ["foca_fisarmonica", "Foca Fisarmonica", "Slime"], ["mammut_moto", "Mammut Moto", "Frost Golem"], ["gufo_ghiacciolo", "Gufo Ghiacciolo", "Frost Wraith"], ["renna_razzo", "Renna Razzo", "Wolf"], ["yeti_yogurt", "Yeti Yogurt", "Bear"], ["balena_balaclava", "Balena Balaclava", "Zombie"]],
  swamp: [["rana_chitarra", "Rana Chitarra", "Slime"], ["troll_tromba", "Troll Tromba", "Cave Golem"], ["anaconda_animata", "Anaconda Animata", "Stalker"], ["coccodrillo_cantante", "Coccodrillo Cantante", "Zombie"], ["dottor_peste", "Dottor Peste", "Draugr Knight"], ["strega_scopa", "Strega Scopa", "Crone"], ["mostro_paludoso", "Mostro Paludoso", "Draugr Reaver"], ["centopiedi_coccio", "Centopiedi Coccio", "Scorpion"]],
  ocean: [["delfino_dondolo", "Delfino Dondolo", "Wolf"], ["orca_orchestra", "Orca Orchestra", "Wildcat"], ["balena_balcone", "Balena Balcone", "Zombie"], ["corallo_cantante", "Corallo Cantante", "Slime"], ["medusa_melodica", "Medusa Melodica", "Stalker"], ["stella_sirena", "Stella Sirena", "Lil Knight"], ["pirata_fantasma", "Pirata Fantasma", "Draugr Zombie"], ["serpente_mondo", "Serpente Mondo", "Draugr Warper"]],
  deepsea: [["pesce_palla", "Pesce Pallone", "Slime"], ["pesce_lanterna", "Pesce Lanterna", "Stalker"], ["squalo_sciarpa", "Squalo Sciarpa", "Wolf"], ["narvalo_neon", "Narvalo Neon", "Stag"], ["re_pesce", "Re Pesce", "Lil Knight"], ["pescatore_vuoto", "Pescatore del Vuoto", "Frost Wraith"], ["kraken_kite", "Kraken Kite", "Cave Golem"], ["leviatano_lumi", "Leviatano Lumi", "Draugr Reaver"]],
  dino: [["raptor_rapido", "Raptor Rapido", "Wolf"], ["triceratopo_tamburo", "Triceratopo Tamburo", "Cave Golem"], ["stegosauro_stereo", "Stegosauro Stereo", "Stalker"], ["fortezza_stegosauro", "Fortezza Stegosauro", "Cave Golem"], ["capo_ossa", "Capo delle Ossa", "Skeleton"], ["pterodattilo_palloncino", "Pterodattilo Palloncino", "Lil Knight"], ["tirannosauro_trombetta", "Tirannosauro Trombetta", "Draugr Reaver"], ["brachiosauro_balcone", "Brachiosauro Balcone", "Frost Golem"]],
  circus: [["scatola_jolly", "Scatola Jolly", "Slime"], ["foca_festa", "Foca Festa", "Wolf"], ["canguro_pugile", "Canguro Pugile", "Zombie"], ["scimmia_giullare", "Scimmia Giullare", "Gorilla"], ["gorilla_forzuto", "Gorilla Forzuto", "Gorilla"], ["leone_clown", "Leone Clown", "Wildcat"], ["maestro_burattini", "Maestro Burattini", "Tiki Terror"], ["idra_palloncino", "Idra Palloncino", "Stalker"]],
  spooky: [["cavallo_scheletro", "Cavallo Scheletro", "Skeleton"], ["lupo_mannarino", "Lupo Mannarino", "Wolf"], ["re_scheletro", "Re Scheletro", "Draugr Knight"], ["cavaliere_senza_testa", "Cavaliere Senza Testa", "Lil Knight"], ["ragno_regina", "Ragno Regina", "Scorpion"], ["drago_ossa", "Drago Ossa Rotte", "Draugr Reaver"], ["vampiro_violino", "Vampiro Violino", "Stalker"], ["incubo_insonne", "Incubo Insonne", "Frost Wraith"]],
  volcano: [["bue_bollente", "Bue Bollente", "Cave Golem"], ["tartaruga_tostata", "Tartaruga Tostata", "Magma Golem"], ["titano_tonto", "Titano Tonto", "Vulcanite"], ["demone_damasco", "Demone Damasco", "Stalker"], ["minotauro_magma", "Minotauro Magma", "Lord Vulcan"], ["cane_cannone", "Cane Cannone", "Wolf"], ["drago_maccherone", "Drago Maccherone", "Draugr Reaver"], ["re_demoniaco", "Re Demoniaco", "Furnace Knight"]],
  sakura: [["pecora_petalo", "Pecora Petalo", "Sheep"], ["tigre_carta", "Tigre di Carta", "Wildcat"], ["samurai_salame", "Samurai Salame", "Lil Knight"], ["gatto_fortunato", "Gatto Fortunato", "Wildcat"], ["drago_tesoriero", "Drago Tesoriero", "Draugr Warper"], ["cervo_kirin", "Cervo Kirin", "Deer"], ["volpe_kitsune", "Volpe Kitsune", "Wolf"], ["drago_nuvola", "Drago Nuvola", "Spirit Golem"]],
  robotcity: [["talpa_trapano", "Talpa Trapano", "Cave Golem"], ["mucca_ufo", "Mucca UFO", "Cow"], ["mantide_motosega", "Mantide Motosega", "Stalker"], ["rinoceronte_razzo", "Rinoceronte Razzo", "Iron Guardian"], ["gorilla_meccanico", "Gorilla Meccanico", "Gorilla"], ["tirannosauro_transistor", "Tirannosauro Transistor", "Gold Guardian"], ["gufo_orologio", "Gufo Orologio", "Lil Knight"], ["squalo_laser", "Squalo Laser", "Diamond Guardian"]],
  kingdom: [["cinghiale_reale", "Cinghiale Reale", "Zombie"], ["fenrir_fante", "Fenrir Fante", "Wolf"], ["unicorno_uovo", "Unicorno Uovo", "Deer"], ["viverna_violino", "Viverna Violino", "Stalker"], ["drago_damaschino", "Drago Damaschino", "Spirit Golem"], ["pollo_imperatore", "Pollo Imperatore", "Slime"], ["cavaliere_drago", "Cavaliere Drago", "Furnace Knight"], ["drago_ombra", "Drago Ombra", "Draugr Reaver"]],
  myth: [["centauro_centimetro", "Centauro Centimetro", "Stag"], ["grifone_giramondo", "Grifone Giramondo", "Wildcat"], ["minotauro_minestrone", "Minotauro Minestrone", "Cave Golem"], ["cerbero_ceramica", "Cerbero Ceramica", "Wolf"], ["idra_idratante", "Idra Idratante", "Stalker"], ["pegaso_postino", "Pegaso Postino", "Horse"], ["tricefalo_tosato", "Tricefalo Tosato", "Draugr Knight"], ["drago_tuono", "Drago Tuono", "Spirit Golem"]],
  alien: [["bestia_fluttuante", "Bestia Fluttuante", "Slime"], ["cane_antennato", "Cane Antennato", "Wolf"], ["raptor_martello", "Raptor Martello", "Stalker"], ["simia_stellare", "Simia Stellare", "Gorilla"], ["pastinaca_plasma", "Pastinaca Plasma", "Wildcat"], ["rex_acido", "Rex Acido", "Draugr Reaver"], ["drago_plasma", "Drago Plasma", "Spirit Golem"], ["alce_antenna", "Alce Antenna", "Gold Watermelon Stag"]],
};

// Mystery animals: [zone, id, name, mob, odds] — odds guide-exact; base
// income = 5x the zone's slot-8 base. Completing all 18: Mystic Trail +20%.
SFB_MYSTERY = [
  ["farm", "mucca_morta", "Mucca Morta", "Zombie", 50],
  ["forest", "gufo_mago", "Gufo Mago", "Lil Knight", 60],
  ["savanna", "struzzo_cavaliere", "Struzzo Cavaliere", "Horse", 65],
  ["jungle", "flytrap_famelica", "Flytrap Famelica", "Slime", 75],
  ["desert", "genio_gelato", "Genio Gelato", "Stalker", 90],
  ["snow", "vichingo_nordico", "Vichingo Nordico", "Draugr Reaver", 100],
  ["swamp", "ranocchio_reale", "Ranocchio Reale", "Slime", 120],
  ["ocean", "sirena_sottaceto", "Sirena Sottaceto", "Lil Knight", 140],
  ["deepsea", "calamaro_sub", "Calamaro in Muta", "Stalker", 160],
  ["dino", "rex_fossile", "Rex Fossile Fresco", "Skeleton", 185],
  ["circus", "elefante_confetto", "Elefante Confetto", "Cave Golem", 215],
  ["spooky", "tristo_mietitore", "Tristo Mietitore", "Draugr Reaver", 250],
  ["volcano", "fenice_frittata", "Fenice Frittata", "Stalker", 285],
  ["sakura", "oni_omino", "Oni Omino", "Tiki Terror", 330],
  ["robotcity", "drago_ologramma", "Drago Ologramma", "Spirit Golem", 380],
  ["kingdom", "gargoyle_gargano", "Gargoyle Gargano", "Cave Golem", 440],
  ["myth", "angelo_alato", "Angelo Alato", "Lil Knight", 500],
  ["alien", "drago_cometa", "Drago Cometa", "Spirit Golem", 560],
];

// Scaled animals: [id, name, mob, hatch chance, income % of best pen animal].
// Normal size, no mutation, cannot be sold (SFA). All 6: Scaled Trail +18% Range.
SFB_SCALED = [
  ["geco_educato", "Geco Educato", "Slime", 0.40, 0.75],
  ["pangolino_pannolino", "Pangolino Pannolino", "Cave Golem", 0.27, 1.00],
  ["lucertola_laccata", "Lucertola Laccata", "Stalker", 0.18, 1.25],
  ["anchilosauro_anorak", "Anchilosauro Anorak", "Cave Golem", 0.10, 2.00],
  ["fenice_fiammeggiata", "Fenice Fiammeggiata", "Stalker", 0.04, 3.50],
  ["drago_giada", "Drago Giada", "Spirit Golem", 0.01, 6.00],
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
const RARITY_LADDERS = {
  farm: ["Common", "Common", "Common", "Uncommon", "Uncommon", "Uncommon", "Rare", "Rare"],
  forest: ["Common", "Uncommon", "Uncommon", "Rare", "Rare", "Epic", "Epic", "Epic"],
  savanna: ["Common", "Uncommon", "Rare", "Rare", "Epic", "Epic", "Epic", "Epic"],
  jungle: ["Uncommon", "Uncommon", "Rare", "Rare", "Legendary", "Legendary", "Legendary", "Legendary"],
  desert: ["Uncommon", "Uncommon", "Rare", "Rare", "Legendary", "Legendary", "Legendary", "Legendary"],
  snow: ["Uncommon", "Uncommon", "Rare", "Rare", "Mythic", "Mythic", "Mythic", "Mythic"],
  swamp: ["Rare", "Rare", "Rare", "Mythic", "Mythic", "Mythic", "Mythic", "Mythic"],
  ocean: ["Rare", "Rare", "Secret", "Secret", "Secret", "Secret", "Secret", "Secret"],
  deepsea: ["Epic", "Epic", "Epic", "Secret", "Secret", "Secret", "Secret", "Secret"],
  dino: ["Epic", "Epic", "Ancient", "Ancient", "Ancient", "Ancient", "Ancient", "Ancient"],
  circus: ["Legendary", "Legendary", "Legendary", "Ancient", "Ancient", "Ancient", "Ancient", "Ancient"],
  spooky: ["Legendary", "Legendary", "Divine", "Divine", "Divine", "Divine", "Divine", "Divine"],
  volcano: ["Mythic", "Mythic", "Divine", "Divine", "Divine", "Divine", "Divine", "Divine"],
  sakura: ["Mythic", "Mythic", "Ethereal", "Ethereal", "Ethereal", "Ethereal", "Ethereal", "Ethereal"],
  robotcity: ["Secret", "Secret", "Ethereal", "Ethereal", "Ethereal", "Ethereal", "Ethereal", "Ethereal"],
  kingdom: ["Secret", "Secret", "Cosmic", "Cosmic", "Cosmic", "Cosmic", "Cosmic", "Cosmic"],
  myth: ["Ancient", "Ancient", "Cosmic", "Cosmic", "Cosmic", "Cosmic", "Cosmic", "Cosmic"],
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
    const sp = {
      kind: "zone", zone: zone.id, slot: s + 1,
      id: rows[s][0], name: rows[s][1], mob: rows[s][2],
      odds: SFB.slotOdds(zone.idx, s),
      rarity: (RARITY_LADDERS[zone.id] || [])[s] || "Common",
      baseIncome: zone.stageCash * SFB.cfg.slotMults[s],
    };
    SFB.species.push(sp);
    SFB.speciesById[sp.id] = sp;
  }
}
for (const m of SFB_MYSTERY) {
  const zone = SFB.zoneById(m[0]);
  const sp = {
    kind: "mystery", zone: m[0], slot: 9,
    id: m[1], name: m[2], mob: m[3], odds: m[4],
    rarity: "Mystery",
    baseIncome: zone.stageCash * 25 * 5,
  };
  SFB.species.push(sp);
  SFB.speciesById[sp.id] = sp;
}
for (const sc of SFB_SCALED) {
  const sp = {
    kind: "scaled", zone: null, slot: 0,
    id: sc[0], name: sc[1], mob: sc[2],
    hatchChance: sc[3], incomePct: sc[4],
    odds: Math.round(1 / sc[3]), rarity: "Scaled", baseIncome: 0,
  };
  SFB.species.push(sp);
  SFB.speciesById[sp.id] = sp;
}
/* Blizzard Yeti (SFA Frost Rewards milestone 30): event species, not in any
 * zone pool. Base $37.5B/s so the milestone Huge+Frost roll pays $750B/s
 * (additive: 37.5B x (5+15)) — the SFA figure. */
{
  const yeti = {
    kind: "event", zone: "snow", slot: 0,
    id: "blizzard_yeti", name: "Blizzard Yeti", mob: "Frost Golem",
    odds: 1, rarity: "Secret", baseIncome: 37500000000,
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
