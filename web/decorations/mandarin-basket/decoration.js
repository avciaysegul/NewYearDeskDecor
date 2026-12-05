/*
 * Mandalina Sepeti / Mandarin Basket
 *
 * A low wicker basket of mandarins — glossy, dimpled peel, a few still on
 * their stems with leaves — dressed for the New Year: sprigs of pine
 * spilling over its rim, little glass baubles tucked between the fruit, a
 * pinecone, cinnamon sticks tied with twine, star anise, and a red velvet
 * bow on the front.
 *
 * Idle:   the sprigs of pine sway gently and the leaves stir.
 * Click:  nothing; it is a still life.
 *
 * The inside of the basket is drawn once on the static canvas; the fruit,
 * trimmings and the basket's front are a pre-rendered layer. The pine sprigs
 * (behind and in front of it) and the leaves are drawn live from sprites.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 230;
  const H = 220;
  const BASKET = { x: 115, rim: 150, rx: 94, ry: 22, bottom: 206, brx: 72 };
  const BACK = [
    {
      x: 70,
      y: 128,
      r: 23,
      leaves: [
        [-0.5, 1],
        [0.4, -1],
      ],
    },
    { x: 120, y: 118, r: 25, leaves: [[0.2, 1]] },
    { x: 168, y: 128, r: 23, leaves: [] },
  ];
  const FRONT = [
    { x: 96, y: 148, r: 25 },
    { x: 156, y: 150, r: 22 },
  ];
  // pine sprigs: [x, y, angle, length, seed, in front]
  const PINES = [
    [46, 140, -2.5, 46, 77, false],
    [96, 122, -2.0, 36, 78, false],
    [150, 118, -1.1, 38, 79, false],
    [196, 136, -0.45, 40, 80, false],
    [40, 156, 2.6, 30, 81, true],
  ];
  const ORANGE = ['#a8400a', '#e0670f', '#f78a1c', '#ffb04a'];
  const LEAF = ['#0e3a1c', '#1f5a2c', '#3a8048', '#6fae6a'];

  /* ---------------- fruit ---------------- */

  function mandarin(env, c, x, y, r, seed) {
    const rnd = env.util.prng(seed);
    const ry = r * 0.88;
    const g = c.createRadialGradient(x - r * 0.35, y - ry * 0.4, r * 0.1, x, y, r * 1.05);
    g.addColorStop(0, ORANGE[3]);
    g.addColorStop(0.45, ORANGE[2]);
    g.addColorStop(0.85, ORANGE[1]);
    g.addColorStop(1, ORANGE[0]);
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
    c.fill();
    // dimpled peel
    c.save();
    c.beginPath();
    c.ellipse(x, y, r, ry, 0, 0, Math.PI * 2);
    c.clip();
    for (let i = 0; i < r * 9; i++) {
      const a = rnd() * Math.PI * 2;
      const d = Math.sqrt(rnd()) * r;
      c.fillStyle = rnd() < 0.5 ? 'rgba(150, 50, 0, 0.18)' : 'rgba(255, 220, 160, 0.25)';
      c.beginPath();
      c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.88, 0.5 + rnd() * 0.5, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
    // a soft gloss and the dimple where the stem was
    c.fillStyle = 'rgba(255, 255, 240, 0.45)';
    c.beginPath();
    c.ellipse(x - r * 0.38, y - ry * 0.45, r * 0.22, r * 0.12, -0.5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#6b3a12';
    c.beginPath();
    c.ellipse(x + r * 0.05, y - ry * 0.82, 2.2, 1.2, 0, 0, Math.PI * 2);
    c.fill();
  }

  /** A glossy leaf on a short stalk, from (0, 0) pointing along +x. */
  function paintLeaf(c, len) {
    const w = len * 0.42;
    c.strokeStyle = '#4a3121';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(4, -1);
    c.stroke();
    const g = c.createLinearGradient(0, -w, 0, w);
    g.addColorStop(0, LEAF[3]);
    g.addColorStop(0.45, LEAF[2]);
    g.addColorStop(1, LEAF[0]);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(3, 0);
    c.bezierCurveTo(len * 0.3, -w * 1.1, len * 0.8, -w * 0.7, len, 0);
    c.bezierCurveTo(len * 0.8, w * 0.6, len * 0.3, w * 0.9, 3, 0);
    c.fill();
    c.strokeStyle = 'rgba(200, 240, 190, 0.45)';
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(4, 0);
    c.quadraticCurveTo(len * 0.5, -w * 0.12, len * 0.95, 0);
    c.stroke();
  }

  /* ---------------- spices and pine ---------------- */

  function cinnamon(c, x, y) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.55);
    for (const dx of [-5, 0, 5]) {
      const g = c.createLinearGradient(dx - 3, 0, dx + 3, 0);
      g.addColorStop(0, '#5a2e14');
      g.addColorStop(0.4, '#a8622e');
      g.addColorStop(1, '#4a2410');
      c.fillStyle = g;
      c.beginPath();
      c.roundRect(dx - 3, -34, 6, 60, 2);
      c.fill();
      // the curl at its end
      c.fillStyle = '#3a1a08';
      c.beginPath();
      c.ellipse(dx, -34, 3, 1.4, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#c47a3e';
      c.lineWidth = 0.8;
      c.beginPath();
      c.arc(dx + 0.4, -34, 1.6, 0.5, 4.5);
      c.stroke();
    }
    // twine round them, with a little bow
    c.strokeStyle = '#d9c49a';
    c.lineWidth = 1.4;
    for (const yy of [-6, -3]) {
      c.beginPath();
      c.moveTo(-9, yy);
      c.lineTo(9, yy - 1);
      c.stroke();
    }
    c.beginPath();
    c.ellipse(-4, -9, 4, 2.4, -0.5, 0, Math.PI * 2);
    c.ellipse(4, -10, 4, 2.4, 0.5, 0, Math.PI * 2);
    c.moveTo(0, -5);
    c.lineTo(-3, 4);
    c.moveTo(0, -5);
    c.lineTo(4, 3);
    c.stroke();
    c.restore();
  }

  function starAnise(c, x, y, r, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    for (let i = 0; i < 8; i++) {
      c.save();
      c.rotate((i / 8) * Math.PI * 2);
      const g = c.createLinearGradient(0, 0, r, 0);
      g.addColorStop(0, '#3a1a0c');
      g.addColorStop(0.6, '#7a3a1a');
      g.addColorStop(1, '#4a2010');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(r * 0.5, -r * 0.32, r, 0);
      c.quadraticCurveTo(r * 0.5, r * 0.32, 0, 0);
      c.fill();
      c.fillStyle = '#c9925a'; // the seed in its pod
      c.beginPath();
      c.ellipse(r * 0.55, 0, r * 0.14, r * 0.08, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.fillStyle = '#2a1206';
    c.beginPath();
    c.arc(0, 0, r * 0.16, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function pine(env, c, x, y, a, len, seed) {
    const rnd = env.util.prng(seed);
    c.strokeStyle = '#4a3121';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    c.stroke();
    const tones = ['#14402a', '#1f5a34', '#2d7044', '#4c8c58'];
    for (let pass = 0; pass < 3; pass++) {
      for (let d = 0; d < len; d += 1.4) {
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d;
        const size = 10 * (0.5 + 0.5 * Math.min(1, (len - d) / 20));
        for (const side of [-1, 1]) {
          const na = a + side * (0.8 + rnd() * 0.4);
          c.strokeStyle = tones[Math.min(3, pass + (side < 0 ? 1 : 0))];
          c.lineWidth = pass === 0 ? 1.2 : 0.8;
          c.beginPath();
          c.moveTo(px, py);
          c.lineTo(px + Math.cos(na) * size, py + Math.sin(na) * size);
          c.stroke();
        }
      }
    }
  }

  /* ---------------- New Year trimmings ---------------- */

  function bauble(c, x, y, r, color) {
    const [light, mid, dark] = color;
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, light);
    g.addColorStop(0.45, mid);
    g.addColorStop(1, dark);
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.75)';
    c.beginPath();
    c.ellipse(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.13, -0.6, 0, Math.PI * 2);
    c.fill();
    const cap = c.createLinearGradient(x - 3, 0, x + 3, 0);
    cap.addColorStop(0, '#6b4e1f');
    cap.addColorStop(0.5, '#f2d48a');
    cap.addColorStop(1, '#6b4e1f');
    c.fillStyle = cap;
    c.beginPath();
    c.roundRect(x - 2.6, y - r - 3, 5.2, 4, 1);
    c.fill();
  }

  const RED = ['#ff8a8f', '#d01f34', '#5e0714'];
  const GOLD = ['#ffe6a3', '#d8a23a', '#6b4512'];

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

  function velvet(c, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#5c0815');
    g.addColorStop(0.3, '#a4122a');
    g.addColorStop(0.5, '#d42a42');
    g.addColorStop(0.7, '#9c1027');
    g.addColorStop(1, '#4f0712');
    return g;
  }

  /** A red velvet bow, as if tied through the weave. */
  function bow(c, x, y) {
    for (const side of [-1, 1]) {
      c.fillStyle = velvet(c, x, y, x + side * 14, y + 26);
      c.beginPath();
      c.moveTo(x + side * 2, y + 2);
      c.bezierCurveTo(x + side * 9, y + 12, x + side * 6, y + 20, x + side * 11, y + 30);
      c.lineTo(x + side * 14, y + 25);
      c.lineTo(x + side * 17, y + 29);
      c.bezierCurveTo(x + side * 12, y + 18, x + side * 15, y + 10, x + side * 6, y);
      c.closePath();
      c.fill();
    }
    for (const side of [-1, 1]) {
      c.fillStyle = velvet(c, x, y - 12, x + side * 24, y + 6);
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + side * 8, y - 17, x + side * 26, y - 15, x + side * 23, y - 1);
      c.bezierCurveTo(x + side * 22, y + 8, x + side * 8, y + 6, x, y);
      c.fill();
      c.fillStyle = 'rgba(40, 0, 8, 0.45)';
      c.beginPath();
      c.ellipse(x + side * 14, y - 4, 4.5, 2.4, side * -0.35, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = velvet(c, x - 5, y - 5, x + 5, y + 5);
    c.beginPath();
    c.roundRect(x - 5, y - 5, 10, 10, 3.5);
    c.fill();
  }

  /* ---------------- basket ---------------- */

  /** The wall of the basket between two angles of the rim (0..π is the front half). */
  function wallPath(c, a0, a1) {
    const { x, rim, rx, ry, bottom, brx } = BASKET;
    c.beginPath();
    for (let i = 0; i <= 30; i++) {
      const a = a0 + ((a1 - a0) * i) / 30;
      c.lineTo(x + Math.cos(a) * rx, rim + Math.sin(a) * ry);
    }
    for (let i = 30; i >= 0; i--) {
      const a = a0 + ((a1 - a0) * i) / 30;
      c.lineTo(x + Math.cos(a) * brx, bottom - 10 + Math.sin(a) * 10);
    }
    c.closePath();
  }

  /** Woven texture over the wall: rows of strands going over and under the stakes. */
  function weave(c, light) {
    const { x, rim, rx, bottom } = BASKET;
    for (let row = 0, y = rim - 24; y < bottom + 4; y += 6.5, row++) {
      for (let i = -12; i <= 12; i++) {
        const sx = x + i * 13 + (row % 2) * 6.5;
        const g = c.createLinearGradient(0, y - 3, 0, y + 3);
        g.addColorStop(0, light ? '#e2b87a' : '#a07040');
        g.addColorStop(0.5, light ? '#c99556' : '#86582e');
        g.addColorStop(1, light ? '#8a5a2c' : '#5a3818');
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(sx, y, 7.4, 3.3, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
    // the edges of the round wall fall into shade
    const g = c.createLinearGradient(x - rx, 0, x + rx, 0);
    g.addColorStop(0, 'rgba(40, 20, 5, 0.5)');
    g.addColorStop(0.2, 'rgba(40, 20, 5, 0)');
    g.addColorStop(0.75, 'rgba(40, 20, 5, 0)');
    g.addColorStop(1, 'rgba(40, 20, 5, 0.55)');
    c.fillStyle = g;
    c.fillRect(x - rx, rim - 30, rx * 2, bottom - rim + 40);
  }

  /** The braided rim along one half of the basket. */
  function braid(c, a0, a1) {
    const { x, rim, rx, ry } = BASKET;
    for (let i = 0; i <= 70; i++) {
      const a = a0 + ((a1 - a0) * i) / 70;
      const px = x + Math.cos(a) * rx;
      const py = rim + Math.sin(a) * ry;
      const g = c.createLinearGradient(px - 4, py - 4, px + 4, py + 4);
      g.addColorStop(0, '#e2b87a');
      g.addColorStop(0.5, '#b88448');
      g.addColorStop(1, '#7a4c24');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(px, py, 5, 3, a + Math.PI / 2 + (i % 2 ? 0.7 : -0.7), 0, Math.PI * 2);
      c.fill();
    }
  }

  function paintBack(env, c) {
    const { x, rim, rx, ry, bottom } = BASKET;
    c.save();
    c.scale(1, 0.2);
    env.util.glow(c, x + 6, (bottom + 2) / 0.2, rx * 1.15, 'rgba(0, 0, 0, 0.4)');
    c.restore();
    // the inside of the far wall, in shade
    c.save();
    wallPath(c, Math.PI, Math.PI * 2);
    c.clip();
    weave(c, false);
    c.fillStyle = 'rgba(30, 15, 0, 0.35)';
    c.fillRect(x - rx, rim - 30, rx * 2, 60);
    c.restore();
    braid(c, Math.PI, Math.PI * 2);
    // inside, darkness where the fruit sits
    const inner = c.createRadialGradient(x, rim + 4, 4, x, rim, rx);
    inner.addColorStop(0, 'rgba(70, 38, 14, 0.95)');
    inner.addColorStop(1, 'rgba(120, 74, 34, 0.95)');
    c.fillStyle = inner;
    c.beginPath();
    c.ellipse(x, rim, rx - 5, ry - 3, 0, 0, Math.PI * 2);
    c.fill();
  }

  /** The fruit and trimmings inside, in front of the sprigs at the back. */
  function paintFruit(env, c) {
    cinnamon(c, 196, 140);
    for (const m of BACK) mandarin(env, c, m.x, m.y, m.r, m.x);
    // baubles tucked in between the fruit
    bauble(c, 144, 138, 8, GOLD);
    bauble(c, 44, 144, 7, RED);
    bauble(c, 128, 152, 6.5, RED);
    starAnise(c, 186, 146, 9, 0.3);
  }

  function paintFront(env, c) {
    mandarin(env, c, FRONT[0].x, FRONT[0].y, FRONT[0].r, 5);
    mandarin(env, c, FRONT[1].x, FRONT[1].y, FRONT[1].r, 99);
    bauble(c, 186, 154, 7.5, GOLD);
    starAnise(c, 128, 160, 8, 1.1);
    c.save();
    wallPath(c, 0, Math.PI);
    c.clip();
    weave(c, true);
    c.restore();
    braid(c, 0, Math.PI);
    // a pinecone and the bow (the sprig over the front rim is drawn live)
    pinecone(c, 198, 160, 0.9, 18);
    bow(c, BASKET.x, 178);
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

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'mandarin-basket',
    name: { tr: 'Mandalina Sepeti', en: 'Mandarin Basket' },
    description: {
      tr: 'Çam dalları, yılbaşı topları ve tarçınla süslenmiş hasır sepette yapraklı mandalinalar.',
      en: 'Mandarins in a wicker basket dressed with pine, baubles, cinnamon and a red bow.',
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
      paintBack(env, c);
      c.restore();
      st.middle = sprite(env, W, H, (lc) => {
        paintFruit(env, lc);
        paintFront(env, lc);
      });
      // each sprig on its own, pointing along +x from its base at (2, 14)
      st.pines = PINES.map(([, , , len, seed]) =>
        sprite(env, len + 14, 28, (lc) => pine(env, lc, 2, 14, 0, len, seed)),
      );
      st.leaf = sprite(env, 26, 14, (lc) => {
        lc.translate(1, 7);
        paintLeaf(lc, 24);
      });
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      const t = env.time;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);

      const sprigs = (front) => {
        for (const [i, [x, y, a, len, , inFront]] of PINES.entries()) {
          if (inFront !== front) continue;
          const sway = 0.06 * Math.sin(t * 1.1 + i * 1.9) + 0.025 * Math.sin(t * 2.3 + i);
          c.save();
          c.translate(x, y);
          c.rotate(a + sway);
          c.drawImage(st.pines[i], -2, -14, len + 14, 28);
          c.restore();
        }
      };
      sprigs(false);
      c.drawImage(st.middle, 0, 0, W, H);
      sprigs(true);

      // leaves on the fruit behind, stirring
      for (const [i, m] of BACK.entries()) {
        for (const [j, [a, side]] of m.leaves.entries()) {
          const sway = 0.07 * Math.sin(t * 1.3 + i * 1.7 + j) + 0.03 * Math.sin(t * 2.9 + i);
          c.save();
          c.translate(m.x + m.r * 0.05, m.y - m.r * 0.8);
          c.rotate(-Math.PI / 2 + a + side * 0.9 + sway);
          c.drawImage(st.leaf, -1, -7, 26, 14);
          c.restore();
        }
      }

      c.restore();
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
