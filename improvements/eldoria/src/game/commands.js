/*
 * Commandes joueur : `/eld ...` (roadmap 12.2 à 12.8 côté texte).
 *
 * Une seule table de commandes, un seul routeur, et des réponses courtes. Chaque
 * commande est enveloppée : une erreur devient un message, jamais une exception
 * qui remonterait dans `playerCommand`.
 */

import { ATTRIBUTES, ATTRIBUTE_INFO, GAME, LEVELING, PALETTE } from "../config.js";
import { CLASSES } from "../data/classes.js";
import { getItem, ITEMS, RARITY_BY_ID } from "../data/items.js";
import { REGIONS } from "../data/regions.js";
import { ACHIEVEMENTS } from "../data/quests.js";
import { allRecipes } from "../data/recipes.js";
import { bold, fitTextStyling, icon, t, BUDGET_MESSAGE } from "../utils/text.js";
import { formatNumber, shortNumber } from "../utils/format.js";
import { hasApi, isAdmin, isOwner, reportError } from "../utils/safe.js";
import { freeSlots, equipItem } from "../core/inventory.js";
import { markDirty, recomputeStats } from "./session.js";
import {
  addXp,
  assignAttribute,
  evolutionList,
  selectClass,
  selectEvolution,
  progressSummary,
  upgradeSkillFor,
} from "./progressionService.js";
import { buyItem, sellStack, craftItem, shopStock, upgradeEquipment } from "./economyService.js";
import { farmStatus, plantAll, harvestAll, useConsumable } from "./farmService.js";
import { offerLines, rerollContract, handInContract, acceptContract, contractState } from "./contractService.js";
import { regionBoard, teleportHome, teleportToRegion } from "./worldService.js";
import { ownerCommands } from "./admin.js";
import { notify } from "./hud.js";

/** Envoie un bloc de texte au joueur, borné. */
function say(playerId, parts) {
  if (!hasApi("sendMessage")) return;
  try {
    api.sendMessage(playerId, fitTextStyling(parts, BUDGET_MESSAGE));
  } catch (error) {
    reportError("command:say", error);
  }
}

/** Aide : trois pages, pas une liste de cinquante lignes. */
const HELP_PAGES = {
  core: [
    ["stats", "Your character sheet"],
    ["points", "Spend stat points"],
    ["class", "Choose your class (once)"],
    ["evolve", "Choose an evolution at level 30"],
    ["skill", "Spend a skill point"],
    ["map", "Regions, levels and danger"],
    ["home", "Return to the village"],
  ],
  world: [
    ["contract", "Current contract"],
    ["contract new", "Ask for a new contract"],
    ["contract replace", "Swap the contract for coins"],
    ["farm", "Plant or harvest"],
    ["farm status", "Check your beds"],
    ["use", "Use a potion or food"],
  ],
  gear: [
    ["shop", "What the merchant sells"],
    ["buy", "Buy an item"],
    ["sell", "Sell an item"],
    ["craft", "Craft an item"],
    ["recipes", "Everything you can craft"],
    ["equip", "Equip from your bag"],
    ["upgrade", "Raise a piece's rarity"],
  ],
};

function help(playerId, args) {
  const page = String(args[0] || "core").toLowerCase();
  const entries = HELP_PAGES[page] || HELP_PAGES.core;
  const parts = [
    bold(`${GAME.title} commands`, PALETTE.brandStrong),
    t(`  (page ${page})`, PALETTE.soft),
  ];
  for (const [command, description] of entries) {
    parts.push(t(`\n/eld ${command}`, PALETTE.brandStrong), t(` - ${description}`, PALETTE.soft));
  }
  parts.push(t("\nPages: core, world, gear. Every command also works without /eld.", PALETTE.divider, { fontSize: "11px" }));
  say(playerId, parts);
}

function stats(playerId, session) {
  const summary = progressSummary(session);
  const progress = summary.progress;
  const region = session.lastPosition ? session.region : "unknown";
  say(playerId, [
    bold(summary.className, PALETTE.brandStrong),
    summary.evolutionName ? t(` -> ${summary.evolutionName}`, PALETTE.text) : t("", PALETTE.text),
    t(`  Level ${progress.level}`, PALETTE.text),
    t(progress.capped ? " (max)" : `  ${shortNumber(progress.xp)}/${shortNumber(progress.need)} xp`, PALETTE.soft),
    t(`\nHP ${session.vitals.health}/${session.vitals.maxHealth}  STA ${session.vitals.stamina}/${session.vitals.maxStamina}`, PALETTE.soft),
    t(`\n${summary.attributes.join("  ")}`, PALETTE.text),
    t(`\nPassive: ${summary.passive || "none"}`, PALETTE.soft),
    t(`\nMoney ${formatNumber(session.character.money)}  Points ${session.character.points}  Skill ${session.character.skillPoints}`, PALETTE.money),
    t(`\nKills ${session.character.kills}  Deaths ${session.character.deaths}  Contracts ${session.character.questsDone}`, PALETTE.soft),
    t(`\nRegion: ${region}  Bag ${freeSlots(session.character.inventory)} free`, PALETTE.soft),
  ]);
}

