export function buy(pId, item, amt, forItem, cost) {
  const c = api.getInventoryItemAmount(pId, forItem);
  if (c >= cost) {
    api.removeItemName(pId, forItem, cost);
    if (item !== "Air") api.giveItem(pId, item, amt);
  }
  // NOTE: ces deux lignes existaient dans le script original (elles
  // redonnent puis reprennent 1 unité de `forItem`) — comportement
  // conservé tel quel pour ne pas changer la logique de la boutique.
  api.giveItem(pId, forItem, 1);
  api.removeItemName(pId, forItem, 1);
}

export function registerShopItems() {
  api.createShopItem("James' Portal Key Collection", "buy_afterlands", {
    image: "Small Cyan Pod",
    buyButtonText: [{ icon: "Gold Coin" }, { str: " 475" }],
    customTitle: "Afterlands Key",
    description: "Click to buy a key to the Afterlands",
    amount: 1
  });

  api.createShopItem("Version 1.03.8", "buy_quest1", {
    image: "Dry Grass Block",
    customTitle: "New Island",
    description: [{ str: "C0NVICT: Well there was a mob vote on the discord server and most of you chose crone, which is nice. Crones have been added to the game and have their own designated island - you just need to find it... Working on the Frost Wraith island!!!" }],
    amount: 1
  });

  api.createShopItem("Version 1.03.8", "buy_quest2", {
    image: "Bone",
    customTitle: "Admin Bosses",
    description: "_OcLw_, 0__Anonymous__0, The_OP_player, C0NVICT & SUSSYPRIME: BOSSES ARE HEREEE! Upon demand of cource. New bosses with custom code made by _OcLw_ have arrived. They each have custom abilities, within an arena that reflects the personality of the player (mabe the boss idk, they js requested these attributes ;-;). It can be accessed via the code block at the spawn island, underneath the 'Bosses' nametag.",
    amount: 1
  });

  api.createShopItem("Version 1.03.8", "buy_quest3", {
    image: "Diamond Hang Glider",
    customTitle: "Hang Gliders",
    description: "C0NVICT: For some fun, im not adding fireworks tho XD.",
    amount: 1
  });

  api.createShopItem("Version 1.03.8", "buy_quest4", {
    image: "Chest",
    customTitle: "Trading",
    description: "_OcLw_: There are three traders, sprawled onto different islands. While some trades may look tempting, they can be dodgy. Not all are though, and some good deals are submerged within.",
    amount: 1
  });
}

// NOTE: dans le script original, la logique était en `else if (catKey === "Version 1.03.2")`
// répété quatre fois — comme un seul `else if` peut matcher, seul "buy_quest1" pouvait
// jamais déclencher son achat, les 3 autres quêtes étaient mortes. Corrigé ici.
export function handleShopPurchase(pId, catKey, itemKey) {
  if (catKey === "James' Portal Key Collection" && itemKey === "buy_afterlands") {
    buy(pId, "Small Cyan Pod", 1, "Gold Coin", 475);
    return;
  }
  if (catKey === "Version 1.03.4") {
    if (["buy_quest1", "buy_quest2", "buy_quest3", "buy_quest4"].includes(itemKey)) {
      buy(pId, "Air", 1, "Bedrock", 1);
    }
  }
}

export function refreshShopAvailability(pId) {
  const coins = api.getInventoryItemAmount(pId, "Gold Coin");
  api.updateShopItemForPlayer(pId, "James' Portal Key Collection", "buy_afterlands", { canBuy: coins >= 475 });
  api.updateShopItemForPlayer(pId, "Version 1.03.8", "buy_quest1", { canBuy: false });
  api.updateShopItemForPlayer(pId, "Version 1.03.8", "buy_quest2", { canBuy: false });
  api.updateShopItemForPlayer(pId, "Version 1.03.8", "buy_quest3", { canBuy: false });
  api.updateShopItemForPlayer(pId, "Version 1.03.8", "buy_quest4", { canBuy: false });
}
