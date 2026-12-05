// ESLint flat config. Uses ESLint's own recommended rules (no extra packages)
// and declares the globals each part of the project may use.
import { builtinRules } from 'eslint/use-at-your-own-risk';

const recommended = Object.fromEntries(
  [...builtinRules].filter(([, rule]) => rule.meta?.docs?.recommended).map(([name]) => [name, 'error']),
);

const readonly = (names) => Object.fromEntries(names.map((n) => [n, 'readonly']));

const browser = readonly([
  'window',
  'document',
  'navigator',
  'location',
  'localStorage',
  'performance',
  'console',
  'requestAnimationFrame',
  'setTimeout',
  'clearTimeout',
  'URLSearchParams',
  'Element',
  'ResizeObserver',
  'IntersectionObserver',
  'getComputedStyle',
  'matchMedia',
  'globalThis',
]);

const node = readonly(['process', 'console', 'Buffer', 'URL', 'URLSearchParams', 'globalThis']);

export default [
  { ignores: ['node_modules/**', 'dist/**', 'src-tauri/target/**', 'src-tauri/gen/**', 'test-results/**'] },
  {
    files: ['web/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...browser, DeskDecor: 'writable' },
    },
    rules: {
      ...recommended,
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
      eqeqeq: ['error', 'smart'],
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
  {
    files: ['tools/**/*.mjs', 'tests/**/*.mjs', 'eslint.config.js'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: node },
    rules: { ...recommended, 'no-unused-vars': ['error', { args: 'none' }], 'prefer-const': 'error' },
  },
  {
    // Code passed to page.evaluate() runs in the browser.
    files: ['tests/**/*.mjs'],
    languageOptions: { globals: browser },
  },
];
