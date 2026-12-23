// CodeLoaderV2
// copyright 2025 kentaki
// MIT License
// https://opensource.org/licenses/MIT
// Version 2.3.2

/*============config=================*/
const allowedDbIds = []; // Configure trusted owner DB IDs explicitly.
const DisplayLog = true;
const DisplayDEBUGLog = false;
const SaveDestination = [0, 0, 0];
const WorldCallbacks = [
  "tick",
  "onPlayerJoin",
  "onPlayerClick"
];
/*=============================================*/

let tickCount = 0, tickInitialized = false;
const loadedModules = {}, loadedCodes = {}, codeNameMap = {}, registeredCallbacks = {}, eventInProgress = {}, extraArgs = {}, loadingFlags = {}, playerInitFlags = {};
const initializedPlayers = new Set();

for (const cbName of WorldCallbacks) {
  if (!registeredCallbacks[cbName]) registeredCallbacks[cbName] = {};
  globalThis[cbName] = (...args) => {
    if (cbName === "onPlayerJoin" && args.length === 1) {
      const pid = args[0];
      if (!pid || initializedPlayers.has(pid)) return;
      initializedPlayers.add(pid);
    }
    return callEvent(cbName, ...args);
  };
}

function log(msg) { if (DisplayLog) api.log(msg); }
function DEBUGlog(msg) { if (DisplayDEBUGLog) api.log(msg); }
function isAuthorized(playerId) { try { return allowedDbIds.includes(api.getPlayerDbId(playerId).toLowerCase()); } catch { return false; } }
function getCodeMetaData() { const d = api.getBlockData(...SaveDestination)?.persisted?.shared?.text; return d ? JSON.parse(d) : {}; }

function saveCodeMetadata(position, meta) {
  try {
    const blockData = api.getBlockData(...SaveDestination);
    // Never replace a block when metadata cannot be read.
    if (!blockData || !api.getBlock(...SaveDestination)) throw new Error("Metadata block is unavailable; no write performed");
    const raw = blockData?.persisted?.shared?.text;
    let existing = {};
    if (raw !== undefined && raw !== null) {
      if (typeof raw !== "string") throw new Error("Metadata is not text; no write performed");
      existing = JSON.parse(raw);
      if (!existing || typeof existing !== "object" || Array.isArray(existing)) throw new Error("Metadata is not an object; no write performed");
    }
    const key = JSON.stringify(position);
    existing[key] = {
      codeName: meta.codeName,
      codeType: meta.codeType || "auto",
      creator: meta.creator || "unknown",
      checksum: meta.checksum || "",
      dependsOn: meta.dependsOn || []
    };
    api.setBlockData(...SaveDestination, { persisted: { shared: { text: JSON.stringify(existing) } } });
    log(`Metadata saved at ${position}, key: ${key}`);

    if (meta.codeName) {
      try { loadCode(position, meta.codeName); log(`HotReloaded code "${meta.codeName}" at ${position}`); } 
      catch (err) { DEBUGlog(`[HotReload Error] ${meta.codeName}: ${err.stack||err.message}`); }
    }
  } catch (err) {
    api.log(`Metadata save failed or could not be confirmed at ${position}; check the block: ${err.message || err}`);
  }
}

function registerCallbacksFromSandbox(sandbox, codeName) {
  unregisterCallbacksByCode(codeName);
  for (const cbName of WorldCallbacks) {
    const fn = sandbox[cbName];
    if (typeof fn === "function") {
      const wrapped = wrapCallback(fn, cbName, codeName);
      if (!registeredCallbacks[cbName]) registeredCallbacks[cbName] = {};
      registeredCallbacks[cbName][codeName] = [wrapped];
      log(`[auto] callback registered: ${cbName} (${codeName})`);
    }
  }
}

function unregisterCallbacksByCode(codeName) {
  for (const evt in registeredCallbacks) {
    if (registeredCallbacks[evt][codeName]) delete registeredCallbacks[evt][codeName];
  }
}

function wrapCallback(fn, cbName, codeName) {
  if (fn._wrapped) return fn;
  const wrapped = (...args) => { try { return fn(...args); } catch(e) { api.log(`[Error] in ${cbName} (${codeName}): ${e.stack||e.message}`); } };
  wrapped._wrapped = true;
  wrapped._original = fn;
  wrapped._codeName = codeName;
  return wrapped;
}

function sandboxRequire(codeName) {
  if (!codeNameMap[codeName]) throw new Error(`Code '${codeName}' not found`);
  if (loadingFlags[codeName]) throw new Error(`Circular dependency detected: ${codeName}`);
  if (!loadedCodes[codeName] || !loadedCodes[codeName].loadedSuccessfully) {
    loadingFlags[codeName] = true;
    loadCode(codeNameMap[codeName].position, codeName);
    loadingFlags[codeName] = false;
    if (!loadedCodes[codeName].loadedSuccessfully) throw new Error(`Failed to load code '${codeName}'`);
  }
  return loadedModules[codeName];
}

