<div align="center">

<img src="src-tauri/icons/128x128@2x.png" width="88" height="88" alt="" />

# NewYearDeskDecor

**New Year and Christmas decorations, alive on your Windows desktop.**

A fir tree whose lights breathe, a mantel clock that strikes midnight, snow resting on your taskbar, a kokina bouquet with a wish for the year ahead tucked inside. Pick one in the gallery and put it on your desktop: it stays there — behind your windows, on top of your wallpaper — and comes back after a restart.

[![CI](https://github.com/avciaysegul/NewYearDeskDecor/actions/workflows/ci.yml/badge.svg)](https://github.com/avciaysegul/NewYearDeskDecor/actions/workflows/ci.yml)
[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[Türkçe](README.tr.md) · [Decorations](#decorations) · [Download](#download) · [Using it](#using-it) · [How it works](#how-it-works) · [Development](#development)

</div>

![A New Year desktop: a garland along the top, snow on the taskbar, and Santa, kokina, a clock, champagne, a cookie jar and a tree standing in the snow](docs/showcase-en.jpg)

## Decorations

|                                                                                            |                                                                                                                                                                                                                                                                                                                                                                                      |
| :----------------------------------------------------------------------------------------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|     <img src="docs/decorations/christmas-tree.png" width="140" alt="Christmas Tree" />     | **Christmas Tree** · _Yılbaşı Ağacı_<br>A full fir in a wicker basket with gifts at its foot, hung with glass baubles. The warm lights breathe in a slow wave and the star glints now and then. **Click:** a chase of light runs down the tree.                                                                                                                                      |
| <img src="docs/decorations/new-year-countdown.png" width="140" alt="New Year Countdown" /> | **New Year Countdown** · _Yılbaşı Sayacı_<br>A wooden block calendar counting the days, hours and minutes to the new year; a block rolls over when its number changes. The last ten seconds are counted out, then confetti and the new year all of New Year's Day. **Click:** the blocks hop.                                                                                        |
|         <img src="docs/decorations/snow-globe.png" width="140" alt="Snow Globe" />         | **Snow Globe** · _Kar Küresi_<br>Santa in his sleigh with a reindeer, on a red lacquer base. Snow drifts and the reindeer's breath puffs in the cold. **Click:** the snow swirls and the sleigh flies a lap around the globe.                                                                                                                                                        |
|         <img src="docs/decorations/candy-cane.png" width="140" alt="Candy Cane" />         | **Candy Cane** · _Baston Şeker_<br>A hand-pulled peppermint cane with a twisted red and mint stripe, tied with a green satin ribbon and a sprig of fresh mint. Specks of sugar catch the light. **Click:** the twist turns and a puff of sugar sparkles drifts off.                                                                                                                  |
|        <img src="docs/decorations/pine-wreath.png" width="140" alt="Pine Wreath" />        | **Pine Wreath** · _Çam Çelenk_<br>A round pine wreath with frosted tips, pinecones, red berries and a red velvet bow. Its small warm lights breathe one after another, and snowflakes settle on top. **Click:** the wreath shakes; the snow tumbles off with a few pine needles.                                                                                                     |
|       <img src="docs/decorations/pine-garland.png" width="140" alt="Pine Garland" />       | **Pine Garland** · _Çam Girland_<br>Hangs along the top edge of the screen, as wide as the screen: a pine garland in swags from small velvet bows, with warm lights and coloured glass baubles. The lights breathe in a slow wave. **Click:** a wave of light runs out both ways from where you clicked.                                                                             |
|            <img src="docs/decorations/snowman.png" width="140" alt="Snowman" />            | **Snowman** · _Kardan Adam_<br>A snowman in a red knitted bobble hat and a green scarf, with coal eyes, a carrot nose and a straw broom by his side. His scarf flutters in the wind and he blinks now and then. **Click:** he smiles, his cheeks flush and a handful of snow falls on him.                                                                                           |
|      <img src="docs/decorations/hot-chocolate.png" width="140" alt="Hot Chocolate" />      | **Hot Chocolate** · _Sıcak Çikolata_<br>Hot chocolate with plump marshmallows and a little candy cane, in a glossy Christmas mug printed with a colourful winter night: pine trees hung with baubles, a gift and a snowman. Now and then a small heart of steam rises. **Click:** a big heart of steam rises and draws itself.                                                       |
|  <img src="docs/decorations/gingerbread-house.png" width="140" alt="Gingerbread House" />  | **Gingerbread House** · _Zencefilli Ev_<br>A gingerbread house with dripping white icing, an iced roof, gumdrops and peppermints, a candy stone path and a little candy tree. Firelight flickers in the windows and a thin curl of smoke rises from the chimney. **Click:** the chimney puffs and the door swings open, letting warm light out.                                      |
|         <img src="docs/decorations/gift-boxes.png" width="140" alt="Gift Boxes" />         | **Gift Boxes** · _Hediye Kutuları_<br>Three presents in a stack: green paper with snowflakes, red with gold dots, and navy with silver stars under a big bow. Now and then the top one hops, as if something inside wants out. **Click:** its lid pops off in a burst of golden light, sparkles and confetti.                                                                        |
| <img src="docs/decorations/christmas-stocking.png" width="140" alt="Christmas Stocking" /> | **Christmas Stocking** · _Noel Çorabı_<br>A plump red velvet stocking with white embroidered snowflakes and a fluffy plush cuff stitched with "Merry Christmas", hung from a fir sprig. It sways gently on the branch. **Click:** it swings and its snowflakes light up one after another.                                                                                           |
|             <img src="docs/decorations/candle.png" width="140" alt="Candle" />             | **Candle** · _Mum_<br>A tall red candle in a brass chamberstick, in a ring of pine with red berries and a pinecone. The flame flickers in a warm halo, and now and then a fresh drop of wax runs down the side. **Click:** the flame blows out with a curl of smoke, then lights again.                                                                                              |
|         <img src="docs/decorations/kokina.png" width="140" alt="Kokina Bouquet" />         | **Kokina Bouquet** · _Kokina_<br>A bouquet of kokina, the Turkish New Year sprig of luck, in crinkled kraft paper with a red satin bow; a little sealed letter is tucked among the sprigs. The berries catch the light now and then. **Click:** the letter comes up over the flowers, unfolds and writes "2027 — senin yılın olsun" (may 2027 be your year), and little hearts rise. |
|  <img src="docs/decorations/champagne-glasses.png" width="140" alt="Champagne Glasses" />  | **Champagne Glasses** · _Şampanya Kadehleri_<br>Two tall flutes of golden champagne leaning in towards each other, fine bubbles rising in them. **Click:** they clink with a spark, and "Mutlu Yıllar" (Happy New Year) shines in gold above them.                                                                                                                                   |
|    <img src="docs/decorations/mandarin-basket.png" width="140" alt="Mandarin Basket" />    | **Mandarin Basket** · _Mandalina Sepeti_<br>A wicker basket of mandarins with their leaves, dressed for the New Year with pine sprigs, little glass baubles, a pinecone, cinnamon, star anise and a red velvet bow. The pine sways gently and the leaves stir.                                                                                                                       |
|     <img src="docs/decorations/midnight-clock.png" width="140" alt="Midnight Clock" />     | **Midnight Clock** · _Gece Yarısı Saati_<br>An arched walnut mantel clock wrapped in a pine garland with berries, gold baubles and red velvet ribbon. It keeps the real time, its pendulum swinging a beat a second. **At midnight:** it strikes twelve and "Mutlu Yıllar" (Happy New Year) shines above it for that minute.                                                         |
|          <img src="docs/decorations/santa-hat.png" width="140" alt="Santa Hat" />          | **Santa Hat** · _Noel Baba Şapkası_<br>A soft red velvet Santa hat with a plump white plush brim, its tip flopping over to one side. The fluffy pompom on its tip sways gently.                                                                                                                                                                                                      |
|     <img src="docs/decorations/gold-party-hat.png" width="140" alt="Gold Party Hat" />     | **Gold Party Hat** · _Altın Parti Şapkası_<br>A New Year's Eve party hat of shiny gold foil with fine black pinstripes and a twisted gold and black cord. The fluffy tassel of foil strips on top sways gently.                                                                                                                                                                      |
|  <img src="docs/decorations/striped-party-hat.png" width="140" alt="Striped Party Hat" />  | **Striped Party Hat** · _Çizgili Parti Şapkası_<br>A party hat with red, white and green stripes winding round it like a candy cane, a twisted red and white cord, and a faceted gold star on its point that sways gently and now and then catches the light.                                                                                                                        |
|  <img src="docs/decorations/crystal-snowflake.png" width="140" alt="Crystal Snowflake" />  | **Crystal Snowflake** · _Kristal Kar Tanesi_<br>A snowflake cut from ice-blue crystal, floating: six branched arms of faceted planes that catch the light. It sways and drifts, and the tips of its arms glint now and then. **Click:** little snowflakes tumble down from round it.                                                                                                 |
|        <img src="docs/decorations/santa-claus.png" width="140" alt="Santa Claus" />        | **Santa Claus** · _Noel Baba_<br>A plush toy Santa seen from the side, a big burlap sack brimming with presents on his back: red velvet suit with white plush trim, a big fluffy beard and shiny black boots. He blinks and sways gently. **Click:** he waves and says "Ho ho ho!"                                                                                                   |
|         <img src="docs/decorations/cookie-jar.png" width="140" alt="Cookie jar" />         | **Cookie jar** · _Kurabiye kavanozu_<br>A glass mason jar filled to the shoulders with a jumble of Christmas treats: gingerbread men, iced star, tree and snowflake cookies, little candy canes and peppermint swirls, under a red gingham cloth lid tied with twine and a satin bow. It keeps still.                                                                                |
|   <img src="docs/decorations/taskbar-snow.png" width="140" alt="Snow on the taskbar" />    | **Snow on the taskbar** · _Görev çubuğunda kar_<br>A soft bank of snow along the bottom of the screen, resting on the taskbar and as wide as the screen: drifts and mounds, blue-grey in the hollows, with glints of ice. A light snowfall settles onto it.                                                                                                                          |

More are on the way. Have an idea? [Suggest a decoration](https://github.com/avciaysegul/NewYearDeskDecor/issues/new?template=decoration_request.yml).

## Download

NewYearDeskDecor is in its first version and there is no release yet. Until then, try the latest build:

1. Open the [latest successful CI run](https://github.com/avciaysegul/NewYearDeskDecor/actions/workflows/ci.yml?query=branch%3Amain+is%3Asuccess) and download **deskdecor-windows-…** under _Artifacts_ (you need to be signed in to GitHub).
2. Unzip it. Run `NewYearDeskDecor_…_x64-setup.exe` to install, or `deskdecor.exe` to run it without installing.
3. Windows may say _“Windows protected your PC”_ because the app is not code-signed: choose **More info → Run anyway**.

When releases start, the installer will be on the [Releases](https://github.com/avciaysegul/NewYearDeskDecor/releases) page.

Requires Windows 10 or 11. NewYearDeskDecor uses the Edge WebView2 runtime that comes with Windows, so the download is only a few MB.

## Using it

<img src="docs/gallery-en.png" width="560" align="right" alt="The NewYearDeskDecor gallery" />

- **Add**: click **Add to desktop** under a decoration in the gallery. Click a preview to see it play. (In a browser, the button opens a preview.)
- **Move**: drag the decoration.
- **Resize**: drag the small corner that appears when you hover it.
- **Play**: click it — each decoration answers in its own way.
- **Remove**: right-click it → _Remove from desktop_.
- **Click through**: the empty parts round a decoration let clicks through to your desktop icons below.
- **Gallery**: click the NewYearDeskDecor icon in the system tray (the ^ arrow next to the clock).
- **Quit**: right-click the tray icon → _Quit_. Closing the gallery keeps your decorations on the desktop.

Your decorations come back where you left them the next time NewYearDeskDecor starts. The interface is in Turkish and English.

<br clear="right" />

## How it works

- **Decorations are drawn with code.** Each one is a single JavaScript file that paints on a `<canvas>` — no images or videos — so it stays sharp at any size and weighs a few kilobytes. Anything that does not move is drawn once; each frame only paints what changes.
- **Every decoration is its own window.** The desktop app is built with [Tauri](https://tauri.app): each decoration is a small transparent, borderless window that sits behind your other windows and out of the taskbar. If one has a problem, the others keep running.
- **Decorations don't touch each other.** Each lives in its own folder and may only register itself; a test checks this, so changing one cannot break another.
- **Private.** NewYearDeskDecor does not connect to the internet and collects nothing. Your layout is saved in `%APPDATA%\io.github.avciaysegul.deskdecor\layout.json`.

## Development

```
web/                      everything you see (plain HTML, CSS, JavaScript — no build step)
├── gallery.html          the gallery window
├── decoration.html       one decoration per desktop window
├── core/                 the shared runtime and the bridge to the app
└── decorations/<id>/     one folder per decoration
src-tauri/                the desktop app (Rust): windows, tray, saved layout
tools/  tests/  docs/     developer tools, tests, README images
```

**To work on decorations** you only need [Node.js](https://nodejs.org) 22+:

```bash
npm install
npx playwright install chromium          # once, for tests and screenshots
start web/gallery.html                   # the gallery with live previews, in your browser
npm run new-decoration -- "Kardan Adam" "Snowman"   # a new decoration from the template
npm test                                 # lint with `npm run lint`
npm run screenshots                      # refresh the images in docs/
```

**To run or build the desktop app** you also need [Rust](https://rustup.rs) (its installer offers the Microsoft C++ Build Tools — accept them):

```bash
npm start            # run the app (the first build takes a few minutes)
npm run build        # build the installer in src-tauri/target/release/bundle/nsis/
```

Every push to `main` is linted, tested and built on GitHub Actions. Pushing a tag like `v0.1.0` publishes a release with the installer.

## Contributing

New decorations, translations and bug reports are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). The architecture and rules are in [AGENTS.md](AGENTS.md); how decorations should look and move is in [DESIGN.md](DESIGN.md).

## License

[MIT](LICENSE) © Ayşegül Avcı
