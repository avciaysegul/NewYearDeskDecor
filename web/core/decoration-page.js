/*
 * A single decoration window: decoration.html?id=<decoration id>
 *
 * Mouse: drag to move · click to interact · corner grip to resize · right-click for the menu.
 * An edge decoration (placement: 'top' or 'bottom') stays where the app put it: no dragging, no resizing.
 * Clicks pass through the empty parts of a decoration to the desktop below.
 */
(function () {
  'use strict';

  const DD = window.DeskDecor;
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const stage = document.getElementById('stage');
  const grip = document.getElementById('grip');
  const menu = document.getElementById('menu');

  document.documentElement.lang = DD.lang();
  document.body.classList.toggle('in-app', DD.app.available);
  // ?transparent=1 → no preview backdrop (used for README screenshots)
  document.body.classList.toggle('transparent', params.has('transparent'));
  document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = DD.t(el.dataset.i18n)));
  grip.title = DD.t('resize');

  DD.loadDecorations([id])
    .then(() => start(DD.getDecoration(id)))
    .catch((err) => console.error(err));

  function start(def) {
    if (!def) throw new Error(`[DeskDecor] Unknown decoration "${id}"`);
    document.title = `${DD.text(def.name)} · NewYearDeskDecor`;
    const instance = DD.mount(stage, id);
    const fixed = def.placement === 'top' || def.placement === 'bottom';
    grip.hidden = fixed;

    // Drag to move, click to interact.
    let down = null;
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      hideMenu();
      down = { x: e.clientX, y: e.clientY, dragging: false };
    });
    stage.addEventListener('pointermove', (e) => {
      if (!down || down.dragging) return;
      if (!fixed && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) {
        down.dragging = true;
        DD.app.startDragging();
      }
    });
    stage.addEventListener('pointerup', (e) => {
      if (down && !down.dragging) instance.pointer(e);
      down = null;
    });

    // Click-through: the app tells us where the cursor is; let clicks through where nothing is painted.
    // The resize grip and the menu always catch clicks, and so does anything while a drag is going on.
    let through = false;
    DD.app.onCursor(({ x, y }) => {
      const onGrip = !grip.hidden && x > window.innerWidth - 22 && y > window.innerHeight - 22;
      const solid = !menu.hidden || down !== null || onGrip || instance.opaqueAt(x, y);
      if (solid === !through) return;
      through = !solid;
      DD.app.setClickThrough(through);
    });

    // Resize from the corner, keeping the decoration's proportions.
    grip.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      DD.app.startResizing();
    });
    const ratio = def.size.height / def.size.width;
    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      if (fixed) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const w = window.innerWidth;
        const h = Math.round(w * ratio);
        if (Math.abs(h - window.innerHeight) > 2) DD.app.setSize(w, h);
      }, 250);
    });
  }

  // Context menu
  function hideMenu() {
    menu.hidden = true;
  }
  window.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (!DD.app.available) return;
    menu.hidden = false;
    const x = Math.min(e.clientX, window.innerWidth - menu.offsetWidth - 4);
    const y = Math.min(e.clientY, window.innerHeight - menu.offsetHeight - 4);
    menu.style.left = `${Math.max(4, x)}px`;
    menu.style.top = `${Math.max(4, y)}px`;
    menu.querySelector('button').focus();
  });
  menu.addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    hideMenu();
    if (action === 'remove') DD.app.remove(DD.app.label);
    if (action === 'gallery') DD.app.openGallery();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideMenu();
  });
  window.addEventListener('blur', hideMenu);
})();
