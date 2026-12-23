/* HUD line + welcome/tutorial/stats/board text (SFA-style $ shorthand). */
SFB.updateHud = function (pid) {
  const st = SFB.loadState(pid);
  const nz = SFB.nextZone(st);
  const eff = SFB.effectiveRange(st);
  const text = "$" + SFB.fmt$(st.coins) + " | Range " + SFB.fmt(eff) +
    " | $" + SFB.fmt$(SFB.penIncome(st)) + "/s" +
    " | " + SFB.gunById(st.gunId).name + ((SFB._scoped && (SFB._scoped.get(pid) || 1) > 1) ? " (x" + Math.round((SFB._scoped.get(pid) || 1) * 100) / 100 + ")" : "") +
    (nz ? " | Next: " + nz.name + " " + SFB.fmt(nz.gate) : " | All biomes open") +
    ((st.frostShards || 0) > 0 ? " | " + st.frostShards.toLocaleString() + " shards" : "") +
    ((st.luckySnipes || 0) > 0 ? " | LUCKY x" + st.luckySnipes : "") +
    (SFB.goldenSunActive() ? " | GOLDEN SUN!" : "") +
    ((st.rangeCap || 0) > 0 ? " | CAP " + SFB.fmt(st.rangeCap) : "") +
    (SFB.blizzardActive && SFB.blizzardActive() ? " | BLIZZARD!" : "");
  SFB.safe("middleTextLower", () => {
    if (SFB.hasApi("setClientOption")) api.setClientOption(pid, "middleTextLower", text);
  });
  // SFA objective banner (frames): persistent top-centre instruction —
  // "HUNT YOUR FIRST ANIMAL!" until the first capture, then
  // "SHOOT AN ANIMAL!" (still up at 29:59 in the video). Yields while a
  // catch card occupies the same slot; resumes after the card clears.
  SFB.safe("objectiveBanner", () => {
    if (!SFB.hasApi("setClientOption")) return;
    const cardUntil = SFB._upperHideAt ? (SFB._upperHideAt.get(pid) || 0) : 0;
    if (SFB.tickCount < cardUntil) return;
    api.setClientOption(pid, "middleTextUpper", {
      str: st.stats.captures === 0 ? "HUNT YOUR FIRST ANIMAL!" : "SHOOT AN ANIMAL!",
      style: { color: "#FFFFFF", fontWeight: "bold" },
    });
  });
  // TODO(minimap): sm1's Minimap Maker pack CSS/code takes over the
  // right-side box — delete this rightInfoText call when merging it
  // (compassTarget stays). See TOOLING.md "Bloxd Minimap Maker".
  // Right info box: next-zone progress in that zone's tint. Compass points
  // at the player's own plot so nobody gets lost walking the lane back.
  const pen = SFB.cfg.pens[SFB.penByPlayer.get(pid)];
  SFB.safe("rightInfo", () => {
    if (!SFB.hasApi("setClientOption")) return;
    api.setClientOption(pid, "rightInfoText", nz
      ? { str: "NEXT: " + nz.name + " " + SFB.fmt(nz.gate), style: { color: nz.tint, fontWeight: "bold" } }
      : { str: "MAX RANGE", style: { color: "#FFD34D", fontWeight: "bold" } });
    if (pen) api.setClientOption(pid, "compassTarget", pen.spawn.slice());
  });
};

/* SFA's 7-step first-join tutorial, compressed to on-screen guidance. */
SFB.sendTutorial = function (pid, st) {
  if (st.tutorialStep > 0) return;
  st.tutorialStep = 1;
  const lines = [
    "Welcome to Snipe For Brainrots! 1) Shoot a beast in the lane — gun dice roll Luck.",
    "2) Catches land in your BACKPACK — use EQUIP BEST in the Shop to place your best lineup in the pen.",
    "3) Right-click/E a pen animal to PICK IT UP back into the backpack. 4) Buy the $1 Wood Dummy; stand on its circle to auto-train.",
    "5) Range unlocks farther biomes. 6) Better guns = more dice = bigger sizes/mutations. 7) Fill the Index for trails!",
    "During a BLIZZARD, hunt Frost Moths in frozen zones for Frost Shards (Frost Machine at Snow).",
    "Open the Shop for Guns / Dummies / Plot / Sell / Index. Type !help for commands.",
  ];
  for (const line of lines) SFB.send(pid, line, "#FFFFFF");
};

