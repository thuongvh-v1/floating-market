// Chợ Nổi Bình An — the entry program (Node 22, standard library only).
// It hands the game in: it copies game/ and screenshots/ from beside this
// file to /output (or MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the vendored make.fun library, buildDossier.
// Run it locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES, type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the rest
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files in
// all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier.json written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(listRefusals(out, caps, err));
  process.exitCode = 1;
}

// ---- refusal report: every rule the entry breaks, so a local run shows
// them all at once instead of buildDossier's first refusal only ----

function listRefusals(dir: string, caps: DossierCaps, err: Error): string {
  const problems: string[] = [];
  const fmt = (n: number): string => n.toLocaleString('en-US');

  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');
  let entries = 0;
  let bytes = 0;
  let indexBytes: number | null = null;

  const walk = (path: string, rel: string): void => {
    let listing;
    try {
      listing = readdirSync(path, { withFileTypes: true });
    } catch {
      problems.push(`dossier: ${rel || 'game/'} cannot be read`);
      return;
    }
    for (const e of listing) {
      const childRel = rel === '' ? e.name : `${rel}/${e.name}`;
      entries++;
      if (Buffer.byteLength(childRel) > GAME_PATH_MAX_BYTES) {
        problems.push(`dossier cap: game/${childRel} is a path over ${fmt(GAME_PATH_MAX_BYTES)} bytes`);
      }
      const full = join(path, e.name);
      const st = lstatSync(full);
      if (st.isDirectory()) walk(full, childRel);
      else if (st.isFile()) {
        bytes += st.size;
        if (childRel === 'index.html') indexBytes = st.size;
      } else {
        problems.push(`dossier: game/${childRel} is a link or special file (game/ holds plain files only)`);
      }
    }
  };

  if (!existsSync(gameDir)) {
    problems.push('dossier: game/ is missing (it is a directory of static files, its index.html at its root)');
  } else {
    walk(gameDir, '');
    if (entries > (caps.game_max_files ?? Infinity)) {
      problems.push(`dossier cap: game/ has ${fmt(entries)} files and directories (max ${fmt(caps.game_max_files!)})`);
    }
    if (bytes > (caps.game_max_bytes ?? Infinity)) {
      problems.push(`dossier cap: game/ files come to ${fmt(bytes)} bytes (max ${fmt(caps.game_max_bytes!)})`);
    }
    if (indexBytes === null) problems.push('dossier: game/index.html is missing (the page a browser opens, at game/ root)');
    else if (indexBytes > INDEX_HTML_MAX_BYTES) problems.push(`dossier cap: game/index.html is ${fmt(indexBytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
  }

  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!existsSync(shotsDir)) {
    problems.push('dossier: screenshots/ is missing (it holds your PNG or JPEG screenshots, the first by name the cover)');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) problems.push('dossier: screenshots/ holds no image (the first by name is the cover)');
    if (shots.length > maxShots) problems.push(`dossier cap: screenshots/ has ${fmt(shots.length)} files (max ${fmt(maxShots)})`);
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        problems.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const full = join(shotsDir, name);
      const size = lstatSync(full).size;
      if (size > maxShotBytes) problems.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
      const head = Buffer.alloc(8);
      const fd = openSync(full, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        problems.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  }

  if (problems.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${problems.length === 1 ? '1 reason' : `${problems.length} reasons`}):`,
    ...problems.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