function points(playerId, session, args) {
  const attribute = String(args[0] || "").toLowerCase();
  const amount = Math.max(1, Math.min(50, Number(args[1]) || 1));
  if (!attribute) {
    return say(playerId, [
      bold(`${session.character.points} points available`, PALETTE.brandStrong),
      t("\n/eld points strength 3, /eld points vitality 5 ...", PALETTE.soft),
      t(`\n${ATTRIBUTES.map((key) => `${ATTRIBUTE_INFO[key].label} ${session.character.attributes[key]}`).join("  ")}`, PALETTE.text),
    ]);
  }
  const result = assignAttribute(playerId, session, attribute, amount);
  say(playerId, [result.ok ? bold(`+${result.amount} ${ATTRIBUTE_INFO[result.attribute].label}`, ATTRIBUTE_INFO[result.attribute].colour) : t(result.message, PALETTE.warn)]);
}

function classCommand(playerId, session, args) {
  if (!args.length) {
    const profile = session.profile;
    return say(playerId, [
      bold(profile ? `Class: ${profile.class.name}` : "No class yet", PALETTE.brandStrong),
      t("\n/eld class knight | archer | assassin", PALETTE.soft),
      t(`\n${CLASSES.map((entry) => `${entry.name} (${entry.id})`).join("  ")}`, PALETTE.text),
    ]);
  }
  const result = selectClass(playerId, session, args[0]);
  if (!result.ok) say(playerId, [t(result.message, PALETTE.warn)]);
}

function evolveCommand(playerId, session, args) {
  if (!args.length) {
    const list = evolutionList(session.character);
    if (!list.length) return say(playerId, [t("Choose a class first.", PALETTE.warn)]);
    return say(playerId, [
      bold("Evolutions", PALETTE.brandStrong),
      ...list.map((entry) => t(`\n${entry.unlocked ? "" : "locked "}${entry.name} (${entry.id})${entry.active ? " *" : ""} - ${entry.blurb}`, entry.active ? PALETTE.success : PALETTE.soft)),
    ]);
  }
  const result = selectEvolution(playerId, session, args[0]);
  if (!result.ok) say(playerId, [t(result.message, PALETTE.warn)]);
}

function skillCommand(playerId, session, args) {
  const profile = session.profile;
  if (!profile) return say(playerId, [t("Choose a class first.", PALETTE.warn)]);
  const skillId = String(args[0] || profile.skill.id);
  const result = upgradeSkillFor(playerId, session, skillId);
  if (!result.ok) say(playerId, [t(result.message, PALETTE.warn)]);
}

function mapCommand(playerId, session) {
  const board = regionBoard(session);
  say(playerId, [
    bold("Eldoria", PALETTE.brandStrong),
    ...board.map((entry) => t(
      `\n${entry.current ? ">" : " "} ${entry.name}  Lv ${entry.levels}${entry.pvp ? "  PvP" : ""}${entry.visited ? "" : "  (unvisited)"}`,
      entry.current ? PALETTE.brandStrong : entry.safe ? PALETTE.success : entry.pvp ? PALETTE.warn : PALETTE.text,
    )),
    t("\n/eld home to return to the village.", PALETTE.soft),
  ]);
}

function shopCommand(playerId, session) {
  const stock = shopStock();
  say(playerId, [
    bold("Merchant", PALETTE.brandStrong),
    t(`  You have ${formatNumber(session.character.money)} coins.`, PALETTE.money),
    ...stock.slice(0, 10).map((entry) => t(`\n${entry.name} - ${entry.price} (/eld buy ${entry.id})`, PALETTE.text)),
    t("\n/eld buy <item> [amount] - /eld sell <item> [amount]", PALETTE.soft),
  ]);
}

