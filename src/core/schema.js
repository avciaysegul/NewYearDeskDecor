/*
 * The single source of truth for every user option.
 *
 * - The in-page settings panel is generated from this list.
 * - hosts/LivelyProperties.json and hosts/project.json are generated from it
 *   by `npm run build:manifests`. Never edit those files by hand.
 * - Labels live in src/i18n/<lang>.js under `labels`, `hints` and `options`.
 * - Scenes can add their own options (see scenes/_template/scene.js); they are
 *   appended automatically with the key `<sceneId>_<optionKey>`.
 *
 * Types: select · range · toggle · action (a button, e.g. in Lively)
 */
(function (root) {
  'use strict';

  const Ayaz = (root.Ayaz = root.Ayaz || {});

  Ayaz.schema = [
    { key: 'scene', type: 'select', options: 'scenes', def: 'yayla', control: 'chips' },
    { key: 'lang', type: 'select', options: ['auto', 'tr', 'en'], def: 'auto' },
    { key: 'snow', type: 'range', min: 0, max: 100, step: 1, def: 55 },
    { key: 'wind', type: 'range', min: -50, max: 50, step: 1, def: 10 },
    { key: 'position', type: 'select', options: ['auto', 'center', 'top', 'bottom-right'], def: 'auto' },
    { key: 'scale', type: 'range', min: 60, max: 150, step: 5, def: 100 },
    { key: 'showCountdown', type: 'toggle', def: true },
    { key: 'showSeconds', type: 'toggle', def: true },
    { key: 'showClock', type: 'toggle', def: true },
    { key: 'fireworks', type: 'toggle', def: true },
    { key: 'interactive', type: 'toggle', def: true },
    { key: 'performance', type: 'toggle', def: false },
    { key: 'previewMidnight', type: 'action' },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
