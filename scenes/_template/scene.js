/*
 * __NAME_TR__ / __NAME_EN__
 *
 * Scene template. Create a new scene with:
 *   npm run new-scene -- "__NAME_TR__" "__NAME_EN__"
 * which copies this file to scenes/<id>/scene.js and registers it in index.html.
 *
 * Before coding, agree on a scene brief (see DESIGN.md → "Scene brief").
 *
 * Layers (back → front):
 *   env.ctx.sky    static   — draw once in resize()
 *   env.ctx.back   animated — drawBack(), cleared every frame; fireworks are drawn on top of it
 *   env.ctx.mid    static   — landscape / room, draw once in resize()
 *   (HUD)
 *   env.ctx.front  animated — drawFront(), cleared every frame; shared snow is drawn first
 *
 * Rules: no DOM access at load time, no timers, no network. Keep anything that
 * does not move in the static layers. See AGENTS.md and DESIGN.md.
 */
(function (root) {
  'use strict';

  const Ayaz = (root.Ayaz = root.Ayaz || {});

  // Per-activation state. Reset it in setup() and dispose().
  let glow = 0;

  Ayaz.registerScene({
    id: '__ID__',
    name: { tr: '__NAME_TR__', en: '__NAME_EN__' },
    description: { tr: 'Kısa açıklama.', en: 'Short description.' },
    accent: '#a9c8ff', // HUD accent colour
    hudPosition: 'center', // 'center' | 'top' | 'bottom-right' — keep the focal point free

    // Optional options shown under "Scene options" and in Lively / Wallpaper Engine.
    // Read them with env.option('mood'). Run `npm run build:manifests` after changing.
    options: [
      {
        key: 'mood',
        type: 'select', // select · range · toggle
        options: ['calm', 'bright'],
        def: 'calm',
        label: { tr: 'Ruh hâli', en: 'Mood' },
        optionLabels: {
          calm: { tr: 'Sakin', en: 'Calm' },
          bright: { tr: 'Parlak', en: 'Bright' },
        },
      },
    ],

    /** Once, when the scene becomes active. */
    setup() {
      glow = 0;
    },

    /** On start and on every size change. Draw static layers here. */
    resize(env) {
      const { W, H } = env;
      const s = env.ctx.sky;
      const g = s.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#02040c');
      g.addColorStop(1, env.option('mood') === 'bright' ? '#24406e' : '#122340');
      s.fillStyle = g;
      s.fillRect(0, 0, W, H);

      const m = env.ctx.mid;
      m.fillStyle = '#0a1324';
      m.fillRect(0, H * 0.8, W, H * 0.2);

      env.setSnow({ tint: '220, 235, 255', density: 1 }); // { enabled: false } to turn it off
      env.setFireworks({ hues: [210, 45, 330], horizon: 0.8 }); // launch line, 0–1 of height
    },

    /** Every frame, before drawing. State only. */
    update(env, dt) {
      glow = (glow + dt * 0.2) % 1;
    },

    /** Animated things behind the landscape. */
    drawBack(env) {
      const c = env.ctx.back;
      const a = 0.15 + 0.1 * Math.sin(glow * Math.PI * 2);
      c.fillStyle = `rgba(169, 200, 255, ${a})`;
      c.beginPath();
      c.arc(env.W * 0.5, env.H * 0.35, Math.min(env.W, env.H) * 0.08, 0, Math.PI * 2);
      c.fill();
    },

    /** Animated things in front of the HUD (optional). */
    drawFront() {},

    /** Mouse click. Return true to stop the default click firework. */
    pointer() {
      return false;
    },

    // optionChanged(env, key) {}  — optional. Without it, the engine clears every
    // layer and calls resize() again whenever one of this scene's options changes.

    /** Free anything created in setup(). */
    dispose() {
      glow = 0;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
