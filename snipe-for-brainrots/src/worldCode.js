/* Entry file — callbacks only here (Bloxd binds callbacks from the entry
 * point). Bundle order: config, data, rng core, state, beasts, capture,
 * shop, hud, this file. Build with: node tools/build.mjs */
SFB.safe("setMaxPlayers", () => {
  if (SFB.hasApi("setMaxPlayers")) api.setMaxPlayers(SFB.cfg.maxPlayersSoft, SFB.cfg.maxPlayersHard);
});

onPlayerJoin = (pid) => {
  try {
    const st = SFB.loadState(pid);
    SFB.rollQuestDay(st);
    // Offline pen income (timestamps persist in PlayerDb across sessions).
    const now = SFB.now();
    if (st.lastSeenMs && now > st.lastSeenMs) {
      const elapsed = Math.min(SFB.cfg.offlineCapSec, Math.floor((now - st.lastSeenMs) / 1000));
      if (elapsed >= 60) {
        const gained = SFB.accrueIncome(pid, st, elapsed, SFB.cfg.offlineRate);
        if (gained > 0) SFB.send(pid, "While you were away your pen earned +" + SFB.fmt(gained) + " coins.", "#FACC15");
      }
    }
    st.lastSeenMs = now;
    const slot = SFB.assignPen(pid);
    if (slot >= 0) {
      SFB.ensureDummy(slot);
      SFB.refreshDummyName(slot, st);
      const pen = SFB.cfg.pens[slot];
      SFB.safe("teleportToPen", () => { if (SFB.hasApi("setPosition")) api.setPosition(pid, pen.spawn[0], pen.spawn[1], pen.spawn[2]); });
      SFB.safe("faceLane", () => { if (SFB.hasApi("setCameraDirection")) api.setCameraDirection(pid, [1, 0, 0]); });
    }
    SFB.equipGunSilent(pid, st);
    SFB.sendHelp(pid);
    SFB.ensureShopCategories();
    SFB.renderShopForPlayer(pid);
    SFB.updateHud(pid);
    SFB.saveState(pid);
  } catch (e) { SFB.lastError = "onPlayerJoin:" + e.message; }
};

/* Give the equipped gun item without purchase chatter on join. */
SFB.equipGunSilent = function (pid, st) {
  const gun = SFB.gunById(st.gunId);
  SFB.safe("giveGunJoin", () => {
    if (SFB.hasApi("giveItem")) api.giveItem(pid, gun.item, 1, { customDisplayName: gun.name });
  });
  SFB.safe("starterAmmo", () => {
    if (SFB.hasApi("giveItem") && gun.ammoItem) api.giveItem(pid, gun.ammoItem, gun.ammoCount || 300);
  });
};

onPlayerLeave = (pid) => {
  try {
    const st = SFB.players.get(pid);
    if (st) { st.lastSeenMs = SFB.now(); SFB.saveState(pid); }
    SFB.releasePen(pid);
    SFB.forgetPlayer(pid);
  } catch (e) { SFB.lastError = "onPlayerLeave:" + e.message; }
};

onRespawnRequest = (pid) => {
  const pen = SFB.penOf(pid);
  return pen ? pen.spawn.slice() : SFB.cfg.pens[0].spawn.slice();
};

/* Snipers never kill each other (Huss Valley rule). */
onPlayerDamagingOtherPlayer = () => "preventDamage";

onPlayerDamagingMob = (pid, mobId, damageDealt, withItem, damagerDbId) => {
  try { return SFB.handleDamagingMob(pid, mobId, damageDealt, withItem); }
  catch (e) { SFB.lastError = "onPlayerDamagingMob:" + e.message; return damageDealt; }
};

onPlayerKilledMob = (pid, mobId, damageDealt, withItem) => {
  try { SFB.handleKilledMob(pid, mobId); }
  catch (e) { SFB.lastError = "onPlayerKilledMob:" + e.message; }
};

