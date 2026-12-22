/* HUD line + welcome/tutorial/stats/board text (SFA-style $ shorthand). */
SFB.updateHud = function (pid) {
  const st = SFB.loadState(pid);
  const nz = SFB.nextZone(st);
  const eff = SFB.effectiveRange(st);
  const text = "$" + SFB.fmt$(st.coins) + " | Range " + SFB.fmt(eff) +
    " | $" + SFB.fmt$(SFB.penIncome(st)) + "/s" +
    (nz ? " | Next: " + nz.name + " " + SFB.fmt(nz.gate) : " | All biomes open") +
    (SFB.goldenSunActive() ? " | GOLDEN SUN!" : "");
  SFB.safe("middleTextLower", () => {
    if (SFB.hasApi("setClientOption")) api.setClientOption(pid, "middleTextLower", text);
  });
};

/* SFA's 7-step first-join tutorial, compressed to on-screen guidance. */
SFB.sendTutorial = function (pid, st) {
  if (st.tutorialStep > 0) return;
  st.tutorialStep = 1;
  const lines = [
    "Welcome to Snipe For Brainrots! 1) Shoot a beast in the lane — gun dice roll Luck.",
    "2) Caught brainrots land in your pen and print $/s. 3) Buy the $1 Wood Dummy in the Shop.",
    "4) Stand on your dummy circle to auto-train Range. 5) Range unlocks farther biomes.",
    "6) Buy better guns (more dice = bigger sizes/mutations). 7) Fill the Index for trails!",
    "Open the Shop for Guns / Dummies / Plot / Sell / Index. Type !help for commands.",
  ];
  for (const line of lines) SFB.send(pid, line, "#FFFFFF");
};

SFB.sendHelp = function (pid) {
  const lines = [
    "SNIPE FOR BRAINROTS — snipe brainrots down the lane, roll dice, fill your pen!",
    "Shoot beasts within your Range gates. Dice multiply Luck -> sizes + mutations.",
    "Stand on your dummy circle to auto-train Range every 0.5s.",
    "Commands: !help !stats !board !equipbest !selldup !sellall !farm !frost !egg",
    "!buy <sidekick|bandit|thumper|prairie|talon|bushwhacker|ridgeback|longhorn|riptide|glacier|stormcaller|venomfang|hexblade|overdrive|magmacore|sunspear|phoenix|dragonborne|voidreaper|celestial|abductor>",
    "!dummy (buy next dummy) · !code <code>",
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
    " | Backpack " + st.instances.length + " | Index " + seenCount + "/168" +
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
