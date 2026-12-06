/*
 * Görev çubuğunda kar / Snow on the taskbar
 *
 * A soft bank of snow piled along the bottom of the screen, resting on the
 * taskbar: drifts and mounds, blue-grey in the hollows, bright on top, with
 * a few glints of ice.
 *
 * Idle:   a light, slow snowfall; each flake settles onto the bank and melts
 *         into it.
 *
 * With placement 'bottom' the window is as wide as the screen and sits just
 * above the taskbar; the bank runs the whole width. The bank is drawn once on
 * the static canvas; the falling flakes are drawn live from sprites.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 640;
  const H = 180;
  const BANK = 30; // how high the snow lies, on average
  const FALL = { per: 22, slow: 12, fast: 24, melt: 1.4 }; // one flake per `per` design px across; px/s; seconds
  const SNOW = '#f5f9fd';

  /** Height of the bank at x (design px from the left), seeded so it keeps its shape. */
  function makeProfile(rnd, width) {
    const mounds = [];
    for (let x = rnd() * 60; x < width + 80; x += 70 + rnd() * 120) {
      mounds.push({ x, w: 30 + rnd() * 60, h: 6 + rnd() * 16 });
    }
    const p = [rnd() * 6, rnd() * 6, rnd() * 6];
    return (x) => {
      let y =
        BANK +
        4 * Math.sin(x * 0.011 + p[0]) +
        2.5 * Math.sin(x * 0.037 + p[1]) +
        1.2 * Math.sin(x * 0.11 + p[2]);
      for (const m of mounds) {
        const d = (x - m.x) / m.w;
        if (d > -1.6 && d < 1.6) y += m.h * Math.exp(-d * d * 1.8);
      }
      return y;
    };
  }

  function bankPath(c, width, top) {
    c.beginPath();
    c.moveTo(0, H);
    for (let x = 0; x <= width; x += 3) c.lineTo(x, H - top(x));
    c.lineTo(width, H - top(width));
    c.lineTo(width, H);
    c.closePath();
  }

  function paintBank(env, c, width, top, rnd) {
    const k = env.scale * env.DPR;
    const blur = (px) => `blur(${px * k}px)`;

    // a soft shadow where the snow meets the wallpaper, so it reads on light ones
    c.save();
    c.filter = blur(3);
    bankPath(c, width, (x) => top(x) + 1.5);
    c.fillStyle = 'rgba(70, 95, 130, 0.28)';
    c.fill();
    c.restore();

    bankPath(c, width, top);
    c.fillStyle = SNOW;
    c.fill();

    c.save();
    bankPath(c, width, top);
    c.clip();
    // cool blue-grey deeper down, the snow's own shade
    const g = c.createLinearGradient(0, H - BANK - 20, 0, H);
    g.addColorStop(0, 'rgba(255, 255, 255, 0)');
    g.addColorStop(0.55, 'rgba(176, 198, 224, 0.35)');
    g.addColorStop(1, 'rgba(140, 166, 200, 0.55)');
    c.fillStyle = g;
    c.fillRect(0, H - BANK - 40, width, BANK + 40);

    // each slope away from the light (from the upper left) is in shade; each crest catches it
    c.filter = blur(4);
    for (let x = 0; x <= width; x += 6) {
      const slope = top(x + 3) - top(x - 3); // > 0 rising to the right
      const y = H - top(x);
      if (slope < -0.6) {
        c.fillStyle = `rgba(140, 168, 205, ${Math.min(0.5, -slope * 0.12)})`;
        c.fillRect(x - 4, y + 2, 9, 18);
      } else if (slope > 0.6) {
        c.fillStyle = `rgba(255, 255, 255, ${Math.min(0.8, slope * 0.2)})`;
        c.fillRect(x - 4, y + 1, 9, 8);
      }
    }
    // a bright crust along the top
    c.filter = blur(1.5);
    c.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    c.lineWidth = 3;
    c.beginPath();
    for (let x = 0; x <= width; x += 3) c[x ? 'lineTo' : 'moveTo'](x, H - top(x) + 2.5);
    c.stroke();
    // soft lumps in the snow
    c.filter = blur(2.5);
    for (let i = 0; i < width / 9; i++) {
      const x = rnd() * width;
      const y = H - top(x) + 6 + rnd() * (top(x) - 8);
      c.fillStyle = rnd() < 0.5 ? 'rgba(255, 255, 255, 0.55)' : 'rgba(150, 175, 210, 0.22)';
      c.beginPath();
      c.ellipse(x, y, 4 + rnd() * 7, 2 + rnd() * 3, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.filter = 'none';
    c.restore();

    // a thin cool edge, so the bank keeps its shape on a white wallpaper
    c.strokeStyle = 'rgba(120, 150, 190, 0.45)';
    c.lineWidth = 0.8;
    c.beginPath();
    for (let x = 0; x <= width; x += 3) c[x ? 'lineTo' : 'moveTo'](x, H - top(x));
    c.stroke();

    // glints of ice
    for (let i = 0; i < width / 14; i++) {
      const x = rnd() * width;
      const y = H - top(x) + 2 + rnd() * Math.min(18, top(x) - 4);
      const r = 0.5 + rnd() * 0.7;
      c.fillStyle = rnd() < 0.7 ? 'rgba(255, 255, 255, 0.95)' : 'rgba(170, 215, 255, 0.9)';
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
  }

  /** A snowflake: a soft white dot with a faint cool rim, 12 × 12. */
  function flakeSprite(env) {
    const k = env.state.s * env.DPR;
    const cv = env.util.canvas(12 * k, 12 * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    const g = c.createRadialGradient(6, 6, 0, 6, 6, 6);
    g.addColorStop(0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.45, 'rgba(250, 252, 255, 0.95)');
    g.addColorStop(0.7, 'rgba(160, 185, 220, 0.45)');
    g.addColorStop(1, 'rgba(160, 185, 220, 0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 12, 12);
    return cv;
  }

  function newFlake(st, anywhere) {
    return {
      x: Math.random() * st.width,
      y: anywhere ? Math.random() * (H - BANK) : -6,
      r: 1.1 + Math.random() * 1.6,
      v: FALL.slow + Math.random() * (FALL.fast - FALL.slow),
      phase: Math.random() * Math.PI * 2,
      sway: 6 + Math.random() * 10,
      melt: -1,
    };
  }

  DD.registerDecoration({
    id: 'taskbar-snow',
    name: { tr: 'Görev çubuğunda kar', en: 'Snow on the taskbar' },
    description: {
      tr: 'Ekranın altında, görev çubuğunun üstüne boydan boya yığılmış kar; üstüne yavaşça kar yağar.',
      en: 'A bank of snow along the bottom of the screen, resting on the taskbar, with a light snowfall.',
    },
    size: { width: W, height: H },
    placement: 'bottom',

    setup(env) {
      env.state.flakes = [];
    },

    resize(env) {
      const st = env.state;
      // full size on the desktop; in a small preview, fit a stretch of the bank
      const s = Math.min(1, env.H / H, env.W / (W * 0.5));
      st.s = s;
      st.width = env.W / s;
      st.oy = env.H - H * s;
      const rnd = env.util.prng(1231);
      st.top = makeProfile(rnd, st.width);

      const c = env.ctx.base;
      c.save();
      c.translate(0, st.oy);
      c.scale(s, s);
      paintBank({ scale: s, DPR: env.DPR }, c, st.width, st.top, rnd);
      c.restore();

      st.flake = flakeSprite(env);
      const n = Math.round(st.width / FALL.per);
      if (st.flakes.length !== n) {
        st.flakes = Array.from({ length: n }, () => newFlake(st, true));
      }
    },

    update(env, dt) {
      const st = env.state;
      if (env.reducedMotion) return;
      for (let i = 0; i < st.flakes.length; i++) {
        const f = st.flakes[i];
        if (f.melt >= 0) {
          f.melt += dt / FALL.melt;
          if (f.melt >= 1) st.flakes[i] = newFlake(st, false);
          continue;
        }
        f.y += f.v * dt;
        f.x += Math.cos(env.time * 0.8 + f.phase) * f.sway * dt * 0.6;
        // settles where it touches the bank
        const ground = H - st.top(f.x) + 1;
        if (f.y >= ground) {
          f.y = ground;
          f.melt = 0;
        }
      }
    },

    draw(env) {
      const st = env.state;
      if (env.reducedMotion) return;
      const c = env.ctx.live;
      c.save();
      c.translate(0, st.oy);
      c.scale(st.s, st.s);
      for (const f of st.flakes) {
        // fades in at the top, melts into the bank at the bottom
        const a = Math.min(1, (f.y + 6) / 30) * (f.melt >= 0 ? 1 - f.melt : 1);
        if (a <= 0) continue;
        const d = f.r * 2.6 * (f.melt >= 0 ? 1 - f.melt * 0.5 : 1);
        c.globalAlpha = a * 0.95;
        c.drawImage(st.flake, f.x - d, f.y - d, d * 2, d * 2);
      }
      c.globalAlpha = 1;
      c.restore();
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
