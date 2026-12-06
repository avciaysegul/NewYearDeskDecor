# AGENTS.md

Guidance for AI coding agents (Claude, Copilot, Codex, Cursor…) and human contributors working on **NewYearDeskDecor**.
Read this file and [DESIGN.md](DESIGN.md) before changing anything.

## What this project is

NewYearDeskDecor puts small animated New Year and Christmas decorations — a Christmas tree, a snow globe, a candle — on the Windows desktop.
The user opens the gallery, puts a decoration on the desktop, drags it where they like and resizes it. It stays there, behind other windows, and comes back after a restart.

Two parts:

- **`web/`** — everything you see: the decorations, the gallery and the decoration window. Plain HTML, CSS and JavaScript drawn on `<canvas>`. Runs in any browser for development.
- **`src-tauri/`** — a small [Tauri 2](https://tauri.app) app that turns each decoration into a transparent desktop window, lives in the system tray and remembers the layout. It uses the WebView2 runtime that ships with Windows, so the installer stays a few MB.

## Golden rules

1. **`web/` has no build step.** Classic `<script>` tags and the global `DeskDecor` namespace; no ES modules, no `fetch`, no bundler. It must work by opening the HTML file.
2. **Decorations are drawn with code.** No image, video or font files — a decoration is a few KB and sharp at any size.
3. **No network.** No CDNs, web fonts, analytics or update checks.
4. **State lives in `env.state`.** The gallery runs many decorations on one page; variables at the top of a decoration file are shared between instances.
5. **One decoration, one folder.** A decoration file may only call `registerDecoration` — no globals, no changes to the core or other decorations (a test checks this). Core changes go in their own commit.
6. **Two languages, always.** Every user-facing string exists in Turkish (`tr`) and English (`en`).
7. **Keep the Rust side small.** Windows, tray, layout file — nothing else. Anything visual belongs in `web/`.
8. **Ask before large changes.** Renaming files, changing the decoration contract, adding a dependency or a Tauri permission needs the maintainer’s approval.

## Project structure

```
NewYearDeskDecor/
├── web/                          # the app's front end (Tauri serves this folder)
│   ├── gallery.html              # the gallery window
│   ├── decoration.html           # one decoration per desktop window: ?id=<decoration>
│   ├── core/
│   │   ├── deskdecor.js          # namespace, registry, helpers, DeskDecor.mount() and the frame loop
│   │   ├── app.js                # bridge to the Tauri app (no-op in a browser)
│   │   ├── gallery.js            # gallery page
│   │   └── decoration-page.js    # decoration window: drag, click, resize, context menu
│   ├── i18n/tr.js · en.js        # interface strings
│   ├── styles/                   # gallery.css · decoration.css
│   └── decorations/
│       ├── list.js               # every decoration id, in gallery order
│       ├── _template/            # copied by `npm run new-decoration`
│       └── <id>/decoration.js
├── src-tauri/                    # desktop app (Rust)
│   ├── src/main.rs               # windows, tray, commands, layout.json
│   ├── capabilities/default.json # what the web side may call
│   ├── tauri.conf.json · Cargo.toml · icons/
├── tools/                        # Node developer tools
├── tests/decorations.spec.mjs    # Playwright tests
├── docs/decorations/             # README previews (npm run screenshots)
└── .github/                      # CI, release, issue and PR templates
```

## Decoration contract

```js
DeskDecor.registerDecoration({
  id: 'christmas-tree', // = folder name, lowercase ascii kebab-case (from the English name)
  name: { tr: 'Yılbaşı Ağacı', en: 'Christmas Tree' },
  description: { tr: '…', en: '…' },
  size: { width: 260, height: 380 }, // design size in CSS px = size of a new desktop window
  placement: 'top', // optional: 'top' spans the top edge of the screen, 'bottom' lies just above the taskbar; full width, not moved or resized

  setup(env) {}, // once per instance: initialise env.state
  resize(env) {}, // start + every size change: draw static parts on env.ctx.base
  update(env, dt) {}, // every frame, state only
  draw(env) {}, // every frame: moving parts on env.ctx.live (cleared before each call)
  pointer(env, p) {}, // a click at p = { x, y }; return true if handled
  dispose(env) {}, // instance removed
});
```

| `env`                                      | Meaning                                                                                                               |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `W`, `H`, `DPR`                            | size in CSS px and pixel ratio                                                                                        |
| `scale`                                    | `min(W / size.width, H / size.height)` — multiply design lengths by it                                                |
| `time`                                     | seconds the decoration has been running                                                                               |
| `now()`                                    | the current time in ms — use it instead of `Date.now()`; `?time=2026-12-31T23:59:50` shifts it for previews and tests |
| `state`                                    | this instance’s own state                                                                                             |
| `ctx.base`, `ctx.live`                     | static and animated canvas contexts                                                                                   |
| `performance`, `reducedMotion`             | draw less / move less                                                                                                 |
| `lang()`, `text({ tr, en })`               | current language                                                                                                      |
| `util` (`rand`, `prng`, `glow`, `canvas`…) | helpers                                                                                                               |

The canvases are transparent: paint only the decoration itself.

## The desktop app

- Each desktop decoration is a window labelled `decoration-<timestamp>` that loads `decoration.html?id=<kind>`: transparent, no frame, no taskbar button, always behind other windows.
- `web/core/app.js` calls these Rust commands: `add_decoration`, `remove_decoration`, `remove_all_decorations`, `list_decorations`, `open_gallery`. The event `decorations-changed` tells the gallery to refresh.
- The layout is saved to `%APPDATA%\io.github.avciaysegul.deskdecor\layout.json`.
- Window permissions are in `src-tauri/capabilities/default.json`. Add one only when a feature needs it.

## Common tasks

| Task               | How                                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add a decoration   | Agree on a brief (DESIGN.md) → `npm run new-decoration -- "Kar Küresi" "Snow Globe"` → build it → `npm run screenshots -- snow-globe` → README tables |
| Add a string       | the same key in `web/i18n/tr.js` and `en.js`                                                                                                          |
| Change the version | `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `DeskDecor.meta` (a test checks they match)                                      |
| Release            | update `CHANGELOG.md` and the version → push a tag `vX.Y.Z` → the release workflow builds the installer                                               |

## Development

```bash
npm install
npx playwright install chromium     # once, for tests and screenshots
```

| Command                       | What it does                                          |
| ----------------------------- | ----------------------------------------------------- |
| open `web/gallery.html`       | develop decorations in the browser, no Rust needed    |
| `npm run new-decoration -- …` | scaffold a decoration and add it to the gallery       |
| `npm test`                    | tests in headless Chromium                            |
| `npm run lint` / `format`     | ESLint + Prettier                                     |
| `npm run screenshots`         | transparent previews in `docs/decorations/`           |
| `npm start`                   | run the desktop app (needs [Rust](https://rustup.rs)) |
| `npm run build`               | build the Windows installer (needs Rust)              |

Without Rust you can still try the app: every push to `main` builds it in CI — download it from the run’s artifacts.

## Before every commit

- `npm run lint` and `npm test` pass.
- The decoration looks right on a light and a dark wallpaper, small and large (DESIGN.md checklist).
- No console errors in the browser.

## Commits

Commits are authored by the maintainer, **Ayşegül Avcı**. Do not add AI co-author or session trailers (`Co-Authored-By: Claude`, `Claude-Session`, …) to commits or pull requests.

Short, present tense, one topic each, with a scope:
`decoration(christmas-tree): twinkle the lights` · `web(gallery): show what is on the desktop` · `app: remember the layout per monitor` · `docs: add the tree preview` · `ci: cache Rust builds`.
