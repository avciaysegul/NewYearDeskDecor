/*
 * Yılbaşı Ağacı / Christmas Tree
 *
 * A full fir in a wicker basket with gifts at its foot, wound with warm-white
 * string lights, hung with glass baubles and topped with a brass star.
 *
 * Idle:   the lights breathe in a slow wave rising up the tree; the star glints now and then.
 * Click:  a quick chase of light runs down the tree, then everything settles.
 *
 * Everything that does not move (tree, baubles, basket, gifts, star) is drawn
 * once in resize(); draw() only paints the bulbs and the star's glint.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  // Design geometry (in design units; multiplied by env.scale)
  const G = {
    w: 260,
    h: 380,
    cx: 130,
    apex: 50,
    base: 296,
    maxR: 108,
    starY: 40,
    basketTop: 292,
    basketBottom: 346,
  };

  const radiusAt = (t) => G.maxR * (0.05 + 0.95 * Math.pow(t, 0.92)) * (1 - 0.07 * ((t * 6.5) % 1));

  function lights() {
    const out = [];
    const turns = 5.5;
    const n = 120;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const y = G.apex + 14 + u * (G.base - G.apex - 22);
      const t = (y - G.apex) / (G.base - G.apex);
      const a = u * turns * Math.PI * 2;
      const r = radiusAt(t) * 0.9;
      out.push({ x: G.cx + Math.sin(a) * r, y: y + Math.cos(a) * 3, z: Math.cos(a), u });
    }
    return out;
  }

  function drawTree(c, s, rnd) {
    const P = (x, y) => [x * s, y * s];
    // Dark body so there are no holes between branches.
    c.fillStyle = '#0a1b17';
    c.beginPath();
    c.moveTo(...P(G.cx, G.apex));
    for (let t = 0; t <= 1.001; t += 0.02) {
      const y = G.apex + t * (G.base - G.apex);
      c.lineTo(...P(G.cx + radiusAt(t) * 0.82, y));
    }
    for (let t = 1; t >= 0; t -= 0.02) {
      const y = G.apex + t * (G.base - G.apex);
      c.lineTo(...P(G.cx - radiusAt(t) * 0.82, y));
    }
    c.fill();

    const layers = [
      { n: 150, zMin: -1, zMax: -0.15, needle: ['#0c221d', '#10291f'], tip: '#173a2e' },
      { n: 140, zMin: -0.3, zMax: 0.45, needle: ['#173a30', '#1d4536'], tip: '#2a5a46' },
      { n: 130, zMin: 0.3, zMax: 1, needle: ['#21493a', '#2a5544'], tip: '#3f735b' },
    ];
    c.lineCap = 'round';
    for (const L of layers) {
      for (let i = 0; i < L.n; i++) {
        const t = Math.pow(rnd(), 0.8);
        const y = G.apex + 4 + t * (G.base - G.apex - 4);
        const R = radiusAt(t);
        let z;
        let sx;
        do {
          const th = rnd() * Math.PI * 2;
          z = Math.cos(th);
          sx = Math.sin(th);
        } while (z < L.zMin || z > L.zMax);
        const reach = R * (0.7 + rnd() * 0.32);
        const x0 = G.cx + sx * reach * 0.2;
        const y0 = y - 3;
        const x1 = G.cx + sx * reach;
        const y1 = y + 4 + rnd() * 8 + t * 6;
        const mx = (x0 + x1) / 2;
        const my = Math.min(y0, y1) - 3;
        // branch twig
        c.strokeStyle = 'rgba(30, 20, 14, 0.6)';
        c.lineWidth = 0.9 * s;
        c.beginPath();
        c.moveTo(...P(x0, y0));
        c.quadraticCurveTo(...P(mx, my), ...P(x1, y1));
        c.stroke();
        // needles along the twig
        const steps = Math.max(6, Math.round(Math.abs(x1 - x0) / 2));
        for (let k = 1; k <= steps; k++) {
          const q = k / steps;
          const bx = (1 - q) * (1 - q) * x0 + 2 * (1 - q) * q * mx + q * q * x1;
          const by = (1 - q) * (1 - q) * y0 + 2 * (1 - q) * q * my + q * q * y1;
          const dir = Math.sign(x1 - x0) || 1;
          const len = (5.5 + rnd() * 3) * (1 - q * 0.35);
          for (const side of [-1, 1]) {
            const ang = (dir > 0 ? 0 : Math.PI) + side * (0.9 + rnd() * 0.3) * dir + 0.35;
            c.strokeStyle = q > 0.75 ? L.tip : L.needle[(k + (side > 0 ? 1 : 0)) % 2];
            c.lineWidth = 1.05 * s;
            c.beginPath();
            c.moveTo(...P(bx, by));
            c.lineTo(...P(bx + Math.cos(ang) * len, by + Math.sin(ang) * len * 0.8 + 1.2));
            c.stroke();
          }
        }
      }
    }
  }

  function bauble(c, s, x, y, r, kind) {
    const pal = {
      gold: ['#fff3c8', '#e8b85a', '#8a5a1e', '#3a2408'],
      red: ['#ffb3a8', '#d63a34', '#8a1218', '#3a0508'],
      blue: ['#b8d0ff', '#3a64c8', '#1a2e6a', '#0a1230'],
      silver: ['#ffffff', '#d4dbe4', '#7d8a9a', '#343c48'],
      plum: ['#f0b8e0', '#9a3a7a', '#5a1a48', '#26081e'],
    }[kind];
    const g = c.createRadialGradient(
      (x - r * 0.35) * s,
      (y - r * 0.4) * s,
      r * 0.05 * s,
      x * s,
      y * s,
      r * 1.15 * s,
    );
    g.addColorStop(0, pal[0]);
    g.addColorStop(0.3, pal[1]);
    g.addColorStop(0.75, pal[2]);
    g.addColorStop(1, pal[3]);
    c.fillStyle = g;
    c.beginPath();
    c.arc(x * s, y * s, r * s, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255, 200, 130, 0.45)'; // warm rim from nearby bulbs
    c.beginPath();
    c.arc((x + r * 0.45) * s, (y + r * 0.35) * s, r * 0.25 * s, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#b8955a';
    c.fillRect((x - r * 0.28) * s, (y - r - 2.2) * s, r * 0.56 * s, 2.6 * s);
  }

  function star(c, s, x, y, R) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? R * 0.45 : R;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    const g = c.createLinearGradient((x - R) * s, (y - R) * s, (x + R) * s, (y + R) * s);
    g.addColorStop(0, '#fff6d8');
    g.addColorStop(0.45, '#e8c27a');
    g.addColorStop(1, '#8a6228');
    c.fillStyle = g;
    c.beginPath();
    pts.forEach(([px, py], i) => (i ? c.lineTo(px * s, py * s) : c.moveTo(px * s, py * s)));
    c.closePath();
    c.fill();
    // bevel: light half of each arm
    c.fillStyle = 'rgba(255, 248, 225, 0.35)';
    for (let i = 0; i < 10; i += 2) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[(i + 1) % 10];
      c.beginPath();
      c.moveTo(x * s, y * s);
      c.lineTo(ax * s, ay * s);
      c.lineTo(bx * s, by * s);
      c.closePath();
      c.fill();
    }
  }

  function basket(c, s) {
    const top = G.basketTop;
    const bot = G.basketBottom;
    const tw = 56;
    const bw = 46;
    const shape = () => {
      c.beginPath();
      c.moveTo((G.cx - tw) * s, top * s);
      c.lineTo((G.cx + tw) * s, top * s);
      c.lineTo((G.cx + bw) * s, bot * s);
      c.quadraticCurveTo(G.cx * s, (bot + 5) * s, (G.cx - bw) * s, bot * s);
      c.closePath();
    };
    const g = c.createLinearGradient((G.cx - tw) * s, 0, (G.cx + tw) * s, 0);
    g.addColorStop(0, '#4a3220');
    g.addColorStop(0.45, '#9a744a');
    g.addColorStop(0.7, '#b08656');
    g.addColorStop(1, '#5a3e26');
    c.fillStyle = g;
    shape();
    c.fill();
    // weave
    c.save();
    shape();
    c.clip();
    for (let row = 0; row < 7; row++) {
      const y = top + 5 + row * 7.4;
      for (let k = -8; k <= 8; k++) {
        const x = G.cx + k * 7.5 + (row % 2) * 3.75;
        c.fillStyle = 'rgba(255, 225, 170, 0.16)';
        c.beginPath();
        c.ellipse(x * s, y * s, 3.4 * s, 2.4 * s, 0, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = 'rgba(40, 24, 12, 0.45)';
        c.lineWidth = 0.7 * s;
        c.stroke();
      }
    }
    const shade = c.createLinearGradient(0, top * s, 0, bot * s);
    shade.addColorStop(0, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(20,10,4,0.45)');
    c.fillStyle = shade;
    c.fillRect((G.cx - tw) * s, top * s, tw * 2 * s, (bot - top + 6) * s);
    c.restore();
    // rim
    const rg = c.createLinearGradient((G.cx - tw) * s, 0, (G.cx + tw) * s, 0);
    rg.addColorStop(0, '#5a3e26');
    rg.addColorStop(0.5, '#c79c66');
    rg.addColorStop(1, '#5a3e26');
    c.fillStyle = rg;
    c.beginPath();
    c.roundRect((G.cx - tw - 3) * s, (top - 4) * s, (tw * 2 + 6) * s, 8 * s, 4 * s);
    c.fill();
  }

  function gift(c, s, x, y, w, h, body, ribbon) {
    const lid = 6;
    const g = c.createLinearGradient(x * s, 0, (x + w) * s, 0);
    g.addColorStop(0, body[2]);
    g.addColorStop(0.35, body[0]);
    g.addColorStop(1, body[1]);
    c.fillStyle = g;
    c.fillRect(x * s, (y + lid - 1) * s, w * s, (h - lid + 1) * s);
    c.fillStyle = body[0];
    c.fillRect((x - 2) * s, y * s, (w + 4) * s, lid * s);
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.fillRect((x - 2) * s, (y + lid - 1.2) * s, (w + 4) * s, 1.2 * s);
    const rg = c.createLinearGradient(0, y * s, 0, (y + h) * s);
    rg.addColorStop(0, ribbon[0]);
    rg.addColorStop(1, ribbon[1]);
    c.fillStyle = rg;
    c.fillRect((x + w / 2 - 2.5) * s, y * s, 5 * s, h * s);
    c.fillRect((x - 2) * s, (y + 1.8) * s, (w + 4) * s, 2.6 * s);
    // bow
    c.fillStyle = ribbon[0];
    for (const side of [-1, 1]) {
      c.beginPath();
      c.ellipse((x + w / 2 + side * 6) * s, (y - 3.5) * s, 6.5 * s, 3.6 * s, side * 0.45, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = ribbon[1];
    c.beginPath();
    c.arc((x + w / 2) * s, (y - 2.5) * s, 2.6 * s, 0, Math.PI * 2);
    c.fill();
  }

  function bulbSprite(env) {
    const r = 18;
    const cv = env.util.canvas(r * 2, r * 2);
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, 'rgba(255, 250, 230, 1)');
    g.addColorStop(0.12, 'rgba(255, 236, 190, 0.95)');
    g.addColorStop(0.3, 'rgba(255, 190, 110, 0.4)');
    g.addColorStop(1, 'rgba(255, 170, 80, 0)');
    c.fillStyle = g;
    c.fillRect(0, 0, r * 2, r * 2);
    return cv;
  }

  function glintSprite(env) {
    const r = 32;
    const cv = env.util.canvas(r * 2, r * 2);
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(r, r, 0, r, r, r * 0.45);
    g.addColorStop(0, 'rgba(255, 252, 235, 1)');
    g.addColorStop(1, 'rgba(255, 220, 150, 0)');
    c.fillStyle = g;
    c.fillRect(0, 0, r * 2, r * 2);
    for (const [w, h] of [
      [r * 2, 2.2],
      [2.2, r * 2],
    ]) {
      const lg = w > h ? c.createLinearGradient(0, 0, r * 2, 0) : c.createLinearGradient(0, 0, 0, r * 2);
      lg.addColorStop(0, 'rgba(255, 240, 200, 0)');
      lg.addColorStop(0.5, 'rgba(255, 250, 230, 0.95)');
      lg.addColorStop(1, 'rgba(255, 240, 200, 0)');
      c.fillStyle = lg;
      c.fillRect(r - w / 2, r - h / 2, w, h);
    }
    return cv;
  }

  DD.registerDecoration({
    id: 'christmas-tree',
    name: { tr: 'Yılbaşı Ağacı', en: 'Christmas Tree' },
    description: {
      tr: 'Hasır sepette gür bir köknar, sıcak ışıklar ve hediyeler.',
      en: 'A full fir in a wicker basket, with warm lights and gifts.',
    },
    size: { width: G.w, height: G.h },

    setup(env) {
      env.state.lights = lights();
      env.state.wave = -1; // click: chase position, -1 = idle
      env.state.glint = 0; // 0..1 while the star glints
      env.state.nextGlint = 3 + Math.random() * 4;
    },

    resize(env) {
      const c = env.ctx.base;
      const s = env.scale;
      const ox = (env.W - G.w * s) / 2;
      const oy = env.H - G.h * s;
      c.save();
      c.translate(ox, oy);
      const rnd = env.util.prng(1225);

      // contact shadow + warm aura (keeps the edge readable on any wallpaper)
      env.util.glow(c, G.cx * s, 190 * s, 118 * s, 'rgba(255, 178, 92, 0.09)');
      c.save();
      c.scale(1, 0.12);
      env.util.glow(c, G.cx * s, (352 * s) / 0.12, 125 * s, 'rgba(0, 0, 0, 0.45)');
      c.restore();

      // trunk
      c.fillStyle = '#3a2618';
      c.fillRect((G.cx - 6) * s, (G.base - 8) * s, 12 * s, 14 * s);

      drawTree(c, s, rnd);

      // light catching the needles around each bulb (only on the tree)
      c.save();
      c.globalCompositeOperation = 'source-atop';
      for (const L of env.state.lights) {
        if (L.z < 0.1) continue;
        env.util.glow(c, L.x * s, L.y * s, 14 * s, `rgba(255, 180, 100, ${0.08 + 0.16 * L.z})`);
      }
      c.restore();

      // gold ribbon swags
      c.lineCap = 'round';
      for (const [t, sag] of [
        [0.34, 10],
        [0.56, 13],
        [0.78, 16],
      ]) {
        const y = G.apex + t * (G.base - G.apex);
        const r = radiusAt(t) * 0.86;
        const g = c.createLinearGradient((G.cx - r) * s, 0, (G.cx + r) * s, 0);
        g.addColorStop(0, '#7a5a26');
        g.addColorStop(0.5, '#f1d08a');
        g.addColorStop(1, '#7a5a26');
        c.strokeStyle = g;
        c.lineWidth = 2.4 * s;
        c.beginPath();
        c.moveTo((G.cx - r) * s, (y - 6) * s);
        c.quadraticCurveTo(G.cx * s, (y + sag) * s, (G.cx + r) * s, (y + 2) * s);
        c.stroke();
      }

      // baubles on the front of the tree
      const kinds = ['gold', 'red', 'blue', 'silver', 'gold', 'plum', 'red', 'blue'];
      const placed = [];
      for (let i = 0; placed.length < 17 && i < 400; i++) {
        const t = 0.18 + rnd() * 0.78;
        const y = G.apex + t * (G.base - G.apex);
        const x = G.cx + (rnd() * 2 - 1) * radiusAt(t) * 0.72;
        const r = 4.5 + rnd() * 3.5 + t * 1.5;
        if (placed.some((p) => Math.hypot(p.x - x, p.y - y) < p.r + r + 7)) continue;
        placed.push({ x, y, r });
        bauble(c, s, x, y, r, kinds[placed.length % kinds.length]);
      }

      // light wire (front part) + unlit bulb caps
      c.strokeStyle = 'rgba(40, 30, 20, 0.5)';
      c.lineWidth = 0.7 * s;
      c.beginPath();
      env.state.lights.forEach((L, i) => {
        if (L.z < -0.2) {
          c.moveTo(L.x * s, L.y * s);
          return;
        }
        if (i === 0) c.moveTo(L.x * s, L.y * s);
        else c.lineTo(L.x * s, L.y * s);
      });
      c.stroke();

      basket(c, s);
      gift(c, s, 36, 318, 52, 36, ['#f4ead6', '#c9b896', '#a8987a'], ['#f1d08a', '#a8822f']);
      gift(c, s, 172, 326, 46, 30, ['#2a5544', '#173a2e', '#10291f'], ['#f1d08a', '#a8822f']);
      gift(c, s, 84, 336, 30, 22, ['#b8262d', '#7a1418', '#5a0e12'], ['#fff3d6', '#d8c49a']);

      // star glow + star
      env.util.glow(c, G.cx * s, G.starY * s, 26 * s, 'rgba(255, 214, 140, 0.32)');
      star(c, s, G.cx, G.starY, 15);
      c.restore();

      env.state.sprite = bulbSprite(env);
      env.state.glintSprite = glintSprite(env);
      env.state.origin = { ox, oy };
    },

    update(env, dt) {
      const st = env.state;
      if (st.wave >= 0) {
        st.wave += dt * 0.9;
        if (st.wave > 1.4) st.wave = -1;
      }
      if (st.glint > 0) {
        st.glint += dt / 0.9;
        if (st.glint >= 1) st.glint = 0;
      } else if (env.time > st.nextGlint) {
        st.glint = 0.001;
        st.nextGlint = env.time + 6 + Math.random() * 5;
      }
    },

    draw(env) {
      const c = env.ctx.live;
      const s = env.scale;
      const { ox, oy } = env.state.origin;
      const t = env.time;
      const minZ = env.performance ? 0 : -0.35; // fewer bulbs in performance mode
      for (const L of env.state.lights) {
        if (L.z < minZ) continue;
        // slow breathing wave travelling up the tree
        let b = 0.62 + 0.38 * Math.sin(t * 1.1 - L.u * 9);
        if (env.state.wave >= 0)
          b = Math.max(b, Math.exp(-Math.pow((1 - L.u - env.state.wave) * 9, 2)) * 1.4);
        const depth = L.z < 0 ? 0.45 : 0.75 + 0.25 * L.z;
        const size = (10 + 6 * b) * s * (0.75 + 0.25 * Math.max(0, L.z));
        c.globalAlpha = Math.min(1, b) * depth;
        c.drawImage(env.state.sprite, ox + L.x * s - size / 2, oy + L.y * s - size / 2, size, size);
      }
      // the star's glint: a soft cross that swells and fades
      if (env.state.glint > 0) {
        const k = Math.sin(env.state.glint * Math.PI);
        const size = (26 + 22 * k) * s;
        c.globalAlpha = k;
        c.save();
        c.translate(ox + G.cx * s, oy + G.starY * s);
        c.rotate(env.state.glint * 0.6);
        c.drawImage(env.state.glintSprite, -size / 2, -size / 2, size, size);
        c.restore();
      }
      c.globalAlpha = 1;
    },

    pointer(env) {
      env.state.wave = 0;
      env.state.glint = 0.001;
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
