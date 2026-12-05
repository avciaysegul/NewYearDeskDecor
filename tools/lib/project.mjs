// Shared helpers for the Node tools and tests: paths, and loading the
// decoration registry without a browser.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const path = (...p) => join(ROOT, ...p);
export const read = (...p) => readFileSync(path(...p), 'utf8');

/**
 * Runs the core, the language files, list.js and every listed decoration in
 * a sandbox with no DOM, and returns the DeskDecor namespace.
 * Pass extra decoration ids (e.g. a test copy of the template) to load them too.
 */
export function loadProject() {
  const sandbox = { console, navigator: { language: 'en' } };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  const run = (rel) => vm.runInContext(read(rel), sandbox, { filename: rel });
  for (const rel of ['web/core/deskdecor.js', 'web/i18n/tr.js', 'web/i18n/en.js', 'web/decorations/list.js'])
    run(rel);
  const DD = sandbox.DeskDecor;
  for (const id of DD.decorationList) run(`web/decorations/${id}/decoration.js`);
  return DD;
}

/** Decoration ids in gallery order, as plain strings (outside the sandbox realm). */
export const decorationIds = () => Array.from(loadProject().decorationList, String);

export function versions() {
  return {
    'package.json': JSON.parse(read('package.json')).version,
    'src-tauri/tauri.conf.json': JSON.parse(read('src-tauri/tauri.conf.json')).version,
    'src-tauri/Cargo.toml': read('src-tauri/Cargo.toml').match(/^version\s*=\s*"([^"]+)"/m)[1],
    'web/core/deskdecor.js': loadProject().meta.version,
  };
}
