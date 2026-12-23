const requiredBossKeys = 20;
let bossKeyCount = 0;
let keySlots = [];

// Count Boss Keys in inventory
for (let i = 0; i < 36; i++) {
  const item = api.getItemSlot(myId, i);
  if (
    item &&
    item.name === "Red Quick Paintball Explosive Item" &&
    item.attributes?.customDisplayName === "Boss Key"
  ) {
    const amount = item.amount === undefined ? 1 : item.amount;
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      api.sendMessage(myId, "Invalid key stack; crate opening cancelled.", { color: "red" });
      throw new Error("Invalid key stack amount");
    }
    bossKeyCount += amount;
    keySlots.push({ slot: i, amount, attributes: item.attributes });
    if (bossKeyCount >= requiredBossKeys) break;
  }
}

if (bossKeyCount >= requiredBossKeys) {
  // Recheck every source stack before any removal. Inventory APIs are not transactional.
  for (const entry of keySlots) {
    const current = api.getItemSlot(myId, entry.slot);
    const amount = current?.amount === undefined ? 1 : current.amount;
    if (!current || current.name !== "Red Quick Paintball Explosive Item" ||
        current.attributes?.customDisplayName !== "Boss Key" || amount !== entry.amount) {
      api.sendMessage(myId, "Keys changed; crate opening cancelled before removal.", { color: "red" });
      throw new Error("Key stack changed during preflight");
    }
  }

  let keysToRemove = requiredBossKeys;
  try {
    for (const entry of keySlots) {
      const toRemove = Math.min(entry.amount, keysToRemove);
      const remaining = entry.amount - toRemove;
      if (remaining > 0) {
        api.setItemSlot(myId, entry.slot, "Red Quick Paintball Explosive Item", remaining, entry.attributes);
      } else {
        api.setItemSlot(myId, entry.slot, "Air");
      }
      keysToRemove -= toRemove;
      if (keysToRemove <= 0) break;
    }
  } catch (e) {
    api.sendMessage(myId, "Key removal could not be completed. Some keys may have been removed; contact an owner.", { color: "orange" });
    throw e;
  }

  // Determine reward
  const roll = Math.floor(Math.random() * 4);
  let rewardName = "";
  let grantedAmount = 0;

  try {
  if (roll === 0) {
    rewardName = "Mythical Dagger";
    grantedAmount = api.giveItem(myId, "Iron Sword", 1, {
      customAttributes: {
        enchantments: {
          "Damage": 6,
          "Attack Speed": 6
        },
        enchantmentTier: "Tier 4"
      },
      customDisplayName: rewardName
    });
  } else if (roll === 1) {
    rewardName = "Gold Knight Chestplate";
    grantedAmount = api.giveItem(myId, "Gold Chestplate", 1, {
      customAttributes: {
        enchantments: {
          "Protection": 6,
          "Health Regen": 6
        },
        enchantmentTier: "Tier 5"
      },
      customDisplayName: rewardName
    });
  } else if (roll === 2) {
    rewardName = "Balanced Diamond Sword";
    grantedAmount = api.giveItem(myId, "Diamond Sword", 1, {
      customAttributes: {
        enchantments: {
          "Damage": 3,
          "Horizontal Knockback": 4,
          "Vertical Knockback": 4
        },
        enchantmentTier: "Tier 3"
      },
      customDisplayName: rewardName
    });
  } else {
    rewardName = "Ardoni Diamond Armour";
    grantedAmount = api.giveItem(myId, "Diamond Chestplate", 1, {
      customAttributes: {
        enchantments: {
          "Protection": 5,
          "Health Regen": 1
        },
        enchantmentTier: "Tier 5"
      },
      customDisplayName: rewardName
    });
  }

  } catch (e) {
    api.sendMessage(myId, "Reward delivery could not be confirmed. Keys may have been removed; contact an owner.", { color: "orange" });
    throw e;
  }
  if (grantedAmount !== 1) {
    api.sendMessage(myId, "Reward delivery could not be confirmed. Keys may have been removed; contact an owner.", { color: "orange" });
    throw new Error("Unexpected reward delivery count");
  }

  // Private feedback
  api.sendMessage(myId, "You opened a Mythical Crate!", { color: "gold" });

  // Public broadcast with actual reward name
  api.broadcastMessage(
    api.getEntityName(myId) + " has opened a Mythical Crate and got " + rewardName + "!",
    { color: "Yellow" }
  );

} else {
  api.sendMessage(
    myId,
    `You need ${requiredBossKeys} Boss Keys to open a Mythical Crate.`,
    { color: "red" }
  );
  api.sendMessage(myId, "Gain Boss Keys by defeating bosses!", { color: "cyan" });
}
