// VELVET TIDE hand-in program (Node 22, standard library only).
// Authored manifest: this entry is a coral-reef open world with 60 labeled
// landmarks, a 40-quest routable chain, 20 terrain-ruled rides, 320 tide-pearl
// collectibles, 72 named NPCs with speech and 6 biomes, drawn on one canvas
// with HUD, compass, minimap, full labeled map and day/night. The program
// copies game/ and screenshots/ to the output directory and writes
// dossier.json with the kit's vendored buildDossier, byte for byte.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

export const VELVET_TIDE_MANIFEST = {
  title: 'VELVET TIDE — 60 Landmarks, 40 Quests, 20 Rides, 320 Pearls, 72 Folk, 6 Biomes',
  landmarks: 60, quests: 40, rides: 20, pearls: 320, npcs: 72, biomes: 6,
  controls: 'WASD/arrows or click to move, E talk, R ride/dismount, M map, N night',
  terrainRule: 'each ride is fast on one biome and blocked by another; on foot all terrain is crossable',
} as const;

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log(`velvet-tide: ${VELVET_TIDE_MANIFEST.landmarks} landmarks, dossier written`);
