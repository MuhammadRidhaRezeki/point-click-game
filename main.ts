// Ember & the Lantern Fox — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ beside it into the output
// directory and writes /output/dossier.json with the vendored make.fun library.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, so a local run refuses exactly what the gate would.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree() {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
  }
}

// A plain-English list of every dossier refusal in the copied tree, so a
// local run names the problem instead of failing silently in the grader.
function listDossierProblems(): string[] {
  const problems: string[] = [];
  const gameDir = join(outputDir, 'game');
  const countTree = (dir: string, prefix: string): { entries: number; bytes: number } => {
    let entries = 0;
    let bytes = 0;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      entries += 1;
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (Buffer.byteLength(rel) > caps.game_path_max_bytes) {
        problems.push(`game/${rel}: path is ${Buffer.byteLength(rel)} bytes (max ${caps.game_path_max_bytes})`);
      }
      if (entry.isDirectory()) {
        const sub = countTree(join(dir, entry.name), rel);
        entries += sub.entries;
        bytes += sub.bytes;
      } else if (entry.isFile()) {
        bytes += statSync(join(dir, entry.name)).size;
      } else {
        problems.push(`game/${rel}: not a plain file or directory`);
      }
    }
    return { entries, bytes };
  };
  if (!existsSync(gameDir)) {
    problems.push('game/ is missing');
  } else {
    const tree = countTree(gameDir, '');
    if (tree.entries > caps.game_max_files) {
      problems.push(`game/ holds ${tree.entries} files and directories (max ${caps.game_max_files})`);
    }
    if (tree.bytes > caps.game_max_bytes) {
      problems.push(`game/ comes to ${tree.bytes} bytes (max ${caps.game_max_bytes})`);
    }
    const index = join(gameDir, 'index.html');
    if (!existsSync(index)) problems.push('game/index.html is missing');
    else if (statSync(index).size > INDEX_HTML_MAX_BYTES) {
      problems.push(`game/index.html is ${statSync(index).size} bytes (max ${INDEX_HTML_MAX_BYTES})`);
    }
  }
  const shotsDir = join(outputDir, 'screenshots');
  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort();
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > Math.min(caps.screenshots.max, DOSSIER_MAX_IMAGES)) {
      problems.push(`screenshots/ holds ${shots.length} images (max ${DOSSIER_MAX_IMAGES})`);
    }
    for (const name of shots) {
      const shotPath = join(shotsDir, name);
      if (statSync(shotPath).size > Math.min(caps.screenshots.max_bytes, DOSSIER_MAX_BYTES)) {
        problems.push(`screenshots/${name} is over ${DOSSIER_MAX_BYTES} bytes`);
      }
    }
  }
  return problems;
}

copyEntryTree();

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
  console.log(`dossier.json written to ${outputDir}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const problems = listDossierProblems();
  console.error('main.ts: no dossier.json written — buildDossier refuses this entry:');
  for (const problem of problems.length > 0 ? problems : [err.message]) {
    console.error(`  ${problem}`);
  }
  console.error(`(buildDossier stopped at: ${err.message})`);
  process.exitCode = 1;
}
