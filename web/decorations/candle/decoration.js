/*
 * Mum / Candle
 *
 * A tall red candle in a polished brass chamberstick with a ring handle,
 * set in a nest of pine sprigs with red berries and a pinecone. Wax has run
 * down its sides and pooled on top.
 *
 * Idle:   the flame flickers in a warm halo; now and then a fresh drop of
 *         wax runs slowly down the side.
 * Click:  the flame bends as if blown, goes out — the wick glows and a thin
 *         curl of smoke rises — then it lights again.
 *
 * Candle, chamberstick and pine are drawn once on the static canvas; the
 * flame, halo, running drops and smoke are drawn live from sprites.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 190;
  const H = 286;
  const CANDLE = { x: 95, w: 26, top: 92, bottom: 218 };
  const WICK = { x: 95.5, y: 84 }; // tip of the wick
  const DISH = { x: 95, y: 236, rx: 54, ry: 12, depth: 6 };
  const BLOW = { out: 0.45, dark: 2.6, relight: 0.6 }; // seconds
  const PINE = ['#0d2619', '#143823', '#1d4a2f', '#2a6040', '#3f7a4f', '#5f9663'];
  const WAX = ['#4e0610', '#8e0f20', '#c41a2c', '#e8505e'];
  const DRIPS = [
    // [x on the rim, length] — wax that has already run
    [CANDLE.x - 11, 34],
    [CANDLE.x + 2, 52],
    [CANDLE.x + 10, 20],
  ];

  /* ---------------- brass ---------------- */

  function brass(c, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#6b4e1f');
    g.addColorStop(0.28, '#fff1c2');
    g.addColorStop(0.5, '#d8b26a');
    g.addColorStop(0.8, '#9a7432');
    g.addColorStop(1, '#5d4219');
    return g;
  }

  function paintChamberstick(c) {
    const { x, y, rx, ry, depth } = DISH;
    // the dish: its rim's side, then its top
    c.fillStyle = brass(c, x - rx, 0, x + rx, 0);
    c.beginPath();
    c.ellipse(x, y + depth, rx, ry, 0, 0, Math.PI);
    c.lineTo(x - rx, y);
    c.ellipse(x, y, rx, ry, 0, Math.PI, 0, true);
    c.closePath();
    c.fill();
    c.fillStyle = brass(c, x - rx, y - ry, x + rx * 0.6, y + ry);
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
    // the hollow of the dish
    const hollow = c.createRadialGradient(x - 10, y - 2, 4, x, y, rx * 0.85);
    hollow.addColorStop(0, '#f5d98e');
    hollow.addColorStop(0.7, '#b48a3e');
    hollow.addColorStop(1, '#7a5a1c');
    c.fillStyle = hollow;
    c.beginPath();
    c.ellipse(x, y + 1, rx * 0.84, ry * 0.72, 0, 0, Math.PI * 2);
    c.fill();

    // ring handle on the right
    c.strokeStyle = brass(c, x + rx - 4, 0, x + rx + 22, 0);
    c.lineWidth = 4.5;
    c.beginPath();
    c.ellipse(x + rx + 6, y - 9, 10, 11, -0.2, Math.PI * 0.62, Math.PI * 2.38);
    c.stroke();
    c.fillStyle = brass(c, x + rx - 4, y - 24, x + rx + 8, y - 18);
    c.beginPath();
    c.ellipse(x + rx + 4, y - 20, 7, 2.6, -0.2, 0, Math.PI * 2);
    c.fill();

    // socket the candle stands in
    const sx = CANDLE.x;
    const sw = CANDLE.w / 2 + 6;
    c.fillStyle = brass(c, sx - sw, 0, sx + sw, 0);
    c.beginPath();
    c.moveTo(sx - sw, CANDLE.bottom);
    c.bezierCurveTo(sx - sw, y - 4, sx - sw - 6, y - 2, sx - sw - 8, y);
    c.lineTo(sx + sw + 8, y);
    c.bezierCurveTo(sx + sw + 6, y - 2, sx + sw, y - 4, sx + sw, CANDLE.bottom);
    c.closePath();
    c.fill();
    c.fillStyle = brass(c, sx - sw, CANDLE.bottom - 4, sx + sw, CANDLE.bottom + 4);
    c.beginPath();
    c.ellipse(sx, CANDLE.bottom, sw + 1.5, 4.5, 0, 0, Math.PI * 2);
    c.fill();
  }

  /* ---------------- candle ---------------- */

  function paintCandle(env, c) {
    const { x, w, top, bottom } = CANDLE;
    const l = x - w / 2;
    const r = x + w / 2;
    // body: rounded by the light, warmed near the top by the flame
    const body = c.createLinearGradient(l, 0, r, 0);
    body.addColorStop(0, WAX[1]);
    body.addColorStop(0.3, WAX[3]);
    body.addColorStop(0.55, WAX[2]);
    body.addColorStop(1, WAX[0]);
    c.fillStyle = body;
    c.fillRect(l, top, w, bottom - top);
    const warm = c.createLinearGradient(0, top, 0, top + 50);
    warm.addColorStop(0, 'rgba(255, 170, 120, 0.45)');
    warm.addColorStop(1, 'rgba(255, 170, 120, 0)');
    c.fillStyle = warm;
    c.fillRect(l, top, w, 50);

    // drips that have run and set
    for (const [dx, len] of DRIPS) drip(c, dx, top + 2, len, 1);

    // the melted top: an uneven rim around a glossy pool
    c.fillStyle = WAX[2];
    c.beginPath();
    c.ellipse(x, top, w / 2, 4.5, 0, 0, Math.PI * 2);
    c.fill();
    // the rim, softened and uneven where the wax has slumped
    c.fillStyle = '#d6303f';
    for (const [i, r] of [
      [0.5, 2],
      [1.7, 1.4],
      [3.1, 1.8],
      [4.4, 1.2],
      [5.4, 1.6],
    ]) {
      const a = Math.PI + (i / 6) * Math.PI;
      c.beginPath();
      c.ellipse(
        x + Math.cos(a) * (w / 2 - 1.5),
        top + Math.sin(a) * 3.5 - 0.3,
        r * 1.6,
        r,
        0,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    const pool = c.createRadialGradient(x - 3, top - 1, 0.5, x, top, w / 2);
    pool.addColorStop(0, '#ff8a90');
    pool.addColorStop(0.5, '#d2283a');
    pool.addColorStop(1, '#8e0f20');
    c.fillStyle = pool;
    c.beginPath();
    c.ellipse(x, top + 0.5, w / 2 - 3.5, 2.8, 0, 0, Math.PI * 2);
    c.fill();

    // wick
    c.strokeStyle = '#2a1a12';
    c.lineWidth = 1.6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, top);
    c.quadraticCurveTo(x - 0.5, top - 4, WICK.x, WICK.y);
    c.stroke();
  }

  /** A run of wax from the rim at x, down `len`, with a round drop at its end. */
  function drip(c, x, y, len, alpha) {
    const g = c.createLinearGradient(x - 3, 0, x + 3, 0);
    g.addColorStop(0, `rgba(150, 16, 32, ${alpha})`);
    g.addColorStop(0.4, `rgba(214, 52, 66, ${alpha})`);
    g.addColorStop(1, `rgba(110, 10, 24, ${alpha})`);
    c.fillStyle = g;
    c.beginPath();
    // a little wavy and thinning, like real wax, with a round drop at its end
    c.moveTo(x - 3.2, y);
    c.bezierCurveTo(x - 1.6, y + len * 0.3, x - 2.8, y + len * 0.6, x - 2, y + len);
    c.arc(x, y + len, 2.7, Math.PI, 0, true);
    c.bezierCurveTo(x + 2.4, y + len * 0.6, x + 1.4, y + len * 0.3, x + 3.2, y);
    c.closePath();
    c.fill();
  }

  /* ---------------- pine ---------------- */

  function tuft(c, rnd, x, y, dir, len, pass) {
    const lit = 0.5 + 0.5 * -Math.sin(dir);
    const tone = Math.min(
      PINE.length - 1,
      Math.max(0, Math.round(pass * 1.2 + lit * 2 + (rnd() - 0.5) * 1.4)),
    );
    c.strokeStyle = PINE[tone];
    c.lineWidth = pass === 0 ? 1.3 : 0.9;
    c.lineCap = 'round';
    const n = 6 + Math.floor(rnd() * 3);
    c.beginPath();
    for (let k = 0; k < n; k++) {
      const d = dir + (k / (n - 1) - 0.5) * 1.4;
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(d) * len, y + Math.sin(d) * len);
    }
    c.stroke();
  }

  /** Pine sprigs in a ring round the dish: `front` true draws the half nearer to us. */
  function paintPine(env, c, front) {
    const rnd = env.util.prng(front ? 5 : 6);
    const { x, y, rx, ry } = DISH;
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 0; i < 70; i++) {
        const a = rnd() * Math.PI * 2;
        const isFront = Math.sin(a) > 0.15;
        if (isFront !== front) continue;
        if (Math.cos(a) > 0.7 && Math.sin(a) < 0.4) continue; // keep the handle clear
        const rr = 1.08 + rnd() * 0.22;
        const px = x + Math.cos(a) * rx * rr;
        const py = y + 6 + Math.sin(a) * ry * rr * 1.6;
        const dir = Math.atan2(Math.sin(a) * 0.5, Math.cos(a)) + (rnd() - 0.5) * 1.2;
        tuft(c, rnd, px, py, dir, 9 + rnd() * 8, pass);
      }
    }
    if (!front) return;
    berries(env, c, x - 40, y + 18, 3);
    berries(env, c, x + 20, y + 22, 4);
    pinecone(c, x + 44, y + 16, 0.9, 18);
  }

  function berries(env, c, x, y, seed) {
    const rnd = env.util.prng(seed);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + rnd();
      const d = i ? 4.5 : 0;
      const bx = x + Math.cos(a) * d;
      const by = y + Math.sin(a) * d * 0.8;
      const r = 3 + rnd() * 0.6;
      const g = c.createRadialGradient(bx - r * 0.4, by - r * 0.4, 0.2, bx, by, r);
      g.addColorStop(0, '#ff5a63');
      g.addColorStop(0.45, '#c8102e');
      g.addColorStop(1, '#5e0612');
      c.fillStyle = g;
      c.beginPath();
      c.arc(bx, by, r, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255, 255, 255, 0.85)';
      c.beginPath();
      c.arc(bx - r * 0.38, by - r * 0.4, 0.8, 0, Math.PI * 2);
      c.fill();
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

  /* ---------------- sprites ---------------- */

  function sprite(env, w, h, paint) {
    const k = env.scale * env.DPR;
    const cv = env.util.canvas(w * k, h * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    paint(c);
    return cv;
  }

  /** The flame: 16 × 40, its base at (8, 36). */
  function flameSprite(env) {
    return sprite(env, 16, 40, (c) => {
      const shape = (s) => {
        c.beginPath();
        c.moveTo(8, 36 - 34 * s);
        c.bezierCurveTo(8 + 2 * s, 36 - 22 * s, 8 + 7 * s, 36 - 12 * s, 8 + 6 * s, 36 - 4 * s);
        c.bezierCurveTo(8 + 5 * s, 36 + 1, 8 - 5 * s, 36 + 1, 8 - 6 * s, 36 - 4 * s);
        c.bezierCurveTo(8 - 7 * s, 36 - 12 * s, 8 - 2 * s, 36 - 22 * s, 8, 36 - 34 * s);
        c.closePath();
      };
      const outer = c.createLinearGradient(0, 2, 0, 37);
      outer.addColorStop(0, 'rgba(255, 140, 40, 0.2)');
      outer.addColorStop(0.35, 'rgba(255, 170, 60, 0.95)');
      outer.addColorStop(0.8, 'rgba(255, 210, 120, 1)');
      outer.addColorStop(1, 'rgba(90, 120, 255, 0.85)');
      c.fillStyle = outer;
      shape(1);
      c.fill();
      const core = c.createLinearGradient(0, 14, 0, 36);
      core.addColorStop(0, 'rgba(255, 255, 230, 0)');
      core.addColorStop(0.4, 'rgba(255, 255, 235, 1)');
      core.addColorStop(1, 'rgba(255, 245, 200, 0.6)');
      c.fillStyle = core;
      shape(0.55);
      c.fill();
    });
  }

  function haloSprite(env) {
    return sprite(env, 120, 120, (c) => {
      const g = c.createRadialGradient(60, 60, 0, 60, 60, 60);
      g.addColorStop(0, 'rgba(255, 210, 130, 0.75)');
      g.addColorStop(0.25, 'rgba(255, 170, 80, 0.3)');
      g.addColorStop(1, 'rgba(255, 140, 50, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 120, 120);
    });
  }

  function smokeSprite(env) {
    return sprite(env, 20, 20, (c) => {
      const g = c.createRadialGradient(10, 10, 0, 10, 10, 10);
      g.addColorStop(0, 'rgba(225, 228, 235, 0.55)');
      g.addColorStop(0.6, 'rgba(170, 176, 190, 0.22)');
      g.addColorStop(1, 'rgba(150, 158, 175, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 20, 20);
    });
  }

  /** A drop of wax as a sprite, for the ones that run live: 8 × 64, from the top. */
  function dropSprite(env) {
    return sprite(env, 8, 64, (c) => drip(c, 4, 0, 58, 1));
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'candle',
    name: { tr: 'Mum', en: 'Candle' },
    description: {
      tr: 'Pirinç şamdanda çam dallı kırmızı mum; tıklayınca üflenmiş gibi söner, sonra yeniden yanar.',
      en: 'A red candle in a brass chamberstick among pine; click and it blows out, then lights again.',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.blow = -1;
      st.drops = [];
      st.nextDrop = 4 + Math.random() * 3;
      st.smoke = [];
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
      c.scale(1, 0.22);
      env.util.glow(c, DISH.x + 6, (DISH.y + DISH.depth + 6) / 0.22, DISH.rx * 1.5, 'rgba(0, 0, 0, 0.42)');
      c.restore();
      paintPine(env, c, false);
      paintChamberstick(c);
      paintCandle(env, c);
      paintPine(env, c, true);
      c.restore();
      st.flame = flameSprite(env);
      st.halo = haloSprite(env);
      st.puff = smokeSprite(env);
      st.drop = dropSprite(env);
    },

    update(env, dt) {
      const st = env.state;
      const total = BLOW.out + BLOW.dark + BLOW.relight;
      if (st.blow >= 0) {
        st.blow += dt;
        // smoke while it is out
        if (st.blow > BLOW.out * 0.6 && st.blow < BLOW.out + BLOW.dark - 0.4) {
          st.smokeClock = (st.smokeClock || 0) + dt;
          while (st.smokeClock > 0.07) {
            st.smokeClock -= 0.07;
            st.smoke.push({ x: 0, y: 0, r: 1.6, t: 0, life: 2.6, seed: Math.random() * 6 });
          }
        }
        if (st.blow >= total) st.blow = -1;
      }
      for (const p of st.smoke) {
        p.t += dt / p.life;
        p.y -= 22 * dt;
        p.x = Math.sin(p.t * 7 + p.seed * 0.2) * (2 + p.t * 12) + p.t * 8;
        p.r += 4 * dt;
      }
      st.smoke = st.smoke.filter((p) => p.t < 1);

      // now and then a fresh drop runs down the side, then sets and fades into the wax
      if (env.time > st.nextDrop) {
        const side = Math.random() < 0.5 ? -1 : 1;
        st.drops.push({
          x: CANDLE.x + side * (3 + Math.random() * 7),
          len: 0,
          max: 24 + Math.random() * 30,
          t: 0,
        });
        st.nextDrop = env.time + 7 + Math.random() * 6;
      }
      for (const d of st.drops) {
        d.t += dt;
        d.len = Math.min(d.max, d.len + dt * (6 - (d.len / d.max) * 5)); // slows as it cools
      }
      st.drops = st.drops.filter((d) => d.t < 16);
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      const t = env.time;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);

      // fresh drops of wax
      for (const d of st.drops) {
        c.globalAlpha = d.t > 12 ? 1 - (d.t - 12) / 4 : 1;
        c.save();
        c.beginPath();
        c.rect(d.x - 4, CANDLE.top, 8, d.len + 4);
        c.clip();
        c.drawImage(st.drop, d.x - 4, CANDLE.top + 2 - (58 - d.len), 8, 64);
        c.restore();
      }
      c.globalAlpha = 1;

      // flame strength and lean: blown over and out, dark, then lit again
      let k = 1;
      let lean = 0;
      if (st.blow >= 0) {
        const b = st.blow;
        if (b < BLOW.out) {
          const p = b / BLOW.out;
          lean = Math.sin(p * Math.PI * 0.5) * 0.9;
          k = 1 - p * p;
        } else if (b < BLOW.out + BLOW.dark) {
          k = 0;
        } else {
          const p = (b - BLOW.out - BLOW.dark) / BLOW.relight;
          k = p * (1.25 - 0.25 * p) * (1 + 0.2 * Math.sin(p * Math.PI)); // a little flare as it catches
        }
      }

      // the wick's ember while it is out
      if (st.blow >= BLOW.out * 0.7 && k < 0.3) {
        const since = st.blow - BLOW.out * 0.7;
        const ember = Math.max(0, 1 - since / 1.6);
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = ember;
        c.drawImage(st.halo, WICK.x - 5, WICK.y - 5, 10, 10);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
      }

      if (k > 0.01) {
        const flicker = 1 + 0.06 * Math.sin(t * 13.1) + 0.04 * Math.sin(t * 23.7) + 0.03 * Math.sin(t * 7.3);
        const sway = 0.05 * Math.sin(t * 2.3) + 0.03 * Math.sin(t * 5.1) + lean;
        // the halo
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = Math.min(1, k) * (0.75 + 0.25 * flicker - 0.2);
        const hr = 52 * Math.min(1.15, k) * flicker;
        c.drawImage(st.halo, WICK.x - hr, WICK.y - 10 - hr, hr * 2, hr * 2);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
        // the flame itself
        c.save();
        c.translate(WICK.x, WICK.y + 3);
        c.rotate(sway);
        c.scale(k * (1 - 0.04 * Math.sin(t * 11)), k * flicker);
        c.drawImage(st.flame, -8, -36, 16, 40);
        c.restore();
      }

      // smoke from the wick
      for (const p of st.smoke) {
        c.globalAlpha = Math.sin(p.t * Math.PI) * 0.8;
        c.drawImage(st.puff, WICK.x + p.x - p.r, WICK.y + p.y - p.r, p.r * 2, p.r * 2);
      }
      c.globalAlpha = 1;
      c.restore();
    },

    pointer(env) {
      const st = env.state;
      if (st.blow < 0) {
        st.blow = 0;
        st.smokeClock = 0;
      }
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
