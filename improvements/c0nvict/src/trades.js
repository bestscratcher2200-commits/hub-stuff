var TRADERS = [
    {
        name: "Food Merchant",
        pos: [5.5, -168, -69.5],
        heading: Math.PI,
        texture: {
            hat: "hat_2_3",
            head: "head_6_0",
            eyes: "eyes_0_4",
            eyebrows: "eyebrows_1_0",
            skin: "skin_0_10",
            body: "body_7_3",
            legs: "legs_1_3"
        },
        items: [
            { key: "bread", image: "Bread", title: "Bread", cost: 5, amount: 1 },
            { key: "apple", image: "Apple", title: "Apple", cost: 3, amount: 1 },
            { key: "steak", image: "Steak", title: "Steak", cost: 8, amount: 1 }
        ]
    },
    {
        name: "Armor Merchant",
        pos: [109.5, -165, 187.5],
        heading: Math.PI,
        texture: {
            hat: "hat_0_0",
            head: "head_1_0",
            eyes: "eyes_8_0",
            eyebrows: "eyebrows_0_1",
            skin: "skin_0_12",
            body: "body_7_3",
            legs: "legs_1_0"
        },
        items: [
            { key: "iron_helmet", image: "Iron Helmet", title: "Iron Helmet", cost: 20, amount: 1 },
            { key: "iron_chestplate", image: "Iron Chestplate", title: "Iron Chestplate", cost: 35, amount: 1 },
            { key: "iron_leggings", image: "Iron Leggings", title: "Iron Leggings", cost: 30, amount: 1 },
            { key: "iron_boots", image: "Iron Boots", title: "Iron Boots", cost: 15, amount: 1 }
        ]
    },
    {
        name: "Weapon Merchant",
        pos: [119, -172, 24.5],
        heading: Math.PI,
        texture: {
            hat: "hat_1_0",
            head: "head_3_0",
            eyes: "eyes_0_4",
            eyebrows: "eyebrows_1_0",
            skin: "skin_0_12"
        },
        items: [
            { key: "iron_sword", image: "Iron Sword", title: "Iron Sword", cost: 40, amount: 1 },
            { key: "iron_pickaxe", image: "Iron Pickaxe", title: "Iron Pickaxe", cost: 45, amount: 1 },
            { key: "bow", image: "Wood Bow", title: "Wood Bow", cost: 25, amount: 1 },
            { key: "arrow", image: "Arrow", title: "Arrow x16", cost: 10, amount: 16 }
        ]
    }
];

var GOLD_COIN_ITEM = "Gold Coin";
var SHOP_CATEGORY_PREFIX = "Trader_";
var TRADE_RANGE = 5;

var traderIds = {};
var traderPositions = {};
var openShops = {};

function spawnAllTraders() {
    for (var i = 0; i < TRADERS.length; i++) {
        var t = TRADERS[i];
        var id = null;

        try {
            id = api.attemptCreateMeshEntity("Person", {
                size: 1,
                pose: "standing",
                textures: t.texture
            }, t.name);
        } catch (e) {
            api.log("Trader spawn error:", t.name, e);
        }

        if (!id) {
            api.log("Trader failed to spawn:", t.name, "at", t.pos);
            continue;
        }

        try {
            api.setPosition(id, t.pos[0], t.pos[1], t.pos[2]);
        } catch (e) {}

        try {
            api.setEntityHeading(id, t.heading);
        } catch (e) {}

        try {
            api.setTargetedPlayerSettingForEveryone(id, "interactable", true, true);
        } catch (e) {}

        try {
            api.setTargetedPlayerSettingForEveryone(id, "interactionPrompt", "Trade", true);
        } catch (e) {}

        try {
            api.setTargetedPlayerSettingForEveryone(id, "nameTagInfo", {
                backgroundColor: "black",
                content: [
                    { icon: "coins", mainRGB: "#ffcc00", chatTag: [] },
                    { str: " " + t.name, style: { color: "#ffcc00", fontWeight: "bold" } }
                ],
                subtitle: [
                    { str: "Click to trade", style: { color: "white", fontSize: "0.8em" } }
                ],
                subtitleBackgroundColor: "black"
            }, true);
        } catch (e) {}

        traderIds[id] = t.name;
        traderPositions[id] = t.pos;
    }
}

function createTraderShopItems(traderName) {
    var trader = null;

    for (var i = 0; i < TRADERS.length; i++) {
        if (TRADERS[i].name === traderName) {
            trader = TRADERS[i];
            break;
        }
    }

    if (!trader) return;

    var categoryKey = SHOP_CATEGORY_PREFIX + trader.name;

    for (var j = 0; j < trader.items.length; j++) {
        var item = trader.items[j];

        try {
            api.createShopItem(categoryKey, item.key, {
                image: item.image,
                customTitle: item.title,
                description: "Costs " + item.cost + " Gold Coins",
                buyButtonText: item.cost + " Gold Coins",
                sortPriority: trader.items.length - j
            });
        } catch (e) {}
    }
}

