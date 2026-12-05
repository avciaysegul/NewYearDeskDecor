# DESIGN.md

The design language of **Ayaz**. Every scene follows it, so the collection feels like one product.

## Principles

1. **Calm first.** A wallpaper is seen for hours. Motion is slow and soft; nothing demands attention except the New Year moment.
2. **The desktop comes first.** Icons and windows sit on top of the wallpaper. Keep the top-left area (≈ 25 % × 60 % of the screen) dark and quiet so desktop icons stay readable.
3. **One idea per scene.** A scene has a single focal point (a globe, a window, a fire). Everything else supports it.
4. **Crafted, not cartoonish.** Silhouettes, soft gradients and light — no outlines, no clip-art, no emoji.
5. **Light is the hero.** Moonlight, window glow, aurora, embers, fireworks: each scene is built around one light source.

## Colour

- Each scene has **one palette of at most 6 colours**: 3 for the sky or background, 2 for silhouettes, 1 accent.
- Backgrounds stay dark: average luminance under 20 %, so white HUD text always reaches at least **4.5 : 1** contrast.
- The **accent** colours the HUD details (labels, “Happy New Year”, panel switches). Only one accent per scene.
- Snow is never pure white on the background: use the scene’s snow tint with 35–95 % opacity, depending on depth.
- Warm scenes (fire, window glow) keep their warmth inside the light source; the edges of the screen stay cool and dark.

## Typography (shared HUD)

- System fonts only: Segoe UI Variable → Segoe UI → system-ui.
- Numbers: weight 200, tabular figures, large (≈ 6.6 vw).
- Labels: weight 500, uppercase, letter-spacing 0.3–0.42 em, muted colour.
- Turkish uppercase must be correct (`i → İ`): always set `lang` on `<html>`.
- Scenes do not draw their own text, except where text is part of the world (a shop sign, for example).

## Layout

- The HUD sits in one of three places: **center**, **top**, **bottom right**. A scene picks a default that does not cover its focal point.
- Keep the focal point inside the middle 60 % of the screen width.
- Design for **16:9 at 1920×1080** first, then check 1366×768, 2560×1440, 3440×1440 (ultrawide) and 1080×1920 (vertical monitor). Nothing important may be cropped.

## Motion

| Thing                                   | Rule                                                      |
| --------------------------------------- | --------------------------------------------------------- |
| Ambient motion (aurora, flames, lights) | cycles of 3 s or longer                                   |
| Snow                                    | 20–100 px/s fall speed, gentle sway, never straight lines |
| Twinkle / flicker                       | under 3 flashes per second, never full-screen             |
| Interaction feedback                    | responds within one frame, settles in under 1.5 s         |
| Fireworks                               | only at New Year or on a click; flash brightness capped   |

- Respect `prefers-reduced-motion`: fewer particles and no pulsing.
- Nothing flashes the whole screen. This protects people with photosensitive epilepsy.

## Layers

From back to front:

1. **sky** (static) — background: sky, wall, gradient. Drawn once in `resize()`.
2. **back** (animated) — ambient motion behind the landscape: aurora, distant lights, flames. Fireworks are drawn on top of it.
3. **mid** (static) — landscape, room, objects. Drawn once in `resize()`; hides the firework launch.
4. **HUD** — countdown and clock (HTML).
5. **front** (animated) — shared snow first, then foreground effects: glass fog, globe reflections.

Anything that does not move belongs to the static layer.

## Performance budget

- **60 fps** on integrated graphics at 1920×1080; under **10 % CPU** on a mid-range laptop.
- Per frame: at most ~1 200 particles in normal mode, half in performance mode.
- No `ctx.filter`, `shadowBlur` or new gradients inside the frame loop — pre-render them to sprites.
- Performance mode: device pixel ratio 1, 30 fps, half particles, simpler effects.
- The wallpaper pauses when the host hides it; scenes must not use timers that keep running.

## Naming

- Scenes get **one or two Turkish words** with a clear image: _Yayla_, _Kar Küresi_, _Buğu_, _Ocak Başı_. _Ayaz_ is the name of the collection, not of a scene.
- Each name has an English counterpart for the English interface.
- The folder id is the Turkish name in lowercase ascii kebab-case: `Kar Küresi → kar-kuresi`, `Ocak Başı → ocak-basi`.

## Scene brief (agree before coding)

Every new scene starts with a short brief that the maintainer approves, usually in a
[scene request issue](.github/ISSUE_TEMPLATE/scene_request.yml):

```
Name:          Kar Küresi / Snow Globe
Focal point:   a glass globe with a tiny snowy village inside
Light source:  warm windows of the village
Palette:       #05070f #0d1a2e #1d3352 · #0a0f1a #141d2e · accent #ffd59a
Motion:        snow settles inside the globe; slow reflections on the glass
Interaction:   click the globe → it shakes and the snow swirls
HUD position:  top (globe is in the center)
Sketch:        (image)
```

## Checklist before a scene is done

- [ ] Matches the approved brief
- [ ] Top-left area stays quiet; desktop icons readable
- [ ] HUD readable in every position
- [ ] Looks right in all five screen sizes above
- [ ] Both languages, performance mode, reduced motion
- [ ] 60 fps, no console errors, no leaks when switching scenes
- [ ] `preview.jpg` taken at 1920×1080
