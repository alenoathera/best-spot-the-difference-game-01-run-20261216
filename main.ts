// Entry bundler for Stormglass Almanac (Node 22+, standard library only).
// Copies game/ and screenshots/ to the output directory and writes dossier.json.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
} as const;

const repoDir = resolve(fileURLToPath(new URL('.', import.meta.url)));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

function copyTreeDeterministic(src: string, dest: string): void {
  if (!existsSync(src)) {
    throw new Error(`Missing required directory: ${src}`);
  }
  rmSync(dest, { recursive: true, force: true });
  cpSync(src, dest, { recursive: true });
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });

  copyTreeDeterministic(join(repoDir, 'game'), join(outputDir, 'game'));
  copyTreeDeterministic(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'));

  const dossierBytes = buildDossier(outputDir, DOSSIER_CAPS);
  if (dossierBytes.length > 1572864) {
    throw new Error(`dossier.json exceeds 1.5 MiB limit (${dossierBytes.length} bytes)`);
  }
  writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
  console.log(`Wrote game/, screenshots/, and dossier.json (${dossierBytes.length} bytes) to ${outputDir}`);
}

main();
