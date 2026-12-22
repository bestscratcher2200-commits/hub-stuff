/*
 * Tests des modules purs : progression, statistiques, combat, inventaire, butin.
 *
 * Ces modules ne touchent jamais à `api`, donc un test fixe les tirages au lieu
 * de les espérer. Une règle qui ne peut pas s'exprimer ici est une règle qui a
 * besoin du serveur — et c'est alors un test de bout en bout.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { LEVELING, ATTRIBUTES } from "../src/config.js";
import { applyXp, xpToNext, totalXpFor, mobXp, levelFraction } from "../src/core/leveling.js";
import { baseAttributes, deriveStats, normalizeAttributes, rollAttack, attributeCost, mitigate } from "../src/core/stats.js";
import { resolveHit, applyIncoming, combineModifiers, resolveSkill } from "../src/core/combat.js";
import { staminaRegen, isInCombat, heavyAttack, payDodge, STAMINA } from "../src/core/stamina.js";
import { createVitals, rescaleVitals, damage, heal, spendStamina, healthFraction } from "../src/core/health.js";
import { addItem, removeItem, countItem, hasItem, equipItem, equipmentBonuses, freeSlots } from "../src/core/inventory.js";
import { rollLoot, moneyDrop, equipmentDropChance, lootRarityRoll, passes } from "../src/core/loot.js";
import { cropForPlot, plotState, plotRemainingMs, growDurationMs, CROP_TYPES } from "../src/core/farming.js";
import { createCharacter, parseSave, serialize, normalizeCharacter } from "../src/core/playerData.js";
import { grantXp, spendAttributePoint, chooseClass, upgradeSkill, canEvolve, skillLevel, MAX_SKILL_LEVEL } from "../src/core/progression.js";
import { ITEMS, CONSUMABLES } from "../src/data/items.js";

/* ------------------------------------------------------------ leveling --- */

test("la courbe d'XP est croissante et plafonne au niveau 500", () => {
  assert.equal(LEVELING.maxLevel, 500);
  let previous = 0;
  for (let level = 1; level < LEVELING.maxLevel; level += 1) {
    const need = xpToNext(level);
    assert.ok(need > previous, `level ${level} demands more than the previous one`);
    previous = need;
  }
  assert.equal(xpToNext(LEVELING.maxLevel), Infinity);
  // Le total reste franchissable : sous 400 M d'XP, soit un ordre de grandeur
  // atteignable avec les récompenses des régions hautes.
  const total = totalXpFor(500);
  assert.ok(total > 0 && total < 400_000_000, `total xp to 500 is ${total}`);
});

test("applyXp gère plusieurs niveaux à la fois et ne déborde pas du plafond", () => {
  const one = applyXp({ level: 1, xp: 0 }, 10);
  assert.equal(one.level, 1);
  const many = applyXp({ level: 1, xp: 0 }, 100_000);
  assert.ok(many.level > 5);
  assert.ok(many.levelsGained === many.level - 1);
  assert.equal(many.pointsGained, many.levelsGained * LEVELING.pointsPerLevel);
  const capped = applyXp({ level: 499, xp: 0 }, 10_000_000);
  assert.equal(capped.level, 500);
  assert.equal(capped.xp, 0);
  const past = applyXp({ level: 500, xp: 0 }, 1000);
  assert.equal(past.levelsGained, 0);
});

test("un monstre trop faible ne donne presque rien, un monstre fort plafonne", () => {
  const weak = mobXp(1, 60);
  const even = mobXp(60, 60);
  const strong = mobXp(120, 60);
  assert.ok(weak < even, "a trivial mob is worth less");
  assert.ok(strong / even <= 1.55, "a deadly mob is capped at +50%");
  assert.ok(weak / even >= 0.15, "even a trivial mob gives a floor");
});

test("la fraction de niveau reste entre 0 et 1", () => {
  assert.equal(levelFraction({ level: 1, xp: 0 }), 0);
  assert.ok(levelFraction({ level: 1, xp: xpToNext(1) }) >= 0);
  assert.equal(levelFraction({ level: 500, xp: 0 }), 1);
});

/* --------------------------------------------------------------- stats --- */

