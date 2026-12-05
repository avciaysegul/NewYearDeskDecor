/*
 * Shared fireworks: automatic on New Year's Day, or on a click.
 * Drawn on the back layer, so a scene's landscape (mid layer) hides the launch.
 * A scene sets colours and the launch line with env.setFireworks({ hues, horizon }).
 */
(function (root) {
  'use strict';

  const Ayaz = (root.Ayaz = root.Ayaz || {});
  if (typeof document === 'undefined') return;

  const { rand, pick } = Ayaz.util;
  const GRAVITY = 150;
  const MAX_SPARKS = 2600;
  const INTENSE_MS = 20 * 60 * 1000; // busy sky for the first 20 minutes of the year

  const rockets = [];
  const sparks = [];
  const flashes = [];
  const queue = []; // delayed launches { at }
  let config = { hues: [210, 0, 45, 190, 280, 330], horizon: 0.75 };
  let nextAuto = 0;

  const env = () => Ayaz.env;

  // Explosion glow, pre-rendered once per hue (no gradients in the frame loop).
  const flashCache = new Map();
  function flashSprite(hue) {
    if (flashCache.has(hue)) return flashCache.get(hue);
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    rg.addColorStop(0, `hsla(${hue}, 100%, 85%, 0.45)`);
    rg.addColorStop(1, `hsla(${hue}, 100%, 60%, 0)`);
    g.fillStyle = rg;
    g.fillRect(0, 0, 128, 128);
    flashCache.set(hue, c);
    return c;
  }

  function explode(r) {
    const e = env();
    const unit = Math.min(e.W, e.H);
    const speed = unit * rand(0.38, 0.52);
    let n = Math.round(rand(80, 120) * (e.performance ? 0.55 : 1));
    if (sparks.length + n > MAX_SPARKS) n = Math.max(0, MAX_SPARKS - sparks.length);
    const hue2 = pick(config.hues);
    for (let i = 0; i < n; i++) {
      let ang;
      let sp;
      let life = rand(1.3, 2.0);
      let hue = r.hue;
      let sat = 100;
      let light = 66;
      let drag = 1.5;
      let grav = 1;
      let size = 2.4;
      switch (r.type) {
        case 'ring':
          ang = (i / n) * Math.PI * 2;
          sp = speed * 0.85;
          break;
        case 'willow':
          ang = Math.random() * Math.PI * 2;
          sp = speed * Math.sqrt(Math.random()) * 0.75;
          hue = 42;
          sat = 90;
          light = 64;
          life = rand(2.4, 3.4);
          drag = 2.2;
          grav = 0.6;
          size = 1.8;
          break;
        case 'twotone':
          ang = Math.random() * Math.PI * 2;
          sp = speed * Math.cbrt(Math.random());
          if (i % 2) hue = hue2;
          break;
        default:
          ang = Math.random() * Math.PI * 2;
          sp = speed * Math.cbrt(Math.random());
      }
      sparks.push({
        x: r.x,
        y: r.y,
        px: r.x,
        py: r.y,
        vx: Math.cos(ang) * sp + r.vx * 0.3,
        vy: Math.sin(ang) * sp + r.vy * 0.1,
        life,
        max: life,
        hue,
        sat,
        light,
        drag,
        grav,
        size,
        flicker: Math.random() < 0.35,
      });
    }
    flashes.push({ x: r.x, y: r.y, r: unit * 0.2, life: 0.45, max: 0.45, hue: r.hue });
  }

  Ayaz.fireworks = {
    configure(cfg) {
      config = { hues: [210, 0, 45, 190, 280, 330], horizon: 0.75, ...cfg };
    },

    /** Launch one rocket. x / targetY in pixels; both optional. */
    launch(x, targetY) {
      const e = env();
      const unit = Math.min(e.W, e.H);
      const y0 = e.H * config.horizon + 20;
      const maxY = y0 - e.H * 0.12;
      x = x ?? rand(e.W * 0.15, e.W * 0.85);
      let ty = targetY ?? rand(e.H * 0.12, e.H * 0.42);
      ty = Math.min(ty, maxY);
      const g = GRAVITY * 4;
      rockets.push({
        x,
        y: y0,
        px: x,
        py: y0,
        vx: rand(-0.04, 0.04) * unit,
        vy: -Math.sqrt(2 * g * Math.max(40, y0 - ty)),
        g,
        hue: pick(config.hues),
        type: pick(['peony', 'peony', 'ring', 'willow', 'twotone']),
      });
    },

    /** A burst of rockets right at midnight. */
    finale(t) {
      for (let i = 0; i < 9; i++) queue.push({ at: t + i * 0.18 + Math.random() * 0.15 });
      queue.sort((a, b) => a.at - b.at);
      nextAuto = t + 2;
    },

    schedule(ms, t) {
      while (queue.length && queue[0].at <= t) {
        queue.shift();
        this.launch();
      }
      if (!Ayaz.settings.get('fireworks')) return;
      const d = new Date(ms);
      if (!(d.getMonth() === 0 && d.getDate() === 1)) return;
      const intense = ms - new Date(d.getFullYear(), 0, 1).getTime() < INTENSE_MS;
      if (t >= nextAuto) {
        this.launch();
        if (intense && Math.random() < 0.35) this.launch();
        nextAuto = t + (intense ? rand(0.3, 1.0) : rand(7, 14));
      }
    },

    update(dt) {
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.px = r.x;
        r.py = r.y;
        r.vy += r.g * dt;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        if (r.vy >= -25) {
          explode(r);
          rockets.splice(i, 1);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        const k = Math.exp(-s.drag * dt);
        s.vx *= k;
        s.vy = s.vy * k + GRAVITY * s.grav * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) sparks.splice(i, 1);
      }
      for (let i = flashes.length - 1; i >= 0; i--) {
        flashes[i].life -= dt;
        if (flashes[i].life <= 0) flashes.splice(i, 1);
      }
    },

    draw(c) {
      if (!rockets.length && !sparks.length && !flashes.length) return;
      c.globalCompositeOperation = 'lighter';
      for (const f of flashes) {
        c.globalAlpha = f.life / f.max;
        c.drawImage(flashSprite(f.hue), f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      }
      c.globalAlpha = 1;
      c.lineCap = 'round';
      for (const r of rockets) {
        c.strokeStyle = 'rgba(255, 230, 190, 0.9)';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(r.px, r.py + 10);
        c.lineTo(r.x, r.y);
        c.stroke();
      }
      for (const s of sparks) {
        const p = s.life / s.max;
        let a = Math.pow(p, 1.4);
        if (s.flicker && p < 0.5) a *= Math.random() < 0.5 ? 0.2 : 1;
        const light = s.light - (1 - p) * 15 + (p > 0.85 ? 20 : 0);
        c.strokeStyle = `hsla(${s.hue}, ${s.sat}%, ${light}%, ${a})`;
        c.lineWidth = s.size;
        c.beginPath();
        c.moveTo(s.px, s.py);
        c.lineTo(s.x, s.y);
        c.stroke();
      }
      c.globalCompositeOperation = 'source-over';
    },

    clear() {
      rockets.length = 0;
      sparks.length = 0;
      flashes.length = 0;
      queue.length = 0;
      nextAuto = 0;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
