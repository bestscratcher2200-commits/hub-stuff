import { setNameTag } from "./nametags.js";

const HELP_TEXT = "Commands for AutoText:\n/afk, /back, /brb, /gtg, /reactyes, /reactno, /reactskull, /reacthappy, /reactsad, /donotdisturb, /answer (AutoText only answers yes or no questions properly.)";

const ANSWER_MESSAGES = [
  "[AutoText]: Impossible",
  "[AutoText]: Highly Unlikely",
  "[AutoText]: Unlikely",
  "[AutoText]: Somewhat Unlikely",
  "[AutoText]: Im on the fence, I don't know.",
  "[AutoText]: Somewhat Likely",
  "[AutoText]: Likely",
  "[AutoText]: Very Likely",
  "[AutoText]: Certain"
];

const SIMPLE_REACTIONS = {
  reactyes: "reacted with a Thumbs Up (👍).",
  reactno: "reacted with a Thumbs Down (👎).",
  reactskull: "reacted with a Skull (💀).",
  reacthappy: "reacted with a Happy Face (🙂).",
  reactsad: "reacted with a Sad Face (😟)."
};

export function handlePlayerCommand(playerId, command) {
  const name = api.getEntityName(playerId);

  switch (command) {
    case "help":
      api.sendMessage(playerId, HELP_TEXT, { color: "gold" });
      return true;

    case "donotdisturb":
      api.sendMessage(playerId, "[AutoText]: Switched Status to 'Do Not Disturb.'\nDo /back to return to an Online (normal) status.", { color: "gold" });
      setNameTag(playerId, "dnd");
      return true;

    case "afk":
      api.broadcastMessage("[AutoText]: " + name + " has now gone afk.", { color: "gold" });
      setNameTag(playerId, "afk");
      return true;

    case "back":
      api.broadcastMessage("[AutoText]: " + name + " is back from being afk or from Do Not Disturb Mode.", { color: "gold" });
      setNameTag(playerId, "online");
      return true;

    case "answer": {
      const msg = ANSWER_MESSAGES[Math.floor(Math.random() * ANSWER_MESSAGES.length)];
      api.sendMessage(playerId, msg, { color: "gold" });
      return true;
    }

    case "brb":
      api.broadcastMessage("[AutoText]: " + name + " will be back soon, they will quickly afk and/or leave and will rejoin soon.", { color: "gold" });
      return true;

    case "gtg":
      api.broadcastMessage("[AutoText]: " + name + " has to go. Goodbye :)", { color: "gold" });
      return true;

    default:
      if (SIMPLE_REACTIONS[command]) {
        api.broadcastMessage("[AutoText]: " + name + " " + SIMPLE_REACTIONS[command], { color: "gold" });
        return true;
      }
      return undefined;
  }
}