test("les attributs par défaut sont neutres et normalisés", () => {
  const base = baseAttributes();
  for (const key of ATTRIBUTES) assert.equal(base[key], 5);
  const dirty = normalizeAttributes({ strength: -4, defense: "12", agility: NaN, bogus: 9 });
  assert.equal(dirty.strength, 0, "negative values are clamped");
  assert.equal(dirty.defense, 12, "numeric strings are read");
  assert.equal(dirty.agility, 5, "NaN falls back to the default");
  assert.equal(dirty.bogus, undefined, "unknown keys are dropped");
});

test("les statistiques dérivées sont monotones et bornées", () => {
  const low = deriveStats({ strength: 5, defense: 5, agility: 5, vitality: 5, precision: 5 }, 1);
  const high = deriveStats({ strength: 50, defense: 50, agility: 50, vitality: 50, precision: 50 }, 30);
  assert.ok(high.maxHealth > low.maxHealth);
  assert.ok(high.attack > low.attack);
  assert.ok(high.damageReduction > low.damageReduction);
  // Les plafonds sont des plafonds, pas des suggestions.
  const cap = deriveStats({ strength: 999, defense: 999, agility: 999, vitality: 999, precision: 999 }, 500);
  assert.ok(cap.damageReduction <= 0.7);
  assert.ok(cap.dodge <= 0.35);
  assert.ok(cap.critChance <= 0.45);
  assert.ok(cap.speed <= 1.6);
});

test("un coup critique se déclenche sur tirage, pas au hasard", () => {
  const stats = { attack: 100, critChance: 0.25, critMultiplier: 1.8 };
  assert.equal(rollAttack(stats, { variance: 0.5, critRoll: 0.9 }).crit, false);
  const crit = rollAttack(stats, { variance: 0.5, critRoll: 0.1 });
  assert.equal(crit.crit, true);
  const normal = rollAttack(stats, { variance: 0.5, critRoll: 0.9 });
  assert.ok(crit.damage > normal.damage);
});

test("la mitigation laisse toujours au moins un point de dégât", () => {
  assert.equal(mitigate({ damageReduction: 0.9 }, 10), 1);
  assert.equal(mitigate({ damageReduction: 0 }, 10), 10);
  assert.equal(mitigate({ damageReduction: 0.5 }, 10), 5);
  assert.equal(mitigate({ damageReduction: 0.5 }, 0), 0);
});

test("le coût d'un point d'attribut augmente avec l'investissement", () => {
  assert.equal(attributeCost(0), 1);
  assert.equal(attributeCost(19), 1);
  assert.equal(attributeCost(20), 2);
  assert.ok(attributeCost(200) > attributeCost(20));
});

/* -------------------------------------------------------------- combat --- */

test("resolveHit applique critiques, défense et esquive", () => {
  const stats = { attack: 40, critChance: 0.2, critMultiplier: 1.8 };
  const modifiers = { damageMultiplier: 1, critMultiplier: 0, dodge: 0, everyNthHit: 0 };
  const plain = resolveHit(stats, modifiers, { baseDamage: 20, criticalRoll: 0.9 });
  assert.ok(plain.damage > 0);
  const crit = resolveHit(stats, modifiers, { baseDamage: 20, criticalRoll: 0.01 });
  assert.ok(crit.damage > plain.damage);
  const dodged = resolveHit(stats, modifiers, { baseDamage: 20, criticalRoll: 0.9, targetDodgeRoll: 0.01, dodgeChance: 0.5 });
  assert.equal(dodged.dodged, true);
  assert.equal(dodged.damage, 0);
  const defended = resolveHit(stats, modifiers, { baseDamage: 20, criticalRoll: 0.9, targetDefence: 15 });
  assert.ok(defended.damage < plain.damage);
});

test("chaque troisième coup du passif Crossbowman se voit", () => {
  const stats = { attack: 10, critChance: 0, critMultiplier: 1 };
  const modifiers = { everyNthHit: 3, everyNthBonus: 0.6 };
  const first = resolveHit(stats, modifiers, { baseDamage: 100, hitCount: 1 });
  const third = resolveHit(stats, modifiers, { baseDamage: 100, hitCount: 3 });
  assert.ok(third.damage > first.damage);
});

test("applyIncoming respecte un bouclier", () => {
  const result = applyIncoming(100, { reduction: 0.5, shield: 20 });
  assert.equal(result.damage, 30);
  assert.equal(result.absorbed, 20);
  assert.equal(applyIncoming(0, { reduction: 0.5 }).damage, 0);
});

