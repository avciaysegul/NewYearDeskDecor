# Contributing to Ayaz

Thank you for wanting to make Ayaz better! Bug reports, scene ideas, translations and code are all welcome.

## Ways to help

- **Report a bug** — open a [bug report](https://github.com/avciaysegul/ayaz-wallpaper/issues/new?template=bug_report.yml) with a screenshot and your setup.
- **Suggest a scene** — open a [scene request](https://github.com/avciaysegul/ayaz-wallpaper/issues/new?template=scene_request.yml). It becomes the scene brief.
- **Translate** — add a language in `src/i18n/` (see [AGENTS.md](AGENTS.md#common-tasks)).
- **Build a scene or fix something** — read on.

## Before you start

1. Read [AGENTS.md](AGENTS.md) (how the project works) and [DESIGN.md](DESIGN.md) (how it should look and feel).
2. For a new scene, wait until its brief is approved in the issue. This saves you from building something that does not fit the collection.
3. For larger engine changes, open an issue first and describe the plan.

## Setup

You need [Node.js](https://nodejs.org/) 22 or newer and Git.

```bash
git clone https://github.com/avciaysegul/ayaz-wallpaper.git
cd ayaz-wallpaper
npm install
npx playwright install chromium
```

Open `index.html` in Chrome or Edge to see the wallpaper. No server or build step is needed.

## Making a scene

```bash
npm run new-scene -- "Kar Küresi" "Snow Globe"
```

This creates `scenes/kar-kuresi/scene.js` from the template, registers it in `index.html` and updates the host files.
Open `index.html?scene=kar-kuresi`, build the scene, then:

```bash
npm run screenshots -- kar-kuresi
npm run lint
npm test
```

Add the scene to the tables in `README.md` and `README.tr.md`.

## Pull requests

- One topic per pull request; keep scene changes and engine changes apart.
- Fill in the checklist in the pull request template.
- Commit messages: short, present tense, with a scope — `scene(kar-kuresi): shake on click`, `core(hud): fix seconds in Turkish`.
- CI runs lint, the manifest check, the smoke tests and packaging. It must be green before merging.

## Code of conduct

Be kind and constructive. Critique the work, not the person.

## License

By contributing you agree that your work is released under the [MIT License](LICENSE).
