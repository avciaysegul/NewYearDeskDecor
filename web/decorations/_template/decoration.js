/*
 * __NAME_EN__ / __NAME_TR__
 *
 * Decoration template. Create a new decoration with:
 *   npm run new-decoration -- "__NAME_TR__" "__NAME_EN__"
 * which copies this file to web/decorations/<id>/decoration.js and adds it to list.js.
 *
 * Before coding, agree on a decoration brief (see DESIGN.md).
 *
 * Rules
 * - Draw only with code (canvas). No image files: decorations stay a few KB.
 * - Keep every bit of state in env.state. The gallery runs many decorations on
 *   one page, so variables at the top of this file would be shared between them.
 * - Draw anything that does not move once, in resize(), on env.ctx.base.
 *   draw() runs every frame on env.ctx.live, which is cleared before each call.
 * - Design at `size` and multiply lengths by env.scale, so the decoration looks
 *   the same at any window size.
 * - The background stays transparent: only the decoration itself is painted.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  DD.registerDecoration({
    id: '__ID__',
    name: { tr: '__NAME_TR__', en: '__NAME_EN__' },
    description: { tr: 'Kısa bir açıklama.', en: 'A short description.' },

    // Design size in CSS pixels; also the size of a new desktop window.
    size: { width: 220, height: 220 },

    /** Once per instance. */
    setup(env) {
      env.state.pulse = 0;
    },

    /** On start and on every size change: draw the static parts. */
    resize(env) {
      const c = env.ctx.base;
      const s = env.scale;
      const cx = env.W / 2;
      const cy = env.H / 2;
      env.util.glow(c, cx, cy, 90 * s, 'rgba(255, 200, 120, 0.25)');
      c.fillStyle = '#d8b26a';
      c.beginPath();
      c.arc(cx, cy, 40 * s, 0, Math.PI * 2);
      c.fill();
    },

    /** Every frame, before draw(). State only. */
    update(env, dt) {
      env.state.pulse = (env.state.pulse + dt * 0.5) % 1;
    },

    /** Every frame: the moving parts. */
    draw(env) {
      const c = env.ctx.live;
      const s = env.scale;
      const a = 0.4 + 0.3 * Math.sin(env.state.pulse * Math.PI * 2);
      c.fillStyle = `rgba(255, 240, 200, ${a})`;
      c.beginPath();
      c.arc(env.W / 2 - 12 * s, env.H / 2 - 12 * s, 10 * s, 0, Math.PI * 2);
      c.fill();
    },

    /** A click on the decoration ({ x, y } inside it). Return true if handled. */
    pointer(env, p) {
      env.state.pulse = 0;
      return true;
    },

    /** Free anything created in setup(). */
    dispose() {},
  });
})(typeof window !== 'undefined' ? window : globalThis);
