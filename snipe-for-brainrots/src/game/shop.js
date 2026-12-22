/* Shop API pattern follows Aura RNG: api.configureShopCategory +
 * api.createShopItemForPlayer per player; purchases handled manually in
 * onPlayerBoughtShopItem (money lives in PlayerDb in v1; Aura RNG's native
 * Currency API mirror is the phase-2 upgrade). All api calls guarded so the
 * game still runs (chat commands) if the shop surface is unavailable. */
SFB.shopConfigured = false;
SFB.CAT = { guns: "brainrot_guns", dummies: "brainrot_dummies", pen: "brainrot_pen", sell: "brainrot_sell" };

SFB.ensureShopCategories = function () {
  if (SFB.shopConfigured || !SFB.hasApi("configureShopCategory")) return;
  SFB.safe("configureShopCategory", () => {
    api.configureShopCategory(SFB.CAT.guns, { customTitle: "Guns (Dice)", sortPriority: 100 });
    api.configureShopCategory(SFB.CAT.dummies, { customTitle: "Training Dummies", sortPriority: 90 });
    api.configureShopCategory(SFB.CAT.pen, { customTitle: "Pen & Stats", sortPriority: 80 });
    api.configureShopCategory(SFB.CAT.sell, { customTitle: "Sell Brainrots", sortPriority: 70 });
    SFB.shopConfigured = true;
  });
};

SFB.shopTile = function (pid, cat, key, spec) {
  if (!SFB.hasApi("createShopItemForPlayer")) return false;
  return SFB.safe("shopTile", () => { api.createShopItemForPlayer(pid, cat, key, spec); return true; }, false);
};

SFB.diceLabel = function (gun) {
  return gun.dice.map((d) => d === "rainbow" ? "Rainbow die" : d === "golden" ? "Golden die" : "Normal die").join(" + ");
};

