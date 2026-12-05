/*
 * HUD: New Year countdown, the final seconds, the celebration and the clock.
 * Also owns the clock used by everything else (Ayaz.time), including the
 * "preview midnight" mode.
 */
(function (root) {
  'use strict';

  const Ayaz = (root.Ayaz = root.Ayaz || {});
  if (typeof document === 'undefined') return;

  /* ------------------------------------------------------------------
   * Time
   * ------------------------------------------------------------------ */

  let offset = 0; // shifts the clock during a preview
  let previewEnd = 0;
  const nextNewYear = (ms) => new Date(new Date(ms).getFullYear() + 1, 0, 1).getTime();
  const isNewYearsDay = (d) => d.getMonth() === 0 && d.getDate() === 1;

  const time = (Ayaz.time = {
    now: () => Date.now() + offset,
    get previewing() {
      return previewEnd > 0;
    },

    /** Jumps to a few seconds before the next New Year, then back after the show. */
    startPreview() {
      const real = Date.now();
      const target = nextNewYear(real);
      offset = target - 11500 - real;
      previewEnd = target + 45000;
      Ayaz.fireworks.clear();
      els.pill.hidden = false;
      Ayaz.panel.close();
    },

    stopPreview() {
      offset = 0;
      previewEnd = 0;
      els.pill.hidden = true;
      Ayaz.fireworks.clear();
    },

    /** ?demo=midnight | final | celebrate — handy for testing and screenshots. */
    applyDemo(demo) {
      const real = Date.now();
      if (demo === 'midnight') time.startPreview();
      else if (demo === 'final') offset = nextNewYear(real) - 7400 - real;
      else if (demo === 'celebrate') offset = nextNewYear(real) + 3000 - real;
    },
  });

  Ayaz.actions.previewMidnight = () => time.startPreview();

  /* ------------------------------------------------------------------
   * HUD
   * ------------------------------------------------------------------ */

  const els = {};
  let lastMode = null;
  let clockFmt = null;

  const pad = (n) => String(n).padStart(2, '0');
  const setText = (el, txt) => {
    if (el.textContent !== txt) el.textContent = txt;
  };
  const t = () => Ayaz.i18n[Ayaz.settings.lang()];

  Ayaz.hud = {
    init() {
      const $ = (id) => document.getElementById(id);
      Object.assign(els, {
        hud: $('hud'),
        eyebrow: $('eyebrow'),
        countdown: $('countdown-view'),
        final: $('final-view'),
        celebrate: $('celebrate-view'),
        days: $('cd-days'),
        hours: $('cd-hours'),
        minutes: $('cd-minutes'),
        seconds: $('cd-seconds'),
        finalNum: $('final-num'),
        year: $('celebrate-year'),
        now: $('now'),
        pill: $('preview-pill'),
      });
    },

    /** Re-translates every [data-i18n] element. */
    applyTexts() {
      const tr = t();
      document.documentElement.lang = Ayaz.settings.lang();
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const v = tr[el.dataset.i18n];
        if (typeof v === 'string') el.textContent = v;
      });
      clockFmt = {
        date: new Intl.DateTimeFormat(tr.locale, { weekday: 'long', day: 'numeric', month: 'long' }),
        time: new Intl.DateTimeFormat(tr.locale, { hour: '2-digit', minute: '2-digit' }),
      };
      lastMode = null; // refresh the eyebrow text
    },

    layout() {
      const s = Ayaz.settings;
      const scene = Ayaz.env.scene;
      let pos = s.get('position');
      if (pos === 'auto') pos = (scene && scene.hudPosition) || 'center';
      const h = els.hud;
      h.classList.toggle('pos-top', pos === 'top');
      h.classList.toggle('pos-bottom-right', pos === 'bottom-right');
      h.classList.toggle('no-seconds', !s.get('showSeconds'));
      h.classList.toggle('hide-countdown', !s.get('showCountdown'));
      h.classList.toggle('hide-clock', !s.get('showClock'));
      document.documentElement.style.setProperty('--scale', String(s.get('scale') / 100));
    },

    update(ms, now) {
      const d = new Date(ms);
      const diff = nextNewYear(ms) - ms;
      let mode = 'countdown';
      if (isNewYearsDay(d)) mode = 'celebrate';
      else if (diff <= 60000) mode = 'final';

      if (mode !== lastMode) {
        els.countdown.hidden = mode !== 'countdown';
        els.final.hidden = mode !== 'final';
        els.celebrate.hidden = mode !== 'celebrate';
        if (lastMode === 'final' && mode === 'celebrate' && Ayaz.settings.get('fireworks')) {
          Ayaz.fireworks.finale(now);
        }
        lastMode = mode;
      }

      if (mode === 'countdown') {
        const total = Math.floor(diff / 1000);
        setText(els.eyebrow, t().eyebrow(d.getFullYear() + 1));
        setText(els.days, pad(Math.floor(total / 86400)));
        setText(els.hours, pad(Math.floor((total % 86400) / 3600)));
        setText(els.minutes, pad(Math.floor((total % 3600) / 60)));
        setText(els.seconds, pad(total % 60));
      } else if (mode === 'final') {
        const sec = String(Math.max(1, Math.ceil(diff / 1000)));
        if (els.finalNum.textContent !== sec) {
          els.finalNum.textContent = sec;
          els.finalNum.classList.remove('tick');
          void els.finalNum.offsetWidth; // restart the animation
          els.finalNum.classList.add('tick');
        }
      } else {
        setText(els.year, String(d.getFullYear()));
      }

      if (Ayaz.settings.get('showClock') && clockFmt) {
        setText(els.now, `${clockFmt.date.format(d)}  ·  ${clockFmt.time.format(d)}`);
      }

      if (previewEnd && ms > previewEnd) time.stopPreview();
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
