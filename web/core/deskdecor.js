/*!
 * DeskDecor — animated decorations for your desktop.
 * https://github.com/avciaysegul/deskdecor · MIT License
 *
 * Core: global namespace, decoration registry, helpers, and the runtime that
 * mounts a decoration into an element and animates it.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  DD.meta = {
    name: 'NewYearDeskDecor',
    version: '0.1.0',
    url: 'https://github.com/avciaysegul/NewYearDeskDecor',
  };

  DD.i18n = DD.i18n || {};

  /* ------------------------------------------------------------------
   * Registry
   * ------------------------------------------------------------------ */

  DD.decorations = [];

  DD.registerDecoration = function registerDecoration(def) {
    const id = def && def.id;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id || ''))
      throw new Error(`[DeskDecor] Invalid decoration id: ${id}`);
    if (!def.name || !def.name.tr || !def.name.en)
      throw new Error(`[DeskDecor] "${id}" needs name.tr and name.en`);
    if (!def.size || !(def.size.width > 0) || !(def.size.height > 0)) {
      throw new Error(`[DeskDecor] "${id}" needs size.width and size.height`);
    }
    if (![undefined, 'top', 'bottom'].includes(def.placement)) {
      throw new Error(`[DeskDecor] "${id}": placement must be 'top', 'bottom' or left out`);
    }
    if (typeof def.draw !== 'function') throw new Error(`[DeskDecor] "${id}" needs a draw(env) function`);
    if (DD.decorations.some((d) => d.id === id)) throw new Error(`[DeskDecor] "${id}" is registered twice`);
    DD.decorations.push(def);
  };

  DD.getDecoration = (id) => DD.decorations.find((d) => d.id === id);

  /* ------------------------------------------------------------------
   * Helpers
   * ------------------------------------------------------------------ */

  DD.util = {
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    rand: (a, b) => a + Math.random() * (b - a),
    pick: (arr) => arr[(Math.random() * arr.length) | 0],
    easeOut: (t) => 1 - Math.pow(1 - t, 3),

    /** Deterministic random numbers: the same seed always draws the same thing. */
    prng(seed) {
      return () => {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    },

    /** Soft radial light; cheap enough for static layers, pre-render it for the frame loop. */
    glow(c, x, y, r, rgba) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgba);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    },

    /** An offscreen canvas for sprites. */
    canvas(w, h) {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w));
      c.height = Math.max(1, Math.round(h));
      return c;
    },
  };

  /* ------------------------------------------------------------------
   * Language
   * ------------------------------------------------------------------ */

  const LANG_KEY = 'deskdecor.lang';

  DD.lang = function lang() {
    let saved = null;
    try {
      saved = localStorage.getItem(LANG_KEY);
    } catch (_) {
      /* storage unavailable */
    }
    if (saved && DD.i18n[saved]) return saved;
    const nav = (typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en')
      .slice(0, 2)
      .toLowerCase();
    return DD.i18n[nav] ? nav : 'en';
  };

  DD.setLang = function setLang(lang) {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (_) {
      /* storage unavailable */
    }
  };

  DD.t = (key) => {
    const table = DD.i18n[DD.lang()] || DD.i18n.en || {};
    return table[key] ?? key;
  };

  /** Picks the current language from a { tr, en } object. */
  DD.text = (obj) => (obj ? (obj[DD.lang()] ?? obj.en) : '');

  // Node tools only need the registry above.
  if (typeof document === 'undefined') return;

  /* ------------------------------------------------------------------
   * Time
   * ------------------------------------------------------------------ */

  // ?time=2026-12-31T23:59:50 shifts the clock — for previews, screenshots and tests.
  let timeOffset = 0;
  const forced = new URLSearchParams(location.search).get('time');
  if (forced && !Number.isNaN(Date.parse(forced))) timeOffset = Date.parse(forced) - Date.now();

  /** The current time in ms. Decorations use this instead of Date.now(). */
  DD.now = () => Date.now() + timeOffset;

  /* ------------------------------------------------------------------
   * Loading decorations
   * ------------------------------------------------------------------ */

  /**
   * Loads decoration scripts listed in web/decorations/list.js.
   * Classic <script> tags work over file:// and inside the app, unlike fetch or ES modules.
   */
  DD.loadDecorations = function loadDecorations(ids = DD.decorationList || []) {
    const base = document
      .querySelector('script[src$="core/deskdecor.js"]')
      .src.replace(/core\/deskdecor\.js.*$/, '');
    return Promise.all(
      ids.map(
        (id) =>
          new Promise((resolve, reject) => {
            if (DD.getDecoration(id)) return resolve();
            const s = document.createElement('script');
            s.src = `${base}decorations/${id}/decoration.js`;
            s.onload = () => resolve();
            s.onerror = () => reject(new Error(`[DeskDecor] Could not load decoration "${id}"`));
            document.head.appendChild(s);
          }),
      ),
    );
  };

  /* ------------------------------------------------------------------
   * Runtime: mount a decoration into an element
   * ------------------------------------------------------------------ */

  const mounts = new Set();
  const reducedMotion =
    typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * Mounts decoration `id` into `el` and animates it. Several decorations can
   * run on one page (the gallery), so every instance keeps its own state in
   * env.state — never in variables shared by the decoration file.
   *
   * Two canvases:
   *   env.ctx.base — static, redrawn only in resize()
   *   env.ctx.live — animated, cleared before every draw()
   */
  DD.mount = function mount(el, id, options = {}) {
    const def = DD.getDecoration(id);
    if (!def) throw new Error(`[DeskDecor] Unknown decoration "${id}"`);

    const base = document.createElement('canvas');
    const live = document.createElement('canvas');
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    for (const c of [base, live]) {
      c.className = 'dd-layer';
      c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
      c.setAttribute('aria-hidden', 'true');
      el.appendChild(c);
    }
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', DD.text(def.name));

    const env = {
      id,
      W: 0,
      H: 0,
      DPR: 1,
      /** Scale against the design size, e.g. 1 at size.width × size.height. */
      scale: 1,
      time: 0,
      state: {},
      reducedMotion,
      performance: !!options.performance,
      ctx: { base: base.getContext('2d'), live: live.getContext('2d') },
      util: DD.util,
      lang: DD.lang,
      text: DD.text,
      now: DD.now,
    };

    const instance = { def, env, el, visible: true, last: 0 };

    function resize() {
      const rect = el.getBoundingClientRect();
      env.W = Math.max(1, rect.width);
      env.H = Math.max(1, rect.height);
      env.DPR = env.performance ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      env.scale = Math.min(env.W / def.size.width, env.H / def.size.height);
      for (const [c, ctx] of [
        [base, env.ctx.base],
        [live, env.ctx.live],
      ]) {
        c.width = Math.round(env.W * env.DPR);
        c.height = Math.round(env.H * env.DPR);
        ctx.setTransform(env.DPR, 0, 0, env.DPR, 0, 0);
        ctx.clearRect(0, 0, env.W, env.H);
      }
      if (def.resize) def.resize(env);
    }

    if (def.setup) def.setup(env);
    resize();

    const ro = new ResizeObserver(() => resize());
    ro.observe(el);

    // Off-screen gallery cards stop animating.
    const io = new IntersectionObserver(([entry]) => (instance.visible = entry.isIntersecting));
    io.observe(el);

    instance.pointer = (e) => {
      if (!def.pointer) return false;
      const rect = el.getBoundingClientRect();
      return !!def.pointer(env, {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        type: e.type,
      });
    };

    /** Whether anything is painted at (x, y), in the element's CSS pixels: for clicking through empty parts. */
    instance.opaqueAt = (x, y) => {
      const px = Math.floor(x * env.DPR);
      const py = Math.floor(y * env.DPR);
      if (px < 0 || py < 0 || px >= base.width || py >= base.height) return false;
      for (const ctx of [env.ctx.base, env.ctx.live]) {
        if (ctx.getImageData(px, py, 1, 1).data[3] > 24) return true;
      }
      return false;
    };

    instance.destroy = () => {
      mounts.delete(instance);
      ro.disconnect();
      io.disconnect();
      if (def.dispose) def.dispose(env);
      base.remove();
      live.remove();
    };

    mounts.add(instance);
    startLoop();
    return instance;
  };

  let running = false;
  let last = 0;

  function frame(now) {
    if (!mounts.size) {
      running = false;
      return;
    }
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    for (const m of mounts) {
      if (!m.visible) continue;
      const { def, env } = m;
      if (env.performance && now - m.last < 1000 / 30 - 2) continue; // 30 fps cap
      const step = env.performance ? Math.min((now - m.last) / 1000, 0.05) : dt;
      m.last = now;
      env.time += reducedMotion ? step * 0.35 : step;
      if (def.update) def.update(env, step);
      env.ctx.live.clearRect(0, 0, env.W, env.H);
      def.draw(env);
    }
  }

  function startLoop() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
})(typeof window !== 'undefined' ? window : globalThis);
