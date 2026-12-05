/*
 * Baston Şeker / Candy Cane
 *
 * One hand-pulled peppermint cane: translucent sugar with a twisted red and
 * mint stripe, tied with a green satin ribbon and a sprig of fresh mint.
 *
 * Idle:   specks of sugar on the surface catch the light now and then.
 * Click:  the twist turns — the stripes wind along the cane — and a puff of
 *         sugar sparkles drifts off.
 *
 * The cane is shaded pixel by pixel: position, light and translucency are
 * worked out once per pixel and cached; while the twist turns, only the
 * stripe colours are recomputed.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 190;
  const H = 290;
  const THICK = 22;
  const PERIOD = 30; // stripe repeat along the cane
  const SKEW = 16; // diagonal of the twist
  const BEND = 7; // stripe edges bow across the width, so they wrap around
  const SPIN = { dur: 1.6, distance: PERIOD * 2 };
  const CANE = { x: 76, y: 272, len: 178, r: 36, side: 1, tilt: 0.16 };
  const LIGHT = norm([-0.55, -0.75, 0.6]); // from the upper left, towards the viewer
  const SUGAR = '#fffaf5';
  const RED = '#d81f34';
  const MINT = '#5fbf8f';

  function norm(v) {
    const l = Math.hypot(...v);
    return v.map((x) => x / l);
  }

  /* ---------------- geometry ---------------- */

  function centreLine(cane) {
    const pts = [];
    for (let y = 0; y >= -cane.len; y -= 2.5) pts.push([0, y]);
    const cx = cane.side * cane.r;
    const cy = -cane.len;
    const a0 = cane.side > 0 ? Math.PI : 0;
    for (let i = 1; i <= 40; i++) {
      const a = a0 + cane.side * (i / 40) * Math.PI;
      pts.push([cx + Math.cos(a) * cane.r, cy + Math.sin(a) * cane.r]);
    }
    const ex = cx + cane.side * cane.r;
    for (let d = 2.5; d <= cane.r * 0.55; d += 2.5) pts.push([ex, cy + d]);
    const cos = Math.cos(cane.tilt);
    const sin = Math.sin(cane.tilt);
    let s = 0;
    return pts
      .map(([x, y]) => ({ x: cane.x + x * cos - y * sin, y: cane.y + x * sin + y * cos }))
      .map((p, i, arr) => {
        if (i) s += Math.hypot(p.x - arr[i - 1].x, p.y - arr[i - 1].y);
        const a = arr[Math.max(0, i - 1)];
        const b = arr[Math.min(arr.length - 1, i + 1)];
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        return { x: p.x, y: p.y, nx: -(b.y - a.y) / len, ny: (b.x - a.x) / len, s };
      });
  }

  /** Point at arc length s, offset across the cane by o (-1..1): [x, y, nx, ny]. */
  function at(line, s, o) {
    const last = line[line.length - 1].s;
    s = Math.max(0, Math.min(last, s));
    let lo = 0;
    let hi = line.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (line[mid].s < s) lo = mid;
      else hi = mid;
    }
    const a = line[lo];
    const b = line[hi];
    const t = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0;
    const h = (THICK / 2) * o;
    const nx = a.nx + (b.nx - a.nx) * t;
    const ny = a.ny + (b.ny - a.ny) * t;
    return [a.x + (b.x - a.x) * t + nx * h, a.y + (b.y - a.y) * t + ny * h, nx, ny];
  }

  /* ---------------- the cane, shaded pixel by pixel ---------------- */

  const RES = 2.5; // pixels per design unit of the cached cane image

  /**
   * For every pixel of the cane, once: where it is along the cane (s), across
   * it (o, -1..1), how much it covers, and how it is lit. Painting a frame then
   * only needs the stripe colour per pixel.
   */
  function buildCane(env, line) {
    const w = Math.ceil(W * RES);
    const h = Math.ceil(H * RES);
    const half = THICK / 2;
    const dist = new Float32Array(w * h).fill(1e9);
    const sAt = new Float32Array(w * h);
    const oAt = new Float32Array(w * h);
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i];
      const b = line[i + 1];
      const x0 = Math.max(0, Math.floor((Math.min(a.x, b.x) - half - 2) * RES));
      const x1 = Math.min(w - 1, Math.ceil((Math.max(a.x, b.x) + half + 2) * RES));
      const y0 = Math.max(0, Math.floor((Math.min(a.y, b.y) - half - 2) * RES));
      const y1 = Math.min(h - 1, Math.ceil((Math.max(a.y, b.y) + half + 2) * RES));
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len2 = dx * dx + dy * dy || 1;
      for (let py = y0; py <= y1; py++) {
        for (let px = x0; px <= x1; px++) {
          const x = (px + 0.5) / RES;
          const y = (py + 0.5) / RES;
          const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len2));
          const qx = a.x + dx * t;
          const qy = a.y + dy * t;
          const d = Math.hypot(x - qx, y - qy);
          const k = py * w + px;
          if (d < dist[k]) {
            dist[k] = d;
            sAt[k] = a.s + (b.s - a.s) * t;
            const nx = a.nx + (b.nx - a.nx) * t;
            const ny = a.ny + (b.ny - a.ny) * t;
            oAt[k] = Math.sign((x - qx) * nx + (y - qy) * ny) * Math.min(1, d / half);
          }
        }
      }
    }
    // keep only pixels on the cane, with their lighting
    const px = [];
    const rnd = env.util.prng(73);
    for (let k = 0; k < w * h; k++) {
      const cover = Math.max(0, Math.min(1, (half - dist[k]) * RES + 0.5));
      if (cover <= 0) continue;
      const o = oAt[k];
      const s = sAt[k];
      const p = at(line, s, 0);
      const nx = p[2];
      const ny = p[3];
      const nz = Math.sqrt(Math.max(0, 1 - o * o));
      const lambert = Math.max(0, nx * o * LIGHT[0] + ny * o * LIGHT[1] + nz * LIGHT[2]);
      const spec = Math.pow(Math.max(0, lambert - 0.8) / 0.2, 3);
      const rim =
        Math.max(0, -(nx * LIGHT[0] + ny * LIGHT[1]) * Math.sign(o)) * Math.max(0, Math.abs(o) - 0.55) * 2.2;
      const sugar = rnd() < 0.012 ? 0.6 + rnd() * 0.4 : 0; // a few specks of sugar
      px.push(k, s, o, cover, lambert, spec, rim, sugar);
    }
    const canvas = env.util.canvas(w, h);
    const ctx = canvas.getContext('2d');
    return { w, h, px, canvas, ctx, image: ctx.createImageData(w, h) };
  }

  const smooth = (e0, e1, x) => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };
  const RGB = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const C_SUGAR = RGB(SUGAR);
  const C_RED = RGB(RED);
  const C_MINT = RGB(MINT);

  /** Paints the cached cane image for a twist phase. */
  function renderCane(cane, phase) {
    const d = cane.image.data;
    d.fill(0);
    const px = cane.px;
    const aa = 0.7; // soft stripe edges, in design units
    for (let i = 0; i < px.length; i += 8) {
      const k = px[i];
      const s = px[i + 1];
      const o = px[i + 2];
      const cover = px[i + 3];
      const lambert = px[i + 4];
      const spec = px[i + 5];
      const rim = px[i + 6];
      const sugar = px[i + 7];
      // the twisted stripe: bowed across the width so it wraps around
      const u = s + SKEW * o * 0.5 + BEND * (1 - o * o) - phase;
      const m = ((u % PERIOD) + PERIOD) % PERIOD;
      const red =
        smooth(-aa, aa, m) * (1 - smooth(12 - aa, 12 + aa, m)) +
        smooth(23 - aa, 23 + aa, m) * (1 - smooth(24.6 - aa, 24.6 + aa, m));
      const mint = smooth(17 - aa, 17 + aa, m) * (1 - smooth(20.2 - aa, 20.2 + aa, m));
      let r = C_SUGAR[0] + (C_RED[0] - C_SUGAR[0]) * red + (C_MINT[0] - C_SUGAR[0]) * mint;
      let g = C_SUGAR[1] + (C_RED[1] - C_SUGAR[1]) * red + (C_MINT[1] - C_SUGAR[1]) * mint;
      let b = C_SUGAR[2] + (C_RED[2] - C_SUGAR[2]) * red + (C_MINT[2] - C_SUGAR[2]) * mint;
      // shade, then light through the sugar on the far edge, then gloss
      const shade = 0.58 + 0.42 * lambert;
      r *= shade;
      g *= shade * 0.97;
      b *= shade * 0.98;
      r += 255 * rim * 0.5;
      g += 150 * rim * 0.5;
      b += 160 * rim * 0.5;
      const gloss = Math.max(spec, sugar);
      r += (255 - r) * gloss;
      g += (255 - g) * gloss;
      b += (255 - b) * gloss;
      const j = k * 4;
      d[j] = r;
      d[j + 1] = g;
      d[j + 2] = b;
      d[j + 3] = 255 * cover;
    }
    cane.ctx.putImageData(cane.image, 0, 0);
  }

  /* ---------------- ribbon and mint ---------------- */

  function mintLeaf(c, x, y, len, rot, tone) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    const w = len * 0.46;
    const g = c.createLinearGradient(0, -w, 0, w);
    g.addColorStop(0, tone ? '#9ad68a' : '#86c97a');
    g.addColorStop(0.55, tone ? '#5ea85a' : '#4f9a52');
    g.addColorStop(1, '#2f6e3a');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    const teeth = 7; // serrated ovate leaf
    for (let i = 1; i <= teeth; i++) {
      const t = i / teeth;
      const hw = Math.sin(t * Math.PI) * w * (1 - t * 0.25);
      c.lineTo(len * (t - 0.5 / teeth), -hw - 1.1);
      c.lineTo(len * t, -hw * 0.9);
    }
    for (let i = teeth; i >= 1; i--) {
      const t = i / teeth;
      const hw = Math.sin(t * Math.PI) * w * (1 - t * 0.25);
      c.lineTo(len * t, hw * 0.9);
      c.lineTo(len * (t - 0.5 / teeth), hw + 1.1);
    }
    c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(30, 80, 40, 0.45)'; // veins
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(len * 0.95, 0);
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      c.moveTo(len * t * 0.9, 0);
      c.lineTo(len * (t + 0.12), -w * 0.6 * Math.sin(t * Math.PI));
      c.moveTo(len * t * 0.9, 0);
      c.lineTo(len * (t + 0.12), w * 0.6 * Math.sin(t * Math.PI));
    }
    c.stroke();
    c.strokeStyle = 'rgba(255, 255, 255, 0.25)'; // fresh sheen
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(len * 0.15, -w * 0.25);
    c.quadraticCurveTo(len * 0.45, -w * 0.55, len * 0.75, -w * 0.3);
    c.stroke();
    c.restore();
  }

  function satin(c, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#16402f');
    g.addColorStop(0.35, '#2f7a5a');
    g.addColorStop(0.5, '#6fb895'); // satin sheen
    g.addColorStop(0.65, '#2a6a4e');
    g.addColorStop(1, '#123528');
    return g;
  }

  /** The ribbon, tied just under the hook. Returns the knot position. */
  function paintRibbon(c, line) {
    const [x, y] = at(line, CANE.len - 30, 0);
    c.fillStyle = satin(c, x - 12, y - 4, x + 12, y + 4);
    c.save();
    c.translate(x, y);
    c.rotate(CANE.tilt);
    c.beginPath();
    c.roundRect(-THICK / 2 - 1.5, -4, THICK + 3, 8, 2);
    c.fill();
    c.restore();
    for (const side of [-1, 1]) {
      c.fillStyle = satin(c, x, y, x + side * 22, y + 50);
      c.beginPath();
      c.moveTo(x + side * 3, y + 2);
      c.bezierCurveTo(x + side * 16, y + 18, x + side * 6, y + 34, x + side * 14, y + 56);
      c.lineTo(x + side * 19, y + 49);
      c.lineTo(x + side * 24, y + 55);
      c.bezierCurveTo(x + side * 16, y + 34, x + side * 26, y + 18, x + side * 9, y + 1);
      c.closePath();
      c.fill();
    }
    for (const side of [-1, 1]) {
      c.fillStyle = satin(c, x, y - 14, x + side * 28, y + 6);
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + side * 10, y - 20, x + side * 32, y - 18, x + side * 29, y - 2);
      c.bezierCurveTo(x + side * 27, y + 9, x + side * 10, y + 7, x, y);
      c.fill();
      c.fillStyle = 'rgba(8, 28, 20, 0.45)';
      c.beginPath();
      c.ellipse(x + side * 17, y - 5, 5.5, 2.8, side * -0.35, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = satin(c, x - 6, y - 6, x + 6, y + 6);
    c.beginPath();
    c.roundRect(x - 5.5, y - 5.5, 11, 11, 4);
    c.fill();
    return [x, y];
  }

  function paintMint(c, x, y) {
    c.strokeStyle = '#4a7a3a';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x + 2, y + 2);
    c.quadraticCurveTo(x - 18, y - 4, x - 34, y - 20);
    c.stroke();
    mintLeaf(c, x - 30, y - 16, 30, -2.55, 1);
    mintLeaf(c, x - 22, y - 8, 26, -3.05, 0);
    mintLeaf(c, x - 14, y - 4, 24, 2.55, 1);
    mintLeaf(c, x - 33, y - 21, 18, -2.0, 0);
  }

  /* ---------------- sprites ---------------- */

  function sparkleSprite(env) {
    const r = 10;
    const k = env.scale * env.DPR;
    const cv = env.util.canvas(r * 2 * k, r * 2 * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    const g = c.createRadialGradient(r, r, 0, r, r, r * 0.5);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, r * 2, r * 2);
    for (const [w, h] of [
      [r * 2, 1.2],
      [1.2, r * 2],
    ]) {
      const lg = w > h ? c.createLinearGradient(0, 0, r * 2, 0) : c.createLinearGradient(0, 0, 0, r * 2);
      lg.addColorStop(0, 'rgba(255,255,255,0)');
      lg.addColorStop(0.5, 'rgba(255,255,255,0.95)');
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = lg;
      c.fillRect(r - w / 2, r - h / 2, w, h);
    }
    return cv;
  }

  function layer(env, paint) {
    const k = env.scale * env.DPR;
    const cv = env.util.canvas(W * k, H * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    paint(c);
    return cv;
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'candy-cane',
    name: { tr: 'Baston Şeker', en: 'Candy Cane' },
    description: {
      tr: 'Nane yapraklı, el yapımı bir baston şeker; tıklayınca sarmalı döner.',
      en: 'A hand-pulled peppermint cane with fresh mint; click and the twist turns.',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.line = centreLine(CANE);
      st.cane = null;
      st.spin = -1;
      st.twinkles = [];
      st.puff = [];
      st.nextTwinkle = 0.8;
    },

    resize(env) {
      const st = env.state;
      const s = env.scale;
      st.ox = (env.W - W * s) / 2;
      st.oy = env.H - H * s;
      const c = env.ctx.base;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);
      // contact shadow with a faint red glow of light through the sugar
      c.save();
      c.scale(1, 0.14);
      env.util.glow(c, CANE.x + 6, (CANE.y + 8) / 0.14, 46, 'rgba(0, 0, 0, 0.42)');
      env.util.glow(c, CANE.x + 22, (CANE.y + 10) / 0.14, 30, 'rgba(216, 31, 52, 0.18)');
      c.restore();
      c.restore();

      // the cane is cached in design units, so resizing only rescales it
      if (!st.cane) {
        st.cane = buildCane(env, st.line);
        renderCane(st.cane, 0);
      }
      st.dress = layer(env, (lc) => {
        const [x, y] = paintRibbon(lc, st.line);
        paintMint(lc, x, y);
      });
      st.sparkle = sparkleSprite(env);
    },

    update(env, dt) {
      const st = env.state;
      if (st.spin >= 0) {
        st.spin = Math.min(1, st.spin + dt / SPIN.dur);
        renderCane(st.cane, (1 - Math.pow(1 - st.spin, 3)) * SPIN.distance);
        if (st.spin >= 1) st.spin = -1;
      }
      if (env.time > st.nextTwinkle) {
        const total = st.line[st.line.length - 1].s;
        const [x, y] = at(st.line, Math.random() * total, -0.2 - Math.random() * 0.5);
        st.twinkles.push({ x, y, t: 0 });
        st.nextTwinkle = env.time + 0.9 + Math.random() * 1.8;
      }
      st.twinkles = st.twinkles.filter((p) => (p.t += dt / 0.9) < 1);
      for (const p of st.puff) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 18 * dt;
        p.vx *= Math.exp(-1.5 * dt);
        p.t += dt / p.life;
      }
      st.puff = st.puff.filter((p) => p.t < 1);
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);
      c.imageSmoothingQuality = 'high';
      c.drawImage(st.cane.canvas, 0, 0, W, H);
      c.drawImage(st.dress, 0, 0, W, H);
      for (const p of st.twinkles) {
        const k = Math.sin(p.t * Math.PI);
        const r = 4 + 5 * k;
        c.globalAlpha = k;
        c.drawImage(st.sparkle, p.x - r, p.y - r, r * 2, r * 2);
      }
      for (const p of st.puff) {
        c.globalAlpha = 1 - p.t;
        c.drawImage(st.sparkle, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      c.globalAlpha = 1;
      c.restore();
    },

    pointer(env) {
      const st = env.state;
      st.spin = 0;
      const total = st.line[st.line.length - 1].s;
      for (let i = 0; i < 26; i++) {
        const [x, y] = at(st.line, Math.random() * total, Math.random() * 2 - 1);
        st.puff.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 50,
          vy: -12 - Math.random() * 30,
          r: 2 + Math.random() * 3.5,
          life: 0.9 + Math.random() * 0.8,
          t: 0,
        });
      }
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
