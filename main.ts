/**
 * Starlight Chart — hand-in program.
 *
 * Copies game/ and screenshots/ from this repository into the output
 * directory and writes output/dossier.json with buildDossier from the kit's
 * vendor/makefun-game.ts. Node 22 standard library only; nothing is
 * installed, nothing is fetched, and both runs write the same bytes.
 *
 * Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
 */
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const gameDir = join(repoRoot, 'game');
const shotsDir = join(repoRoot, 'screenshots');

if (!existsSync(gameDir)) {
  throw new Error('game/ is missing from the repository');
}
if (!existsSync(shotsDir)) {
  throw new Error('screenshots/ is missing from the repository');
}

mkdirSync(outputDir, { recursive: true });
mkdirSync(join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });

cpSync(gameDir, join(outputDir, 'game'), { recursive: true });
cpSync(shotsDir, join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

writeFileSync(join(outputDir, 'dossier.json'), dossier);
