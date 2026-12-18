import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import {
  buildDossier, DossierError, INDEX_HTML_MAX_BYTES, type DossierCaps
} from './vendor/makefun-game.ts';

const limits = {
  game_max_files: 993,
  game_max_bytes: 48 * 1024 ** 2,
  game_path_max_bytes: 1000,
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 }
} satisfies DossierCaps;

function stageAssets(destination: string) {
  mkdirSync(destination, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    const source = new URL('./' + folder + '/', import.meta.url);
    const target = join(destination, folder);
    if (folder === 'screenshots') {
      mkdirSync(target, { recursive: true });
      if (!existsSync(source)) continue;
    }
    cpSync(source, target, { recursive: true });
  }
}

// On a refusal, report other problems in the same output so they can be fixed together.
function inspectOutput(destination: string) {
  const issues: string[] = [];
  const checkSize = (label: string, actual: number, ceiling: number) => {
    if (actual > ceiling) issues.push(label + ' exceeds ' + ceiling + ' (' + actual + ')');
  };

  const root = join(destination, 'game');
  let count = 0;
  let bytes = 0;
  let entryFound = false;
  const pending = [root];
  while (pending.length) {
    const directory = pending.pop()!;
    try {
      for (const child of readdirSync(directory)) {
        const fullPath = join(directory, child);
        const key = relative(root, fullPath).split(sep).join('/');
        const info = lstatSync(fullPath);
        count++;
        checkSize('Path length for ' + key, Buffer.byteLength(key), limits.game_path_max_bytes);
        if (info.isDirectory()) {
          pending.push(fullPath);
        } else if (info.isFile()) {
          bytes += info.size;
          if (key === 'index.html') {
            entryFound = true;
            checkSize('game/index.html bytes', info.size, INDEX_HTML_MAX_BYTES);
          }
        } else {
          issues.push('Unsupported filesystem entry in game/' + key);
        }
      }
    } catch {
      issues.push('Cannot inspect ' + relative(destination, directory));
    }
  }
  if (!entryFound) issues.push('Missing regular file game/index.html');
  checkSize('Game entries', count, limits.game_max_files);
  checkSize('Game bytes', bytes, limits.game_max_bytes);

  const gallery = join(destination, 'screenshots');
  const images = readdirSync(gallery, { withFileTypes: true })
    .filter(item => item.isFile() && !item.name.startsWith('.'));
  if (!images.length) issues.push('No screenshot files found');
  checkSize('Screenshot count', images.length, limits.screenshots.max);
  const png = Buffer.from('89504e470d0a1a0a', 'hex');
  for (const image of images) {
    const file = join(gallery, image.name);
    if (!/^[a-z0-9_][a-z0-9._-]{0,127}$/i.test(image.name)) {
      issues.push('Invalid screenshot filename ' + image.name);
    }
    const size = lstatSync(file).size;
    checkSize(image.name + ' bytes', size, limits.screenshots.max_bytes);
    if (size > limits.screenshots.max_bytes) continue;
    const data = readFileSync(file);
    const jpeg = data[0] === 255 && data[1] === 216 && data[2] === 255;
    if (!jpeg && !data.subarray(0, png.length).equals(png)) {
      issues.push('Unrecognized image format in ' + image.name);
    }
  }
  return issues;
}

const destination = process.env.MAKEFUN_OUTPUT_DIR || '/output';
stageAssets(destination);
try {
  const dossierBytes = buildDossier(destination, limits);
  writeFileSync(join(destination, 'dossier.json'), dossierBytes);
} catch (failure) {
  if (!(failure instanceof DossierError)) throw failure;
  console.error('Tidebound packaging failed — ' + failure.message);
  for (const issue of inspectOutput(destination)) console.error('  • ' + issue);
  process.exitCode = 1;
}
