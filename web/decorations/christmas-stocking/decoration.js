/*
 * Noel Çorabı / Christmas Stocking
 *
 * A red velvet stocking with a fluffy white plush cuff embroidered with
 * "Merry Christmas", white embroidered snowflakes and dots, hung by its loop
 * from a pine branch.
 *
 * Idle:   it sways gently on the branch.
 * Click:  it swings, and the embroidered snowflakes and dots light up one
 *         after another, from the cuff down to the toe.
 *
 * The branch is drawn once on the static canvas. The stocking is
 * pre-rendered and drawn rotated around its loop; the shine on the
 * embroidery is drawn live on top.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 200;
  const H = 290;
  const HOOK = { x: 62, y: 40 }; // where the loop goes over the branch
  const BRANCH = { x0: 12, x1: 190, y: 38 };
  const SHINE = { dur: 2.4 };

  const VELVET = ['#5a0610', '#a00c1c', '#d0121f', '#ef4452'];
  const CUFF = { tl: [-22, 18], tr: [68, 27], h: 40 }; // tilted a little, like a real one
  const PINE = ['#0d2619', '#143823', '#1d4a2f', '#2a6040', '#3f7a4f', '#5f9663'];
  // embroidery, relative to the loop: snowflakes [x, y, r, turn] and dots [x, y]
  const FLAKES = [
    [-2, 82, 8, 0.2],
    [44, 104, 8.5, 0.5],
    [-4, 182, 17, 0.1],
    [42, 156, 6.5, 0.9],
    [26, 208, 8, 0.3],
    [70, 198, 11, 0.6],
  ];
  const DOTS = [
    [28, 74],
    [16, 110],
    [-8, 128],
    [36, 182],
    [-4, 214],
    [56, 216],
    [60, 178],
  ];

  /* ---------------- branch ---------------- */

  /** The twig's centre line at x, and the tip of the sprig on the right. */
  function twigY(x) {
    return BRANCH.y - 4 + Math.sin((Math.PI * (x - BRANCH.x0)) / (BRANCH.x1 - BRANCH.x0)) * 6;
  }

  /** Needles along a twig from (x0, y0) to (x1, y1): both sides, pointing towards the tip. */
  function needles(c, rnd, x0, y0, x1, y1, len, pass) {
    const L = Math.hypot(x1 - x0, y1 - y0);
    const ang = Math.atan2(y1 - y0, x1 - x0);
    for (let d = 0; d < L; d += pass === 2 ? 1.6 : 1.2) {
      const t = d / L;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const size = len * (0.55 + 0.45 * Math.min(1, (1 - t) * 3)) * (0.8 + rnd() * 0.4); // shorter at the tip
      for (const side of [-1, 1]) {
        const a = ang + side * (0.75 + rnd() * 0.45) + (pass === 2 ? (rnd() - 0.5) * 0.6 : 0);
        const up = Math.sin(a) < 0; // needles on top catch the light
        const tone = Math.min(
          PINE.length - 1,
          Math.max(0, pass + (up ? 2 : 0) + Math.round((rnd() - 0.5) * 1.6)),
        );
        c.strokeStyle = PINE[tone];
        c.lineWidth = pass === 0 ? 1.3 : 0.9;
        const k = pass === 2 ? 0.7 : 1; // the front layer is foreshortened, towards us
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(
          x + Math.cos(a) * size * 0.5,
          y + Math.sin(a) * size * 0.5 + 0.8,
          x + Math.cos(a) * size * k,
          y + Math.sin(a) * size * k,
        );
        c.stroke();
        if (pass === 2 && up && rnd() < 0.12) {
          c.strokeStyle = 'rgba(220, 236, 226, 0.7)'; // a frosted tip
          c.lineWidth = 0.8;
          c.beginPath();
          c.moveTo(x + Math.cos(a) * size * 0.45 * k, y + Math.sin(a) * size * 0.45 * k);
          c.lineTo(x + Math.cos(a) * size * k, y + Math.sin(a) * size * k);
          c.stroke();
        }
      }
    }
  }

  /** A sprig of fir: a gently arched twig with a few side shoots, all bristling with needles. */
  function paintBranch(env, c) {
    const rnd = env.util.prng(9);
    const { x0, x1 } = BRANCH;
    const shoots = [
      [44, -1, 26],
      [92, 1, 22],
      [128, -1, 24],
      [160, 1, 18],
    ].map(([x, side, l]) => {
      const y = twigY(x);
      return [x, y, x + l * 0.85, y + side * l * 0.45];
    });
    c.lineCap = 'round';
    c.lineJoin = 'round';
    // twig
    c.strokeStyle = '#4a3121';
    c.lineWidth = 2.6;
    c.beginPath();
    for (let x = x0; x <= x1; x += 3) (x === x0 ? c.moveTo : c.lineTo).call(c, x, twigY(x));
    c.stroke();
    c.lineWidth = 1.4;
    for (const [sx, sy, ex, ey] of shoots) {
      c.beginPath();
      c.moveTo(sx, sy);
      c.lineTo(ex, ey);
      c.stroke();
    }
    // needles, back to front
    for (let pass = 0; pass < 3; pass++) {
      for (let x = x0; x < x1; x += 14) {
        const xe = Math.min(x1, x + 14);
        needles(c, rnd, x, twigY(x), xe, twigY(xe), 12, pass);
      }
      for (const [sx, sy, ex, ey] of shoots) needles(c, rnd, sx, sy, ex, ey, 9, pass);
    }
  }

  /* ---------------- stocking ---------------- */

  /** The stocking's outline, with the hook (the top of its loop) at (0, 0). */
  function stockingPath(c) {
    c.beginPath();
    c.moveTo(-12, 52);
    c.bezierCurveTo(-14, 106, -34, 146, -32, 178); // down the back of the leg to the heel
    c.bezierCurveTo(-30, 206, -6, 222, 22, 226); // round the heel
    c.bezierCurveTo(48, 230, 78, 234, 92, 220); // along the sole
    c.bezierCurveTo(106, 206, 98, 184, 78, 174); // round the toe
    c.bezierCurveTo(62, 166, 54, 150, 52, 128); // over the instep
    c.lineTo(56, 56);
    c.closePath();
  }

  /** An embroidered snowflake: six arms with little branches. */
  function snowflake(c, x, y, r, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      c.moveTo(0, 0);
      c.lineTo(ca * r, sa * r);
      for (const [d, l] of [
        [0.45, 0.32],
        [0.72, 0.24],
      ]) {
        const bx = ca * r * d;
        const by = sa * r * d;
        for (const side of [-1, 1]) {
          const b = a + side * 0.75;
          c.moveTo(bx, by);
          c.lineTo(bx + Math.cos(b) * r * l, by + Math.sin(b) * r * l);
        }
      }
    }
    // shadow of the thread, then the thread
    c.strokeStyle = 'rgba(80, 0, 10, 0.5)';
    c.lineWidth = r > 10 ? 1.8 : 1.4;
    c.save();
    c.translate(0.5, 0.6);
    c.stroke();
    c.restore();
    c.strokeStyle = '#ffffff';
    c.lineWidth = r > 10 ? 1.2 : 1;
    c.stroke();
    c.restore();
  }

  function paintStocking(env, c) {
    const rnd = env.util.prng(21);
    c.save();
    c.translate(HOOK.x, HOOK.y);

    // the loop it hangs by
    c.lineCap = 'round';
    c.strokeStyle = VELVET[1];
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(-6, 24);
    c.bezierCurveTo(-9, -6, 9, -8, 6, 22);
    c.stroke();
    c.strokeStyle = VELVET[3];
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-7, 20);
    c.bezierCurveTo(-8, 6, 2, -1, 4, 8);
    c.stroke();

    // velvet body, shaded soft and round: darker towards its edges, light on the leg and the foot
    const k = env.scale * env.DPR;
    c.fillStyle = VELVET[2];
    stockingPath(c);
    c.fill();
    c.save();
    stockingPath(c);
    c.clip();
    c.filter = `blur(${8 * k}px)`;
    c.strokeStyle = 'rgba(70, 0, 10, 0.75)';
    c.lineWidth = 22;
    stockingPath(c);
    c.stroke();
    c.filter = `blur(${12 * k}px)`;
    c.fillStyle = 'rgba(255, 95, 105, 0.45)';
    c.beginPath();
    c.ellipse(16, 120, 16, 62, 0.08, 0, Math.PI * 2);
    c.ellipse(36, 194, 34, 13, -0.15, 0, Math.PI * 2);
    c.fill();
    c.filter = 'none';
    // pile
    for (let i = 0; i < 700; i++) {
      c.fillStyle = rnd() < 0.5 ? 'rgba(255, 160, 170, 0.12)' : 'rgba(60, 0, 8, 0.14)';
      c.fillRect(-36 + rnd() * 142, 50 + rnd() * 186, 0.9, 0.9);
    }
    // embroidery: snowflakes and dots in white thread
    for (const [x, y, r, rot] of FLAKES) {
      snowflake(c, x, y, r, rot);
    }
    for (const [x, y] of DOTS) {
      c.fillStyle = 'rgba(80, 0, 10, 0.45)';
      c.beginPath();
      c.arc(x + 0.5, y + 0.6, 2.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(x, y, 2.1, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    cuff(env, c);
    c.restore();
  }

  /** The cuff's outline: a plump, tilted roll of plush, bulging at its ends and along its foot. */
  function cuffPath(c) {
    const [x0, y0] = CUFF.tl;
    const [x1, y1] = CUFF.tr;
    const h = CUFF.h;
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    c.beginPath();
    c.moveTo(x0 + 6, y0 + 1);
    c.quadraticCurveTo(mx, my - 4, x1 - 6, y1 + 1); // top, arched a little
    c.bezierCurveTo(x1 + 4, y1 + 2, x1 + 6, y1 + h - 6, x1 - 4, y1 + h); // round right end
    c.quadraticCurveTo(mx, my + h + 8, x0 + 4, y0 + h); // full along the foot
    c.bezierCurveTo(x0 - 6, y0 + h - 4, x0 - 4, y0 + 2, x0 + 6, y0 + 1); // round left end
    c.closePath();
  }

  /** The plush cuff: a soft white roll of fur with the greeting embroidered on it. */
  function cuff(env, c) {
    const rnd = env.util.prng(33);
    const k = env.scale * env.DPR;
    const [x0, y0] = CUFF.tl;
    const [x1, y1] = CUFF.tr;
    const h = CUFF.h;

    // its soft shadow on the velvet
    c.save();
    c.filter = `blur(${4 * k}px)`;
    c.fillStyle = 'rgba(40, 0, 6, 0.55)';
    c.translate(1, 5);
    cuffPath(c);
    c.fill();
    c.restore();

    c.fillStyle = '#f7f8fb';
    cuffPath(c);
    c.fill();
    c.save();
    cuffPath(c);
    c.clip();
    // round like a roll: shade at its edges, light along its upper middle
    c.filter = `blur(${7 * k}px)`;
    c.strokeStyle = 'rgba(120, 132, 165, 0.65)';
    c.lineWidth = 16;
    cuffPath(c);
    c.stroke();
    c.fillStyle = 'rgba(255, 255, 255, 0.95)';
    c.beginPath();
    c.ellipse(
      (x0 + x1) / 2 - 6,
      (y0 + y1) / 2 + h * 0.34,
      (x1 - x0) * 0.36,
      h * 0.2,
      Math.atan2(y1 - y0, x1 - x0),
      0,
      Math.PI * 2,
    );
    c.fill();
    c.filter = 'none';
    // fur: short soft hairs every which way
    c.lineCap = 'round';
    for (let i = 0; i < 1100; i++) {
      const u = rnd();
      const v = rnd();
      const x = x0 + (x1 - x0) * u;
      const y = y0 + (y1 - y0) * u + (h + 4) * v;
      const a = rnd() * Math.PI * 2;
      const l = 1.2 + rnd() * 1.8;
      c.strokeStyle = rnd() < 0.6 ? 'rgba(255, 255, 255, 0.55)' : 'rgba(150, 160, 190, 0.22)';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      c.stroke();
    }

    // the greeting, embroidered in red thread
    const tilt = Math.atan2(y1 - y0, x1 - x0);
    c.translate((x0 + x1) / 2, (y0 + y1) / 2 + h / 2);
    c.rotate(tilt);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'italic 600 15px "Segoe Script", "Lucida Handwriting", "Brush Script MT", cursive';
    for (const [i, word] of ['Merry', 'Christmas'].entries()) {
      const x = i ? 4 : -10;
      const y = i ? 8 : -8;
      c.fillStyle = 'rgba(90, 0, 10, 0.3)';
      c.fillText(word, x + 0.6, y + 0.8);
      c.fillStyle = '#c8102e';
      c.fillText(word, x, y);
      c.strokeStyle = 'rgba(255, 130, 140, 0.35)';
      c.lineWidth = 0.4;
      c.strokeText(word, x - 0.3, y - 0.4);
    }
    c.restore();

    // a fuzzy edge: fine hairs standing out of the outline
    c.save();
    c.lineCap = 'round';
    const pts = [];
    const probe = (t) => {
      // walk the outline by sampling it as a polygon
      return pts[Math.floor(t * (pts.length - 1))];
    };
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      // top edge, then the foot, approximated by the band's corners plus the bulges
      const top = [x0 + 6 + (x1 - x0 - 12) * u, y0 + 1 + (y1 - y0) * u - Math.sin(u * Math.PI) * 2];
      const foot = [x0 + 4 + (x1 - x0 - 8) * u, y0 + h + (y1 - y0) * u + Math.sin(u * Math.PI) * 4];
      pts.push(top, foot);
    }
    for (let i = 0; i < 260; i++) {
      const [x, y] = probe(rnd());
      const a = rnd() * Math.PI * 2;
      const l = 0.8 + rnd() * 1.4;
      c.strokeStyle = rnd() < 0.7 ? 'rgba(255, 255, 255, 0.9)' : 'rgba(200, 208, 224, 0.8)';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      c.stroke();
    }
    c.restore();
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

  function shineSprite(env) {
    return sprite(env, 30, 30, (c) => {
      const g = c.createRadialGradient(15, 15, 0, 15, 15, 15);
      g.addColorStop(0, 'rgba(255, 255, 255, 1)');
      g.addColorStop(0.3, 'rgba(235, 242, 255, 0.6)');
      g.addColorStop(1, 'rgba(220, 232, 255, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 30, 30);
    });
  }

  /* ---------------- decoration ---------------- */

  // the embroidery in the order it lights up: from the cuff down to the toe
  const STITCHES = [
    ...FLAKES.map(([x, y, r]) => ({ x, y, r: r * 2.2 })),
    ...DOTS.map(([x, y]) => ({ x, y, r: 8 })),
  ].sort((a, b) => a.y - b.y);

  DD.registerDecoration({
    id: 'christmas-stocking',
    name: { tr: 'Noel Çorabı', en: 'Christmas Stocking' },
    description: {
      tr: 'Çam dalında asılı kırmızı kadife çorap; tıklayınca sallanır, işlemeli kar taneleri parlar.',
      en: 'A red velvet stocking on a pine branch; click and its embroidered snowflakes light up.',
    },
    size: { width: W, height: H },

    setup(env) {
      env.state.shine = -1;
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
      paintBranch(env, c);
      c.restore();
      st.stocking = sprite(env, W, H, (lc) => paintStocking(env, lc));
      st.glow = shineSprite(env);
    },

    update(env, dt) {
      const st = env.state;
      if (st.shine >= 0) {
        st.shine += dt / SHINE.dur;
        if (st.shine >= 1) st.shine = -1;
      }
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      const t = env.time;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);

      // a gentle sway, and a swing that dies away after a click
      const r = st.shine >= 0 ? st.shine * SHINE.dur : 0;
      const swing = st.shine >= 0 ? 0.12 * Math.exp(-r * 1.8) * Math.sin(r * 5.2) : 0;
      const angle = 0.025 * Math.sin(t * 1.1) + 0.008 * Math.sin(t * 2.3) + swing;

      c.translate(HOOK.x, HOOK.y);
      c.rotate(angle);
      c.drawImage(st.stocking, -HOOK.x, -HOOK.y, W, H);

      // the embroidery lights up, stitch by stitch, from the cuff down
      if (st.shine >= 0) {
        c.globalCompositeOperation = 'lighter';
        for (const [i, p] of STITCHES.entries()) {
          const local = st.shine * 1.6 - (i / STITCHES.length) * 0.9;
          if (local <= 0 || local >= 0.7) continue;
          const k = Math.sin((local / 0.7) * Math.PI);
          c.globalAlpha = k;
          const rr = p.r * (0.8 + 0.4 * k);
          c.drawImage(st.glow, p.x - rr, p.y - rr, rr * 2, rr * 2);
        }
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
      }
      c.restore();
    },

    pointer(env) {
      env.state.shine = 0;
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