function buyCommand(playerId, session, args) {
  if (!args.length) return shopCommand(playerId, session);
  const query = String(args[0]).toLowerCase();
  const entry = [...ITEMS.values()].find((item) => item.id === query)
    || [...ITEMS.values()].find((item) => item.name.toLowerCase().replace(/\s+/g, "_") === query)
    || [...ITEMS.values()].find((item) => item.name.toLowerCase().includes(query));
  if (!entry) return say(playerId, [t("Unknown item.", PALETTE.warn)]);
  const result = buyItem(playerId, session, entry.id, Number(args[1]) || 1);
  if (!result.ok) say(playerId, [t(result.message, PALETTE.warn)]);
  else say(playerId, [bold(`${entry.name}`, PALETTE.brandStrong), t(` bought for ${result.total} coins.`, PALETTE.soft)]);
}

function sellCommand(playerId, session, args) {
  if (!args.length) {
    const list = session.character.inventory.slice(0, 10);
    return say(playerId, [
      bold("Your bag", PALETTE.brandStrong),
      ...list.map((stack) => {
        const entry = getItem(stack.id);
        return t(`\n${entry ? entry.name : stack.id} x${stack.amount}`, PALETTE.text);
      }),
      t("\n/eld sell <item> [amount]", PALETTE.soft),
    ]);
  }
  const query = String(args[0]).toLowerCase();
  const stack = session.character.inventory.find((entry) => {
    const item = getItem(entry.id);
    return entry.id === query || (item && item.name.toLowerCase().replace(/\s+/g, "_") === query);
  });
  if (!stack) return say(playerId, [t("You do not have that.", PALETTE.warn)]);
  const result = sellStack(playerId, session, stack.id, Number(args[1]) || 1);
  if (!result.ok) say(playerId, [t(result.message, PALETTE.warn)]);
}

function craftCommand(playerId, session, args) {
  if (!args.length) {
    const recipes = allRecipes(ITEMS).filter((recipe) => recipe.kind === "craft").slice(0, 12);
    return say(playerId, [
      bold("Recipes", PALETTE.brandStrong),
      ...recipes.map((recipe) => t(`\n${recipe.name} - ${recipe.requires.map((r) => `${r.amount}x ${r.item}`).join(", ")} (/eld craft ${recipe.id})`, PALETTE.text)),
    ]);
  }
  const result = craftItem(playerId, session, String(args[0]));
  if (!result.ok) say(playerId, [t(result.message, PALETTE.warn)]);
}

function equipCommand(playerId, session, args) {
  const query = String(args[0] || "").toLowerCase();
  if (!query) return say(playerId, [t("/eld equip <item>", PALETTE.soft)]);
  const stack = session.character.inventory.find((entry) => {
    const item = getItem(entry.id);
    return entry.id === query || (item && item.name.toLowerCase().replace(/\s+/g, "_") === query);
  });
  if (!stack) return say(playerId, [t("Not in your bag.", PALETTE.warn)]);
  const entry = getItem(stack.id);
  const slot = entry.kind === "weapon" ? "weapon" : entry.kind === "armor" ? entry.slot : null;
  if (!slot) return say(playerId, [t("You cannot equip that.", PALETTE.warn)]);
  if (entry.class && session.character.class && entry.class !== session.character.class) {
    return say(playerId, [t(`That weapon belongs to the ${entry.class} path.`, PALETTE.warn)]);
  }
  // Une seule règle d'échange : celle du module d'inventaire.
  const result = equipItem(session.character, stack, slot);
  if (!result.ok) return say(playerId, [t("Could not equip that.", PALETTE.warn)]);
  recomputeStats(session);
  markDirty(session);
  say(playerId, [bold(`${entry.name}`, PALETTE.brandStrong), t(` equipped.`, PALETTE.soft)]);
}

function upgradeCommand(playerId, session, args) {
  const slot = String(args[0] || "").toLowerCase();
  if (!slot) return say(playerId, [t("/eld upgrade <helmet|chest|legs|boots|weapon>", PALETTE.soft)]);
  const result = upgradeEquipment(session, slot);
  if (!result.ok) say(playerId, [t(result.message, PALETTE.warn)]);
}

