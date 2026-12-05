/*
 * Zencefilli Ev / Gingerbread House
 *
 * A gingerbread house seen from the front corner, so its front, one side and
 * the roof all show. White icing drips from the roof edges, the roof is tiled
 * with icing and dotted with gumdrops and peppermints, and a path of candy
 * stones leads to the door past a little candy tree.
 *
 * Idle:   warm light flickers in the windows, as if a fire burns inside; a
 *         thin curl of smoke rises from the chimney.
 * Click:  the chimney puffs, and the door swings open — warm light spills
 *         out — then closes again.
 *
 * The house is drawn once on the static canvas. Live: the glow in the
 * windows, the door and the smoke; the window frames are a pre-rendered
 * layer drawn over the glow.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 230;
  const H = 250;
  const FRONT = { l: 48, r: 148, eave: 150, base: 232, peak: 102 };
  const SIDE = { dx: 34, dy: -10 }; // the side wall recedes up and to the right
  const DOOR = { x: 86, y: 196, w: 24, h: 36 };
  const CHIMNEY = { x: 140, top: 82, w: 14, bottom: 120 };
  const OPEN = { dur: 2.4 };

  const DOUGH = ['#6e3a18', '#9a5426', '#c07a3e', '#d99a5a'];
  const ICING = '#fffaf2';
  const CANDY = ['#e2283c', '#2fae62', '#f2b632', '#2f7fe0', '#b04ad0', '#ff7aa8'];

  /* ---------------- helpers ---------------- */

  function poly(c, pts) {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
  }

  /** Baked texture: darker and lighter specks over a gingerbread surface. */
  function crumb(env, c, x0, y0, w, h, seed) {
    const rnd = env.util.prng(seed);
    for (let i = 0; i < (w * h) / 22; i++) {
      c.fillStyle = rnd() < 0.6 ? 'rgba(80, 36, 10, 0.22)' : 'rgba(255, 220, 170, 0.18)';
      c.beginPath();
      c.arc(x0 + rnd() * w, y0 + rnd() * h, 0.5 + rnd() * 0.8, 0, Math.PI * 2);
      c.fill();
    }
  }

  /** A line of thick icing with drips hanging down from it. */
  function icingLine(env, c, x0, y0, x1, y1, seed, drips = true) {
    const rnd = env.util.prng(seed);
    c.strokeStyle = ICING;
    c.lineCap = 'round';
    c.lineWidth = 4.2;
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1, y1);
    c.stroke();
    if (!drips) return;
    const len = Math.hypot(x1 - x0, y1 - y0);
    c.fillStyle = ICING;
    for (let d = 4; d < len - 3; d += 5 + rnd() * 5) {
      const t = d / len;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const h = 2 + rnd() * 6;
      c.beginPath();
      c.moveTo(x - 1.6, y);
      c.lineTo(x - 1.2, y + h);
      c.arc(x, y + h, 1.4, Math.PI, 0, true);
      c.lineTo(x + 1.6, y);
      c.fill();
    }
    // a soft shadow under the icing
    c.strokeStyle = 'rgba(120, 80, 60, 0.25)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x0, y0 + 2.4);
    c.lineTo(x1, y1 + 2.4);
    c.stroke();
  }

  function gumdrop(c, x, y, r, color) {
    const g = c.createRadialGradient(x - r * 0.3, y - r * 0.5, r * 0.1, x, y - r * 0.2, r * 1.1);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.3, color);
    g.addColorStop(1, darker(color, 0.5));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - r, y);
    c.bezierCurveTo(x - r, y - r * 1.5, x + r, y - r * 1.5, x + r, y);
    c.closePath();
    c.fill();
    // sugar
    c.fillStyle = 'rgba(255, 255, 255, 0.7)';
    for (const [dx, dy] of [
      [-0.4, -0.5],
      [0.1, -0.8],
      [0.45, -0.4],
      [-0.1, -0.3],
    ]) {
      c.fillRect(x + dx * r, y + dy * r, 0.8, 0.8);
    }
  }

  function peppermint(c, x, y, r) {
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#e2283c';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      c.beginPath();
      c.moveTo(x, y);
      c.arc(x, y, r * 0.92, a, a + 0.42);
      c.closePath();
      c.fill();
    }
    c.fillStyle = 'rgba(255, 255, 255, 0.6)';
    c.beginPath();
    c.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, Math.PI * 2);
    c.fill();
  }

  function darker(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.round(v * k);
    return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
  }

  /* ---------------- the house ---------------- */

  function windowShape(c, x, y, w, h) {
    c.beginPath();
    c.moveTo(x, y + h);
    c.lineTo(x, y + w / 2);
    c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    c.lineTo(x + w, y + h);
    c.closePath();
  }

  /** Windows on the front, as [x, y, w, h]. */
  const WINDOWS = [
    [58, 168, 18, 22],
    [120, 168, 18, 22],
  ];
  const ROUND = { x: 98, y: 130, r: 8 };
  // the window on the side wall, as a skewed quad
  const SIDE_WIN = [
    [158, 172],
    [172, 168],
    [172, 190],
    [158, 194],
  ];

  function paintHouse(env, c) {
    const { l, r, eave, base, peak } = FRONT;
    const s = SIDE;

    // snow ground and the house's shadow on it
    const snow = c.createLinearGradient(0, 222, 0, 250);
    snow.addColorStop(0, '#ffffff');
    snow.addColorStop(1, '#c7d6ea');
    c.fillStyle = snow;
    c.beginPath();
    c.moveTo(8, 250);
    c.bezierCurveTo(20, 226, 80, 224, 120, 226);
    c.bezierCurveTo(170, 220, 214, 226, 224, 250);
    c.closePath();
    c.fill();
    c.save();
    c.scale(1, 0.25);
    env.util.glow(c, 124, 230 / 0.25, 84, 'rgba(60, 80, 120, 0.35)');
    c.restore();

    // side wall (in shade)
    const side = [
      [r, eave],
      [r + s.dx, eave + s.dy],
      [r + s.dx, base + s.dy],
      [r, base],
    ];
    const sg = c.createLinearGradient(r, 0, r + s.dx, 0);
    sg.addColorStop(0, DOUGH[1]);
    sg.addColorStop(1, DOUGH[0]);
    c.fillStyle = sg;
    poly(c, side);
    c.fill();
    c.save();
    poly(c, side);
    c.clip();
    crumb(env, c, r, eave - 12, s.dx, base - eave + 12, 3);
    c.restore();

    // front wall with its gable
    const front = [
      [l, base],
      [l, eave],
      [(l + r) / 2, peak],
      [r, eave],
      [r, base],
    ];
    const fg = c.createLinearGradient(l, peak, r, base);
    fg.addColorStop(0, DOUGH[3]);
    fg.addColorStop(0.6, DOUGH[2]);
    fg.addColorStop(1, DOUGH[1]);
    c.fillStyle = fg;
    poly(c, front);
    c.fill();
    c.save();
    poly(c, front);
    c.clip();
    crumb(env, c, l, peak, r - l, base - peak, 7);
    // icing dots in a row along the wall
    c.fillStyle = ICING;
    for (let x = l + 6; x < r - 2; x += 8) {
      c.beginPath();
      c.arc(x, eave + 6, 1.4, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
    // icing on the corner between front and side
    icingLine(env, c, r, eave + 2, r, base - 2, 11, false);

    // dark window glass; the glow and the frames come later
    c.fillStyle = '#6a3410';
    for (const [x, y, w, h] of WINDOWS) {
      windowShape(c, x, y, w, h);
      c.fill();
    }
    c.beginPath();
    c.arc(ROUND.x, ROUND.y, ROUND.r, 0, Math.PI * 2);
    c.fill();
    poly(c, SIDE_WIN);
    c.fill();

    // door opening: warm light inside (the door itself is drawn live)
    const inside = c.createLinearGradient(0, DOOR.y, 0, DOOR.y + DOOR.h);
    inside.addColorStop(0, '#ffd27a');
    inside.addColorStop(1, '#ff9a3c');
    c.fillStyle = inside;
    windowShape(c, DOOR.x, DOOR.y, DOOR.w, DOOR.h);
    c.fill();

    // snow drifted against the walls
    c.fillStyle = '#f4f8fc';
    for (const [x, y, rx, ry] of [
      [60, 232, 16, 4],
      [128, 232, 18, 4.5],
      [166, 226, 20, 5],
    ]) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
    }

    paintRoof(env, c);
    paintChimney(env, c);
    paintYard(env, c);
  }

  function paintRoof(env, c) {
    const { l, r, eave, peak } = FRONT;
    const s = SIDE;
    const mid = (l + r) / 2;
    const over = 9; // overhang past the walls
    // the side roof plane, from the ridge back to the right eave
    const ridge0 = [mid, peak - 3];
    const ridge1 = [mid + s.dx, peak - 3 + s.dy];
    const eave0 = [r + over, eave + over * 0.9];
    const eave1 = [r + over + s.dx, eave + over * 0.9 + s.dy];
    const plane = [ridge0, ridge1, eave1, eave0];
    const g = c.createLinearGradient(ridge0[0], ridge0[1], eave0[0], eave0[1]);
    g.addColorStop(0, DOUGH[2]);
    g.addColorStop(1, DOUGH[1]);
    c.fillStyle = g;
    poly(c, plane);
    c.fill();
    // icing tiles: scalloped rows parallel to the eave
    c.save();
    poly(c, plane);
    c.clip();
    c.strokeStyle = ICING;
    c.lineWidth = 1.6;
    for (let k = 1; k <= 6; k++) {
      const t = k / 6.4;
      const a = [ridge0[0] + (eave0[0] - ridge0[0]) * t, ridge0[1] + (eave0[1] - ridge0[1]) * t];
      const b = [ridge1[0] + (eave1[0] - ridge1[0]) * t, ridge1[1] + (eave1[1] - ridge1[1]) * t];
      const n = 6;
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const u0 = (i + (k % 2) * 0.5) / n;
        const u1 = (i + 1 + (k % 2) * 0.5) / n;
        const p0 = [a[0] + (b[0] - a[0]) * u0, a[1] + (b[1] - a[1]) * u0];
        const p1 = [a[0] + (b[0] - a[0]) * u1, a[1] + (b[1] - a[1]) * u1];
        c.moveTo(p0[0], p0[1]);
        c.quadraticCurveTo((p0[0] + p1[0]) / 2 + 1.5, (p0[1] + p1[1]) / 2 + 5, p1[0], p1[1]);
      }
      c.stroke();
    }
    c.restore();
    // candies along the eave of the side roof
    for (let i = 0; i < 5; i++) {
      const t = (i + 0.5) / 5;
      const x = eave0[0] + (eave1[0] - eave0[0]) * t;
      const y = eave0[1] + (eave1[1] - eave0[1]) * t;
      gumdrop(c, x, y + 1, 4.2, CANDY[i % CANDY.length]);
    }
    icingLine(env, c, eave0[0], eave0[1], eave1[0], eave1[1], 19);

    // the front edges of the roof: a gingerbread slab with icing on it
    const edge = (x0, y0, x1, y1) => {
      c.strokeStyle = DOUGH[1];
      c.lineWidth = 8;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
      c.stroke();
      c.strokeStyle = DOUGH[3];
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(x0, y0 - 2);
      c.lineTo(x1, y1 - 2);
      c.stroke();
    };
    edge(l - over, eave + over * 0.9, mid, peak - 3);
    edge(mid, peak - 3, r + over, eave + over * 0.9);
    icingLine(env, c, l - over, eave + over * 0.9 - 2, mid, peak - 5, 23);
    icingLine(env, c, mid, peak - 5, r + over, eave + over * 0.9 - 2, 29);
    // a peppermint at the peak, gumdrops at the eaves
    peppermint(c, mid, peak - 6, 5.5);
    gumdrop(c, l - over + 2, eave + over * 0.9 + 1, 4.5, CANDY[0]);
    gumdrop(c, r + over - 2, eave + over * 0.9 + 1, 4.5, CANDY[1]);
  }

  function paintChimney(env, c) {
    const { x, top, w, bottom } = CHIMNEY;
    const sd = 6;
    // front face, side face
    const fg = c.createLinearGradient(x, 0, x + w, 0);
    fg.addColorStop(0, DOUGH[3]);
    fg.addColorStop(1, DOUGH[2]);
    c.fillStyle = fg;
    c.fillRect(x, top, w, bottom - top);
    c.fillStyle = DOUGH[0];
    poly(c, [
      [x + w, top],
      [x + w + sd, top - 2],
      [x + w + sd, bottom - 4],
      [x + w, bottom - 2],
    ]);
    c.fill();
    // icing bricks
    c.strokeStyle = 'rgba(255, 250, 242, 0.85)';
    c.lineWidth = 1;
    c.beginPath();
    for (let y = top + 7, row = 0; y < bottom - 2; y += 7, row++) {
      c.moveTo(x, y);
      c.lineTo(x + w, y);
      const off = row % 2 ? w / 2 : w / 4;
      c.moveTo(x + off, y - 7);
      c.lineTo(x + off, y);
    }
    c.stroke();
    // snow cap on top and a drift where it meets the roof
    c.fillStyle = ICING;
    c.beginPath();
    c.ellipse(x + (w + sd) / 2, top - 1, (w + sd) / 2 + 2, 3.2, -0.1, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(x + w / 2 + 2, bottom - 1, w / 2 + 6, 3.6, -0.2, 0, Math.PI * 2);
    c.fill();
  }

  function candyTree(env, c, x, base) {
    const rnd = env.util.prng(53);
    for (const [y0, w, h] of [
      [0, 15, 18],
      [11, 12, 15],
      [20, 9, 12],
    ]) {
      const yb = base - y0;
      const g = c.createLinearGradient(x - w, 0, x + w, 0);
      g.addColorStop(0, '#6fd17a');
      g.addColorStop(0.5, '#2fae62');
      g.addColorStop(1, '#14703a');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - w, yb);
      c.quadraticCurveTo(x - w * 0.2, yb - h * 0.6, x, yb - h);
      c.quadraticCurveTo(x + w * 0.2, yb - h * 0.6, x + w, yb);
      c.quadraticCurveTo(x, yb + 3, x - w, yb);
      c.fill();
      c.strokeStyle = ICING;
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(x - w * 0.9, yb - 1);
      c.quadraticCurveTo(x, yb + 2.4, x + w * 0.9, yb - 1);
      c.stroke();
      for (let i = 0; i < 4; i++) {
        c.fillStyle = CANDY[Math.floor(rnd() * CANDY.length)];
        c.beginPath();
        c.arc(x - w * 0.6 + rnd() * w * 1.2, yb - 3 - rnd() * h * 0.4, 1.3, 0, Math.PI * 2);
        c.fill();
      }
    }
    const sg = c.createLinearGradient(x - 4, base - 40, x + 4, base - 32);
    sg.addColorStop(0, '#fff1c2');
    sg.addColorStop(1, '#d8b26a');
    c.fillStyle = sg;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? 2 : 4.4;
      c.lineTo(x + Math.cos(a) * rr, base - 36 + Math.sin(a) * rr);
    }
    c.closePath();
    c.fill();
  }

  function paintYard(env, c) {
    // the candy stone path, getting bigger as it comes towards us
    const stones = [
      [99, 235, 6.5, 0],
      [95, 240.5, 7.5, 2],
      [101, 246.5, 8.5, 3],
    ];
    for (const [x, y, r, k] of stones) {
      const color = CANDY[k];
      c.fillStyle = darker(color, 0.55);
      c.beginPath();
      c.ellipse(x, y + 1.2, r, r * 0.38, 0, 0, Math.PI * 2);
      c.fill();
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.15, 0.5, x, y, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.35, color);
      g.addColorStop(1, darker(color, 0.75));
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(x, y, r, r * 0.36, 0, 0, Math.PI * 2);
      c.fill();
    }
    candyTree(env, c, 28, 238);
  }

  /** Frames over the windows, drawn above the glow. */
  function paintFrames(c) {
    c.strokeStyle = ICING;
    c.lineWidth = 2;
    for (const [x, y, w, h] of WINDOWS) {
      windowShape(c, x, y, w, h);
      c.stroke();
      c.beginPath();
      c.moveTo(x + w / 2, y + 1);
      c.lineTo(x + w / 2, y + h);
      c.moveTo(x, y + h * 0.55);
      c.lineTo(x + w, y + h * 0.55);
      c.stroke();
      // a sill with a gumdrop
      c.fillStyle = ICING;
      c.beginPath();
      c.roundRect(x - 3, y + h, w + 6, 3.4, 1.5);
      c.fill();
    }
    c.beginPath();
    c.arc(ROUND.x, ROUND.y, ROUND.r, 0, Math.PI * 2);
    c.moveTo(ROUND.x - ROUND.r, ROUND.y);
    c.lineTo(ROUND.x + ROUND.r, ROUND.y);
    c.moveTo(ROUND.x, ROUND.y - ROUND.r);
    c.lineTo(ROUND.x, ROUND.y + ROUND.r);
    c.stroke();
    poly(c, SIDE_WIN);
    c.stroke();
    c.beginPath();
    c.moveTo(165, 170);
    c.lineTo(165, 192);
    c.stroke();
    // door frame
    c.lineWidth = 2.4;
    windowShape(c, DOOR.x - 1.5, DOOR.y - 1.5, DOOR.w + 3, DOOR.h + 1.5);
    c.stroke();
  }

  /** The door, hinged on its left edge, at `open` 0..1. */
  function paintDoor(c, open) {
    const k = Math.cos(open * Math.PI * 0.42); // how wide it looks as it swings in
    const { x, y, w, h } = DOOR;
    c.save();
    c.translate(x, 0);
    c.scale(k, 1);
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#5a2e12');
    g.addColorStop(0.5, '#7a4220');
    g.addColorStop(1, '#4a250e');
    c.fillStyle = g;
    windowShape(c, 0, y, w, h);
    c.fill();
    // planks and a candy knob
    c.strokeStyle = 'rgba(30, 12, 4, 0.5)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(w / 3, y + 3);
    c.lineTo(w / 3, y + h);
    c.moveTo((2 * w) / 3, y + 3);
    c.lineTo((2 * w) / 3, y + h);
    c.stroke();
    c.strokeStyle = ICING;
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(3, y + h * 0.45);
    c.quadraticCurveTo(w / 2, y + h * 0.52, w - 3, y + h * 0.45);
    c.stroke();
    c.restore();
    c.fillStyle = '#f2b632';
    c.beginPath();
    c.arc(x + (w - 5) * k, y + h * 0.62, 1.8, 0, Math.PI * 2);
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

  function glowSprite(env) {
    return sprite(env, 40, 40, (c) => {
      const g = c.createRadialGradient(20, 22, 0, 20, 20, 20);
      g.addColorStop(0, 'rgba(255, 236, 170, 1)');
      g.addColorStop(0.35, 'rgba(255, 190, 90, 0.85)');
      g.addColorStop(0.7, 'rgba(255, 130, 40, 0.35)');
      g.addColorStop(1, 'rgba(255, 110, 30, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 40, 40);
    });
  }

  function smokeSprite(env) {
    return sprite(env, 24, 24, (c) => {
      const g = c.createRadialGradient(12, 12, 0, 12, 12, 12);
      g.addColorStop(0, 'rgba(250, 250, 252, 0.6)');
      g.addColorStop(0.5, 'rgba(225, 230, 238, 0.35)');
      g.addColorStop(0.8, 'rgba(150, 160, 178, 0.12)');
      g.addColorStop(1, 'rgba(150, 160, 178, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 24, 24);
    });
  }

  function layer(env, paint) {
    return sprite(env, W, H, paint);
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'gingerbread-house',
    name: { tr: 'Zencefilli Ev', en: 'Gingerbread House' },
    description: {
      tr: 'Kremalı, şekerli zencefilli kurabiye ev; pencerelerinde ışık titrer, tıklayınca kapısı açılır.',
      en: 'An iced gingerbread house with candy; its windows flicker, and a click opens the door.',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.open = -1;
      st.puffs = [];
      st.nextWisp = 0;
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
      paintHouse(env, c);
      c.restore();
      st.frames = layer(env, paintFrames);
      st.glow = glowSprite(env);
      st.smoke = smokeSprite(env);
    },

    update(env, dt) {
      const st = env.state;
      if (st.open >= 0) {
        st.open += dt / OPEN.dur;
        if (st.open >= 1) st.open = -1;
      }
      // a thin curl of smoke, one puff at a time
      if (env.time > st.nextWisp) {
        st.puffs.push({ x: 0, y: 0, vx: 4, vy: -18, r: 3.5, grow: 5, life: 3.6, t: 0, a: 0.7 });
        st.nextWisp = env.time + 0.32;
      }
      for (const p of st.puffs) {
        p.t += dt / p.life;
        p.x += p.vx * dt + Math.sin(env.time * 1.3 + p.t * 6) * 4 * dt;
        p.y += p.vy * dt;
        p.r += p.grow * dt;
      }
      st.puffs = st.puffs.filter((p) => p.t < 1);
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      const t = env.time;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);

      // firelight in the windows
      c.globalCompositeOperation = 'lighter';
      const flicker = (ph) =>
        0.8 + 0.2 * Math.sin(t * 7.3 + ph) + 0.12 * Math.sin(t * 12.7 + ph * 2) + 0.06 * Math.sin(t * 3.1);
      for (const [i, [x, y, w, h]] of WINDOWS.entries()) {
        c.globalAlpha = flicker(i * 1.7);
        c.drawImage(st.glow, x - 4, y - 2, w + 8, h + 6);
        c.drawImage(st.glow, x - 4, y - 2, w + 8, h + 6);
      }
      c.globalAlpha = flicker(4) * 0.9;
      c.drawImage(st.glow, ROUND.x - 12, ROUND.y - 12, 24, 24);
      c.globalAlpha = flicker(6) * 0.8;
      c.drawImage(st.glow, 154, 164, 22, 34);
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
      c.drawImage(st.frames, 0, 0, W, H);

      // the door: open, hold, close
      let open = 0;
      if (st.open >= 0) {
        const p = st.open;
        open = p < 0.25 ? p / 0.25 : p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
        open = open * open * (3 - 2 * open);
      }
      if (open > 0.02) {
        // light spills out onto the snow
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = open * 0.7;
        c.drawImage(st.glow, DOOR.x - 10, DOOR.y + DOOR.h - 12, DOOR.w + 20, 26);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
      }
      paintDoor(c, open);

      // smoke from the chimney
      const cx = CHIMNEY.x + CHIMNEY.w / 2 + 3;
      const cy = CHIMNEY.top - 3;
      for (const p of st.puffs) {
        c.globalAlpha = Math.sin(p.t * Math.PI) * p.a;
        c.drawImage(st.smoke, cx + p.x - p.r, cy + p.y - p.r, p.r * 2, p.r * 2);
      }
      c.globalAlpha = 1;
      c.restore();
    },

    pointer(env) {
      const st = env.state;
      st.open = 0;
      // a puff of smoke: a few round clouds that billow up
      for (let i = 0; i < 7; i++) {
        st.puffs.push({
          x: (Math.random() - 0.5) * 6,
          y: -i * 2,
          vx: (Math.random() - 0.3) * 12,
          vy: -28 - Math.random() * 18,
          r: 6 + Math.random() * 4,
          grow: 9 + Math.random() * 5,
          life: 2.4 + Math.random() * 0.8,
          t: 0,
          a: 0.85,
        });
      }
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
