/*
 * Shared snowfall, drawn on the front layer in every scene.
 * A scene can turn it off or tint it with env.setSnow({ enabled, tint, density }).
 */
(function (root) {
  'use strict';

  const Ayaz = (root.Ayaz = root.Ayaz || {});
  if (typeof document === 'undefined') return;

  const BASE_COUNT = 900; // flakes at 100 % on a 1920×1080 screen
  const spriteCache = {};
  const flakes = [];
  let config = { enabled: true, tint: '255, 255, 255', density: 1 };
  let sprite = null;

  function makeSprite(rgb) {
    if (spriteCache[rgb]) return spriteCache[rgb];
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    rg.addColorStop(0, `rgba(${rgb}, 1)`);
    rg.addColorStop(0.45, `rgba(${rgb}, 0.85)`);
    rg.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = rg;
    g.fillRect(0, 0, 32, 32);
    return (spriteCache[rgb] = c);
  }

  function makeFlake(env, randomY) {
    const z = Math.pow(Math.random(), 1.7); // more distant flakes than near ones
    return {
      x: Math.random() * env.W,
      y: randomY ? Math.random() * env.H : -10,
      z,
      r: 0.7 + z * z * 3.4,
      vy: 22 + z * 75,
      vx: 0,
      a: 0.35 + z * 0.6,
      ph: Math.random() * Math.PI * 2,
      sw: 0.4 + Math.random() * 1.2,
    };
  }

  Ayaz.snow = {
    configure(cfg) {
      config = { enabled: true, tint: '255, 255, 255', density: 1, ...cfg };
      sprite = makeSprite(config.tint);
      if (Ayaz.env && Ayaz.env.W) this.sync(Ayaz.env);
    },

    /** Matches the number of flakes to the setting, screen size and performance mode. */
    sync(env) {
      if (!sprite) sprite = makeSprite(config.tint);
      const area = (env.W * env.H) / (1920 * 1080);
      const amount = Ayaz.settings.get('snow') / 100;
      const target = config.enabled
        ? Math.round(amount * BASE_COUNT * config.density * area * (env.performance ? 0.5 : 1))
        : 0;
      if (flakes.length > target) flakes.length = target;
      while (flakes.length < target) flakes.push(makeFlake(env, true));
    },

    update(env, dt) {
      const wind = Ayaz.settings.get('wind') * 1.4;
      const R = 130;
      const R2 = R * R;
      const m = env.mouse;
      const repel = Ayaz.settings.get('interactive') && m.active;
      for (const f of flakes) {
        f.ph += dt * f.sw;
        const targetVx = wind * (0.35 + f.z) + Math.sin(f.ph) * 14 * (0.3 + f.z);
        f.vx += (targetVx - f.vx) * Math.min(1, dt * 2);
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (repel) {
          const dx = f.x - m.x;
          const dy = f.y - m.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R2 && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const push = (1 - d / R) * 420 * (0.4 + f.z) * dt;
            f.x += (dx / d) * push;
            f.y += (dy / d) * push * 0.7;
          }
        }
        if (f.y > env.H + 12) {
          f.y = -12;
          f.x = Math.random() * env.W;
        }
        if (f.x < -12) f.x = env.W + 12;
        else if (f.x > env.W + 12) f.x = -12;
      }
    },

    draw(c) {
      if (!flakes.length) return;
      for (const f of flakes) {
        c.globalAlpha = f.a;
        const d = f.r * 2.4;
        c.drawImage(sprite, f.x - d / 2, f.y - d / 2, d, d);
      }
      c.globalAlpha = 1;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
