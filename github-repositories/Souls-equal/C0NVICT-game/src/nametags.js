import { FREQUENT_JOINERS, DEVELOPERS, TESTERS } from "./constants.js";
import { playerColors } from "./state.js";
import { getLevel } from "./leveling.js";

const STATUS = {
  online: { str: "🟢Online", color: "springgreen" },
  afk: { str: "🔵AFK", color: "skyblue" },
  dnd: { str: "🔴Do Not Disturb", color: "red" }
};

function pickRole(name) {
  if (DEVELOPERS.has(name)) return { icon: "Damage", color: "red" };
  if (TESTERS.has(name)) return { icon: "Magmasteel Sword", color: "orange" };
  if (FREQUENT_JOINERS.has(name)) return { icon: "star", color: "#FF80FF" };
  return null;
}

function buildContent(name, role, withIcon) {
  if (!role) return [{ str: name, style: { color: "white" } }];
  const content = [];
  if (withIcon) content.push({ icon: role.icon, style: { color: role.color } });
  content.push({ str: (withIcon ? " " : "") + name, style: { color: role.color } });
  return content;
}

export function setNameTag(playerId, status = "online") {
  const name = api.getEntityName(playerId);
  const role = pickRole(name);
  const stat = STATUS[status] || STATUS.online;

  let coins = 0;
  try {
    coins = api.getInventoryItemAmount(playerId, "Gold Coin") || 0;
  } catch (e) {}

  const subtitle = [
    { str: "🪙" + coins + " Coins", style: { color: "gold" } },
    { str: " | ", style: { color: "white" } },
    { str: stat.str, style: { color: stat.color } }
  ];

  const attempts = [
    { content: buildContent(name, role, true), subtitle },
    { content: buildContent(name, role, false), subtitle },
    { content: [{ str: name, style: { color: "white" } }], subtitle: [{ str: stat.str, style: { color: stat.color } }] }
  ];

  for (let i = 0; i < attempts.length; i++) {
    try {
      api.setTargetedPlayerSettingForEveryone(playerId, "nameTagInfo", {
        content: attempts[i].content,
        subtitle: attempts[i].subtitle,
        backgroundColor: "black",
        subtitleBackgroundColor: "black"
      }, true);
      return;
    } catch (e) {}
  }
}

export function announceJoin(playerId) {
  const name = api.getEntityName(playerId);
  const isDev = DEVELOPERS.has(name);
  const isTester = TESTERS.has(name);
  const isFrequent = FREQUENT_JOINERS.has(name);

  if (isDev) {
    api.broadcastMessage([
      { icon: "Damage", style: { fontWeight: "900", color: "red" } },
      { str: name, style: { fontWeight: "900", color: "red", fontStyle: "Italic" } },
      { str: " (Developer) joined. Welcome to Corrupted Isles!", style: { color: "red", fontStyle: "Italic" } }
    ]);
    playerColors[playerId] = "red";
  } else if (isTester) {
    api.broadcastMessage([
      { icon: "Magmasteel Sword", style: { fontWeight: "900", color: "orange" } },
      { str: name, style: { fontWeight: "900", color: "orange", fontStyle: "Italic" } },
      { str: " (Tester) joined. Welcome to Corrupted Isles!", style: { color: "orange", fontStyle: "Italic" } }
    ]);
    playerColors[playerId] = "orange";
  } else if (isFrequent) {
    api.broadcastMessage([
      { icon: "star", style: { fontWeight: "900", color: "magenta" } },
      { str: name, style: { fontWeight: "900", color: "magenta", fontStyle: "Italic" } },
      { str: " (Frequent Joiner) joined. Welcome to Corrupted Isles!", style: { color: "magenta", fontStyle: "Italic" } }
    ]);
    playerColors[playerId] = "magenta";
  } else {
    api.broadcastMessage([
      { icon: "user", style: { fontWeight: "900", color: "white" } },
      { str: name, style: { fontWeight: "900", color: "white", fontStyle: "Italic" } },
      { str: " joined. Welcome to Corrupted Isles!", style: { color: "white", fontStyle: "Italic" } }
    ]);
    playerColors[playerId] = "white";
  }
}

export function announceChat(playerId, message) {
  const name = api.getEntityName(playerId);
  const isDev = DEVELOPERS.has(name);
  const isTester = TESTERS.has(name);
  const isFrequent = FREQUENT_JOINERS.has(name);
  const level = getLevel(playerId);

  let prefix = [];
  if (isDev) {
    prefix = [
      { str: "[", style: { fontWeight: "750", color: "red" } },
      { icon: "Damage", style: { color: "red" } },
      { str: "Developer] ", style: { fontWeight: "750", color: "red" } }
    ];
  } else if (isTester) {
    prefix = [
      { str: "[", style: { fontWeight: "750", color: "orange" } },
      { icon: "Magmasteel Sword", style: { color: "orange" } },
      { str: "Tester] ", style: { fontWeight: "750", color: "orange" } }
    ];
  } else if (isFrequent) {
    prefix = [
      { str: "[", style: { fontWeight: "750", color: "magenta" } },
      { icon: "star", style: { color: "magenta" } },
      { str: "Frequent Joiner] ", style: { fontWeight: "750", color: "magenta" } }
    ];
  }

  const chatMsg = [
    { str: "[", style: { fontWeight: "500", color: "skyblue" } },
    { str: "Level " + level, style: { color: "skyblue" } },
    { str: "] ", style: { fontWeight: "750", color: "skyblue" } },
    ...prefix,
    { str: name, style: { color: "lightcyan" } },
    { str: ":", style: { color: "lightcyan" } },
    { str: " " + message, style: { color: "white" } }
  ];

  api.broadcastMessage(chatMsg);
}
