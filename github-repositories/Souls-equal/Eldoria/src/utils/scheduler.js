/*
 * Scheduler en ticks, replié du projet Block Pirate via Dungeon-Break.
 *
 * Les délais sont en ticks Bloxd (20 par seconde), pas en millisecondes. Il n'y
 * a ni `setTimeout` ni `setInterval` natifs : `step()` est appelé exactement une
 * fois depuis le `tick` du monde. Un callback qui lève est compté, journalisé un
 * nombre borné de fois, puis désactivé : une tâche fautive ne peut pas figer le
 * reste du monde.
 */

const MAX_CONSECUTIVE_FAILURES = 4;
const MAX_ERROR_LOGS_PER_TIMER = 3;

let currentTick = 0;
let timers = [];

function createTimer(callback, delayTicks, intervalTicks) {
  if (typeof callback !== "function") {
    throw new TypeError("A scheduled callback must be a function.");
  }

  const delay = Math.max(0, Math.ceil(Number(delayTicks) || 0));
  const timer = {
    callback,
    nextTick: currentTick + delay,
    interval: intervalTicks,
    active: true,
    consecutiveFailures: 0,
    loggedFailures: 0,
  };

  timers.push(timer);

  return {
    stop() {
      timer.active = false;
    },
  };
}

export function setTimeout(callback, delayTicks) {
  return createTimer(callback, delayTicks, 0);
}

export function setInterval(callback, intervalTicks) {
  const interval = Math.max(1, Math.ceil(Number(intervalTicks) || 0));
  return createTimer(callback, interval, interval);
}

/** Nombre de tâches vivantes : sert aux diagnostics `/eld debug`. */
export function pendingCount() {
  return timers.length;
}

/**
 * Vide les tâches et remet l'horloge à zéro.
 *
 * Seuls les tests l'appellent : un fichier `node --test` fait vivre plusieurs
 * mondes à la suite, et une liste de tâches qui survit d'un monde à l'autre fait
 * passer un test pour la mauvaise raison.
 */
export function reset() {
  currentTick = 0;
  timers = [];
}

function logTimerError(error) {
  try {
    const message = error && error.message ? error.message : String(error);
    let extra = "";
    try {
      if (error && error.stack) extra = " " + String(error.stack).split("\n")[1].trim();
    } catch (_) {}
    if (typeof api !== "undefined" && api && typeof api.log === "function") {
      api.log(`[Scheduler] ${message}${extra}`);
    }
  } catch (_) {
    // Une erreur de journalisation ne doit jamais empêcher les autres tâches.
  }
}

export function step() {
  currentTick += 1;

  // Itération descendante : une tâche peut être retirée pendant le parcours.
  for (let index = timers.length - 1; index >= 0; index -= 1) {
    const timer = timers[index];

    if (!timer.active) {
      timers.splice(index, 1);
      continue;
    }
    if (currentTick < timer.nextTick) continue;

    try {
      timer.callback();
      timer.consecutiveFailures = 0;
    } catch (error) {
      timer.consecutiveFailures += 1;
      if (timer.loggedFailures < MAX_ERROR_LOGS_PER_TIMER) {
        timer.loggedFailures += 1;
        logTimerError(error);
      }
      if (timer.consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
        timer.active = false;
      }
    }

    if (!timer.active || timer.interval === 0) {
      timers.splice(index, 1);
    } else {
      // Au plus une exécution par tick, même si le serveur a pris du retard.
      timer.nextTick = currentTick + timer.interval;
    }
  }
}
