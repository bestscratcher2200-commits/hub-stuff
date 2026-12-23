/* Entry file — callbacks only here (Bloxd binds callbacks from the entry
 * point). Bundle order: config, data, rng core, state, beasts, capture,
 * shop, hud, this file. Build with: node tools/build.mjs */
SFB.safe("setMaxPlayers", () => {
  if (SFB.hasApi("setMaxPlayers")) api.setMaxPlayers(SFB.cfg.maxPlayersSoft, SFB.cfg.maxPlayersHard);
});
SFB._nextGoldenSunTick = SFB.cfg.goldenSunEveryTicks;
SFB._goldenSunWasActive = false;
SFB._nextBlizzardTick = SFB.cfg.blizzardOffsetTicks;
SFB._blizzardWasActive = false;
SFB._pickUpAt = new Map(); // pid -> tickCount (AltAction repeats while held)

onPlayerJoin = (pid) => {
  try {
    // Forced texture pack: in published custom games a player who skipped
    // the pack prompt gets kicked; rejoining re-prompts them to apply it.
    // Everywhere else the API returns true, so draft testing is unaffected.
    if (SFB.cfg.forceTexturePack && SFB.hasApi("isUsingCustomGameTexturePack") &&
        !SFB.safe("packCheck", () => api.isUsingCustomGameTexturePack(pid), true)) {
      SFB.safe("kickNoPack", () => api.kickPlayer(pid, "Snipe for Brainrots needs its texture pack! Tap APPLY on the pack prompt, then rejoin."));
      return;
    }
    SFB.safe("musicVol", () => { if (SFB.hasApi("setClientOption")) api.setClientOption(pid, "musicVolumeLevel", 0.5); });
    if (SFB.ensureSkinMesh) SFB.ensureSkinMesh(pid); // following character-skin mesh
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
    if (SFB.removeSkinMesh) SFB.removeSkinMesh(pid);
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

/* PICK UP (SFA): E/right-click a placed pen animal to send it back to the
 * backpack. AltAction repeats every ~50-150ms while held, so debounce. */
onPlayerClick = (pid) => {
  try {
    // Builder Wand corner A (left-click) — everything else is mob damage.
    if (SFB.wandClick && SFB.wandClick(pid, false)) return;
  } catch (e) { SFB.lastError = "onPlayerClick: " + e.message; }
};

onPlayerAltAction = (pid, _x, _y, _z, _block, targetEId) => {
  try {
    // Builder Wand corner B, then chair sitting, then SFA training tap:
    // AltAction while standing in your dummy circle doubles auto-fire
    // rate for 1.5s (2.5s cooldown, inside tapTrain).
    if (SFB.wandClick && SFB.wandClick(pid, true)) return;
    if (targetEId && SFB._chairParts && SFB._chairParts.has(targetEId) && SFB.sitChair) { SFB.sitChair(pid, targetEId); return; }
    if (SFB.tapTrain && SFB.tapTrain(pid)) return;
    // Scope toggle: alt-click with a scoped gun out (no target).
    if (!targetEId && SFB.toggleScopeHeld && SFB.toggleScopeHeld(pid)) return;
    if (!targetEId) return;
    const last = SFB._pickUpAt.get(pid) || -9999;
    if (SFB.tickCount - last < 10) return;
    SFB._pickUpAt.set(pid, SFB.tickCount);
    // Plaza NPCs first (Gun Shop / Bounty Hunter / Frost Machine stations).
    if (SFB.plazaNpcs && SFB.plazaNpcs.has(targetEId)) {
      SFB.plazaNpcAction(pid, SFB.plazaNpcs.get(targetEId));
      return;
    }
    if (!SFB.cloneOwner || SFB.cloneOwner.get(targetEId) !== pid) return;
    const mine = SFB.clones.get(pid);
    if (!mine) return;
    let uid = null;
    for (const [u, mid] of mine.entries()) if (mid === targetEId) { uid = u; break; }
    if (!uid) return;
    const st = SFB.loadState(pid);
    const inst = st.instances.find((i) => i.uid === uid);
    if (!inst || !inst.placed) return;
    inst.placed = false;
    const sp = SFB.speciesById[inst.speciesId];
    SFB.send(pid, "Picked up " + (sp ? sp.name : "animal") + " (backpack). Equip Best places your best lineup.", "#FFFFFF");
    SFB.sound(pid, "pickUp", 1.2);
    SFB.saveState(pid);
    if (SFB.refreshPenClones) SFB.refreshPenClones(pid);
    if (SFB.renderShopForPlayer) SFB.renderShopForPlayer(pid);
    if (SFB.updateHud) SFB.updateHud(pid);
  } catch (e) { SFB.lastError = "onPlayerAltAction:" + e.message; }
};

onPlayerBoughtShopItem = (pid, categoryKey, itemKey, item, userInput) => {
  try { return SFB.handleShopBought(pid, categoryKey, itemKey, userInput) ? true : false; }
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
    else if (cmd === "frost") SFB.frostAttempt(pid, arg || "1k");
    else if (cmd === "chest") SFB.claimFreeChest(pid);
    else if (cmd === "music") SFB.musicToggle(pid);
    else if (cmd === "zoom") { const zv = parseFloat(arg); if (arg && !isNaN(zv)) SFB.setScopeZoom(pid, zv); else SFB.toggleScope(pid); }
    else if (cmd === "skin") SFB.setSkin(pid, arg || "off");
    else if (cmd === "gift") SFB.claimGift(pid);
    else if (cmd === "group") SFB.claimGroup(pid);
    else if (cmd === "reroll") SFB.rerollQuests(pid);
    else if (cmd === "wand") SFB.giveWand(pid);
    else if (cmd === "fill") SFB.wandFill(pid, message.slice(5).trim());
    else if (cmd === "clear") SFB.wandClear(pid);
    else if (cmd === "egg") SFB.buyScaledEgg(pid);
    else if (cmd === "code") {
      SFB.redeemCode(pid, arg);
    } else if (cmd === "tap") {
      // SFA training tap boost (2x fire rate 1.5s, 2.5s cooldown).
      if (SFB.tapTrain(pid)) SFB.send(pid, "Tap boost! (2x fire rate)", "#4ADE80");
    } else if (cmd === "animtest" && SFB.cfg.debugCommands) {
      // Probe a built-in/pack animation clip on your dummy (or a beast):
      // !animtest head_wave — unknown clips silently play nothing.
      const slot = SFB.penByPlayer.get(pid);
      const target = (slot !== undefined && SFB.dummyBySlot.get(slot)) ||
        (SFB.beasts.size ? SFB.beasts.keys().next().value : null);
      if (!target) { SFB.send(pid, "No target to animate.", "#F87171"); }
      else if (!arg) { SFB.send(pid, "Usage: !animtest <clipName>", "#F87171"); }
      else {
        SFB.safe("animtest", () => api.animateEntity(target, arg, 0, 1));
        SFB.send(pid, "Played clip '" + arg + "' on " + target + " (nothing happens if the clip/mob combo doesn't exist).", "#FFFFFF");
      }
    } else if (cmd === "animtestme" && SFB.cfg.debugCommands) {
      // Probe whether animateEntity clips play on players (Phase 0).
      if (!arg) SFB.send(pid, "Usage: !animtestme <clipName> (unknown clips play nothing)", "#F87171");
      else {
        SFB.safe("animtestme", () => api.animateEntity(pid, arg, 0, 1));
        SFB.send(pid, "Played '" + arg + "' on you (watch yourself + ask a friend to confirm).", "#FFFFFF");
      }
    } else if (cmd === "pose" && SFB.cfg.debugCommands) {
      const poses = ["standing", "sitting", "zombie", "gliding", "driving", "sleeping", "riding"];
      if (!arg || (arg !== "none" && poses.indexOf(arg) < 0)) {
        SFB.send(pid, "Poses: " + poses.join(", ") + " (or none to clear)", "#F87171");
      } else {
        SFB.safe("pose", () => api.setPlayerPose(pid, arg === "none" ? null : arg));
        SFB.send(pid, "Pose: " + arg, "#FFFFFF");
      }
    } else if (cmd === "cap") {
      // SFA Range slider: temporarily cap Range (farm near zones/index).
      const st = SFB.loadState(pid);
      if (!arg || arg === "max" || arg === "off") {
        st.rangeCap = 0;
        SFB.send(pid, "Range cap off (full " + SFB.fmt(st.range) + ").", "#FFFFFF");
      } else {
        const v = SFB.parseAmount(arg);
        if (!isFinite(v) || v < 0) {
          SFB.send(pid, "Usage: !cap <amount|50K|2.5M|max> — caps your Range for near-zone farming.", "#F87171");
          return false;
        }
        if (SFB.cfg.rangeHardCap && v >= SFB.cfg.rangeHardCap) {
          st.rangeCap = SFB.cfg.rangeHardCap;
          SFB.send(pid, "MAX RANGE (13.3T).", "#4ADE80");
        } else st.rangeCap = v;
        SFB.send(pid, "Range capped at " + SFB.fmt(v) + " (!cap max to clear). Effective: " + SFB.fmt(SFB.effectiveRange(st)) + ".", "#4ADE80");
      }
      SFB.saveState(pid);
      if (SFB.updateHud) SFB.updateHud(pid);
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
    if (SFB.ensureWorldBuilt) SFB.ensureWorldBuilt(); // self-building map (queued once)
    if (SFB.stepWorldBuild) SFB.stepWorldBuild(); // place ~80 rects/tick until done
    if (SFB.ensureZoneSigns) SFB.ensureZoneSigns(); // once (flag-guarded)
    if (SFB.ensurePlazaNpcs) SFB.ensurePlazaNpcs(); // once (flag-guarded)
    if (SFB.ensureLeaderboards) SFB.ensureLeaderboards(); // once (flag-guarded)
    SFB.sampleBeasts();
    if (SFB.warpTick) SFB.warpTick(); // plaza <-> ledge step pads
    if (SFB.sitTick) SFB.sitTick(); // chair-sit drift check
    if (SFB.catchAnimTick) SFB.catchAnimTick(); // dice-roll card animation
    if (SFB.musicStep) SFB.musicStep(SFB.nowMs ? SFB.nowMs() : Date.now()); // hub music loop
    const ids = SFB.safe("getPlayerIds", () => api.getPlayerIds(), []) || [];
    // AFK training on the dummy circle every 0.5s (SFA).
    if (SFB.tickCount % 5 === 0) { // step every 5 ticks; cadence gate inside (tap = 5, base = 10)
      for (const pid of ids) SFB.autoTrainStep(pid);
    }
    if (SFB.tickCount % 20 === 0) {
      // Dialogue + catch-card auto-hide.
      if (SFB._dialogueHideAt && SFB._dialogueHideAt.size) {
        for (const [pid, hideAt] of Array.from(SFB._dialogueHideAt.entries())) {
          if (SFB.tickCount >= hideAt) SFB.hideDialogue(pid);
        }
      }
      if (SFB._upperHideAt && SFB._upperHideAt.size) {
        for (const [pid, hideAt] of Array.from(SFB._upperHideAt.entries())) {
          if (SFB.tickCount >= hideAt) {
            SFB.safe("upperClear", () => { if (SFB.hasApi("setClientOption")) api.setClientOption(pid, "middleTextUpper", ""); });
            SFB._upperHideAt.delete(pid);
          }
        }
      }
      SFB.maintainBeasts();
      if (SFB.sampleClones) SFB.sampleClones(); // pen clones ambling about
      // Online pen income: 1 second of accrual for every online player.
      for (const pid of ids) {
        const st = SFB.players.get(pid);
        if (st) {
          SFB.accrueIncome(pid, st, 1, 1);
          if (SFB.checkUnlockPopups) SFB.checkUnlockPopups(pid, st);
        }
        if (SFB.updateAtmosphere) SFB.updateAtmosphere(pid);
      }
      // Golden Sun schedule (SFA: 30 min cycle, 5 min duration).
      const active = SFB.goldenSunActive();
      if (active && !SFB._goldenSunWasActive) {
        SFB.broadcast("The GOLDEN SUN rises! At least half of all catches will be Gold or better!", "#FFD34D");
        for (const pid of ids) {
          SFB.updateHud(pid);
          SFB.sound(pid, "Epic1", 1);
          SFB.sayDialogue(pid, "The Golden Sun rises! At least half of all catches will be Gold or better!", "Golden Sun", "#FFD34D");
          const pen = SFB.penOf(pid);
          if (pen) SFB.fx(pen.spawn, "yellowFirecrackerLarge");
        }
      } else if (!active && SFB._goldenSunWasActive) {
        SFB.broadcast("The Golden Sun sets.", "#FFD34D");
        for (const pid of ids) {
          SFB.updateHud(pid);
          SFB.sayDialogue(pid, "The Golden Sun sets. Back to normal luck.", "Golden Sun", "#FFD34D");
        }
      }
      SFB._goldenSunWasActive = active;
      if (!active && SFB.tickCount >= SFB._nextGoldenSunTick) {
        SFB._goldenSunUntilTick = SFB.tickCount + SFB.cfg.goldenSunDurationTicks;
        SFB._nextGoldenSunTick = SFB._goldenSunUntilTick + SFB.cfg.goldenSunEveryTicks;
      }
      // Blizzard schedule (SFA: 30 min cycle offset from Golden Sun, 5 min).
      if (SFB.blizzardActive) {
        const bliz = SFB.blizzardActive();
        if (bliz && !SFB._blizzardWasActive) {
          SFB.startBlizzard();
          const znames = SFB._blizzardZones.map((id) => SFB.zoneById(id).name).join(", ");
          for (const pid of ids) {
            SFB.sound(pid, "snow1", 1);
            SFB.sayDialogue(pid, "BLIZZARD! " + znames + " are frozen — hunt Frost Moths for shards!", "Blizzard", "#BFEFFF");
          }
        }
        else if (!bliz && SFB._blizzardWasActive) SFB.endBlizzard();
        SFB._blizzardWasActive = bliz;
        if (!bliz && SFB.tickCount >= SFB._nextBlizzardTick) {
          SFB._blizzardUntilTick = SFB.tickCount + SFB.cfg.blizzardDurationTicks;
          SFB._nextBlizzardTick = SFB._blizzardUntilTick + SFB.cfg.blizzardEveryTicks;
        }
        if (SFB.maintainMoths) SFB.maintainMoths(false);
      }
    }
    if (SFB.tickCount % 200 === 0) {
      for (const pid of ids) {
        const st = SFB.players.get(pid);
        if (st) { st.lastSeenMs = SFB.now(); SFB.saveState(pid); }
        if (SFB.syncLeaderboardValues) SFB.syncLeaderboardValues(pid); // global boards
        if (SFB.refreshPenClones) SFB.refreshPenClones(pid, true);
      }
    }
  } catch (e) { SFB.lastError = "tick:" + e.message; }
};
