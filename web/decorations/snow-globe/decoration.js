/*
 * Kar Küresi / Snow Globe
 *
 * Santa in his sleigh behind a reindeer, on a snowy hill inside a glass
 * globe, on a red lacquer base with gold trim.
 *
 * Idle:   snow drifts down; the reindeer's breath puffs in the cold.
 * Click:  the snow swirls up and the sleigh flies one calm lap around the
 *         inside of the globe — always upright, smaller on the far side —
 *         leaving a trail of gold sparkles, and lands where it took off.
 *
 * Static parts (base, the inside of the globe, the glass) are drawn once;
 * the sleigh is a pre-rendered sprite, so each frame only composes sprites,
 * snow and sparkles.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 280;
  const H = 340;
  const G = { x: 140, y: 128, r: 110 }; // the globe
  const GROUND = G.y + 40; // top of the snowy hill inside
  const REST = { x: G.x + 4, y: G.y + 66 }; // where the sleigh's runners touch the snow
  const SLEIGH = { w: 124, h: 66 }; // sprite size, anchored at the bottom centre
  const ORBIT = { a: 60, rise: 30, back: 26, dur: 3.6 }; // half-width, height of the flight, how far up the far side is

  /* ---------------- helpers ---------------- */

  function lin(c, x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    return g;
  }

  function rad(c, x, y, r0, r1, stops) {
    const g = c.createRadialGradient(x, y, r0, x, y, r1);
    stops.forEach(([o, col]) => g.addColorStop(o, col));
    return g;
  }

  function sprite(env, w, h, paint) {
    const k = env.scale * env.DPR;
    const cv = env.util.canvas(w * k, h * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    paint(c);
    return cv;
  }

  function pine(c, x, base, h, dark, lite) {
    for (let i = 0; i < 5; i++) {
      const t = base - h + i * h * 0.17;
      const b = t + h * 0.3;
      const hw = h * (0.1 + i * 0.06);
      c.fillStyle = lin(c, x - hw, 0, x + hw, 0, [
        [0, dark],
        [0.6, lite],
        [1, dark],
      ]);
      c.beginPath();
      c.moveTo(x, t);
      c.quadraticCurveTo(x - hw * 0.4, b - h * 0.05, x - hw, b);
      c.quadraticCurveTo(x, b - h * 0.04, x + hw, b);
      c.quadraticCurveTo(x + hw * 0.4, b - h * 0.05, x, t);
      c.fill();
      c.fillStyle = 'rgba(245, 248, 255, 0.9)';
      c.beginPath();
      c.ellipse(x - hw * 0.1, b - h * 0.035, hw * 0.72, h * 0.022, -0.06, 0, Math.PI * 2);
      c.fill();
    }
  }

  /* ---------------- the sleigh, Santa and the reindeer (sprite) ---------------- */

  function paintSleigh(c) {
    // reindeer — facing left
    const hide = '#7a4a2e';
    const hideDark = '#4e2e1c';
    // legs (galloping pose)
    c.strokeStyle = hideDark;
    c.lineCap = 'round';
    c.lineWidth = 3;
    for (const [x0, y0, x1, y1, x2, y2] of [
      [18, 38, 10, 48, 6, 56],
      [22, 38, 20, 50, 22, 58],
      [38, 38, 42, 48, 38, 57],
      [42, 38, 50, 46, 54, 54],
    ]) {
      c.beginPath();
      c.moveTo(x0, y0);
      c.quadraticCurveTo(x1, y1, x2, y2);
      c.stroke();
      c.fillStyle = '#2a1a10';
      c.beginPath();
      c.ellipse(x2, y2 + 1, 2.4, 1.6, 0, 0, Math.PI * 2);
      c.fill();
    }
    // body
    c.fillStyle = lin(c, 0, 22, 0, 42, [
      [0, '#9a6240'],
      [0.6, hide],
      [1, hideDark],
    ]);
    c.beginPath();
    c.ellipse(31, 32, 16, 9, -0.08, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#e8d8c0'; // belly
    c.beginPath();
    c.ellipse(30, 38, 10, 3.2, -0.05, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#f4ece0'; // tail
    c.beginPath();
    c.ellipse(47, 27, 3, 2.2, 0.4, 0, Math.PI * 2);
    c.fill();
    // neck + head
    c.fillStyle = hide;
    c.beginPath();
    c.moveTo(20, 28);
    c.quadraticCurveTo(14, 20, 12, 12);
    c.lineTo(19, 10);
    c.quadraticCurveTo(22, 20, 27, 26);
    c.fill();
    c.beginPath();
    c.ellipse(11, 11, 7, 4.6, -0.35, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#8a5a3a'; // muzzle
    c.beginPath();
    c.ellipse(5.5, 13.5, 3.6, 2.8, -0.3, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#1e1410'; // nose
    c.beginPath();
    c.arc(3, 13, 1.6, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#120c08'; // eye
    c.beginPath();
    c.arc(11, 9, 1.1, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = hideDark; // ear
    c.beginPath();
    c.ellipse(17, 7, 3.6, 1.6, -0.6, 0, Math.PI * 2);
    c.fill();
    // antlers
    c.strokeStyle = '#d9c2a0';
    c.lineWidth = 1.6;
    for (const dir of [-1, 1]) {
      const bx = 13 + dir * 1.5;
      c.beginPath();
      c.moveTo(bx, 6);
      c.quadraticCurveTo(bx + dir * 2, -2, bx + dir * 7, -6);
      c.moveTo(bx + dir * 1.5, 1);
      c.lineTo(bx + dir * 6, 0);
      c.moveTo(bx + dir * 4, -3);
      c.lineTo(bx + dir * 5, -9);
      c.stroke();
    }
    // harness with a gold bell
    c.strokeStyle = '#b3202a';
    c.lineWidth = 2.4;
    c.beginPath();
    c.ellipse(24, 30, 3.5, 8.5, 0.2, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = rad(c, 22, 38, 0.3, 2.8, [
      [0, '#fff0c0'],
      [1, '#b8892f'],
    ]);
    c.beginPath();
    c.arc(22.5, 38.5, 2.4, 0, Math.PI * 2);
    c.fill();
    // reins to Santa
    c.strokeStyle = 'rgba(120, 30, 30, 0.9)';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(16, 16);
    c.quadraticCurveTo(48, 30, 80, 30);
    c.stroke();

    // gift sack + presents
    c.fillStyle = rad(c, 104, 22, 1, 16, [
      [0, '#a8743e'],
      [1, '#5a3a1a'],
    ]);
    c.beginPath();
    c.ellipse(106, 24, 13, 14, 0.15, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#2f6a4a';
    c.fillRect(97, 6, 9, 8);
    c.fillStyle = '#e8c27a';
    c.fillRect(100.5, 6, 2, 8);
    c.fillStyle = '#3a64c8';
    c.fillRect(107, 9, 8, 7);
    c.fillStyle = '#fff3d6';
    c.fillRect(110.3, 9, 1.6, 7);

    // Santa
    c.fillStyle = rad(c, 82, 20, 1, 14, [
      [0, '#e0473c'],
      [1, '#8a1a1e'],
    ]);
    c.beginPath();
    c.ellipse(86, 26, 11, 13, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#c8352c'; // arm holding the reins
    c.beginPath();
    c.ellipse(79, 28, 6, 3.4, -0.3, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#2a1a10'; // mitten
    c.beginPath();
    c.arc(74.5, 30, 2.4, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#f2c9a5'; // face
    c.beginPath();
    c.arc(85, 10, 5.4, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffffff'; // beard
    c.beginPath();
    c.moveTo(79.5, 11);
    c.quadraticCurveTo(84, 24, 90.5, 11);
    c.quadraticCurveTo(85, 14, 79.5, 11);
    c.fill();
    c.fillStyle = 'rgba(230, 120, 110, 0.5)'; // cheek
    c.beginPath();
    c.arc(82.5, 10.5, 1.4, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#120c08';
    c.beginPath();
    c.arc(83, 8.4, 0.8, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#c8352c'; // hat, tip falling back
    c.beginPath();
    c.moveTo(79, 7);
    c.quadraticCurveTo(84, -3, 95, 2);
    c.lineTo(91, 7);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.roundRect(78.5, 5.6, 13, 3, 1.5);
    c.fill();
    c.beginPath();
    c.arc(95.5, 2.5, 2.2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#f7f4ee'; // fur trim on the coat
    c.fillRect(76, 32, 20, 2.4);

    // sleigh body
    c.fillStyle = lin(c, 0, 26, 0, 52, [
      [0, '#d63a40'],
      [0.6, '#a01e26'],
      [1, '#5a0c12'],
    ]);
    c.beginPath();
    c.moveTo(62, 30);
    c.quadraticCurveTo(58, 46, 66, 50);
    c.lineTo(114, 50);
    c.quadraticCurveTo(122, 46, 120, 24);
    c.quadraticCurveTo(116, 34, 108, 34);
    c.lineTo(70, 36);
    c.quadraticCurveTo(66, 30, 62, 30);
    c.fill();
    c.strokeStyle = '#e8c27a'; // gold scroll trim
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(66, 44);
    c.lineTo(112, 44);
    c.stroke();
    for (let x = 72; x <= 108; x += 9) {
      c.beginPath();
      c.arc(x, 40, 2.2, Math.PI, Math.PI * 2);
      c.stroke();
    }
    // runners
    c.lineWidth = 2.2;
    c.strokeStyle = '#d8b26a';
    c.beginPath();
    c.moveTo(118, 56);
    c.lineTo(62, 56);
    c.quadraticCurveTo(50, 56, 52, 46);
    c.quadraticCurveTo(54, 40, 58, 44);
    c.stroke();
    c.beginPath();
    c.moveTo(72, 50);
    c.lineTo(70, 56);
    c.moveTo(108, 50);
    c.lineTo(110, 56);
    c.stroke();
  }

  /* ---------------- static parts ---------------- */

  function paintBase(env, c) {
    const top = G.y + G.r * 0.86;
    const bottom = 318;
    // contact shadow
    c.save();
    c.scale(1, 0.12);
    env.util.glow(c, G.x, (bottom + 4) / 0.12, 118, 'rgba(0, 0, 0, 0.5)');
    c.restore();
    // lacquer body with concave sides
    const tw = 74;
    const bw = 104;
    c.fillStyle = lin(c, G.x - bw, 0, G.x + bw, 0, [
      [0, '#4a0a0e'],
      [0.25, '#9a1a22'],
      [0.4, '#e2565a'],
      [0.52, '#b3202a'],
      [0.85, '#7a1218'],
      [1, '#3a080c'],
    ]);
    c.beginPath();
    c.moveTo(G.x - tw, top + 8);
    c.lineTo(G.x + tw, top + 8);
    c.quadraticCurveTo(G.x + tw + 8, bottom - 40, G.x + bw, bottom - 8);
    c.lineTo(G.x + bw, bottom);
    c.lineTo(G.x - bw, bottom);
    c.lineTo(G.x - bw, bottom - 8);
    c.quadraticCurveTo(G.x - tw - 8, bottom - 40, G.x - tw, top + 8);
    c.fill();
    // lacquer sheen
    c.fillStyle = 'rgba(255, 220, 220, 0.12)';
    c.beginPath();
    c.ellipse(G.x - 30, top + 40, 10, 34, 0.1, 0, Math.PI * 2);
    c.fill();
    const gold = () =>
      lin(c, G.x - bw, 0, G.x + bw, 0, [
        [0, '#6a4a1a'],
        [0.35, '#e8c27a'],
        [0.45, '#fff2c8'],
        [0.6, '#d8b26a'],
        [1, '#5a3e14'],
      ]);
    // gold collar where the glass sits
    c.fillStyle = gold();
    c.beginPath();
    c.ellipse(G.x, top + 6, tw + 4, 9, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(80, 50, 10, 0.5)';
    c.beginPath();
    c.ellipse(G.x, top + 4, tw - 2, 5, 0, 0, Math.PI * 2);
    c.fill();
    // gold band and plinth
    c.fillStyle = gold();
    c.fillRect(G.x - bw, bottom - 10, bw * 2, 5);
    c.fillStyle = '#3a080c';
    c.fillRect(G.x - bw, bottom - 5, bw * 2, 5);
    // gold ornament: a row of scrolls and a star medallion
    c.strokeStyle = '#e8c27a';
    c.lineWidth = 1.3;
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      const x = G.x + i * 16;
      const y = bottom - 30;
      c.beginPath();
      c.arc(x - 4, y, 4, Math.PI * 0.2, Math.PI * 1.5);
      c.arc(x + 4, y, 4, Math.PI * 1.5, Math.PI * 0.8, true);
      c.stroke();
    }
    c.fillStyle = gold();
    c.beginPath();
    c.arc(G.x, bottom - 30, 9, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#9a1a22';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 2.4 : 6;
      c[i ? 'lineTo' : 'moveTo'](G.x + Math.cos(a) * r, bottom - 30 + Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
  }

  function paintInside(env, c) {
    c.save();
    c.beginPath();
    c.arc(G.x, G.y, G.r, 0, Math.PI * 2);
    c.clip();
    // the water: slightly see-through, so a little of the wallpaper shows
    c.fillStyle = rad(c, G.x - 20, G.y - 40, 10, G.r * 1.1, [
      [0, 'rgba(46, 72, 128, 0.72)'],
      [1, 'rgba(12, 20, 46, 0.86)'],
    ]);
    c.fillRect(G.x - G.r, G.y - G.r, G.r * 2, G.r * 2);
    const rnd = env.util.prng(5);
    for (let i = 0; i < 30; i++) {
      c.fillStyle = `rgba(255, 255, 255, ${0.2 + rnd() * 0.5})`;
      c.fillRect(G.x - G.r + rnd() * G.r * 2, G.y - G.r + rnd() * G.r * 0.9, 1.1, 1.1);
    }
    // warm light around the sleigh
    env.util.glow(c, REST.x - 10, REST.y - 30, 80, 'rgba(255, 180, 100, 0.22)');
    // pines on the far side of the hill
    pine(c, G.x - 62, GROUND + 6, 52, '#173a2e', '#2c5a48');
    pine(c, G.x - 40, GROUND + 2, 36, '#143428', '#285040');
    pine(c, G.x + 66, GROUND + 8, 46, '#173a2e', '#2c5a48');
    // the snowy hill
    c.fillStyle = lin(c, 0, GROUND - 6, 0, G.y + G.r, [
      [0, '#f4f7fc'],
      [0.45, '#d4ddee'],
      [1, '#93a3c4'],
    ]);
    c.beginPath();
    c.moveTo(G.x - G.r, G.y + G.r);
    c.lineTo(G.x - G.r, GROUND + 18);
    c.quadraticCurveTo(G.x - 40, GROUND - 10, G.x + 10, GROUND + 2);
    c.quadraticCurveTo(G.x + 60, GROUND + 12, G.x + G.r, GROUND + 4);
    c.lineTo(G.x + G.r, G.y + G.r);
    c.fill();
    c.fillStyle = 'rgba(110, 130, 180, 0.2)';
    c.beginPath();
    c.ellipse(G.x - 30, GROUND + 34, 44, 5, 0.05, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function paintGlass(c) {
    const { x, y, r } = G;
    // fresnel: the edge of the glass is bluer and brighter
    c.fillStyle = rad(c, x, y, r * 0.7, r, [
      [0, 'rgba(160, 190, 240, 0)'],
      [1, 'rgba(180, 205, 250, 0.32)'],
    ]);
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(225, 238, 255, 0.55)';
    c.lineWidth = 1.6;
    c.stroke();
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    c.lineWidth = r * 0.045;
    c.beginPath();
    c.arc(x, y, r * 0.88, Math.PI * 1.1, Math.PI * 1.32);
    c.stroke();
    c.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    c.lineWidth = r * 0.022;
    c.beginPath();
    c.arc(x, y, r * 0.88, Math.PI * 1.37, Math.PI * 1.44);
    c.stroke();
    c.fillStyle = 'rgba(255, 255, 255, 0.12)';
    c.beginPath();
    c.ellipse(x - r * 0.42, y - r * 0.4, r * 0.16, r * 0.28, -0.6, 0, Math.PI * 2);
    c.fill();
    // red base reflected low on the glass
    c.strokeStyle = 'rgba(230, 80, 80, 0.35)';
    c.lineWidth = r * 0.03;
    c.beginPath();
    c.arc(x, y, r * 0.92, Math.PI * 0.32, Math.PI * 0.68);
    c.stroke();
  }

  function glowSprite(env, r, rgb) {
    return sprite(env, r * 2, r * 2, (c) => {
      c.fillStyle = rad(c, r, r, 0, r, [
        [0, `rgba(${rgb}, 0.9)`],
        [0.25, `rgba(${rgb}, 0.45)`],
        [1, `rgba(${rgb}, 0)`],
      ]);
      c.fillRect(0, 0, r * 2, r * 2);
    });
  }

  /* ---------------- motion ---------------- */

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
  }

  /**
   * Where the sleigh is: { x, y, face, size, far } in design units.
   * One calm lap around the inside of the globe, always upright: off to the
   * left, across the far side to the right, back to the front, and down
   * exactly where it took off.
   */
  function sleighPose(st) {
    if (st.loop < 0) return { x: REST.x, y: REST.y, face: 1, size: 1, far: 0 };
    const t = Math.min(1, st.loop);
    const th = easeInOut(t) * Math.PI * 2;
    const depth = Math.cos(th); // 1 = front, -1 = far side
    const far = (1 - depth) / 2;
    // facing follows the direction of travel (the sprite faces left);
    // it turns smoothly at the sides, where the sleigh moves into the depth
    const toLeft = Math.cos(th); // > 0 while moving left
    const face = Math.sign(toLeft || 1) * Math.max(0.12, Math.abs(toLeft));
    return {
      x: REST.x - ORBIT.a * Math.sin(th),
      y: REST.y - Math.sin(t * Math.PI) * ORBIT.rise - far * ORBIT.back,
      face: depth > 0.999 ? 1 : face,
      size: 1 - 0.42 * far,
      far,
    };
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'snow-globe',
    name: { tr: 'Kar Küresi', en: 'Snow Globe' },
    description: {
      tr: 'Kızağında Noel Baba ve ren geyiği; tıklayınca kar savrulur, kızak tur atar.',
      en: 'Santa in his sleigh with a reindeer; click and the snow swirls as the sleigh flies a lap.',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.loop = -1; // 0..1 while looping
      st.sparkles = [];
      st.puffs = [];
      st.nextPuff = 1;
      st.snow = Array.from({ length: 150 }, () => {
        const a = Math.random() * Math.PI * 2;
        const d = Math.sqrt(Math.random()) * G.r * 0.92;
        return {
          x: G.x + Math.cos(a) * d,
          y: G.y + Math.sin(a) * d,
          vx: 0,
          vy: 0,
          r: 0.6 + Math.random() * 1.5,
          sway: Math.random() * Math.PI * 2,
          fall: 7 + Math.random() * 9,
        };
      });
    },

    resize(env) {
      const st = env.state;
      const c = env.ctx.base;
      const s = env.scale;
      st.ox = (env.W - W * s) / 2;
      st.oy = env.H - H * s;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);
      env.util.glow(c, G.x, G.y + 40, 150, 'rgba(255, 178, 92, 0.08)');
      paintBase(env, c);
      paintInside(env, c);
      c.restore();
      st.sleigh = sprite(env, SLEIGH.w, SLEIGH.h, paintSleigh);
      st.glass = sprite(env, W, H, paintGlass);
      st.spark = glowSprite(env, 6, '255, 220, 150');
    },

    update(env, dt) {
      const st = env.state;
      if (st.loop >= 0) {
        st.loop += dt / ORBIT.dur;
        if (st.loop >= 1) st.loop = -1;
      }

      // snow: a slow drift, or a swirl after a click that settles back
      for (const f of st.snow) {
        f.sway += dt;
        const k = Math.exp(-1.4 * dt);
        f.vx *= k;
        f.vy = f.vy * k + (1 - k) * f.fall;
        f.x += (f.vx + Math.sin(f.sway) * 3) * dt;
        f.y += f.vy * dt;
        const dx = f.x - G.x;
        const dy = f.y - G.y;
        const d = Math.hypot(dx, dy);
        if (d > G.r * 0.94) {
          f.x = G.x + (dx / d) * G.r * 0.94;
          f.y = G.y + (dy / d) * G.r * 0.94;
          f.vx *= -0.4;
          f.vy *= -0.4;
        }
        const groundAt = GROUND + 6 + Math.abs(dx) * 0.05;
        if (f.y > groundAt && f.vy > 0 && Math.abs(f.vx) < 20) {
          const a = Math.random() * Math.PI;
          f.x = G.x + Math.cos(a) * G.r * 0.8 * (Math.random() * 2 - 1);
          f.y = G.y - Math.sqrt(Math.max(0, G.r * G.r * 0.8 - (f.x - G.x) ** 2)) + 4;
        }
      }

      // the reindeer breathes while resting
      if (st.loop < 0 && env.time > st.nextPuff) {
        st.puffs.push({ x: REST.x - SLEIGH.w / 2 + 2, y: REST.y - SLEIGH.h + 13, t: 0 });
        st.nextPuff = env.time + 2 + Math.random() * 1.2;
      }
      st.puffs = st.puffs.filter((p) => (p.t += dt / 1.5) < 1);

      // sparkle trail behind the flying sleigh
      if (st.loop >= 0 && st.loop < 0.95) {
        const p = sleighPose(st);
        st.sparkles.push({
          x: p.x + Math.sign(p.face) * SLEIGH.w * 0.42 * p.size + (Math.random() - 0.5) * 4,
          y: p.y - 12 * p.size + (Math.random() - 0.5) * 4,
          t: 0,
        });
      }
      st.sparkles = st.sparkles.filter((sp) => (sp.t += dt / 0.9) < 1);
    },

    draw(env) {
      const c = env.ctx.live;
      const s = env.scale;
      const st = env.state;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);

      c.save();
      c.beginPath();
      c.arc(G.x, G.y, G.r, 0, Math.PI * 2);
      c.clip();

      const pose = sleighPose(st);
      // shadow on the snow, fading as the sleigh lifts off
      const lift = Math.min(1, (REST.y - pose.y) / 24);
      c.fillStyle = `rgba(60, 80, 130, ${0.28 * (1 - lift) * (1 - pose.far)})`;
      c.beginPath();
      c.ellipse(pose.x + 4, REST.y + 1 - pose.far * 10, 56 * pose.size, 4 * pose.size, 0, 0, Math.PI * 2);
      c.fill();

      // sparkles
      for (const sp of st.sparkles) {
        const k = 1 - sp.t;
        c.globalAlpha = k;
        const r = 6 * (0.5 + k);
        c.drawImage(st.spark, sp.x - r, sp.y - r, r * 2, r * 2);
      }
      c.globalAlpha = 1;

      // sleigh, reindeer and Santa
      c.save();
      c.translate(pose.x, pose.y);
      c.scale(pose.face * pose.size, pose.size);
      c.globalAlpha = 1 - 0.3 * pose.far; // the far side is a little dimmer
      c.drawImage(st.sleigh, -SLEIGH.w / 2, -SLEIGH.h, SLEIGH.w, SLEIGH.h);
      c.globalAlpha = 1;
      c.restore();

      // the reindeer's breath
      for (const p of st.puffs) {
        c.fillStyle = `rgba(235, 240, 250, ${0.45 * (1 - p.t)})`;
        c.beginPath();
        c.arc(p.x - p.t * 8, p.y - p.t * 6, 1.5 + p.t * 6, 0, Math.PI * 2);
        c.fill();
      }

      // snow
      c.fillStyle = 'rgba(255, 255, 255, 0.92)';
      for (const f of st.snow) {
        c.beginPath();
        c.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();

      c.restore();
      // the glass on top of everything
      c.drawImage(st.glass, st.ox, st.oy, W * s, H * s);
    },

    pointer(env, p) {
      const st = env.state;
      if (st.loop < 0) st.loop = 0;
      for (const f of st.snow) {
        const dx = f.x - G.x;
        const dy = f.y - G.y;
        // swirl around the centre and up
        f.vx += -dy * 1.6 + (Math.random() - 0.5) * 90;
        f.vy += dx * 1.6 - 60 - Math.random() * 90;
      }
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
