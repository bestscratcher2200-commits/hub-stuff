import { getArcaneRightInfo, getArcaneSpLines } from "./arcane.js";
import { playerMana, getManaBarStr } from "./state.js";

export function buildBrandUI(manaPercent, spLines) {
  const onlineCount = api.getPlayerIds().length;
  const barStr = getManaBarStr(manaPercent);
  const manaColor = manaPercent > 25 ? "cyan" : "pink";
  const fontSize = "0.8em";

  return [
    { str: "Corrupted Isles\n", style: { fontWeight: "700", color: "orange", fontSize: "1.1em" } },
    { str: "Version: 1.04.4", style: { fontWeight: "600", color: "#FCBE7C", fontSize: "0.7em" } },
    { str: "\nFounded By C0NVICT", style: { fontWeight: "650", color: "#FCBE7C", fontSize: "0.7em" } },
    { str: "\nPlayers Online: " + String(onlineCount) + "\n\n", style: { color: "#FCBE7C", fontWeight: "600", fontSize: "0.75em" } },
    { icon: "fire", style: { color: "#00ffff", fontSize: "0.8em" } },
    { str: " Weapon Regen:\n", style: { color: "#00ffff", fontWeight: "bold", fontSize: "0.8em" } },
    { str: barStr + " " + Math.floor(manaPercent) + "%\n\n", style: { color: manaColor, fontSize } },
    ...(spLines || []),
    { icon: "fa-door-open", style: { color: "lime", fontSize: "0.8em" } },
    { str: " Other Games:\n", style: { fontWeight: "999", color: "lime", fontSize } },
    { str: "F1 Lap Time - C0NVICT\n", style: { fontWeight: "750", color: "gray", fontSize: "0.6em" } },
    { str: "Block Pirates - K4miNoK4mi\n", style: { fontWeight: "750", color: "lightgreen", fontSize: "0.6em" } },
    { str: "Birchwood-City - CROSPIE_XD\n", style: { fontWeight: "750", color: "lightgreen", fontSize: "0.6em" } },
    { str: "CS2 - Kinetix_", style: { fontWeight: "750", color: "gray", fontSize: "0.6em" } }
  ];
}

// Tips et composition de l'interface player.
export const TIPS = [
    "[Tips]: Bins are found throughout the map, right click them to delete items you don't want.",
  "[Tips]: Join the discord server at .gg/DgMzEAmm4y to be a part of the Moblands social community. (The link occaisionally bugs so im sorry if it doesn't work).",
    "[Tips]: Defeat a dragon on the dragon island for a 10% chance in getting your own as a pet!",
     "[Tips]: Unlock crates using coins; they are found on the island at spawn - you need 1 more coin than asked to buy a key.",
     "[Tips]: You can despawn your pet by clicking a code nearby the selling armour and crate areas.",
  "[Tips]: Your aura dissapears when you leave, so make sure you keep your wool to re-equip it.",
  "[Tips]: Craft guns using coins dropped by hostile mobs. They are also found in crates!",
  "[Tips]: You can change your nametag status to afk or do not disturb mode using AutoText, type /help for more.",
  "[Tips]: Owner is C0NVICT - He has one alt (Killford). If someone claims to be him, check the username",
     "[Tips]: Pets can die, just respawn it using the flute again if that happens.",
  "[Tips]: Craft wool using Artisan Benches (these are ONLY found in the 'Equip Auras' section).",
  "[Tips]: Redeem coins by selling your items. (Not all items can be sold)",
     "[Tips]: Increase your level seen in chat by killing mobs.",
  "[Tips]: Crafting tables are found on every island.",
  "[Tips]: Co-Owners include: _OcLw_, K4miNoK4mi, Ocelote & Tridentify.",
  "[Tips]: You can't damage other players. This is a PvE gamemode.",
  "[Tips]: Please let me know if the game needs any improvements. If you missed it my bloxd username is: C0NVICT.",
  "[Tips]: Armour Is Found In Crates.",
  "[Tips]: Enchant your gear on the enchantment island :P",
  "[Tips]: Craft potions with gold coins using potion tables.",
  "[Tips]: If a player has the Frequent Joiner rank, they have notified the owner or devs that they join regularly with conclusive evidence.",
  "[Tips]: Press b (PC) or the shopping kart icon (MOBILE/IPAD) to discover keys to different dimensions (theres only one so far :P)",
  "[Tips]: Want a faster boat? Craft a Speedboat with 60 Gold Coins.",
  "[Tips]: Press g to view the amount of kills or deaths you or other bloxd players have made during the session.",
  "[Tips]: Feel like you had better stuff in another lobby? Progress is saved per lobby in this game.",
      "[Tips]: An elemental weapon trainer is found on a secret island."
];

const MAX_UI_ITEMS = 200;
const MAX_UI_CHARS = 8000;
const lastUiHash = {};

const safeRightInfo = (pId, brandUI, questUI) => {
  const arcaneUI = getArcaneRightInfo(pId);
  if (arcaneUI) {
    let arcaneJson = "";
    try { arcaneJson = JSON.stringify(arcaneUI); } catch (e) { return; }
    if (lastUiHash[pId] !== arcaneJson) {
      try {
        api.setClientOption(pId, "RightInfoText", arcaneUI);
        lastUiHash[pId] = arcaneJson;
      } catch (e) {}
    }
    return;
  }
  const brand = Array.isArray(brandUI) ? brandUI.slice(0, MAX_UI_ITEMS) : [];
  const quest = Array.isArray(questUI) ? questUI.slice(0, MAX_UI_ITEMS) : [];
  let ui = quest.length > 0 ? brand.concat([{ str: "\n\n" }]).concat(quest) : brand;
  let json = "";
  try {
    json = JSON.stringify(ui);
  } catch (e) {
    return;
  }
  if (json.length > MAX_UI_CHARS) {
    ui = brand;
    json = JSON.stringify(ui);
    if (json.length > MAX_UI_CHARS) return;
  }
  if (lastUiHash[pId] === json) return;
  try {
    api.setClientOption(pId, "RightInfoText", ui);
    lastUiHash[pId] = json;
  } catch (e) {
    if (ui !== brand) {
      try {
        api.setClientOption(pId, "RightInfoText", brand);
        lastUiHash[pId] = JSON.stringify(brand);
      } catch (e2) {}
    }
  }
};

export function clearPlayerUI(playerId) {
  delete lastUiHash[playerId];
}

export function refreshPlayerUI(playerId, questUI = []) {
  let brandUI = [];
  try {
    brandUI = buildBrandUI(playerMana[playerId], getArcaneSpLines(playerId)) || [];
  } catch (e) {}
  safeRightInfo(playerId, brandUI, questUI);
}
