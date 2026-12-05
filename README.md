<div align="center">

# ❄️ Ayaz

**A collection of cozy winter live wallpapers with snowfall, a New Year countdown and midnight fireworks.**

Works with [Lively Wallpaper](https://www.rocksdanister.com/lively/) · [Wallpaper Engine](https://store.steampowered.com/app/431960/Wallpaper_Engine/) · any modern browser

[![CI](https://github.com/avciaysegul/ayaz-wallpaper/actions/workflows/ci.yml/badge.svg)](https://github.com/avciaysegul/ayaz-wallpaper/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/avciaysegul/ayaz-wallpaper?label=download)](https://github.com/avciaysegul/ayaz-wallpaper/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[Türkçe](README.tr.md) · [Scenes](#scenes) · [Install](#install) · [Customize](#customize) · [Contributing](#contributing)

![Ayaz — Yayla scene](docs/aurora.jpg)

</div>

> _Ayaz_ (Turkish) — the crisp, still cold of a clear winter night.

## Features

- **Scenes you switch by name** — one wallpaper, many worlds, all in the same settings
- **Live snowfall** with depth, wind, and flakes that drift away from your cursor
- **New Year countdown** that turns into a big ten-second finale in the last minute
- **Midnight fireworks** that start on their own at 00:00 and continue through New Year’s Day — or click to launch one
- **Turkish and English**, local date and time
- **Lightweight and private**: plain HTML, CSS and JavaScript — no network requests, no tracking
- **Performance mode** for laptops: 30 fps and lighter rendering
- Works every year, automatically

## Scenes

| Scene                                                                                                  |                                    |
| :----------------------------------------------------------------------------------------------------- | :--------------------------------- |
| **Yayla** · _Highland_<br>Snowy hills and pine forest under the sky.<br>Skies: Aurora, Moonlight, Dusk | ![Yayla](scenes/yayla/preview.jpg) |
| **Kar Küresi** · _Snow Globe_                                                                          | _coming soon_                      |

|                 Moonlight                 |                 Dusk                 |
| :---------------------------------------: | :----------------------------------: |
|  ![Yayla — Moonlight](docs/midnight.jpg)  |    ![Yayla — Dusk](docs/dusk.jpg)    |
|               **At 00:00**                |             **Settings**             |
| ![New Year fireworks](docs/celebrate.jpg) | ![Settings panel](docs/settings.jpg) |

Have an idea for a scene? [Suggest it](https://github.com/avciaysegul/ayaz-wallpaper/issues/new?template=scene_request.yml).

## Install

Download **`ayaz-vX.Y.Z.zip`** from the [latest release](https://github.com/avciaysegul/ayaz-wallpaper/releases/latest).

### Lively Wallpaper (free, Windows)

1. Install [Lively Wallpaper](https://www.rocksdanister.com/lively/) from its website or the Microsoft Store.
2. Drag the downloaded zip into the Lively window (or **+ Add Wallpaper → Browse** and pick the zip).
3. Set it as your wallpaper. To change scenes and options, right-click it in Lively and choose **Customize**.

> For snowflakes to react to your mouse: **Lively Settings → Wallpaper → Wallpaper Input → Mouse**.

### Wallpaper Engine (Steam)

1. Extract the zip into `…\steamapps\common\wallpaper_engine\projects\myprojects\ayaz\`.
2. Restart Wallpaper Engine. _Ayaz_ appears in your **Installed** list; options are in the right-hand panel.

### In a browser

Extract the zip and open `index.html`. Move the mouse and click ⚙️ in the bottom-right corner for settings. Press <kbd>F11</kbd> for full screen.

## Customize

Every option appears in Lively’s **Customize** window, Wallpaper Engine’s properties and the built-in settings panel.

| Option                            | Values                          | Default                               |
| --------------------------------- | ------------------------------- | ------------------------------------- |
| Scene                             | Yayla, …                        | Yayla                                 |
| Language                          | System, Türkçe, English         | System                                |
| Snow amount                       | 0 – 100                         | 55                                    |
| Wind                              | –50 (left) – 50 (right)         | 10                                    |
| Position                          | Auto, Center, Top, Bottom right | Auto (each scene picks the best spot) |
| Text size                         | 60 – 150 %                      | 100 %                                 |
| Countdown · Seconds · Time & date | on / off                        | on                                    |
| Fireworks                         | on / off                        | on                                    |
| Mouse interaction                 | on / off                        | on                                    |
| Performance mode                  | on / off                        | off                                   |

Scenes can add their own options, such as the sky of _Yayla_. **Preview midnight** jumps to ten seconds before the New Year so you can watch the finale any day.

<details>
<summary>URL parameters</summary>

Every option can also be set in the address, which is handy for browsers and OBS:

```
index.html?scene=yayla&yayla_palette=dusk&lang=en&snow=80&showSeconds=false
```

For testing: `demo=midnight`, `demo=final`, `demo=celebrate`.

</details>

## Contributing

Ideas, bug reports, translations and new scenes are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).
The project’s architecture and rules are in [AGENTS.md](AGENTS.md), the visual language in [DESIGN.md](DESIGN.md).

```bash
npm install && npx playwright install chromium
npm run new-scene -- "Kar Küresi" "Snow Globe"   # scaffold a scene
npm test                                          # smoke tests
npm run package                                   # dist/ayaz-vX.Y.Z.zip
```

## License

[MIT](LICENSE) © Ayşegül Avcı
