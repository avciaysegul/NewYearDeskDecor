/*
 * Kristal Kar Tanesi / Crystal Snowflake
 *
 * A snowflake cut from ice-blue crystal, floating: six arms with branches,
 * every arm and the hexagon at its heart made of faceted planes, each
 * catching the light differently, with bright edges.
 *
 * Idle:   it sways and drifts a little; now and then the tip of an arm
 *         glints.
 * Click:  little snowflakes come tumbling down from round it.
 *
 * The crystal is pre-rendered once and drawn turned and drifting; glints
 * and snow are drawn live from sprites.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 230;
  const H = 240;
  const C = { x: 115, y: 112 };
  const R = 92; // arm length
  const LIGHT = [-0.5, -0.85]; // from the upper left

  /* ---------------- the crystal ---------------- */

  /**
   * A faceted blade from (x0, y0) to (x1, y1), `w` wide at its root: two long
   * facets meeting along a ridge, one lit and one in shade, with bright edges.
   */
  function blade(c, x0, y0, x1, y1, w) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const ux = (x1 - x0) / len;
    const uy = (y1 - y0) / len;
    const nx = -uy;
    const ny = ux;
    const shoulder = 0.78; // where it starts to come to a point
    const sx = x0 + (x1 - x0) * shoulder;
    const sy = y0 + (y1 - y0) * shoulder;
    for (const side of [-1, 1]) {
      const facing = side * (nx * LIGHT[0] + ny * LIGHT[1]);
      const k = 0.5 + 0.5 * facing;
      const g = c.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(
        0,
        `rgba(${Math.round(120 + 120 * k)}, ${Math.round(190 + 60 * k)}, 255, ${0.5 + 0.35 * k})`,
      );
      g.addColorStop(
        1,
        `rgba(${Math.round(150 + 100 * k)}, ${Math.round(205 + 50 * k)}, 255, ${0.45 + 0.4 * k})`,
      );
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x0 + nx * side * (w / 2), y0 + ny * side * (w / 2));
      c.lineTo(sx + nx * side * (w * 0.32), sy + ny * side * (w * 0.32));
      c.lineTo(x1, y1);
      c.closePath();
      c.fill();
    }
    // the ridge down its middle, and its outline
    c.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1, y1);
    c.stroke();
    c.strokeStyle = 'rgba(70, 130, 185, 0.55)';
    c.lineWidth = 0.6;
    c.beginPath();
    c.moveTo(x0 + nx * (w / 2), y0 + ny * (w / 2));
    c.lineTo(sx + nx * (w * 0.32), sy + ny * (w * 0.32));
    c.lineTo(x1, y1);
    c.lineTo(sx - nx * (w * 0.32), sy - ny * (w * 0.32));
    c.lineTo(x0 - nx * (w / 2), y0 - ny * (w / 2));
    c.stroke();
  }

  function paintCrystal(c) {
    // the arms: a spine with branches, and a little arrowhead at the tip
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 3;
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      const at = (d) => [C.x + ux * d, C.y + uy * d];
      for (const [d, len, w] of [
        [0.34, 0.3, 7],
        [0.56, 0.26, 6],
        [0.76, 0.17, 5],
      ]) {
        const [bx, by] = at(R * d);
        for (const side of [-1, 1]) {
          const b = a + side * (Math.PI / 3);
          blade(c, bx, by, bx + Math.cos(b) * R * len, by + Math.sin(b) * R * len, w);
        }
      }
      const [rx, ry] = at(14);
      const [tx, ty] = at(R);
      blade(c, rx, ry, tx, ty, 11);
      // the tip: a small hexagonal plate
      const [px, py] = at(R * 0.9);
      plate(c, px, py, 7, a);
    }
    plate(c, C.x, C.y, 22, 0);
    plate(c, C.x, C.y, 10, Math.PI / 6);
  }

  /** A hexagonal plate of crystal: six triangular facets round its centre. */
  function plate(c, x, y, r, rot) {
    for (let i = 0; i < 6; i++) {
      const a0 = rot + (i * Math.PI) / 3 - Math.PI / 2;
      const a1 = a0 + Math.PI / 3;
      const mid = (a0 + a1) / 2;
      const facing = Math.cos(mid) * LIGHT[0] + Math.sin(mid) * LIGHT[1];
      const k = 0.5 + 0.5 * facing;
      c.fillStyle = `rgba(${Math.round(130 + 120 * k)}, ${Math.round(195 + 58 * k)}, 255, ${0.55 + 0.35 * k})`;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r);
      c.lineTo(x + Math.cos(a1) * r, y + Math.sin(a1) * r);
      c.closePath();
      c.fill();
    }
    c.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    c.lineWidth = 0.7;
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI) / 3 - Math.PI / 2;
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.stroke();
    c.strokeStyle = 'rgba(70, 130, 185, 0.55)';
    c.beginPath();
    for (let i = 0; i <= 6; i++) {
      const a = rot + (i * Math.PI) / 3 - Math.PI / 2;
      if (i) c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      else c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.stroke();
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

  function glintSprite(env) {
    return sprite(env, 24, 24, (c) => {
      const g = c.createRadialGradient(12, 12, 0, 12, 12, 7);
      g.addColorStop(0, 'rgba(255, 255, 255, 1)');
      g.addColorStop(1, 'rgba(200, 230, 255, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 24, 24);
      c.fillStyle = 'rgba(255, 255, 255, 0.95)';
      c.beginPath();
      c.moveTo(12, 0);
      c.quadraticCurveTo(13, 11, 24, 12);
      c.quadraticCurveTo(13, 13, 12, 24);
      c.quadraticCurveTo(11, 13, 0, 12);
      c.quadraticCurveTo(11, 11, 12, 0);
      c.fill();
    });
  }

  /** A tiny snowflake, white with a cool edge so it shows on light wallpapers too. */
  function flakeSprite(env) {
    return sprite(env, 12, 12, (c) => {
      c.lineCap = 'round';
      for (const [color, width] of [
        ['rgba(110, 150, 195, 0.6)', 2],
        ['rgba(255, 255, 255, 1)', 1],
      ]) {
        c.strokeStyle = color;
        c.lineWidth = width;
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          c.moveTo(6, 6);
          c.lineTo(6 + Math.cos(a) * 5, 6 + Math.sin(a) * 5);
          const bx = 6 + Math.cos(a) * 3;
          const by = 6 + Math.sin(a) * 3;
          for (const s of [-1, 1]) {
            c.moveTo(bx, by);
            c.lineTo(bx + Math.cos(a + s * 0.9) * 1.6, by + Math.sin(a + s * 0.9) * 1.6);
          }
        }
        c.stroke();
      }
    });
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'crystal-snowflake',
    name: { tr: 'Kristal Kar Tanesi', en: 'Crystal Snowflake' },
    description: {
      tr: 'Buz mavisi kristal kar tanesi süzülür, ışıkta parlar; tıklayınca etrafından kar yağar.',
      en: 'An ice-blue crystal snowflake drifts and glints; click and little snowflakes fall round it.',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.glints = [];
      st.nextGlint = 1;
      st.snow = [];
    },

    resize(env) {
      const st = env.state;
      const s = env.scale;
      st.ox = (env.W - W * s) / 2;
      st.oy = env.H - H * s;
      st.crystal = sprite(env, W, H, paintCrystal);
      st.glint = glintSprite(env);
      st.flake = flakeSprite(env);
    },

    update(env, dt) {
      const st = env.state;
      if (env.time > st.nextGlint) {
        // the tip of an arm, or a branch, catches the light
        const i = Math.floor(Math.random() * 6);
        const d = [0.9, 0.98, 0.6, 0.4][Math.floor(Math.random() * 4)];
        st.glints.push({ arm: i, d, t: 0 });
        st.nextGlint = env.time + 0.8 + Math.random() * 1.6;
      }
      st.glints = st.glints.filter((g) => (g.t += dt / 0.8) < 1);
      for (const f of st.snow) {
        f.y += f.vy * dt;
        f.x += Math.sin(env.time * 1.3 + f.seed) * 12 * dt;
        f.spin += f.rate * dt;
        f.t += dt / f.life;
      }
      st.snow = st.snow.filter((f) => f.t < 1);
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      const t = env.time;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);

      // drift and sway
      const rot = 0.06 * Math.sin(t * 0.7) + 0.02 * Math.sin(t * 1.9);
      const bob = 3 * Math.sin(t * 0.9);
      c.save();
      c.translate(C.x, C.y + bob);
      c.rotate(rot);
      c.drawImage(st.crystal, -C.x, -C.y, W, H);
      c.globalCompositeOperation = 'lighter';
      for (const g of st.glints) {
        const a = -Math.PI / 2 + (g.arm * Math.PI) / 3;
        const k = Math.sin(g.t * Math.PI);
        const r = 4 + 8 * k;
        c.globalAlpha = k;
        c.drawImage(st.glint, Math.cos(a) * R * g.d - r, Math.sin(a) * R * g.d - r, r * 2, r * 2);
      }
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
      c.restore();

      for (const f of st.snow) {
        c.globalAlpha = Math.min(1, f.t * 6, (1 - f.t) * 3);
        c.save();
        c.translate(f.x, f.y);
        c.rotate(f.spin);
        c.drawImage(st.flake, -f.r, -f.r, f.r * 2, f.r * 2);
        c.restore();
      }
      c.globalAlpha = 1;
      c.restore();
    },

    pointer(env) {
      const st = env.state;
      for (let i = 0; i < 34; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = Math.random() * R * 1.1;
        st.snow.push({
          x: C.x + Math.cos(a) * d,
          y: C.y + Math.sin(a) * d * 0.8,
          vy: 18 + Math.random() * 22,
          seed: Math.random() * 6,
          spin: Math.random() * 6,
          rate: (Math.random() - 0.5) * 2,
          r: 3 + Math.random() * 3.5,
          life: 2.6 + Math.random() * 1.6,
          t: 0,
        });
      }
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
