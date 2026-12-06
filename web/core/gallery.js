/*
 * The gallery: every decoration stands on a shelf with a live preview.
 * In the app, "Add to desktop" opens it as a desktop window; in a browser it opens a preview tab.
 * The Santa hat on the name is the santa-hat decoration itself, hopping by CSS.
 * Behind it all, snow falls slowly (unless the system asks for less motion).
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
      // A click on the preview plays the decoration.
      display.addEventListener('click', (e) => instance.pointer(e));
    }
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

  /** A light snowfall behind the gallery: white flakes with a faint cool rim, so they show on the pale sky. */
  function snowfall() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'snowfall';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    const c = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    const flakes = [];
    const flake = (top) => ({
      x: Math.random() * w,
      y: top ? -8 : Math.random() * h,
      r: 1.2 + Math.random() * 2.4,
      v: 14 + Math.random() * 26,
      sway: 10 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
    });
    function size() {
      const dpr = window.devicePixelRatio || 1;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w * h) / 16000);
      while (flakes.length < n) flakes.push(flake(false));
      flakes.length = n;
    }
    let last = performance.now();
    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#fff';
      c.strokeStyle = 'rgba(110, 140, 185, 0.35)';
      c.lineWidth = 0.7;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.v * dt;
        f.x += Math.cos(now / 1300 + f.phase) * f.sway * dt;
        if (f.y > h + 8) flakes[i] = flake(true);
        c.beginPath();
        c.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        c.fill();
        c.stroke();
      }
      requestAnimationFrame(frame);
    }
    window.addEventListener('resize', size);
    size();
    requestAnimationFrame(frame);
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
  snowfall();
  DD.loadDecorations()
    .then(() => {
      if (DD.getDecoration('santa-hat')) DD.mount($('hat'), 'santa-hat');
      render();
      refreshStatus();
    })
    .catch((err) => console.error(err));
})();
