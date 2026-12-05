/*
 * Yayla — snowy highland under the northern lights.
 * Focal point: the sky (aurora / moon / dusk glow) above layered hills and pines.
 */
(function (root) {
  'use strict';

  const Ayaz = (root.Ayaz = root.Ayaz || {});

  const PALETTES = {
    aurora: {
      sky: ['#01040b', '#041422', '#0b2736'],
      moon: false,
      sunGlow: false,
      aurora: [
        { rgb: [70, 255, 170], y: 0.44, amp: 0.05, h: 0.34, speed: 0.11, alpha: 0.5 },
        { rgb: [40, 210, 255], y: 0.37, amp: 0.045, h: 0.24, speed: 0.08, alpha: 0.32 },
        { rgb: [170, 100, 255], y: 0.3, amp: 0.04, h: 0.2, speed: 0.06, alpha: 0.2 },
      ],
      far: ['#0e2636', '#0a1d2a'],
      near: '#071722',
      nearTree: '#05121b',
      ground: ['#1e3747', '#0c1b26'],
      fgTree: '#030b11',
      snowCap: '210, 240, 255',
      haze: '40, 90, 100',
      accent: '#7ff7cf',
      hues: [150, 165, 185, 280, 320, 45],
    },
    midnight: {
      sky: ['#02040c', '#081633', '#182c52'],
      moon: true,
      sunGlow: false,
      aurora: null,
      far: ['#152a50', '#102140'],
      near: '#0c1a33',
      nearTree: '#091428',
      ground: ['#2b3e60', '#121e37'],
      fgTree: '#050b19',
      snowCap: '210, 225, 255',
      haze: '70, 100, 160',
      accent: '#a9c8ff',
      hues: [210, 0, 45, 190, 280, 330],
    },
    dusk: {
      sky: ['#130a28', '#3e1f4e', '#b05e6c'],
      moon: false,
      sunGlow: true,
      aurora: null,
      far: ['#3d2249', '#2d1939'],
      near: '#22122d',
      nearTree: '#190c22',
      ground: ['#5c3f60', '#2a1a34'],
      fgTree: '#100717',
      snowCap: '255, 220, 225',
      haze: '210, 120, 130',
      accent: '#ffc58f',
      hues: [30, 45, 340, 300, 15, 200],
    },
  };

  // Per-activation state, reset in setup().
  let pal = PALETTES.aurora;
  let aurora = null; // { canvas, c, w, h, strips }
  let twinkles = [];

  function palette(env) {
    return PALETTES[env.option('palette')] || PALETTES.aurora;
  }

  function drawSky(env) {
    const s = env.ctx.sky;
    const { W, H } = env;
    const { prng } = env.util;

    const g = s.createLinearGradient(0, 0, 0, H * 0.8);
    g.addColorStop(0, pal.sky[0]);
    g.addColorStop(0.55, pal.sky[1]);
    g.addColorStop(1, pal.sky[2]);
    s.fillStyle = g;
    s.fillRect(0, 0, W, H);

    if (pal.sunGlow) {
      const r = Math.max(W, H) * 0.55;
      const sg = s.createRadialGradient(W * 0.62, H * 0.68, 0, W * 0.62, H * 0.68, r);
      sg.addColorStop(0, 'rgba(255, 170, 120, 0.55)');
      sg.addColorStop(0.35, 'rgba(240, 120, 120, 0.18)');
      sg.addColorStop(1, 'rgba(240, 120, 120, 0)');
      s.fillStyle = sg;
      s.fillRect(0, 0, W, H);
    }

    const r = prng(7);
    const count = Math.round((W * H) / 2600);
    for (let i = 0; i < count; i++) {
      const x = r() * W;
      const y = Math.pow(r(), 1.4) * H * 0.7;
      const size = 0.35 + Math.pow(r(), 3) * 1.3;
      const fade = 1 - y / (H * 0.7);
      s.fillStyle = `rgba(255, 255, 255, ${(0.15 + r() * 0.65) * fade * (pal.sunGlow ? 0.6 : 1)})`;
      s.fillRect(x, y, size, size);
    }

    if (pal.moon) {
      const mx = W * 0.8;
      const my = H * 0.18;
      const mr = Math.min(W, H) * 0.034;
      const glow = s.createRadialGradient(mx, my, mr, mx, my, mr * 9);
      glow.addColorStop(0, 'rgba(200, 220, 255, 0.22)');
      glow.addColorStop(1, 'rgba(200, 220, 255, 0)');
      s.fillStyle = glow;
      s.fillRect(0, 0, W, H);
      const disc = s.createRadialGradient(mx - mr * 0.35, my - mr * 0.35, mr * 0.1, mx, my, mr);
      disc.addColorStop(0, '#fbf8ee');
      disc.addColorStop(1, '#d9dbe6');
      s.beginPath();
      s.arc(mx, my, mr, 0, Math.PI * 2);
      s.fillStyle = disc;
      s.fill();
      s.fillStyle = 'rgba(150, 160, 185, 0.18)';
      for (const [dx, dy, rr] of [
        [-0.3, 0.1, 0.22],
        [0.25, -0.25, 0.14],
        [0.2, 0.35, 0.1],
      ]) {
        s.beginPath();
        s.arc(mx + dx * mr, my + dy * mr, rr * mr, 0, Math.PI * 2);
        s.fill();
      }
    }
  }

  /** Returns the y of the near hills at the centre — where rockets launch from. */
  function drawLand(env) {
    const l = env.ctx.mid;
    const { W, H } = env;
    const { prng } = env.util;
    const D = env.draw;
    const k = H / 1080;

    const far = D.ridge(env, 11, 0.6, [
      [0.055, 1.1],
      [0.028, 2.7],
      [0.012, 6.5],
      [0.005, 15],
    ]);
    const fg = l.createLinearGradient(0, H * 0.5, 0, H * 0.8);
    fg.addColorStop(0, pal.far[0]);
    fg.addColorStop(1, pal.far[1]);
    D.fillRidge(env, l, far, fg);
    D.strokeRidge(env, l, far, `rgba(${pal.snowCap}, 0.14)`, 1.5);
    D.haze(env, l, H * 0.58, H * 0.8, pal.haze, 0.22);

    const near = D.ridge(env, 23, 0.72, [
      [0.028, 0.9],
      [0.014, 2.3],
      [0.006, 5.7],
    ]);
    D.fillRidge(env, l, near, pal.near);
    const rt = prng(31);
    const nTrees = Math.round(W / 7);
    for (let i = 0; i < nTrees; i++) {
      const x = rt() * W;
      D.pine(l, x, near(x) + 4 * k, (14 + rt() * 26) * k, pal.nearTree, pal.snowCap, 0.12);
    }
    D.haze(env, l, H * 0.7, H * 0.88, pal.haze, 0.16);

    const ground = D.ridge(env, 41, 0.865, [
      [0.012, 0.6],
      [0.006, 1.9],
    ]);
    const gg = l.createLinearGradient(0, H * 0.82, 0, H);
    gg.addColorStop(0, pal.ground[0]);
    gg.addColorStop(1, pal.ground[1]);
    D.fillRidge(env, l, ground, gg);
    D.strokeRidge(env, l, ground, `rgba(${pal.snowCap}, 0.22)`, 1.2);
    const rs = prng(53);
    for (let i = 0; i < W / 3; i++) {
      const x = rs() * W;
      const y = ground(x) + rs() * (H - ground(x));
      l.fillStyle = `rgba(${pal.snowCap}, ${0.05 + rs() * 0.25})`;
      l.fillRect(x, y, 1, 1);
    }

    // Foreground pines framing the scene
    const rf = prng(67);
    const cluster = (from, to, n) => {
      const trees = [];
      for (let i = 0; i < n; i++) trees.push({ x: from + rf() * (to - from), h: (0.16 + rf() * 0.22) * H });
      trees.sort((a, b) => a.h - b.h);
      for (const t of trees) D.pine(l, t.x, ground(t.x) + H * 0.02, t.h, pal.fgTree, pal.snowCap, 0.28);
    };
    cluster(-W * 0.03, W * 0.15, 7);
    cluster(W * 0.86, W * 1.03, 7);

    return near(W / 2);
  }

  function setupAurora(env) {
    if (!pal.aurora) {
      aurora = null;
      return;
    }
    const scale = env.performance ? 0.18 : 0.25;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(env.W * scale));
    canvas.height = Math.max(1, Math.round(env.H * 0.78 * scale));
    // One pre-rendered vertical "curtain" strip per band; no gradients in the frame loop.
    const strips = pal.aurora.map((b) => {
      const st = document.createElement('canvas');
      st.width = 1;
      st.height = 64;
      const sc = st.getContext('2d');
      const g = sc.createLinearGradient(0, 0, 0, 64);
      const [r, gg, bb] = b.rgb;
      g.addColorStop(0, `rgba(${r},${gg},${bb},0)`);
      g.addColorStop(0.65, `rgba(${r},${gg},${bb},0.35)`);
      g.addColorStop(0.9, `rgba(${r},${gg},${bb},1)`);
      g.addColorStop(1, `rgba(${r},${gg},${bb},0)`);
      sc.fillStyle = g;
      sc.fillRect(0, 0, 1, 64);
      return st;
    });
    aurora = { canvas, c: canvas.getContext('2d'), w: canvas.width, h: canvas.height, strips };
  }

  function drawAurora(env, t) {
    if (!aurora) return;
    const { c, w, h, strips } = aurora;
    c.clearRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    const step = 2;
    pal.aurora.forEach((b, i) => {
      for (let x = 0; x <= w; x += step) {
        const nx = x / w;
        const edge = Math.min(1, nx * 4, (1 - nx) * 4);
        const y =
          h *
          (b.y / 0.78 +
            b.amp * 1.8 * Math.sin(nx * 3.1 + t * b.speed + i) +
            b.amp * 0.9 * Math.sin(nx * 7.3 - t * b.speed * 1.7 + i * 2));
        const bandH = h * b.h * (0.65 + 0.35 * Math.sin(nx * 5 + t * 0.25 + i));
        const a =
          b.alpha *
          edge *
          (0.55 + 0.45 * Math.sin(nx * 13 + t * 0.5 + i * 3)) *
          (0.85 + 0.15 * Math.sin(nx * 23 - t * 0.9 + i));
        if (a <= 0.01) continue;
        c.globalAlpha = a;
        c.drawImage(strips[i], x, y - bandH, step, bandH); // no overlap → no stripes
      }
    });
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    const f = env.ctx.back;
    f.imageSmoothingEnabled = true;
    f.imageSmoothingQuality = 'high';
    f.drawImage(aurora.canvas, 0, 0, env.W, env.H * 0.78);
  }

  function setupTwinkles(env) {
    const n = env.performance ? 20 : 45;
    twinkles = Array.from({ length: n }, () => ({
      x: Math.random() * env.W,
      y: Math.pow(Math.random(), 1.5) * env.H * 0.55,
      r: 0.6 + Math.random() * 1.1,
      sp: 0.6 + Math.random() * 1.8,
      ph: Math.random() * Math.PI * 2,
    }));
  }

  Ayaz.registerScene({
    id: 'yayla',
    name: { tr: 'Yayla', en: 'Highland' },
    description: {
      tr: 'Kuzey ışıkları altında karlı tepeler ve çam ormanı.',
      en: 'Snowy hills and pine forest under the northern lights.',
    },
    accent: PALETTES.aurora.accent,
    hudPosition: 'center',

    options: [
      {
        key: 'palette',
        type: 'select',
        options: ['aurora', 'midnight', 'dusk'],
        def: 'aurora',
        label: { tr: 'Gökyüzü', en: 'Sky' },
        optionLabels: {
          aurora: { tr: 'Kuzey ışıkları', en: 'Aurora' },
          midnight: { tr: 'Mehtap', en: 'Moonlight' },
          dusk: { tr: 'Alacakaranlık', en: 'Dusk' },
        },
      },
    ],

    setup(env) {
      pal = palette(env);
    },

    resize(env) {
      pal = palette(env);
      env.setAccent(pal.accent);
      env.setSnow({ tint: pal.snowCap });
      drawSky(env);
      const horizonY = drawLand(env);
      env.setFireworks({ hues: pal.hues, horizon: horizonY / env.H });
      setupAurora(env);
      setupTwinkles(env);
    },

    drawBack(env) {
      drawAurora(env, env.time);
      const c = env.ctx.back;
      const dim = pal.sunGlow ? 0.6 : 0.95;
      for (const s of twinkles) {
        const a = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(env.time * s.sp + s.ph), 3);
        c.fillStyle = `rgba(255, 255, 255, ${a * dim})`;
        c.beginPath();
        c.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        c.fill();
      }
    },

    dispose() {
      aurora = null;
      twinkles = [];
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
