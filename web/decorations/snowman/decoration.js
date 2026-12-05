/*
 * Kardan Adam / Snowman
 *
 * A snowman in a red knitted bobble hat and a green knitted scarf, with coal
 * eyes, a carrot nose, twig arms and a straw broom leaning by his side.
 *
 * Idle:   the end of his scarf flutters in the wind; he blinks now and then.
 * Click:  he smiles, his cheeks flush, and a handful of snow falls on him.
 *
 * Body, hat, broom and the scarf's knot are drawn once on the static canvas;
 * the face and the scarf's loose end are drawn live.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 220;
  const H = 290;
  const X = 92; // the snowman's middle
  const BALLS = [
    { y: 226, r: 56 }, // bottom
    { y: 150, r: 40 }, // middle
    { y: 94, r: 30 }, // head
  ];
  const HEAD = BALLS[2];
  const SMILE = { dur: 2.6 };

  const SNOW = { light: '#ffffff', mid: '#eef3f8', shade: '#b8c9dd', deep: '#8fa6c2' };
  const KNIT_GREEN = ['#1f5a3a', '#2f7a4f', '#3f9161'];
  const KNIT_RED = ['#7d1220', '#b3192c', '#d63a48'];
  const CREAM = '#f3ead6';

  /* ---------------- body ---------------- */

  function snowBall(env, c, x, y, r, seed) {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.05);
    g.addColorStop(0, SNOW.light);
    g.addColorStop(0.5, SNOW.mid);
    g.addColorStop(0.85, SNOW.shade);
    g.addColorStop(1, SNOW.deep);
    c.fillStyle = g;
    c.beginPath();
    // a little lumpy, like packed snow
    const rnd = env.util.prng(seed);
    const bumps = Array.from({ length: 9 }, () => rnd());
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      let k = 1;
      for (let j = 0; j < bumps.length; j++) k += Math.sin(a * (j + 2) + bumps[j] * 6) * 0.006;
      const px = x + Math.cos(a) * r * k;
      const py = y + Math.sin(a) * r * k;
      if (i) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    c.closePath();
    c.fill();
    // glints of light on the lit side
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (1.05 + rnd() * 0.7);
      const d = r * (0.35 + rnd() * 0.6);
      c.fillStyle = `rgba(255, 255, 255, ${0.5 + rnd() * 0.5})`;
      c.beginPath();
      c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.5 + rnd() * 0.7, 0, Math.PI * 2);
      c.fill();
    }
    // texture: faint cool specks all over
    for (let i = 0; i < 40; i++) {
      const a = rnd() * Math.PI * 2;
      const d = r * Math.sqrt(rnd()) * 0.92;
      c.fillStyle = 'rgba(120, 145, 180, 0.18)';
      c.beginPath();
      c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.6 + rnd() * 0.8, 0, Math.PI * 2);
      c.fill();
    }
  }

  /** Shadow where a ball rests on the one below it. */
  function contact(c, x, y, w) {
    c.save();
    c.scale(1, 0.3);
    const g = c.createRadialGradient(x, y / 0.3, 0, x, y / 0.3, w);
    g.addColorStop(0, 'rgba(90, 115, 150, 0.45)');
    g.addColorStop(1, 'rgba(90, 115, 150, 0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y / 0.3, w, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function coal(c, x, y, r) {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, '#5a5a62');
    g.addColorStop(0.5, '#25252b');
    g.addColorStop(1, '#0c0c10');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, y, r, r * 0.9, 0.3, 0, Math.PI * 2);
    c.fill();
  }

  function twig(c, x0, y0, x1, y1, side) {
    c.strokeStyle = '#4a3121';
    c.lineCap = 'round';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 6, x1, y1);
    c.stroke();
    c.lineWidth = 1.8;
    // fingers and a side shoot
    const ang = Math.atan2(y1 - y0, x1 - x0);
    for (const d of [-0.6, 0.1, 0.7]) {
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x1 + Math.cos(ang + d) * 9, y1 + Math.sin(ang + d) * 9);
      c.stroke();
    }
    const mx = x0 + (x1 - x0) * 0.55;
    const my = y0 + (y1 - y0) * 0.55 - 4;
    c.beginPath();
    c.moveTo(mx, my);
    c.lineTo(mx + Math.cos(ang - side * 0.9) * 12, my + Math.sin(ang - side * 0.9) * 12);
    c.stroke();
  }

  function broom(env, c) {
    const rnd = env.util.prng(17);
    const base = { x: 166, y: 276 };
    const top = { x: 186, y: 112 };
    // handle
    const g = c.createLinearGradient(base.x - 3, 0, base.x + 3, 0);
    g.addColorStop(0, '#5b3a22');
    g.addColorStop(0.5, '#a87447');
    g.addColorStop(1, '#4a2e1a');
    c.strokeStyle = g;
    c.lineWidth = 4.5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(base.x, base.y - 30);
    c.lineTo(top.x, top.y);
    c.stroke();
    // straw head: a fan of bristles, tied twice
    const ang = Math.atan2(top.y - base.y, top.x - base.x);
    const along = [Math.cos(ang), Math.sin(ang)];
    const across = [-along[1], along[0]];
    const tie = [base.x + along[0] * 30, base.y + along[1] * 30];
    for (let i = 0; i < 70; i++) {
      const t = rnd() * 2 - 1;
      const spread = 15;
      const ex = base.x + across[0] * t * spread + (rnd() - 0.5) * 3;
      const ey = base.y + across[1] * t * spread + (rnd() - 0.5) * 2;
      c.strokeStyle = ['#c99a4b', '#e0b766', '#a77a35', '#d9ad5c'][Math.floor(rnd() * 4)];
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(tie[0] + across[0] * t * 4, tie[1] + across[1] * t * 4);
      c.quadraticCurveTo(tie[0] + across[0] * t * 9 - along[0] * 14, tie[1] - along[1] * 14, ex, ey);
      c.stroke();
    }
    c.strokeStyle = '#7d1220';
    c.lineWidth = 2.4;
    for (const d of [0, 6]) {
      c.beginPath();
      c.moveTo(tie[0] - across[0] * 5 - along[0] * d, tie[1] - across[1] * 5 - along[1] * d);
      c.lineTo(tie[0] + across[0] * 5 - along[0] * d, tie[1] + across[1] * 5 - along[1] * d);
      c.stroke();
    }
  }

  /* ---------------- knitwear ---------------- */

  /** Knit texture: little V stitches in rows. */
  function stitches(c, x0, y0, w, h, color) {
    c.strokeStyle = color;
    c.lineWidth = 0.8;
    c.beginPath();
    for (let y = y0 + 2; y < y0 + h; y += 3.4) {
      for (let x = x0 + 1; x < x0 + w; x += 3) {
        c.moveTo(x, y);
        c.lineTo(x + 1.5, y + 2);
        c.lineTo(x + 3, y);
      }
    }
    c.stroke();
  }

  function hat(c) {
    const cx = X + 2;
    const cuffY = HEAD.y - HEAD.r * 0.62;
    // dome
    c.save();
    c.beginPath();
    c.moveTo(cx - 30, cuffY + 2);
    c.bezierCurveTo(cx - 32, cuffY - 34, cx + 30, cuffY - 38, cx + 30, cuffY + 2);
    c.closePath();
    const g = c.createLinearGradient(cx - 30, cuffY - 30, cx + 30, cuffY);
    g.addColorStop(0, KNIT_RED[2]);
    g.addColorStop(0.55, KNIT_RED[1]);
    g.addColorStop(1, KNIT_RED[0]);
    c.fillStyle = g;
    c.fill();
    c.clip();
    stitches(c, cx - 32, cuffY - 36, 64, 40, 'rgba(60, 0, 10, 0.35)');
    // a cream band of pattern
    c.fillStyle = CREAM;
    c.fillRect(cx - 32, cuffY - 14, 64, 4);
    c.fillStyle = KNIT_RED[1];
    for (let x = cx - 32; x < cx + 32; x += 6) {
      c.beginPath();
      c.moveTo(x, cuffY - 14);
      c.lineTo(x + 3, cuffY - 11);
      c.lineTo(x + 6, cuffY - 14);
      c.fill();
    }
    c.restore();
    // ribbed cuff
    c.save();
    c.beginPath();
    c.roundRect(cx - 32, cuffY - 2, 64, 11, 5);
    const cg = c.createLinearGradient(0, cuffY - 2, 0, cuffY + 9);
    cg.addColorStop(0, KNIT_RED[1]);
    cg.addColorStop(1, KNIT_RED[0]);
    c.fillStyle = cg;
    c.fill();
    c.clip();
    c.strokeStyle = 'rgba(40, 0, 8, 0.4)';
    c.lineWidth = 1;
    for (let x = cx - 31; x < cx + 32; x += 3) {
      c.beginPath();
      c.moveTo(x, cuffY - 2);
      c.lineTo(x, cuffY + 9);
      c.stroke();
    }
    c.restore();
    // bobble
    const px = cx + 3;
    const py = cuffY - 33;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const d = 5.5;
      c.fillStyle = i % 3 ? '#efe4cc' : '#d8ccb0';
      c.beginPath();
      c.arc(px + Math.cos(a) * d, py + Math.sin(a) * d, 4, 0, Math.PI * 2);
      c.fill();
    }
    const bg = c.createRadialGradient(px - 3, py - 3, 1, px, py, 9);
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(1, '#e6dac0');
    c.fillStyle = bg;
    c.beginPath();
    c.arc(px, py, 7, 0, Math.PI * 2);
    c.fill();
  }

  /** The scarf around the neck; the loose end is drawn live. */
  function scarfKnot(c) {
    const y = HEAD.y + HEAD.r + 1;
    c.save();
    c.beginPath();
    c.ellipse(X, y, 36, 11, 0, 0, Math.PI * 2);
    const g = c.createLinearGradient(0, y - 11, 0, y + 11);
    g.addColorStop(0, KNIT_GREEN[2]);
    g.addColorStop(0.6, KNIT_GREEN[1]);
    g.addColorStop(1, KNIT_GREEN[0]);
    c.fillStyle = g;
    c.fill();
    c.clip();
    stitches(c, X - 38, y - 12, 76, 24, 'rgba(10, 40, 20, 0.35)');
    c.restore();
    // the knot, at the front left
    c.fillStyle = KNIT_GREEN[1];
    c.beginPath();
    c.roundRect(X - 26, y - 4, 16, 15, 5);
    c.fill();
    c.strokeStyle = 'rgba(10, 40, 20, 0.4)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(X - 22, y - 2);
    c.lineTo(X - 22, y + 9);
    c.moveTo(X - 14, y - 2);
    c.lineTo(X - 14, y + 9);
    c.stroke();
    return [X - 18, y + 8];
  }

  /* ---------------- live parts ---------------- */

  /** The loose end of the scarf, fluttering. Flat fills only. */
  function scarfTail(c, from, time) {
    const N = 7;
    const len = 58;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const wave = Math.sin(time * 3.1 - t * 3.2) * 6 * t + Math.sin(time * 5.3 - t * 5) * 2 * t;
      pts.push([from[0] - t * 16 - t * t * 6 + wave, from[1] + t * len - Math.abs(wave) * 0.3]);
    }
    const half = 7;
    for (let i = 0; i < N; i++) {
      const [x0, y0] = pts[i];
      const [x1, y1] = pts[i + 1];
      const w0 = half;
      const w1 = half;
      // stripes: green with two cream bands near the end
      c.fillStyle = i === 4 || i === 6 ? CREAM : i % 2 ? KNIT_GREEN[1] : KNIT_GREEN[2];
      c.beginPath();
      c.moveTo(x0 - w0, y0);
      c.lineTo(x0 + w0, y0);
      c.lineTo(x1 + w1, y1 + 0.6);
      c.lineTo(x1 - w1, y1 + 0.6);
      c.closePath();
      c.fill();
    }
    // a shadow down one side, then the fringe
    c.fillStyle = 'rgba(8, 35, 20, 0.35)';
    c.beginPath();
    c.moveTo(pts[0][0] + half - 2.5, pts[0][1]);
    for (const [x, y] of pts) c.lineTo(x + half, y);
    for (let i = pts.length - 1; i >= 0; i--) c.lineTo(pts[i][0] + half - 2.5, pts[i][1]);
    c.fill();
    const [ex, ey] = pts[N];
    c.strokeStyle = KNIT_GREEN[1];
    c.lineWidth = 1.3;
    c.beginPath();
    for (let k = -3; k <= 3; k++) {
      const fx = ex + k * 2.2;
      c.moveTo(fx, ey);
      c.lineTo(fx + Math.sin(time * 4 + k) * 1.5, ey + 6);
    }
    c.stroke();
  }

  function face(c, st) {
    const smile = st.smileK; // 0..1
    const ex = 10;
    const ey = HEAD.y - 8;
    // cheeks flush when he smiles
    if (smile > 0.01) {
      c.globalAlpha = 0.55 * smile;
      c.drawImage(st.blush, X - ex - 13, ey + 5, 14, 9);
      c.drawImage(st.blush, X + ex + 1, ey + 5, 14, 9);
      c.globalAlpha = 1;
    }
    // eyes: coal, squashed by a blink, curved into arcs by a smile
    for (const side of [-1, 1]) {
      const x = X + side * ex;
      if (smile > 0.5) {
        c.strokeStyle = '#141418';
        c.lineWidth = 2.6;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(x, ey + 2, 3.6, Math.PI * 1.1, Math.PI * 1.9);
        c.stroke();
      } else {
        const open = Math.max(0.12, 1 - st.blinkK);
        c.drawImage(st.eye, x - 4, ey - 4 * open, 8, 8 * open);
      }
    }
    // carrot nose
    c.drawImage(st.nose, X - 3, HEAD.y - 5, 28, 12);
    // mouth: coal dots on a curve that deepens into a smile
    const curve = 3 + smile * 5;
    for (let i = 0; i < 5; i++) {
      const t = (i - 2) / 2;
      const x = X + t * (11 + smile * 2);
      const y = HEAD.y + 9 + curve * (1 - t * t) - smile * 2;
      c.drawImage(st.dot, x - 2, y - 2, 4, 4);
    }
  }

  /* ---------------- sprites ---------------- */

  function sprite(env, w, h, paint) {
    const k = env.scale * env.DPR * 2; // small and sharp
    const cv = env.util.canvas(w * k, h * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    paint(c);
    return cv;
  }

  function flakeSprite(env) {
    return sprite(env, 8, 8, (c) => {
      const g = c.createRadialGradient(4, 4, 0, 4, 4, 4);
      g.addColorStop(0, 'rgba(255, 255, 255, 1)');
      g.addColorStop(0.45, 'rgba(240, 246, 255, 0.9)');
      g.addColorStop(0.75, 'rgba(170, 188, 210, 0.25)');
      g.addColorStop(1, 'rgba(170, 188, 210, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 8, 8);
    });
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'snowman',
    name: { tr: 'Kardan Adam', en: 'Snowman' },
    description: {
      tr: 'Ponponlu bereli, yeşil atkılı, süpürgeli kardan adam; tıklayınca gülümser, üstüne kar yağar.',
      en: 'A snowman in a bobble hat and green scarf, with his broom; click and he smiles under a flurry.',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.smile = -1;
      st.smileK = 0;
      st.blink = -1;
      st.blinkK = 0;
      st.nextBlink = 2 + Math.random() * 2;
      st.flakes = [];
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

      // snowdrift he stands in, with a soft shadow
      c.save();
      c.scale(1, 0.18);
      env.util.glow(c, X + 14, 282 / 0.18, 92, 'rgba(0, 0, 0, 0.32)');
      c.restore();
      const drift = c.createLinearGradient(0, 262, 0, 288);
      drift.addColorStop(0, '#ffffff');
      drift.addColorStop(1, '#c4d3e4');
      c.fillStyle = drift;
      c.beginPath();
      c.moveTo(18, 286);
      c.bezierCurveTo(30, 262, 70, 266, 92, 270);
      c.bezierCurveTo(120, 262, 168, 262, 196, 286);
      c.closePath();
      c.fill();

      twig(c, X - 34, 140, 22, 104, -1); // left arm, raised
      snowBall(env, c, X, BALLS[0].y, BALLS[0].r, 3);
      contact(c, X + 4, BALLS[0].y - BALLS[0].r + 6, 38);
      snowBall(env, c, X, BALLS[1].y, BALLS[1].r, 7);
      contact(c, X + 3, BALLS[1].y - BALLS[1].r + 5, 26);
      snowBall(env, c, X, HEAD.y, HEAD.r, 11);
      for (const [dy, r] of [
        [-14, 4.2],
        [2, 4.4],
        [18, 4.2],
      ]) {
        coal(c, X + 1, BALLS[1].y + dy, r);
      }
      broom(env, c);
      twig(c, X + 34, 142, 182, 150, 1); // right arm, holding the broom
      st.knotEnd = scarfKnot(c);
      hat(c);
      c.restore();

      st.eye = sprite(env, 8, 8, (lc) => coal(lc, 4, 4, 3.6));
      st.dot = sprite(env, 4, 4, (lc) => coal(lc, 2, 2, 1.8));
      st.nose = sprite(env, 28, 12, (lc) => {
        const g = lc.createLinearGradient(0, 2, 0, 10);
        g.addColorStop(0, '#ffa04a');
        g.addColorStop(0.5, '#f07a1c');
        g.addColorStop(1, '#b4500e');
        lc.fillStyle = g;
        lc.beginPath();
        lc.moveTo(2, 2);
        lc.quadraticCurveTo(14, 4, 27, 8);
        lc.quadraticCurveTo(14, 11, 2, 10);
        lc.quadraticCurveTo(0, 6, 2, 2);
        lc.fill();
        lc.strokeStyle = 'rgba(120, 50, 10, 0.5)';
        lc.lineWidth = 0.7;
        lc.beginPath();
        for (const x of [8, 13, 18]) {
          lc.moveTo(x, 4 + x * 0.06);
          lc.lineTo(x + 1.5, 9 - x * 0.05);
        }
        lc.stroke();
      });
      st.blush = sprite(env, 14, 9, (lc) => {
        lc.scale(1, 9 / 14);
        const g = lc.createRadialGradient(7, 7, 0, 7, 7, 7);
        g.addColorStop(0, 'rgba(255, 110, 130, 0.9)');
        g.addColorStop(1, 'rgba(255, 110, 130, 0)');
        lc.fillStyle = g;
        lc.fillRect(0, 0, 14, 14);
      });
      st.flake = flakeSprite(env);
    },

    update(env, dt) {
      const st = env.state;
      if (st.smile >= 0) {
        st.smile += dt / SMILE.dur;
        if (st.smile >= 1) st.smile = -1;
      }
      const target = st.smile >= 0 && st.smile < 0.85 ? 1 : 0;
      st.smileK += (target - st.smileK) * Math.min(1, dt * 7);

      if (st.blink < 0 && env.time > st.nextBlink && st.smile < 0) {
        st.blink = 0;
        st.nextBlink = env.time + 2.5 + Math.random() * 3.5;
      }
      if (st.blink >= 0) {
        st.blink += dt / 0.22;
        st.blinkK = Math.sin(Math.min(1, st.blink) * Math.PI);
        if (st.blink >= 1) {
          st.blink = -1;
          st.blinkK = 0;
        }
      }

      for (const f of st.flakes) {
        f.y += f.vy * dt;
        f.drift += dt * 1.4;
        f.x += Math.sin(f.drift) * 10 * dt;
        if (f.y > f.ground) f.t += dt / 0.6; // melt into the snow
      }
      st.flakes = st.flakes.filter((f) => f.t < 1);
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);
      scarfTail(c, st.knotEnd, env.time);
      face(c, st);
      for (const f of st.flakes) {
        c.globalAlpha = 1 - f.t;
        c.drawImage(st.flake, f.x - f.r, Math.min(f.y, f.ground) - f.r, f.r * 2, f.r * 2);
      }
      c.globalAlpha = 1;
      c.restore();
    },

    pointer(env) {
      const st = env.state;
      st.smile = 0;
      st.blink = -1;
      st.blinkK = 0;
      for (let i = 0; i < 34; i++) {
        st.flakes.push({
          x: X - 50 + Math.random() * 110,
          y: -10 - Math.random() * 60,
          vy: 55 + Math.random() * 45,
          drift: Math.random() * 6,
          r: 2 + Math.random() * 2.4,
          ground: 262 + Math.random() * 22,
          t: 0,
        });
      }
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