SFB.renderShopForPlayer = function (pid) {
  SFB.ensureShopCategories();
  if (!SFB.hasApi("createShopItemForPlayer")) return;
  const st = SFB.loadState(pid);
  const coins = st.coins;

  // --- Guns ---
  SFB.shopTile(pid, SFB.CAT.guns, "guns_info", {
    image: "Gold Coin", canBuy: false, sortPriority: 1000,
    customTitle: "Your Coins: " + SFB.fmt(coins),
    description: "Dice multiply into your Luck on every capture hit. More dice = rarer brainrots.",
    buyButtonText: SFB.fmt(coins),
  });
  for (let i = 0; i < SFB.cfg.guns.length; i++) {
    const g = SFB.cfg.guns[i];
    const owned = st.ownedGuns.indexOf(g.id) >= 0;
    const equipped = st.gunId === g.id;
    SFB.shopTile(pid, SFB.CAT.guns, "gun_" + g.id, {
      image: g.item, sortPriority: 900 - i * 10,
      canBuy: equipped ? false : (owned || coins >= g.cost),
      customTitle: g.name + (equipped ? " (Equipped)" : owned ? " (Owned)" : ""),
      description: SFB.diceLabel(g) + " | Damage " + g.damage,
      buyButtonText: equipped ? "Equipped" : owned ? "Equip" : "Buy " + SFB.fmt(g.cost),
    });
  }

  // --- Dummies ---
  SFB.shopTile(pid, SFB.CAT.dummies, "dummy_info", {
    image: "Stick", canBuy: false, sortPriority: 1000,
    customTitle: "Range: " + SFB.fmt(st.range),
    description: "Shoot your dummy to gain Range. Range gates the far lane zones.",
    buyButtonText: SFB.fmt(st.range),
  });
  for (let i = 0; i < SFB.cfg.dummies.length; i++) {
    const d = SFB.cfg.dummies[i];
    const owned = i <= st.dummyLvl;
    const next = i === st.dummyLvl + 1;
    SFB.shopTile(pid, SFB.CAT.dummies, "dummy_" + d.id, {
      image: d.image, sortPriority: 900 - i * 10,
      canBuy: next && coins >= d.cost,
      customTitle: d.name + " (+" + d.gain + " Range/shot)" + (i === st.dummyLvl ? " (Current)" : ""),
      description: "Shoot the dummy for +" + d.gain + " Range per hit.",
      buyButtonText: owned ? "Owned" : next ? "Buy " + SFB.fmt(d.cost) : "Locked",
    });
  }

  // --- Pen & Stats ---
  const nz = SFB.nextZone(st);
  SFB.shopTile(pid, SFB.CAT.pen, "pen_info", {
    image: "Diamond", canBuy: false, sortPriority: 1000,
    customTitle: "Pen income: " + SFB.fmt(SFB.penIncome(st)) + " coins/s",
    description: "Slots " + st.penSlots + " | Captures " + st.stats.captures +
      " | Best longshot " + st.stats.bestLongshot + " blocks" +
      (nz ? " | Next zone: " + nz.name + " at " + nz.gate + " Range" : " | All zones unlocked"),
    buyButtonText: SFB.fmt(SFB.penIncome(st)) + "/s",
  });
  SFB.shopTile(pid, SFB.CAT.pen, "equip_best", {
    image: "Diamond", canBuy: true, sortPriority: 900,
    customTitle: "Equip Best",
    description: "Fill open pen slots with your highest income brainrots.",
    buyButtonText: "Equip Best",
  });
  const slotCost = SFB.cfg.penSlotCosts[st.penSlots - SFB.cfg.startPenSlots];
  if (slotCost !== undefined) {
    SFB.shopTile(pid, SFB.CAT.pen, "buy_slot", {
      image: "Gold Coin", canBuy: coins >= slotCost, sortPriority: 890,
      customTitle: "Buy Pen Slot (" + (st.penSlots + 1) + ")",
      description: "Each placed brainrot prints coins every second.",
      buyButtonText: "Buy " + SFB.fmt(slotCost),
    });
  }

  // --- Sell ---
  let backpackValue = 0, backpackCount = 0;
  for (const inst of st.instances) {
    if (!inst.placed) {
      backpackCount++;
      const sp = SFB.speciesById[inst.speciesId];
      backpackValue += SFB.rngCore.instanceValue(sp, SFB.rngCore.sizeById(inst.sizeId), SFB.rngCore.mutationById(inst.mutationId));
    }
  }
  SFB.shopTile(pid, SFB.CAT.sell, "sell_info", {
    image: "Gold Coin", canBuy: false, sortPriority: 1000,
    customTitle: "Backpack worth: " + SFB.fmt(backpackValue) + " coins",
    description: "Rarer brainrot = more coins. Formula: 4 x rarity^0.85.",
    buyButtonText: SFB.fmt(backpackValue),
  });
  SFB.shopTile(pid, SFB.CAT.sell, "sell_duplicates", {
    image: "Gold Bar", canBuy: backpackCount > 0, sortPriority: 900,
    customTitle: "Sell Duplicates (keep best of each)",
    description: backpackCount + " brainrot(s) in backpack.",
    buyButtonText: "Sell " + SFB.fmt(backpackValue),
  });
  SFB.shopTile(pid, SFB.CAT.sell, "sell_all", {
    image: "Diamond", canBuy: backpackCount > 0, sortPriority: 890,
    customTitle: "Sell All Backpack",
    description: "Clears the backpack for coins.",
    buyButtonText: "Sell All",
  });
};

/* --- purchases (shared by shop handler + chat commands) --- */
SFB.equipGun = function (pid, gunId) {
  const st = SFB.loadState(pid);
  const gun = SFB.gunById(gunId);
  if (st.ownedGuns.indexOf(gun.id) < 0) return false;
  st.gunId = gun.id;
  SFB.safe("giveGun", () => { if (SFB.hasApi("giveItem")) api.giveItem(pid, gun.item, 1, { customDisplayName: gun.name }); });
  // Firearms are tagged |RequiresAmmo in ITEM_NAMES — a gun with no Ammo
  // can't fire. Top up the gun's ammo item (Arrow for bows/crossbows).
  SFB.safe("giveAmmo", () => { if (SFB.hasApi("giveItem") && gun.ammoItem) api.giveItem(pid, gun.ammoItem, gun.ammoCount || 300); });
  SFB.send(pid, gun.name + " equipped (" + SFB.diceLabel(gun) + ")", "#FACC15");
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  return true;
};

