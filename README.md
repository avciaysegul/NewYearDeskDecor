<div align="center">

<img src="src-tauri/icons/128x128@2x.png" width="96" height="96" alt="" />

# DeskDecor

**Animated holiday decorations for your Windows desktop.**

Pick a decoration, put it on your desktop, drag it anywhere. It stays there, behind your windows.

[![CI](https://github.com/avciaysegul/deskdecor/actions/workflows/ci.yml/badge.svg)](https://github.com/avciaysegul/deskdecor/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/avciaysegul/deskdecor?label=download)](https://github.com/avciaysegul/deskdecor/releases/latest)
[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[Türkçe](README.tr.md) · [Decorations](#decorations) · [Install](#install) · [How it works](#how-it-works) · [Contributing](#contributing)

</div>

## Decorations

| Decoration                                                                                 |                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/decorations/christmas-tree.png" width="150" alt="Christmas Tree" />         | **Christmas Tree** · _Yılbaşı Ağacı_<br>A full fir in a wicker basket with gifts. The warm lights breathe in a slow wave; click and a chase of light runs down the tree.                                                    |
| <img src="docs/decorations/new-year-countdown.png" width="150" alt="New Year Countdown" /> | **New Year Countdown** · _Yılbaşı Sayacı_<br>A wooden block calendar counting the days, hours and minutes to the new year. Blocks roll over when a number changes; at midnight, confetti and the new year.                  |
| <img src="docs/decorations/snow-globe.png" width="150" alt="Snow Globe" />                 | **Snow Globe** · _Kar Küresi_<br>Santa in his sleigh with a reindeer, on a red lacquer base. Snow drifts and the reindeer's breath puffs in the cold; click and the snow swirls as the sleigh flies a lap around the globe. |

Have an idea? [Suggest a decoration](https://github.com/avciaysegul/deskdecor/issues/new?template=decoration_request.yml).

## Install

1. Download **`DeskDecor_x.y.z_x64-setup.exe`** from the [latest release](https://github.com/avciaysegul/deskdecor/releases/latest) — a few MB.
2. Run it. Windows may say _“Windows protected your PC”_ because the app is not code-signed: choose **More info → Run anyway**.
3. The gallery opens. Drag a decoration out of the window onto your desktop, or choose **Put on desktop**.

Requires Windows 10 or 11 (it uses the Edge WebView2 runtime that comes with Windows).

## Using it

- **Move**: drag the decoration.
- **Resize**: drag the small corner that appears when you hover it.
- **Play**: click it — each decoration answers in its own way.
- **Remove**: right-click → _Remove from desktop_.
- **Gallery**: click the DeskDecor icon in the system tray. Closing the gallery keeps your decorations on the desktop; _Quit_ in the tray menu closes everything.

Your decorations come back where you left them the next time DeskDecor starts.

## How it works

Each decoration is drawn with code on a `<canvas>` — no images or videos — so it stays sharp at any size and weighs a few kilobytes. The desktop app is built with [Tauri](https://tauri.app): every decoration is a small transparent window that sits behind your other windows. DeskDecor does not connect to the internet and collects nothing.

## Contributing

New decorations, translations and bug reports are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).
How the project is built is in [AGENTS.md](AGENTS.md); how decorations should look and move is in [DESIGN.md](DESIGN.md).

```bash
npm install && npx playwright install chromium
# open web/gallery.html in your browser to develop decorations
npm run new-decoration -- "Kar Küresi" "Snow Globe"
npm test
npm start          # run the desktop app (needs Rust)
```

## License

[MIT](LICENSE) © Ayşegül Avcı
