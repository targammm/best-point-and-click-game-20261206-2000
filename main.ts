// main.ts - the hand-in program for The Lighthouse Keeper's Last Watch.
// It copies the static game and its screenshots into the output directory
// and writes dossier.json with the kit's buildDossier, byte for byte the
// way the gate will rebuild it. Standard library only, no network.

import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function handInGame(): void {
  rmSync(outputDir, { recursive: true, force: true });
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), {
    recursive: true,
  });
  const dossierBytes = buildDossier(repoRoot, DOSSIER_CAPS);
  writeFileSync(join(outputDir, "dossier.json"), dossierBytes);
  console.log("handed in game/ and screenshots/ to " + outputDir);
}

handInGame();
