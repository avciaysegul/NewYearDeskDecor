#!/usr/bin/env node
// Creates a new scene from scenes/_template and registers it.
//
//   npm run new-scene -- "Buğu" "Mist"
//
// → scenes/bugu/scene.js, a <script> line in index.html, updated host files.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { path } from './lib/project.mjs';

const TR_MAP = { ç: 'c', ğ: 'g', ı: 'i', i̇: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };

export function slugify(name) {
  return name
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]|i̇/g, (c) => TR_MAP[c] || c)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

async function main() {
  const [nameTr, nameEn = nameTr] = process.argv.slice(2);
  if (!nameTr) fail('Usage: npm run new-scene -- "<Türkçe ad>" "<English name>"');

  const id = slugify(nameTr);
  if (!id) fail(`Could not make an id from "${nameTr}"`);
  const dir = path('scenes', id);
  if (existsSync(dir)) fail(`scenes/${id} already exists`);

  const template = readFileSync(path('scenes', '_template', 'scene.js'), 'utf8');
  const code = template
    .replaceAll('__ID__', id)
    .replaceAll('__NAME_TR__', nameTr)
    .replaceAll('__NAME_EN__', nameEn);
  mkdirSync(dir, { recursive: true });
  writeFileSync(path('scenes', id, 'scene.js'), code);
  console.log(`✓ created scenes/${id}/scene.js`);

  const indexFile = path('index.html');
  const html = readFileSync(indexFile, 'utf8');
  const marker = /^([ \t]*)<!-- \/scenes -->/m;
  const m = html.match(marker);
  if (!m) fail('index.html has no <!-- /scenes --> marker');
  const line = `${m[1]}<script src="scenes/${id}/scene.js"></script>\n`;
  writeFileSync(indexFile, html.replace(marker, `${line}${m[0]}`));
  console.log('✓ registered it in index.html');

  const { buildManifests } = await import('./build-manifests.mjs');
  const files = buildManifests();
  for (const [rel, obj] of Object.entries(files))
    writeFileSync(path(rel), `${JSON.stringify(obj, null, 2)}\n`);
  console.log('✓ updated hosts/*.json');

  console.log(`
Next:
  1. Open index.html?scene=${id} in your browser.
  2. Build the scene in scenes/${id}/scene.js, following the approved brief (DESIGN.md).
  3. npm run screenshots   → scenes/${id}/preview.jpg
  4. Add the scene to the tables in README.md and README.tr.md.`);
}

if (process.argv[1]?.endsWith('new-scene.mjs')) main();
