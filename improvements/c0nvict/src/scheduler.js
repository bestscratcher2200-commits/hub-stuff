// Scheduler central du jeu. Les délais sont exprimés en millisecondes et
// l'horloge utilise api.now() lorsque le moteur Bloxd est disponible.
//
// Les handles retournés par setTimeout/setInterval/run ont tous une méthode
// stop(), ce qui permet d'annuler une action sans laisser de callback orphelin.

let currentTime = 0;
let nextTimerId = 1;
const timers = new Map();
const coroutines = new Set();

function engineNow() {
  try {
    if (typeof api !== "undefined" && typeof api.now === "function") {
      const value = api.now();
      if (Number.isFinite(value)) return value;
    }
  } catch (e) {}
  return currentTime;
}

function asNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function reportError(kind, error) {
  try {
    if (typeof api !== "undefined" && typeof api.log === "function") {
      api.log(`[Scheduler] ${kind}`, error);
    }
  } catch (e) {}
}

function makeHandle(timer) {
  return {
    id: timer.id,
    stop: () => {
      timer.active = false;
      timers.delete(timer.id);
    },
  };
}

export function setTimeout(fn, delay = 0) {
  if (typeof fn !== "function") throw new TypeError("setTimeout attend une fonction");
  const timer = {
    id: nextTimerId++,
    fn,
    interval: null,
    at: engineNow() + Math.max(0, asNumber(delay, 0)),
    active: true,
  };
  timers.set(timer.id, timer);
  return makeHandle(timer);
}

export function setInterval(fn, interval = 1) {
  if (typeof fn !== "function") throw new TypeError("setInterval attend une fonction");
  const delay = Math.max(1, asNumber(interval, 1));
  const timer = {
    id: nextTimerId++,
    fn,
    interval: delay,
    at: engineNow() + delay,
    active: true,
  };
  timers.set(timer.id, timer);
  return makeHandle(timer);
}

// Aliases lisibles pour les appels métier : after(1000, fn), every(500, fn).
export function after(delay, fn) {
  return setTimeout(fn, delay);
}

export function every(interval, fn) {
  return setInterval(fn, interval);
}

export function cancel(handle) {
  if (handle && typeof handle.stop === "function") handle.stop();
}

export function sleep(t) {
  return { type: "sleep", t: Math.max(0, asNumber(t, 0)) };
}

export function until(fn) {
  if (typeof fn !== "function") throw new TypeError("until attend une fonction");
  return { type: "until", fn };
}

export function run(generator) {
  if (!generator || typeof generator.next !== "function") {
    throw new TypeError("run attend un générateur");
  }
  const entry = {
    generator,
    wait: engineNow(),
    condition: null,
    active: true,
  };
  coroutines.add(entry);
  return {
    stop: () => {
      entry.active = false;
      coroutines.delete(entry);
    },
  };
}

/** Avance le scheduler. `now` est optionnel et surtout utile pour les tests. */
export function step(now) {
  const timestamp = Number.isFinite(now) ? now : engineNow();
  currentTime = timestamp;

  const due = [];
  for (const timer of [...timers.values()]) {
    if (!timer.active) {
      timers.delete(timer.id);
      continue;
    }
    if (timer.at <= timestamp) due.push(timer);
  }
  due.sort((a, b) => a.at - b.at || a.id - b.id);

  for (const timer of due) {
    if (!timer.active || !timers.has(timer.id)) continue;
    if (timer.interval === null) timers.delete(timer.id);
    else timer.at = timestamp + timer.interval;

    try {
      timer.fn(timestamp);
    } catch (error) {
      reportError("timer", error);
    }
  }

  for (const entry of [...coroutines]) {
    if (!entry.active) {
      coroutines.delete(entry);
      continue;
    }
    if (entry.wait > timestamp) continue;
    if (entry.condition) {
      try {
        if (!entry.condition()) continue;
      } catch (error) {
        reportError("condition", error);
        coroutines.delete(entry);
        continue;
      }
    }

    let result;
    try {
      result = entry.generator.next();
    } catch (error) {
      reportError("coroutine", error);
      coroutines.delete(entry);
      continue;
    }
    if (result.done) {
      coroutines.delete(entry);
      continue;
    }

    const value = result.value;
    if (!value) {
      entry.wait = timestamp;
      entry.condition = null;
    } else if (typeof value === "object" && (value.type === "sleep" || "t" in value)) {
      entry.wait = timestamp + Math.max(0, asNumber(value.t, 0));
      entry.condition = null;
    } else if (typeof value === "object" && (value.type === "until" || typeof value.fn === "function")) {
      entry.wait = timestamp;
      entry.condition = value.fn;
    }
  }
}

export function getTime() {
  return currentTime;
}

export function getTimerCount() {
  return timers.size;
}

// Conservés pour les outils de debug existants.
export function __time() {
  return currentTime;
}

export function __coroutineCount() {
  return coroutines.size;
}

export function resetScheduler() {
  for (const timer of timers.values()) timer.active = false;
  timers.clear();
  for (const entry of coroutines) entry.active = false;
  coroutines.clear();
  currentTime = 0;
  nextTimerId = 1;
}