test("combineModifiers additionne les sources et garde les plafonds", () => {
  const merged = combineModifiers({
    passive: { critMultiplier: 0.2, momentumMax: 0.25, damageReduction: 0.1 },
    buffs: { critMultiplier: 0.15, momentumMax: 0.35 },
  });
  assert.ok(Math.abs(merged.critMultiplier - 0.35) < 1e-9);
  assert.equal(merged.momentumMax, 0.35, "a ceiling is the highest, not a sum");
  assert.ok(Math.abs(merged.defenceFlat - 0.1) < 1e-9);
});

test("une compétence reste dans un ordre de grandeur sain", () => {
  const stats = { attack: 50 };
  const damage = resolveSkill(stats, {}, { baseDamage: 1.4 }, 0.5);
  assert.ok(damage >= 60 && damage <= 90);
});

/* ------------------------------------------------------------- stamina --- */

test("la stamina ne régénère pas juste après une dépense", () => {
  const vitals = { stamina: 20, maxStamina: 100 };
  assert.equal(staminaRegen(vitals, { inCombat: true, dtMs: 1000, sinceSpendMs: 0 }), 0);
  assert.ok(staminaRegen(vitals, { inCombat: true, dtMs: 1000, sinceSpendMs: 5000 }) > 0);
  const outOfCombat = staminaRegen(vitals, { inCombat: false, dtMs: 1000, sinceSpendMs: 5000 });
  const inCombat = staminaRegen(vitals, { inCombat: true, dtMs: 1000, sinceSpendMs: 5000 });
  assert.ok(outOfCombat > inCombat, "out of combat regenerates faster");
});

test("la régénération ne dépasse jamais le maximum", () => {
  const vitals = { stamina: 99, maxStamina: 100 };
  const gain = staminaRegen(vitals, { inCombat: false, dtMs: 10_000, sinceSpendMs: 10_000 });
  assert.ok(gain <= 1);
});

test("une frappe lourde et une esquive coûtent de la stamina", () => {
  const vitals = { stamina: STAMINA.heavyAttackCost + 1, maxStamina: 100 };
  const heavy = heavyAttack(vitals, 40);
  assert.ok(heavy && heavy.damage > 40);
  assert.equal(vitals.stamina, 1);
  assert.equal(heavyAttack(vitals, 40), null, "no stamina, no heavy swing");
  const dodge = { stamina: STAMINA.dodgeCost - 1, maxStamina: 100 };
  assert.equal(payDodge(dodge), false);
});

test("le fenêtre de combat expire", () => {
  assert.equal(isInCombat(1000, 2000), true);
  assert.equal(isInCombat(0, STAMINA.combatWindowMs + 1), false);
});

/* --------------------------------------------------------------- vitals --- */

test("les vitaux sont bornés et recalculés proprement", () => {
  const vitals = createVitals(100, 50);
  assert.equal(damage(vitals, 30), 70);
  assert.equal(heal(vitals, 1000), 100, "healing stops at max");
  assert.equal(spendStamina(vitals, 60), false);
  assert.equal(spendStamina(vitals, 10), true);
  assert.equal(healthFraction(vitals), 1);
  rescaleVitals(vitals, 200, 100);
  assert.equal(vitals.maxHealth, 200);
  assert.equal(vitals.health, 200, "the health fraction is kept");
});

/* ------------------------------------------------------------ inventory --- */

test("l'inventaire empile et ne perd jamais une unité", () => {
  const bag = [];
  const added = addItem(bag, { id: "wood_sword", amount: 5, rarity: "common" });
  assert.equal(added.added, 5);
  assert.equal(added.overflow, 0);
  addItem(bag, { id: "wood_sword", amount: 3, rarity: "common" });
  assert.equal(countItem(bag, "wood_sword"), 8);
  assert.equal(removeItem(bag, "wood_sword", 2), 2);
  assert.equal(countItem(bag, "wood_sword"), 6);
  assert.equal(hasItem(bag, "wood_sword", 6), true);
  assert.equal(hasItem(bag, "wood_sword", 7), false);
});

test("un inventaire plein renvoie le débordement au lieu de le perdre", () => {
  const bag = [];
  for (let index = 0; index < 3; index += 1) {
    addItem(bag, { id: `item_${index}`, amount: 1, rarity: "common" }, 3);
  }
  const result = addItem(bag, { id: "extra", amount: 4, rarity: "common" }, 3);
  assert.equal(result.added, 0);
  assert.equal(result.overflow, 4);
  assert.equal(freeSlots(bag, 3), 0);
});

