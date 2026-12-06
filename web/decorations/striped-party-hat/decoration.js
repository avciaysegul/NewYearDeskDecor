/*
 * Çizgili Parti Şapkası / Striped Party Hat
 *
 * A party hat with red, white and green stripes winding round the cone like
 * a candy cane, a twisted red and white cord round its edge, and a faceted
 * gold star on its point.
 *
 * Idle:   the star sways gently on its point and now and then catches the
 *         light.
 * Click:  nothing.
 *
 * The cone is shaded pixel by pixel once, so the stripes wrap round it and
 * narrow as they turn away; the star is a sprite drawn live.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 210;
  const H = 230;
  const TIP = { x: 105, y: 66 };
  const BASE = { x: 105, y: 204, rx: 60, ry: 14 };
  const STRIPES = { around: 9, turns: 1.3 }; // bands round the cone, and how far they wind from tip to rim
  const COLORS = [
    [208, 18, 31], // red
    [251, 247, 240], // white
    [31, 122, 62], // green
  ];
  const STAR = { r: 17, rise: 15 }; // the star's size, and how far above the point its centre is

  /* ---------------- the cone ---------------- */

  /**
   * For a point (x, y) on the picture, where on the cone it is: t from the
   * point (0) to the rim (1), and the angle round it (0 facing us). Solved by
   * a few rounds of refinement, since the rim is an ellipse seen from above.
   */
  function onCone(x, y) {
    const height = BASE.y - TIP.y;
    let t = (y - TIP.y) / height;
    let s = 0;
    let cos = 1;
    for (let i = 0; i < 4; i++) {
      if (t <= 0) return null;
      s = (x - BASE.x) / (BASE.rx * t);
      if (Math.abs(s) > 1) return null;
      cos = Math.sqrt(1 - s * s);
      t = (y - TIP.y) / (height + BASE.ry * cos);
    }
    if (t > 1 || t <= 0) return null;
    return { t, angle: Math.asin(s), cos };
  }

  const smooth = (e0, e1, v) => {
    const k = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
    return k * k * (3 - 2 * k);
  };

  function paintCone(env) {
    const k = env.scale * env.DPR;
    const cv = env.util.canvas(Math.ceil(W * k), Math.ceil(H * k));
    const c = cv.getContext('2d');
    const img = c.createImageData(cv.width, cv.height);
    const d = img.data;
    const ss = 2; // samples per pixel, each way, for smooth edges
    for (let py = Math.floor((TIP.y - 2) * k); py < Math.ceil((BASE.y + BASE.ry + 2) * k); py++) {
      for (
        let px = Math.floor((BASE.x - BASE.rx - 2) * k);
        px < Math.ceil((BASE.x + BASE.rx + 2) * k);
        px++
      ) {
        let r = 0;
        let g = 0;
        let b = 0;
        let a = 0;
        for (let sy = 0; sy < ss; sy++) {
          for (let sx = 0; sx < ss; sx++) {
            const x = (px + (sx + 0.5) / ss) / k;
            const y = (py + (sy + 0.5) / ss) / k;
            const p = onCone(x, y);
            if (!p) continue;
            // which stripe: the bands wind round as they go down
            const v = (p.angle / (Math.PI * 2)) * STRIPES.around + p.t * STRIPES.turns * STRIPES.around * 0.5;
            const band = Math.floor(v);
            const f = v - band;
            const idx = ((band % 3) + 3) % 3;
            const next = (idx + 1) % 3;
            const edge = 0.04 / Math.max(0.25, p.cos); // softer where the stripe turns away
            const mix = smooth(1 - edge, 1, f);
            const col = COLORS[idx].map((cc, i) => cc + (COLORS[next][i] - cc) * mix);
            // light from the upper left; a satin sheen down the lit side
            const lambert = 0.58 + 0.42 * (p.cos * 0.8 - Math.sin(p.angle) * 0.45);
            const sheen = Math.exp(-((p.angle + 0.5) ** 2) / 0.03) * 0.3;
            const tipShade = 0.85 + 0.15 * Math.min(1, p.t * 3);
            const lit = lambert * tipShade;
            r += col[0] * lit + (255 - col[0] * lit) * sheen;
            g += col[1] * lit + (255 - col[1] * lit) * sheen;
            b += col[2] * lit + (255 - col[2] * lit) * sheen;
            a += 1;
          }
        }
        if (!a) continue;
        const j = (py * cv.width + px) * 4;
        d[j] = r / a;
        d[j + 1] = g / a;
        d[j + 2] = b / a;
        d[j + 3] = (255 * a) / (ss * ss);
      }
    }
    c.putImageData(img, 0, 0);
    return cv;
  }

  /** Twisted red and white cord along the front of the rim. */
  function paintCord(c) {
    c.lineCap = 'round';
    for (let i = 0; i <= 70; i++) {
      const a = -Math.PI / 2 + (i / 70) * Math.PI;
      const bx = BASE.x + Math.sin(a) * BASE.rx;
      const by = BASE.y + Math.cos(a) * BASE.ry;
      const facing = Math.cos(a);
      const dx = Math.cos(a) * 3.2;
      c.globalAlpha = 0.55 + 0.45 * facing;
      c.strokeStyle = i % 2 ? '#fbf7f0' : '#c8102e';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(bx - dx * 0.6, by - 2.4);
      c.lineTo(bx + dx * 0.6, by + 2.4);
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  /* ---------------- the star ---------------- */

  /**
   * A five-pointed gold star, faceted: each point is two triangles, one lit
   * and one in shade, so it looks cut and raised. Centred at (x, y), with a
   * short gold wire down to the hat's point.
   */
  function star(c, x, y, r) {
    c.strokeStyle = '#b48a3e';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x, y + r * 0.45);
    c.lineTo(x, y + STAR.rise + 1);
    c.stroke();
    const inner = r * 0.45;
    const light = [-0.55, -0.8]; // from the upper left
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      const tip = [x + Math.cos(a) * r, y + Math.sin(a) * r];
      for (const side of [-1, 1]) {
        const b = a + side * (Math.PI / 5);
        const valley = [x + Math.cos(b) * inner, y + Math.sin(b) * inner];
        // how this facet faces the light: its outward direction, between the point and the valley
        const mid = a + side * (Math.PI / 10);
        const facing = Math.cos(mid) * light[0] + Math.sin(mid) * light[1];
        const k = 0.5 + 0.5 * facing;
        const g = c.createLinearGradient(x, y, tip[0], tip[1]);
        g.addColorStop(0, k > 0.5 ? '#fff6d6' : '#e6bb5c');
        g.addColorStop(1, k > 0.5 ? '#e6bb5c' : '#8a6424');
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(tip[0], tip[1]);
        c.lineTo(valley[0], valley[1]);
        c.closePath();
        c.fill();
        c.fillStyle = `rgba(${k > 0.5 ? '255, 255, 240' : '60, 40, 10'}, ${Math.abs(k - 0.5) * 0.5})`;
        c.fill();
      }
    }
    // a thin bright edge round it
    c.strokeStyle = 'rgba(255, 245, 210, 0.6)';
    c.lineWidth = 0.6;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? inner : r;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
    c.stroke();
  }

  function glintSprite(env) {
    const k = env.scale * env.DPR;
    const cv = env.util.canvas(20 * k, 20 * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    const g = c.createRadialGradient(10, 10, 0, 10, 10, 6);
    g.addColorStop(0, 'rgba(255, 255, 240, 1)');
    g.addColorStop(1, 'rgba(255, 220, 140, 0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 20, 20);
    c.fillStyle = 'rgba(255, 252, 230, 0.95)';
    c.beginPath();
    c.moveTo(10, 0);
    c.quadraticCurveTo(11, 9, 20, 10);
    c.quadraticCurveTo(11, 11, 10, 20);
    c.quadraticCurveTo(9, 11, 0, 10);
    c.quadraticCurveTo(9, 9, 10, 0);
    c.fill();
    return cv;
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'striped-party-hat',
    name: { tr: 'Çizgili Parti Şapkası', en: 'Striped Party Hat' },
    description: {
      tr: 'Kırmızı-beyaz-yeşil sarmal çizgili parti şapkası; tepesindeki altın yıldız hafifçe sallanır.',
      en: 'A party hat with red, white and green stripes winding round it; its gold star sways gently.',
    },
    size: { width: W, height: H },

    resize(env) {
      const st = env.state;
      const s = env.scale;
      st.ox = (env.W - W * s) / 2;
      st.oy = env.H - H * s;
      const c = env.ctx.base;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);
      c.drawImage(paintCone(env), 0, 0, W, H);
      paintCord(c);
      c.restore();
      // the star, centred in its sprite, its wire reaching down to the bottom edge
      const k = s * env.DPR;
      const size = STAR.r * 2 + 8;
      const tall = size / 2 + STAR.rise + 2;
      const cv = env.util.canvas(size * k, tall * k);
      const sc = cv.getContext('2d');
      sc.scale(k, k);
      star(sc, size / 2, size / 2, STAR.r);
      st.star = cv;
      st.starSize = [size, tall];
      st.glint = glintSprite(env);
      st.nextGlint = 1.5;
      st.glintAt = -10;
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      const t = env.time;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);
      // it sways on the point
      c.translate(TIP.x, TIP.y + 1);
      c.rotate(0.1 * Math.sin(t * 1.6) + 0.03 * Math.sin(t * 3.5));
      const [w, h] = st.starSize;
      c.drawImage(st.star, -w / 2, -h, w, h);
      // now and then a glint runs over it
      if (t > st.nextGlint) {
        st.glintAt = t;
        st.nextGlint = t + 2.5 + Math.random() * 3;
      }
      const g = (t - st.glintAt) / 0.7;
      if (g < 1) {
        const r = 4 + 7 * Math.sin(g * Math.PI);
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = Math.sin(g * Math.PI);
        c.drawImage(st.glint, -STAR.r * 0.35 - r, -STAR.rise - STAR.r * 0.4 - r, r * 2, r * 2);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
      }
      c.restore();
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
