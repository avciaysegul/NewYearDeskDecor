/*
 * Noel Baba / Santa Claus
 *
 * A plush toy Santa seen from the side, turned three-quarters to the right,
 * a big burlap sack of presents on his back, its neck over his shoulder in
 * his hand: red velvet suit trimmed with white plush, a black belt with a
 * gold buckle, soft black boots, a big fluffy beard, a round nose, rosy
 * cheeks and a floppy hat. Everything is shaded round, like a soft toy.
 *
 * Idle:   he blinks now and then and sways gently from side to side.
 * Click:  he waves his mittened hand, his eyes smile, and "Ho ho ho!" pops
 *         up beside him.
 *
 * His body (with the sack) is a sprite drawn swaying about his feet; the
 * waving arm is a sprite on top, swung about his shoulder; the eyes and the
 * greeting are drawn live.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 230;
  const H = 290;
  const X = 110;
  const FEET = { x: X, y: 280 };
  const SHOULDER = { x: 146, y: 168 }; // the waving arm's shoulder (the near one)
  // the head, and the line down the middle of the face (turned to the right, so it sits right of centre)
  const HEAD = { x: 114, y: 108, rx: 28, ry: 27 };
  const MID = HEAD.x + 9;
  const EYES = [
    [MID + 10, HEAD.y - 3, 1], // near eye
    [MID - 9, HEAD.y - 3, 0.75], // far eye, narrower as it turns away
  ];
  const WAVE = { dur: 2.6 };
  const ARM = { rest: 0.12, up: -2.15 }; // radians from hanging straight down

  const RED = ['#5a0610', '#a00c1c', '#d0121f', '#ef4452'];

  /* ---------------- materials ---------------- */

  /** Velvet: a filled shape, deep at its edges, a soft sheen where the light falls. */
  function velvet(c, k, path, sheens, color = RED[2]) {
    c.fillStyle = color;
    path();
    c.fill();
    c.save();
    path();
    c.clip();
    c.filter = `blur(${6 * k}px)`;
    c.strokeStyle = 'rgba(60, 0, 8, 0.75)';
    c.lineWidth = 16;
    path();
    c.stroke();
    c.filter = `blur(${8 * k}px)`;
    c.fillStyle = 'rgba(255, 110, 120, 0.42)';
    for (const [x, y, rx, ry] of sheens) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.filter = 'none';
    c.restore();
  }

  /** White plush: soft, rounded, with fine hairs and a fuzzy edge. */
  function plush(env, c, k, path, seed, box, tint = '#f7f8fb') {
    const rnd = env.util.prng(seed);
    const [x0, y0, w, h] = box;
    c.fillStyle = tint;
    path();
    c.fill();
    c.save();
    path();
    c.clip();
    c.filter = `blur(${5 * k}px)`;
    c.strokeStyle = 'rgba(120, 132, 165, 0.6)';
    c.lineWidth = 12;
    path();
    c.stroke();
    c.fillStyle = 'rgba(255, 255, 255, 0.9)';
    c.beginPath();
    c.ellipse(x0 + w * 0.4, y0 + h * 0.35, w * 0.3, h * 0.25, 0, 0, Math.PI * 2);
    c.fill();
    c.filter = 'none';
    c.lineCap = 'round';
    for (let i = 0; i < (w * h) / 3; i++) {
      const x = x0 + rnd() * w;
      const y = y0 + rnd() * h;
      const a = rnd() * Math.PI * 2;
      const l = 1 + rnd() * 1.6;
      c.strokeStyle = rnd() < 0.6 ? 'rgba(255, 255, 255, 0.4)' : 'rgba(150, 160, 190, 0.12)';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      c.stroke();
    }
    c.restore();
  }

  /* ---------------- shapes (turned three-quarters to the right) ---------------- */

  const bodyPath = (c) => {
    c.beginPath();
    c.moveTo(92, 146);
    c.bezierCurveTo(62, 158, 54, 214, 64, 250);
    c.quadraticCurveTo(104, 270, 150, 256);
    c.bezierCurveTo(176, 236, 178, 182, 150, 156); // the belly, round and forward
    c.quadraticCurveTo(124, 140, 92, 146);
    c.closePath();
  };

  /** The hem: a plush ring round the bottom of the coat, seen a little from above. */
  const hemPath = (c) => {
    c.beginPath();
    c.moveTo(60, 236);
    c.quadraticCurveTo(110, 252, 164, 234);
    c.quadraticCurveTo(170, 246, 160, 255);
    c.quadraticCurveTo(106, 272, 62, 257);
    c.quadraticCurveTo(54, 247, 60, 236);
    c.closePath();
  };

  /** The trim down the front: from under the beard's point, curving round the belly to the hem. */
  const frontTrim = (c) => {
    c.beginPath();
    c.moveTo(MID - 4, 178);
    c.bezierCurveTo(MID + 14, 198, MID + 18, 224, MID + 14, 252);
    c.lineTo(MID, 254);
    c.bezierCurveTo(MID + 4, 226, MID + 2, 200, MID - 14, 182);
    c.closePath();
  };

  /** The belt, round the body: it dips as it comes round towards us. */
  const beltPath = (c) => {
    c.beginPath();
    c.moveTo(56, 208);
    c.quadraticCurveTo(110, 226, 176, 204);
    c.lineTo(176, 218);
    c.quadraticCurveTo(110, 240, 56, 222);
    c.closePath();
  };

  /** The beard hangs from his cheeks, centred on the face, full and round over his chest. */
  const beardPath = (c) => {
    c.beginPath();
    c.moveTo(HEAD.x - 20, HEAD.y + 6);
    c.bezierCurveTo(HEAD.x - 26, HEAD.y + 40, MID - 12, HEAD.y + 70, MID + 2, HEAD.y + 74);
    c.bezierCurveTo(MID + 18, HEAD.y + 70, HEAD.x + 40, HEAD.y + 40, HEAD.x + 28, HEAD.y + 6);
    c.quadraticCurveTo(MID, HEAD.y + 20, HEAD.x - 20, HEAD.y + 6);
    c.closePath();
  };

  /**
   * The hat sits square on his head; its tip flops over and down behind.
   * One outline, so the velvet shades as one piece with no seam.
   */
  const hatPath = (c) => {
    const { x, y } = HEAD;
    c.beginPath();
    c.moveTo(x + 28, y - 16); // brim, right
    c.bezierCurveTo(x + 30, y - 32, x + 28, y - 50, x + 14, y - 57); // up the crown's right side
    c.bezierCurveTo(x + 2, y - 62, x - 12, y - 62, x - 22, y - 56); // over the top
    c.bezierCurveTo(x - 36, y - 46, x - 44, y - 30, x - 46, y - 8); // the tip, falling behind
    c.lineTo(x - 36, y - 6);
    c.bezierCurveTo(x - 34, y - 24, x - 30, y - 34, x - 24, y - 40); // back up the tip's inside
    c.quadraticCurveTo(x - 28, y - 28, x - 27, y - 16); // down the crown's left side to the brim
    c.closePath();
  };

  /** A wrapped present, seen a little from above: front, top and side, ribbon and bow. */
  function present(c, x, y, w, h, d, rot, paper, ribbon) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    const dx = d * 0.7;
    const dy = -d * 0.5;
    const shade = (hex, k) => {
      const n = parseInt(hex.slice(1), 16);
      return `rgb(${Math.round((n >> 16) * k)}, ${Math.round(((n >> 8) & 255) * k)}, ${Math.round((n & 255) * k)})`;
    };
    c.fillStyle = shade(paper, 0.7); // side
    c.beginPath();
    c.moveTo(w / 2, -h / 2);
    c.lineTo(w / 2 + dx, -h / 2 + dy);
    c.lineTo(w / 2 + dx, h / 2 + dy);
    c.lineTo(w / 2, h / 2);
    c.closePath();
    c.fill();
    c.fillStyle = paper; // front
    c.fillRect(-w / 2, -h / 2, w, h);
    c.beginPath(); // top, lit
    c.moveTo(-w / 2, -h / 2);
    c.lineTo(-w / 2 + dx, -h / 2 + dy);
    c.lineTo(w / 2 + dx, -h / 2 + dy);
    c.lineTo(w / 2, -h / 2);
    c.closePath();
    c.fillStyle = paper;
    c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.28)';
    c.fill();
    // ribbon over the front and the top
    c.fillStyle = ribbon;
    c.fillRect(-1.6, -h / 2, 3.2, h);
    c.beginPath();
    c.moveTo(-1.6, -h / 2);
    c.lineTo(-1.6 + dx, -h / 2 + dy);
    c.lineTo(1.6 + dx, -h / 2 + dy);
    c.lineTo(1.6, -h / 2);
    c.fill();
    // bow on top
    const bx = dx / 2;
    const by = -h / 2 + dy / 2;
    c.beginPath();
    c.ellipse(bx - 3.2, by - 1.5, 3.4, 2.2, -0.5, 0, Math.PI * 2);
    c.ellipse(bx + 3.2, by - 1.5, 3.4, 2.2, 0.5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(0, 0, 0, 0.2)';
    c.fillRect(w / 2 - 0.5, -h / 2, 1, h); // the corner
    c.restore();
  }

  /** The sack on his back: round and full, its open mouth up by his shoulder, brimming with presents. */
  function paintSack(env, c, k) {
    const rnd = env.util.prng(41);
    const sack = () => {
      c.beginPath();
      c.moveTo(92, 132);
      c.bezierCurveTo(76, 120, 30, 116, 20, 166);
      c.bezierCurveTo(14, 212, 50, 236, 80, 226);
      c.bezierCurveTo(98, 216, 102, 168, 92, 132);
      c.closePath();
    };
    const g = c.createRadialGradient(42, 160, 6, 56, 178, 66);
    g.addColorStop(0, '#d8aa70');
    g.addColorStop(0.6, '#a2723e');
    g.addColorStop(1, '#5e3e1e');
    c.fillStyle = g;
    sack();
    c.fill();
    c.save();
    sack();
    c.clip();
    c.strokeStyle = 'rgba(70, 44, 18, 0.22)';
    c.lineWidth = 0.6;
    for (let i = 0; i < 34; i++) {
      c.beginPath();
      c.ellipse(58, 120 + i * 3.6, 46, 6, 0, 0, Math.PI);
      c.stroke();
    }
    for (let x = 14; x < 104; x += 3.2) {
      c.beginPath();
      c.moveTo(x + rnd(), 116);
      c.quadraticCurveTo(x + (x - 58) * 0.2, 180, x + rnd(), 240);
      c.stroke();
    }
    c.filter = `blur(${5 * k}px)`;
    c.fillStyle = 'rgba(255, 230, 180, 0.35)';
    c.beginPath();
    c.ellipse(40, 168, 14, 18, -0.3, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(40, 24, 8, 0.65)';
    c.lineWidth = 18;
    sack();
    c.stroke();
    c.filter = 'none';
    c.restore();

    // the open mouth: dark inside, then the presents, then its front lip over them
    const mouth = { x: 60, y: 126, rx: 32, ry: 9, rot: -0.1 };
    c.fillStyle = '#2e1c0c';
    c.beginPath();
    c.ellipse(mouth.x, mouth.y, mouth.rx, mouth.ry, mouth.rot, 0, Math.PI * 2);
    c.fill();
    // a candy cane among them
    c.save();
    c.lineCap = 'round';
    const cane = () => {
      c.beginPath();
      c.moveTo(80, 128);
      c.lineTo(82, 98);
      c.arc(88, 98, 6, Math.PI, 0);
    };
    c.strokeStyle = '#fffaf5';
    c.lineWidth = 4;
    cane();
    c.stroke();
    c.strokeStyle = '#d81f34';
    c.setLineDash([2.4, 2.6]);
    cane();
    c.stroke();
    c.restore();
    for (const [x, y, w, h, d, rot, paper, ribbon] of [
      [44, 117, 18, 16, 10, -0.35, '#2f8a4e', '#f2cf7a'],
      [64, 111, 16, 20, 9, 0.05, '#2f63c9', '#ffffff'],
      [34, 128, 14, 12, 8, -0.5, '#c8102e', '#ffffff'],
      [56, 125, 20, 14, 10, -0.15, '#8a3aa8', '#f2cf7a'],
      [76, 122, 14, 14, 8, 0.25, '#e8b23a', '#c8102e'],
      [84, 129, 12, 10, 7, 0.4, '#c8102e', '#2f8a4e'],
    ]) {
      present(c, x, y, w, h, d, rot, paper, ribbon);
    }
    // the front lip of the sack, gathered in folds, over the presents' bottoms
    c.fillStyle = '#a2723e';
    c.beginPath();
    c.ellipse(mouth.x, mouth.y, mouth.rx + 2, mouth.ry + 2, mouth.rot, 0, Math.PI);
    c.ellipse(mouth.x, mouth.y + 6, mouth.rx, mouth.ry, mouth.rot, Math.PI, 0, true);
    c.fill();
    c.strokeStyle = 'rgba(60, 36, 14, 0.5)';
    c.lineWidth = 0.9;
    for (let i = 0; i < 9; i++) {
      const a = 0.2 + (i / 8) * (Math.PI - 0.4);
      const fx = mouth.x + Math.cos(a) * mouth.rx;
      const fy = mouth.y + Math.sin(a) * mouth.ry;
      c.beginPath();
      c.moveTo(fx, fy - 1);
      c.lineTo(fx + 1, fy + 7);
      c.stroke();
    }
  }

  /** His far arm, reaching back from his shoulder to hold the sack's lip, left of his head. */
  function paintFarArm(env, c, k) {
    const sleeve = () => {
      c.beginPath();
      c.moveTo(86, 170);
      c.bezierCurveTo(72, 160, 70, 146, 74, 136);
      c.lineTo(86, 138);
      c.bezierCurveTo(86, 148, 92, 156, 100, 162);
      c.closePath();
    };
    velvet(c, k, sleeve, [[80, 152, 4, 10]], '#b00e1e');
    plush(
      env,
      c,
      k,
      () => {
        c.beginPath();
        c.ellipse(80, 137, 8, 5, 0.1, 0, Math.PI * 2);
      },
      3,
      [71, 131, 18, 12],
    );
    const mitt = () => {
      c.beginPath();
      c.ellipse(80, 128, 8, 8, -0.2, 0, Math.PI * 2);
      c.ellipse(86, 123, 3.2, 4.6, 0.5, 0, Math.PI * 2);
    };
    plush(env, c, k, mitt, 4, [71, 118, 20, 20], '#eef0f5');
  }

  function paintBody(env, c) {
    const k = env.scale * env.DPR;
    c.save();
    c.scale(1, 0.2);
    env.util.glow(c, X + 6, 280 / 0.2, 76, 'rgba(0, 0, 0, 0.35)');
    c.restore();

    // the far boot, then the near one, toes pointing the way he faces
    for (const [bx, by, shade] of [
      [90, 270, '#18161a'],
      [128, 274, '#24222a'],
    ]) {
      const boot = () => {
        c.beginPath();
        c.moveTo(bx - 16, by - 10);
        c.lineTo(bx + 10, by - 10);
        c.bezierCurveTo(bx + 26, by - 10, bx + 32, by - 2, bx + 30, by + 4);
        c.quadraticCurveTo(bx + 8, by + 9, bx - 16, by + 6);
        c.closePath();
      };
      c.fillStyle = shade;
      boot();
      c.fill();
      // leather shine on the toe and along the top
      c.fillStyle = 'rgba(255, 255, 255, 0.22)';
      c.beginPath();
      c.ellipse(bx + 18, by - 4, 7, 2.6, -0.2, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(0, 0, 0, 0.5)';
      c.fillRect(bx - 16, by + 3, 46, 2.5); // the sole
    }

    paintSack(env, c, k);

    velvet(c, k, () => bodyPath(c), [
      [140, 196, 14, 26],
      [96, 180, 12, 18],
    ]);
    c.save();
    bodyPath(c);
    c.clip();
    const belt = c.createLinearGradient(0, 206, 0, 236);
    belt.addColorStop(0, '#3a3436');
    belt.addColorStop(0.5, '#1a1618');
    belt.addColorStop(1, '#0a0808');
    c.fillStyle = belt;
    beltPath(c);
    c.fill();
    c.restore();
    plush(env, c, k, () => frontTrim(c), 5, [122, 164, 32, 88]);
    // the buckle, turned with him
    const buckle = c.createLinearGradient(138, 210, 156, 228);
    buckle.addColorStop(0, '#fff1c2');
    buckle.addColorStop(0.5, '#d8b26a');
    buckle.addColorStop(1, '#7a5a1c');
    c.strokeStyle = buckle;
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(146, 219, 8, 9, 0.1, 0, Math.PI * 2);
    c.stroke();
    plush(env, c, k, () => hemPath(c), 6, [54, 230, 118, 44]);
    paintFarArm(env, c, k);

    // head: face turned to the right; its features all sit on the centre line MID
    const { x: hx, y: hy, rx, ry } = HEAD;
    const face = c.createRadialGradient(MID + 4, hy - 8, 4, hx, hy, rx + 4);
    face.addColorStop(0, '#ffe4d0');
    face.addColorStop(0.7, '#f4c4a2');
    face.addColorStop(1, '#d89a78');
    c.fillStyle = face;
    c.beginPath();
    c.ellipse(hx, hy, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
    // ear on the far side
    c.fillStyle = '#e8ab8a';
    c.beginPath();
    c.ellipse(hx - rx + 3, hy + 2, 5, 8, -0.15, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.filter = `blur(${3 * k}px)`;
    c.fillStyle = 'rgba(240, 110, 120, 0.55)';
    c.beginPath();
    c.ellipse(MID + 11, hy + 8, 6, 4.5, 0, 0, Math.PI * 2);
    c.ellipse(MID - 14, hy + 8, 5, 4, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
    plush(env, c, k, () => beardPath(c), 7, [hx - 30, hy + 4, 74, 72]);
    // moustache: two curls either side of the nose, the far one smaller
    const moustache = () => {
      c.beginPath();
      c.ellipse(MID + 9, hy + 17, 12, 6, 0.2, 0, Math.PI * 2);
      c.ellipse(MID - 8, hy + 17, 9, 5, -0.25, 0, Math.PI * 2);
    };
    plush(env, c, k, moustache, 8, [MID - 18, hy + 10, 34, 14]);
    const nose = c.createRadialGradient(MID + 1, hy + 6, 0.5, MID + 3, hy + 9, 7);
    nose.addColorStop(0, '#ffc8b4');
    nose.addColorStop(1, '#de7a64');
    c.fillStyle = nose;
    c.beginPath();
    c.ellipse(MID + 3, hy + 9, 6.5, 6, 0, 0, Math.PI * 2);
    c.fill();
    for (const [ex, ey, w] of EYES) {
      const brow = () => {
        c.beginPath();
        c.ellipse(ex, ey - 8, 6 * w, 2.8, -0.08, 0, Math.PI * 2);
      };
      plush(env, c, k, brow, 9 + ex, [ex - 7, ey - 11, 14, 6]);
    }

    // hat, its brim round the head, and the pompom on its tip behind
    velvet(c, k, () => hatPath(c), [
      [hx, hy - 40, 12, 8],
      [hx - 34, hy - 30, 4, 10],
    ]);
    const brim = () => {
      c.beginPath();
      c.ellipse(hx + 1, hy - 17, rx + 4, 9, 0, 0, Math.PI * 2);
    };
    plush(env, c, k, brim, 11, [hx - rx - 3, hy - 26, rx * 2 + 8, 18]);
    const pom = () => {
      c.beginPath();
      c.arc(hx - 41, hy - 2, 9, 0, Math.PI * 2);
    };
    plush(env, c, k, pom, 12, [hx - 50, hy - 11, 18, 18]);
  }

  /** The waving arm, its shoulder at (0, 0), hanging straight down. */
  function paintArm(env, c) {
    const k = env.scale * env.DPR;
    const sleeve = () => {
      c.beginPath();
      c.moveTo(-11, -4);
      c.bezierCurveTo(-14, 16, -12, 34, -9, 46);
      c.lineTo(9, 46);
      c.bezierCurveTo(12, 34, 13, 14, 10, -4);
      c.closePath();
    };
    velvet(c, k, sleeve, [[-3, 18, 5, 14]]);
    plush(
      env,
      c,
      k,
      () => {
        c.beginPath();
        c.roundRect(-12, 42, 24, 10, 5);
      },
      13,
      [-12, 42, 24, 10],
    );
    const mitt = () => {
      c.beginPath();
      c.ellipse(0, 60, 10, 11, 0, 0, Math.PI * 2);
      c.ellipse(-9, 55, 4, 6, -0.5, 0, Math.PI * 2); // thumb
    };
    plush(env, c, k, mitt, 14, [-14, 48, 26, 24], '#eef0f5');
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

  function greetingSprite(env) {
    return sprite(env, 120, 40, (c) => {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '800 22px "Segoe Script", "Comic Sans MS", "Trebuchet MS", sans-serif';
      c.lineJoin = 'round';
      c.strokeStyle = '#ffffff';
      c.lineWidth = 5;
      c.strokeText('Ho ho ho!', 60, 20);
      c.fillStyle = '#c8102e';
      c.fillText('Ho ho ho!', 60, 20);
    });
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'santa-claus',
    name: { tr: 'Noel Baba', en: 'Santa Claus' },
    description: {
      tr: 'Omzunda hediye çuvalıyla peluş Noel Baba; göz kırpar, tıklayınca el sallayıp "Ho ho ho!" der.',
      en: 'A plush Santa with his sack of presents; he blinks, and a click makes him wave: "Ho ho ho!"',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.wave = -1;
      st.blink = -1;
      st.nextBlink = 2 + Math.random() * 2;
    },

    resize(env) {
      const st = env.state;
      const s = env.scale;
      st.ox = (env.W - W * s) / 2;
      st.oy = env.H - H * s;
      st.body = sprite(env, W, H, (c) => paintBody(env, c));
      st.armW = 40;
      st.armH = 80;
      st.arm = sprite(env, st.armW, st.armH, (c) => {
        c.translate(st.armW / 2, 8);
        paintArm(env, c);
      });
      st.greeting = greetingSprite(env);
    },

    update(env, dt) {
      const st = env.state;
      if (st.wave >= 0) {
        st.wave += dt / WAVE.dur;
        if (st.wave >= 1) st.wave = -1;
      }
      if (st.blink < 0 && st.wave < 0 && env.time > st.nextBlink) {
        st.blink = 0;
        st.nextBlink = env.time + 2.5 + Math.random() * 3;
      }
      if (st.blink >= 0) {
        st.blink += dt / 0.2;
        if (st.blink >= 1) st.blink = -1;
      }
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      const t = env.time;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);

      // a gentle sway from side to side, about his feet
      c.save();
      c.translate(FEET.x, FEET.y);
      c.rotate(0.035 * Math.sin(t * 1.2));
      c.translate(0, -Math.abs(Math.sin(t * 1.2)) * 1.5);
      c.translate(-FEET.x, -FEET.y);
      c.drawImage(st.body, 0, 0, W, H);

      // eyes: open, blinking, or smiling while he waves
      const happy = st.wave >= 0 && st.wave < 0.92;
      for (const [ex, ey, w] of EYES) {
        if (happy) {
          c.strokeStyle = '#2a1a14';
          c.lineWidth = 2.2;
          c.lineCap = 'round';
          c.beginPath();
          c.ellipse(ex, ey + 2, 3.6 * w, 3.6, 0, Math.PI * 1.15, Math.PI * 1.85);
          c.stroke();
        } else {
          const open = st.blink >= 0 ? Math.abs(Math.cos(st.blink * Math.PI)) : 1;
          c.fillStyle = '#1e1410';
          c.beginPath();
          c.ellipse(ex, ey, 3 * w, 3.8 * Math.max(0.15, open), 0, 0, Math.PI * 2);
          c.fill();
          if (open > 0.5) {
            c.fillStyle = '#ffffff';
            c.beginPath();
            c.arc(ex + 0.8, ey - 1.4, 1, 0, Math.PI * 2);
            c.fill();
          }
        }
      }

      // the free arm: hanging by his side, or up and waving
      let angle = ARM.rest + 0.03 * Math.sin(t * 1.2 + 1);
      if (st.wave >= 0) {
        const p = st.wave;
        const up = p < 0.18 ? p / 0.18 : p > 0.82 ? (1 - p) / 0.18 : 1;
        const e = up * up * (3 - 2 * up);
        angle = ARM.rest + (ARM.up - ARM.rest) * e + Math.sin(p * Math.PI * 10) * 0.32 * e;
      }
      c.save();
      c.translate(SHOULDER.x, SHOULDER.y);
      c.rotate(angle);
      c.drawImage(st.arm, -st.armW / 2, -8, st.armW, st.armH);
      c.restore();
      c.restore();

      // "Ho ho ho!" pops up beside him
      if (st.wave >= 0) {
        const p = st.wave;
        const pop = Math.min(1, p / 0.12);
        const bounce = 1 + Math.sin(Math.min(1, p / 0.25) * Math.PI) * 0.18;
        c.globalAlpha = pop * Math.min(1, (1 - p) / 0.15);
        const w = 120 * bounce * (0.6 + 0.4 * pop);
        const h = 40 * bounce * (0.6 + 0.4 * pop);
        c.drawImage(st.greeting, W - 6 - w, 26 - h / 2 - p * 6, w, h);
        c.globalAlpha = 1;
      }
      c.restore();
    },

    pointer(env) {
      const st = env.state;
      if (st.wave < 0) st.wave = 0;
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