function loadCode(pos, codeName) {
  unregisterCallbacksByCode(codeName);
  try {
    const blockData = api.getBlockData(...pos);
    if (!blockData?.persisted?.shared?.text) return;

    let codeText = blockData.persisted.shared.text;
    codeText = codeText.replace(/saveCodeMetadata\s*\([^)]*\)\s*;?/g, "");

    (function(){
      const module = { exports: {} };
      const exports = module.exports;
      const api = globalThis.api;
      const SaveDestination = globalThis.SaveDestination;
      const require = sandboxRequire;
      const console = globalThis.console;
      eval(codeText);
      loadedModules[codeName] = module.exports;
    })();

    registerCallbacksFromSandbox(globalThis, codeName);

    if (typeof globalThis.onPlayerJoin === "function") {
      const players = api.getPlayerIds(); 
      for (const pid of players) {
        if (!playerInitFlags[pid]) {
          try { globalThis.onPlayerJoin(pid, true); } catch (e) { api.log(`[Error] onPlayerJoin for ${pid}: ${e.stack||e.message}`); }
          playerInitFlags[pid] = true;
        }
      }
    }

    const allMeta = getCodeMetaData();
    const metaFromBlock = allMeta[JSON.stringify(pos)];
    const creator = metaFromBlock?.creator || "unknown";
    codeNameMap[codeName] = {
      position: pos,
      meta: {
        codeName,
        codeType: metaFromBlock?.codeType || "auto",
        creator,
        dependsOn: metaFromBlock?.dependsOn || []
      }
    };

    loadedCodes[codeName] = { pos, loadedSuccessfully: true };
    log(`Code "${codeName}" loaded successfully`);
  } catch (err) {
    loadedCodes[codeName] = { pos, loadedSuccessfully: false, errorMessage: err.message };
    api.log(`Error loading code "${codeName}":\n${err.stack || err.message}`);
  }
}
function loadAllAutoCodes() {
  const allMeta = getCodeMetaData();
  for (const [posKey, meta] of Object.entries(allMeta)) {
    if (meta.codeType !== "auto") continue;
    try { loadCode(JSON.parse(posKey), meta.codeName); }
    catch(e) { DEBUGlog(`Failed to load auto code '${meta.codeName}': ${e.stack||e.message}`); }
  }
}

function callEvent(evt, ...args) {
  if (eventInProgress[evt]) return undefined;
  const byCode = registeredCallbacks[evt];
  if (!byCode) return undefined;

  eventInProgress[evt] = true;
  try {
    for (const [codeName, listeners] of Object.entries(byCode)) {
      for (let i = 0; i < listeners.length; i++) {
        const cb = listeners[i];
        try {
          const extras = typeof extraArgs[evt] === "function" ? (extraArgs[evt](...args)||[]) : [];
          const result = cb(...args, ...extras);
          if (result !== undefined) return result;
        } catch(e) {
          DEBUGlog(`[debug] Error in ${evt} (${codeName}) listener #${i}: ${e.stack||e.message}`);
        }
      }
    }
  } finally { eventInProgress[evt] = false; }
  return undefined;
}

function unloadCode(codeName, full=false) {
  unregisterCallbacksByCode(codeName);
  delete loadedModules[codeName];
  delete loadedCodes[codeName];
  if (full) delete codeNameMap[codeName];
  log(`Code "${codeName}" unloaded (callbacks cleared, map retained: ${!full}).`);
}

function tick() {
  tickCount++;
  api.getBlock(SaveDestination);
  if (!tickInitialized && tickCount >= 60) {
    loadAllAutoCodes();
    tickInitialized = true;
  }
  callEvent("tick");
}

function playerCommand(playerId, input) {
  const parts = input.trim().split(/\s+/);
  const cmd = parts[0].replace("/","");
  const args = parts.slice(1);

  if (cmd === "load" && args.length === 1) {
    if (!isAuthorized(playerId)) return api.sendMessage(playerId,"Not allowed!"), true;
    const name = args[0];
    const meta = codeNameMap[name];
    if (!meta?.position) return api.sendMessage(playerId, `Code '${name}' not found`), true;
    try { loadCode(meta.position, name); api.sendMessage(playerId, `Reloaded '${name}'`); } 
    catch(e) { api.sendMessage(playerId, `Failed to reload '${name}': ${e.stack||e.message}`); }
    return true;
  }

  if (cmd === "unload" && args.length === 1) {
    if (!isAuthorized(playerId)) return api.sendMessage(playerId,"Not allowed!"), true;
    const name = args[0];
    if (loadedCodes[name]) { unloadCode(name); api.sendMessage(playerId, `Unloaded '${name}'`); return true; }
    return api.sendMessage(playerId, `Not loaded: '${name}'`), true;
  }

  if (cmd === "reloadauto") {
    if (!isAuthorized(playerId)) return api.sendMessage(playerId,"Not allowed!"), true;
    loadAllAutoCodes();
    api.sendMessage(playerId, "All auto codes reloaded.");
    return true;
  }

  return callEvent("playerCommand", playerId, input);
}
