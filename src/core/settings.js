/*
 * Settings: builds the full option list, loads and saves values, and bridges
 * Lively Wallpaper and Wallpaper Engine.
 *
 * Priority (low → high): defaults → saved in the browser → URL parameters → host app.
 */
(function (root) {
  'use strict';

  const Ayaz = (root.Ayaz = root.Ayaz || {});
  const { clamp } = Ayaz.util;

  /* ------------------------------------------------------------------
   * Pure part — also used by the Node tools
   * ------------------------------------------------------------------ */

  /** Global options from schema.js followed by every scene's own options. */
  Ayaz.buildSchema = function buildSchema() {
    const list = Ayaz.schema.map((entry) =>
      entry.options === 'scenes' ? { ...entry, options: Ayaz.scenes.map((s) => s.id) } : { ...entry },
    );
    for (const scene of Ayaz.scenes) {
      for (const opt of scene.options || []) {
        list.push({ ...opt, key: `${scene.id}_${opt.key}`, localKey: opt.key, sceneId: scene.id });
      }
    }
    return list;
  };

  /** Human-readable label of an option in the given language. */
  Ayaz.labelFor = function labelFor(entry, lang) {
    if (entry.sceneId) return (entry.label && (entry.label[lang] || entry.label.en)) || entry.localKey;
    const t = Ayaz.i18n[lang] || Ayaz.i18n.en;
    return t.labels[entry.key] || entry.key;
  };

  /** Human-readable label of one value of a select option. */
  Ayaz.optionLabel = function optionLabel(entry, value, lang) {
    if (entry.key === 'scene') {
      const scene = Ayaz.getScene(value);
      return scene ? scene.name[lang] || scene.name.en : value;
    }
    if (entry.sceneId) {
      const l = entry.optionLabels && entry.optionLabels[value];
      return (l && (l[lang] || l.en)) || value;
    }
    const t = Ayaz.i18n[lang] || Ayaz.i18n.en;
    return t.options[`${entry.key}.${value}`] || t.options[value] || value;
  };

  Ayaz.hintFor = function hintFor(entry, lang) {
    if (entry.sceneId) return entry.hint ? entry.hint[lang] || entry.hint.en : '';
    const t = Ayaz.i18n[lang] || Ayaz.i18n.en;
    return (t.hints && t.hints[entry.key]) || '';
  };

  function coerce(entry, v) {
    if (entry.type === 'toggle') return v === true || v === 1 || v === '1' || v === 'true';
    if (entry.type === 'range') {
      const n = Number(v);
      return Number.isFinite(n) ? clamp(n, entry.min, entry.max) : entry.def;
    }
    if (entry.type === 'select') return entry.options.includes(v) ? v : entry.def;
    return v;
  }

  if (typeof document === 'undefined') return;

  /* ------------------------------------------------------------------
   * Runtime
   * ------------------------------------------------------------------ */

  const STORAGE_KEY = 'ayaz.settings.v2';
  const values = {};
  const listeners = [];
  const pendingHost = [];
  let schema = [];
  let byKey = {};
  let byLower = {};
  let ready = false;
  let hostManaged = false;

  const settings = (Ayaz.settings = {
    values,
    get schema() {
      return schema;
    },
    get isHost() {
      return hostManaged;
    },
    entry: (key) => byKey[key],
    get: (key) => values[key],

    /** The resolved interface language ('tr' or 'en'). */
    lang() {
      const v = values.lang;
      if (v && v !== 'auto' && Ayaz.i18n[v]) return v;
      const nav = (navigator.language || 'en').slice(0, 2).toLowerCase();
      return Ayaz.i18n[nav] ? nav : 'en';
    },

    set(key, value, { persist = true } = {}) {
      const entry = byKey[key];
      if (!entry || entry.type === 'action') return;
      const v = coerce(entry, value);
      if (values[key] === v) return;
      values[key] = v;
      if (persist) save();
      for (const fn of listeners) fn(key, v);
    },

    reset() {
      for (const e of schema) if (e.type !== 'action') settings.set(e.key, e.def, { persist: false });
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) {
        /* storage unavailable */
      }
    },

    onChange: (fn) => listeners.push(fn),

    runAction(name) {
      const fn = Ayaz.actions[name];
      if (fn) fn();
    },

    init() {
      schema = Ayaz.buildSchema();
      byKey = Object.fromEntries(schema.map((e) => [e.key, e]));
      byLower = Object.fromEntries(schema.map((e) => [e.key.toLowerCase(), e]));
      for (const e of schema) if (e.type !== 'action') values[e.key] = e.def;

      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        for (const k of Object.keys(saved)) if (byKey[k]) values[k] = coerce(byKey[k], saved[k]);
      } catch (_) {
        /* storage unavailable — defaults are fine */
      }

      const params = new URLSearchParams(location.search);
      for (const [k, v] of params) if (byKey[k]) values[k] = coerce(byKey[k], v);

      ready = true;
      for (const [name, val, kind] of pendingHost.splice(0)) applyHost(name, val, kind);
    },
  });

  function save() {
    if (hostManaged) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    } catch (_) {
      /* storage unavailable */
    }
  }

  function hostTakeover() {
    if (hostManaged) return;
    hostManaged = true;
    document.body.classList.add('host');
    if (Ayaz.panel) Ayaz.panel.close();
  }

  function applyHost(name, val, kind) {
    hostTakeover();
    const entry = byLower[String(name).toLowerCase()];
    if (!entry) return;
    if (entry.type === 'action') {
      settings.runAction(entry.key);
      return;
    }
    // Lively dropdowns send the index of the selected item.
    if (kind === 'lively' && entry.type === 'select' && typeof val === 'number') val = entry.options[val];
    settings.set(entry.key, val, { persist: false });
  }

  function fromHost(name, val, kind) {
    if (ready) applyHost(name, val, kind);
    else pendingHost.push([name, val, kind]);
  }

  // Lively Wallpaper: called once per property on load and on every change.
  root.livelyPropertyListener = (name, val) => fromHost(name, val, 'lively');

  // Wallpaper Engine: properties declared in project.json.
  root.wallpaperPropertyListener = {
    applyUserProperties(props) {
      for (const name of Object.keys(props)) {
        const p = props[name];
        if (p && 'value' in p) fromHost(name, p.value, 'we');
      }
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