SFB.buyGun = function (pid, gunId) {
  const st = SFB.loadState(pid);
  const gun = SFB.gunById(gunId);
  if (st.ownedGuns.indexOf(gun.id) >= 0) return SFB.equipGun(pid, gun.id);
  if (st.coins < gun.cost) {
    SFB.send(pid, "Need " + SFB.fmt(gun.cost - st.coins) + " more coins for " + gun.name + ".", "#F87171");
    return false;
  }
  SFB.addCoins(st, -gun.cost);
  st.ownedGuns.push(gun.id);
  SFB.send(pid, "Bought " + gun.name + "!", gun.id === "bow" ? "#FFFFFF" : "#4ADE80");
  return SFB.equipGun(pid, gun.id);
};

SFB.buyNextDummy = function (pid) {
  const st = SFB.loadState(pid);
  const next = SFB.cfg.dummies[st.dummyLvl + 1];
  if (!next) { SFB.send(pid, "Best dummy already installed.", "#FFFFFF"); return false; }
  if (st.coins < next.cost) {
    SFB.send(pid, "Need " + SFB.fmt(next.cost - st.coins) + " more coins for " + next.name + ".", "#F87171");
    return false;
  }
  SFB.addCoins(st, -next.cost);
  st.dummyLvl++;
  const slot = SFB.penByPlayer.get(pid);
  if (slot !== undefined) SFB.refreshDummyName(slot, st);
  SFB.send(pid, next.name + " installed: +" + next.gain + " Range per dummy hit!", "#4ADE80");
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  return true;
};

SFB.buyPenSlot = function (pid) {
  const st = SFB.loadState(pid);
  const cost = SFB.cfg.penSlotCosts[st.penSlots - SFB.cfg.startPenSlots];
  if (cost === undefined) { SFB.send(pid, "Pen is at max slots.", "#FFFFFF"); return false; }
  if (st.coins < cost) {
    SFB.send(pid, "Need " + SFB.fmt(cost - st.coins) + " more coins for a pen slot.", "#F87171");
    return false;
  }
  SFB.addCoins(st, -cost);
  st.penSlots++;
  SFB.send(pid, "Pen slot purchased (" + st.penSlots + " total). Use Equip Best!", "#4ADE80");
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  return true;
};

SFB.doSellDuplicates = function (pid) {
  const st = SFB.loadState(pid);
  const r = SFB.sellBackpack(st, true);
  SFB.send(pid, r.sold > 0 ? "Sold " + r.sold + " duplicate(s) for +" + SFB.fmt(r.gained) + " coins." : "No backpack duplicates to sell.", r.sold > 0 ? "#4ADE80" : "#FFFFFF");
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  return r;
};

SFB.doSellAll = function (pid) {
  const st = SFB.loadState(pid);
  const r = SFB.sellBackpack(st, false);
  SFB.send(pid, r.sold > 0 ? "Sold " + r.sold + " brainrot(s) for +" + SFB.fmt(r.gained) + " coins." : "Backpack is empty.", r.sold > 0 ? "#4ADE80" : "#FFFFFF");
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  return r;
};

SFB.doEquipBest = function (pid) {
  const st = SFB.loadState(pid);
  const inc = SFB.equipBest(st);
  SFB.send(pid, "Best equipped. Pen income: " + SFB.fmt(inc) + " coins/s", "#4ADE80");
  SFB.saveState(pid);
  if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
  if (SFB.updateHud) SFB.updateHud(pid);
  return inc;
};

SFB.handleShopBought = function (pid, categoryKey, itemKey) {
  try {
    if (categoryKey === SFB.CAT.guns && itemKey.indexOf("gun_") === 0) {
      return SFB.buyGun(pid, itemKey.slice(4)) ? true : false;
    }
    if (categoryKey === SFB.CAT.dummies && itemKey.indexOf("dummy_") === 0) {
      return SFB.buyNextDummy(pid) ? true : false;
    }
    if (categoryKey === SFB.CAT.pen && itemKey === "equip_best") { SFB.doEquipBest(pid); return true; }
    if (categoryKey === SFB.CAT.pen && itemKey === "buy_slot") return SFB.buyPenSlot(pid) ? true : false;
    if (categoryKey === SFB.CAT.sell && itemKey === "sell_duplicates") { SFB.doSellDuplicates(pid); return true; }
    if (categoryKey === SFB.CAT.sell && itemKey === "sell_all") { SFB.doSellAll(pid); return true; }
  } catch (e) { SFB.lastError = "handleShopBought:" + e.message; }
  return false;
};
