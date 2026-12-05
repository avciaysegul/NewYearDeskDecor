/*
 * Şampanya Kadehleri / Champagne Glasses
 *
 * Two tall champagne flutes leaning in towards each other, a little golden
 * champagne in each with a thin head of foam.
 *
 * Idle:   fine bubbles rise in streams from the bottom of each glass.
 * Click:  the glasses clink — a spark where they touch — and "Mutlu Yıllar"
 *         shines in gold above them, then fades.
 *
 * Each flute is pre-rendered once and drawn rotated about its foot; the
 * bubbles, spark and greeting are drawn live from sprites.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  const W = 220;
  const H = 280;
  const FLUTE = { foot: 22, stem: 84, bowl: 118, rim: 17, fill: 0.56 }; // in its own frame, foot at (0, 0)
  const GLASSES = [
    { x: 78, y: 266, lean: 0.04 },
    { x: 142, y: 266, lean: -0.04 },
  ];
  const CLINK = { dur: 3.2, touch: 0.22 }; // touch: when in the clink they meet (0..1)
  const SPRITE = { w: 70, h: 236, ox: 35, oy: 222 }; // a flute's sprite, its foot at (ox, oy)

  /** Half the bowl's width at height u (0 at its bottom, 1 at the rim). */
  function bowlHalf(u) {
    return 2.5 + (FLUTE.rim - 2.5) * Math.pow(Math.sin((Math.min(1, u) * Math.PI) / 2), 0.62);
  }

  const bowlY = (u) => -FLUTE.stem - u * FLUTE.bowl;

  function bowlPath(c, toU) {
    c.beginPath();
    c.moveTo(0, bowlY(0) + 2);
    for (let i = 0; i <= 24; i++) {
      const u = (i / 24) * toU;
      c.lineTo(-bowlHalf(u), bowlY(u));
    }
    for (let i = 24; i >= 0; i--) {
      const u = (i / 24) * toU;
      c.lineTo(bowlHalf(u), bowlY(u));
    }
    c.closePath();
  }

  /* ---------------- the glass ---------------- */

  function paintFlute(c) {
    const { foot, stem, rim, fill } = FLUTE;
    // foot: a flat disc of glass
    c.fillStyle = 'rgba(220, 230, 245, 0.18)';
    c.beginPath();
    c.ellipse(0, 0, foot, 5, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(0, 0, foot, 5, 0, Math.PI * 1.05, Math.PI * 1.95);
    c.stroke();
    c.strokeStyle = 'rgba(110, 125, 150, 0.45)';
    c.beginPath();
    c.ellipse(0, 0, foot, 5, 0, 0.1, Math.PI - 0.1);
    c.stroke();

    // stem: a glass rod, bright down one side
    const sg = c.createLinearGradient(-2.5, 0, 2.5, 0);
    sg.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    sg.addColorStop(0.4, 'rgba(210, 222, 240, 0.25)');
    sg.addColorStop(1, 'rgba(110, 125, 150, 0.5)');
    c.fillStyle = sg;
    c.beginPath();
    c.moveTo(-3.5, -2);
    c.quadraticCurveTo(-1.5, -10, -1.6, -stem * 0.5);
    c.lineTo(-2.2, -stem + 2);
    c.lineTo(2.2, -stem + 2);
    c.lineTo(1.6, -stem * 0.5);
    c.quadraticCurveTo(1.5, -10, 3.5, -2);
    c.closePath();
    c.fill();

    // champagne: gold, deeper at the bottom, with a head of foam
    c.save();
    bowlPath(c, fill);
    c.clip();
    const lg = c.createLinearGradient(0, bowlY(fill), 0, bowlY(0));
    lg.addColorStop(0, '#f7dc8a');
    lg.addColorStop(0.6, '#e9bf55');
    lg.addColorStop(1, '#c8932c');
    c.fillStyle = lg;
    c.fillRect(-rim - 2, bowlY(fill) - 2, rim * 2 + 4, FLUTE.bowl + 4);
    // light through the wine on the left
    const shine = c.createLinearGradient(-rim, 0, rim, 0);
    shine.addColorStop(0, 'rgba(255, 250, 220, 0.5)');
    shine.addColorStop(0.35, 'rgba(255, 250, 220, 0)');
    shine.addColorStop(1, 'rgba(120, 70, 10, 0.25)');
    c.fillStyle = shine;
    c.fillRect(-rim - 2, bowlY(fill) - 2, rim * 2 + 4, FLUTE.bowl + 4);
    c.restore();
    const fy = bowlY(fill);
    const fw = bowlHalf(fill);
    c.fillStyle = 'rgba(255, 250, 235, 0.95)';
    c.beginPath();
    c.ellipse(0, fy, fw, 2.4, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.9)';
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.arc(-fw + 2 + (i / 8) * (fw * 2 - 4), fy - 1 + (i % 2) * 1.2, 1.2 + (i % 3) * 0.3, 0, Math.PI * 2);
      c.fill();
    }

    // the bowl's glass: a faint body, bright edges, a long reflection
    c.fillStyle = 'rgba(220, 232, 250, 0.1)';
    bowlPath(c, 1);
    c.fill();
    c.strokeStyle = 'rgba(110, 125, 150, 0.45)';
    c.lineWidth = 1;
    bowlPath(c, 1);
    c.stroke();
    c.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    c.lineWidth = 1.2;
    c.beginPath();
    for (let i = 4; i <= 22; i++) {
      const u = i / 24;
      const x = -bowlHalf(u) * 0.62;
      if (i === 4) c.moveTo(x, bowlY(u));
      else c.lineTo(x, bowlY(u));
    }
    c.stroke();
    c.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    c.lineWidth = 0.8;
    c.beginPath();
    for (let i = 8; i <= 20; i++) {
      const u = i / 24;
      const x = bowlHalf(u) * 0.78;
      if (i === 8) c.moveTo(x, bowlY(u));
      else c.lineTo(x, bowlY(u));
    }
    c.stroke();
    // the rim
    c.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(0, bowlY(1), rim, 2.6, 0, 0, Math.PI * 2);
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

  function bubbleSprite(env) {
    return sprite(env, 6, 6, (c) => {
      c.strokeStyle = 'rgba(255, 252, 235, 0.95)';
      c.lineWidth = 0.7;
      c.beginPath();
      c.arc(3, 3, 2.2, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = 'rgba(255, 255, 255, 0.9)';
      c.beginPath();
      c.arc(2.3, 2.3, 0.7, 0, Math.PI * 2);
      c.fill();
    });
  }

  function sparkSprite(env) {
    return sprite(env, 40, 40, (c) => {
      const g = c.createRadialGradient(20, 20, 0, 20, 20, 14);
      g.addColorStop(0, 'rgba(255, 250, 220, 1)');
      g.addColorStop(1, 'rgba(255, 210, 120, 0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 40, 40);
      c.fillStyle = 'rgba(255, 248, 215, 0.95)';
      c.beginPath();
      c.moveTo(20, 0);
      c.quadraticCurveTo(21.5, 18.5, 40, 20);
      c.quadraticCurveTo(21.5, 21.5, 20, 40);
      c.quadraticCurveTo(18.5, 21.5, 0, 20);
      c.quadraticCurveTo(18.5, 18.5, 20, 0);
      c.fill();
    });
  }

  /** "Mutlu Yıllar" in gold, with a soft glow. */
  function greetingSprite(env) {
    return sprite(env, 200, 50, (c) => {
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '700 26px "Segoe Script", "Lucida Handwriting", "Brush Script MT", cursive';
      c.shadowColor = 'rgba(255, 200, 90, 0.8)';
      c.shadowBlur = 10;
      const g = c.createLinearGradient(0, 12, 0, 38);
      g.addColorStop(0, '#fff1c2');
      g.addColorStop(0.5, '#e6bb5c');
      g.addColorStop(1, '#a87a26');
      c.fillStyle = g;
      c.fillText('Mutlu Yıllar', 100, 25);
      c.shadowBlur = 0;
      c.strokeStyle = 'rgba(110, 70, 10, 0.5)';
      c.lineWidth = 0.6;
      c.strokeText('Mutlu Yıllar', 100, 25);
    });
  }

  /* ---------------- decoration ---------------- */

  DD.registerDecoration({
    id: 'champagne-glasses',
    name: { tr: 'Şampanya Kadehleri', en: 'Champagne Glasses' },
    description: {
      tr: 'İki şampanya kadehi; kabarcıklar yükselir, tıklayınca tokuşur ve "Mutlu Yıllar" parlar.',
      en: 'Two champagne flutes with rising bubbles; click and they clink to "Mutlu Yıllar".',
    },
    size: { width: W, height: H },

    setup(env) {
      const st = env.state;
      st.clink = -1;
      st.bubbles = GLASSES.map(() => []);
      st.sparks = [];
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
      for (const g of GLASSES) {
        c.save();
        c.scale(1, 0.22);
        env.util.glow(c, g.x + 4, (g.y + 3) / 0.22, 30, 'rgba(0, 0, 0, 0.3)');
        c.restore();
      }
      c.restore();
      st.flutes = GLASSES.map((g) =>
        sprite(env, SPRITE.w, SPRITE.h, (lc) => {
          lc.translate(SPRITE.ox, SPRITE.oy);
          paintFlute(lc);
        }),
      );
      st.bubble = bubbleSprite(env);
      st.spark = sparkSprite(env);
      st.greeting = greetingSprite(env);
    },

    update(env, dt) {
      const st = env.state;
      if (st.clink >= 0) {
        const before = st.clink;
        st.clink += dt / CLINK.dur;
        if (before < CLINK.touch && st.clink >= CLINK.touch) {
          for (let i = 0; i < 10; i++) {
            const a = Math.random() * Math.PI * 2;
            st.sparks.push({
              x: 0,
              y: 0,
              vx: Math.cos(a) * 40,
              vy: Math.sin(a) * 40 - 10,
              t: 0,
              r: 3 + Math.random() * 4,
            });
          }
        }
        if (st.clink >= 1) st.clink = -1;
      }
      // bubbles: a few streams from the bottom of each bowl
      for (const list of st.bubbles) {
        if (list.length < 26 && Math.random() < dt * 14) {
          list.push({
            u: 0.02,
            x: (Math.random() - 0.5) * 0.8,
            speed: 0.12 + Math.random() * 0.1,
            r: 0.6 + Math.random() * 0.6,
          });
        }
        for (const b of list) {
          b.u += b.speed * dt;
          b.x += (Math.random() - 0.5) * dt * 0.3;
          b.r += dt * 0.15; // bubbles grow as they rise
        }
      }
      st.bubbles = st.bubbles.map((list) => list.filter((b) => b.u < FLUTE.fill - 0.01));
      for (const p of st.sparks) {
        p.t += dt / 0.6;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      st.sparks = st.sparks.filter((p) => p.t < 1);
    },

    draw(env) {
      const st = env.state;
      const c = env.ctx.live;
      const s = env.scale;
      c.save();
      c.translate(st.ox, st.oy);
      c.scale(s, s);

      // the clink: lean in until the rims meet, a little bounce back, then rest
      let k = 0;
      if (st.clink >= 0) {
        const p = st.clink;
        const t = CLINK.touch;
        if (p < t) k = Math.sin((p / t) * Math.PI * 0.5);
        else
          k =
            Math.max(0, Math.cos(((p - t) / (1 - t)) * Math.PI * 0.5)) *
            (1 + 0.15 * Math.sin((p - t) * 40) * Math.exp(-(p - t) * 12)) *
            Math.exp(-(p - t) * 3);
      }

      const rims = [];
      for (const [i, g] of GLASSES.entries()) {
        const angle = g.lean + Math.sign(g.lean) * 0.036 * k;
        c.save();
        c.translate(g.x, g.y);
        c.rotate(angle);
        c.drawImage(st.flutes[i], -SPRITE.ox, -SPRITE.oy, SPRITE.w, SPRITE.h);
        for (const b of st.bubbles[i]) {
          const half = bowlHalf(b.u) - 1.5;
          const r = b.r;
          c.drawImage(st.bubble, b.x * half * 2 - r, bowlY(b.u) - r, r * 2, r * 2);
        }
        c.restore();
        const top = -FLUTE.stem - FLUTE.bowl;
        rims.push({
          x: g.x + Math.sin(angle) * -top + Math.sign(g.lean) * FLUTE.rim * Math.cos(angle),
          y: g.y + Math.cos(angle) * top,
        });
      }

      // a spark where the glasses touch
      const meet = { x: (rims[0].x + rims[1].x) / 2, y: (rims[0].y + rims[1].y) / 2 + 6 };
      c.globalCompositeOperation = 'lighter';
      if (st.clink >= CLINK.touch && st.clink < CLINK.touch + 0.12) {
        const q = (st.clink - CLINK.touch) / 0.12;
        c.globalAlpha = 1 - q;
        const r = 10 + q * 12;
        c.drawImage(st.spark, meet.x - r, meet.y - r, r * 2, r * 2);
      }
      for (const p of st.sparks) {
        c.globalAlpha = 1 - p.t;
        c.drawImage(st.spark, meet.x + p.x - p.r, meet.y + p.y - p.r, p.r * 2, p.r * 2);
      }
      c.globalCompositeOperation = 'source-over';

      // "Mutlu Yıllar" shines above them, then fades
      if (st.clink >= CLINK.touch) {
        const q = (st.clink - CLINK.touch) / (1 - CLINK.touch);
        const alpha = Math.min(1, q * 5) * Math.min(1, (1 - q) * 3);
        const grow = 0.85 + 0.15 * Math.min(1, q * 4);
        c.globalAlpha = alpha;
        c.drawImage(st.greeting, W / 2 - 100 * grow, 34 - 25 * grow - q * 6, 200 * grow, 50 * grow);
        c.globalAlpha = 1;
      }
      c.restore();
    },

    pointer(env) {
      const st = env.state;
      if (st.clink < 0 || st.clink > 0.6) {
        st.clink = 0;
        st.sparks = [];
      }
      return true;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
