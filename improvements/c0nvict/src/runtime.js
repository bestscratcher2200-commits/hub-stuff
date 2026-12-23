import { arcaneInit, arcaneTick } from "./arcane.js";
import { tickPet } from "./pet.js";
import { dragonTick } from "./Ice_Fire.js";
import { tickBossArena } from "./bosses.js";
import { cleanupTraders, setupTraders, tickTraders } from "./trades.js";
import { getQuestRightInfo, selfHealNpcs, spawnCrafterNPC, tickQuest } from "./quest.js";
import { tickTutorial } from "./tutorial.js";
import { tickIntro } from "./intro.js";
import { selfHealWaypoints, spawnAllWaypoints } from "./teleport.js";
import { setupWorld, tickMapMarkers } from "./world.js";
import { binTick } from "./bin.js";
import { weatherTick } from "./weather.js";
import { registerMobDrops } from "./mobs.js";
import { registerShopItems } from "./shop.js";
import { leaderBoard, refreshLeaderboard, removePodium, updateLeaderboard } from "./leaderboard.js";
import { eqMeshes, regenMana, tickState } from "./state.js";
import { refreshPlayerUI, TIPS } from "./hud.js";
import { processBurningEntities } from "./spells.js";
import { resetScheduler, setInterval as scheduleInterval, step as stepScheduler } from "./scheduler.js";

let initialized = false;

/** Initialise une seule fois les services partagés par les callbacks Bloxd. */
export function initializeGame() {
  if (initialized) return;
  initialized = true;

  setupWorld();
  registerMobDrops();
  registerShopItems();
  setupTraders();
  arcaneInit();
  spawnAllWaypoints();
  refreshLeaderboard();

  // Le podium reste synchronisé avec les niveaux sans poller le tick principal.
  scheduleInterval(() => {
    try { refreshLeaderboard(); } catch (e) {}
  }, 5000);
}

/** Libère les timers et les ressources gérés par le runtime. */
export function shutdownGame() {
  resetScheduler();
  removePodium();
  cleanupTraders();
  initialized = false;
}

export function tickGame() {
  const eqNow = api.now();
  stepScheduler(eqNow);

  try {
    for (let i = eqMeshes.length - 1; i >= 0; i--) {
      const m = eqMeshes[i];
      try {
        if (!m || !Number.isFinite(m.start) || !Number.isFinite(m.dur) || !Number.isFinite(m.delay) || !Number.isFinite(m.x) || !Number.isFinite(m.baseY) || !Number.isFinite(m.z) || !Number.isFinite(m.lift) || !Number.isFinite(m.phase)) {
          try { api.deleteMeshEntity(m.id); } catch (e) {}
          eqMeshes.splice(i, 1);
          continue;
        }
        const elapsed = (eqNow - m.start) / 1000 - m.delay;
        if (elapsed < 0) continue;
        if (elapsed >= m.dur) {
          try { api.deleteMeshEntity(m.id); } catch (e) {}
          eqMeshes.splice(i, 1);
          continue;
        }
        const p = elapsed / m.dur;
        if (!Number.isFinite(p)) {
          try { api.deleteMeshEntity(m.id); } catch (e) {}
          eqMeshes.splice(i, 1);
          continue;
        }
        const wave = p < 0.2 ? p / 0.2 : p < 0.72 ? 1 : 1 - (p - 0.72) / 0.28;
        const shake = Math.sin(elapsed * 42 + m.phase) * 0.06 * wave;
        const newY = m.baseY + m.lift * wave + shake;
        if (!Number.isFinite(newY)) {
          try { api.deleteMeshEntity(m.id); } catch (e) {}
          eqMeshes.splice(i, 1);
          continue;
        }
        api.setPosition(m.id, m.x, newY, m.z);
      } catch (e) {
        try { eqMeshes.splice(i, 1); } catch (e2) {}
      }
    }
  } catch (e) {}

  try { arcaneTick(); } catch (e) {}
  try { tickPet(); } catch (e) {}
  try { dragonTick(); } catch (e) {}
  try { tickBossArena(); } catch (e) {}
  try { tickTraders(); } catch (e) {}
  try { tickQuest(); } catch (e) {}
  try { tickTutorial(); } catch (e) {}
  try { tickIntro(); } catch (e) {}
  try { tickMapMarkers(); } catch (e) {}
  try { binTick(); } catch (e) {}
  tickState.tickCount++;

  try { selfHealNpcs(); } catch (e) {}
  try { selfHealWaypoints(); } catch (e) {}

  if (tickState.tickCount % 20 === 0) {
    try { spawnCrafterNPC(); } catch (e) {}
  }

  if (tickState.tickCount % 1100 === 0) {
    try {
      let tip = TIPS[tickState.tipCount];
      if (!tip) {
        tickState.tipCount = 0;
        tip = TIPS[0];
      }
      tickState.tipCount++;
      api.broadcastMessage(tip, { color: "cyan" });
    } catch (e) {}
  }

  try {
    const pids = api.getPlayerIds();
    if (pids.length === 0) return;

    const pid = pids[tickState.tickCount % pids.length];
    if (pid) updateLeaderboard(leaderBoard, pid);

    const now = api.now();

    pids.forEach((pId) => {
      try {
        regenMana(pId);
      } catch (e) {}

      try { refreshPlayerUI(pId, getQuestRightInfo(pId)); } catch (e) {}
    });

    try { processBurningEntities(now); } catch (e) {}
    try { weatherTick(); } catch (e) {}
  } catch (e) {}
}
