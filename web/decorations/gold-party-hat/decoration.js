/*
 * Altın Parti Şapkası / Gold Party Hat
 *
 * A New Year's Eve party hat: a cone of shiny gold foil with fine black
 * pinstripes running up to its point, a braided gold and black trim round its
 * edge, and a fluffy tassel of foil strips — gold, black and a little silver —
 * on top.
 *
 * Idle:   the tassel sways gently.
 * Click:  nothing.
 *
 * The cone is drawn once on the static canvas; the tassel is drawn live.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 210;
  const H = 230;
  const TIP = { x: 108, y: 64 };
  const BASE = { x: 105, y: 202, rx: 62, ry: 15 };
  const STRIPS = 90;

  /* ---------------- the cone ---------------- */

  /** A point on the base's rim at angle a (0 = facing us), and how much it faces us. */
  function rim(a) {
    return [BASE.x + Math.sin(a) * BASE.rx, BASE.y + Math.cos(a) * BASE.ry, Math.cos(a)];
  }

  function conePath(c) {
    c.beginPath();
    c.moveTo(TIP.x, TIP.y);
    c.lineTo(BASE.x - BASE.rx, BASE.y);
    c.ellipse(BASE.x, BASE.y, BASE.rx, BASE.ry, 0, Math.PI, 0, true);
    c.closePath();
  }

  function paintCone(env, c) {
    const { x, y, rx, ry } = BASE;
    // gold foil: bright and dark bands across it, as a metal cone catches the light
    const foil = c.createLinearGradient(x - rx, 0, x + rx, 0);
    foil.addColorStop(0, '#5d4219');
    foil.addColorStop(0.12, '#a87a26');
    foil.addColorStop(0.26, '#fff1c2');
    foil.addColorStop(0.34, '#e6bb5c');
    foil.addColorStop(0.5, '#b48a3e');
    foil.addColorStop(0.62, '#f2d48a');
    foil.addColorStop(0.78, '#8a6424');
    foil.addColorStop(1, '#3e2a0c');
    c.fillStyle = foil;
    conePath(c);
    c.fill();

    c.save();
    conePath(c);
    c.clip();
    // pinstripes from the point down to the rim, narrowing as they turn away
    for (let i = -4; i <= 4; i++) {
      const a = (i / 4.4) * (Math.PI / 2);
      const [bx, by, facing] = rim(a);
      const w = 0.9 * facing + 0.15;
      c.fillStyle = `rgba(16, 12, 8, ${0.55 + 0.4 * facing})`;
      c.beginPath();
      c.moveTo(TIP.x, TIP.y);
      c.lineTo(bx - w, by);
      c.lineTo(bx + w, by);
      c.closePath();
      c.fill();
    }
    // the foil is a little crinkled
    const rnd = env.util.prng(13);
    for (let i = 0; i < 60; i++) {
      const t = 0.15 + rnd() * 0.85;
      const a = (rnd() * 2 - 1) * 1.4;
      const [bx, by] = rim(a);
      const px = TIP.x + (bx - TIP.x) * t;
      const py = TIP.y + (by - TIP.y) * t;
      c.strokeStyle = rnd() < 0.5 ? 'rgba(255, 250, 220, 0.35)' : 'rgba(60, 40, 10, 0.25)';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px + (rnd() - 0.5) * 6, py + (rnd() - 0.5) * 3);
      c.stroke();
    }
    // a soft shine down the lit side
    const shine = c.createLinearGradient(x - rx * 0.5, 0, x - rx * 0.2, 0);
    shine.addColorStop(0, 'rgba(255, 255, 255, 0)');
    shine.addColorStop(0.5, 'rgba(255, 255, 255, 0.28)');
    shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
    c.fillStyle = shine;
    c.fillRect(x - rx, TIP.y, rx * 2, y - TIP.y + ry);
    c.restore();

    // twisted gold and black cord along the front of the rim
    c.lineCap = 'round';
    for (let i = 0; i <= 70; i++) {
      const a = -Math.PI / 2 + (i / 70) * Math.PI;
      const [bx, by, facing] = rim(a);
      const dx = Math.cos(a) * 3.2;
      c.strokeStyle = i % 2 ? '#e6bb5c' : '#16110c';
      c.globalAlpha = 0.55 + 0.45 * facing;
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(bx - dx * 0.6, by - 2.4);
      c.lineTo(bx + dx * 0.6, by + 2.4);
      c.stroke();
      if (i % 2) {
        c.strokeStyle = 'rgba(255, 248, 220, 0.7)';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(bx - dx * 0.4, by - 1.6);
        c.lineTo(bx, by);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
    // a knot at the point, where the tassel is tied
    const knot = c.createRadialGradient(TIP.x - 1.5, TIP.y - 1.5, 0.5, TIP.x, TIP.y, 5);
    knot.addColorStop(0, '#fff1c2');
    knot.addColorStop(1, '#6b4e1f');
    c.fillStyle = knot;
    c.beginPath();
    c.arc(TIP.x, TIP.y, 4.5, 0, Math.PI * 2);
    c.fill();
  }

  /* ---------------- the tassel ---------------- */

  /** The foil strips: fanned up and out from the point, gold with some black and silver. */
  function makeStrips(env) {
    const rnd = env.util.prng(29);
    const colors = ['#f2d48a', '#d8b26a', '#fff1c2', '#b48a3e', '#1a1410', '#2a2420', '#e8ecf2'];
    return Array.from({ length: STRIPS }, (_, i) => {
      const k = rnd();
      return {
        a: -Math.PI / 2 + (rnd() * 2 - 1) * 1.7,
        len: 22 + rnd() * 18,
        bend: (rnd() - 0.5) * 1.2,
        color: k < 0.62 ? colors[i % 4] : k < 0.88 ? colors[4 + (i % 2)] : colors[6],
        width: 0.9 + rnd() * 0.8,
        phase: rnd() * 6,
      };
    });
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'gold-party-hat',
    name: { tr: 'Altın Parti Şapkası', en: 'Gold Party Hat' },
    description: {
      tr: 'Siyah çizgili altın folyo parti şapkası; tepesindeki püskül hafifçe sallanır.',
      en: 'A gold foil party hat with black pinstripes; the tassel on top sways gently.',
    },
    size: { width: W, height: H },

    setup(env) {
      env.state.strips = makeStrips(env);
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
      paintCone(env, c);
      c.restore();
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      const t = env.time;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);
      // the tassel sways as one, each strip trailing a little behind
      const sway = 0.12 * Math.sin(t * 1.5) + 0.04 * Math.sin(t * 3.4);
      c.lineCap = 'round';
      for (const p of st.strips) {
        const lag = 0.05 * Math.sin(t * 2.1 + p.phase);
        const a = p.a + sway * 0.6;
        const tipA = a + p.bend + sway + lag;
        const mx = TIP.x + Math.cos(a) * p.len * 0.5;
        const my = TIP.y + Math.sin(a) * p.len * 0.5;
        const ex = mx + Math.cos(tipA) * p.len * 0.55;
        const ey = my + Math.sin(tipA) * p.len * 0.55 + p.len * 0.12; // foil droops a little
        c.strokeStyle = p.color;
        c.lineWidth = p.width;
        c.beginPath();
        c.moveTo(TIP.x, TIP.y);
        c.quadraticCurveTo(mx, my, ex, ey);
        c.stroke();
      }
      c.restore();
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