function contractCommand(playerId, session, args) {
  const action = String(args[0] || "").toLowerCase();
  if (action === "replace" || action === "reroll") {
    const result = rerollContract(playerId, session);
    if (!result.ok) say(playerId, [t(result.message, PALETTE.warn)]);
    else say(playerId, [bold("New offer: ", PALETTE.brandStrong), ...offerLines(session)]);
    return;
  }
  if (action === "hand" || action === "turn") {
    const result = handInContract(playerId, session);
    if (!result.ok) say(playerId, [t(result.message, PALETTE.warn)]);
    return;
  }
  const contract = session.character.contract;
  if (!contract) {
    return say(playerId, [bold("Available contract", PALETTE.brandStrong), ...offerLines(session), t("\n/eld contract new to accept it.", PALETTE.soft)]);
  }
  const state = contractState(session);
  say(playerId, [
    bold(contract.title, PALETTE.brandStrong),
    t(`  ${state.done}/${state.need} ${contract.targetLabel || ""}`, PALETTE.text),
    t(`  Reward ${contract.rewardMoney} coins, ${contract.rewardXp} xp`, PALETTE.soft),
  ]);
}

function contractNew(playerId, session) {
  const offer = acceptContract(playerId, session);
  say(playerId, [bold("Accepted: ", PALETTE.success), t(offer.summary, PALETTE.text)]);
}

function farmCommand(playerId, session, args) {
  const action = String(args[0] || "").toLowerCase();
  if (action === "status") {
    const status = farmStatus(session);
    return say(playerId, [
      bold("Fields", PALETTE.brandStrong),
      ...status.map((plot) => t(`\nBed ${plot.index + 1}: ${plot.crop.label} - ${plot.state === "ready" ? "ready" : plot.state === "growing" ? plot.remainingLabel : "empty"}`, plot.state === "ready" ? PALETTE.success : PALETTE.soft)),
    ]);
  }
  if (action === "harvest") {
    harvestAll(playerId, session);
    return;
  }
  plantAll(playerId, session);
  harvestAll(playerId, session);
}

function useCommand(playerId, session, args) {
  const query = String(args[0] || "").toLowerCase();
  const entry = [...ITEMS.values()].find((item) => item.kind === "consumable" && (item.id === query || item.name.toLowerCase().includes(query)));
  if (!entry) return say(playerId, [t("Unknown consumable.", PALETTE.warn)]);
  const result = useConsumable(playerId, session, entry.id);
  if (!result.ok) say(playerId, [t(result.message, PALETTE.warn)]);
}

function achievementsCommand(playerId, session) {
  const unlocked = new Set(session.character.achievements);
  say(playerId, [
    bold(`Achievements ${unlocked.size}/${ACHIEVEMENTS.length}`, PALETTE.brandStrong),
    ...ACHIEVEMENTS.filter((entry) => unlocked.has(entry.id)).slice(0, 8).map((entry) => t(`\n${entry.name} - ${entry.description}`, PALETTE.success)),
  ]);
}

/* ---------------------------------------------------------------- routeur --- */

const TABLE = {
  help: (playerId, session, args) => help(playerId, args),
  stats: stats,
  points: points,
  class: classCommand,
  evolve: evolveCommand,
  skill: skillCommand,
  map: mapCommand,
  home: (playerId, session) => { teleportHome(playerId, session); },
  shop: shopCommand,
  buy: buyCommand,
  sell: sellCommand,
  craft: craftCommand,
  recipes: craftCommand,
  equip: equipCommand,
  upgrade: upgradeCommand,
  contract: contractCommand,
  farm: farmCommand,
  use: useCommand,
  achievements: achievementsCommand,
};

/**
 * Exécute une commande. `returns` `true` si la commande était connue.
 * Tout est enveloppé : une commande fautive ne coupe pas le chat du joueur.
 */
export function runCommand(playerId, session, rawCommand) {
  const input = String(rawCommand || "").trim().replace(/^\//, "");
  if (!input) return false;
  const words = input.split(/\s+/).filter(Boolean);
  const command = words.shift().toLowerCase().replace(/^eld$/, "");
  let name = command;
  let args = words;

  // `/eld <command>` : le préfixe a déjà été retiré par l'appelant.
  if (command === "" && words.length) {
    name = words.shift().toLowerCase();
  }

  if (name === "contract" && args[0] && args[0].toLowerCase() === "new") {
    contractNew(playerId, session);
    return true;
  }
  if (name === "eld") return false;

  if (isOwner(playerId, GAME.ownerName) || isAdmin(playerId, GAME.admins)) {
    const handled = ownerCommands(playerId, session, name, args, { say });
    if (handled) return true;
  }

  const handler = TABLE[name];
  if (!handler) return false;
  try {
    handler(playerId, session, args);
  } catch (error) {
    reportError("command:" + name, error);
    notify(session, [t("That command failed. The error was logged.", PALETTE.error)]);
  }
  return true;
}

/** Construit la liste des commandes pour l'auto-complétion du chat. */
export function commandNames() {
  return Object.keys(TABLE).sort();
}
