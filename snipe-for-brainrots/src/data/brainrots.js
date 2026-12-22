/* Brainrot roster — 40 ORIGINAL creatures (8 per zone, like the Roblox
 * Animal Index) invented for this game. No canonical brainrot characters,
 * names or artwork are used. `mob` is a Bloxd mob type string of the kind
 * accepted by Eldoria's spawn service (src/data/mobs.js in this repo);
 * verify each string in your draft world (Phase 0 checklist in README).
 * `chance` is the base 1-in-X rarity of a capture (Aura RNG model). */
const SFB_ROSTER_RAW = [
  // zone, id, name, mob type, chance
  ["meadow", "pollo_razzo", "Pollo Razzo", "Slime", 2],
  ["meadow", "mucca_moka", "Mucca Moka", "Cow", 4],
  ["meadow", "rana_chitarra", "Rana Chitarra", "Slime", 8],
  ["meadow", "topo_turbo", "Topo Turbo", "Wolf", 15],
  ["meadow", "porco_pallone", "Porco Pallone", "Zombie", 30],
  ["meadow", "cavallo_drago", "Cavallo Drago", "Skeleton", 60],
  ["meadow", "lumaca_fulmine", "Lumaca Fulmine", "Stalker", 120],
  ["meadow", "coniglio_astronauta", "Coniglio Astronauta", "Lil Knight", 250],

  ["desert", "cammello_cannone", "Cammello Cannone", "Cave Golem", 20],
  ["desert", "scorpione_dj", "Scorpione DJ", "Scorpion", 50],
  ["desert", "serpente_spaghetti", "Serpente Spaghetti", "Stalker", 120],
  ["desert", "fennec_fotografo", "Fennec Fotografo", "Wolf", 300],
  ["desert", "avvoltoio_vip", "Avvoltoio VIP", "Skeleton", 800],
  ["desert", "geco_granata", "Geco Granata", "Slime", 2000],
  ["desert", "tartaruga_tank", "Tartaruga Tank", "Cave Golem", 5000],
  ["desert", "cobra_calzino", "Cobra Calzino", "Scorpion", 12000],

  ["snow", "pinguino_chef", "Pinguino Chef", "Lil Knight", 200],
  ["snow", "orso_pancake", "Orso Pancake", "Bear", 500],
  ["snow", "foca_fisarmonica", "Foca Fisarmonica", "Slime", 1200],
  ["snow", "mammut_moto", "Mammut Moto", "Cave Golem", 3000],
  ["snow", "gufo_ghiacciolo", "Gufo Ghiacciolo", "Skeleton", 8000],
  ["snow", "renna_razzo", "Renna Razzo", "Wolf", 20000],
  ["snow", "yeti_yogurt", "Yeti Yogurt", "Bear", 50000],
  ["snow", "balena_balaclava", "Balena Balaclava", "Zombie", 100000],

  ["volcano", "draghetto_damasco", "Draghetto Damasco", "Stalker", 2000],
  ["volcano", "fenice_frittata", "Fenice Frittata", "Skeleton", 5000],
  ["volcano", "golem_gelato", "Golem Gelato", "Cave Golem", 12000],
  ["volcano", "salamandra_sax", "Salamandra Sax", "Scorpion", 30000],
  ["volcano", "vulcano_violino", "Vulcano Violino", "Slime", 80000],
  ["volcano", "basalto_ballerino", "Basalto Ballerino", "Zombie", 200000],
  ["volcano", "magma_mambo", "Magma Mambo", "Lil Knight", 500000],
  ["volcano", "fenomeno_fiammifero", "Fenomeno Fiammifero", "Bear", 1000000],

  ["cosmic", "astronave_anatra", "Astronave Anatra", "Wolf", 20000],
  ["cosmic", "galassia_gatto", "Galassia Gatto", "Stalker", 50000],
  ["cosmic", "nebulosa_nocciola", "Nebulosa Nocciola", "Slime", 120000],
  ["cosmic", "quasar_quokka", "Quasar Quokka", "Lil Knight", 300000],
  ["cosmic", "pulsar_pollo", "Pulsar Pollo", "Skeleton", 800000],
  ["cosmic", "supernova_salmone", "Supernova Salmone", "Zombie", 2000000],
  ["cosmic", "buco_nero_bisonte", "Buco Nero Bisonte", "Cave Golem", 10000000],
  ["cosmic", "vacca_void_galattica", "Vacca Void Galattica", "Bear", 100000000],
];

SFB.species = SFB_ROSTER_RAW.map(function (r) {
  return { zone: r[0], id: r[1], name: r[2], mob: r[3], chance: r[4] };
});
SFB.speciesById = {};
for (const sp of SFB.species) SFB.speciesById[sp.id] = sp;

SFB.zonePool = function (zoneId) {
  return SFB.species.filter((s) => s.zone === zoneId);
};
SFB.gunById = function (id) {
  return SFB.cfg.guns.find((g) => g.id === id) || SFB.cfg.guns[0];
};
SFB.dummyById = function (id) {
  return SFB.cfg.dummies.find((d) => d.id === id) || SFB.cfg.dummies[0];
};
SFB.zoneById = function (id) {
  return SFB.cfg.zones.find((z) => z.id === id) || SFB.cfg.zones[0];
};
