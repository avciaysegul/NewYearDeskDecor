/*
 * Noel Baba Şapkası / Santa Hat
 *
 * A soft red velvet Santa hat with a plump white plush brim; its tip flops
 * over to one side and ends in a fluffy white pompom.
 *
 * Idle:   the pompom sways gently on the end of the tip.
 * Click:  nothing.
 *
 * The hat and its brim are drawn once on the static canvas; the pompom is a
 * sprite, drawn live and swung about where it hangs from the tip.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 230;
  const H = 220;
  const HANG = { x: 188, y: 132 }; // where the pompom hangs from the end of the tip
  const POM = { r: 15, drop: 8 }; // its size, and how far below the tip its centre hangs
  const VELVET = ['#5a0610', '#a00c1c', '#d0121f', '#ef4452'];

  /* ---------------- velvet ---------------- */

  /** Velvet shading over a filled shape: deep at its edges, a soft sheen inside. */
  function velvet(c, k, path, sheens) {
    c.fillStyle = VELVET[2];
    path();
    c.fill();
    c.save();
    path();
    c.clip();
    c.filter = `blur(${7 * k}px)`;
    c.strokeStyle = 'rgba(70, 0, 10, 0.8)';
    c.lineWidth = 20;
    path();
    c.stroke();
    c.filter = `blur(${10 * k}px)`;
    c.fillStyle = 'rgba(255, 100, 110, 0.45)';
    for (const [x, y, rx, ry, rot] of sheens) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      c.fill();
    }
    c.filter = 'none';
    c.restore();
  }

  /** Velvet pile: fine specks. */
  function pile(env, c, x0, y0, w, h, seed) {
    const rnd = env.util.prng(seed);
    for (let i = 0; i < (w * h) / 18; i++) {
      c.fillStyle = rnd() < 0.5 ? 'rgba(255, 160, 170, 0.12)' : 'rgba(60, 0, 8, 0.14)';
      c.fillRect(x0 + rnd() * w, y0 + rnd() * h, 0.9, 0.9);
    }
  }

  /* ---------------- the hat ---------------- */

  /** The hat in one piece: up from the brim, over at the top and down to the right in a floppy tip. */
  function hatPath(c) {
    c.beginPath();
    c.moveTo(40, 176);
    c.bezierCurveTo(46, 120, 78, 78, 116, 62);
    c.bezierCurveTo(140, 52, 162, 58, 172, 72);
    c.bezierCurveTo(184, 88, 192, 108, 195, 130);
    c.lineTo(181, 132);
    c.bezierCurveTo(178, 112, 170, 94, 156, 86);
    c.bezierCurveTo(158, 120, 164, 150, 182, 176);
    c.closePath();
  }

  function paintHat(env, c) {
    const k = env.scale * env.DPR;
    velvet(c, k, () => hatPath(c), [
      [92, 120, 18, 44, 0.35],
      [70, 160, 20, 12, 0],
      [140, 66, 22, 7, 0.15],
    ]);
    c.save();
    hatPath(c);
    c.clip();
    pile(env, c, 36, 50, 165, 130, 3);
    // the shade where the tip folds over
    c.filter = `blur(${6 * k}px)`;
    c.fillStyle = 'rgba(50, 0, 8, 0.55)';
    c.beginPath();
    c.ellipse(158, 96, 9, 22, -0.25, 0, Math.PI * 2);
    c.fill();
    c.filter = 'none';
    c.restore();
  }

  /** Plush: soft white fur, many fine hairs, rounded with shade. */
  function plush(env, c, path, seed, x0, y0, w, h, lightX, lightY) {
    const k = env.scale * env.DPR;
    const rnd = env.util.prng(seed);
    c.save();
    c.filter = `blur(${4 * k}px)`;
    c.fillStyle = 'rgba(30, 0, 6, 0.45)';
    c.translate(1, 4);
    path();
    c.fill();
    c.restore();
    c.fillStyle = '#f7f8fb';
    path();
    c.fill();
    c.save();
    path();
    c.clip();
    c.filter = `blur(${7 * k}px)`;
    c.strokeStyle = 'rgba(120, 132, 165, 0.65)';
    c.lineWidth = 16;
    path();
    c.stroke();
    c.fillStyle = 'rgba(255, 255, 255, 0.95)';
    c.beginPath();
    c.ellipse(lightX, lightY, w * 0.32, h * 0.22, 0, 0, Math.PI * 2);
    c.fill();
    c.filter = 'none';
    c.lineCap = 'round';
    for (let i = 0; i < (w * h) / 2.2; i++) {
      const x = x0 + rnd() * w;
      const y = y0 + rnd() * h;
      const a = rnd() * Math.PI * 2;
      const l = 1.2 + rnd() * 1.8;
      c.strokeStyle = rnd() < 0.6 ? 'rgba(255, 255, 255, 0.45)' : 'rgba(150, 160, 190, 0.16)';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      c.stroke();
    }
    c.restore();
  }

  /** A fuzzy outline: fine hairs standing out of the edge, sampled at `pts`. */
  function fuzz(env, c, pts, seed) {
    const rnd = env.util.prng(seed);
    c.lineCap = 'round';
    for (let i = 0; i < pts.length * 1.6; i++) {
      const [x, y] = pts[Math.floor(rnd() * pts.length)];
      const a = rnd() * Math.PI * 2;
      const l = 0.6 + rnd() * 1.1;
      c.strokeStyle = rnd() < 0.7 ? 'rgba(255, 255, 255, 0.75)' : 'rgba(200, 208, 224, 0.6)';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      c.stroke();
    }
  }

  function pompom(env, c, x, y, r) {
    const path = () => {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
    };
    plush(env, c, path, 9, x - r, y - r, r * 2, r * 2, x - r * 0.3, y - r * 0.35);
    const pts = [];
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    fuzz(env, c, pts, 10);
  }

  /** The brim: a plump roll of plush round the bottom of the hat, curving round it. */
  function brimPath(c) {
    c.beginPath();
    c.moveTo(32, 172);
    c.quadraticCurveTo(110, 150, 190, 172);
    c.bezierCurveTo(202, 176, 204, 200, 190, 204);
    c.quadraticCurveTo(110, 222, 32, 204);
    c.bezierCurveTo(18, 200, 20, 176, 32, 172);
    c.closePath();
  }

  function paintBrim(env, c) {
    plush(env, c, () => brimPath(c), 11, 22, 154, 182, 64, 104, 184);
    const pts = [];
    for (let i = 0; i <= 80; i++) {
      const u = i / 80;
      const x = 32 + 158 * u;
      pts.push([x, 172 - Math.sin(u * Math.PI) * 11]);
      pts.push([x, 204 + Math.sin(u * Math.PI) * 9]);
    }
    fuzz(env, c, pts, 12);
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'santa-hat',
    name: { tr: 'Noel Baba Şapkası', en: 'Santa Hat' },
    description: {
      tr: 'Peluş kenarlı kırmızı kadife Noel Baba şapkası; ucundaki ponpon hafifçe sallanır.',
      en: 'A red velvet Santa hat with a plush brim; the pompom on its tip sways gently.',
    },
    size: { width: W, height: H },

    resize(env) {
      const st = env.state;
      const s = env.scale;
      st.ox = (env.W - W * s) / 2;
      st.oy = env.H - H * s;
      const c = env.ctx.base;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);
      paintHat(env, c);
      paintBrim(env, c);
      c.restore();
      // the pompom, centred in its sprite
      const k = s * env.DPR;
      const size = POM.r * 2 + 12;
      const cv = env.util.canvas(size * k, size * k);
      const pc = cv.getContext('2d');
      pc.scale(k, k);
      pompom(env, pc, size / 2, size / 2, POM.r);
      st.pompom = cv;
      st.pomSize = size;
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      const t = env.time;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);
      // it swings a little on the end of the tip, like a pendulum
      c.translate(HANG.x, HANG.y);
      c.rotate(0.16 * Math.sin(t * 1.7) + 0.04 * Math.sin(t * 3.3));
      const size = st.pomSize;
      c.drawImage(st.pompom, -size / 2, POM.drop - size / 2, size, size);
      c.restore();
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
