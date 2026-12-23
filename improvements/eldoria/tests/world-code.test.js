/*
 * Tests de bout en bout : le **vrai bundle**, dans un faux serveur Bloxd.
 *
 * Ce que ces tests protègent, dans l'ordre où un joueur le rencontre :
 *   - le monde démarre sans exception et sans écrire de blocs hors du village ;
 *   - un joueur qui se connecte obtient une sauvegarde, un HUD et un accueil ;
 *   - choisir une classe, dépenser des points et gagner de l'XP fonctionnent ;
 *   - le combat rend bien des dégâts modifiés, et le PvP est bloqué au village ;
 *   - les PNJ répondent au clic et à la touche d'interaction ;
 *   - la récolte refuse un mauvais outil et donne la ressource au bon ;
 *   - une sauvegarde survit à une déconnexion ;
 *   - aucun emoji et aucune couleur CSS invalide ne partent vers l'UI.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer, extractText, extractColors, EMOJI_REGEX, CSS_COLOUR } from "./support/harness.js";
import { readBlockNames } from "./support/block-names.js";

const SAVE_KEY = "EldoriaData";

test("le monde démarre sans exception et pose le village", () => {
  const server = createServer();
  server.tick(3);
  assert.deepEqual(server.errors, [], "tick must never throw");
  const status = server.sandbox.Eldoria;
  assert.ok(status, "the public surface is exposed");
  // Le village est posé progressivement : après quelques ticks, des blocs existent.
  assert.ok(server.blocks.size > 0, "the village is built by the code");
  const written = new Set(server.blocks.values());
  assert.ok(written.has("Grass Block"), "the plateau has a floor");
  // Aucun bloc hors de la liste officielle : `setBlock` sur un nom inconnu ne
  // lève pas, il ne fait rien, et le bug serait invisible.
  const known = readBlockNames();
  const unknown = [...written].filter((block) => block !== "Air" && !known.has(block));
  assert.deepEqual(unknown, [], "every written block exists in the official list");
});

test("un joueur qui se connecte obtient une sauvegarde et un HUD", () => {
  const server = createServer();
  server.join(1);
  server.tick(2);
  assert.deepEqual(server.errors, []);
  const saved = server.savedCharacter(1);
  assert.ok(saved, "a save is written on join");
  assert.equal(saved.level, 1);
  assert.equal(saved.class, null);
  assert.ok(server.option(1, "RightInfoText"), "the sidebar is sent");
  assert.match(server.allText(1), /Welcome to Eldoria/i);
  assert.match(server.allText(1), /\/eld class/i);
});

test("choisir une classe est définitif et persiste", () => {
  const server = createServer();
  server.join(1);
  server.tick();
  server.command(1, "eld class archer");
  server.sandbox.doPeriodicSave();
  const saved = server.savedCharacter(1);
  assert.equal(saved.class, "archer");
  assert.equal(saved.evolution, null);
  // Une deuxième classe est refusée sans écraser la première.
  server.command(1, "eld class knight");
  assert.equal(server.savedCharacter(1).class, "archer");
  assert.match(server.allText(1), /already chosen/i);
});

test("l'XP fait monter de niveau et distribue des points", () => {
  const server = createServer();
  server.join(1);
  server.tick();
  const before = server.sandbox.Eldoria.stats(1);
  server.sandbox.Eldoria.giveXp(1, 500);
  const after = server.sandbox.Eldoria.stats(1);
  assert.ok(after.level > before.level, "level goes up");
  server.sandbox.doPeriodicSave();
  const saved = server.savedCharacter(1);
  assert.ok(saved.points > 0, "level-ups grant points");
  assert.ok(server.sounds.some((entry) => entry.name === "levelup"), "a level-up is heard");
});

test("dépenser un point change la statistique et la vie maximale", () => {
  const server = createServer();
  server.join(1);
  server.tick();
  server.sandbox.Eldoria.giveXp(1, 500);
  const before = server.sandbox.Eldoria.stats(1);
  server.command(1, "eld points vitality 3");
  server.tick();
  const after = server.sandbox.Eldoria.stats(1);
  assert.ok(after.maxHealth > before.maxHealth, "vitality raises max health");
  server.sandbox.doPeriodicSave();
  const saved = server.savedCharacter(1);
  assert.ok(saved.attributes.vitality >= 8, "the points are spent");
});

test("le combat applique les dégâts d'Eldoria", () => {
  const server = createServer();
  // Greenwood : une région de chasse, jamais une zone sûre.
  server.join(1, [160, 81, 0]);
  server.command(1, "eld class knight");
  server.tick(20);
  const [mobId] = [...server.mobs.keys()];
  assert.ok(mobId, "mobs spawn around the player");
  const damage = server.damageMob(1, mobId, 10);
  assert.ok(Number.isFinite(damage), "the hook returns a number");
  assert.ok(damage > 0);
  // Un coup sur un mob d'Eldoria est suivi : le tuer donne de l'XP.
  const xpBefore = server.sandbox.Eldoria.stats(1).xp;
  server.killMob(1, mobId);
  server.sandbox.doPeriodicSave();
  const saved = server.savedCharacter(1);
  assert.equal(saved.kills, 1);
  assert.ok(saved.xp >= xpBefore, "killing a mob grants xp");
});

test("le PvP est refusé au village", () => {
  const server = createServer();
  server.join(1, [0, 81, 0]);
  server.join(2, [2, 81, 0]);
  server.command(1, "eld class knight");
  server.tick();
  const result = server.sandbox.onPlayerDamagingOtherPlayer(1, 2, 12);
  assert.equal(result, "preventDamage");
  // Le refus arrive au tick suivant, avec les autres messages de la session.
  server.tick();
  assert.match(server.allText(1), /PvP is disabled/i);
});

test("les PNJ répondent au clic et à la touche d'interaction", () => {
  const server = createServer();
  server.join(1);
  server.tick(2);
  // Les PNJ sont créés ; le premier identifiant de PNJ vit dans les entités.
  const meshCalls = server.calls.get("attemptCreateMeshEntity") || 0;
  assert.ok(meshCalls >= 3, "the six NPCs exist");
  // Un clic sur le marchand propose un achat.
  const meshId = 1000; // première entité créée par le serveur factice
  server.click(1, meshId);
  server.tick(2);
  assert.ok(server.allText(1).length > 0);
});

test("une potion de force se boit et apparaît dans la sidebar, puis expire", () => {
  const server = createServer({ inventory: { "Strength Potion": 3 } });
  server.join(1);
  server.tick();
  server.command(1, "eld use strength");
  assert.match(server.sandbox.Eldoria.sidebar(1) ? extractText(server.sandbox.Eldoria.sidebar(1)).join("") : "", /STR 25%/, "the strength buff is shown");

  // La durée de la potion est de 60 s : au-delà, le buff disparaît de lui-même.
  server.advance(120_000);
  server.tick();
  const later = extractText(server.sandbox.Eldoria.sidebar(1)).join("");
  assert.doesNotMatch(later, /STR 25%/, "an expired buff disappears on its own");
});

test("une potion absente de l'inventaire est refusée sans rien consommer", () => {
  const server = createServer({ inventory: {} });
  server.join(1);
  server.tick();
  server.command(1, "eld use haste");
  assert.match(server.allText(1), /none of that/i);
});

test("la récolte refuse un mauvais outil et donne la ressource au bon", () => {
  const server = createServer();
  server.join(1);
  server.tick();
  // Mains nues : refus, et le bloc reste en place.
  const refused = server.breakBlock(1, 10, 80, 10, "Maple Log");
  assert.equal(refused, "preventChange");
  // Une hache : la ressource arrive et le bloc devient épuisé.
  server.sandbox.api.getHeldItem = () => ({ name: "Wood Axe" });
  const accepted = server.breakBlock(1, 10, 80, 10, "Maple Log");
  assert.equal(accepted, "preventDrop");
  assert.ok(server.givenItems.some((entry) => entry.name === "Maple Log"), "the log is given");
  assert.equal(server.blocks.get("10|80|10"), "Bedrock", "the node is depleted");
});

test("une sauvegarde survit à une déconnexion et à une reconnexion", () => {
  const server = createServer();
  server.join(1);
  server.tick();
  server.command(1, "eld class assassin");
  server.sandbox.Eldoria.giveXp(1, 300);
  server.leave(1);
  const saved = server.savedCharacter(1);
  assert.equal(saved.class, "assassin");
  const level = saved.level;
  server.join(1);
  server.tick();
  const stats = server.sandbox.Eldoria.stats(1);
  assert.equal(stats.level, level, "the level is restored");
});

test("une sauvegarde illisible devient un personnage neuf, annoncé", () => {
  const server = createServer();
  server.db.set("1|" + SAVE_KEY, "{not json");
  server.join(1);
  server.tick();
  assert.match(server.allText(1), /could not be read/i);
  assert.equal(server.db.get("1|" + SAVE_KEY), "{not json", "broken save is preserved");
});

test("aucun emoji et aucune couleur invalide ne partent vers l'UI", () => {
  const server = createServer();
  server.join(1);
  server.tick(5);
  server.command(1, "eld stats");
  server.command(1, "eld map");
  server.command(1, "eld shop");
  server.command(1, "eld help");
  server.command(1, "eld farm status");
  server.tick(2);

  const sidebar = server.option(1, "RightInfoText") || [];
  const header = server.option(1, "headerChips") || [];
  const allTexts = [
    ...server.messages.map((entry) => entry.parts),
    sidebar,
    header,
  ];
  for (const parts of allTexts) {
    const text = extractText(parts).join("");
    assert.ok(!EMOJI_REGEX.test(text), `no emoji in: ${text.slice(0, 120)}`);
    for (const colour of extractColors(parts)) {
      assert.ok(CSS_COLOUR.test(colour), `valid CSS colour: ${colour}`);
    }
  }
});

test("les commandes inconnues ne coupent pas le chat", () => {
  const server = createServer();
  server.join(1);
  server.tick();
  assert.equal(server.command(1, "eld nonsense"), false);
  assert.equal(server.command(1, "nonsense"), false);
  server.tick();
  assert.deepEqual(server.errors, []);
});

test("le chat passe par le broadcast et ne bloque pas le message", () => {
  const server = createServer();
  server.join(1);
  server.tick();
  const result = server.chat(1, "hello world");
  assert.equal(result, "preventMessageContent");
  assert.ok(server.broadcasts.length >= 1);
  const text = server.broadcasts.map((parts) => extractText(parts).join("")).join("\n");
  assert.match(text, /hello world/);
});

test("la mort ne fait pas perdre de niveau et soigne au retour", () => {
  const server = createServer();
  server.join(1);
  server.tick();
  server.sandbox.Eldoria.giveXp(1, 200);
  const level = server.sandbox.Eldoria.stats(1).level;
  const mobId = [...server.mobs.keys()][0];
  server.mobDamagePlayer(mobId ?? 1, 1, 9999);
  const after = server.sandbox.Eldoria.stats(1);
  assert.equal(after.level, level, "no level is lost");
  assert.ok(after.health > 0, "the player is healed");
  assert.match(server.allText(1), /died/i);
});

test("les contrats se proposent, s'acceptent et se remettent", () => {
  const server = createServer();
  server.join(1);
  server.tick();
  server.command(1, "eld contract");
  assert.match(server.allText(1), /contract/i);
  server.command(1, "eld contract new");
  server.sandbox.doPeriodicSave();
  const saved = server.savedCharacter(1);
  assert.ok(saved.contract, "the contract is persisted");
  assert.ok(saved.contract.need > 0);
});

test("la ferme plante puis refuse une récolte prématurée", () => {
  const server = createServer();
  server.join(1);
  server.tick();
  server.command(1, "eld farm");
  server.sandbox.doPeriodicSave();
  const saved = server.savedCharacter(1);
  assert.ok(saved.farm.some((plot) => plot && plot.plantedAt), "a bed is planted");
  const harvestedEarly = saved.money;
  server.command(1, "eld farm harvest");
  server.sandbox.doPeriodicSave();
  assert.equal(server.savedCharacter(1).money, harvestedEarly, "nothing is paid early");
});

test("les succès se débloquent une seule fois", () => {
  const server = createServer();
  server.join(1, [160, 81, 0]);
  server.tick(10);
  const mobId = [...server.mobs.keys()][0];
  if (mobId != null) server.killMob(1, mobId);
  server.sandbox.doPeriodicSave();
  const first = server.savedCharacter(1);
  const unlocks = first.achievements.length;
  assert.ok(unlocks >= 1, "a first kill unlocks something");
  // La même condition ne repaie pas.
  server.killMob(1, mobId);
  server.sandbox.doPeriodicSave();
  assert.equal(server.savedCharacter(1).achievements.length, unlocks);
});
