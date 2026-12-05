/*
 * The gallery: every decoration stands on a shelf with a live preview.
 * In the app, "Put on desktop" opens it as a desktop window; in a browser it opens a preview tab.
 */
(function () {
  'use strict';

  const DD = window.DeskDecor;
  const $ = (id) => document.getElementById(id);
  const shelves = $('shelves');
  let mounted = [];

  function applyTexts() {
    document.documentElement.lang = DD.lang();
    document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = DD.t(el.dataset.i18n)));
    document
      .querySelectorAll('[data-lang]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === DD.lang())));
  }

  function render() {
    for (const m of mounted) m.destroy();
    mounted = [];
    shelves.textContent = '';
    $('empty').hidden = DD.decorations.length > 0;

    for (const def of DD.decorations) {
      const item = document.createElement('article');
      item.className = 'item';

      const display = document.createElement('div');
      display.className = 'display';
      item.appendChild(display);

      const name = document.createElement('h2');
      name.textContent = DD.text(def.name);
      const desc = document.createElement('p');
      desc.textContent = DD.text(def.description);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'put';
      btn.textContent = DD.app.available ? DD.t('putOnDesktop') : DD.t('preview');
      btn.addEventListener('click', () => {
        if (DD.app.available) DD.app.addToDesktop(def.id).then(refreshStatus);
        else window.open(`decoration.html?id=${encodeURIComponent(def.id)}`, '_blank');
      });

      const label = document.createElement('div');
      label.className = 'label';
      label.append(name, desc, btn);
      item.appendChild(label);
      shelves.appendChild(item);

      const instance = DD.mount(display, def.id);
      mounted.push(instance);
      enableDrag(display, def, instance);
    }
  }

  /*
   * Drag a decoration out of the gallery window to drop it on the desktop.
   * The pointer is captured, so the gallery keeps getting events outside its window.
   * A short press without moving is a click: the preview plays its interaction.
   */
  function enableDrag(display, def, instance) {
    display.addEventListener('pointerdown', (down) => {
      if (down.button !== 0) return;
      display.setPointerCapture(down.pointerId);
      let ghost = null;

      const isOutside = (e) =>
        e.clientX < 0 || e.clientY < 0 || e.clientX > window.innerWidth || e.clientY > window.innerHeight;

      const move = (e) => {
        if (!ghost && Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 6) {
          ghost = makeGhost(display, def);
          document.body.classList.add('dragging');
        }
        if (!ghost) return;
        ghost.style.left = `${e.clientX}px`;
        ghost.style.top = `${e.clientY}px`;
        ghost.classList.toggle('outside', isOutside(e));
      };

      const up = (e) => {
        display.removeEventListener('pointermove', move);
        display.removeEventListener('pointerup', up);
        display.removeEventListener('pointercancel', up);
        document.body.classList.remove('dragging');
        if (!ghost) {
          instance.pointer(e);
          return;
        }
        ghost.remove();
        if (e.type === 'pointercancel' || !isOutside(e)) return;
        if (DD.app.available) {
          // The decoration stands on the drop point: centred horizontally, its base at the cursor.
          // A top-edge decoration goes to the top of the screen it was dropped on.
          const { width, height } = def.size;
          const at =
            def.placement === 'top'
              ? { x: e.screenX, y: e.screenY }
              : { x: e.screenX - width / 2, y: e.screenY - height * 0.92 };
          DD.app.addToDesktop(def.id, at).then(refreshStatus);
        } else {
          window.open(`decoration.html?id=${encodeURIComponent(def.id)}`, '_blank');
        }
      };

      display.addEventListener('pointermove', move);
      display.addEventListener('pointerup', up);
      display.addEventListener('pointercancel', up);
    });
  }

  /** A snapshot of the preview that follows the cursor while dragging. */
  function makeGhost(display, def) {
    const rect = display.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    canvas.width = rect.width;
    canvas.height = rect.height;
    const c = canvas.getContext('2d');
    for (const layer of display.querySelectorAll('canvas')) c.drawImage(layer, 0, 0, rect.width, rect.height);
    const ghost = document.createElement('div');
    ghost.className = 'ghost';
    ghost.style.width = `${rect.width * 0.6}px`;
    canvas.style.width = '100%';
    const tip = document.createElement('span');
    tip.textContent = DD.t('dropOutside');
    ghost.append(canvas, tip);
    document.body.appendChild(ghost);
    return ghost;
  }

  function refreshStatus() {
    if (!DD.app.available) {
      $('status').textContent = '';
      return;
    }
    DD.app.listOnDesktop().then((list) => {
      $('status').textContent = DD.t('onDesktopCount')(list.length);
      $('remove-all').hidden = list.length === 0;
    });
  }

  document.querySelectorAll('[data-lang]').forEach((b) =>
    b.addEventListener('click', () => {
      DD.setLang(b.dataset.lang);
      applyTexts();
      render();
      refreshStatus();
    }),
  );
  $('remove-all').addEventListener('click', () => DD.app.removeAll().then(refreshStatus));
  DD.app.onChange(refreshStatus);

  applyTexts();
  DD.loadDecorations()
    .then(() => {
      render();
      refreshStatus();
    })
    .catch((err) => console.error(err));
})();
