import { HOSTILE_MOBS } from "./constants.js";
import { hostileMobData } from "./state.js";

//const DEATH_MESSAGES = [
  //"[🥀] Clean up on isle 4, there is a blood spillage.",
  //"[🥀] Dumb ways to die...",
  //"[🥀] Rip (Rest in pieces)",
  //"[🥀] Loading grave...",
  //"[🥀] Someone is beggining the process of decomposure.",
  //"[🥀] Emergency meeting, someone was brutally murdered... I think the zombie did it...",
  //"[🥀] If no one dies, no one will be able to see me yap :|",
  //"[🥀] According to my calculations, someone perished.",
  //"[🥀] There should be around 6 or 7 death messages, don't COUNT on my numbers tho x_x"];

const DROP_TABLES = [
  { mobs: ["Draugr Zombie", "Frost Zombie"], min: 1, max: 1 },
  { mobs: ["Cave Golem", "Magma Golem", "Frost Golem", "Draugr Huntress", "Iron Guardian", "Crone"], min: 2, max: 2 },
  { mobs: ["Stalker", "Draugr Reaver"], min: 4, max: 4 },
  { mobs: ["Draugr Skeleton", "Frost Skeleton", "Scorpion"], min: 1, max: 2 },
  { mobs: ["Draugr Knight", "Bear"], min: 2, max: 3 }
];

export function registerMobDrops() {
  for (const { mobs, min, max } of DROP_TABLES) {
    for (const mob of mobs) {
      api.setDefaultMobSetting(mob, "onDeathItemDrops", [{
        itemName: "Gold Coin",
        probabilityOfDrop: 1,
        dropMinAmount: min,
        dropMaxAmount: max
      }]);
    }
  }
}

function refreshMobNameTag(mobId, mobType) {
  api.setTargetedPlayerSettingForEveryone(mobId, "nameTagInfo", {
    content: [{ str: mobType, style: { color: "white", fontWeight: "bold" } }],
    healthbar: { display: "always" }
  });
}

export function setupHostileMob(mobId, mobType) {
  if (!HOSTILE_MOBS.has(mobType)) return;
  hostileMobData[mobId] = { mobType };
  refreshMobNameTag(mobId, mobType);
}

export function onMobDamagedByPlayer(mobId) {
  const data = hostileMobData[mobId];
  if (!data) return;
  refreshMobNameTag(mobId, data.mobType);
}

export function clearMobData(mobId) {
  delete hostileMobData[mobId];
}


// Réduction d'armure appliquée aux dégâts infligés par les mobs.
export function afterNiteArmorDamageByMob(mob, playerId, damage, item) {
    if (api.hasItem(playerId, "Cyan Wood Helmet")) damage -= 2;
    if (api.hasItem(playerId, "Cyan Wood Chestplate")) damage -= 3;
    if (api.hasItem(playerId, "Cyan Wood Gauntlets")) damage -= 1;
    if (api.hasItem(playerId, "Cyan Wood Leggings")) damage -= 2; // <
    if (api.hasItem(playerId, "Cyan Wood Boots")) damage -= 1; // change thoses numbers
    // full armor = -32 dmg per hit
    return damage;
 }
