/*
 * Çam Çelenk / Pine Wreath
 *
 * A round pine wreath with a red velvet bow on top, with pinecones, red
 * berries and small warm lights tucked into the needles.
 *
 * Idle:   the lights breathe one after another; snowflakes drift down and
 *         settle on top of the wreath, building a little cap of snow.
 * Click:  the wreath gives a shake on its ribbon; the snow on top tumbles
 *         off with a few pine needles.
 *
 * The wreath and ribbon are pre-rendered into one sprite, which is drawn
 * rotated around its hanging point for the shake. Lights and snow are drawn live.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 200;
  const H = 212;
  const RING = { x: 100, y: 116, inner: 46, outer: 84 };
  const TOP = RING.y - RING.outer; // top of the wreath, where the bow sits
  const PIVOT = { x: RING.x, y: TOP }; // the wreath shakes around its hanging point
  const MAX_SNOW = 90; // flakes resting on the wreath
  const SHAKE = { dur: 1.8, angle: 0.09 };

  const PINE = ['#0d2619', '#143823', '#1d4a2f', '#2a6040', '#3f7a4f', '#5f9663'];
  const FROST = '#c9ddd0';

  /* ---------------- painting the wreath ---------------- */

  function needles(env, c) {
    const rnd = env.util.prng(11);
    const { x: cx, y: cy, inner, outer } = RING;
    // three passes, back to front: dark depth first, lit tips last
    for (let pass = 0; pass < 3; pass++) {
      const count = [900, 800, 560][pass];
      for (let i = 0; i < count; i++) {
        const a = rnd() * Math.PI * 2;
        const spread = pass === 2 ? 0.75 : 1;
        const mid = (inner + outer) / 2;
        const r = mid + (rnd() * 2 - 1) * ((outer - inner) / 2) * spread;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        // tufts sweep clockwise around the ring, splayed a little outwards
        const dir = a + Math.PI / 2 + (rnd() - 0.5) * 0.9 + ((r - mid) / (outer - inner)) * 0.8;
        // light from the upper left
        const lit = 0.5 + 0.5 * (-Math.cos(a) * 0.6 - Math.sin(a) * 0.8);
        const tone = Math.min(
          PINE.length - 1,
          Math.max(0, Math.round(pass * 1.2 + lit * 2.4 - 0.4 + (rnd() - 0.5) * 1.4)),
        );
        c.strokeStyle = PINE[tone];
        c.lineWidth = pass === 0 ? 1.3 : 0.85;
        c.lineCap = 'round';
        const n = 5 + Math.floor(rnd() * 3);
        const len = 6 + rnd() * 6;
        c.beginPath();
        for (let k = 0; k < n; k++) {
          const d = dir + (k / (n - 1) - 0.5) * 1.4;
          c.moveTo(x, y);
          c.lineTo(x + Math.cos(d) * len, y + Math.sin(d) * len);
        }
        c.stroke();
        // a few frosted tips on the lit side
        if (pass === 2 && lit > 0.55 && rnd() < 0.35) {
          c.strokeStyle = FROST;
          c.globalAlpha = 0.55;
          c.lineWidth = 0.9;
          c.beginPath();
          const d = dir + (rnd() - 0.5) * 0.8;
          c.moveTo(x + Math.cos(d) * len * 0.55, y + Math.sin(d) * len * 0.55);
          c.lineTo(x + Math.cos(d) * len, y + Math.sin(d) * len);
          c.stroke();
          c.globalAlpha = 1;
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
    // overlapping scales, row by row from the tip
    const rows = 6;
    for (let r = 0; r < rows; r++) {
      const t = (r + 0.5) / rows;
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
        c.fillStyle = 'rgba(255, 236, 214, 0.35)';
        c.beginPath();
        c.arc(xx - 0.6, yy + 1.3, 0.7, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
  }

  function berries(env, c, x, y, n, seed) {
    const rnd = env.util.prng(seed);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd();
      const d = i === 0 ? 0 : 4 + rnd() * 2;
      const bx = x + Math.cos(a) * d;
      const by = y + Math.sin(a) * d;
      const r = 3 + rnd() * 0.8;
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

  function velvet(c, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#5c0815');
    g.addColorStop(0.3, '#a4122a');
    g.addColorStop(0.5, '#d42a42'); // velvet sheen
    g.addColorStop(0.7, '#9c1027');
    g.addColorStop(1, '#4f0712');
    return g;
  }

  /** The bow on top of the wreath. */
  function bow(c) {
    const x = RING.x;
    const y = TOP + 4;
    for (const side of [-1, 1]) {
      // tails
      c.fillStyle = velvet(c, x, y, x + side * 18, y + 40);
      c.beginPath();
      c.moveTo(x + side * 2, y + 2);
      c.bezierCurveTo(x + side * 12, y + 16, x + side * 8, y + 30, x + side * 16, y + 46);
      c.lineTo(x + side * 20, y + 39);
      c.lineTo(x + side * 25, y + 44);
      c.bezierCurveTo(x + side * 17, y + 28, x + side * 22, y + 14, x + side * 7, y);
      c.closePath();
      c.fill();
    }
    for (const side of [-1, 1]) {
      // loops
      c.fillStyle = velvet(c, x, y - 14, x + side * 30, y + 8);
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + side * 10, y - 22, x + side * 34, y - 20, x + side * 31, y - 2);
      c.bezierCurveTo(x + side * 29, y + 10, x + side * 11, y + 8, x, y);
      c.fill();
      c.fillStyle = 'rgba(40, 0, 8, 0.45)';
      c.beginPath();
      c.ellipse(x + side * 18, y - 5, 6, 3, side * -0.35, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(255, 170, 180, 0.35)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + side * 8, y - 10);
      c.quadraticCurveTo(x + side * 20, y - 17, x + side * 28, y - 10);
      c.stroke();
    }
    c.fillStyle = velvet(c, x - 7, y - 7, x + 7, y + 7);
    c.beginPath();
    c.roundRect(x - 6.5, y - 6.5, 13, 13, 4);
    c.fill();
  }

  /** Where the lights sit: around the middle of the ring, none under the ribbon. */
  function lightSpots(env) {
    const rnd = env.util.prng(5);
    const spots = [];
    const n = 15;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + 0.42 + (i / (n - 1)) * (Math.PI * 2 - 0.84) + (rnd() - 0.5) * 0.12;
      const r = (RING.inner + RING.outer) / 2 + (rnd() - 0.5) * 22;
      spots.push({ x: RING.x + Math.cos(a) * r, y: RING.y + Math.sin(a) * r, phase: i * 0.8 });
    }
    return spots;
  }

  function paintWreath(env, c, spots) {
    // soft shadow against the door, so it reads on light wallpapers too
    c.save();
    c.shadowColor = 'rgba(0, 0, 0, 0.45)';
    c.shadowBlur = 14;
    c.shadowOffsetY = 6;
    c.strokeStyle = '#123222';
    c.lineWidth = RING.outer - RING.inner - 6;
    c.beginPath();
    c.arc(RING.x, RING.y, (RING.inner + RING.outer) / 2, 0, Math.PI * 2);
    c.stroke();
    c.restore();

    needles(env, c);

    // the strip comes back over the needles at the top
    const top = TOP;
    const band = () => {
      c.beginPath();
      c.moveTo(RING.x - 7, top - 2);
      c.lineTo(RING.x + 7, top - 2);
      c.lineTo(RING.x + 8, top + 40);
      c.quadraticCurveTo(RING.x, top + 44, RING.x - 8, top + 40);
      c.closePath();
    };
    c.fillStyle = velvet(c, RING.x - 8, 0, RING.x + 8, 0);
    band();
    c.fill();
    // it curves round the ring: darker where it turns away at the bottom
    const wrap = c.createLinearGradient(0, top + 26, 0, top + 44);
    wrap.addColorStop(0, 'rgba(40, 0, 8, 0)');
    wrap.addColorStop(1, 'rgba(40, 0, 8, 0.6)');
    c.fillStyle = wrap;
    band();
    c.fill();
    c.strokeStyle = 'rgba(255, 170, 180, 0.3)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(RING.x - 3, top);
    c.lineTo(RING.x - 3, top + 34);
    c.stroke();

    // pinecones and berries: a cluster low on the left, a pair on the right
    const at = (deg, r) => [
      RING.x + Math.cos((deg * Math.PI) / 180) * r,
      RING.y + Math.sin((deg * Math.PI) / 180) * r,
    ];
    let p = at(118, 66);
    pinecone(c, p[0] - 6, p[1], 0.5, 22);
    pinecone(c, p[0] + 9, p[1] + 4, -0.3, 19);
    berries(env, c, p[0] + 2, p[1] - 10, 5, 3);
    p = at(35, 65);
    pinecone(c, p[0], p[1], -0.9, 18);
    berries(env, c, p[0] - 9, p[1] - 6, 4, 8);
    p = at(200, 64);
    berries(env, c, p[0], p[1], 3, 13);
    p = at(-25, 64);
    berries(env, c, p[0], p[1], 3, 21);
    p = at(80, 70);
    berries(env, c, p[0], p[1], 3, 34);

    // a thin wire and the bulb bases; the glow is drawn live
    for (const s of spots) {
      c.fillStyle = '#2b2418';
      c.beginPath();
      c.roundRect(s.x - 1.3, s.y + 0.6, 2.6, 2.6, 0.6);
      c.fill();
    }

    bow(c);
  }

  /* ---------------- sprites ---------------- */

  function bulbSprite(env) {
    const r = 12;
    const k = env.scale * env.DPR;
    const cv = env.util.canvas(r * 2 * k, r * 2 * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    const g = c.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, 'rgba(255, 246, 214, 1)');
    g.addColorStop(0.14, 'rgba(255, 220, 140, 1)');
    g.addColorStop(0.32, 'rgba(255, 180, 80, 0.5)');
    g.addColorStop(1, 'rgba(255, 150, 50, 0)');
    c.fillStyle = g;
    c.fillRect(0, 0, r * 2, r * 2);
    return cv;
  }

  function flakeSprite(env) {
    const r = 4;
    const k = env.scale * env.DPR;
    const cv = env.util.canvas(r * 2 * k, r * 2 * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    const g = c.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.45, 'rgba(240, 246, 255, 0.9)');
    g.addColorStop(0.7, 'rgba(150, 170, 195, 0.45)'); // a cool edge, so it shows on light wallpapers
    g.addColorStop(1, 'rgba(150, 170, 195, 0)');
    c.fillStyle = g;
    c.fillRect(0, 0, r * 2, r * 2);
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

  /* ---------------- snow on the wreath ---------------- */

  /** Height of the top of the wreath at x (wreath coordinates), or null. */
  function surface(x) {
    const dx = x - RING.x;
    const R = RING.outer - 4;
    if (Math.abs(dx) > R * 0.86) return null;
    return RING.y - Math.sqrt(R * R - dx * dx);
  }

  function spawnFlake(st, y) {
    st.falling.push({
      x: 10 + Math.random() * (W - 20),
      y,
      vy: 10 + Math.random() * 9,
      drift: Math.random() * Math.PI * 2,
      r: 1.4 + Math.random() * 1.4,
    });
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'pine-wreath',
    name: { tr: 'Çam Çelenk', en: 'Pine Wreath' },
    description: {
      tr: 'Kadife fiyonklu çam çelenk; üstüne kar birikir, tıklayınca silkelenir.',
      en: 'A pine wreath with a velvet bow; snow settles on top, and a click shakes it off.',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.spots = lightSpots(env);
      st.falling = [];
      st.resting = []; // flakes on the wreath, in wreath coordinates
      st.loose = []; // snow and needles tumbling off after a shake
      st.shake = -1;
      st.nextFlake = 0;
      for (let i = 0; i < 6; i++) spawnFlake(st, Math.random() * H);
    },

    resize(env) {
      const st = env.state;
      const s = env.scale;
      st.ox = (env.W - W * s) / 2;
      st.oy = env.H - H * s;
      st.wreath = layer(env, (c) => paintWreath(env, c, st.spots));
      st.bulb = bulbSprite(env);
      st.flake = flakeSprite(env);
    },

    update(env, dt) {
      const st = env.state;
      if (st.shake >= 0) {
        st.shake += dt / SHAKE.dur;
        if (st.shake >= 1) st.shake = -1;
      }
      const t = st.shake < 0 ? 0 : st.shake * SHAKE.dur;
      st.angle = st.shake < 0 ? 0 : SHAKE.angle * Math.exp(-t * 2.6) * Math.sin(t * 15);

      if (env.time > st.nextFlake) {
        spawnFlake(st, -6);
        st.nextFlake = env.time + 0.35 + Math.random() * 0.5;
      }
      const cos = Math.cos(-st.angle);
      const sin = Math.sin(-st.angle);
      for (const f of st.falling) {
        f.y += f.vy * dt;
        f.drift += dt * 1.3;
        f.x += Math.sin(f.drift) * 6 * dt;
        // into wreath coordinates, to see if it lands on top
        const lx = PIVOT.x + (f.x - PIVOT.x) * cos - (f.y - PIVOT.y) * sin;
        const ly = PIVOT.y + (f.x - PIVOT.x) * sin + (f.y - PIVOT.y) * cos;
        const top = surface(lx);
        if (st.shake < 0 && top !== null && ly >= top && ly < top + 6 && Math.abs(lx - RING.x) > 26) {
          st.resting.push({ x: lx, y: top + 1 + Math.random() * 2, r: f.r * 1.15, a: 0 });
          f.dead = true;
        } else if (f.y > H + 6) f.dead = true;
      }
      st.falling = st.falling.filter((f) => !f.dead);
      for (const r of st.resting) r.a = Math.min(1, r.a + dt * 3);
      if (st.resting.length > MAX_SNOW) st.resting.splice(0, st.resting.length - MAX_SNOW);

      for (const p of st.loose) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 160 * dt;
        p.vx *= Math.exp(-1.2 * dt);
        p.rot += p.spin * dt;
        p.t += dt / p.life;
      }
      st.loose = st.loose.filter((p) => p.t < 1 && p.y < H + 10);
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);

      for (const f of st.falling) {
        c.drawImage(st.flake, f.x - f.r * 1.6, f.y - f.r * 1.6, f.r * 3.2, f.r * 3.2);
      }

      c.save();
      c.translate(PIVOT.x, PIVOT.y);
      c.rotate(st.angle);
      c.translate(-PIVOT.x, -PIVOT.y);
      c.drawImage(st.wreath, 0, 0, W, H);
      c.globalCompositeOperation = 'lighter';
      for (const b of st.spots) {
        const k = 0.55 + 0.45 * Math.sin(env.time * 1.5 - b.phase);
        const r = 7 + 4 * k;
        c.globalAlpha = 0.5 + 0.5 * k;
        c.drawImage(st.bulb, b.x - r, b.y - r, r * 2, r * 2);
      }
      c.globalCompositeOperation = 'source-over';
      for (const r of st.resting) {
        c.globalAlpha = r.a;
        c.drawImage(st.flake, r.x - r.r * 1.6, r.y - r.r * 1.6, r.r * 3.2, r.r * 3.2);
      }
      c.globalAlpha = 1;
      c.restore();

      for (const p of st.loose) {
        c.globalAlpha = Math.min(1, (1 - p.t) * 2);
        if (p.needle) {
          c.save();
          c.translate(p.x, p.y);
          c.rotate(p.rot);
          c.strokeStyle = p.color;
          c.lineWidth = 1.2;
          c.beginPath();
          c.moveTo(-4, 0);
          c.lineTo(4, 0);
          c.stroke();
          c.restore();
        } else {
          c.drawImage(st.flake, p.x - p.r * 1.6, p.y - p.r * 1.6, p.r * 3.2, p.r * 3.2);
        }
      }
      c.globalAlpha = 1;
      c.restore();
    },

    pointer(env) {
      const st = env.state;
      st.shake = 0;
      // the snow on top tumbles off, with a few needles
      for (const r of st.resting) {
        st.loose.push({
          x: r.x,
          y: r.y,
          r: r.r,
          vx: (r.x - RING.x) * 0.9 + (Math.random() - 0.5) * 30,
          vy: -30 - Math.random() * 50,
          rot: 0,
          spin: 0,
          life: 1.2 + Math.random() * 0.6,
          t: 0,
        });
      }
      st.resting = [];
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * Math.PI * 2;
        const rr = RING.outer - 6;
        st.loose.push({
          needle: true,
          color: PINE[2 + Math.floor(Math.random() * 3)],
          x: RING.x + Math.cos(a) * rr,
          y: RING.y + Math.sin(a) * rr,
          vx: Math.cos(a) * 30,
          vy: -10 - Math.random() * 30,
          rot: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 12,
          life: 1.4 + Math.random() * 0.6,
          t: 0,
        });
      }
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
