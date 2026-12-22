#!/usr/bin/env node
// Bundle src/worldCode.js en un seul script Bloxd, compact et vérifié.
// `npm run build`, `npm run check`, `npm run watch`.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENTRY = path.join(ROOT, "src", "worldCode.js");
const OUT_DIR = path.join(ROOT, "world-code");
const OUT_FILE = path.join(OUT_DIR, "worldCode.js");
const CHECK_ONLY = process.argv.includes("--check");
const WATCH = process.argv.includes("--watch");
const MAX_CHARS = 512_000;

/**
 * Callbacks Bloxd qui doivent survivre au bundling. Un callback perdu est un
 * callback qui ne se déclenche jamais en jeu, et qui ne lève pas d'erreur : c'est
 * exactement le bug silencieux que ce contrôle existe pour attraper.
 */
const CALLBACKS = [
  "onPlayerJoin",
  "onPlayerLeave",
  "playerCommand",
  "onPlayerChat",
  "onPlayerClick",
  "onPlayerAttemptAltAction",
  "onPlayerDamagingMob",
  "onMobDamagingPlayer",
  "onPlayerDamagingOtherPlayer",
  "onPlayerKilledMob",
  "onMobKilledPlayer",
  "onPlayerAttemptChangeBlock",
  "onPlayerChangeBlock",
  "onEntityDeleted",
  "onRespawnRequest",
  "doPeriodicSave",
  "onClose",
  "tick",
];

/** Noms qui doivent rester lisibles en jeu (diagnostics, surface publique). */
const ANCHORED_GLOBALS = ["globalThis.Eldoria"];

function readBlockNames() {
  try {
    return new Set(
      fs.readFileSync(path.join(ROOT, "src", "data", "block-names.txt"), "utf8")
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith("#")),
    );
  } catch (_) {
    return null;
  }
}

/**
 * Les blocs de `src/data/blocks.js` et les cultures visuelles de
 * `src/core/farming.js` sont vérifiés contre la liste officielle.
 *
 * C'est ce contrôle qui a attrapé `Dirt Path` et `Cobblestone`, que Bloxd ne
 * connaît pas : un `setBlock` sur un nom inconnu ne lève pas, il ne fait rien.
 */
function validateBlockNames() {
  const blockNames = readBlockNames();
  if (!blockNames) return;
  const unknown = new Set();
  const scan = (file, pattern) => {
    let source = "";
    try {
      source = fs.readFileSync(file, "utf8");
    } catch (_) {
      return;
    }
    for (const match of source.matchAll(pattern)) {
      const name = match[1];
      if (name === "Air") continue;
      if (!blockNames.has(name)) unknown.add(name);
    }
  };
  scan(path.join(ROOT, "src", "data", "blocks.js"), /:\s*"([^"]+)"/g);
  scan(path.join(ROOT, "src", "core", "farming.js"), /crop:\s*"([^"]+)"/g);
  if (unknown.size) {
    throw new Error(`Blocks the game does not know: ${[...unknown].join(", ")}`);
  }
}

function readItemNames() {
  try {
    return new Set(
      fs.readFileSync(path.join(ROOT, "src", "data", "item-names.txt"), "utf8")
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith("#")),
    );
  } catch (_) {
    return null;
  }
}

/**
 * Les noms d'**objets** (ce qui entre dans un inventaire) sont vérifiés contre la
 * liste du jeu : un nom inconnu ne lève pas en jeu, `giveItem` ne fait simplement
 * rien, et le joueur ne reçoit rien.
 *
 * Les noms de **blocs** d'un monde sont une autre liste, que ce dépôt ne possède
 * pas : `src/data/blocks.js` garde donc ceux utilisés par le village et la
 * récolte, chacun vérifié en jeu par le propriétaire. Ce contrôle ne prétend pas
 * les valider ; il valide les objets, qui sont eux vérifiables.
 */
