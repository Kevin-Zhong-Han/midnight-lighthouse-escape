/**
 * make.fun submission entrypoint for "Midnight Lighthouse — The Keeper's Last Watch".
 *
 * Copies the standalone static game under `game/` and the verified captures under
 * `screenshots/` into the target output directory (`MAKEFUN_OUTPUT_DIR` locally or
 * `/output` inside the grader container), then generates `dossier.json` via the
 * unmodified `vendor/makefun-game.ts` library so repeated runs emit identical bytes.
 */

import {
  closeSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readSync,
  writeFileSync,
} from 'node:fs';
import type { Dirent } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
} from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const ENTRY_TITLE = "Midnight Lighthouse — The Keeper's Last Watch";
const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const SCREENSHOT_NAME_PATTERN = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

function formatCount(value: number): string {
  return value.toLocaleString('en-US');
}

function readDirectoryEntries(targetDir: string, displayPath: string, issues: string[]): Dirent[] {
  try {
    return readdirSync(targetDir, { withFileTypes: true });
  } catch {
    issues.push(`dossier: cannot read ${displayPath}`);
    return [];
  }
}

function isPlainDirectory(targetPath: string): boolean {
  try {
    return lstatSync(targetPath).isDirectory();
  } catch {
    return false;
  }
}

function isSupportedImageHeader(filePath: string): boolean {
  const header = Buffer.alloc(8);
  const fd = openSync(filePath, 'r');
  try {
    readSync(fd, header, 0, header.length, 0);
  } finally {
    closeSync(fd);
  }
  const isPng = header.equals(PNG_SIGNATURE);
  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  return isPng || isJpeg;
}

function validateGameTree(outputDir: string, caps: DossierCaps, issues: string[]): void {
  const gameDir = join(outputDir, 'game');
  if (!isPlainDirectory(gameDir)) {
    issues.push('dossier: game/ is missing or not a directory');
    return;
  }

  const maxFiles = caps.game_max_files ?? Infinity;
  const maxBytes = caps.game_max_bytes ?? Infinity;
  const maxPathBytes = caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;

  const pending: string[] = [''];
  const fileSizes: Array<{ relPath: string; bytes: number }> = [];
  const dirPaths = new Set<string>();
  const longPaths: string[] = [];
  let entryCount = 0;

  while (pending.length > 0) {
    const current = pending.pop()!;
    const diskDir = current === '' ? gameDir : join(gameDir, current);
    const label = current === '' ? 'game/' : `game/${current}/`;

    for (const entry of readDirectoryEntries(diskDir, label, issues)) {
      const relPath = current === '' ? entry.name : `${current}/${entry.name}`;
      const relBytes = Buffer.byteLength(relPath);
      if (relBytes > maxPathBytes) {
        longPaths.push(`dossier cap: game/${relPath} path length is ${formatCount(relBytes)} bytes (max ${formatCount(maxPathBytes)})`);
      }

      entryCount += 1;
      const stats = lstatSync(join(gameDir, relPath));
      if (stats.isDirectory()) {
        dirPaths.add(relPath);
        pending.push(relPath);
      } else if (stats.isFile()) {
        fileSizes.push({ relPath, bytes: stats.size });
      } else {
        issues.push(`dossier: game/${relPath} must be a regular file or directory`);
      }
    }
  }

  issues.push(...longPaths.slice(0, 5));
  if (longPaths.length > 5) {
    issues.push(`dossier cap: ${formatCount(longPaths.length - 5)} additional paths exceed ${formatCount(maxPathBytes)} bytes`);
  }
  if (entryCount > maxFiles) {
    issues.push(`dossier cap: game/ contains ${formatCount(entryCount)} entries (max ${formatCount(maxFiles)})`);
  }

  const totalBytes = fileSizes.reduce((sum, item) => sum + item.bytes, 0);
  if (totalBytes > maxBytes) {
    issues.push(`dossier cap: game/ totals ${formatCount(totalBytes)} bytes (max ${formatCount(maxBytes)})`);
  }

  const indexFile = fileSizes.find((item) => item.relPath === 'index.html');
  if (dirPaths.has('index.html')) {
    issues.push('dossier: game/index.html is a directory, expected a file');
  } else if (indexFile === undefined) {
    issues.push('dossier: game/index.html is missing');
  } else if (indexFile.bytes > INDEX_HTML_MAX_BYTES) {
    issues.push(`dossier cap: game/index.html is ${formatCount(indexFile.bytes)} bytes (max ${formatCount(INDEX_HTML_MAX_BYTES)})`);
  }
}

function validateScreenshots(outputDir: string, caps: DossierCaps, issues: string[]): void {
  const shotsDir = join(outputDir, 'screenshots');
  if (!isPlainDirectory(shotsDir)) {
    issues.push('dossier: screenshots/ is missing or not a directory');
    return;
  }

  const maxCount = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxImageBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);

  const imageNames = readDirectoryEntries(shotsDir, 'screenshots/', issues)
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();

  if (imageNames.length === 0) {
    issues.push('dossier: screenshots/ contains no images');
    return;
  }
  if (imageNames.length > maxCount) {
    issues.push(`dossier cap: screenshots/ has ${formatCount(imageNames.length)} images (max ${formatCount(maxCount)})`);
  }

  for (const name of imageNames) {
    const filePath = join(shotsDir, name);
    if (!SCREENSHOT_NAME_PATTERN.test(name)) {
      issues.push(`dossier: screenshots/${name} has an invalid filename`);
    }
    const bytes = lstatSync(filePath).size;
    if (bytes > maxImageBytes) {
      issues.push(`dossier cap: screenshots/${name} is ${formatCount(bytes)} bytes (max ${formatCount(maxImageBytes)})`);
    }
    if (!isSupportedImageHeader(filePath)) {
      issues.push(`dossier: screenshots/${name} is not a valid PNG or JPEG`);
    }
  }
}

function formatDossierFailure(outputDir: string, caps: DossierCaps, error: Error): string {
  const issues: string[] = [];
  try {
    validateGameTree(outputDir, caps, issues);
    validateScreenshots(outputDir, caps, issues);
  } catch {
    // Preserve the original buildDossier message if inspecting the tree fails.
  }

  if (issues.length === 0) {
    return `${ENTRY_TITLE}: failed to write dossier.json: ${error.message}`;
  }
  return [
    `${ENTRY_TITLE}: dossier.json was not written (${issues.length} issue${issues.length === 1 ? '' : 's'}):`,
    ...issues.map((line) => `  - ${line}`),
    `(first error from buildDossier: ${error.message})`,
  ].join('\n');
}

function copySubmissionAssets(repoRoot: string, outputDir: string): void {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });

  const destShots = join(outputDir, 'screenshots');
  mkdirSync(destShots, { recursive: true });
  const srcShots = join(repoRoot, 'screenshots');
  if (existsSync(srcShots)) {
    cpSync(srcShots, destShots, { recursive: true });
  }
}

function run(): void {
  copySubmissionAssets(REPO_ROOT, OUTPUT_DIR);
  try {
    const dossierJson = buildDossier(OUTPUT_DIR, DOSSIER_CAPS);
    writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossierJson);
  } catch (error) {
    if (!(error instanceof DossierError)) throw error;
    console.error(formatDossierFailure(OUTPUT_DIR, DOSSIER_CAPS, error));
    process.exitCode = 1;
  }
}

run();
