/*
 * Sıcak Çikolata / Hot Chocolate
 *
 * A Christmas mug of hot chocolate. The glossy cream mug is printed all
 * round with a colourful winter scene — a night sky, snowy hills, pine trees
 * hung with baubles, a gift and a little snowman — shaded to look rounded,
 * and wrapped around the cylinder so it narrows towards the sides. Plump
 * marshmallows float on top and a little candy cane stands in the cup.
 *
 * Idle:   now and then a small heart of steam rises from the cup.
 * Click:  a big heart of steam rises and draws itself, then drifts apart.
 *
 * The mug is drawn once on the static canvas; the steam is drawn live from a
 * soft sprite.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 210;
  const H = 250;
  const MUG = { cx: 98, top: 112, bottom: 232, rx: 54, ry: 13 };
  const IDLE = { every: 2.8, size: 1.5, rise: 62, dur: 3.2 };
  const CLICK = { size: 3.1, rise: 50, dur: 3.6 };

  const GLAZE = ['#9c8f7c', '#d9cfbe', '#fbf6ec', '#ffffff'];
  const GOLD = ['#7a5a1c', '#d8b26a', '#fff1c2'];
  const BAUBLES = ['#e2283c', '#f2b632', '#2f7fe0', '#b04ad0', '#ffffff'];

  /* ---------------- the mug ---------------- */

  function bodyPath(c) {
    const { cx, top, bottom, rx, ry } = MUG;
    c.beginPath();
    c.moveTo(cx - rx, top);
    c.lineTo(cx - rx + 2, bottom - 6);
    c.ellipse(cx, bottom - 6, rx - 2, ry, 0, Math.PI, 0, true);
    c.lineTo(cx + rx, top);
    c.ellipse(cx, top, rx, ry, 0, 0, Math.PI, false);
    c.closePath();
  }

  /** Where angle a (0 = facing us) of the cylinder lands, and how narrow it looks there. */
  function wrap(a) {
    return { x: MUG.cx + Math.sin(a) * (MUG.rx - 1), k: Math.cos(a) };
  }

  /** Draws `paint` at angle a on the cylinder, squashed horizontally. */
  function onMug(c, a, paint) {
    const { x, k } = wrap(a);
    if (k < 0.12) return;
    c.save();
    c.translate(x, 0);
    c.scale(k, 1);
    paint(c);
    c.restore();
  }

  function ball(c, x, y, r, color) {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.3, color);
    g.addColorStop(1, shade(color, 0.45));
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  /** Darkens a #rrggbb colour by factor k (0..1). */
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.round(v * k);
    return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
  }

  function star(c, x, y, r) {
    const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
    g.addColorStop(0, GOLD[2]);
    g.addColorStop(0.5, GOLD[1]);
    g.addColorStop(1, GOLD[0]);
    c.fillStyle = g;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
    c.fill();
  }

  /** A rounded pine tree, lit from the left, hung with baubles. Base at (0, base). */
  function tree(c, base, h, seed, env) {
    const rnd = env.util.prng(seed);
    c.fillStyle = '#5a3a22';
    c.fillRect(-2.5, base - 4, 5, 6);
    const tiers = [
      [0, 1],
      [0.3, 0.78],
      [0.56, 0.56],
    ];
    for (const [y0, w] of tiers) {
      const yb = base - 3 - h * y0 * 0.9;
      const yt = yb - h * 0.46;
      const half = h * 0.4 * w;
      const g = c.createLinearGradient(-half, 0, half, 0);
      g.addColorStop(0, '#5fbf6a');
      g.addColorStop(0.45, '#2e8a45');
      g.addColorStop(1, '#14502a');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(-half, yb);
      c.quadraticCurveTo(-half * 0.3, yb - (yb - yt) * 0.55, 0, yt);
      c.quadraticCurveTo(half * 0.3, yb - (yb - yt) * 0.55, half, yb);
      c.quadraticCurveTo(0, yb + 4, -half, yb);
      c.fill();
      // snow on the tier's edge
      c.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-half * 0.9, yb - 0.5);
      c.quadraticCurveTo(0, yb + 3.5, half * 0.6, yb);
      c.stroke();
      // baubles along the tier
      for (let i = 0; i < 3; i++) {
        const t = (i + 0.5 + (rnd() - 0.5) * 0.4) / 3;
        ball(
          c,
          -half * 0.8 + t * half * 1.6,
          yb - 1 + rnd() * 1.5,
          2.1,
          BAUBLES[Math.floor(rnd() * BAUBLES.length)],
        );
      }
    }
    star(c, 0, base - 3 - h * 1.02, 4.4);
  }

  function gift(c, base) {
    const w = 15;
    const h = 12;
    const g = c.createLinearGradient(-w / 2, 0, w / 2, 0);
    g.addColorStop(0, '#ff5a6c');
    g.addColorStop(0.5, '#d81f34');
    g.addColorStop(1, '#7d0f1d');
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(-w / 2, base - h, w, h, 1.5);
    c.fill();
    c.fillStyle = '#ff7484';
    c.fillRect(-w / 2 - 1, base - h - 3, w + 2, 4);
    c.fillStyle = GOLD[1];
    c.fillRect(-1.5, base - h - 3, 3, h + 3);
    c.beginPath();
    c.ellipse(-3.5, base - h - 5, 3.5, 2.2, -0.4, 0, Math.PI * 2);
    c.ellipse(3.5, base - h - 5, 3.5, 2.2, 0.4, 0, Math.PI * 2);
    c.fill();
  }

  function snowman(c, base) {
    const snow = (x, y, r) => {
      const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.7, '#e6eef8');
      g.addColorStop(1, '#9fb4cf');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    };
    snow(0, base - 7, 7.5);
    snow(0, base - 18, 5.5);
    c.fillStyle = '#d81f34'; // scarf
    c.fillRect(-5, base - 14.5, 10, 2.4);
    c.fillStyle = '#1d6fd0'; // hat
    c.beginPath();
    c.moveTo(-5, base - 21.5);
    c.quadraticCurveTo(0, base - 31, 5, base - 21.5);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(1.5, base - 29.5, 1.8, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#222';
    c.fillRect(-2.4, base - 19.6, 1.2, 1.2);
    c.fillRect(1.2, base - 19.6, 1.2, 1.2);
    c.fillStyle = '#f07a1c';
    c.beginPath();
    c.moveTo(0, base - 18);
    c.lineTo(4, base - 17.2);
    c.lineTo(0, base - 16.6);
    c.fill();
  }

  function paintScene(env, c) {
    const { cx, top, bottom, rx } = MUG;
    const rnd = env.util.prng(41);
    const sky0 = top + 8;
    const ground = bottom - 30;

    // night sky band with stars and snow
    const sky = c.createLinearGradient(0, sky0, 0, ground);
    sky.addColorStop(0, '#16285a');
    sky.addColorStop(1, '#2e5fa8');
    c.fillStyle = sky;
    c.fillRect(cx - rx, sky0, rx * 2, ground - sky0 + 6);
    c.fillStyle = GOLD[1];
    c.fillRect(cx - rx, sky0 - 2.5, rx * 2, 2.5); // a gold line above the scene
    for (let i = 0; i < 30; i++) {
      const a = (rnd() * 2 - 1) * 1.45;
      const { x, k } = wrap(a);
      const y = sky0 + 4 + rnd() * (ground - sky0 - 12);
      c.fillStyle = `rgba(255, 255, 255, ${0.5 + rnd() * 0.5})`;
      c.beginPath();
      c.ellipse(x, y, (0.6 + rnd() * 0.8) * k, 0.6 + rnd() * 0.8, 0, 0, Math.PI * 2);
      c.fill();
    }
    onMug(c, -0.95, (lc) => {
      // the moon
      const g = lc.createRadialGradient(-2, sky0 + 12, 1, 0, sky0 + 14, 7);
      g.addColorStop(0, '#fffbe6');
      g.addColorStop(1, '#f2d98a');
      lc.fillStyle = g;
      lc.beginPath();
      lc.arc(0, sky0 + 14, 6.5, 0, Math.PI * 2);
      lc.fill();
    });

    // snowy hills
    const hill = (y0, amp, col0, col1) => {
      const g = c.createLinearGradient(0, y0 - amp, 0, bottom);
      g.addColorStop(0, col0);
      g.addColorStop(1, col1);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(cx - rx, bottom + 10);
      for (let x = cx - rx; x <= cx + rx; x += 3) c.lineTo(x, y0 + Math.sin(x * 0.07 + y0) * amp);
      c.lineTo(cx + rx, bottom + 10);
      c.closePath();
      c.fill();
    };
    hill(ground - 4, 3.5, '#cfe0f2', '#9fb7d6');

    onMug(c, -0.55, (lc) => tree(lc, ground + 6, 50, 3, env));
    onMug(c, 0.95, (lc) => tree(lc, ground + 4, 40, 7, env));
    hill(ground + 4, 2.2, '#ffffff', '#c7d6ea');
    onMug(c, 0.12, (lc) => tree(lc, ground + 12, 62, 11, env));
    onMug(c, -0.18, (lc) => gift(lc, ground + 16));
    onMug(c, 0.58, (lc) => snowman(lc, ground + 15));
  }

  function paintMug(env, c) {
    const { cx, top, bottom, rx, ry } = MUG;

    c.save();
    c.scale(1, 0.2);
    env.util.glow(c, cx + 8, (bottom + 2) / 0.2, rx * 1.5, 'rgba(0, 0, 0, 0.42)');
    c.restore();

    handle(c);

    const body = c.createLinearGradient(cx - rx, 0, cx + rx, 0);
    body.addColorStop(0, GLAZE[0]);
    body.addColorStop(0.3, GLAZE[3]);
    body.addColorStop(0.6, GLAZE[2]);
    body.addColorStop(1, GLAZE[0]);
    c.fillStyle = body;
    bodyPath(c);
    c.fill();

    c.save();
    bodyPath(c);
    c.clip();
    paintScene(env, c);
    // rounded: darker towards both sides, a window reflection on the left
    const sideShade = c.createLinearGradient(cx - rx, 0, cx + rx, 0);
    sideShade.addColorStop(0, 'rgba(20, 20, 40, 0.55)');
    sideShade.addColorStop(0.22, 'rgba(20, 20, 40, 0)');
    sideShade.addColorStop(0.68, 'rgba(20, 20, 40, 0)');
    sideShade.addColorStop(1, 'rgba(20, 20, 40, 0.6)');
    c.fillStyle = sideShade;
    c.fillRect(cx - rx, top - ry, rx * 2, bottom - top + ry * 2);
    const gloss = c.createLinearGradient(cx - rx * 0.66, 0, cx - rx * 0.42, 0);
    gloss.addColorStop(0, 'rgba(255, 255, 255, 0)');
    gloss.addColorStop(0.5, 'rgba(255, 255, 255, 0.4)');
    gloss.addColorStop(1, 'rgba(255, 255, 255, 0)');
    c.fillStyle = gloss;
    c.fillRect(cx - rx * 0.66, top + 4, rx * 0.24, bottom - top - 16);
    c.restore();

    // inside of the cup, chocolate, gold rim
    c.fillStyle = '#efe6d6';
    c.beginPath();
    c.ellipse(cx, top, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
    const choc = c.createRadialGradient(cx - 10, top - 2, 2, cx, top, rx);
    choc.addColorStop(0, '#7a4a2b');
    choc.addColorStop(0.6, '#5a3019');
    choc.addColorStop(1, '#3a1d0e');
    c.fillStyle = choc;
    c.beginPath();
    c.ellipse(cx, top + 2.5, rx - 5, ry - 3.5, 0, 0, Math.PI * 2);
    c.fill();
    const rim = c.createLinearGradient(cx - rx, 0, cx + rx, 0);
    rim.addColorStop(0, GOLD[0]);
    rim.addColorStop(0.3, GOLD[2]);
    rim.addColorStop(0.55, GOLD[1]);
    rim.addColorStop(1, GOLD[0]);
    c.strokeStyle = rim;
    c.lineWidth = 2.6;
    c.beginPath();
    c.ellipse(cx, top, rx - 1, ry - 0.5, 0, 0, Math.PI * 2);
    c.stroke();

    candyCane(c);
    marshmallows(c);
  }

  function handle(c) {
    const { cx, top, rx } = MUG;
    const x = cx + rx - 4;
    c.save();
    c.lineCap = 'round';
    const outer = c.createLinearGradient(x, 0, x + 36, 0);
    outer.addColorStop(0, '#8e1222');
    outer.addColorStop(0.45, '#e9475a');
    outer.addColorStop(1, '#5e0a16');
    c.strokeStyle = outer;
    c.lineWidth = 13;
    c.beginPath();
    c.moveTo(x, top + 22);
    c.bezierCurveTo(x + 44, top + 14, x + 46, top + 86, x, top + 84);
    c.stroke();
    c.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x + 8, top + 22);
    c.bezierCurveTo(x + 34, top + 22, x + 36, top + 50, x + 30, top + 58);
    c.stroke();
    c.restore();
  }

  /** A plump marshmallow: a short soft cylinder, its top face catching the light. */
  function marshmallow(c, x, y, r, tilt, toasted) {
    const h = r * 0.95;
    const ry = r * 0.42;
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    // body
    const side = c.createLinearGradient(-r, 0, r, 0);
    side.addColorStop(0, toasted ? '#c99a66' : '#d9cfc8');
    side.addColorStop(0.35, toasted ? '#f2d6ae' : '#ffffff');
    side.addColorStop(1, toasted ? '#a4733f' : '#c7bab4');
    c.fillStyle = side;
    c.beginPath();
    c.moveTo(-r, -h);
    c.lineTo(-r, 0);
    c.ellipse(0, 0, r, ry, 0, Math.PI, 0, true);
    c.lineTo(r, -h);
    c.closePath();
    c.fill();
    // top face, puffed
    const topFace = c.createRadialGradient(-r * 0.3, -h - ry * 0.4, 0.5, 0, -h, r);
    topFace.addColorStop(0, '#ffffff');
    topFace.addColorStop(0.7, toasted ? '#f6dcb6' : '#f9f2ee');
    topFace.addColorStop(1, toasted ? '#d6a874' : '#e6dad4');
    c.fillStyle = topFace;
    c.beginPath();
    c.ellipse(0, -h, r, ry, 0, 0, Math.PI * 2);
    c.fill();
    // a dusting of sugar
    c.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (const [dx, dy] of [
      [-0.4, -0.1],
      [0.2, 0.2],
      [0.45, -0.25],
    ]) {
      c.beginPath();
      c.arc(dx * r, -h + dy * ry, 0.6, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
    // sunk into the chocolate a little
    c.fillStyle = 'rgba(58, 29, 14, 0.75)';
    c.beginPath();
    c.ellipse(x, y + ry * 0.45, r * 1.05, ry * 0.5, tilt, 0, Math.PI);
    c.fill();
  }

  function marshmallows(c) {
    const { cx, top } = MUG;
    // back to front
    marshmallow(c, cx + 4, top - 1, 9, 0.1, 0);
    marshmallow(c, cx + 26, top + 1, 8.5, 0.25, 1);
    marshmallow(c, cx - 16, top + 3, 9.5, -0.2, 0);
    marshmallow(c, cx + 12, top + 6, 9, -0.1, 0);
  }

  /** A small candy cane standing in the cup, its crook over the rim at the back left. */
  function candyCane(c) {
    const { cx, top, rx } = MUG;
    const hx = cx - rx + 16;
    const hy = top - 9;
    c.save();
    c.lineCap = 'round';
    const path = () => {
      c.beginPath();
      c.moveTo(hx + 8, top + 3);
      c.lineTo(hx + 3, hy - 22);
      c.arc(hx - 6, hy - 22, 9, 0, Math.PI, true);
      c.lineTo(hx - 15, hy - 13);
    };
    c.strokeStyle = '#fffaf5';
    c.lineWidth = 6;
    path();
    c.stroke();
    c.strokeStyle = '#d81f34';
    c.setLineDash([2.6, 3.4]);
    path();
    c.stroke();
    c.setLineDash([]);
    c.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    c.lineWidth = 1.2;
    path();
    c.stroke();
    c.restore();
  }

  /* ---------------- steam ---------------- */

  function puffSprite(env) {
    const r = 12;
    const k = env.scale * env.DPR;
    const cv = env.util.canvas(r * 2 * k, r * 2 * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    const g = c.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    g.addColorStop(0.5, 'rgba(236, 240, 246, 0.3)');
    g.addColorStop(0.8, 'rgba(160, 172, 190, 0.1)'); // a cool edge, so it shows on light wallpapers
    g.addColorStop(1, 'rgba(160, 172, 190, 0)');
    c.fillStyle = g;
    c.fillRect(0, 0, r * 2, r * 2);
    return cv;
  }

  /** Point on a heart (t 0..1 around it, 0 = the dip at the top), about 16 × 15 at size 1. */
  function heartPoint(t, size) {
    const a = t * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(a), 3);
    const y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
    return [x * size * 0.5, y * size * 0.5];
  }

  /**
   * One heart of steam at progress p (0..1): it comes up out of the cup and
   * draws itself from the bottom tip, holds, then grows and drifts apart.
   */
  function drawHeart(c, st, heart, p, time) {
    const rise = Math.min(1, p / 0.4);
    const ease = 1 - Math.pow(1 - rise, 3);
    const cy = MUG.top - 10 - heart.size * 7 - ease * heart.rise;
    const traced = Math.min(1, p / 0.45);
    const spread = p > 0.6 ? (p - 0.6) / 0.4 : 0;
    const N = Math.round(26 * heart.size);
    const r = 2.2 + heart.size * 1.1;
    for (let i = 0; i < N; i++) {
      const side = i / N; // evenly round the heart; both halves draw at once from the bottom tip
      if (Math.abs(side - 0.5) * 2 > traced) continue;
      const [hx, hy] = heartPoint(side, heart.size * (1 + spread * 0.5));
      const wob = Math.sin(time * 3 + i) * (0.6 + spread * 5);
      const rr = r * (1 + spread);
      c.globalAlpha = Math.min(1, rise * 1.6) * (1 - spread) * heart.alpha;
      c.drawImage(st.puff, MUG.cx + heart.dx + hx + wob - rr, cy + hy - spread * 14 - rr, rr * 2, rr * 2);
    }
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'hot-chocolate',
    name: { tr: 'Sıcak Çikolata', en: 'Hot Chocolate' },
    description: {
      tr: 'Renkli yılbaşı kupasında marşmelovlu sıcak çikolata; buharı kalp olup yükselir.',
      en: 'Hot chocolate with marshmallows in a colourful Christmas mug; its steam rises in hearts.',
    },
    size: { width: W, height: H },

    setup(env) {
      env.state.hearts = [];
      env.state.nextHeart = 0.6;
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
      paintMug(env, c);
      c.restore();
      st.puff = puffSprite(env);
    },

    update(env) {
      const st = env.state;
      if (env.time > st.nextHeart) {
        st.hearts.push({
          t0: env.time,
          dur: IDLE.dur,
          size: IDLE.size,
          rise: IDLE.rise,
          alpha: 0.75,
          dx: (Math.random() - 0.5) * 24,
        });
        st.nextHeart = env.time + IDLE.every + Math.random() * 1.2;
      }
      st.hearts = st.hearts.filter((h) => env.time - h.t0 < h.dur);
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);
      for (const h of st.hearts) drawHeart(c, st, h, (env.time - h.t0) / h.dur, env.time);
      c.globalAlpha = 1;
      c.restore();
    },

    pointer(env) {
      const st = env.state;
      st.hearts.push({
        t0: env.time,
        dur: CLICK.dur,
        size: CLICK.size,
        rise: CLICK.rise,
        alpha: 0.85,
        dx: 0,
      });
      st.nextHeart = Math.max(st.nextHeart, env.time + CLICK.dur * 0.8); // let the big heart have the air
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
