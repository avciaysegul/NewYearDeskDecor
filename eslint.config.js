// ESLint flat config. Uses ESLint's own recommended rules (no extra packages)
// and declares the globals each part of the project may use.
import { builtinRules } from 'eslint/use-at-your-own-risk';

const recommended = Object.fromEntries(
  [...builtinRules].filter(([, rule]) => rule.meta?.docs?.recommended).map(([name]) => [name, 'error']),
);

const browserGlobals = Object.fromEntries(
  [
    'window',
    'document',
    'navigator',
    'location',
    'localStorage',
    'performance',
    'requestAnimationFrame',
    'setTimeout',
    'clearTimeout',
    'Intl',
    'URLSearchParams',
    'Element',
    'globalThis',
    'console',
  ].map((g) => [g, 'readonly']),
);

const nodeGlobals = Object.fromEntries(
  ['process', 'console', 'Buffer', 'URL', 'URLSearchParams', 'globalThis'].map((g) => [g, 'readonly']),
);

export default [
  { ignores: ['node_modules/**', 'dist/**', 'test-results/**'] },
  {
    files: ['src/**/*.js', 'scenes/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: { ...browserGlobals, Ayaz: 'writable' },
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
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: nodeGlobals },
    rules: { ...recommended, 'no-unused-vars': ['error', { args: 'none' }], 'prefer-const': 'error' },
  },
  {
    // Code passed to page.evaluate() runs in the browser.
    files: ['tests/**/*.mjs'],
    languageOptions: { globals: { ...browserGlobals, Ayaz: 'readonly' } },
  },
];
