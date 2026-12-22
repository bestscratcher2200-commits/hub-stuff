#!/usr/bin/env node
// Assemble les sources lisibles de src/ en UN script World Code autonome.
// Le bundle est compacté, mais les identifiants restent lisibles pour le débogage.
//
// Usage :
//   npm run build    écrit world-code/worldcode.js
//   npm run check    vérifie que le bundle est à jour sans écrire
//   npm run watch    reconstruit le bundle à chaque sauvegarde

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENTRY = path.join(ROOT, "src", "worldCode.js");
const OUT_DIR = path.join(ROOT, "world-code");
const OUT_FILE = path.join(OUT_DIR, "worldcode.js");

const CHECK_ONLY = process.argv.includes("--check");
const WATCH = process.argv.includes("--watch");

/** Limite du World Code Bloxd.io. */
const WORLD_LIMIT = 512_000;

/** Callbacks lus par le moteur : leur présence est vérifiée à chaque build. */
const CALLBACKS = [
  "tick",
  "onPlayerJoin",
  "onPlayerLeave",
  "onPlayerPressedButton",
  "playerCommand",
  "onPlayerAttemptAltAction",
  "onPlayerChat",
  "onPlayerDamagingMeshEntity",
  "onPlayerDamagingOtherPlayer",
  "onMobKilledPlayer",
  "onPlayerKilledMob",
  "onPlayerKilledOtherPlayer",
  "onPlayerBoughtShopItem",
  "onInventoryUpdated",
  "onPlayerAttemptChangeBlock",
  "onWorldChangeBlock",
  "onPlayerDropItem",
  "onPlayerClick",
  "onPlayerAltAction",
  "onPlayerToggledShopMenu",
  "onWorldSpawnMob",
  "onPlayerDamagingMob",
  "onMobDespawned",
  "onMobDamagingPlayer",
  "onPlayerAttemptOpenChest",
  "onPlayerMoveInvenItem",
  "onUiRequestResponded",
  "onAttemptKillPlayer",
  "onClose",
  "onPlayerClickUp",
  "onPlayerJump",
  "onPlayerUsedThrowable",
  "onPlayerFinishChargingItem",
];

/** Appels d'API essentiels dont la présence doit être conservée. */
const REQUIRED_CALLS = [
  "setPosition",
  "getPlayerIds",
  "getPlayerDbValue",
  "setPlayerDbValue",
  "getLobbyDbValue",
  "setLobbyDbValue",
  "attemptSpawnMob",
  "attemptCreateMeshEntity",
  "sendMessage",
  "broadcastMessage",
];

function validate(code) {
  if (/^\s*(?:import|export)\b/m.test(code)) {
    throw new Error("Le World Code généré ne doit contenir aucun import/export.");
  }
  for (const callback of CALLBACKS) {
    if (!new RegExp(`\\b${callback}\\s*=`).test(code)) {
      throw new Error(`Callback perdu au bundling : ${callback}`);
    }
  }
  for (const call of REQUIRED_CALLS) {
    if (!code.includes(`api.${call}`)) {
      throw new Error(`Appel essentiel absent du bundle : api.${call}`);
    }
  }
  if (code.length > WORLD_LIMIT) {
    throw new Error(
      `Le World Code fait ${code.length} caractères, au-delà de la limite Bloxd (${WORLD_LIMIT}).`,
    );
  }
}

function buildOptions() {
  return {
    entryPoints: [ENTRY],
    outfile: OUT_FILE,
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    target: "es2020",
    minifyWhitespace: true,
    minifySyntax: true,
    minifyIdentifiers: false,
    legalComments: "none",
    charset: "ascii",
    logLevel: "warning",
  };
}

function extractCode(result) {
  const output = result.outputFiles?.find(
    (file) => path.resolve(file.path) === OUT_FILE,
  );
  if (!output) {
    throw new Error("esbuild n'a pas produit world-code/worldcode.js");
  }
  const code = output.text.trim() + "\n";
  validate(code);
  return code;
}

function writeOutput(code) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, code, "utf8");
  const pct = ((code.length / WORLD_LIMIT) * 100).toFixed(1);
  console.log(
    `world-code/worldcode.js écrit (${code.length.toLocaleString("en-US")} / ${WORLD_LIMIT.toLocaleString("en-US")} caractères, ${pct}%).`,
  );
}

if (WATCH && CHECK_ONLY) {
  throw new Error("Utiliser --watch ou --check, pas les deux.");
}

if (WATCH) {
  const context = await esbuild.context({
    ...buildOptions(),
    plugins: [
      {
        name: "write-validated-world-code",
        setup(build) {
          build.onEnd((result) => {
            if (result.errors.length > 0) return;
            try {
              writeOutput(extractCode(result));
            } catch (error) {
              console.error(error.message || error);
            }
          });
        },
      },
    ],
  });
  await context.watch();
  console.log("Watch actif : src/ -> world-code/worldcode.js");
} else {
  const result = await esbuild.build(buildOptions());
  const code = extractCode(result);
  if (CHECK_ONLY) {
    const current = fs.existsSync(OUT_FILE) ? fs.readFileSync(OUT_FILE, "utf8") : "";
    if (current.trim() !== code.trim()) {
      console.error("world-code/worldcode.js n'est pas à jour : lancer `npm run build`.");
      process.exitCode = 1;
    } else {
      const pct = ((code.length / WORLD_LIMIT) * 100).toFixed(1);
      console.log(
        `world-code/worldcode.js est à jour (${code.length.toLocaleString("en-US")} caractères, ${pct}%).`,
      );
    }
  } else {
    writeOutput(code);
  }
}