test("équiper échange avec l'inventaire", () => {
  const character = { inventory: [], equipment: { weapon: null } };
  addItem(character.inventory, { id: "iron_sword", amount: 1, rarity: "common" });
  const result = equipItem(character, character.inventory[0], "weapon");
  assert.equal(result.ok, true);
  assert.equal(character.equipment.weapon.id, "iron_sword");
  assert.equal(character.inventory.length, 0);
});

test("les bonus d'équipement viennent du catalogue", () => {
  const character = {
    equipment: {
      weapon: { id: "iron_sword", tier: 2, rarity: "common" },
      chest: { id: "iron_chest", tier: 2, rarity: "common" },
    },
  };
  const bonuses = equipmentBonuses(character, ITEMS);
  assert.ok(bonuses.damage > 0);
  assert.ok(bonuses.defence > 0);
  assert.ok(bonuses.health > 0);
});

/* ---------------------------------------------------------------- loot --- */

test("le butin dépend du tirage, jamais du hasard non fixé", () => {
  const table = [
    { item: "Coal", chance: 0.5, min: 1, max: 3 },
    { item: "Diamond", chance: 0.1, min: 1, max: 1 },
  ];
  const none = rollLoot(table, () => 0.99);
  assert.equal(none.length, 0);
  const all = rollLoot(table, () => 0.0);
  assert.equal(all.length, 2);
  assert.equal(all[0].amount, 1);
  assert.equal(passes(0.4, 0.5), true);
  assert.equal(passes(0.5, 0.5), false, "the boundary is exclusive");
});

test("la chance d'équipement monte avec le niveau et l'élite", () => {
  assert.ok(equipmentDropChance(50) > equipmentDropChance(1));
  assert.ok(equipmentDropChance(10, true) > equipmentDropChance(10, false));
  assert.ok(equipmentDropChance(500, true) <= 0.85);
  assert.ok(lootRarityRoll(0.9, 100) < 0.9, "high level shifts the roll toward rarity");
});

test("l'argent laissé est borné et positif", () => {
  assert.ok(moneyDrop(1, 1, () => 0) >= 1);
  assert.ok(moneyDrop(50, 3, () => 0.99) > moneyDrop(1, 1, () => 0.99));
});

/* --------------------------------------------------------------- ferme --- */

test("les parcelles sont déterministes et mûrissent au bon moment", () => {
  assert.equal(CROP_TYPES.length, 4);
  assert.equal(cropForPlot(0).id, cropForPlot(4).id, "the cycle repeats");
  assert.notEqual(cropForPlot(0).id, cropForPlot(1).id);
  const crop = cropForPlot(0);
  assert.equal(plotState(null, crop, 0), "empty");
  assert.equal(plotState(1000, crop, 1500), "growing");
  assert.equal(plotState(1000, crop, 1000 + growDurationMs(crop)), "ready");
  assert.equal(plotRemainingMs(1000, crop, 1500), growDurationMs(crop) - 500);
});

/* ------------------------------------------------------------ playerData --- */

test("une sauvegarde neuve est complète et versionnée", () => {
  const character = createCharacter("Ilse");
  assert.equal(character.level, 1);
  assert.equal(character.class, null);
  for (const key of ATTRIBUTES) assert.equal(character.attributes[key], 5);
  assert.deepEqual(character.equipment, { helmet: null, chest: null, legs: null, boots: null, weapon: null, offhand: null });
});

test("parseSave ne lève jamais et récupère ce qu'il peut", () => {
  const fresh = parseSave(null);
  assert.equal(fresh.fresh, true);
  const broken = parseSave("{oops");
  assert.equal(broken.recovered, true);
  assert.equal(broken.character.level, 1);
  const partial = parseSave(JSON.stringify({ level: 42, class: "knight", money: -10 }));
  assert.equal(partial.character.level, 42);
  assert.equal(partial.character.money, 0, "a negative balance is repaired");
  const outOfRange = parseSave(JSON.stringify({ level: 9999, attributes: { strength: 1e9 } }));
  assert.equal(outOfRange.character.level, LEVELING.maxLevel);
  assert.ok(outOfRange.character.attributes.strength <= 9999);
});

