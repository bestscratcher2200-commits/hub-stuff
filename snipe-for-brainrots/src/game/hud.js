/* HUD line + welcome/stats text. SialoHUD via middleTextLower (guarded —
 * shop UI carries the detailed stats if client options differ live). */
SFB.updateHud = function (pid) {
  const st = SFB.loadState(pid);
  const nz = SFB.nextZone(st);
  const text = SFB.fmt(st.coins) + " coins | Range " + SFB.fmt(st.range) +
    " | " + SFB.fmt(SFB.penIncome(st)) + "/s" +
    (nz ? " | Next: " + nz.name + " " + nz.gate : " | All zones open");
  SFB.safe("middleTextLower", () => {
    if (SFB.hasApi("setClientOption")) api.setClientOption(pid, "middleTextLower", text);
  });
};

SFB.sendHelp = function (pid) {
  const lines = [
    "SNIPE FOR BRAINROTS — shoot beasts down the lane, roll dice, fill your pen!",
    "Shoot your dummy to gain Range. Range unlocks farther zones.",
    "Hit a beast within your Range to capture it. Dice multiply your Luck.",
    "Open the Shop (default key) for Guns / Dummies / Pen / Sell.",
    "Commands: !help !stats !board !equipbest !selldup !sellall !buy <bow|crossbow|m1911|mp40|m16|ak47|voidlance> !dummy !buyslot",
  ];
  for (const line of lines) SFB.send(pid, line, "#FFFFFF");
};

SFB.sendStats = function (pid) {
  const st = SFB.loadState(pid);
  const gun = SFB.gunById(st.gunId);
  const total = st.instances.length;
  SFB.send(pid, "Coins " + SFB.fmt(st.coins) + " | Range " + SFB.fmt(st.range) +
    " | Gun " + gun.name + " (" + SFB.diceLabel(gun) + ")" +
    " | Pen " + SFB.fmt(SFB.penIncome(st)) + "/s (" + st.penSlots + " slots)" +
    " | Brainrots " + total + " | Captures " + st.stats.captures +
    " | Perfects " + st.stats.perfects + " | Best longshot " + st.stats.bestLongshot, "#FFFFFF");
};

SFB.sendBoard = function (pid) {
  const ids = SFB.safe("getPlayerIds", () => api.getPlayerIds(), []) || [];
  const rows = [];
  for (const other of ids) {
    const st = SFB.loadState(other);
    let worth = 0;
    for (const inst of st.instances) {
      const sp = SFB.speciesById[inst.speciesId];
      if (sp) worth += SFB.rngCore.instanceValue(sp, SFB.rngCore.sizeById(inst.sizeId), SFB.rngCore.mutationById(inst.mutationId));
    }
    const name = SFB.safe("getEntityName", () => api.getEntityName(other), other);
    rows.push({ name, worth, captures: st.stats.captures });
  }
  rows.sort((a, b) => b.worth - a.worth);
  SFB.send(pid, "--- Richest hunters in this lobby ---", "#FACC15");
  rows.slice(0, 8).forEach((r, i) => {
    SFB.send(pid, (i + 1) + ". " + r.name + " — worth " + SFB.fmt(r.worth) + " coins, " + r.captures + " captures", "#FFFFFF");
  });
};
