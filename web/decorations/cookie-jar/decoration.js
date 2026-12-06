/*
 * Kurabiye kavanozu / Cookie jar
 *
 * A glass mason jar filled to the shoulders with a jumble of Christmas
 * treats: gingerbread men, iced star, tree and snowflake cookies, little
 * candy canes and peppermint swirls. Its lid is covered with red gingham
 * cloth, gathered at the neck with twine and a small red satin bow.
 *
 * It keeps still: nothing moves and a click does nothing. Everything is
 * drawn once, on the static canvas.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 200;
  const H = 284;
  const CX = 100;
  const JAR = {
    left: 36,
    right: 164,
    neckL: 56,
    neckR: 144,
    neckTop: 72,
    shoulder: 104,
    waist: 134,
    bottom: 266,
    r: 24,
  };
  const CLOTH = { top: 44, tie: 86, hem: 110, puff: 60, flare: 62, tieHalf: 46 };
  const TREATS = 46;
  const DOUGH = '#c27a3e';
  const COOKIE = '#dcaa62';
  const GINGHAM = ['#f6efe4', '#e2737c', '#b3192d'];

  /* ---------------- shapes ---------------- */

  /** The outline of the jar: neck, shoulders, body, rounded bottom. */
  function jarPath(c, inset = 0) {
    const { left, right, neckL, neckR, neckTop, shoulder, waist, bottom, r } = JAR;
    const l = left + inset;
    const rr = right - inset;
    const b = bottom - inset;
    c.beginPath();
    c.moveTo(neckL + inset, neckTop);
    c.lineTo(neckL + inset, shoulder);
    c.bezierCurveTo(neckL + inset, shoulder + 16, l, waist - 18, l, waist);
    c.lineTo(l, b - r);
    c.quadraticCurveTo(l, b, l + r, b);
    c.lineTo(rr - r, b);
    c.quadraticCurveTo(rr, b, rr, b - r);
    c.lineTo(rr, waist);
    c.bezierCurveTo(rr, waist - 18, neckR - inset, shoulder + 16, neckR - inset, shoulder);
    c.lineTo(neckR - inset, neckTop);
    c.closePath();
  }

  /** The cloth over the lid: a puff above the twine and a skirt with a wavy hem below it. */
  function clothPath(c) {
    const { top, tie, hem, puff, flare, tieHalf } = CLOTH;
    c.beginPath();
    c.moveTo(CX - tieHalf, tie);
    c.bezierCurveTo(CX - puff - 8, tie - 6, CX - puff + 2, top + 4, CX, top);
    c.bezierCurveTo(CX + puff - 2, top + 4, CX + puff + 8, tie - 6, CX + tieHalf, tie);
    c.bezierCurveTo(CX + tieHalf + 6, tie + 8, CX + flare - 2, hem - 12, CX + flare, hem - 2);
    hemWave(c, CX + flare, CX - flare);
    c.bezierCurveTo(CX - flare + 2, hem - 12, CX - tieHalf - 6, tie + 8, CX - tieHalf, tie);
    c.closePath();
  }

  const FOLDS = 9;
  function hemY(x) {
    const u = (x - (CX - CLOTH.flare)) / (CLOTH.flare * 2);
    return CLOTH.hem + 4.5 * Math.cos(u * Math.PI * 2 * (FOLDS / 2)) - 2 + 3 * Math.sin(u * Math.PI);
  }

  function hemWave(c, from, to) {
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const x = from + ((to - from) * i) / n;
      c.lineTo(x, hemY(x));
    }
  }

  /* ---------------- glass ---------------- */

  function paintGlassBack(env, c) {
    // a faint tint so the jar reads on any wallpaper
    jarPath(c);
    c.fillStyle = 'rgba(214, 232, 236, 0.10)';
    c.fill();
    // the thick glass bottom, seen from just above
    const yb = JAR.bottom - 10;
    c.fillStyle = 'rgba(200, 226, 232, 0.22)';
    c.beginPath();
    c.ellipse(CX, yb, (JAR.right - JAR.left) / 2 - 6, 8, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(CX, yb - 1, (JAR.right - JAR.left) / 2 - 12, 5.5, 0, Math.PI * 1.05, Math.PI * 1.95);
    c.stroke();
    // the back of the neck rim
    c.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    c.beginPath();
    c.ellipse(CX, JAR.shoulder + 2, (JAR.neckR - JAR.neckL) / 2, 6, 0, Math.PI, 0);
    c.stroke();
  }

  function paintGlassFront(env, c) {
    // the glass is thicker at its edges: a soft bright band just inside the outline
    c.save();
    jarPath(c);
    c.clip();
    c.filter = `blur(${3 * env.scale * env.DPR}px)`;
    jarPath(c);
    c.strokeStyle = 'rgba(235, 248, 250, 0.32)';
    c.lineWidth = 12;
    c.stroke();
    c.filter = 'none';
    c.restore();

    // long highlights down the left and right
    c.save();
    jarPath(c);
    c.clip();
    c.filter = `blur(${2 * env.scale * env.DPR}px)`;
    c.fillStyle = 'rgba(255, 255, 255, 0.5)';
    roundRect(c, JAR.left + 9, JAR.waist + 4, 9, 108, 4.5);
    c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.28)';
    roundRect(c, JAR.left + 23, JAR.waist + 14, 4, 70, 2);
    c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.22)';
    roundRect(c, JAR.right - 18, JAR.waist + 10, 5, 96, 2.5);
    c.fill();
    // a gleam on the left shoulder
    c.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(JAR.neckL + 5, JAR.shoulder + 6);
    c.quadraticCurveTo(JAR.left + 12, JAR.waist - 18, JAR.left + 10, JAR.waist + 2);
    c.stroke();
    c.filter = 'none';
    c.restore();

    // the front of the thick bottom
    c.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(CX, JAR.bottom - 10, (JAR.right - JAR.left) / 2 - 6, 8, 0, Math.PI * 0.08, Math.PI * 0.92);
    c.stroke();

    // a crisp outline: bright on dark wallpapers, a faint dark edge on light ones
    jarPath(c);
    c.strokeStyle = 'rgba(40, 62, 70, 0.35)';
    c.lineWidth = 1.6;
    c.stroke();
    jarPath(c, 0.8);
    c.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    c.lineWidth = 0.9;
    c.stroke();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  /* ---------------- cloth, twine and bow ---------------- */

  function ginghamPattern(env, c) {
    const k = env.scale * env.DPR;
    const cell = 5;
    const cv = env.util.canvas(cell * 2 * k, cell * 2 * k);
    const p = cv.getContext('2d');
    p.scale(k, k);
    p.fillStyle = GINGHAM[0];
    p.fillRect(0, 0, cell * 2, cell * 2);
    p.fillStyle = GINGHAM[1];
    p.fillRect(cell, 0, cell, cell * 2);
    p.fillRect(0, cell, cell * 2, cell);
    p.fillStyle = GINGHAM[2];
    p.fillRect(cell, cell, cell, cell);
    const pat = c.createPattern(cv, 'repeat');
    pat.setTransform(new root.DOMMatrix().scale(1 / k).rotate(-4));
    return pat;
  }

  function paintCloth(env, c) {
    const blur = (px) => `blur(${px * env.scale * env.DPR}px)`;
    clothPath(c);
    c.fillStyle = ginghamPattern(env, c);
    c.fill();

    c.save();
    clothPath(c);
    c.clip();
    // folds in the skirt: dark in the hollows, light on the ridges, fanning from the twine
    c.filter = blur(2.2);
    c.lineCap = 'round';
    for (let i = 0; i <= FOLDS; i++) {
      const u = i / FOLDS;
      const xh = CX - CLOTH.flare + u * CLOTH.flare * 2;
      const xt = CX - CLOTH.tieHalf + 4 + u * (CLOTH.tieHalf * 2 - 8);
      const dark = i % 2 === 1;
      c.strokeStyle = dark ? 'rgba(60, 8, 16, 0.42)' : 'rgba(255, 250, 240, 0.32)';
      c.lineWidth = dark ? 4 : 3;
      c.beginPath();
      c.moveTo(xt, CLOTH.tie + 2);
      c.lineTo(xh, hemY(xh) + 2);
      c.stroke();
    }
    // the puff: soft gathers toward the twine, light on top left, shade under the right
    for (let i = 0; i < 7; i++) {
      const x = CX - 40 + i * 13.3;
      c.strokeStyle = i % 2 ? 'rgba(60, 8, 16, 0.3)' : 'rgba(255, 250, 240, 0.25)';
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(CX + (x - CX) * 0.75, CLOTH.tie - 2);
      c.quadraticCurveTo(x, CLOTH.tie - 16, CX + (x - CX) * 1.05, CLOTH.top + 14);
      c.stroke();
    }
    c.filter = blur(7);
    c.fillStyle = 'rgba(255, 252, 245, 0.45)';
    c.beginPath();
    c.ellipse(CX - 18, CLOTH.top + 14, 30, 10, -0.15, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(40, 4, 10, 0.4)';
    c.beginPath();
    c.ellipse(CX + 44, CLOTH.tie - 6, 22, 16, 0, 0, Math.PI * 2);
    c.ellipse(CX + 52, CLOTH.hem - 6, 16, 18, 0, 0, Math.PI * 2);
    c.fill();
    // shade just under the twine, and round the edges
    c.fillStyle = 'rgba(40, 4, 10, 0.35)';
    c.fillRect(CX - 60, CLOTH.tie + 1, 120, 7);
    c.filter = blur(4);
    clothPath(c);
    c.strokeStyle = 'rgba(40, 4, 10, 0.45)';
    c.lineWidth = 7;
    c.stroke();
    c.filter = 'none';
    c.restore();

    // the hem's edge
    c.strokeStyle = 'rgba(120, 18, 30, 0.6)';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(CX + CLOTH.flare, hemY(CX + CLOTH.flare));
    hemWave(c, CX + CLOTH.flare, CX - CLOTH.flare);
    c.stroke();
  }

  function paintTwine(env, c) {
    const y = CLOTH.tie;
    const half = CLOTH.tieHalf + 1;
    for (let k = 0; k < 3; k++) {
      const yy = y - 3 + k * 2.6;
      c.strokeStyle = '#8a6a3e';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(CX - half, yy);
      c.quadraticCurveTo(CX, yy + 3.4, CX + half, yy);
      c.stroke();
      c.strokeStyle = '#d8bb86';
      c.lineWidth = 1.6;
      c.stroke();
      // twist of the fibres
      c.strokeStyle = 'rgba(110, 80, 40, 0.8)';
      c.lineWidth = 0.6;
      for (let x = CX - half + 2; x < CX + half - 1; x += 3) {
        const u = (x - (CX - half)) / (half * 2);
        const yc = yy + 3.4 * 2 * u * (1 - u) * 1;
        c.beginPath();
        c.moveTo(x, yc - 0.8);
        c.lineTo(x + 1.4, yc + 0.8);
        c.stroke();
      }
    }
  }

  /** Satin: dark at the edges, a sheen across the middle. */
  function satin(c, x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#5a0612');
    g.addColorStop(0.35, '#c41a2e');
    g.addColorStop(0.55, '#f2606c');
    g.addColorStop(0.75, '#b0142a');
    g.addColorStop(1, '#4e0510');
    return g;
  }

  function paintBow(env, c) {
    const bx = CX - 22;
    const by = CLOTH.tie + 1;
    // tails
    for (const side of [-1, 1]) {
      c.fillStyle = satin(c, bx, by, bx + side * 12, by + 20);
      c.beginPath();
      c.moveTo(bx - 2 * side, by);
      c.quadraticCurveTo(bx + side * 4, by + 10, bx + side * 7, by + 22);
      c.lineTo(bx + side * 11, by + 19);
      c.lineTo(bx + side * 13, by + 24);
      c.quadraticCurveTo(bx + side * 10, by + 10, bx + 3 * side, by);
      c.closePath();
      c.fill();
    }
    // loops
    for (const side of [-1, 1]) {
      c.fillStyle = satin(c, bx, by - 8, bx + side * 16, by + 6);
      c.beginPath();
      c.moveTo(bx, by);
      c.bezierCurveTo(bx + side * 6, by - 12, bx + side * 18, by - 11, bx + side * 16, by - 2);
      c.bezierCurveTo(bx + side * 15, by + 5, bx + side * 6, by + 4, bx, by);
      c.closePath();
      c.fill();
      // the inside of the loop
      c.fillStyle = 'rgba(50, 4, 10, 0.55)';
      c.beginPath();
      c.ellipse(bx + side * 9.5, by - 3.5, 3.4, 2, side * 0.3, 0, Math.PI * 2);
      c.fill();
    }
    // knot
    c.fillStyle = satin(c, bx - 3, by - 3, bx + 3, by + 4);
    c.beginPath();
    c.ellipse(bx, by, 3.6, 4.2, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255, 220, 220, 0.6)';
    c.beginPath();
    c.ellipse(bx - 1, by - 1.6, 1.4, 1, 0, 0, Math.PI * 2);
    c.fill();
  }

  /* ---------------- treats ---------------- */

  /*
   * Each treat is painted into its own sprite, 36 × 36 around its centre:
   * first its shape, then light and shade laid only over that shape
   * (source-atop), then icing and sprinkles on top.
   */

  /** Light from the top left, shade to the bottom right, only where the shape is. */
  function shade(c, light = 0.4, dark = 0.4) {
    c.globalCompositeOperation = 'source-atop';
    const g = c.createRadialGradient(-6, -8, 1, -2, -2, 20);
    g.addColorStop(0, `rgba(255, 236, 200, ${light})`);
    g.addColorStop(0.45, 'rgba(255, 236, 200, 0)');
    g.addColorStop(0.75, `rgba(60, 24, 6, ${dark * 0.5})`);
    g.addColorStop(1, `rgba(60, 24, 6, ${dark})`);
    c.fillStyle = g;
    c.fillRect(-18, -18, 36, 36);
    c.globalCompositeOperation = 'source-over';
  }

  /** A thin darker rim round whatever is painted, behind it, so the shape reads as baked and thick. */
  function rim(c, color) {
    c.globalCompositeOperation = 'destination-over';
    c.shadowColor = color; // only while painting sprites, never per frame
    c.shadowBlur = 0;
    for (const [dx, dy] of [
      [0.9, 1.1],
      [-0.5, 0.8],
      [0.8, -0.4],
    ]) {
      c.shadowOffsetX = dx * c.getTransform().a;
      c.shadowOffsetY = dy * c.getTransform().a;
      c.drawImage(c.canvas, 0, 0, c.canvas.width, c.canvas.height, -18, -18, 36, 36);
    }
    c.shadowColor = 'transparent';
    c.globalCompositeOperation = 'source-over';
  }

  function dot(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  function zigzag(c, x0, y0, x1, y1, n, amp) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const a = (i % 2 ? 1 : -1) * amp;
      c[i ? 'lineTo' : 'moveTo'](x0 + dx * u + nx * a, y0 + dy * u + ny * a);
    }
    c.stroke();
  }

  function starPath(c, R, r, n = 5) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / n;
      const rad = i % 2 ? r : R;
      c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad);
    }
    c.closePath();
  }

  const PAINT = {
    gingerbread(c) {
      c.fillStyle = DOUGH;
      c.strokeStyle = DOUGH;
      c.lineCap = 'round';
      c.lineWidth = 5.6;
      c.beginPath();
      c.moveTo(-4, -2);
      c.lineTo(-10, 2.5);
      c.moveTo(4, -2);
      c.lineTo(10, 2.5);
      c.moveTo(-2.6, 7);
      c.lineTo(-5.6, 13.5);
      c.moveTo(2.6, 7);
      c.lineTo(5.6, 13.5);
      c.stroke();
      roundRect(c, -5.4, -5, 10.8, 14, 4.5);
      c.fill();
      c.beginPath();
      c.arc(0, -10, 5.8, 0, Math.PI * 2);
      c.fill();
      rim(c, '#7a4520');
      shade(c, 0.35, 0.45);
      // icing
      c.strokeStyle = '#fffaf2';
      c.lineWidth = 0.9;
      c.lineJoin = 'round';
      zigzag(c, -8.4, 0.3, -10.6, 3.5, 4, 0.9);
      zigzag(c, 8.4, 0.3, 10.6, 3.5, 4, 0.9);
      zigzag(c, -4.4, 11.4, -6.4, 14.6, 4, 0.9);
      zigzag(c, 4.4, 11.4, 6.4, 14.6, 4, 0.9);
      dot(c, -2, -11, 0.85, '#3a1d0c');
      dot(c, 2, -11, 0.85, '#3a1d0c');
      c.strokeStyle = '#fffaf2';
      c.beginPath();
      c.arc(0, -9.4, 2.4, 0.25 * Math.PI, 0.75 * Math.PI);
      c.stroke();
      dot(c, 0, -1.6, 1.2, '#d42a3c');
      dot(c, 0, 2.2, 1.2, '#2f9a55');
      dot(c, 0, 6, 1.2, '#d42a3c');
      for (const [x, y] of [
        [-0.4, -2],
        [-0.4, 1.8],
        [-0.4, 5.6],
      ])
        dot(c, x, y, 0.4, 'rgba(255,255,255,0.8)');
    },

    star(c) {
      c.fillStyle = COOKIE;
      starPath(c, 13, 6.2);
      c.fill();
      rim(c, '#8a5a24');
      shade(c, 0.4, 0.45);
      c.strokeStyle = '#fffaf2';
      c.lineWidth = 1.3;
      c.lineJoin = 'round';
      starPath(c, 9.6, 4.6);
      c.stroke();
      const sprinkles = ['#d42a3c', '#2f9a55', '#f4c542', '#ffffff', '#4a8fd8'];
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4;
        const r = 1 + (i % 3) * 1.4;
        c.save();
        c.translate(Math.cos(a) * r, Math.sin(a) * r);
        c.rotate(a);
        c.fillStyle = sprinkles[i % sprinkles.length];
        c.fillRect(-1, -0.35, 2, 0.7);
        c.restore();
      }
    },

    tree(c) {
      const tree = (k) => {
        c.beginPath();
        c.moveTo(0, -14 * k);
        c.lineTo(9 * k, -3 * k);
        c.lineTo(5 * k, -3 * k);
        c.lineTo(11.5 * k, 7 * k);
        c.lineTo(-11.5 * k, 7 * k);
        c.lineTo(-5 * k, -3 * k);
        c.lineTo(-9 * k, -3 * k);
        c.closePath();
      };
      c.fillStyle = COOKIE;
      tree(1);
      c.fill();
      roundRect(c, -2.8, 6, 5.6, 6.5, 1.4);
      c.fill();
      rim(c, '#8a5a24');
      shade(c, 0.35, 0.45);
      // green icing, a little inside the edge
      c.fillStyle = '#2f8f4e';
      c.save();
      c.translate(0, 0.6);
      tree(0.82);
      c.fill();
      c.globalCompositeOperation = 'source-atop';
      const g = c.createLinearGradient(-8, -10, 6, 8);
      g.addColorStop(0, 'rgba(180, 255, 200, 0.5)');
      g.addColorStop(0.5, 'rgba(180, 255, 200, 0)');
      g.addColorStop(1, 'rgba(0, 40, 10, 0.35)');
      c.fillStyle = g;
      c.fillRect(-14, -14, 28, 24);
      c.restore();
      c.globalCompositeOperation = 'source-over';
      for (const [x, y, col] of [
        [-3, 3, '#d42a3c'],
        [4, 1, '#f4c542'],
        [0, -4, '#ffffff'],
        [-5.5, 5.4, '#f4c542'],
        [6, 5.4, '#d42a3c'],
        [1.5, 4.6, '#ffffff'],
      ])
        dot(c, x, y, 1.05, col);
      c.fillStyle = '#f4c542';
      c.save();
      c.translate(0, -11.6);
      starPath(c, 2.8, 1.2);
      c.fill();
      c.restore();
    },

    snowflake(c) {
      c.fillStyle = COOKIE;
      c.beginPath();
      c.arc(0, 0, 11.5, 0, Math.PI * 2);
      c.fill();
      rim(c, '#8a5a24');
      shade(c, 0.35, 0.45);
      c.fillStyle = '#c8283a';
      c.beginPath();
      c.arc(0, 0, 9.4, 0, Math.PI * 2);
      c.fill();
      c.save();
      c.beginPath();
      c.arc(0, 0, 9.4, 0, Math.PI * 2);
      c.clip();
      const g = c.createRadialGradient(-4, -5, 0, 0, 0, 10);
      g.addColorStop(0, 'rgba(255, 190, 190, 0.6)');
      g.addColorStop(0.5, 'rgba(255, 190, 190, 0)');
      g.addColorStop(1, 'rgba(60, 0, 10, 0.4)');
      c.fillStyle = g;
      c.fillRect(-10, -10, 20, 20);
      c.restore();
      c.strokeStyle = '#fffaf2';
      c.lineWidth = 1;
      c.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        c.save();
        c.rotate((i * Math.PI) / 3);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, -7);
        c.moveTo(0, -4.2);
        c.lineTo(-1.8, -6);
        c.moveTo(0, -4.2);
        c.lineTo(1.8, -6);
        c.stroke();
        c.restore();
      }
      dot(c, 0, 0, 1.1, '#fffaf2');
    },

    cane(c, green) {
      const path = () => {
        c.beginPath();
        c.moveTo(3, 14);
        c.lineTo(3, -6);
        c.arc(-2.4, -6, 5.4, 0, Math.PI, true);
        c.lineTo(-7.8, -3);
      };
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.lineWidth = 4.4;
      c.strokeStyle = '#fbf6ef';
      path();
      c.stroke();
      c.lineCap = 'butt';
      c.strokeStyle = green ? '#2c9450' : '#d0203a';
      c.setLineDash([2.4, 2.6]);
      c.lineWidth = 4.4;
      path();
      c.stroke();
      c.setLineDash([]);
      rim(c, 'rgba(120, 40, 50, 0.7)');
      // round it: shade on one side of the stick, a glossy line on the other
      c.globalCompositeOperation = 'source-atop';
      c.lineCap = 'round';
      c.strokeStyle = 'rgba(70, 10, 20, 0.35)';
      c.lineWidth = 2;
      c.save();
      c.translate(1.2, 0.6);
      path();
      c.stroke();
      c.restore();
      c.globalCompositeOperation = 'source-over';
      c.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      c.lineWidth = 0.8;
      c.save();
      c.translate(-1, -0.6);
      c.beginPath();
      c.moveTo(3, 12);
      c.lineTo(3, -6);
      c.arc(-2.4, -6, 5.2, 0, Math.PI * 0.6, true);
      c.stroke();
      c.restore();
    },

    mint(c) {
      c.fillStyle = '#fdfaf5';
      c.beginPath();
      c.arc(0, 0, 9, 0, Math.PI * 2);
      c.fill();
      rim(c, 'rgba(140, 40, 50, 0.6)');
      // pinwheel swirl
      c.fillStyle = '#d0203a';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(Math.cos(a + 0.9) * 5, Math.sin(a + 0.9) * 5, Math.cos(a) * 9, Math.sin(a) * 9);
        c.arc(0, 0, 9, a, a + 0.45);
        c.quadraticCurveTo(Math.cos(a + 1.2) * 4, Math.sin(a + 1.2) * 4, 0, 0);
        c.fill();
      }
      shade(c, 0.2, 0.35);
      c.fillStyle = 'rgba(255, 255, 255, 0.85)';
      c.beginPath();
      c.ellipse(-3.4, -4, 2.6, 1.3, -0.6, 0, Math.PI * 2);
      c.fill();
    },
  };

  /** Which treats go in, and how often. */
  const KINDS = [
    ['gingerbread', 0.22],
    ['star', 0.17],
    ['tree', 0.15],
    ['snowflake', 0.12],
    ['cane', 0.11],
    ['caneGreen', 0.07],
    ['mint', 0.16],
  ];

  function pickKind(r) {
    let acc = 0;
    for (const [k, w] of KINDS) {
      acc += w;
      if (r < acc) return k;
    }
    return KINDS[0][0];
  }

  function treatSprite(env, kind) {
    return sprite(env, 36, 36, (c) => {
      c.translate(18, 18);
      if (kind === 'caneGreen') PAINT.cane(c, true);
      else PAINT[kind](c);
    });
  }

  /** The top of the pile, a little uneven. */
  function pileTop(x) {
    return JAR.shoulder + 26 + 5 * Math.sin(x * 0.09) + 3 * Math.sin(x * 0.23 + 1);
  }

  /** Treats tumbled into the jar, from the bottom up. */
  function fillJar(rnd) {
    const out = [];
    let tries = 0;
    while (out.length < TREATS && tries < 4000) {
      tries++;
      const x = JAR.left + 6 + rnd() * (JAR.right - JAR.left - 12);
      const y = JAR.bottom - 10 - rnd() * (JAR.bottom - 10 - pileTop(x));
      if (out.some((t) => Math.hypot(t.x - x, t.y - y) < 16.5)) continue;
      out.push({ x, y, kind: pickKind(rnd()), rot: (rnd() - 0.5) * 2.4, size: 0.98 + rnd() * 0.24 });
    }
    // lower treats were dropped in first, so the higher ones lie over them
    return out.sort((a, b) => b.y - a.y + (rnd() - 0.5) * 30);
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

  function paintTreats(env, c, treats, sprites) {
    const k = env.scale * env.DPR;
    c.save();
    jarPath(c, 2.5);
    c.clip();
    // a little warm dimness at the back, so the pile has depth
    c.fillStyle = 'rgba(70, 36, 14, 0.18)';
    c.fillRect(JAR.left, pileTop(CX) - 20, JAR.right - JAR.left, JAR.bottom);
    for (const t of treats) {
      const img = sprites[t.kind];
      const sz = 36 * t.size;
      c.save();
      c.translate(t.x, t.y);
      c.rotate(t.rot);
      // its shadow on whatever is under it
      c.filter = `blur(${1.6 * k}px) brightness(0) opacity(0.45)`;
      c.drawImage(img, -sz / 2 + 1.2, -sz / 2 + 2, sz, sz);
      c.filter = 'none';
      c.drawImage(img, -sz / 2, -sz / 2, sz, sz);
      c.restore();
    }
    c.restore();
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'cookie-jar',
    name: { tr: 'Kurabiye kavanozu', en: 'Cookie jar' },
    description: {
      tr: 'Yılbaşı kurabiyeleri ve baston şekerlerle dolu, kareli bez kapaklı ve kurdeleli cam kavanoz.',
      en: 'A glass jar full of Christmas cookies and candy canes, with a gingham cloth lid and a bow.',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.treats = fillJar(env.util.prng(2027));
    },

    resize(env) {
      const st = env.state;
      const s = env.scale;
      st.ox = (env.W - W * s) / 2;
      st.oy = env.H - H * s;
      const sprites = {};
      for (const [kind] of KINDS) sprites[kind] = treatSprite(env, kind);

      const c = env.ctx.base;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);
      c.save();
      c.scale(1, 0.16);
      env.util.glow(c, CX + 4, (JAR.bottom + 2) / 0.16, 82, 'rgba(0, 0, 0, 0.4)');
      c.restore();
      paintGlassBack(env, c);
      paintTreats(env, c, st.treats, sprites);
      paintGlassFront(env, c);
      paintCloth(env, c);
      paintTwine(env, c);
      paintBow(env, c);
      c.restore();
    },

    // nothing moves
    draw() {},
  });
})(typeof window !== 'undefined' ? window : globalThis);