function deleteTraderShopItems(traderName) {
    var trader = null;

    for (var i = 0; i < TRADERS.length; i++) {
        if (TRADERS[i].name === traderName) {
            trader = TRADERS[i];
            break;
        }
    }

    if (!trader) return;

    var categoryKey = SHOP_CATEGORY_PREFIX + trader.name;

    for (var j = 0; j < trader.items.length; j++) {
        try {
            api.deleteShopItem(categoryKey, trader.items[j].key);
        } catch (e) {}
    }
}

function isNearTrader(playerId, traderId) {
    var playerPos = null;
    var traderPos = traderPositions[traderId];

    try { playerPos = api.getPosition(playerId); } catch (e) { return false; }

    if (!playerPos || !traderPos) return false;

    var dx = playerPos[0] - traderPos[0];
    var dy = playerPos[1] - traderPos[1];
    var dz = playerPos[2] - traderPos[2];

    return Math.sqrt(dx * dx + dy * dy + dz * dz) <= TRADE_RANGE;
}

function openTraderShop(playerId, traderId) {
    var traderName = traderIds[traderId];
    if (!traderName) return false;

    createTraderShopItems(traderName);

    var categoryKey = SHOP_CATEGORY_PREFIX + traderName;

    try {
        api.openShop(playerId, false, categoryKey);
        openShops[playerId] = {
            name: traderName,
            id: traderId
        };
        return true;
    } catch (e) {}

    return false;
}

function closeTraderShop(playerId) {
    if (!openShops[playerId]) return;

    var traderName = openShops[playerId].name;

    try {
        api.openShop(playerId, true);
    } catch (e) {}

    delete openShops[playerId];

    deleteTraderShopItems(traderName);
}

export function onTraderClick(playerId, wasAltClick, x, y, z, block, targetEId) {
    if (traderIds[targetEId]) {
        openTraderShop(playerId, targetEId);
        return true;
    }
    return false;
}

export function onTraderAltAction(playerId, x, y, z, block, targetEId) {
    if (traderIds[targetEId]) {
        openTraderShop(playerId, targetEId);
        return true;
    }
    return false;
}

export function closeTraderShopOnPlayerToggle(playerId, isOpen) {
    if (!isOpen && openShops[playerId]) {
        var traderName = openShops[playerId].name;
        delete openShops[playerId];
        deleteTraderShopItems(traderName);
    }
}

export function tickTraders() {
    for (var playerId in openShops) {
        if (!api.checkValid(playerId)) {
            var traderName = openShops[playerId].name;
            delete openShops[playerId];
            deleteTraderShopItems(traderName);
            continue;
        }

        var shop = openShops[playerId];

        if (!isNearTrader(playerId, shop.id)) {
            closeTraderShop(playerId);
            try {
                api.sendMessage(playerId, "You moved too far from the trader!", { color: "red" });
            } catch (e) {}
        }
    }
}

export function onTraderBought(playerId, categoryKey, itemKey) {
    if (categoryKey.indexOf(SHOP_CATEGORY_PREFIX) !== 0) return false;

    var traderName = categoryKey.substring(SHOP_CATEGORY_PREFIX.length);
    var trader = null;

    for (var i = 0; i < TRADERS.length; i++) {
        if (TRADERS[i].name === traderName) {
            trader = TRADERS[i];
            break;
        }
    }

    if (!trader) return false;

    if (!openShops[playerId] || openShops[playerId].name !== traderName) {
        try {
            api.sendMessage(playerId, "You must click the trader to buy!", { color: "red" });
        } catch (e) {}
        return false;
    }

    for (var j = 0; j < trader.items.length; j++) {
        if (trader.items[j].key === itemKey) {
            var item = trader.items[j];
            var giveAmount = item.amount || 1;
            var cost = item.cost || 0;

            var playerGoldCoins = 0;
            try {
                playerGoldCoins = api.getInventoryItemAmount(playerId, GOLD_COIN_ITEM);
            } catch (e) {
                playerGoldCoins = 0;
            }

            if (playerGoldCoins < cost) {
                try {
                    api.sendMessage(playerId, "Not enough Gold Coins! You need " + cost + " but have " + playerGoldCoins + ".", { color: "red" });
                } catch (e) {}
                return false;
            }

            try {
                api.removeItemName(playerId, GOLD_COIN_ITEM, cost);
            } catch (e) {
                try {
                    api.sendMessage(playerId, "Failed to remove Gold Coins.", { color: "red" });
                } catch (e2) {}
                return false;
            }

            try {
                api.giveItem(playerId, item.image, giveAmount);
                api.sendMessage(playerId, "Bought " + item.title + " for " + cost + " Gold Coins!", { color: "lime" });
            } catch (e) {}

            return true;
        }
    }

    return false;
}

export function setupTraders() {
    spawnAllTraders();
}

export function cleanupTraders() {
    for (var id in traderIds) {
        try { api.deleteMeshEntity(id); } catch (e) {}
    }

    for (var i = 0; i < TRADERS.length; i++) {
        deleteTraderShopItems(TRADERS[i].name);
    }

    traderIds = {};
    traderPositions = {};
    openShops = {};
}

export function isTraderShop(categoryKey) {
    return categoryKey.indexOf(SHOP_CATEGORY_PREFIX) === 0;
}
