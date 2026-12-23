/*
 * Liste officielle des blocs Bloxd (`src/data/block-names.txt`), exposée aux
 * tests pour vérifier qu'aucun `setBlock` n'écrit un nom inconnu.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

export function readBlockNames() {
  const raw = fs.readFileSync(path.join(ROOT, "src", "data", "block-names.txt"), "utf8");
  const names = new Set();
  for (const line of raw.split("\n")) {
    const name = line.trim();
    if (name && !name.startsWith("#")) names.add(name);
  }
  return names;
}
