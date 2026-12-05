// Shared helpers for the Node tools: paths, and loading the wallpaper's
// registry (schema, i18n, scenes) without a browser.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const path = (...p) => join(ROOT, ...p);
export const read = (...p) => readFileSync(path(...p), 'utf8');

/** Script paths from index.html, in load order. */
export function scriptsFromIndex() {
  const html = read('index.html');
  return [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
}

/** Scene ids registered in index.html, in picker order. */
export function sceneIdsFromIndex() {
  return scriptsFromIndex()
    .map((src) => src.match(/^scenes\/([^/]+)\/scene\.js$/))
    .filter(Boolean)
    .map((m) => m[1]);
}

/**
 * Runs every script listed in index.html inside a sandbox with no DOM.
 * Each file stops before its browser-only part, so we get the registry:
 * Ayaz.meta, Ayaz.i18n, Ayaz.schema, Ayaz.scenes, Ayaz.buildSchema()…
 */
export function loadProject() {
  const sandbox = { console, navigator: { language: 'en' }, location: { search: '' } };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  for (const src of scriptsFromIndex()) {
    vm.runInContext(read(src), sandbox, { filename: src });
  }
  const Ayaz = sandbox.Ayaz;
  if (!Ayaz || !Ayaz.scenes.length) throw new Error('No scenes were registered. Check index.html.');
  return Ayaz;
}

export function packageJson() {
  return JSON.parse(read('package.json'));
}
