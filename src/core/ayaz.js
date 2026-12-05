/*!
 * Ayaz — a collection of winter live wallpapers.
 * https://github.com/avciaysegul/ayaz-wallpaper · MIT License
 *
 * Core: global namespace, scene registry, shared helpers and the main loop.
 * Loaded first; every other file adds itself to `window.Ayaz`.
 */
(function (root) {
  'use strict';

  const Ayaz = (root.Ayaz = root.Ayaz || {});

  Ayaz.meta = {
    title: 'Ayaz',
    version: '1.0.0',
    author: 'Ayşegül Avcı',
    license: 'MIT',
    url: 'https://github.com/avciaysegul/ayaz-wallpaper',
    description: {
      en: 'A collection of cozy winter live wallpapers with snowfall, a New Year countdown and midnight fireworks.',
      tr: 'Kar yağışı, yılbaşı geri sayımı ve gece yarısı havai fişekleriyle sıcacık kış duvar kâğıtları koleksiyonu.',
    },
  };

  Ayaz.i18n = Ayaz.i18n || {};
  Ayaz.actions = Ayaz.actions || {};

  /* ------------------------------------------------------------------
   * Scene registry
   * ------------------------------------------------------------------ */

  Ayaz.scenes = [];

  Ayaz.registerScene = function registerScene(def) {
    if (!def || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(def.id || '')) {
      throw new Error(`[Ayaz] Invalid scene id: ${def && def.id}`);
    }
    if (!def.name || !def.name.tr || !def.name.en) {
      throw new Error(`[Ayaz] Scene "${def.id}" needs name.tr and name.en`);
    }
    if (Ayaz.scenes.some((s) => s.id === def.id)) {
      throw new Error(`[Ayaz] Scene "${def.id}" is registered twice`);
    }
    Ayaz.scenes.push(def);
  };

  Ayaz.getScene = (id) => Ayaz.scenes.find((s) => s.id === id);

  /* ------------------------------------------------------------------
   * Helpers shared by scenes and modules
   * ------------------------------------------------------------------ */

  const util = (Ayaz.util = {
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    rand: (a, b) => a + Math.random() * (b - a),
    pick: (arr) => arr[(Math.random() * arr.length) | 0],

    /** Deterministic random numbers, so drawings keep their shape between resizes. */
    prng(seed) {
      return () => {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    },

    hexToRgb(hex) {
      const n = parseInt(hex.replace('#', ''), 16);
      return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
    },
  });

  /** Drawing helpers for landscapes. All sizes are relative to the screen. */
  Ayaz.draw = {
    /** Returns y(x) for a smooth ridge line. amps: [[amplitude (0–1 of H), waves across W], …] */
    ridge(env, seed, base, amps) {
      const r = util.prng(seed);
      const waves = amps.map(([a, f]) => ({ a, f: f * (0.85 + r() * 0.3), p: r() * Math.PI * 2 }));
      return (x) => {
        const nx = x / env.W;
        let y = base * env.H;
        for (const w of waves) y += w.a * env.H * Math.sin(nx * w.f * Math.PI * 2 + w.p);
        return y;
      };
    },

    fillRidge(env, c, fn, fill) {
      c.beginPath();
      c.moveTo(0, env.H);
      for (let x = 0; x <= env.W + 8; x += 8) c.lineTo(x, fn(x));
      c.lineTo(env.W, env.H);
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    },

    strokeRidge(env, c, fn, style, width) {
      c.beginPath();
      for (let x = 0; x <= env.W + 8; x += 8) {
        if (x === 0) c.moveTo(x, fn(x));
        else c.lineTo(x, fn(x));
      }
      c.strokeStyle = style;
      c.lineWidth = width;
      c.stroke();
    },

    /** Vertical fade from transparent (y0) to rgba(rgb, alpha) (y1). */
    haze(env, c, y0, y1, rgb, alpha) {
      const g = c.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, `rgba(${rgb}, 0)`);
      g.addColorStop(1, `rgba(${rgb}, ${alpha})`);
      c.fillStyle = g;
      c.fillRect(0, y0, env.W, y1 - y0);
    },

    /** A pine tree silhouette with a little snow on each tier. */
    pine(c, x, baseY, h, color, snowRgb, snowAlpha) {
      const w = h * 0.44;
      const tiers = h > 140 ? 6 : h > 60 ? 5 : 4;
      c.fillStyle = color;
      c.fillRect(x - w * 0.045, baseY - h * 0.12, w * 0.09, h * 0.14);
      for (let i = 0; i < tiers; i++) {
        const k = (i + 1) / tiers;
        const top = baseY - h + (i * (h * 0.8)) / tiers;
        const bot = top + h * 0.32 + k * h * 0.08;
        const half = (w / 2) * (0.3 + 0.7 * k);
        c.beginPath();
        c.moveTo(x, top);
        c.quadraticCurveTo(x - half * 0.45, top + (bot - top) * 0.55, x - half, bot);
        c.quadraticCurveTo(x, bot - h * 0.035, x + half, bot);
        c.quadraticCurveTo(x + half * 0.45, top + (bot - top) * 0.55, x, top);
        c.fillStyle = color;
        c.fill();
        if (snowAlpha > 0) {
          c.beginPath();
          c.moveTo(x - half * 0.92, bot - h * 0.004);
          c.quadraticCurveTo(x, bot - h * 0.04, x + half * 0.92, bot - h * 0.004);
          c.strokeStyle = `rgba(${snowRgb}, ${snowAlpha})`;
          c.lineWidth = Math.max(1, h * 0.012);
          c.lineCap = 'round';
          c.stroke();
        }
      }
    },
  };

  // Node tools (build-manifests, tests) only need the registry above.
  if (typeof document === 'undefined') return;

  /* ------------------------------------------------------------------
   * Runtime
   * ------------------------------------------------------------------ */

  const LAYERS = ['sky', 'back', 'mid', 'front'];

  /**
   * The environment handed to every scene.
   *   sky  — static, behind everything       (draw in resize)
   *   back — animated, behind the landscape  (drawBack)
   *   mid  — static, landscape / room        (draw in resize)
   *   front — animated, in front of the HUD  (drawFront; shared snow is drawn here first)
   */
  const env = (Ayaz.env = {
    W: 0,
    H: 0,
    DPR: 1,
    time: 0,
    scene: null,
    ctx: {},
    canvas: {},
    util,
    draw: Ayaz.draw,
    mouse: { x: -9999, y: -9999, active: false },

    lang: () => Ayaz.settings.lang(),
    text: (obj) => (obj ? (obj[env.lang()] ?? obj.en) : ''),
    get performance() {
      return Ayaz.settings.get('performance');
    },
    /** Reads one of the active scene's own options. */
    option: (key) => Ayaz.settings.get(`${env.scene.id}_${key}`),

    setAccent(hex) {
      const s = document.documentElement.style;
      s.setProperty('--accent', hex);
      s.setProperty('--accent-rgb', util.hexToRgb(hex));
    },
    setSnow: (cfg) => Ayaz.snow.configure(cfg),
    setFireworks: (cfg) => Ayaz.fireworks.configure(cfg),
  });

  function resize() {
    env.DPR = env.performance ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    env.W = window.innerWidth;
    env.H = window.innerHeight;
    for (const k of LAYERS) {
      const c = env.canvas[k];
      c.width = Math.round(env.W * env.DPR);
      c.height = Math.round(env.H * env.DPR);
      env.ctx[k].setTransform(env.DPR, 0, 0, env.DPR, 0, 0);
      env.ctx[k].clearRect(0, 0, env.W, env.H);
    }
    if (env.scene && env.scene.resize) env.scene.resize(env);
    Ayaz.snow.sync(env);
  }

  function activate(id) {
    const next = Ayaz.getScene(id) || Ayaz.scenes[0];
    if (!next || env.scene === next) return;
    if (env.scene && env.scene.dispose) env.scene.dispose(env);
    Ayaz.fireworks.clear();
    Ayaz.fireworks.configure({});
    Ayaz.snow.configure({});
    env.setAccent(next.accent || '#a9c8ff');
    env.scene = next;
    if (next.setup) next.setup(env);
    resize();
    Ayaz.hud.layout();
    Ayaz.panel.rebuild();
  }

  Ayaz.activateScene = activate;

  function onSettingChange(key) {
    const s = Ayaz.settings;
    switch (key) {
      case 'scene':
        activate(s.get('scene'));
        return;
      case 'lang':
        Ayaz.hud.applyTexts();
        Ayaz.panel.rebuild();
        return;
      case 'performance':
        resize();
        break;
      case 'snow':
        Ayaz.snow.sync(env);
        break;
      case 'position':
      case 'scale':
      case 'showCountdown':
      case 'showSeconds':
      case 'showClock':
        Ayaz.hud.layout();
        break;
      default: {
        const prefix = env.scene ? `${env.scene.id}_` : null;
        if (prefix && key.startsWith(prefix)) {
          const local = key.slice(prefix.length);
          if (env.scene.optionChanged) env.scene.optionChanged(env, local);
          else resize();
        }
      }
    }
    Ayaz.panel.sync(key);
  }

  /* ------------------------------------------------------------------
   * Input
   * ------------------------------------------------------------------ */

  function bindInput() {
    const m = env.mouse;
    window.addEventListener(
      'pointermove',
      (e) => {
        m.x = e.clientX;
        m.y = e.clientY;
        m.active = true;
        Ayaz.panel.wake();
      },
      { passive: true },
    );
    document.addEventListener('pointerleave', () => (m.active = false));
    window.addEventListener('blur', () => (m.active = false));

    window.addEventListener('pointerdown', (e) => {
      if (Ayaz.panel.handlesEvent(e)) return;
      if (!Ayaz.settings.get('interactive')) return;
      if (env.scene && env.scene.pointer && env.scene.pointer(env, e)) return;
      if (Ayaz.settings.get('fireworks')) Ayaz.fireworks.launch(e.clientX, e.clientY);
    });

    let timer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(resize, 120);
    });
  }

  /* ------------------------------------------------------------------
   * Main loop
   * ------------------------------------------------------------------ */

  let last = 0;

  function frame(p) {
    requestAnimationFrame(frame);
    const elapsed = (p - last) / 1000;
    if (env.performance && elapsed < 1 / 30 - 0.002) return; // 30 fps cap
    last = p;
    const dt = Math.min(elapsed, 0.05);
    env.time += dt;

    const ms = Ayaz.time.now();
    Ayaz.hud.update(ms, env.time);
    Ayaz.fireworks.schedule(ms, env.time);

    const scene = env.scene;
    if (scene.update) scene.update(env, dt);
    Ayaz.snow.update(env, dt);
    Ayaz.fireworks.update(dt);

    const { back, front } = env.ctx;
    back.clearRect(0, 0, env.W, env.H);
    if (scene.drawBack) scene.drawBack(env);
    Ayaz.fireworks.draw(back);

    front.clearRect(0, 0, env.W, env.H);
    Ayaz.snow.draw(front);
    if (scene.drawFront) scene.drawFront(env);
  }

  /* ------------------------------------------------------------------
   * Boot
   * ------------------------------------------------------------------ */

  function boot() {
    if (!Ayaz.scenes.length) throw new Error('[Ayaz] No scenes registered');
    for (const k of LAYERS) {
      env.canvas[k] = document.getElementById(k);
      env.ctx[k] = env.canvas[k].getContext('2d');
    }
    Ayaz.settings.init();
    Ayaz.hud.init();
    Ayaz.panel.init();
    bindInput();
    Ayaz.settings.onChange(onSettingChange);

    activate(Ayaz.settings.get('scene'));
    Ayaz.hud.applyTexts();
    Ayaz.time.applyDemo(new URLSearchParams(location.search).get('demo'));

    last = performance.now();
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