SFB.sendHelp = function (pid) {
  const lines = [
    "SNIPE FOR BRAINROTS — snipe brainrots down the lane, roll dice, fill your pen!",
    "Shoot beasts within your Range gates. Dice multiply Luck -> sizes + mutations.",
    "Catches go to the BACKPACK. EQUIP BEST (Shop) fills the pen; E/right-click a pen animal to PICK UP.",
    "Stand on your dummy circle to auto-train Range every 0.5s. Sell price = 60s of pen income.",
    "Blizzards freeze 3 zones - Frost Moths drop Frost Shards for the Frost Machine (Snow biome).",
    "Commands: !help !stats !board !equipbest !selldup !sellall !farm !egg !chest !music",
    "!frost 1k|2k|5k (spend shards to freeze your best backpack brainrot)",
    "!buy <sidekick|bandit|thumper|prairie|talon|bushwhacker|ridgeback|longhorn|riptide|glacier|stormcaller|venomfang|hexblade|overdrive|magmacore|sunspear|phoenix|dragonborne|voidreaper|celestial|abductor>",
    "!dummy (buy next dummy) · !code <code> · !skin <name|off> · !gift · !zoom",
    "!wand + !fill <block> / !clear — Creative builder tool",
    "!group (10 min 2x Money+Range, once) · !reroll (daily bounties, once/day)",
  ];
  for (const line of lines) SFB.send(pid, line, "#FFFFFF");
};

SFB.sendStats = function (pid) {
  const st = SFB.loadState(pid);
  const gun = SFB.gunById(st.gunId);
  const b = SFB.trailBonuses(st);
  const seenCount = Object.keys(st.indexSeen).length;
  SFB.send(pid, "Cash $" + SFB.fmt$(st.coins) + " | Range " + SFB.fmt(SFB.effectiveRange(st)) +
    " (" + SFB.fmt(st.range) + " base) | Gun " + gun.name + " (" + SFB.rngCore.diceLabel(gun) + ")" +
    " | Pen $" + SFB.fmt$(SFB.penIncome(st)) + "/s (" + SFB.placedCount(st) + "/" + SFB.penSlotsOf(st) + " slots, Farm Lv " + st.farmLevel + ")" +
    " | Backpack " + st.instances.length + " | Shards " + (st.frostShards || 0).toLocaleString() +
    " (tries " + (st.frostTries || 0) + ", boost tokens " + (st.frostBoostTokens || 0) + ") | Lucky Snipes " + (st.luckySnipes || 0) +
    " | Index " + seenCount + "/" + SFB.species.length +
    " | Trails +" + b.cashPct + "% cash +" + b.rangePct + "% Range" +
    " | Captures " + st.stats.captures, "#FFFFFF");
};

SFB.sendBoard = function (pid) {
  const ids = SFB.safe("getPlayerIds", () => api.getPlayerIds(), []) || [];
  const rows = [];
  for (const other of ids) {
    const st = SFB.loadState(other);
    const name = SFB.safe("getEntityName", () => api.getEntityName(other), other);
    rows.push({ name, worth: SFB.collectionWorth(st), captures: st.stats.captures, income: SFB.penIncome(st) });
  }
  rows.sort((a, b) => b.worth - a.worth);
  SFB.send(pid, "--- Richest hunters in this lobby ---", "#FACC15");
  rows.slice(0, 8).forEach((r, i) => {
    SFB.send(pid, (i + 1) + ". " + r.name + " — worth $" + SFB.fmt$(r.worth) + ", $" + SFB.fmt$(r.income) + "/s, " + r.captures + " captures", "#FFFFFF");
  });
};
