/*
 * In-page settings panel, generated from the schema.
 * Used in a browser; hidden when Lively or Wallpaper Engine provide their own UI.
 */
(function (root) {
  'use strict';

  const Ayaz = (root.Ayaz = root.Ayaz || {});
  if (typeof document === 'undefined') return;

  const els = {};
  let wakeTimer = 0;

  const lang = () => Ayaz.settings.lang();
  const t = () => Ayaz.i18n[lang()];

  function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else if (k in node) node[k] = v;
      else node.setAttribute(k, v);
    }
    for (const c of children) if (c) node.appendChild(c);
    return node;
  }

  function formatRange(entry, v) {
    const k = entry.localKey || entry.key;
    if (k === 'scale') return `${v}%`;
    if (k === 'wind') return v === 0 ? '0' : `${v > 0 ? '→' : '←'} ${Math.abs(v)}`;
    return String(v);
  }

  function row(entry) {
    const s = Ayaz.settings;
    const id = `opt-${entry.key}`;
    const L = lang();
    const label = Ayaz.labelFor(entry, L);
    const head = el('div', { class: 'row-head' });
    const node = el('div', { class: 'row', 'data-key': entry.key }, [head]);

    if (entry.type === 'select') {
      head.appendChild(el('span', { class: 'row-label', id: `${id}-label`, text: label }));
      const group = el('div', {
        class: entry.control === 'chips' ? 'chips' : 'seg',
        role: 'group',
        'aria-labelledby': `${id}-label`,
      });
      for (const value of entry.options) {
        group.appendChild(
          el('button', {
            type: 'button',
            'data-value': value,
            'aria-pressed': String(s.get(entry.key) === value),
            text: Ayaz.optionLabel(entry, value, L),
            onclick: () => s.set(entry.key, value),
          }),
        );
      }
      node.appendChild(group);
    } else if (entry.type === 'range') {
      head.appendChild(el('label', { class: 'row-label', htmlFor: id, text: label }));
      head.appendChild(el('output', { text: formatRange(entry, s.get(entry.key)) }));
      const input = el('input', {
        type: 'range',
        id,
        min: entry.min,
        max: entry.max,
        step: entry.step,
        value: s.get(entry.key),
      });
      input.addEventListener('input', () => s.set(entry.key, input.value));
      node.appendChild(input);
    } else if (entry.type === 'toggle') {
      head.appendChild(el('label', { class: 'row-label', htmlFor: id, text: label }));
      head.appendChild(
        el('button', {
          type: 'button',
          id,
          class: 'switch',
          role: 'switch',
          'aria-checked': String(s.get(entry.key)),
          onclick: () => s.set(entry.key, !s.get(entry.key)),
        }),
      );
    }

    const hint = Ayaz.hintFor(entry, L);
    if (hint) node.appendChild(el('p', { class: 'hint', text: hint }));
    return node;
  }

  const panel = (Ayaz.panel = {
    init() {
      const $ = (id) => document.getElementById(id);
      Object.assign(els, {
        gear: $('gear'),
        panel: $('panel'),
        body: $('panel-body'),
        preview: $('btn-preview'),
        reset: $('btn-reset'),
      });
      els.gear.addEventListener('click', () => (els.panel.hidden ? panel.open() : panel.close()));
      $('panel-close').addEventListener('click', () => panel.close());
      els.preview.addEventListener('click', () => Ayaz.settings.runAction('previewMidnight'));
      els.reset.addEventListener('click', () => Ayaz.settings.reset());
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') panel.close();
      });
    },

    /** Rebuilds every row — on language or scene change. */
    rebuild() {
      if (!els.body) return;
      const s = Ayaz.settings;
      const scene = Ayaz.env.scene;
      els.body.textContent = '';
      els.gear.setAttribute('aria-label', t().settings);

      const global = s.schema.filter((e) => !e.sceneId && e.type !== 'action');
      for (const entry of global) els.body.appendChild(row(entry));

      const own = s.schema.filter((e) => scene && e.sceneId === scene.id);
      if (own.length) {
        els.body.appendChild(
          el('h3', {
            class: 'section',
            text: `${t().sceneOptions} · ${scene.name[lang()] || scene.name.en}`,
          }),
        );
        for (const entry of own) els.body.appendChild(row(entry));
      }
    },

    /** Updates one control after its value changed elsewhere. */
    sync(key) {
      if (!els.body) return;
      const node = els.body.querySelector(`.row[data-key="${key}"]`);
      if (!node) return;
      const entry = Ayaz.settings.entry(key);
      const v = Ayaz.settings.get(key);
      if (entry.type === 'select') {
        node
          .querySelectorAll('[data-value]')
          .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === v)));
      } else if (entry.type === 'range') {
        const input = node.querySelector('input');
        if (Number(input.value) !== v) input.value = v;
        node.querySelector('output').textContent = formatRange(entry, v);
      } else if (entry.type === 'toggle') {
        node.querySelector('.switch').setAttribute('aria-checked', String(v));
      }
    },

    open() {
      if (Ayaz.settings.isHost) return;
      els.panel.hidden = false;
      document.body.classList.add('panel-open');
      els.gear.setAttribute('aria-expanded', 'true');
    },

    close() {
      if (!els.panel) return;
      els.panel.hidden = true;
      document.body.classList.remove('panel-open');
      els.gear.setAttribute('aria-expanded', 'false');
    },

    /** The gear only shows while the mouse is moving. */
    wake() {
      document.body.classList.add('awake');
      clearTimeout(wakeTimer);
      wakeTimer = setTimeout(() => document.body.classList.remove('awake'), 2600);
    },

    /** True if a pointer event belongs to the panel UI (or closes it). */
    handlesEvent(e) {
      if (e.target instanceof Element && e.target.closest('.panel, .gear')) return true;
      if (els.panel && !els.panel.hidden) {
        panel.close();
        return true;
      }
      return false;
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
