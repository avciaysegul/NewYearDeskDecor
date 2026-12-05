/*
 * Gece Yarısı Saati / Midnight Clock
 *
 * An arched walnut mantel clock with a brass-ringed cream dial and Roman
 * numerals, a glass window below it where the brass pendulum swings, brass
 * feet and a finial. A pine garland with berries and little gold baubles is
 * draped over its arch and down its sides, wound with red velvet ribbon and
 * tied with a bow on top; sprigs of pine and pinecones lie at its foot. It
 * keeps the real time.
 *
 * Idle:   the hands go round and the pendulum swings, a beat a second.
 * Midnight: at 00:00 it strikes twelve — rings of sound spread from its top —
 *         and "Mutlu Yıllar" shines in gold above it for that minute.
 * Click:  nothing.
 *
 * Case, dial and pine are drawn once on the static canvas; the pendulum,
 * hands, glass and greeting are drawn live.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 220;
  const H = 308;
  const X = 110;
  const CASE = { l: 52, r: 168, top: 122, bottom: 260, arch: 58 }; // the arch is centred on (X, top)
  const DIAL = { x: X, y: 124, r: 40 };
  const WINDOW = { l: 82, r: 138, top: 178, bottom: 248 };
  const PIVOT = { x: X, y: 160 }; // the pendulum hangs from behind the dial
  const BOB = { len: 74, r: 11 };
  const WALNUT = ['#2e1a0e', '#4a2c18', '#6b4426', '#8a5a34', '#b07a4a'];
  const GOLD = ['#6b4e1f', '#d8b26a', '#fff1c2'];

  /* ---------------- the case ---------------- */

  function brass(c, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, GOLD[0]);
    g.addColorStop(0.35, GOLD[2]);
    g.addColorStop(0.6, GOLD[1]);
    g.addColorStop(1, GOLD[0]);
    return g;
  }

  function casePath(c, inset) {
    const { l, r, top, bottom, arch } = CASE;
    c.beginPath();
    c.moveTo(l + inset, bottom);
    c.lineTo(l + inset, top);
    c.arc(X, top, arch - inset, Math.PI, 0);
    c.lineTo(r - inset, bottom);
    c.closePath();
  }

  /** Walnut grain over whatever is clipped. */
  function grain(env, c, x0, y0, w, h, seed) {
    const rnd = env.util.prng(seed);
    for (let i = 0; i < 26; i++) {
      const x = x0 + rnd() * w;
      c.strokeStyle = rnd() < 0.5 ? 'rgba(20, 8, 2, 0.3)' : 'rgba(200, 140, 90, 0.18)';
      c.lineWidth = 0.6 + rnd() * 0.8;
      c.beginPath();
      c.moveTo(x, y0);
      for (let y = y0; y < y0 + h; y += 6) c.lineTo(x + Math.sin(y * 0.05 + i) * 2.2, y);
      c.stroke();
    }
  }

  function paintCase(env, c) {
    const { l, r, top, bottom, arch } = CASE;
    // plinth and brass feet
    for (const fx of [l + 6, r - 6]) {
      c.fillStyle = brass(c, fx - 6, 0, fx + 6, 0);
      c.beginPath();
      c.ellipse(fx, bottom + 18, 7, 4.5, 0, 0, Math.PI * 2);
      c.fill();
    }
    const plinth = c.createLinearGradient(0, bottom, 0, bottom + 16);
    plinth.addColorStop(0, WALNUT[4]);
    plinth.addColorStop(0.3, WALNUT[3]);
    plinth.addColorStop(1, WALNUT[1]);
    c.fillStyle = plinth;
    c.beginPath();
    c.roundRect(l - 10, bottom, r - l + 20, 16, 3);
    c.fill();

    // the body
    const body = c.createLinearGradient(l, 0, r, 0);
    body.addColorStop(0, WALNUT[1]);
    body.addColorStop(0.25, WALNUT[3]);
    body.addColorStop(0.5, WALNUT[2]);
    body.addColorStop(1, WALNUT[0]);
    c.fillStyle = body;
    casePath(c, 0);
    c.fill();
    c.save();
    casePath(c, 0);
    c.clip();
    grain(env, c, l, top - arch, r - l, bottom - top + arch, 7);
    c.restore();
    // a moulding round the arch and down the sides
    c.strokeStyle = 'rgba(255, 200, 150, 0.35)';
    c.lineWidth = 1.4;
    casePath(c, 5);
    c.stroke();
    c.strokeStyle = 'rgba(20, 8, 2, 0.5)';
    c.lineWidth = 1;
    casePath(c, 7);
    c.stroke();
    // finial on top
    c.fillStyle = brass(c, X - 6, top - arch - 14, X + 6, top - arch);
    c.beginPath();
    c.moveTo(X - 7, top - arch + 2);
    c.quadraticCurveTo(X, top - arch - 6, X + 7, top - arch + 2);
    c.fill();
    c.beginPath();
    c.arc(X, top - arch - 6, 4.5, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(X - 2, top - arch - 9);
    c.lineTo(X, top - arch - 16);
    c.lineTo(X + 2, top - arch - 9);
    c.fill();

    // the pendulum's window: dark inside (the pendulum is drawn live)
    const inside = c.createLinearGradient(0, WINDOW.top, 0, WINDOW.bottom);
    inside.addColorStop(0, '#1a0e06');
    inside.addColorStop(1, '#2e1a0e');
    c.fillStyle = inside;
    windowPath(c, 0);
    c.fill();
    c.strokeStyle = brass(c, WINDOW.l, 0, WINDOW.r, 0);
    c.lineWidth = 2.4;
    windowPath(c, -1.5);
    c.stroke();

    paintDial(c);
  }

  function windowPath(c, grow) {
    const { l, r, top, bottom } = WINDOW;
    const rad = (r - l) / 2 + grow;
    c.beginPath();
    c.moveTo(l - grow, bottom + grow);
    c.lineTo(l - grow, top + rad);
    c.arc((l + r) / 2, top + rad - grow, rad, Math.PI, 0);
    c.lineTo(r + grow, bottom + grow);
    c.closePath();
  }

  function paintDial(c) {
    const { x, y, r } = DIAL;
    // brass bezel
    c.fillStyle = brass(c, x - r - 6, y - r - 6, x + r + 6, y + r + 6);
    c.beginPath();
    c.arc(x, y, r + 6, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(80, 50, 10, 0.6)';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(x, y, r + 1, 0, Math.PI * 2);
    c.stroke();
    // cream face, aged a little at its edge
    const face = c.createRadialGradient(x - 8, y - 10, 4, x, y, r);
    face.addColorStop(0, '#fffaf0');
    face.addColorStop(0.8, '#f3e8d2');
    face.addColorStop(1, '#dccaa8');
    c.fillStyle = face;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    // minute track
    c.strokeStyle = '#3a2a1a';
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const long = i % 5 === 0;
      c.lineWidth = long ? 1.4 : 0.6;
      c.beginPath();
      c.moveTo(x + Math.sin(a) * (r - 3), y - Math.cos(a) * (r - 3));
      c.lineTo(x + Math.sin(a) * (r - (long ? 7 : 5)), y - Math.cos(a) * (r - (long ? 7 : 5)));
      c.stroke();
    }
    // Roman numerals
    const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    c.fillStyle = '#2a1a0e';
    c.font = '600 8px "Times New Roman", Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.fillText(numerals[i], x + Math.sin(a) * (r - 14), y - Math.cos(a) * (r - 14) + 0.5);
    }
  }

  /* ---------------- pine at its foot ---------------- */

  function sprig(env, c, x, y, a, len, seed) {
    const rnd = env.util.prng(seed);
    c.strokeStyle = '#4a3121';
    c.lineWidth = 1.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    c.stroke();
    const tones = ['#14402a', '#1f5a34', '#2d7044', '#4c8c58'];
    for (let pass = 0; pass < 3; pass++) {
      for (let d = 0; d < len; d += 1.3) {
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d;
        const size = 11 * (0.5 + 0.5 * Math.min(1, (len - d) / 22));
        for (const side of [-1, 1]) {
          const na = a + side * (0.8 + rnd() * 0.4);
          c.strokeStyle = tones[Math.min(3, pass + (Math.sin(na) < 0 ? 1 : 0))];
          c.lineWidth = pass === 0 ? 1.2 : 0.8;
          c.beginPath();
          c.moveTo(px, py);
          c.lineTo(px + Math.cos(na) * size, py + Math.sin(na) * size * 0.7);
          c.stroke();
        }
      }
    }
  }

  function pinecone(c, x, y, rot, size) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    const h = size;
    const w = size * 0.62;
    c.fillStyle = '#3a2214';
    c.beginPath();
    c.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
    c.fill();
    for (let r = 0; r < 6; r++) {
      const t = (r + 0.5) / 6;
      const yy = -h / 2 + t * h;
      const half = Math.sin(t * Math.PI) * (w / 2) * 0.95 + 1;
      const n = Math.max(2, Math.round(half / 2.6));
      for (let k = 0; k < n; k++) {
        const xx = -half + ((k + 0.5) / n) * half * 2;
        const g = c.createLinearGradient(xx - 3, yy - 3, xx + 2, yy + 3);
        g.addColorStop(0, '#a8714a');
        g.addColorStop(0.6, '#7a4a2b');
        g.addColorStop(1, '#4a2a17');
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(xx, yy, 2.7, 2.2, 0, 0, Math.PI);
        c.fill();
      }
    }
    c.restore();
  }

  function paintPine(env, c, front) {
    const y = CASE.bottom + 18;
    if (!front) {
      sprig(env, c, X - 40, y, Math.PI + 0.12, 58, 3);
      sprig(env, c, X + 40, y, -0.12, 58, 4);
      return;
    }
    sprig(env, c, X - 30, y + 4, Math.PI - 0.2, 40, 5);
    sprig(env, c, X + 30, y + 4, 0.2, 40, 6);
    pinecone(c, X - 66, y + 2, 1.2, 18);
    pinecone(c, X + 70, y, -1.3, 16);
  }

  /* ---------------- the garland over the arch ---------------- */

  /** Points along the garland: up the left side, over the arch, down the right; with normals. */
  function garlandLine() {
    const { l, r, top, arch } = CASE;
    const drop = 64; // how far it hangs down each side
    const pts = [];
    for (let y = top + drop; y > top; y -= 2) pts.push([l + 1, y, -1, 0]);
    for (let i = 0; i <= 60; i++) {
      const a = Math.PI + (i / 60) * Math.PI;
      pts.push([X + Math.cos(a) * (arch - 1), top + Math.sin(a) * (arch - 1), Math.cos(a), Math.sin(a)]);
    }
    for (let y = top; y < top + drop; y += 2) pts.push([r - 1, y, 1, 0]);
    return pts;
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

  function paintGarland(env, c) {
    const rnd = env.util.prng(19);
    const pts = garlandLine();
    const tones = ['#0d2619', '#143823', '#1d4a2f', '#2a6040', '#3f7a4f', '#5f9663'];
    c.lineCap = 'round';
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < pts.length * [1.6, 1.4, 1][pass]; i++) {
        const [px, py, nx, ny] = pts[Math.floor(rnd() * pts.length)];
        const across = (rnd() * 2 - 1) * 9;
        const x = px + nx * across;
        const y = py + ny * across;
        const dir = rnd() * Math.PI * 2;
        const lit = 0.5 + 0.5 * (-ny * 0.8 - nx * 0.3);
        const tone = Math.min(5, Math.max(0, Math.round(pass * 1.2 + lit * 2 + (rnd() - 0.5) * 1.4)));
        c.strokeStyle = tones[tone];
        c.lineWidth = pass === 0 ? 1.2 : 0.85;
        const n = 5 + Math.floor(rnd() * 3);
        const len = 6 + rnd() * 5;
        c.beginPath();
        for (let k = 0; k < n; k++) {
          const d = dir + (k / (n - 1) - 0.5) * 1.3;
          c.moveTo(x, y);
          c.lineTo(x + Math.cos(d) * len, y + Math.sin(d) * len);
        }
        c.stroke();
      }
    }
    // red velvet ribbon wound round it: it shows where it passes over the front
    for (let i = 0; i < pts.length - 1; i++) {
      const phase = Math.sin(i * 0.32);
      if (phase < 0) continue;
      const [x0, y0, nx0, ny0] = pts[i];
      const [x1, y1, nx1, ny1] = pts[i + 1];
      const o0 = Math.cos(i * 0.32) * 7;
      const o1 = Math.cos((i + 1) * 0.32) * 7;
      c.strokeStyle = phase > 0.75 ? '#d42a42' : '#a4122a';
      c.lineWidth = 3.6;
      c.beginPath();
      c.moveTo(x0 + nx0 * o0, y0 + ny0 * o0);
      c.lineTo(x1 + nx1 * o1, y1 + ny1 * o1);
      c.stroke();
    }
    // berries and little gold baubles tucked in
    for (let i = 0; i < 26; i++) {
      const [px, py, nx, ny] = pts[Math.floor(((i + 0.5) / 26) * pts.length)];
      const o = (rnd() - 0.5) * 10;
      const x = px + nx * o;
      const y = py + ny * o;
      if (i % 3 === 0) {
        const g = c.createRadialGradient(x - 1.5, y - 1.5, 0.3, x, y, 4);
        g.addColorStop(0, '#fff1c2');
        g.addColorStop(0.5, '#d8a23a');
        g.addColorStop(1, '#6b4512');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, 3.8, 0, Math.PI * 2);
        c.fill();
      } else {
        for (let k = 0; k < 2; k++) {
          const bx = x + k * 3;
          const by = y + (k ? 1.5 : 0);
          const g = c.createRadialGradient(bx - 0.9, by - 0.9, 0.2, bx, by, 2.4);
          g.addColorStop(0, '#ff5a63');
          g.addColorStop(0.5, '#c8102e');
          g.addColorStop(1, '#5e0612');
          c.fillStyle = g;
          c.beginPath();
          c.arc(bx, by, 2.3, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
    // pinecones at its two ends
    pinecone(c, pts[0][0] - 3, pts[0][1] + 8, 0.2, 15);
    const end = pts[pts.length - 1];
    pinecone(c, end[0] + 3, end[1] + 8, -0.2, 15);
    // and a bow on top, its tails trailing over the arch
    const bx = X;
    const by = CASE.top - CASE.arch + 4;
    for (const side of [-1, 1]) {
      c.fillStyle = velvet(c, bx, by, bx + side * 20, by + 34);
      c.beginPath();
      c.moveTo(bx + side * 2, by + 2);
      c.bezierCurveTo(bx + side * 16, by + 6, bx + side * 26, by + 12, bx + side * 38, by + 20);
      c.lineTo(bx + side * 38, by + 12);
      c.lineTo(bx + side * 45, by + 15);
      c.bezierCurveTo(bx + side * 32, by + 6, bx + side * 22, by + 1, bx + side * 7, by - 1);
      c.closePath();
      c.fill();
    }
    for (const side of [-1, 1]) {
      c.fillStyle = velvet(c, bx, by - 14, bx + side * 28, by + 6);
      c.beginPath();
      c.moveTo(bx, by);
      c.bezierCurveTo(bx + side * 10, by - 20, bx + side * 32, by - 18, bx + side * 29, by - 2);
      c.bezierCurveTo(bx + side * 27, by + 9, bx + side * 10, by + 7, bx, by);
      c.fill();
      c.fillStyle = 'rgba(40, 0, 8, 0.45)';
      c.beginPath();
      c.ellipse(bx + side * 17, by - 5, 5.5, 2.8, side * -0.35, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = velvet(c, bx - 6, by - 6, bx + 6, by + 6);
    c.beginPath();
    c.roundRect(bx - 6, by - 6, 12, 12, 4);
    c.fill();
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

  /** The pendulum: rod and bob, hanging from (12, 0). */
  function pendulumSprite(env) {
    const w = 24;
    const h = BOB.len + BOB.r + 2;
    return sprite(env, w, h, (c) => {
      c.fillStyle = brass(c, 10, 0, 14, 0);
      c.fillRect(11, 0, 2, BOB.len);
      const g = c.createRadialGradient(12 - 4, BOB.len - 4, 1, 12, BOB.len, BOB.r);
      g.addColorStop(0, GOLD[2]);
      g.addColorStop(0.5, GOLD[1]);
      g.addColorStop(1, GOLD[0]);
      c.fillStyle = g;
      c.beginPath();
      c.arc(12, BOB.len, BOB.r, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(80, 50, 10, 0.5)';
      c.lineWidth = 0.8;
      c.beginPath();
      c.arc(12, BOB.len, BOB.r * 0.6, 0, Math.PI * 2);
      c.stroke();
    });
  }

  /** Glass over the window: a faint reflection, drawn over the pendulum. */
  function glassSprite(env) {
    return sprite(env, W, H, (c) => {
      c.save();
      windowPath(c, 0);
      c.clip();
      const g = c.createLinearGradient(WINDOW.l, WINDOW.top, WINDOW.r, WINDOW.bottom);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
      g.addColorStop(0.35, 'rgba(255, 255, 255, 0.04)');
      g.addColorStop(0.36, 'rgba(255, 255, 255, 0.12)');
      g.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
      c.fillStyle = g;
      c.fillRect(WINDOW.l, WINDOW.top, WINDOW.r - WINDOW.l, WINDOW.bottom - WINDOW.top);
      c.restore();
    });
  }

  function greetingSprite(env) {
    return sprite(env, 210, 46, (c) => {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '700 28px "Segoe Script", "Lucida Handwriting", "Brush Script MT", cursive';
      c.shadowColor = 'rgba(255, 200, 90, 0.85)';
      c.shadowBlur = 12;
      const g = c.createLinearGradient(0, 10, 0, 36);
      g.addColorStop(0, '#fff1c2');
      g.addColorStop(0.5, '#e6bb5c');
      g.addColorStop(1, '#a87a26');
      c.fillStyle = g;
      c.fillText('Mutlu Yıllar', 105, 24);
      c.shadowBlur = 0;
      c.strokeStyle = 'rgba(110, 70, 10, 0.5)';
      c.lineWidth = 0.6;
      c.strokeText('Mutlu Yıllar', 105, 24);
    });
  }

  function sparkleSprite(env) {
    return sprite(env, 20, 20, (c) => {
      const g = c.createRadialGradient(10, 10, 0, 10, 10, 6);
      g.addColorStop(0, 'rgba(255, 250, 220, 1)');
      g.addColorStop(1, 'rgba(255, 210, 120, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 20, 20);
      c.fillStyle = 'rgba(255, 245, 210, 0.95)';
      c.beginPath();
      c.moveTo(10, 0);
      c.quadraticCurveTo(11, 9, 20, 10);
      c.quadraticCurveTo(11, 11, 10, 20);
      c.quadraticCurveTo(9, 11, 0, 10);
      c.quadraticCurveTo(9, 9, 10, 0);
      c.fill();
    });
  }

  /* ---------------- hands ---------------- */

  function hand(c, angle, len, width, tail, color) {
    c.save();
    c.translate(DIAL.x, DIAL.y);
    c.rotate(angle);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(-width / 2, tail);
    c.lineTo(-width * 0.35, -len * 0.7);
    c.lineTo(0, -len);
    c.lineTo(width * 0.35, -len * 0.7);
    c.lineTo(width / 2, tail);
    c.closePath();
    c.fill();
    c.restore();
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'midnight-clock',
    name: { tr: 'Gece Yarısı Saati', en: 'Midnight Clock' },
    description: {
      tr: 'Çam dallı ceviz masa saati gerçek saati gösterir; gece 00:00’da çalar, "Mutlu Yıllar" der.',
      en: 'A walnut mantel clock that keeps real time; at midnight it strikes and says "Mutlu Yıllar".',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.rings = [];
      st.sparkles = [];
      st.lastStrike = -1;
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
      c.save();
      c.scale(1, 0.2);
      env.util.glow(c, X + 6, (CASE.bottom + 22) / 0.2, 96, 'rgba(0, 0, 0, 0.4)');
      c.restore();
      paintPine(env, c, false);
      paintCase(env, c);
      paintGarland(env, c);
      paintPine(env, c, true);
      c.restore();
      st.pendulum = pendulumSprite(env);
      st.glass = glassSprite(env);
      st.greeting = greetingSprite(env);
      st.sparkle = sparkleSprite(env);
    },

    update(env, dt) {
      const st = env.state;
      const now = new Date(env.now());
      st.midnight = now.getHours() === 0 && now.getMinutes() === 0;
      // strike twelve, one stroke every 1.5 s, in the first seconds of midnight
      if (st.midnight) {
        const stroke = Math.floor((now.getSeconds() + now.getMilliseconds() / 1000) / 1.5);
        if (stroke < 12 && stroke !== st.lastStrike) {
          st.lastStrike = stroke;
          st.rings.push({ t: 0 });
        }
        if (Math.random() < dt * 6) {
          st.sparkles.push({
            x: X + (Math.random() - 0.5) * 180,
            y: 22 + (Math.random() - 0.5) * 30,
            t: 0,
            r: 3 + Math.random() * 4,
          });
        }
      } else {
        st.lastStrike = -1;
      }
      for (const r of st.rings) r.t += dt / 1.2;
      st.rings = st.rings.filter((r) => r.t < 1);
      for (const p of st.sparkles) p.t += dt / 1;
      st.sparkles = st.sparkles.filter((p) => p.t < 1);
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      const now = new Date(env.now());
      const ms = now.getMilliseconds();
      const sec = now.getSeconds() + ms / 1000;
      const min = now.getMinutes() + sec / 60;
      const hour = (now.getHours() % 12) + min / 60;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);

      // pendulum: one swing a second, eased like a real one
      c.save();
      windowPath(c, 0);
      c.clip();
      c.translate(PIVOT.x, PIVOT.y);
      c.rotate(0.13 * Math.sin(Math.PI * sec));
      c.drawImage(st.pendulum, -12, 0, 24, BOB.len + BOB.r + 2);
      c.restore();
      c.drawImage(st.glass, 0, 0, W, H);

      // hands
      hand(c, (hour / 12) * Math.PI * 2, 22, 4.5, 4, '#1e140c');
      hand(c, (min / 60) * Math.PI * 2, 32, 3.2, 5, '#1e140c');
      c.save();
      c.translate(DIAL.x, DIAL.y);
      c.rotate((Math.floor(sec) / 60) * Math.PI * 2); // the second hand ticks
      c.strokeStyle = '#9a1020';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(0, 7);
      c.lineTo(0, -34);
      c.stroke();
      c.restore();
      c.fillStyle = '#c89b45';
      c.beginPath();
      c.arc(DIAL.x, DIAL.y, 2.6, 0, Math.PI * 2);
      c.fill();

      // midnight: rings of sound from the top, and the greeting
      const topY = CASE.top - CASE.arch;
      c.strokeStyle = 'rgba(255, 222, 150, 1)';
      for (const r of st.rings) {
        c.globalAlpha = (1 - r.t) * 0.7;
        c.lineWidth = 1.6 * (1 - r.t) + 0.4;
        const rr = 10 + r.t * 40;
        c.beginPath();
        c.arc(X, topY, rr, -Math.PI * 0.9, -Math.PI * 0.1);
        c.stroke();
      }
      c.globalAlpha = 1;
      if (st.midnight) {
        const pulse = 0.85 + 0.15 * Math.sin(env.time * 3);
        c.globalAlpha = Math.min(1, sec * 2) * pulse;
        c.drawImage(st.greeting, X - 105, 0, 210, 46);
        c.globalCompositeOperation = 'lighter';
        for (const p of st.sparkles) {
          c.globalAlpha = Math.sin(p.t * Math.PI);
          c.drawImage(st.sparkle, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        }
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
      }
      c.restore();
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
