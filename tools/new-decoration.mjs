#!/usr/bin/env node
// Creates a new decoration from the template and adds it to the gallery.
//
//   npm run new-decoration -- "Yılbaşı Ağacı" "Christmas Tree"
//
// → web/decorations/christmas-tree/decoration.js and a line in web/decorations/list.js.
// The id comes from the English name, because ids are part of URLs and file names.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { path } from './lib/project.mjs';

const TR = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };

export function slugify(name) {
  return name
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîû]/g, (c) => TR[c])
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

function main() {
  const [nameTr, nameEn] = process.argv.slice(2);
  if (!nameTr || !nameEn) fail('Usage: npm run new-decoration -- "<Türkçe ad>" "<English name>"');

  const id = slugify(nameEn);
  if (!id) fail(`Could not make an id from "${nameEn}"`);
  if (existsSync(path('web', 'decorations', id))) fail(`web/decorations/${id} already exists`);

  const code = readFileSync(path('web', 'decorations', '_template', 'decoration.js'), 'utf8')
    .replaceAll('__ID__', id)
    .replaceAll('__NAME_TR__', nameTr)
    .replaceAll('__NAME_EN__', nameEn);
  mkdirSync(path('web', 'decorations', id));
  writeFileSync(path('web', 'decorations', id, 'decoration.js'), code);
  console.log(`✓ created web/decorations/${id}/decoration.js`);

  const listFile = path('web', 'decorations', 'list.js');
  const list = readFileSync(listFile, 'utf8');
  const marker = /^([ \t]*)\/\/ decorations:end/m;
  const m = list.match(marker);
  if (!m) fail('web/decorations/list.js has no "// decorations:end" marker');
  writeFileSync(listFile, list.replace(marker, `${m[1]}'${id}',\n${m[0]}`));
  console.log('✓ added it to web/decorations/list.js');

  console.log(`
Next:
  1. Open web/decoration.html?id=${id} (or web/gallery.html) in your browser.
  2. Build it in web/decorations/${id}/decoration.js, following the approved brief (DESIGN.md).
  3. npm run screenshots -- ${id}   → docs/decorations/${id}.png
  4. Add it to the table in README.md and README.tr.md.`);
}

if (process.argv[1]?.endsWith('new-decoration.mjs')) main();