function validateItemNames(code) {
  const itemNames = readItemNames();
  if (!itemNames) return;
  const sources = [
    path.join(ROOT, "src", "data", "items.js"),
    path.join(ROOT, "src", "data", "recipes.js"),
    path.join(ROOT, "src", "data", "mobs.js"),
  ];
  const missing = new Set();
  for (const file of sources) {
    let source = "";
    try {
      source = fs.readFileSync(file, "utf8");
    } catch (_) {
      continue;
    }
    for (const match of source.matchAll(/(?:^|[\s{,{])item:\s*"([^"]+)"/g)) {
      const name = match[1];
      if (!itemNames.has(name)) missing.add(name);
    }
  }
  // Ce que le code **donne** : les cultures de la ferme. Un nom absent ici ne
  // lève pas en jeu, `giveItem` ne fait rien et le joueur récolte pour rien.
  try {
    const farming = fs.readFileSync(path.join(ROOT, "src", "core", "farming.js"), "utf8");
    for (const match of farming.matchAll(/item:\s*"([^"]+)"/g)) {
      if (!itemNames.has(match[1])) missing.add(match[1]);
    }
  } catch (_) {}
  if (missing.size) {
    throw new Error(`Items the game does not know: ${[...missing].join(", ")}`);
  }
}

function validate(code) {
  if (/^\s*(?:import|export)\b/m.test(code)) {
    throw new Error("Generated World Code must not contain import/export statements.");
  }
  for (const callback of CALLBACKS) {
    const assignment = new RegExp(`(?:^|[;,{}])\\s*${callback}\\s*=`);
    if (!assignment.test(code)) {
      throw new Error(`Bloxd callback assignment was lost during bundling: ${callback}`);
    }
  }
  for (const name of ANCHORED_GLOBALS) {
    if (!code.includes(name)) {
      throw new Error(`A name that must stay reachable was renamed during bundling: ${name}`);
    }
  }
  if (code.length > MAX_CHARS) {
    throw new Error(`World Code is ${code.length} chars, over the game's ${MAX_CHARS} limit.`);
  }
  // L'API réelle est utilisée : un bundle qui n'appelle plus `tick` ou `setBlock`
  // est un bundle qui ne fait plus rien.
  for (const call of ["api.setPosition", "api.getPlayerIds"]) {
    if (!code.includes(call)) throw new Error(`${call} is not called anywhere in the bundle`);
  }
  validateItemNames(code);
  validateBlockNames();
}

function options(write, minifyIdentifiers) {
  return {
    entryPoints: [ENTRY],
    outfile: OUT_FILE,
    bundle: true,
    write,
    format: "esm",
    platform: "browser",
    target: "es2020",
    minify: true,
    // Les identifiants restent lisibles : un nom écrasé dans un diagnostic est un
    // diagnostic inutile en jeu.
    minifyIdentifiers,
    legalComments: "none",
    charset: "ascii",
    logLevel: "warning",
  };
}

function getOutput(result, minifyIdentifiers) {
  const output = result.outputFiles?.find((file) => path.resolve(file.path) === OUT_FILE);
  if (!output) throw new Error("esbuild did not produce world-code/worldCode.js");
  const code = output.text.trim() + "\n";
  validate(code);
  return code;
}

function writeOutput(code) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, code, "utf8");
  console.log(`Generated world-code/worldCode.js (${code.length.toLocaleString("en-US")} chars)`);
}

if (WATCH) {
  if (CHECK_ONLY) throw new Error("Use either --watch or --check, not both.");
  const context = await esbuild.context({
    ...options(false, false),
    plugins: [
      {
        name: "write-validated-world-code",
        setup(build) {
          build.onEnd((result) => {
            if (result.errors.length) return;
            try {
              writeOutput(getOutput(result, false));
            } catch (error) {
              console.error(error.message || error);
            }
          });
        },
      },
    ],
  });
  await context.watch();
  console.log("Watching src/ for changes; generated output is world-code/worldCode.js.");
} else {
  const result = await esbuild.build(options(false, false));
  const code = getOutput(result, false);
  if (CHECK_ONLY) {
    if (!fs.existsSync(OUT_FILE) || fs.readFileSync(OUT_FILE, "utf8") !== code) {
      console.error("world-code/worldCode.js is out of date. Run `npm run build`.");
      process.exitCode = 1;
    } else {
      console.log("world-code/worldCode.js is up to date.");
    }
  } else {
    writeOutput(code);
  }
}
