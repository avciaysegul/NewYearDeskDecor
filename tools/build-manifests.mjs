#!/usr/bin/env node
// Generates the host files from src/core/schema.js, the i18n files and the scenes:
//   hosts/LivelyInfo.json        Lively Wallpaper metadata
//   hosts/LivelyProperties.json  Lively Wallpaper options
//   hosts/project.json           Wallpaper Engine metadata and options
//
//   npm run build:manifests      write the files
//   npm run check:manifests      fail if they are out of date (used in CI)
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { loadProject, packageJson, path } from './lib/project.mjs';

const LANGS = ['tr', 'en'];

/** "Kar yoğunluğu / Snow amount" — both languages, without repeating identical words. */
function bilingual(fn) {
  const [a, b] = LANGS.map(fn);
  return a === b ? a : `${a} / ${b}`;
}

export function buildManifests() {
  const Ayaz = loadProject();
  const pkg = packageJson();
  if (pkg.version !== Ayaz.meta.version) {
    throw new Error(`Version mismatch: package.json ${pkg.version} vs Ayaz.meta ${Ayaz.meta.version}`);
  }
  const schema = Ayaz.buildSchema();
  const label = (e) => bilingual((l) => Ayaz.labelFor(e, l));
  const optLabel = (e, v) => bilingual((l) => Ayaz.optionLabel(e, v, l));

  const livelyInfo = {
    AppVersion: `${Ayaz.meta.version}.0`,
    Title: Ayaz.meta.title,
    Desc: Ayaz.meta.description.en,
    Author: Ayaz.meta.author,
    License: Ayaz.meta.license,
    Contact: Ayaz.meta.url,
    Type: 1,
    FileName: 'index.html',
    Preview: null,
    Thumbnail: 'preview.jpg',
    Arguments: null,
    IsAbsolutePath: false,
  };

  const livelyProps = {};
  for (const e of schema) {
    if (e.type === 'select') {
      livelyProps[e.key] = {
        type: 'dropdown',
        value: e.options.indexOf(e.def),
        text: label(e),
        items: e.options.map((v) => optLabel(e, v)),
      };
    } else if (e.type === 'range') {
      livelyProps[e.key] = {
        type: 'slider',
        value: e.def,
        min: e.min,
        max: e.max,
        step: e.step,
        text: label(e),
      };
    } else if (e.type === 'toggle') {
      livelyProps[e.key] = { type: 'checkbox', value: e.def, text: label(e) };
    } else if (e.type === 'action') {
      livelyProps[e.key] = { type: 'button', value: label(e), text: label(e) };
    }
  }

  // Wallpaper Engine has no buttons; its property keys are lowercase.
  const weProps = {};
  let order = 0;
  for (const e of schema) {
    const key = e.key.toLowerCase();
    const base = { order: order++, text: label(e) };
    if (e.type === 'select') {
      weProps[key] = {
        ...base,
        type: 'combo',
        value: e.def,
        options: e.options.map((v) => ({ label: optLabel(e, v), value: v })),
      };
    } else if (e.type === 'range') {
      weProps[key] = { ...base, type: 'slider', value: e.def, min: e.min, max: e.max, step: e.step };
    } else if (e.type === 'toggle') {
      weProps[key] = { ...base, type: 'bool', value: e.def };
    } else {
      order--;
    }
  }

  const project = {
    title: Ayaz.meta.title,
    description: `${Ayaz.meta.description.en} ${Ayaz.meta.url}`,
    type: 'web',
    file: 'index.html',
    preview: 'preview.jpg',
    tags: ['Nature', 'Relaxing'],
    contentrating: 'Everyone',
    general: { supportsaudioprocessing: false, properties: weProps },
  };

  return {
    'hosts/LivelyInfo.json': livelyInfo,
    'hosts/LivelyProperties.json': livelyProps,
    'hosts/project.json': project,
  };
}

const serialize = (obj) => `${JSON.stringify(obj, null, 2)}\n`;

function main() {
  const check = process.argv.includes('--check');
  const files = buildManifests();
  let stale = 0;
  mkdirSync(path('hosts'), { recursive: true });
  for (const [rel, obj] of Object.entries(files)) {
    const file = path(rel);
    const next = serialize(obj);
    const current = existsSync(file) ? readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : null;
    if (current === next) continue;
    if (check) {
      console.error(`✗ ${rel} is out of date`);
      stale++;
    } else {
      writeFileSync(file, next);
      console.log(`✓ wrote ${rel}`);
    }
  }
  if (check && stale) {
    console.error('\nRun `npm run build:manifests` and commit the result.');
    process.exit(1);
  }
  if (check) console.log('✓ host manifests are up to date');
}

// Run only when called directly (the tests import buildManifests()).
if (process.argv[1]?.endsWith('build-manifests.mjs')) main();
