/*
 * Yılbaşı Sayacı / New Year Countdown
 *
 * A wooden block calendar on a walnut tray: two big birch blocks count the
 * days, four small painted blocks show hours and minutes. A pine sprig with a
 * few warm lights leans behind them.
 *
 * Idle:      when a number changes, its block rolls over to the new face.
 * Last 10 s: the big blocks count the seconds.
 * Midnight:  confetti, and the blocks spell the new year for all of New Year's Day.
 * Click:     the blocks hop one after another (on New Year's Day: more confetti).
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 345;
  const H = 230;
  const TRAY = { x: 10, w: 325, top: 170, front: 36, lip: 10 };
  const DEPTH = { dx: 9, dy: -11 }; // oblique depth of the blocks' top and side faces
  const BIG = 70;
  const SMALL = 30;
  const INK = '#3b2a22';

  const BIRCH = { face: ['#f3e0bb', '#dcc08e'], top: '#f8ead0', side: '#c7a674', ink: INK };
  const PAINT = [
    { face: ['#c8383a', '#9c2026'], top: '#d85a58', side: '#7e161c', ink: '#fbefd9' },
    { face: ['#2f5e4c', '#214537'], top: '#3f735f', side: '#183428', ink: '#fbefd9' },
  ];

  const TEXT = {
    days: { tr: 'gün', en: 'days' },
    hours: { tr: 'saat', en: 'hours' },
    minutes: { tr: 'dakika', en: 'min' },
    happy: { tr: 'mutlu yıllar', en: 'happy new year' },
    seconds: { tr: 'saniye', en: 'seconds' },
  };

  /* ---------------- time → what the blocks show ---------------- */

  function reading(ms) {
    const d = new Date(ms);
    if (d.getMonth() === 0 && d.getDate() === 1) {
      const y = String(d.getFullYear());
      return { mode: 'celebrate', big: [y[0], y[1]], small: [y[2], y[3], '*', '*'] };
    }
    const target = new Date(d.getFullYear() + 1, 0, 1).getTime();
    const diff = target - ms;
    if (diff <= 10000) {
      const sec = String(Math.max(0, Math.ceil(diff / 1000))).padStart(2, '0');
      return { mode: 'final', big: sec.split(''), small: ['0', '0', '0', '0'] };
    }
    const total = Math.floor(diff / 60000);
    const days = String(Math.floor(total / 1440)).padStart(2, '0');
    const hh = String(Math.floor((total % 1440) / 60)).padStart(2, '0');
    const mm = String(total % 60).padStart(2, '0');
    return { mode: 'countdown', big: days.split(''), small: [hh[0], hh[1], mm[0], mm[1]] };
  }

  /* ---------------- layout ---------------- */

  function layout(bigCount) {
    const blocks = [];
    const big = bigCount > 2 ? 56 : BIG;
    const y = TRAY.top - 4;
    let x = 26;
    for (let i = 0; i < bigCount; i++) {
      blocks.push({ x, y: y - big, size: big, style: BIRCH, group: 'big' });
      x += big + 6;
    }
    let sx = Math.max(x + 14, 196);
    for (let i = 0; i < 4; i++) {
      blocks.push({ x: sx, y: y - SMALL, size: SMALL, style: PAINT[Math.floor(i / 2) % 2], group: 'small' });
      sx += SMALL + 4 + (i === 1 ? 10 : 0);
    }
    return blocks;
  }

  /* ---------------- sprites (cached; never gradients in draw) ---------------- */

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  }

  function starPath(c, x, y, R) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? R * 0.45 : R;
      c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.closePath();
  }

  /** The front face of a block with a digit (or '*' for a star), at pixel size px. */
  function faceSprite(env, style, glyph, px) {
    const key = `${style.ink}|${style.face[0]}|${glyph}|${px}`;
    const cache = env.state.sprites;
    if (cache.has(key)) return cache.get(key);
    const cv = env.util.canvas(px, px);
    const c = cv.getContext('2d');
    const r = px * 0.08;
    const g = c.createLinearGradient(0, 0, px, px);
    g.addColorStop(0, style.face[0]);
    g.addColorStop(1, style.face[1]);
    c.fillStyle = g;
    roundRect(c, 0, 0, px, px, r);
    c.fill();
    // wood grain
    const rnd = env.util.prng(glyph.charCodeAt(0) * 31 + px);
    c.save();
    roundRect(c, 0, 0, px, px, r);
    c.clip();
    for (let i = 0; i < 9; i++) {
      c.strokeStyle = `rgba(90, 60, 30, ${0.05 + rnd() * 0.06})`;
      c.lineWidth = Math.max(0.6, px * 0.008);
      c.beginPath();
      const y0 = rnd() * px;
      c.moveTo(0, y0);
      c.bezierCurveTo(px * 0.3, y0 + px * 0.05, px * 0.7, y0 - px * 0.05, px, y0 + px * 0.02);
      c.stroke();
    }
    c.restore();
    // stamped glyph: a light edge below, ink on top
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `700 ${px * 0.66}px Georgia, 'Times New Roman', serif`;
    const draw = (dx, dy, color) => {
      c.fillStyle = color;
      if (glyph === '*') {
        starPath(c, px / 2 + dx, px / 2 + dy, px * 0.3);
        c.fill();
      } else c.fillText(glyph, px / 2 + dx, px / 2 + dy + px * 0.04);
    };
    draw(0, px * 0.012, 'rgba(255, 250, 235, 0.45)');
    draw(0, 0, glyph === '*' ? '#e8c27a' : style.ink);
    // soft edge shading
    const e = c.createLinearGradient(0, 0, 0, px);
    e.addColorStop(0, 'rgba(255,255,255,0.18)');
    e.addColorStop(0.12, 'rgba(255,255,255,0)');
    e.addColorStop(0.85, 'rgba(0,0,0,0)');
    e.addColorStop(1, 'rgba(0,0,0,0.18)');
    c.fillStyle = e;
    roundRect(c, 0, 0, px, px, r);
    c.fill();
    cache.set(key, cv);
    return cv;
  }

  function bulbSprite(env) {
    const r = 16;
    const cv = env.util.canvas(r * 2, r * 2);
    const c = cv.getContext('2d');
    const g = c.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, 'rgba(255, 250, 230, 1)');
    g.addColorStop(0.15, 'rgba(255, 230, 180, 0.95)');
    g.addColorStop(0.35, 'rgba(255, 185, 105, 0.38)');
    g.addColorStop(1, 'rgba(255, 170, 80, 0)');
    c.fillStyle = g;
    c.fillRect(0, 0, r * 2, r * 2);
    return cv;
  }

  /* ---------------- static parts ---------------- */

  function drawSprig(env, c, s) {
    // behind the small blocks, leaning to the right
    const rnd = env.util.prng(77);
    const stems = [
      [210, 168, 330, 92],
      [222, 168, 318, 120],
      [236, 168, 286, 78],
    ];
    c.lineCap = 'round';
    for (const [x0, y0, x1, y1] of stems) {
      c.strokeStyle = '#4a3220';
      c.lineWidth = 2 * s;
      c.beginPath();
      c.moveTo(x0 * s, y0 * s);
      c.quadraticCurveTo(((x0 + x1) / 2) * s, (Math.min(y0, y1) - 14) * s, x1 * s, y1 * s);
      c.stroke();
      const n = 26;
      for (let k = 2; k <= n; k++) {
        const t = k / n;
        const mx = (x0 + x1) / 2;
        const my = Math.min(y0, y1) - 14;
        const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1;
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
        const ang = Math.atan2(y1 - y0, x1 - x0);
        for (const side of [-1, 1]) {
          const a = ang + side * (0.9 + rnd() * 0.3) + 0.25;
          const len = (9 + rnd() * 4) * (1 - t * 0.35);
          c.strokeStyle = rnd() < 0.5 ? '#1f3a33' : '#2e5247';
          c.lineWidth = 1.4 * s;
          c.beginPath();
          c.moveTo(x * s, y * s);
          c.lineTo((x + Math.cos(a) * len) * s, (y + Math.sin(a) * len) * s);
          c.stroke();
        }
      }
    }
    // a few red berries
    for (const [bx, by] of [
      [262, 112],
      [268, 106],
      [257, 104],
    ]) {
      const g = c.createRadialGradient((bx - 1) * s, (by - 1) * s, 0, bx * s, by * s, 4 * s);
      g.addColorStop(0, '#ff7a6a');
      g.addColorStop(1, '#8a1018');
      c.fillStyle = g;
      c.beginPath();
      c.arc(bx * s, by * s, 3.6 * s, 0, Math.PI * 2);
      c.fill();
    }
  }

  function drawTray(env, c, s, mode) {
    const { x, w, top, front, lip } = TRAY;
    // contact shadow
    c.save();
    c.scale(1, 0.14);
    env.util.glow(c, (x + w / 2) * s, ((top + front + 4) * s) / 0.14, (w / 2 + 6) * s, 'rgba(0,0,0,0.45)');
    c.restore();
    // top surface
    c.fillStyle = '#6a4a34';
    c.beginPath();
    c.moveTo(x * s, top * s);
    c.lineTo((x + DEPTH.dx) * s, (top - lip) * s);
    c.lineTo((x + w + DEPTH.dx) * s, (top - lip) * s);
    c.lineTo((x + w) * s, top * s);
    c.closePath();
    c.fill();
    // front
    const g = c.createLinearGradient(0, top * s, 0, (top + front) * s);
    g.addColorStop(0, '#5a3e2c');
    g.addColorStop(0.5, '#4a3222');
    g.addColorStop(1, '#2e1f15');
    c.fillStyle = g;
    roundRect(c, x * s, top * s, w * s, front * s, [0, 0, 6 * s, 6 * s]);
    c.fill();
    // right side
    c.fillStyle = '#2a1c12';
    c.beginPath();
    c.moveTo((x + w) * s, top * s);
    c.lineTo((x + w + DEPTH.dx) * s, (top - lip) * s);
    c.lineTo((x + w + DEPTH.dx) * s, (top - lip + front) * s);
    c.lineTo((x + w) * s, (top + front) * s);
    c.closePath();
    c.fill();
    // highlight on the front edge
    c.fillStyle = 'rgba(255, 210, 160, 0.22)';
    c.fillRect(x * s, top * s, w * s, 1.4 * s);
    // grain
    const rnd = env.util.prng(9);
    for (let i = 0; i < 16; i++) {
      c.strokeStyle = `rgba(20, 12, 8, ${0.08 + rnd() * 0.1})`;
      c.lineWidth = 0.8 * s;
      const y0 = top + 4 + rnd() * (front - 8);
      c.beginPath();
      c.moveTo(x * s, y0 * s);
      for (let k = 0; k <= 8; k++) c.lineTo((x + (w * k) / 8) * s, (y0 + Math.sin(k + i) * 0.8) * s);
      c.stroke();
    }
    // engraved words
    const engrave = (text, cx, size) => {
      c.font = `italic 600 ${size * s}px Georgia, 'Times New Roman', serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      // inlaid look: a dark groove above, cream letters
      c.fillStyle = 'rgba(15, 8, 4, 0.6)';
      c.fillText(text, cx * s, (top + front / 2 - 0.8) * s);
      c.fillStyle = 'rgba(246, 226, 190, 0.86)';
      c.fillText(text, cx * s, (top + front / 2) * s);
    };
    const t = (k) => env.text(TEXT[k]);
    const blocks = env.state.blocks;
    const bigs = blocks.filter((b) => b.group === 'big');
    const smalls = blocks.filter((b) => b.group === 'small');
    const mid = (list) => (list[0].x + list[list.length - 1].x + list[list.length - 1].size) / 2;
    if (mode === 'celebrate') engrave(t('happy'), x + w / 2, 15);
    else {
      engrave(mode === 'final' ? t('seconds') : t('days'), mid(bigs), 15);
      if (mode === 'countdown') {
        engrave(t('hours'), mid(smalls.slice(0, 2)), 13);
        engrave(t('minutes'), mid(smalls.slice(2)), 13);
      }
    }
  }

  /** Top and right faces of every block (static; the front faces change). */
  function drawBlockBodies(env, c, s) {
    for (const b of env.state.blocks) {
      const { x, y, size, style } = b;
      const d = { dx: DEPTH.dx * (size / BIG), dy: DEPTH.dy * (size / BIG) };
      c.fillStyle = style.top;
      c.beginPath();
      c.moveTo((x + 2) * s, y * s);
      c.lineTo((x + d.dx + 2) * s, (y + d.dy) * s);
      c.lineTo((x + size + d.dx) * s, (y + d.dy) * s);
      c.lineTo((x + size) * s, y * s);
      c.closePath();
      c.fill();
      c.fillStyle = style.side;
      c.beginPath();
      c.moveTo((x + size) * s, (y + 1) * s);
      c.lineTo((x + size + d.dx) * s, (y + d.dy + 1) * s);
      c.lineTo((x + size + d.dx) * s, (y + d.dy + size - 2) * s);
      c.lineTo((x + size) * s, (y + size - 1) * s);
      c.closePath();
      c.fill();
      // shadow the block casts on the tray
      c.fillStyle = 'rgba(20, 10, 4, 0.35)';
      c.beginPath();
      c.ellipse((x + size * 0.55) * s, (y + size + 1) * s, size * 0.55 * s, 2.6 * s, 0, 0, Math.PI * 2);
      c.fill();
    }
  }

  function redrawBase(env) {
    const c = env.ctx.base;
    const s = env.scale;
    c.save();
    c.setTransform(env.DPR, 0, 0, env.DPR, 0, 0);
    c.clearRect(0, 0, env.W, env.H);
    c.translate((env.W - W * s) / 2, env.H - H * s);
    env.util.glow(c, 288 * s, 104 * s, 52 * s, 'rgba(255, 178, 92, 0.14)');
    drawSprig(env, c, s);
    drawTray(env, c, s, env.state.mode);
    drawBlockBodies(env, c, s);
    c.restore();
  }

  /* ---------------- confetti ---------------- */

  const CONFETTI = ['#e8c27a', '#c8383a', '#f4ead6', '#2f5e4c', '#3a64c8', '#fff3c8'];

  function burst(env, n) {
    const st = env.state;
    for (let i = 0; i < n && st.confetti.length < 260; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      const sp = 140 + Math.random() * 170;
      st.confetti.push({
        x: 172 + (Math.random() - 0.5) * 120,
        y: 150,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 10,
        w: 4 + Math.random() * 4,
        h: 2.5 + Math.random() * 3,
        color: CONFETTI[(Math.random() * CONFETTI.length) | 0],
        life: 2.6 + Math.random() * 1.6,
      });
    }
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'new-year-countdown',
    name: { tr: 'Yılbaşı Sayacı', en: 'New Year Countdown' },
    description: {
      tr: 'Ahşap blok takvim: yeni yıla kalan gün, saat ve dakika.',
      en: 'A wooden block calendar counting the days, hours and minutes to the new year.',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.sprites = new Map();
      st.confetti = [];
      st.flips = []; // per block: { from, to, t }
      st.hops = []; // per block: seconds until/into the hop
      st.read = reading(env.now());
      st.mode = st.read.mode;
      st.blocks = layout(st.read.big.length);
      st.shown = [...st.read.big, ...st.read.small];
      st.bulbs = [
        [300, 96],
        [318, 112],
        [284, 82],
        [270, 120],
        [306, 130],
        [292, 106],
      ].map(([x, y], i) => ({ x, y, ph: i * 1.3 }));
    },

    resize(env) {
      env.state.sprites.clear();
      env.state.bulb = bulbSprite(env);
      redrawBase(env);
    },

    update(env, dt) {
      const st = env.state;
      const r = reading(env.now());
      const glyphs = [...r.big, ...r.small];

      if (r.big.length !== st.read.big.length || r.mode !== st.mode) {
        // Layout or labels change (e.g. 100 days → 99, or midnight): rebuild the static parts.
        if (st.mode === 'final' && r.mode === 'celebrate') burst(env, 180);
        st.mode = r.mode;
        st.blocks = layout(r.big.length);
        st.shown = glyphs.slice();
        st.flips = [];
        redrawBase(env);
      } else {
        glyphs.forEach((g, i) => {
          if (g !== st.shown[i] && !st.flips[i]) st.flips[i] = { from: st.shown[i], to: g, t: 0 };
        });
      }
      st.read = r;

      st.flips.forEach((f, i) => {
        if (!f) return;
        f.t += dt / 0.55;
        if (f.t >= 1) {
          st.shown[i] = f.to;
          st.flips[i] = null;
        }
      });
      st.hops = st.hops.map((h) => (h === undefined ? h : h + dt));

      for (let i = st.confetti.length - 1; i >= 0; i--) {
        const p = st.confetti[i];
        p.vy += 260 * dt;
        p.vx *= Math.exp(-1.2 * dt);
        p.vy *= Math.exp(-0.6 * dt);
        p.x += (p.vx + Math.sin(p.rot * 2) * 30) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.life -= dt;
        if (p.life <= 0 || p.y > H + 10) st.confetti.splice(i, 1);
      }
    },

    draw(env) {
      const c = env.ctx.live;
      const s = env.scale;
      const st = env.state;
      const ox = (env.W - W * s) / 2;
      const oy = env.H - H * s;
      c.save();
      c.translate(ox, oy);

      // lights on the sprig, breathing out of step
      for (const b of st.bulbs) {
        const k = 0.6 + 0.4 * Math.sin(env.time * 1.3 + b.ph);
        const size = (12 + 6 * k) * s;
        c.globalAlpha = k;
        c.drawImage(st.bulb, b.x * s - size / 2, b.y * s - size / 2, size, size);
      }
      c.globalAlpha = 1;

      // block faces, rolling over when they change
      st.blocks.forEach((b, i) => {
        const px = Math.max(8, Math.round(b.size * s * env.DPR));
        const hop = st.hops[i];
        const lift = hop !== undefined && hop >= 0 && hop < 0.45 ? Math.sin((hop / 0.45) * Math.PI) * 9 : 0;
        const x = b.x * s;
        const y = (b.y - lift) * s;
        const size = b.size * s;
        const f = st.flips[i];
        if (!f) {
          c.drawImage(faceSprite(env, b.style, st.shown[i], px), x, y, size, size);
          return;
        }
        const p = env.util.easeOut(Math.min(1, f.t));
        const oldH = size * (1 - p);
        const newH = size * p;
        if (oldH > 0.5) c.drawImage(faceSprite(env, b.style, f.from, px), x, y + newH, size, oldH);
        if (newH > 0.5) c.drawImage(faceSprite(env, b.style, f.to, px), x, y, size, newH);
        c.fillStyle = `rgba(0, 0, 0, ${0.25 * Math.sin(p * Math.PI)})`; // the edge turning away
        c.fillRect(x, y + newH - 1 * s, size, 2 * s);
      });

      // confetti
      for (const p of st.confetti) {
        c.save();
        c.translate(p.x * s, p.y * s);
        c.rotate(p.rot);
        c.globalAlpha = Math.min(1, p.life);
        c.fillStyle = p.color;
        c.fillRect((-p.w / 2) * s, (-p.h / 2) * s * Math.abs(Math.cos(p.rot * 1.7)), p.w * s, p.h * s);
        c.restore();
      }
      c.restore();
    },

    pointer(env) {
      const st = env.state;
      st.hops = st.blocks.map((_, i) => -i * 0.07);
      if (st.mode === 'celebrate') burst(env, 90);
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
