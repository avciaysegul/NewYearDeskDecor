/*
 * Kokina / Kokina Bouquet
 *
 * A bouquet of kokina — the Turkish New Year sprig of luck: pointed, glossy
 * dark green leaves, each with one red berry sitting in its middle — wrapped
 * in crinkled kraft paper and tied with a red satin ribbon.
 *
 * A small folded letter, sealed with a red wax heart, is tucked in at a
 * slant among the sprigs.
 *
 * Idle:   now and then a berry catches the light.
 * Click:  the letter slips out, comes up over the flowers and unfolds, one
 *         fold at a time; "2027 — senin yılın olsun" writes itself across it
 *         and little red hearts rise. After a while it folds up again and
 *         goes back among the sprigs.
 *
 * The back of the bouquet is drawn once on the static canvas and its front
 * is a pre-rendered layer, so the tucked letter sits between them. The
 * letter, glints and hearts are drawn live from sprites.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 210;
  const PAD = 12; // a little room above the bouquet
  const H = 290 + PAD;
  const CONE = { tipX: 104, tipY: 282, topY: 150, half: 64, tilt: -0.06 };
  const TIE = { y: 226 }; // where the ribbon ties the paper
  // the letter: its open size, where it is tucked, and where it opens
  const LETTER = { w: 116, h: 78 };
  const TUCKED = { x: 144, y: PAD + 112, rot: -0.62, scale: 0.5 };
  const SHOWN = { x: W / 2, y: PAD + 66, rot: 0, scale: 1 };
  // seconds: out, unfold top, unfold bottom, write, hold, fold, back
  const STEPS = { out: 1.1, top: 0.8, bottom: 0.8, write: 2, hold: 3.5, fold: 1.1, back: 1.1 };
  const KRAFT = ['#7a5634', '#a57b4f', '#c49a6c', '#dcb688', '#ecd0a6'];
  const LEAF = ['#0e2e1c', '#1a4a2c', '#2b6b3e', '#4c9058'];

  /* ---------------- kokina ---------------- */

  /** A kokina leaf: pointed at both ends, glossy, with its berry in the middle. */
  function leaf(c, x, y, a, len, berries) {
    const w = len * 0.5;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    const g = c.createLinearGradient(0, -w / 2, 0, w / 2);
    g.addColorStop(0, LEAF[3]);
    g.addColorStop(0.45, LEAF[2]);
    g.addColorStop(1, LEAF[0]);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(len * 0.25, -w * 0.62, len * 0.72, -w * 0.5, len, 0);
    c.bezierCurveTo(len * 0.72, w * 0.5, len * 0.25, w * 0.62, 0, 0);
    c.fill();
    // midrib and a glossy streak
    c.strokeStyle = 'rgba(160, 210, 150, 0.35)';
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(len * 0.05, 0);
    c.lineTo(len * 0.95, 0);
    c.stroke();
    c.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(len * 0.22, -w * 0.18);
    c.quadraticCurveTo(len * 0.5, -w * 0.34, len * 0.78, -w * 0.12);
    c.stroke();
    c.restore();
    // the berry sits in the middle of the leaf
    const bx = x + Math.cos(a) * len * 0.48;
    const by = y + Math.sin(a) * len * 0.48;
    const r = 2.2 + len * 0.05;
    const bg = c.createRadialGradient(bx - r * 0.4, by - r * 0.45, 0.2, bx, by, r);
    bg.addColorStop(0, '#ff7078');
    bg.addColorStop(0.45, '#d4102a');
    bg.addColorStop(1, '#5e0612');
    c.fillStyle = 'rgba(0, 20, 8, 0.45)';
    c.beginPath();
    c.arc(bx + 0.6, by + 0.9, r, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = bg;
    c.beginPath();
    c.arc(bx, by, r, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.9)';
    c.beginPath();
    c.arc(bx - r * 0.35, by - r * 0.4, r * 0.28, 0, Math.PI * 2);
    c.fill();
    berries.push({ x: bx, y: by, r });
  }

  /** One sprig: a slim stem from the paper, leaves alternating up it. */
  function sprig(c, rnd, x0, y0, a, len, berries) {
    const bend = (rnd() - 0.5) * 0.5;
    const at = (t) => {
      const aa = a + bend * t;
      return [
        x0 + Math.cos(a) * len * t + Math.cos(aa) * 0,
        y0 + Math.sin(a) * len * t + bend * len * t * t * 0.25,
      ];
    };
    c.strokeStyle = '#3d6a3a';
    c.lineWidth = 1.4;
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i <= 20; i++) {
      const [x, y] = at(i / 20);
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.stroke();
    const n = 4 + Math.floor(rnd() * 2);
    for (let i = 0; i < n; i++) {
      const t = 0.36 + (i / n) * 0.62;
      const [x, y] = at(t);
      const side = i % 2 ? 1 : -1;
      const la = a + bend * t + side * (0.6 + rnd() * 0.35);
      leaf(c, x, y, la, 25 + (1 - t) * 9 + rnd() * 5, berries);
    }
    const [ex, ey] = at(1);
    leaf(c, ex, ey, a + bend, 24, berries); // the tip leaf
  }

  function paintKokina(env, c, berries, back) {
    const rnd = env.util.prng(back ? 3 : 4);
    const top = CONE.topY + 14;
    const sprigs = back
      ? [
          [-1.95, 118],
          [-1.62, 132],
          [-1.28, 120],
          [-2.25, 96],
          [-0.95, 98],
        ]
      : [
          [-1.8, 104],
          [-1.42, 112],
          [-2.1, 80],
          [-1.08, 84],
        ];
    for (const [a, len] of sprigs) {
      const x0 = CONE.tipX + Math.cos(a) * 8 + (rnd() - 0.5) * 10;
      sprig(c, rnd, x0, top + 10, a + (rnd() - 0.5) * 0.08, len, berries);
    }
  }

  /* ---------------- paper and ribbon ---------------- */

  /** Kraft paper fibres over a region already filled. */
  function fibres(env, c, x0, y0, w, h, seed) {
    const rnd = env.util.prng(seed);
    for (let i = 0; i < (w * h) / 30; i++) {
      const x = x0 + rnd() * w;
      const y = y0 + rnd() * h;
      const a = rnd() * Math.PI;
      const l = 1 + rnd() * 3;
      c.strokeStyle = rnd() < 0.6 ? 'rgba(90, 60, 30, 0.18)' : 'rgba(255, 240, 210, 0.18)';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      c.stroke();
    }
  }

  /** A crinkled top edge from (x0, y0) to (x1, y1). */
  function crinkle(c, rnd, x0, y0, x1, y1) {
    const n = 14;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      c.lineTo(
        x0 + (x1 - x0) * t + (rnd() - 0.5) * 3,
        y0 + (y1 - y0) * t + (i % 2 ? -3 : 2) + (rnd() - 0.5) * 3,
      );
    }
  }

  /** The back of the wrap: a wide fan of paper behind the sprigs. */
  function paperBack(env, c) {
    const rnd = env.util.prng(11);
    const { tipX, tipY, topY, half } = CONE;
    const l = [tipX - half - 18, topY - 28];
    const r = [tipX + half + 16, topY - 22];
    c.beginPath();
    c.moveTo(tipX, tipY);
    c.lineTo(l[0], l[1]);
    crinkle(c, rnd, l[0], l[1], r[0], r[1]);
    c.closePath();
    const g = c.createLinearGradient(l[0], 0, r[0], 0);
    g.addColorStop(0, KRAFT[1]);
    g.addColorStop(0.5, KRAFT[2]);
    g.addColorStop(1, KRAFT[0]);
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    fibres(env, c, l[0], l[1] - 6, r[0] - l[0], tipY - l[1] + 6, 5);
    // inside of the paper is in shade
    const inner = c.createLinearGradient(0, topY - 30, 0, topY + 40);
    inner.addColorStop(0, 'rgba(60, 35, 15, 0)');
    inner.addColorStop(1, 'rgba(60, 35, 15, 0.45)');
    c.fillStyle = inner;
    c.fillRect(l[0], topY - 30, r[0] - l[0], 80);
    c.restore();
  }

  /** The front of the wrap: two folded flaps crossing over the stems. */
  function paperFront(env, c) {
    const rnd = env.util.prng(17);
    const { tipX, tipY, topY, half } = CONE;
    const flaps = [
      // [top-left, top-right, shade]
      [[tipX - half - 6, topY + 4], [tipX + 22, topY + 34], 0],
      [[tipX - 14, topY + 36], [tipX + half + 8, topY + 8], 1],
    ];
    for (const [i, [a, b, shade]] of flaps.entries()) {
      c.beginPath();
      c.moveTo(tipX + (i ? 3 : -3), tipY);
      c.lineTo(a[0], a[1]);
      crinkle(c, rnd, a[0], a[1], b[0], b[1]);
      c.closePath();
      const g = c.createLinearGradient(a[0], a[1], b[0], tipY);
      g.addColorStop(0, shade ? KRAFT[3] : KRAFT[4]);
      g.addColorStop(0.55, shade ? KRAFT[2] : KRAFT[3]);
      g.addColorStop(1, shade ? KRAFT[0] : KRAFT[1]);
      c.fillStyle = g;
      c.fill();
      c.save();
      c.clip();
      fibres(env, c, tipX - half - 10, topY, half * 2 + 20, tipY - topY, 21 + i);
      // soft creases running down to the tip
      for (let k = 0; k < 3; k++) {
        const t = 0.25 + k * 0.25;
        const x = a[0] + (b[0] - a[0]) * t;
        const y = a[1] + (b[1] - a[1]) * t;
        c.strokeStyle = 'rgba(90, 60, 30, 0.22)';
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(x, y + 2);
        c.quadraticCurveTo((x + tipX) / 2 + 4, (y + tipY) / 2, tipX, tipY);
        c.stroke();
        c.strokeStyle = 'rgba(255, 240, 210, 0.25)';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(x + 1.5, y + 2);
        c.quadraticCurveTo((x + tipX) / 2 + 5.5, (y + tipY) / 2, tipX + 1, tipY);
        c.stroke();
      }
      c.restore();
      // the flap's folded edge catches the light
      c.strokeStyle = 'rgba(255, 236, 200, 0.6)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(tipX + (i ? 3 : -3), tipY);
      c.stroke();
    }
  }

  function satin(c, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#5c0815');
    g.addColorStop(0.3, '#a4122a');
    g.addColorStop(0.5, '#e8475c');
    g.addColorStop(0.7, '#9c1027');
    g.addColorStop(1, '#4f0712');
    return g;
  }

  function ribbon(c) {
    const x = CONE.tipX + 1;
    const y = TIE.y;
    // the band round the paper
    const hw = 24;
    c.fillStyle = satin(c, x - hw, y - 4, x + hw, y + 4);
    c.beginPath();
    c.moveTo(x - hw, y - 4);
    c.quadraticCurveTo(x, y, x + hw, y - 5);
    c.lineTo(x + hw - 1, y + 3);
    c.quadraticCurveTo(x, y + 8, x - hw + 1, y + 4);
    c.closePath();
    c.fill();
    for (const side of [-1, 1]) {
      c.fillStyle = satin(c, x, y, x + side * 20, y + 40);
      c.beginPath();
      c.moveTo(x + side * 2, y + 2);
      c.bezierCurveTo(x + side * 14, y + 16, x + side * 8, y + 30, x + side * 16, y + 46);
      c.lineTo(x + side * 20, y + 39);
      c.lineTo(x + side * 25, y + 44);
      c.bezierCurveTo(x + side * 17, y + 28, x + side * 23, y + 14, x + side * 7, y);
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
      c.fillStyle = 'rgba(40, 0, 8, 0.45)';
      c.beginPath();
      c.ellipse(x + side * 17, y - 5, 5.5, 2.8, side * -0.35, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = satin(c, x - 6, y - 6, x + 6, y + 6);
    c.beginPath();
    c.roundRect(x - 5.5, y - 5.5, 11, 11, 4);
    c.fill();
  }

  /* ---------------- the letter ---------------- */

  const SCRIPT = '"Segoe Script", "Lucida Handwriting", "Brush Script MT", cursive';
  const PANEL = LETTER.h / 3; // it folds in three

  /** Cream writing paper with a faint grain; `inside` adds the creases of its folds. */
  function letterPaper(env, c, inside) {
    const { w, h } = LETTER;
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#fffaf0');
    g.addColorStop(1, '#f2e6d2');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const rnd = env.util.prng(inside ? 61 : 62);
    for (let i = 0; i < 160; i++) {
      c.fillStyle = rnd() < 0.5 ? 'rgba(150, 110, 70, 0.08)' : 'rgba(255, 255, 255, 0.4)';
      c.fillRect(rnd() * w, rnd() * h, 1, 0.6);
    }
    if (inside) {
      for (const y of [PANEL, PANEL * 2]) {
        const crease = c.createLinearGradient(0, y - 3, 0, y + 3);
        crease.addColorStop(0, 'rgba(120, 90, 60, 0)');
        crease.addColorStop(0.5, 'rgba(120, 90, 60, 0.18)');
        crease.addColorStop(0.55, 'rgba(255, 255, 255, 0.5)');
        crease.addColorStop(1, 'rgba(255, 255, 255, 0)');
        c.fillStyle = crease;
        c.fillRect(0, y - 3, w, 6);
      }
      // a thin red border, drawn by hand
      c.strokeStyle = 'rgba(200, 16, 46, 0.45)';
      c.lineWidth = 0.8;
      c.strokeRect(5, 5, w - 10, h - 10);
    }
    c.strokeStyle = 'rgba(150, 110, 70, 0.35)';
    c.lineWidth = 0.6;
    c.strokeRect(0.3, 0.3, w - 0.6, h - 0.6);
  }

  function heartPath(c, x, y, s) {
    c.beginPath();
    c.moveTo(x, y + s * 0.9);
    c.bezierCurveTo(x - s, y + s * 0.3, x - s * 0.9, y - s * 0.6, x, y - s * 0.15);
    c.bezierCurveTo(x + s * 0.9, y - s * 0.6, x + s, y + s * 0.3, x, y + s * 0.9);
  }

  /** The outside of the top fold, with a red wax seal pressed in a heart. */
  function letterBack(env, c) {
    letterPaper(env, c, false);
    const x = LETTER.w / 2;
    const y = PANEL / 2 + PANEL * 2; // the seal sits where the top fold ends up
    const g = c.createRadialGradient(x - 3, y - 3, 1, x, y, 10);
    g.addColorStop(0, '#e8475a');
    g.addColorStop(0.6, '#b3122a');
    g.addColorStop(1, '#6e0614');
    c.fillStyle = g;
    c.beginPath();
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rr = 9 + (i % 2 ? 0.8 : -0.4);
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.fill();
    c.fillStyle = 'rgba(70, 0, 10, 0.45)';
    heartPath(c, x, y - 1, 4.6);
    c.fill();
    c.fillStyle = 'rgba(255, 140, 150, 0.5)';
    heartPath(c, x - 0.4, y - 1.5, 4);
    c.fill();
  }

  /**
   * Sets `font` at `size`, made smaller if need be so that `text` fits in
   * `maxWidth` — handwriting fonts differ a lot in width from one computer
   * to the next, and the words must stay inside the letter.
   */
  function fitFont(c, font, size, text, maxWidth) {
    c.font = font(size);
    const width = c.measureText(text).width;
    if (width > maxWidth) c.font = font(Math.floor(size * (maxWidth / width) * 10) / 10);
    return c.measureText(text).width;
  }

  // the space inside the letter's border, kept clear of the doodle in the top corner
  const INNER = { l: 10, r: LETTER.w - 10, doodle: LETTER.w - 30 };

  /** The two lines of the message, each on its own sprite so they can be written in turn. */
  function lineYear(c) {
    const cx = (INNER.l + INNER.doodle) / 2;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    fitFont(c, (px) => `700 ${px}px ${SCRIPT}`, 24, '2027', INNER.doodle - INNER.l - 4);
    c.fillStyle = '#c8102e';
    c.fillText('2027', cx, 20);
  }

  function lineWish(c) {
    const text = 'senin yılın olsun';
    const heart = 10; // room for the little heart after the words
    const width = fitFont(c, (px) => `italic 600 ${px}px ${SCRIPT}`, 12, text, INNER.r - INNER.l - heart);
    const left = (LETTER.w - width - heart) / 2;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillStyle = '#4a2410';
    c.fillText(text, left, 14);
    c.fillStyle = '#c8102e';
    heartPath(c, left + width + heart / 2 + 1, 13, 3.4);
    c.fill();
  }

  /** A little kokina sprig doodled in the top corner. */
  function doodle(c) {
    c.strokeStyle = '#2b6b3e';
    c.lineWidth = 0.9;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(LETTER.w - 28, 22);
    c.quadraticCurveTo(LETTER.w - 20, 16, LETTER.w - 13, 10);
    c.stroke();
    c.fillStyle = '#2b6b3e';
    for (const [x, y, a] of [
      [LETTER.w - 24, 19, -0.9],
      [LETTER.w - 18, 14, 0.5],
      [LETTER.w - 13, 10, -0.5],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.beginPath();
      c.ellipse(3.5, 0, 4, 1.8, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
      c.fillStyle = '#d4102a';
      c.beginPath();
      c.arc(x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 1.1, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#2b6b3e';
    }
  }

  /** 0..1, eased: how far `t` is through a span of `dur` starting at `from`. */
  function stage(t, from, dur) {
    const p = Math.max(0, Math.min(1, (t - from) / dur));
    return p * p * (3 - 2 * p);
  }

  /** Where the letter is in its story: out (0..1), each fold open (0..1), and the text written (0..2). */
  function letterState(t) {
    const S = STEPS;
    let at = 0;
    const span = (d) => {
      const from = at;
      at += d;
      return from;
    };
    const out0 = span(S.out);
    const top0 = span(S.top);
    const bottom0 = span(S.bottom);
    const write0 = span(S.write);
    span(S.hold);
    const fold0 = span(S.fold);
    const back0 = span(S.back);
    const folding = stage(t, fold0, S.fold);
    return {
      out: stage(t, out0, S.out) - stage(t, back0, S.back),
      top: stage(t, top0, S.top) - folding,
      bottom: stage(t, bottom0, S.bottom) - folding,
      write: t < fold0 ? Math.max(0, Math.min(1, (t - write0) / S.write)) * 2 : 2 * (1 - folding),
      done: t >= at,
    };
  }

  /**
   * One fold of the letter, turning round its crease at `y`: from lying
   * folded over the middle (open 0) to lying flat (open 1). `up` folds
   * open upwards. Seen edge-on it is squashed by the cosine of its angle.
   */
  function fold(c, st, y, open, up) {
    const { w } = LETTER;
    const proj = Math.cos(Math.PI * (1 - open)) * PANEL; // < 0 while still folded over
    const hgt = Math.abs(proj);
    if (hgt < 0.4) return;
    let dy;
    if (proj > 0) {
      // open: the inside of the paper, with its part of the message
      const sy = up ? 0 : PANEL * 2;
      dy = up ? y - hgt : y;
      c.drawImage(st.inside, 0, sy * st.k, w * st.k, PANEL * st.k, 0, dy, w, hgt);
      drawText(c, st, 0, dy, hgt, sy);
    } else {
      // still folded over the middle: its outside shows (the top fold carries the seal)
      const sy = up ? PANEL * 2 : 0;
      dy = up ? y : y - hgt;
      c.drawImage(st.back, 0, sy * st.k, w * st.k, PANEL * st.k, 0, dy, w, hgt);
    }
    // darker while it stands up off the page
    c.fillStyle = `rgba(80, 50, 20, ${0.3 * (1 - hgt / PANEL)})`;
    c.fillRect(0, dy, w, hgt);
  }

  /** The written lines that fall within one panel of the letter, squashed with it. */
  function drawText(c, st, x, dy, hgt, sy) {
    const scaleY = hgt / PANEL;
    for (const line of st.lines) {
      const reveal = Math.max(0, Math.min(1, st.write - line.order));
      if (reveal <= 0) continue;
      // the part of this line inside the panel [sy, sy + PANEL]
      const top = Math.max(line.y, sy);
      const bottom = Math.min(line.y + line.h, sy + PANEL);
      if (bottom <= top) continue;
      const ww = LETTER.w * reveal;
      c.drawImage(
        line.img,
        0,
        (top - line.y) * st.k,
        ww * st.k,
        (bottom - top) * st.k,
        x,
        dy + (top - sy) * scaleY,
        ww,
        (bottom - top) * scaleY,
      );
    }
  }

  function drawLetter(c, st) {
    const L = letterState(Math.max(0, st.note));
    st.write = L.write;
    const p = st.note < 0 ? 0 : L.out;
    const x = TUCKED.x + (SHOWN.x - TUCKED.x) * p;
    const y = TUCKED.y + (SHOWN.y - TUCKED.y) * p - Math.sin(p * Math.PI) * 10;
    const rot = TUCKED.rot + (SHOWN.rot - TUCKED.rot) * p;
    const scale = TUCKED.scale + (SHOWN.scale - TUCKED.scale) * p;
    const { w, h } = LETTER;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(scale, scale);
    c.translate(-w / 2, -h / 2);
    // its shadow, as far as the paper reaches now
    const reach = (open) => {
      const proj = Math.cos(Math.PI * (1 - open)) * PANEL;
      return proj > 0 ? proj : 0;
    };
    const top = PANEL - reach(st.note < 0 ? 0 : L.top);
    const bottom = PANEL * 2 + reach(st.note < 0 ? 0 : L.bottom);
    c.fillStyle = 'rgba(0, 0, 0, 0.22)';
    c.fillRect(3, top + 4, w, bottom - top);
    // the middle panel always lies flat
    c.drawImage(st.inside, 0, PANEL * st.k, w * st.k, PANEL * st.k, 0, PANEL, w, PANEL);
    drawText(c, st, 0, PANEL, PANEL, PANEL);
    // bottom fold under the top one, as it was folded
    fold(c, st, PANEL * 2, st.note < 0 ? 0 : L.bottom, false);
    fold(c, st, PANEL, st.note < 0 ? 0 : L.top, true);
    c.restore();
    if (L.done) st.note = -1;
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

  function glintSprite(env) {
    return sprite(env, 20, 20, (c) => {
      const g = c.createRadialGradient(10, 10, 0, 10, 10, 6);
      g.addColorStop(0, 'rgba(255, 255, 255, 1)');
      g.addColorStop(1, 'rgba(255, 200, 200, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 20, 20);
      c.fillStyle = 'rgba(255, 255, 255, 0.95)';
      c.beginPath();
      c.moveTo(10, 0);
      c.quadraticCurveTo(11, 9, 20, 10);
      c.quadraticCurveTo(11, 11, 10, 20);
      c.quadraticCurveTo(9, 11, 0, 10);
      c.quadraticCurveTo(9, 9, 10, 0);
      c.fill();
    });
  }

  /** A glossy red heart, 20 × 20. */
  function heartSprite(env) {
    return sprite(env, 20, 20, (c) => {
      c.beginPath();
      c.moveTo(10, 18);
      c.bezierCurveTo(2, 12, 0, 8, 2, 5);
      c.bezierCurveTo(4, 1, 9, 2, 10, 6);
      c.bezierCurveTo(11, 2, 16, 1, 18, 5);
      c.bezierCurveTo(20, 8, 18, 12, 10, 18);
      c.closePath();
      const g = c.createRadialGradient(7, 6, 0.5, 10, 10, 11);
      g.addColorStop(0, '#ff8a96');
      g.addColorStop(0.45, '#e2283c');
      g.addColorStop(1, '#7a0a1c');
      c.fillStyle = g;
      c.fill();
      c.fillStyle = 'rgba(255, 255, 255, 0.7)';
      c.beginPath();
      c.ellipse(6.2, 5.6, 1.8, 1.1, -0.6, 0, Math.PI * 2);
      c.fill();
    });
  }

  /** Little hearts rise from berries round the sides, clear of the letter. */
  function sendHearts(st) {
    const sides = st.berries.filter((b) => Math.abs(b.x - W / 2) > 30);
    const from = sides.length ? sides : st.berries;
    for (let i = 0; i < 12; i++) {
      const b = from[Math.floor(Math.random() * from.length)] || { x: W / 2, y: 120 };
      st.hearts.push({
        x: b.x,
        y: b.y,
        vx: (b.x < W / 2 ? -1 : 1) * (4 + Math.random() * 10),
        vy: -26 - Math.random() * 26,
        sway: 1.5 + Math.random() * 1.5,
        seed: Math.random() * 6,
        size: 8 + Math.random() * 7,
        life: 2.4 + Math.random() * 1.2,
        t: -i * 0.05, // one after another
      });
    }
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'kokina',
    name: { tr: 'Kokina', en: 'Kokina Bouquet' },
    description: {
      tr: 'Kraft kâğıda sarılı, kırmızı kurdeleli şans kokinası; tıklayınca içinden kalpler uçar.',
      en: 'A bouquet of kokina, the New Year sprig of luck, in kraft paper; click to send up hearts.',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.glints = [];
      st.nextGlint = 1;
      st.hearts = [];
      st.note = -1;
    },

    resize(env) {
      const st = env.state;
      const s = env.scale;
      st.ox = (env.W - W * s) / 2;
      st.oy = env.H - H * s;
      const c = env.ctx.base;
      st.berries = [];
      // the bouquet is drawn in its own frame: moved down by PAD and tilted a little at its tip
      const frame = (lc, paint) => {
        lc.save();
        lc.translate(0, PAD);
        lc.translate(CONE.tipX, CONE.tipY);
        lc.rotate(CONE.tilt);
        lc.translate(-CONE.tipX, -CONE.tipY);
        paint();
        lc.restore();
      };
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);
      frame(c, () => {
        // a soft shadow where it rests
        c.save();
        c.scale(1, 0.2);
        env.util.glow(c, CONE.tipX + 4, (CONE.tipY + 2) / 0.2, 46, 'rgba(0, 0, 0, 0.35)');
        c.restore();
        paperBack(env, c);
        paintKokina(env, c, st.berries, true);
      });
      c.restore();
      // the front: drawn over the card, so it rises from inside the flowers
      st.front = sprite(env, W, H, (lc) =>
        frame(lc, () => {
          paintKokina(env, lc, st.berries, false);
          paperFront(env, lc);
          ribbon(lc);
        }),
      );
      // berry positions are in the tilted frame; turn them into design units
      const cos = Math.cos(CONE.tilt);
      const sin = Math.sin(CONE.tilt);
      st.berries = st.berries.map((b) => {
        const dx = b.x - CONE.tipX;
        const dy = b.y - CONE.tipY;
        return { x: CONE.tipX + dx * cos - dy * sin, y: PAD + CONE.tipY + dx * sin + dy * cos, r: b.r };
      });
      st.glint = glintSprite(env);
      st.heart = heartSprite(env);
      // the letter, at full size: its inside, its outside, and the two written lines
      st.k = env.scale * env.DPR;
      st.inside = sprite(env, LETTER.w, LETTER.h, (lc) => {
        letterPaper(env, lc, true);
        doodle(lc);
      });
      st.back = sprite(env, LETTER.w, LETTER.h, (lc) => letterBack(env, lc));
      st.lines = [
        { img: sprite(env, LETTER.w, 40, lineYear), y: 6, h: 40, order: 0 },
        { img: sprite(env, LETTER.w, 28, lineWish), y: 44, h: 28, order: 1 },
      ];
      st.write = 0;
    },

    update(env, dt) {
      const st = env.state;
      if (env.time > st.nextGlint && st.berries.length) {
        const b = st.berries[Math.floor(Math.random() * st.berries.length)];
        st.glints.push({ x: b.x - b.r * 0.35, y: b.y - b.r * 0.4, t: 0 });
        st.nextGlint = env.time + 0.5 + Math.random() * 1.3;
      }
      st.glints = st.glints.filter((g) => (g.t += dt / 0.8) < 1);
      if (st.note >= 0) st.note += dt; // drawLetter ends it once the letter is back
      // the hearts wait until the wish is being written
      const writing = STEPS.out + STEPS.top + STEPS.bottom;
      if (st.note >= writing && !st.heartsSent) {
        st.heartsSent = true;
        sendHearts(st);
      }
      for (const h of st.hearts) {
        h.t += dt / h.life;
        h.y += h.vy * dt;
        h.x += Math.sin(env.time * h.sway + h.seed) * 14 * dt + h.vx * dt;
        h.vy *= Math.exp(-0.25 * dt);
      }
      st.hearts = st.hearts.filter((h) => h.t < 1);
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);
      // tucked in, the letter sits among the sprigs; once out, it is in front of them
      const out =
        st.note >= 0 && st.note > STEPS.out * 0.3 && !letterState(st.note).done
          ? letterState(st.note).out > 0.25
          : false;
      if (!out) drawLetter(c, st);
      c.drawImage(st.front, 0, 0, W, H);
      c.globalCompositeOperation = 'lighter';
      for (const g of st.glints) {
        const k = Math.sin(g.t * Math.PI);
        const r = 3 + 4 * k;
        c.globalAlpha = k;
        c.drawImage(st.glint, g.x - r, g.y - r, r * 2, r * 2);
      }
      c.globalCompositeOperation = 'source-over';
      for (const h of st.hearts) {
        if (h.t < 0) continue;
        const grow = Math.min(1, h.t * 6);
        c.globalAlpha = Math.min(1, (1 - h.t) * 2.2) * grow;
        const size = h.size * (0.5 + 0.5 * grow);
        c.save();
        c.translate(h.x, h.y);
        c.rotate(Math.sin(env.time * 2 + h.seed) * 0.25);
        c.drawImage(st.heart, -size / 2, -size / 2, size, size);
        c.restore();
      }
      c.globalAlpha = 1;
      if (out) drawLetter(c, st);
      c.restore();
    },

    pointer(env) {
      const st = env.state;
      const S = STEPS;
      const writtenAt = S.out + S.top + S.bottom + S.write;
      if (st.note < 0) {
        st.note = 0;
        st.heartsSent = false;
      } else if (st.note > writtenAt && st.note < writtenAt + S.hold) {
        st.note = writtenAt; // clicked while open: it stays open a while longer
        sendHearts(st);
      }
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