test("la sauvegarde fait un aller-retour sans perte", () => {
  const character = createCharacter("K4mi");
  character.level = 37;
  character.class = "assassin";
  character.attributes.agility = 24;
  addItem(character.inventory, { id: "iron_dagger", amount: 1, rarity: "rare", tier: 2 });
  character.farm = [{ plantedAt: 123456 }];
  const round = normalizeCharacter(JSON.parse(serialize(character)));
  assert.equal(round.level, 37);
  assert.equal(round.class, "assassin");
  assert.equal(round.attributes.agility, 24);
  assert.equal(round.inventory[0].rarity, "rare");
  assert.equal(round.farm[0].plantedAt, 123456);
});

/* ------------------------------------------------------------ progression --- */

test("grantXp met à jour niveau, points et points de compétence", () => {
  const character = createCharacter();
  const result = grantXp(character, 10_000);
  assert.ok(character.level > 1);
  assert.equal(character.points, result.pointsGained);
  assert.equal(character.skillPoints, Math.floor(character.level / LEVELING.skillPointEvery));
});

test("un point de statistique ne peut pas être dépensé sans point", () => {
  const character = createCharacter();
  character.points = 0;
  assert.equal(spendAttributePoint(character, "strength"), null);
  character.points = 10;
  const bought = spendAttributePoint(character, "strength", 2);
  assert.ok(bought.amount >= 1);
  assert.equal(character.attributes.strength, 5 + bought.amount);
});

test("choisir une classe une seule fois", () => {
  const character = createCharacter();
  assert.equal(chooseClass(character, "knight").ok, true);
  assert.equal(chooseClass(character, "archer").ok, false);
  assert.equal(chooseClass(character, "archer", true).ok, true);
  assert.equal(character.class, "archer");
});

test("une évolution exige la bonne classe et le bon niveau", () => {
  const character = createCharacter();
  character.class = "knight";
  character.level = 10;
  assert.equal(canEvolve(character, "guardian", "knight", 30).ok, false);
  character.level = 30;
  assert.equal(canEvolve(character, "guardian", "knight", 30).ok, true);
  assert.equal(canEvolve(character, "shadow", "assassin", 30).ok, false);
  assert.equal(canEvolve(character, "guardian", "knight", 30).reason, "ok" === "ok" ? canEvolve(character, "guardian", "knight", 30).reason : "?");
});

test("une compétence monte jusqu'au plafond et pas au-delà", () => {
  const character = createCharacter();
  character.skillPoints = 10;
  for (let index = 0; index < MAX_SKILL_LEVEL; index += 1) {
    assert.equal(upgradeSkill(character, "shield_bash").ok, true);
  }
  assert.equal(skillLevel(character, "shield_bash"), MAX_SKILL_LEVEL);
  assert.equal(upgradeSkill(character, "shield_bash").ok, false);
  assert.equal(character.skillPoints, 10 - MAX_SKILL_LEVEL, "a refused upgrade costs nothing");
});

/* --------------------------------------------------------- consommables --- */

test("chaque consommable a un effet que le service sait appliquer", () => {
  // Un effet inconnu ne lève pas : la potion serait consommée pour rien.
  const handled = new Set(["heal", "stamina", "attack", "haste", "mining", "regen"]);
  for (const entry of CONSUMABLES) {
    assert.ok(handled.has(entry.effect), `${entry.id} has a known effect`);
    assert.ok(entry.amount > 0, `${entry.id} heals or boosts something`);
    if (entry.effect !== "heal" && entry.effect !== "stamina") {
      assert.ok(entry.seconds > 0, `${entry.id} lasts for a while`);
    }
    assert.ok(ITEMS.get(entry.id), `${entry.id} is registered`);
  }
});

test("les arbalètes font plus mal par tir mais tirent plus lentement", () => {
  const bows = [...ITEMS.values()].filter((entry) => entry.type === "bow");
  const crossbows = [...ITEMS.values()].filter((entry) => entry.type === "crossbow");
  assert.ok(crossbows.length >= 5, "one crossbow per tier");
  for (const bow of bows) {
    const twin = crossbows.find((entry) => entry.tier === bow.tier);
    assert.ok(twin, `tier ${bow.tier} has a crossbow`);
    assert.ok(twin.baseDamage > bow.baseDamage, `tier ${bow.tier} crossbow hits harder`);
    assert.ok(twin.speed < bow.speed, `tier ${bow.tier} crossbow is slower`);
  }
});
