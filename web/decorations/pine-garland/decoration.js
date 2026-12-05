/*
 * Çam Girland / Pine Garland
 *
 * A pine garland across the top of the screen, hung in swags from small red
 * velvet bows, with warm lights along it and coloured glass baubles hanging
 * from it.
 *
 * Placement: 'top' — the app gives it a window as wide as the screen; it
 * draws as many swags as fit. In a small box (the gallery) it shows a couple
 * of swags.
 *
 * Idle:   the lights breathe in a slow wave; the baubles turn a little on
 *         their strings.
 * Click:  a wave of light runs out both ways from where you clicked.
 *
 * The garland, bows and bulb bases are drawn once on the static canvas;
 * the glow of the lights and the baubles are drawn live from sprites.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 1200; // design width; the garland itself spans whatever width it gets
  const H = 150;
  const SWAG = 240; // distance between two hanging points
  const TOP = 22; // height of the hanging points
  const DIP = 38; // how far a swag sags
  const THICK = 13; // half the thickness of the garland
  const LIGHT_GAP = 30;
  const WAVE = { speed: 520, width: 46, life: 4 };

  const PINE = ['#0d2619', '#143823', '#1d4a2f', '#2a6040', '#3f7a4f', '#5f9663'];
  const FROST = '#c9ddd0';
  // coloured glass: [light, mid, dark]
  const GLASS = [
    ['#ff8a8f', '#d01f34', '#5e0714'], // red
    ['#ffe6a3', '#d8a23a', '#6b4512'], // gold
    ['#9cc4ff', '#2f63c9', '#10275a'], // blue
    ['#e0a6f0', '#8a3aa8', '#3a1250'], // purple
    ['#9fe8c4', '#1f8c5c', '#0b3a26'], // emerald
    ['#ffffff', '#b9c3cf', '#4d5866'], // silver
  ];

  /* ---------------- geometry ---------------- */

  /** Hanging points across a width (design units), centred, past both edges. */
  function anchors(width) {
    const n = Math.ceil(width / SWAG) + 1;
    const start = (width - (n - 1) * SWAG) / 2;
    return Array.from({ length: n }, (_, i) => start + i * SWAG);
  }

  /** Point on the swag that starts at hanging point a, at t (0..1): [x, y, tangent angle]. */
  function swagPoint(a, t) {
    const x = a + t * SWAG;
    const y = TOP + DIP * Math.sin(Math.PI * t);
    const slope = (DIP * Math.PI * Math.cos(Math.PI * t)) / SWAG;
    return [x, y, Math.atan(slope)];
  }

  /* ---------------- painting ---------------- */

  function paintGarland(env, c, width, points) {
    const rnd = env.util.prng(29);
    const swags = points.slice(0, -1);

    // soft shadow, so it reads on light wallpapers too
    c.save();
    c.shadowColor = 'rgba(0, 0, 0, 0.45)';
    c.shadowBlur = 12;
    c.shadowOffsetY = 5;
    c.strokeStyle = '#123222';
    c.lineWidth = THICK * 1.5;
    c.lineCap = 'round';
    c.beginPath();
    for (const a of swags) {
      for (let t = 0; t <= 1.0001; t += 0.02) {
        const [x, y] = swagPoint(a, t);
        if (t === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
    }
    c.stroke();
    c.restore();

    // needles: three passes, back to front
    c.lineCap = 'round';
    for (let pass = 0; pass < 3; pass++) {
      const per = [1.5, 1.4, 1.0][pass]; // tufts per unit of length
      for (const a of swags) {
        if (a + SWAG < -20 || a > width + 20) continue;
        const count = Math.round(SWAG * 1.1 * per);
        for (let i = 0; i < count; i++) {
          const t = rnd();
          const [x0, y0, ang] = swagPoint(a, t);
          const across = (rnd() * 2 - 1) * (pass === 2 ? 0.75 : 1);
          const nx = -Math.sin(ang);
          const ny = Math.cos(ang);
          const x = x0 + nx * across * THICK;
          const y = y0 + ny * across * THICK;
          // tufts point along the garland, splayed outwards from its middle
          const flip = rnd() < 0.5 ? 0 : Math.PI;
          const dir = ang + flip + (rnd() - 0.5) * 0.9 + across * 0.7 * (flip ? -1 : 1);
          const lit = 0.5 - across * 0.45; // light from above
          const tone = Math.min(
            PINE.length - 1,
            Math.max(0, Math.round(pass * 1.2 + lit * 2.4 - 0.4 + (rnd() - 0.5) * 1.4)),
          );
          c.strokeStyle = PINE[tone];
          c.lineWidth = pass === 0 ? 1.3 : 0.85;
          const n = 5 + Math.floor(rnd() * 3);
          const len = 6 + rnd() * 6;
          c.beginPath();
          for (let k = 0; k < n; k++) {
            const d = dir + (k / (n - 1) - 0.5) * 1.4;
            c.moveTo(x, y);
            c.lineTo(x + Math.cos(d) * len, y + Math.sin(d) * len);
          }
          c.stroke();
          if (pass === 2 && lit > 0.6 && rnd() < 0.3) {
            c.strokeStyle = FROST;
            c.globalAlpha = 0.5;
            c.lineWidth = 0.9;
            c.beginPath();
            c.moveTo(x + Math.cos(dir) * len * 0.55, y + Math.sin(dir) * len * 0.55);
            c.lineTo(x + Math.cos(dir) * len, y + Math.sin(dir) * len);
            c.stroke();
            c.globalAlpha = 1;
          }
        }
      }
    }
  }

  function velvet(c, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#5c0815');
    g.addColorStop(0.3, '#a4122a');
    g.addColorStop(0.5, '#d42a42');
    g.addColorStop(0.7, '#9c1027');
    g.addColorStop(1, '#4f0712');
    return g;
  }

  /** A small velvet bow at a hanging point. */
  function bow(c, x, y) {
    for (const side of [-1, 1]) {
      c.fillStyle = velvet(c, x, y, x + side * 12, y + 26);
      c.beginPath();
      c.moveTo(x + side * 1.5, y + 1);
      c.bezierCurveTo(x + side * 8, y + 11, x + side * 5, y + 20, x + side * 10, y + 30);
      c.lineTo(x + side * 13, y + 25);
      c.lineTo(x + side * 16, y + 29);
      c.bezierCurveTo(x + side * 11, y + 18, x + side * 14, y + 9, x + side * 5, y);
      c.closePath();
      c.fill();
    }
    for (const side of [-1, 1]) {
      c.fillStyle = velvet(c, x, y - 10, x + side * 20, y + 6);
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + side * 7, y - 15, x + side * 22, y - 13, x + side * 20, y - 1);
      c.bezierCurveTo(x + side * 19, y + 7, x + side * 7, y + 5, x, y);
      c.fill();
      c.fillStyle = 'rgba(40, 0, 8, 0.45)';
      c.beginPath();
      c.ellipse(x + side * 12, y - 3.5, 4, 2, side * -0.35, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = velvet(c, x - 5, y - 5, x + 5, y + 5);
    c.beginPath();
    c.roundRect(x - 4.5, y - 4.5, 9, 9, 3);
    c.fill();
  }

  /** Lights along the garland, just inside its front edge. */
  function lightSpots(points) {
    const spots = [];
    const steps = Math.round(SWAG / LIGHT_GAP);
    for (const a of points.slice(0, -1)) {
      for (let i = 0; i < steps; i++) {
        const t = (i + 0.5) / steps;
        const [x, y, ang] = swagPoint(a, t);
        const off = (i % 2 ? 1 : -1) * THICK * 0.45;
        spots.push({ x: x - Math.sin(ang) * off, y: y + Math.cos(ang) * off });
      }
    }
    return spots;
  }

  /** Baubles: a long one at the bottom of each swag, two short ones beside it. */
  function baubleSpots(points) {
    const out = [];
    let k = 0;
    for (const a of points.slice(0, -1)) {
      for (const [t, len, r] of [
        [0.24, 16, 10],
        [0.5, 44, 13.5],
        [0.76, 22, 11],
      ]) {
        const [x, y] = swagPoint(a, t);
        out.push({ x, y: y + THICK * 0.4, len, r, glass: k % GLASS.length, phase: k * 1.7 });
        k += 1;
      }
    }
    return out;
  }

  /* ---------------- sprites ---------------- */

  function sprite(env, w, h, paint) {
    const k = env.scale * env.DPR;
    const cv = env.util.canvas(w * k, h * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    paint(c);
    return cv;
  }

  function bulbSprite(env) {
    const r = 12;
    return sprite(env, r * 2, r * 2, (c) => {
      const g = c.createRadialGradient(r, r, 0, r, r, r);
      g.addColorStop(0, 'rgba(255, 246, 214, 1)');
      g.addColorStop(0.14, 'rgba(255, 220, 140, 1)');
      g.addColorStop(0.32, 'rgba(255, 180, 80, 0.5)');
      g.addColorStop(1, 'rgba(255, 150, 50, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, r * 2, r * 2);
    });
  }

  /** A glass bauble of radius r, with its cap; the cap's top is at the sprite's top centre. */
  function baubleSprite(env, glass, r) {
    const w = r * 2 + 4;
    const h = r * 2 + 10;
    const [light, mid, dark] = GLASS[glass];
    return sprite(env, w, h, (c) => {
      const cx = w / 2;
      const cy = 7 + r;
      const g = c.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.08, cx, cy, r);
      g.addColorStop(0, light);
      g.addColorStop(0.45, mid);
      g.addColorStop(1, dark);
      c.fillStyle = g;
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();
      // reflected window and a rim of light from below
      c.fillStyle = 'rgba(255, 255, 255, 0.75)';
      c.beginPath();
      c.ellipse(cx - r * 0.38, cy - r * 0.42, r * 0.2, r * 0.12, -0.6, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      c.lineWidth = 1;
      c.beginPath();
      c.arc(cx, cy, r * 0.82, 0.4, 1.9);
      c.stroke();
      // brass cap
      const cap = c.createLinearGradient(cx - 3, 0, cx + 3, 0);
      cap.addColorStop(0, '#6b4e1f');
      cap.addColorStop(0.5, '#f2d48a');
      cap.addColorStop(1, '#6b4e1f');
      c.fillStyle = cap;
      c.beginPath();
      c.roundRect(cx - 3, 3, 6, 5, 1);
      c.fill();
      c.strokeStyle = '#a07b36';
      c.lineWidth = 1;
      c.beginPath();
      c.arc(cx, 2.5, 1.6, 0, Math.PI * 2);
      c.stroke();
    });
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'pine-garland',
    name: { tr: 'Çam Girland', en: 'Pine Garland' },
    description: {
      tr: 'Ekranın üstünde sarkan ışıklı çam girland ve renkli cam toplar; tıklayınca ışık dalgası koşar.',
      en: 'A lit pine garland with glass baubles along the top of the screen; click to send a wave of light.',
    },
    size: { width: W, height: H },
    placement: 'top',

    setup(env) {
      env.state.waves = [];
    },

    resize(env) {
      const st = env.state;
      // full height in the app window; a few swags in a small box
      const s = Math.min(1, env.H / H, env.W / (SWAG * 2.2));
      st.s = s;
      st.width = env.W / s; // design units across
      st.oy = (env.H - H * s) / 2;
      const points = anchors(st.width);
      st.spots = lightSpots(points);
      st.baubles = baubleSpots(points);

      const c = env.ctx.base;
      c.save();
      c.translate(0, st.oy);
      c.scale(s, s);
      paintGarland(env, c, st.width, points);
      for (const b of st.spots) {
        c.fillStyle = '#2b2418';
        c.beginPath();
        c.roundRect(b.x - 1.3, b.y + 0.6, 2.6, 2.6, 0.6);
        c.fill();
      }
      for (const a of points) bow(c, a, TOP);
      c.restore();

      // sprites at the drawing scale
      const spriteEnv = { scale: s, DPR: env.DPR, util: env.util };
      st.bulb = bulbSprite(spriteEnv);
      st.glass = st.baubles.map((b) => baubleSprite(spriteEnv, b.glass, b.r));
    },

    update(env) {
      const st = env.state;
      const reach = st.width / WAVE.speed + 1;
      st.waves = st.waves.filter((w) => env.time - w.t0 < Math.min(WAVE.life, reach));
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = st.s;
      c.save();
      c.translate(0, st.oy);
      c.scale(s, s);

      // baubles turn a little on their strings
      for (let i = 0; i < st.baubles.length; i++) {
        const b = st.baubles[i];
        const img = st.glass[i];
        const w = b.r * 2 + 4;
        const h = b.r * 2 + 10;
        c.save();
        c.translate(b.x, b.y);
        c.rotate(0.05 * Math.sin(env.time * 0.9 + b.phase));
        c.strokeStyle = 'rgba(216, 178, 106, 0.85)';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, b.len);
        c.stroke();
        c.drawImage(img, -w / 2, b.len - 1, w, h);
        c.restore();
      }

      // lights: a slow breathing wave, plus waves of light from clicks
      c.globalCompositeOperation = 'lighter';
      for (const b of st.spots) {
        let k = 0.55 + 0.45 * Math.sin(env.time * 1.6 - b.x * 0.018);
        for (const w of st.waves) {
          const age = env.time - w.t0;
          const d = Math.abs(b.x - w.x) - age * WAVE.speed;
          const fade = 1 - age / WAVE.life;
          k += 1.3 * fade * Math.exp(-(d * d) / (WAVE.width * WAVE.width));
        }
        k = Math.min(k, 2);
        const r = 7 + 4 * k;
        c.globalAlpha = Math.min(1, 0.5 + 0.5 * k);
        c.drawImage(st.bulb, b.x - r, b.y - r, r * 2, r * 2);
      }
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
      c.restore();
    },

    pointer(env, p) {
      const st = env.state;
      const x = p ? p.x / st.s : st.width / 2;
      st.waves.push({ x, t0: env.time });
      if (st.waves.length > 4) st.waves.shift();
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
