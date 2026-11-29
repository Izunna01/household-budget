// HomeLedger hand-in (Node 22, standard library only).
//
// The site lives in app/ beside this file: plain static files a browser
// opens at app/index.html, no build step, nothing fetched from the network.
// This program hands it in: it copies app/ and screenshots/ next to this
// file into /output (or MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the kit's vendored library, which is what the
// judge reads. vendor/makefun-frontend.ts is the kit's own copy and stays
// untouched: the scorer rebuilds the dossier with its own copy and compares
// the two byte for byte.
//
// Every path below is resolved from this file's own location, never from
// the working directory, so the program works from anywhere:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readdirSync, readSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-frontend.ts';

// The repository root: the directory this file sits in.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces (reference/gate.json): the dossier text is
// capped at 160 KiB; at most 4 screenshots, each at most 256 KiB; app/ holds
// at most 993 files and directories and 16 MiB in all.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function copySite() {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }
}

// When buildDossier refuses, say why in plain words instead of only its
// first refusal: walk what was copied and list every cap or rule it breaks.
function explainRefusal(dir: string): string[] {
  const problems: string[] = [];
  const appDir = join(dir, 'app');
  const shotsDir = join(dir, 'screenshots');

  const countFiles = (root: string): { entries: number; bytes: number } => {
    let entries = 0;
    let bytes = 0;
    const walk = (path: string) => {
      for (const entry of readdirSync(path, { withFileTypes: true })) {
        entries += 1;
        const full = join(path, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.isFile()) bytes += lstatSync(full).size;
        else problems.push(`app/${full.slice(root.length + 1)} is not a plain file`);
      }
    };
    walk(root);
    return { entries, bytes };
  };

  if (!existsSync(appDir)) {
    problems.push('app/ is missing');
  } else {
    const { entries, bytes } = countFiles(appDir);
    if (entries > 993) problems.push(`app/ has ${entries} files and directories (max 993)`);
    if (bytes > 16777216) problems.push(`app/ is ${bytes} bytes in all (max 16 MiB)`);
    const index = join(appDir, 'index.html');
    if (!existsSync(index)) problems.push('app/index.html is missing');
    else if (lstatSync(index).size > 1048576) problems.push('app/index.html is over 1 MiB');
  }

  if (!existsSync(shotsDir)) {
    problems.push('screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > 4) problems.push(`screenshots/ has ${shots.length} images (max 4)`);
    for (const name of shots) {
      const full = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        problems.push(`screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      if (lstatSync(full).size > 262144) problems.push(`screenshots/${name} is over 256 KiB`);
      // Read only the first 8 bytes: enough to tell a PNG from a JPEG.
      const fd = openSync(full, 'r');
      const head = Buffer.alloc(8);
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const png = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
      const jpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!png && !jpeg) problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return problems;
}

copySite();

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const found = explainRefusal(outDir);
  console.error('main.ts: no dossier.json written: buildDossier refuses this entry.');
  for (const line of found) console.error(`  - ${line}`);
  console.error(`  (buildDossier stopped at: ${err.message})`);
  process.exitCode = 1;
}
