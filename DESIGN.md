# DESIGN.md

The design language of **NewYearDeskDecor**. Every decoration follows it, so the collection feels like one set of ornaments.

## The idea

A decoration is a small object that someone chose to put on their desk. It sits on top of _their_ wallpaper — a photo, a game, plain black, bright white — so it has to look good on anything, and it is seen for hours. It should feel like a crafted miniature: warm light, soft materials, a little life.

## Principles

1. **An object, not a widget.** No frames, panels, cards or backgrounds behind it. The canvas is transparent; only the object is painted.
2. **Light is the hero.** Each decoration has one light source — tree lights, a candle flame, windows in a snow globe — and that light is what moves.
3. **Calm motion.** Seen for hours: slow breathing, gentle twinkle, drifting snow. Fast motion only as a short answer to a click.
4. **Crafted, not clip-art.** Shading, soft highlights, subtle texture; no black outlines, no flat emoji shapes.
5. **Reads on any wallpaper.** A soft, warm glow and a faint contact shadow give the object an edge on dark and light backgrounds. Avoid large pure-black or pure-white areas.

## Colour

A shared palette keeps the collection together. Each decoration uses a few of these plus its own details.

| Name      | Hex       | Use                       |
| --------- | --------- | ------------------------- |
| Evergreen | `#1f3a33` | pine needles, leaves      |
| Deep pine | `#0f1f1b` | shadows in greenery       |
| Ember     | `#ffb25c` | warm light, flames, bulbs |
| Brass     | `#d8b26a` | metal, stars, ornaments   |
| Berry     | `#b8262d` | ribbons, berries, Santa   |
| Frost     | `#eaf0ee` | snow, highlights          |
| Walnut    | `#3b2a22` | wood, bases               |

## Size

- Design size (`size`) between **160 and 420 px** on the long side; it is also the size of a new desktop window.
- Draw with `env.scale` so the decoration looks the same from 50 % to 200 %.
- Leave a margin of about 6 % around the object for its glow; nothing touches the window edge.
- The object stands on the bottom of its box (it rests on the desk), centred horizontally.
- Transparent pixels let clicks through to the desktop (a pixel counts as painted above alpha 24), so leave the space round the object empty; a faint glow is fine.
- Exception: a decoration with `placement: 'top'` (a garland) hangs from the top edge of the screen. Its window is as wide as the screen and `size.height` tall; it draws across the whole width and keeps the gallery preview readable by fitting a few repeats into a small box.
- Likewise, a decoration with `placement: 'bottom'` (snow) lies along the bottom of the screen, just above the taskbar: as wide as the screen and `size.height` tall.

## Motion

| Thing                   | Rule                                          |
| ----------------------- | --------------------------------------------- |
| Ambient (lights, flame) | cycles of 1.5 s or longer, small amplitude    |
| Twinkle / flicker       | under 3 flashes per second, never all at once |
| Snow and particles      | slow (20–60 px/s at design size), soft edges  |
| Click response          | starts within one frame, settles within 3 s   |

- With `env.reducedMotion`, time runs slower; avoid pulsing and flashing.
- Nothing flashes the whole object — this protects people with photosensitive epilepsy.

## Performance

A decoration runs all day next to the user’s work.

- Static parts are drawn once in `resize()` on `ctx.base`; `draw()` only paints what moves.
- No gradients, `ctx.filter` or `shadowBlur` inside `draw()` — pre-render sprites with `env.util.canvas()`.
- At most ~300 particles; half with `env.performance`.
- Target: under 2 % CPU per decoration on a mid-range laptop.

## Naming

- Turkish and English names, both shown in the gallery: _Yılbaşı Ağacı / Christmas Tree_.
- The id is the English name in kebab-case: `christmas-tree`, `snow-globe`.

## Decoration brief (agree before coding)

Every decoration starts with a short brief that the maintainer approves, usually in a
[decoration request](.github/ISSUE_TEMPLATE/decoration_request.yml):

```
Name:          Yılbaşı Ağacı / Christmas Tree
Object:        a full, slightly irregular fir in a woven basket, star on top
Light source:  warm string lights wound around the tree
Motion:        lights breathe in slow waves; the star glints now and then
Interaction:   click → the lights run a quick chase, then settle
Size:          260 × 380
Sketch:        (image)
```

## Checklist before a decoration is done

- [ ] Matches the approved brief and sketch
- [ ] Looks right on a dark, a light and a busy photo wallpaper
- [ ] Looks right at 50 %, 100 % and 200 %
- [ ] Calm when idle; click response settles
- [ ] Works with performance mode and reduced motion
- [ ] No console errors; `npm test` passes
- [ ] `docs/decorations/<id>.png` taken with `npm run screenshots -- <id>`