onPlayerBoughtShopItem = (pid, categoryKey, itemKey, item, userInput) => {
  try { return SFB.handleShopBought(pid, categoryKey, itemKey) ? true : false; }
  catch (e) { SFB.lastError = "onPlayerBoughtShopItem:" + e.message; return false; }
};

/* "!" commands — Bloxd intercepts "/" before onPlayerChat (field guide). */
onPlayerChat = (pid, message) => {
  try {
    if (typeof message !== "string" || message[0] !== "!") return undefined;
    const parts = message.slice(1).trim().split(/\s+/);
    const cmd = (parts[0] || "").toLowerCase();
    const arg = parts[1] || "";
    if (cmd === "help") SFB.sendHelp(pid);
    else if (cmd === "stats") SFB.sendStats(pid);
    else if (cmd === "board") SFB.sendBoard(pid);
    else if (cmd === "equipbest") SFB.doEquipBest(pid);
    else if (cmd === "selldup" || cmd === "sellduplicates") SFB.doSellDuplicates(pid);
    else if (cmd === "sellall") SFB.doSellAll(pid);
    else if (cmd === "buy") SFB.buyGun(pid, arg.toLowerCase());
    else if (cmd === "dummy") SFB.buyNextDummy(pid);
    else if (cmd === "buyslot") SFB.buyPenSlot(pid);
    else if (cmd === "debugbeast" && SFB.cfg.debugCommands) {
      const b = SFB.debugSpawnBeastNear(pid, 0);
      if (b) SFB.send(pid, "Debug beast spawned: " + b.mobId, "#FFFFFF");
    } else if (cmd === "debugbeastfar" && SFB.cfg.debugCommands) {
      const b = SFB.debugSpawnBeastNear(pid, 300);
      if (b) SFB.send(pid, "Debug beast spawned far: " + b.mobId, "#FFFFFF");
    } else if (cmd === "debugcoins" && SFB.cfg.debugCommands) {
      const st = SFB.loadState(pid);
      SFB.addCoins(st, Math.floor(Number(arg) || 0));
      SFB.saveState(pid);
      SFB.send(pid, "Coins: " + SFB.fmt(st.coins), "#FFFFFF");
      SFB.renderShopForPlayer(pid);
    } else if (cmd === "debugrange" && SFB.cfg.debugCommands) {
      const st = SFB.loadState(pid);
      st.range = Math.max(0, Math.floor(Number(arg) || 0));
      SFB.saveState(pid);
      SFB.send(pid, "Range: " + SFB.fmt(st.range), "#FFFFFF");
    } else if (cmd === "err" && SFB.cfg.debugCommands) {
      SFB.send(pid, "Last error: " + (SFB.lastError || "(none)"), "#FFFFFF");
    }
    return false; // suppress public chat for commands
  } catch (e) {
    SFB.lastError = "onPlayerChat:" + e.message;
    SFB.send(pid, "Command error: " + e.message, "#F87171");
    return false;
  }
};

tick = () => {
  SFB.tickCount++;
  try {
    SFB.sampleBeasts();
    if (SFB.tickCount % 20 === 0) {
      SFB.maintainBeasts();
      // Online pen income: 1-second accrual for one player per 20-tick pass
      // (striped by tickCount so a full lobby never spikes one tick).
      const ids = SFB.safe("getPlayerIds", () => api.getPlayerIds(), []) || [];
      if (ids.length) {
        const pid = ids[Math.floor(SFB.tickCount / 20) % ids.length];
        const st = SFB.players.get(pid);
        if (st) {
          // Accrue 1s per pass; with <=20 players this approximates real-time.
          SFB.accrueIncome(pid, st, 1, 1);
        }
      }
    }
    if (SFB.tickCount % 200 === 0) {
      const ids = SFB.safe("getPlayerIds", () => api.getPlayerIds(), []) || [];
      for (const pid of ids) {
        const st = SFB.players.get(pid);
        if (st) { st.lastSeenMs = SFB.now(); SFB.saveState(pid); }
      }
    }
  } catch (e) { SFB.lastError = "tick:" + e.message; }
};
