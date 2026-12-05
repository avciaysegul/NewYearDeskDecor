/* English interface strings. Keep the same keys as tr.js. */
(function (root) {
  'use strict';

  const Ayaz = (root.Ayaz = root.Ayaz || {});
  Ayaz.i18n = Ayaz.i18n || {};

  Ayaz.i18n.en = {
    name: 'English',
    locale: 'en-US',

    // HUD
    eyebrow: (year) => `Countdown to ${year}`,
    days: 'days',
    hours: 'hours',
    minutes: 'minutes',
    seconds: 'seconds',
    happy: 'Happy New Year',
    previewing: 'Midnight preview',

    // Panel
    settings: 'Settings',
    close: 'Close',
    reset: 'Reset',
    preview: 'Preview midnight',
    sceneOptions: 'Scene options',

    labels: {
      scene: 'Scene',
      lang: 'Language',
      snow: 'Snow amount',
      wind: 'Wind',
      position: 'Position',
      scale: 'Text size',
      showCountdown: 'Countdown',
      showSeconds: 'Show seconds',
      showClock: 'Time & date',
      fireworks: 'Fireworks',
      interactive: 'Mouse interaction',
      performance: 'Performance mode',
      previewMidnight: 'Preview midnight',
    },

    hints: {
      fireworks: 'Start automatically on New Year’s Eve.',
      interactive: 'Snowflakes dodge the cursor; click to launch a firework.',
      performance: 'Lighter rendering for laptops and older PCs.',
    },

    // "<option>.<value>" overrides the plain "<value>" label.
    options: {
      'lang.auto': 'System',
      tr: 'Türkçe',
      en: 'English',
      'position.auto': 'Auto',
      center: 'Center',
      top: 'Top',
      'bottom-right': 'Bottom right',
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
