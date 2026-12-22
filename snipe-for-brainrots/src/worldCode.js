/* Entry file — callbacks only here (Bloxd binds callbacks from the entry
 * point). Bundle order: config, data, rng core, state, beasts, capture,
 * shop, hud, this file. Build with: node tools/build.mjs */
SFB.safe("setMaxPlayers", () => {
  if (SFB.hasApi("setMaxPlayers")) api.setMaxPlayers(SFB.cfg.maxPlayersSoft, SFB.cfg.maxPlayersHard);
});
SFB._nextGoldenSunTick = SFB.cfg.goldenSunEveryTicks;
SFB._goldenSunWasActive = false;

onPlayerJoin = (pid) => {
  try {
    const st = SFB.loadState(pid);
    SFB.rollQuestDay(st);
    // Offline pen income (SFA): 3.34% after 60s away, 24h cap.
    const now = SFB.now();
    const gained = SFB.offlineGain(st, now);
    if (gained > 0) {
      SFB.addCoins(st, gained);
      SFB.send(pid, "While you were away your pen earned +$" + SFB.fmt$(gained) + " (offline rate).", "#FACC15");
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
    SFB.giveGunAndAmmo(pid, SFB.gunById(st.gunId));
    if (SFB.refreshPenClones) SFB.refreshPenClones(pid);
    if (st.stats.captures === 0 && !st.tutorialStep) {
      SFB.sendTutorial(pid, st);
    } else {
      SFB.send(pid, "Welcome back! Pen income $" + SFB.fmt$(SFB.penIncome(st)) + "/s. Type !help.", "#FFFFFF");
    }
    SFB.ensureShopCategories();
    SFB.renderShopForPlayer(pid);
    SFB.updateHud(pid);
    SFB.saveState(pid);
  } catch (e) { SFB.lastError = "onPlayerJoin:" + e.message; }
};

onPlayerLeave = (pid) => {
  try {
    const st = SFB.players.get(pid);
    if (st) { st.lastSeenMs = SFB.now(); SFB.saveState(pid); }
    if (SFB.clearClones) SFB.clearClones(pid);
    SFB.releasePen(pid);
    SFB.forgetPlayer(pid);
  } catch (e) { SFB.lastError = "onPlayerLeave:" + e.message; }
};

onRespawnRequest = (pid) => {
  const pen = SFB.penOf(pid);
  return pen ? pen.spawn.slice() : SFB.cfg.pens[0].spawn.slice();
};

/* Snipers never kill each other. */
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
    else if (cmd === "farm" || cmd === "buyslot") SFB.buyFarmLevel(pid);
    else if (cmd === "frost") SFB.frostAttempt(pid);
    else if (cmd === "egg") SFB.buyScaledEgg(pid);
    else if (cmd === "code") {
      const st = SFB.loadState(pid);
      if (arg.toUpperCase() === SFB.cfg.codeRangeBoost.code) {
        st.rangeBoostUntil = SFB.now() + SFB.cfg.codeRangeBoost.seconds * 1000;
        SFB.saveState(pid);
        SFB.send(pid, "Code accepted: 2x Training Range for 5 minutes!", "#4ADE80");
        SFB.sound(pid, "exp_levelup", 1);
      } else {
        SFB.send(pid, "Invalid code.", "#F87171");
      }
    } else if (cmd === "debugbeast" && SFB.cfg.debugCommands) {
      const b = SFB.debugSpawnBeast("farm");
      if (b) SFB.send(pid, "Debug beast spawned: " + b.speciesId + " " + b.mobId, "#FFFFFF");
    } else if (cmd === "debugbeastfar" && SFB.cfg.debugCommands) {
      const b = SFB.debugSpawnBeast("alien");
      if (b) SFB.send(pid, "Debug beast spawned (Alien Planet): " + b.speciesId + " " + b.mobId, "#FFFFFF");
    } else if (cmd === "debugcoins" && SFB.cfg.debugCommands) {
      const st = SFB.loadState(pid);
      SFB.addCoins(st, Math.floor(Number(arg) || 0));
      SFB.saveState(pid);
      SFB.send(pid, "Cash: $" + SFB.fmt$(st.coins), "#FFFFFF");
      SFB.renderShopForPlayer(pid);
    } else if (cmd === "debugrange" && SFB.cfg.debugCommands) {
      const st = SFB.loadState(pid);
      st.range = Math.max(0, Math.floor(Number(arg) || 0));
      SFB.saveState(pid);
      SFB.send(pid, "Range: " + SFB.fmt(st.range), "#FFFFFF");
    } else if (cmd === "debugindex" && SFB.cfg.debugCommands) {
      const st = SFB.loadState(pid);
      const zoneId = arg.toLowerCase();
      for (const sp of SFB.zonePool(zoneId)) SFB.markSeen(st, sp);
      SFB.saveState(pid);
      SFB.send(pid, "Index updated for " + zoneId + ". Trails: " + JSON.stringify(st.trails), "#FFFFFF");
      SFB.renderShopForPlayer(pid);
    } else if (cmd === "goldensun" && SFB.cfg.debugCommands) {
      SFB._goldenSunUntilTick = SFB.tickCount + SFB.cfg.goldenSunDurationTicks;
      SFB._nextGoldenSunTick = SFB._goldenSunUntilTick + SFB.cfg.goldenSunEveryTicks;
      SFB.send(pid, "Golden Sun triggered!", "#FFD34D");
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
    const ids = SFB.safe("getPlayerIds", () => api.getPlayerIds(), []) || [];
    // AFK training on the dummy circle every 0.5s (SFA).
    if (SFB.tickCount % SFB.cfg.autoTrainIntervalTicks === 0) {
      for (const pid of ids) SFB.autoTrainStep(pid);
    }
    if (SFB.tickCount % 20 === 0) {
      SFB.maintainBeasts();
      // Online pen income: 1 second of accrual for every online player.
      for (const pid of ids) {
        const st = SFB.players.get(pid);
        if (st) SFB.accrueIncome(pid, st, 1, 1);
      }
      // Golden Sun schedule (SFA: 30 min cycle, 5 min duration).
      const active = SFB.goldenSunActive();
      if (active && !SFB._goldenSunWasActive) {
        SFB.broadcast("The GOLDEN SUN rises! At least half of all catches will be Gold or better!", "#FFD34D");
        for (const pid of ids) SFB.updateHud(pid);
      } else if (!active && SFB._goldenSunWasActive) {
        SFB.broadcast("The Golden Sun sets.", "#FFD34D");
        for (const pid of ids) SFB.updateHud(pid);
      }
      SFB._goldenSunWasActive = active;
      if (!active && SFB.tickCount >= SFB._nextGoldenSunTick) {
        SFB._goldenSunUntilTick = SFB.tickCount + SFB.cfg.goldenSunDurationTicks;
        SFB._nextGoldenSunTick = SFB._goldenSunUntilTick + SFB.cfg.goldenSunEveryTicks;
      }
    }
    if (SFB.tickCount % 200 === 0) {
      for (const pid of ids) {
        const st = SFB.players.get(pid);
        if (st) { st.lastSeenMs = SFB.now(); SFB.saveState(pid); }
        if (SFB.refreshPenClones) SFB.refreshPenClones(pid, true);
      }
    }
  } catch (e) { SFB.lastError = "tick:" + e.message; }
};
