# Contributing to NewYearDeskDecor

Thank you for wanting to make NewYearDeskDecor better! Decorations, translations, bug reports and code are all welcome.

## Ways to help

- **Report a bug** — open a [bug report](https://github.com/avciaysegul/NewYearDeskDecor/issues/new?template=bug_report.yml) with your Windows version and a screenshot.
- **Suggest a decoration** — open a [decoration request](https://github.com/avciaysegul/NewYearDeskDecor/issues/new?template=decoration_request.yml). It becomes the decoration brief.
- **Translate** — add a language in `web/i18n/` (copy `en.js`).
- **Build a decoration or fix something** — read on.

## Before you start

1. Read [AGENTS.md](AGENTS.md) (how the project works) and [DESIGN.md](DESIGN.md) (how decorations look and move).
2. For a new decoration, wait until its brief is approved in the issue.
3. For changes to the core or the desktop app, open an issue first and describe the plan.

## Setup

You need [Node.js](https://nodejs.org/) 22+ and Git. [Rust](https://rustup.rs) is only needed to run or build the desktop app.

```bash
git clone https://github.com/avciaysegul/NewYearDeskDecor.git
cd NewYearDeskDecor
npm install
npx playwright install chromium
```

Open `web/gallery.html` in Chrome or Edge: that is the gallery with live previews. `web/decoration.html?id=<id>` shows one decoration on its own.

## Making a decoration

```bash
npm run new-decoration -- "Kar Küresi" "Snow Globe"
```

This creates `web/decorations/snow-globe/decoration.js` from the template and adds it to the gallery. Build it, then:

```bash
npm run screenshots -- snow-globe
npm run lint
npm test
```

Add it to the tables in `README.md` and `README.tr.md`.

## Pull requests

- One topic per pull request; keep decoration changes and core or app changes apart.
- Fill in the checklist in the pull request template.
- Commit messages: short, present tense, with a scope — `decoration(snow-globe): shake on click`.
- CI runs lint and tests, and builds the Windows app. It must be green before merging.

## Code of conduct

Be kind and constructive. Critique the work, not the person.

## License

By contributing you agree that your work is released under the [MIT License](LICENSE).
