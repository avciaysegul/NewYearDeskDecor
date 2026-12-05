## What does this change?

<!-- One or two sentences. Link the issue: "Closes #12". -->

## Type

- [ ] New scene
- [ ] Scene change
- [ ] Engine / settings
- [ ] Docs, tooling or CI

## Checklist

- [ ] `npm run lint` and `npm test` pass
- [ ] `npm run check:manifests` is clean (ran `npm run build:manifests` if options changed)
- [ ] Both languages (tr / en) are complete
- [ ] No console errors; steady frame rate at 1920×1080
- [ ] Performance mode still works

### For scenes (see [DESIGN.md](../DESIGN.md))

- [ ] Matches the approved scene brief
- [ ] Top-left area stays quiet; desktop icons are readable
- [ ] HUD readable in every position
- [ ] Checked at 1366×768, 1920×1080, 2560×1440, 3440×1440 and 1080×1920
- [ ] `scenes/<id>/preview.jpg` updated with `npm run screenshots -- <id>`
- [ ] Added to the scene tables in README.md and README.tr.md

## Screenshots

<!-- Before / after, or the new scene. -->
