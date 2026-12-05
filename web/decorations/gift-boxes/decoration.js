/*
 * Hediye Kutuları / Gift Boxes
 *
 * Three wrapped presents stacked up, seen from the front corner so front,
 * side and top all show: green paper with snowflakes and a red ribbon, red
 * paper with gold dots and a gold ribbon, and on top navy paper with silver
 * stars, a silver ribbon and a big bow. The paper's pattern wraps round
 * onto the side and top faces.
 *
 * Idle:   now and then the top present hops and wiggles, as if something
 *         inside wants out.
 * Click:  its lid pops off; golden light, sparkles and confetti burst out,
 *         the confetti tumbles down, and the lid settles back.
 *
 * The two lower presents are drawn once on the static canvas; the top one
 * and its lid are pre-rendered layers drawn live so they can move.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 210;
  const H = 250;
  const DEPTH = { x: 0.8, y: -0.45 }; // a unit of depth recedes up and to the right

  const BOXES = [
    { x: 26, y: 178, w: 120, h: 62, d: 36, paper: 'green' },
    { x: 44, y: 124, w: 92, h: 50, d: 28, paper: 'red' },
    { x: 62, y: 84, w: 62, h: 36, d: 22, paper: 'navy' }, // the one that opens
  ];
  const LID = 10; // lid height of the top present
  const POP = { dur: 2.6, height: 46 };
  const HOP = { dur: 0.55 };

  const PAPERS = {
    green: { base: '#1f7a4a', light: '#2f9a5e', ribbon: '#d81f34', ribbonLight: '#ff5a66', motif: 'flake' },
    red: { base: '#c41e34', light: '#e23a4c', ribbon: '#d8b26a', ribbonLight: '#fff1c2', motif: 'dot' },
    navy: { base: '#1b2e6b', light: '#2c47a0', ribbon: '#c9d3df', ribbonLight: '#ffffff', motif: 'star' },
  };
  const CONFETTI = ['#e2283c', '#f2b632', '#2f7fe0', '#2fae62', '#b04ad0', '#ff7aa8', '#ffffff'];

  /* ---------------- boxes ---------------- */

  /**
   * Paints `paint(c, w, h)` onto a parallelogram face: origin o, edge u
   * spans the local width w, edge v the local height h. Patterns drawn in
   * local coordinates come out skewed with the face.
   */
  function face(c, o, u, v, w, h, paint) {
    c.save();
    c.transform(u[0] / w, u[1] / w, v[0] / h, v[1] / h, o[0], o[1]);
    c.beginPath();
    c.rect(0, 0, w, h);
    c.clip();
    paint(c, w, h);
    c.restore();
  }

  function motif(c, kind, w, h, seed) {
    let n = seed;
    const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
    const step = kind === 'dot' ? 11 : 15;
    for (let y = 4, row = 0; y < h + step; y += step, row++) {
      for (let x = (row % 2) * (step / 2) + 3; x < w + step; x += step) {
        const jx = x + (rnd() - 0.5) * 2;
        const jy = y + (rnd() - 0.5) * 2;
        if (kind === 'dot') {
          c.fillStyle = '#f2cf7a';
          c.beginPath();
          c.arc(jx, jy, 2, 0, Math.PI * 2);
          c.fill();
        } else if (kind === 'flake') {
          c.strokeStyle = 'rgba(255, 255, 255, 0.85)';
          c.lineWidth = 0.9;
          c.beginPath();
          for (let i = 0; i < 3; i++) {
            const a = (i * Math.PI) / 3;
            c.moveTo(jx - Math.cos(a) * 3.6, jy - Math.sin(a) * 3.6);
            c.lineTo(jx + Math.cos(a) * 3.6, jy + Math.sin(a) * 3.6);
          }
          c.stroke();
        } else {
          c.fillStyle = 'rgba(220, 228, 240, 0.9)';
          c.beginPath();
          for (let i = 0; i < 10; i++) {
            const a = -Math.PI / 2 + (i * Math.PI) / 5;
            const r = i % 2 ? 1.2 : 3;
            c.lineTo(jx + Math.cos(a) * r, jy + Math.sin(a) * r);
          }
          c.closePath();
          c.fill();
        }
      }
    }
  }

  /** Paper with its pattern, a ribbon band across it, and the face's light. */
  function wrapped(paper, light, bands) {
    return (c, w, h) => {
      c.fillStyle = paper.base;
      c.fillRect(0, 0, w, h);
      motif(c, paper.motif, w, h, Math.round(w * 7 + h));
      for (const band of bands) {
        const [x, y, bw, bh] = band(w, h);
        c.fillStyle = paper.ribbon;
        c.fillRect(x, y, bw, bh);
        c.fillStyle = paper.ribbonLight;
        c.globalAlpha = 0.5;
        if (bw < bh) c.fillRect(x + bw * 0.18, y, bw * 0.18, bh);
        else c.fillRect(x, y + bh * 0.18, bw, bh * 0.18);
        c.globalAlpha = 1;
      }
      // the face's light: positive = lit, negative = shade
      c.fillStyle = light > 0 ? `rgba(255, 255, 255, ${light})` : `rgba(10, 10, 30, ${-light})`;
      c.fillRect(0, 0, w, h);
      // rounded light across the face: brighter at its top, deeper at its foot
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      g.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
      g.addColorStop(1, 'rgba(0, 0, 20, 0.28)');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      // and a soft sheen on the paper, towards the left
      const sheen = c.createLinearGradient(0, 0, w, 0);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(0.25, 'rgba(255, 255, 255, 0.1)');
      sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
      c.fillStyle = sheen;
      c.fillRect(0, 0, w, h);
    };
  }

  const vBand = (w, h) => [w / 2 - 6, 0, 12, h];
  const hBand = (w, h) => [0, h / 2 - 5, w, 10];

  /** A wrapped box: front, side and top. `withTop` false leaves the top to the lid. */
  function box(c, b, withTop = true) {
    const paper = PAPERS[b.paper];
    const dx = b.d * DEPTH.x;
    const dy = b.d * DEPTH.y;
    face(c, [b.x, b.y], [b.w, 0], [0, b.h], b.w, b.h, wrapped(paper, 0, [vBand]));
    face(c, [b.x + b.w, b.y], [dx, dy], [0, b.h], b.d, b.h, wrapped(paper, -0.28, [vBand]));
    if (withTop) {
      face(c, [b.x, b.y], [b.w, 0], [dx, dy], b.w, b.d, wrapped(paper, 0.16, [vBand, hBand]));
    }
    // crisp edges
    c.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(b.x, b.y);
    c.lineTo(b.x + b.w, b.y);
    c.lineTo(b.x + b.w + dx, b.y + dy);
    c.moveTo(b.x + b.w, b.y);
    c.lineTo(b.x + b.w, b.y + b.h);
    c.stroke();
  }

  /** Soft shade where a box sits on the one below. */
  function restShadow(env, c, below, above) {
    const dx = below.d * DEPTH.x;
    const dy = below.d * DEPTH.y;
    c.save();
    c.beginPath();
    c.moveTo(below.x, below.y);
    c.lineTo(below.x + below.w, below.y);
    c.lineTo(below.x + below.w + dx, below.y + dy);
    c.lineTo(below.x + dx, below.y + dy);
    c.closePath();
    c.clip();
    c.scale(1, 0.4);
    const cx = above.x + above.w / 2 + (above.d * DEPTH.x) / 2;
    env.util.glow(
      c,
      cx,
      (above.y + above.h + (above.d * DEPTH.y) / 2) / 0.4,
      above.w * 0.75,
      'rgba(0, 0, 0, 0.4)',
    );
    c.restore();
  }

  /** The lid of the top present, with its big bow, at rest. */
  function paintLid(c) {
    const b = BOXES[2];
    const paper = PAPERS[b.paper];
    const o = 2.5; // the lid is a little bigger than the box
    const lid = { x: b.x - o, y: b.y - 1, w: b.w + o * 2, h: LID, d: b.d + o };
    const dx = lid.d * DEPTH.x;
    const dy = lid.d * DEPTH.y;
    face(c, [lid.x, lid.y], [lid.w, 0], [0, lid.h], lid.w, lid.h, wrapped(paper, 0.04, [vBand]));
    face(c, [lid.x + lid.w, lid.y], [dx, dy], [0, lid.h], lid.d, lid.h, wrapped(paper, -0.24, [vBand]));
    face(c, [lid.x, lid.y], [lid.w, 0], [dx, dy], lid.w, lid.d, wrapped(paper, 0.18, [vBand, hBand]));
    // a shadow line under the lid's edge
    c.fillStyle = 'rgba(0, 0, 20, 0.35)';
    c.fillRect(lid.x + o, lid.y + lid.h, lid.w - o * 2, 2);
    bow(c, lid.x + lid.w / 2 + dx / 2, lid.y + dy / 2, paper);
  }

  function bow(c, x, y, paper) {
    const satin = (x0, y0, x1, y1) => {
      const g = c.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, '#8b97a8');
      g.addColorStop(0.45, paper.ribbonLight);
      g.addColorStop(0.6, paper.ribbon);
      g.addColorStop(1, '#6f7b8c');
      return g;
    };
    for (const side of [-1, 1]) {
      // tails
      c.fillStyle = satin(x, y, x + side * 18, y + 14);
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + side * 10, y + 4, x + side * 20, y + 12);
      c.lineTo(x + side * 16, y + 14);
      c.lineTo(x + side * 17, y + 9);
      c.quadraticCurveTo(x + side * 8, y + 5, x, y + 3);
      c.fill();
    }
    for (const [side, tilt] of [
      [-1, -0.25],
      [1, 0.25],
      [-0.4, -0.9],
      [0.4, 0.9],
    ]) {
      // loops
      c.save();
      c.translate(x, y - 2);
      c.rotate(tilt);
      c.fillStyle = satin(-10, -16, 10, 0);
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(side * 6, -22, side * 22, -18, side * 16, -4);
      c.bezierCurveTo(side * 12, 2, side * 4, 1, 0, 0);
      c.fill();
      c.fillStyle = 'rgba(40, 50, 70, 0.3)';
      c.beginPath();
      c.ellipse(side * 10, -9, 3.5, 2, tilt, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.fillStyle = satin(x - 5, y - 6, x + 5, y + 2);
    c.beginPath();
    c.arc(x, y - 2, 4.6, 0, Math.PI * 2);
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

  function burstSprite(env) {
    return sprite(env, 80, 80, (c) => {
      const g = c.createRadialGradient(40, 40, 0, 40, 40, 40);
      g.addColorStop(0, 'rgba(255, 246, 200, 1)');
      g.addColorStop(0.25, 'rgba(255, 210, 110, 0.8)');
      g.addColorStop(0.6, 'rgba(255, 170, 60, 0.25)');
      g.addColorStop(1, 'rgba(255, 150, 40, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 80, 80);
    });
  }

  function sparkleSprite(env) {
    return sprite(env, 20, 20, (c) => {
      const g = c.createRadialGradient(10, 10, 0, 10, 10, 6);
      g.addColorStop(0, 'rgba(255, 250, 220, 1)');
      g.addColorStop(1, 'rgba(255, 210, 120, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 20, 20);
      c.fillStyle = 'rgba(255, 240, 190, 0.95)';
      c.beginPath();
      c.moveTo(10, 0);
      c.quadraticCurveTo(11, 9, 20, 10);
      c.quadraticCurveTo(11, 11, 10, 20);
      c.quadraticCurveTo(9, 11, 0, 10);
      c.quadraticCurveTo(9, 9, 10, 0);
      c.fill();
    });
  }

  /* ---------------- decoration ---------------- */

  const TOP = BOXES[2];
  // the top present hops around the middle of its base
  const PIVOT = { x: TOP.x + TOP.w / 2, y: TOP.y + TOP.h };
  // where the lid pops from: the middle of its top face
  const MOUTH = { x: TOP.x + TOP.w / 2 + (TOP.d * DEPTH.x) / 2, y: TOP.y + (TOP.d * DEPTH.y) / 2 };
  const GROUND = 244;

  DD.registerDecoration({
    id: 'gift-boxes',
    name: { tr: 'Hediye Kutuları', en: 'Gift Boxes' },
    description: {
      tr: 'Üst üste üç renkli hediye kutusu; tıklayınca en üstteki açılır, altın pırıltı ve konfeti saçılır.',
      en: 'Three colourful presents in a stack; click and the top one pops open in gold and confetti.',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.pop = -1;
      st.hop = -1;
      st.nextHop = 2 + Math.random() * 2;
      st.confetti = [];
      st.sparkles = [];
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
      env.util.glow(c, 104, 242 / 0.2, 100, 'rgba(0, 0, 0, 0.42)');
      c.restore();
      box(c, BOXES[0]);
      restShadow(env, c, BOXES[0], BOXES[1]);
      box(c, BOXES[1]);
      restShadow(env, c, BOXES[1], BOXES[2]);
      c.restore();

      st.top = sprite(env, W, H, (lc) => {
        box(lc, TOP, false);
        // inside: dark, seen when the lid is off
        const dx = TOP.d * DEPTH.x;
        const dy = TOP.d * DEPTH.y;
        lc.fillStyle = '#0f1a3e';
        lc.beginPath();
        lc.moveTo(TOP.x, TOP.y);
        lc.lineTo(TOP.x + TOP.w, TOP.y);
        lc.lineTo(TOP.x + TOP.w + dx, TOP.y + dy);
        lc.lineTo(TOP.x + dx, TOP.y + dy);
        lc.closePath();
        lc.fill();
      });
      st.lid = sprite(env, W, H, paintLid);
      st.burst = burstSprite(env);
      st.sparkle = sparkleSprite(env);
    },

    update(env, dt) {
      const st = env.state;
      if (st.pop >= 0) {
        st.pop += dt / POP.dur;
        if (st.pop >= 1) st.pop = -1;
      }
      if (st.hop < 0 && st.pop < 0 && env.time > st.nextHop) {
        st.hop = 0;
        st.nextHop = env.time + 3 + Math.random() * 3.5;
      }
      if (st.hop >= 0) {
        st.hop += dt / HOP.dur;
        if (st.hop >= 1) st.hop = -1;
      }
      for (const p of st.confetti) {
        if (p.y < GROUND) {
          p.vy += 240 * dt;
          p.vx *= Math.exp(-1.6 * dt);
          p.vy = Math.min(p.vy, 70); // paper flutters down slowly
          p.x += (p.vx + Math.sin(env.time * 4 + p.seed) * 14) * dt;
          p.y += p.vy * dt;
          p.spin += p.rate * dt;
        } else {
          p.y = GROUND - Math.random() * 0.01;
          p.rest += dt; // settled in the snow, then fades
        }
        p.life -= dt;
      }
      st.confetti = st.confetti.filter((p) => p.life > 0 && p.rest < 1.2);
      for (const p of st.sparkles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 30 * dt;
        p.t += dt / p.lifeT;
      }
      st.sparkles = st.sparkles.filter((p) => p.t < 1);
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);

      // the top present: a hop and a wiggle now and then
      let lift = 0;
      let tilt = 0;
      if (st.hop >= 0) {
        const p = st.hop;
        lift = Math.sin(p * Math.PI) * 5;
        tilt = Math.sin(p * Math.PI * 4) * 0.05 * (1 - p);
      }
      // the lid: up, a tumble, then back down
      let lidUp = 0;
      let lidTilt = 0;
      let open = 0;
      if (st.pop >= 0) {
        const p = st.pop;
        const up = p < 0.12 ? p / 0.12 : p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
        const e = up * up * (3 - 2 * up);
        lidUp = e * POP.height + (p > 0.12 && p < 0.7 ? Math.sin((p - 0.12) * 10) * 3 : 0);
        lidTilt = e * -0.35;
        open = e;
      }

      c.save();
      c.translate(PIVOT.x, PIVOT.y - lift);
      c.rotate(tilt);
      c.translate(-PIVOT.x, -PIVOT.y);
      c.drawImage(st.top, 0, 0, W, H);

      // golden light from inside, while it is open
      if (open > 0.02) {
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = open;
        const r = 30 + open * 22;
        c.drawImage(st.burst, MOUTH.x - r, MOUTH.y - r * 1.1, r * 2, r * 2);
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = 1;
      }

      c.translate(MOUTH.x, MOUTH.y - lidUp);
      c.rotate(lidTilt);
      c.translate(-MOUTH.x, -MOUTH.y);
      c.drawImage(st.lid, 0, 0, W, H);
      c.restore();

      c.globalCompositeOperation = 'lighter';
      for (const p of st.sparkles) {
        const k = Math.sin(p.t * Math.PI);
        c.globalAlpha = k;
        const r = p.r * (0.6 + 0.4 * k);
        c.drawImage(st.sparkle, p.x - r, p.y - r, r * 2, r * 2);
      }
      c.globalCompositeOperation = 'source-over';

      for (const p of st.confetti) {
        c.globalAlpha = Math.min(1, p.life * 2, 1.2 - p.rest);
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.spin);
        c.scale(Math.cos(p.spin * 1.7), 1); // flips as it tumbles
        c.fillStyle = p.color;
        c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        c.restore();
      }
      c.globalAlpha = 1;
      c.restore();
    },

    pointer(env) {
      const st = env.state;
      st.pop = 0;
      st.hop = -1;
      for (let i = 0; i < 70; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
        const v = 120 + Math.random() * 150;
        st.confetti.push({
          x: MOUTH.x + (Math.random() - 0.5) * 20,
          y: MOUTH.y,
          vx: Math.cos(a) * v * 0.7,
          vy: Math.sin(a) * v,
          spin: Math.random() * 6,
          rate: (Math.random() - 0.5) * 14,
          w: 3 + Math.random() * 2.5,
          h: 2 + Math.random() * 1.5,
          color: CONFETTI[i % CONFETTI.length],
          seed: Math.random() * 10,
          life: 4 + Math.random() * 1.5,
          rest: 0,
        });
      }
      for (let i = 0; i < 18; i++) {
        st.sparkles.push({
          x: MOUTH.x + (Math.random() - 0.5) * 30,
          y: MOUTH.y - Math.random() * 10,
          vx: (Math.random() - 0.5) * 40,
          vy: -30 - Math.random() * 50,
          r: 4 + Math.random() * 5,
          lifeT: 0.9 + Math.random() * 0.9,
          t: 0,
        });
      }
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
