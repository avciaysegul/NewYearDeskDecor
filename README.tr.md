<div align="center">

<img src="src-tauri/icons/128x128@2x.png" width="88" height="88" alt="" />

# NewYearDeskDecor

**Windows masaüstün için canlı yılbaşı ve Noel süsleri.**

Işıkları yavaşça yanıp sönen bir çam ağacı, gece yarısı çalan bir şömine saati, görev çubuğunun üstüne yığılmış kar, içinde yeni yıl dileği saklayan bir kokina... Galeriden bir süs seç, masaüstüne koy. Orada kalır: pencerelerinin arkasında, duvar kâğıdının önünde. Bilgisayarı yeniden başlatsan da geri gelir.

[![CI](https://github.com/avciaysegul/NewYearDeskDecor/actions/workflows/ci.yml/badge.svg)](https://github.com/avciaysegul/NewYearDeskDecor/actions/workflows/ci.yml)
[![MIT Lisansı](https://img.shields.io/badge/lisans-MIT-blue.svg)](LICENSE)

[English](README.md) · [Süsler](#süsler) · [İndir](#indir) · [Kullanım](#kullanım) · [Nasıl çalışır](#nasıl-çalışır) · [Geliştirme](#geliştirme)

</div>

![Yılbaşı masaüstü: üstte çam girland, görev çubuğunda kar; karın üstünde Noel Baba, kokina, saat, şampanya, kurabiye kavanozu ve ağaç](docs/showcase-tr.jpg)

## Süsler

|                                                                                              |                                                                                                                                                                                                                                                                                                                                |
| :------------------------------------------------------------------------------------------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|      <img src="docs/decorations/christmas-tree.png" width="140" alt="Yılbaşı Ağacı" />       | **Yılbaşı Ağacı**<br>Hasır sepette, dibinde hediyeler olan, cam toplarla süslü gür bir köknar. Sıcak ışıklar yavaşça dalgalanır, tepedeki yıldız arada bir parlar. **Tıklayınca:** ağaçtan aşağı bir ışık dalgası koşar.                                                                                                       |
|    <img src="docs/decorations/new-year-countdown.png" width="140" alt="Yılbaşı Sayacı" />    | **Yılbaşı Sayacı**<br>Yeni yıla kalan gün, saat ve dakikayı sayan ahşap blok takvim; sayı değişince blok yuvarlanıp döner. Son on saniye tek tek sayılır, sonra konfeti ve 1 Ocak boyunca yeni yıl. **Tıklayınca:** bloklar hoplar.                                                                                            |
|          <img src="docs/decorations/snow-globe.png" width="140" alt="Kar Küresi" />          | **Kar Küresi**<br>Kırmızı lake tabanlı kürede kızağında Noel Baba ve ren geyiği. Kar yağar, ren geyiğinin nefesi soğukta buhar olur. **Tıklayınca:** kar savrulur, kızak kürenin içinde bir tur atar.                                                                                                                          |
|         <img src="docs/decorations/candy-cane.png" width="140" alt="Baston Şeker" />         | **Baston Şeker**<br>Kırmızı ve nane yeşili sarmal çizgili, el yapımı bir baston şeker; yeşil saten kurdele ve taze nane yapraklarıyla. Yüzeydeki şeker tanecikleri ışıkta parlar. **Tıklayınca:** sarmal döner, etrafa şeker pırıltıları dağılır.                                                                              |
|         <img src="docs/decorations/pine-wreath.png" width="140" alt="Çam Çelenk" />          | **Çam Çelenk**<br>Uçları kırağılı, kozalaklı, kırmızı meyveli ve kadife fiyonklu yuvarlak bir çam çelenk. Küçük sıcak ışıkları sırayla parlar, üstüne kar taneleri birikir. **Tıklayınca:** çelenk sarsılır, kar ve birkaç çam iğnesi dökülür.                                                                                 |
|        <img src="docs/decorations/pine-garland.png" width="140" alt="Çam Girland" />         | **Çam Girland**<br>Ekranın üst kenarında, ekran genişliğinde asılı durur: küçük kadife fiyonklardan dalgalı sarkan çam girland, sıcak ışıklar ve renkli cam toplar. Işıklar yavaş bir dalgayla parlar. **Tıklayınca:** tıkladığın yerden iki yana bir ışık dalgası koşar.                                                      |
|           <img src="docs/decorations/snowman.png" width="140" alt="Kardan Adam" />           | **Kardan Adam**<br>Kırmızı ponponlu bereli, yeşil atkılı, kömür gözlü, havuç burunlu ve yanında çalı süpürgesi olan bir kardan adam. Atkısı rüzgârda dalgalanır, ara ara göz kırpar. **Tıklayınca:** gülümser, yanakları kızarır, üstüne bir avuç kar dökülür.                                                                 |
|      <img src="docs/decorations/hot-chocolate.png" width="140" alt="Sıcak Çikolata" />       | **Sıcak Çikolata**<br>Parlak bir yılbaşı kupasında dolgun marşmelovlu ve küçük baston şekerli sıcak çikolata. Kupanın üstünde renkli bir kış gecesi var: toplarla süslü çamlar, bir hediye paketi ve kardan adam. Ara ara küçük bir kalp şeklinde buhar yükselir. **Tıklayınca:** büyük bir kalp buhar yükselip kendini çizer. |
|     <img src="docs/decorations/gingerbread-house.png" width="140" alt="Zencefilli Ev" />     | **Zencefilli Ev**<br>Damlayan beyaz kremalı, krema kiremitli, jelibon ve nane şekerli bir zencefilli kurabiye ev; önünde şeker taşlardan bir yol ve küçük bir şeker çam. Pencerelerinde şömine ışığı titrer, bacasından ince duman yükselir. **Tıklayınca:** bacadan puf diye duman çıkar, kapı açılıp sıcak ışık sızar.       |
|       <img src="docs/decorations/gift-boxes.png" width="140" alt="Hediye Kutuları" />        | **Hediye Kutuları**<br>Üst üste üç hediye: kar taneli yeşil, altın puantiyeli kırmızı ve büyük fiyonklu, gümüş yıldızlı lacivert. En üstteki ara ara içinde bir şey varmış gibi kıpırdar. **Tıklayınca:** kapağı fırlar; altın ışık, pırıltı ve konfeti saçılır.                                                               |
|     <img src="docs/decorations/christmas-stocking.png" width="140" alt="Noel Çorabı" />      | **Noel Çorabı**<br>Beyaz işlemeli kar taneli, kabarık peluş bantında "Merry Christmas" yazan dolgun kırmızı kadife bir çorap; bir çam dalına asılı. Dalda hafifçe sallanır. **Tıklayınca:** sallanır, kar taneleri sırayla parlar.                                                                                             |
|               <img src="docs/decorations/candle.png" width="140" alt="Mum" />                | **Mum**<br>Pirinç şamdanda, kırmızı meyveli ve kozalaklı çam dallarının ortasında uzun kırmızı bir mum. Alevi sıcak bir hale içinde titrer, ara ara yanından bir damla süzülür. **Tıklayınca:** alev üflenmiş gibi söner, ince bir duman yükselir, sonra yeniden yanar.                                                        |
|              <img src="docs/decorations/kokina.png" width="140" alt="Kokina" />              | **Kokina**<br>Kırışık kraft kâğıda sarılı, kırmızı saten fiyonklu bir şans kokinası; dallarının arasında mühürlü küçük bir mektup saklı. Meyveleri ara ara ışıkta parlar. **Tıklayınca:** mektup çiçeklerin üstüne gelip açılır, içine "2027 senin yılın olsun" yazılır, kalpler yükselir.                                     |
|  <img src="docs/decorations/champagne-glasses.png" width="140" alt="Şampanya Kadehleri" />   | **Şampanya Kadehleri**<br>Birbirine eğilen iki ince uzun kadehte altın sarısı şampanya; içlerinde ince kabarcıklar yükselir. **Tıklayınca:** kadehler bir parıltıyla tokuşur, üstlerinde altın "Mutlu Yıllar" parlar.                                                                                                          |
|    <img src="docs/decorations/mandarin-basket.png" width="140" alt="Mandalina Sepeti" />     | **Mandalina Sepeti**<br>Hasır sepette yapraklı mandalinalar; çam dalları, küçük cam yılbaşı topları, kozalak, tarçın, yıldız anason ve kırmızı kadife fiyonkla süslü. Çam dalları hafifçe sallanır, yapraklar kıpırdar.                                                                                                        |
|    <img src="docs/decorations/midnight-clock.png" width="140" alt="Gece Yarısı Saati" />     | **Gece Yarısı Saati**<br>Meyveli, altın toplu ve kırmızı kadife kurdeleli çam girlanda sarılmış, kemerli ceviz bir masa saati. Gerçek saati gösterir, sarkacı saniyede bir sallanır. **Gece 00:00’da:** 12 kez çalar, üstünde bir dakika boyunca "Mutlu Yıllar" parlar.                                                        |
|       <img src="docs/decorations/santa-hat.png" width="140" alt="Noel Baba Şapkası" />       | **Noel Baba Şapkası**<br>Kabarık beyaz peluş kenarlı, ucu yana devrilmiş yumuşak kırmızı kadife bir Noel Baba şapkası. Ucundaki tüylü ponpon hafifçe sallanır.                                                                                                                                                                 |
|   <img src="docs/decorations/gold-party-hat.png" width="140" alt="Altın Parti Şapkası" />    | **Altın Parti Şapkası**<br>İnce siyah çizgili, altın-siyah burgulu kordonlu, parlak altın folyo bir yılbaşı parti şapkası. Tepesindeki folyo püskül hafifçe sallanır.                                                                                                                                                          |
| <img src="docs/decorations/striped-party-hat.png" width="140" alt="Çizgili Parti Şapkası" /> | **Çizgili Parti Şapkası**<br>Baston şeker gibi kırmızı-beyaz-yeşil sarmal çizgili, kırmızı-beyaz kordonlu bir parti şapkası. Tepesindeki altın yıldız hafifçe sallanır, ara ara ışıkta parlar.                                                                                                                                 |
|  <img src="docs/decorations/crystal-snowflake.png" width="140" alt="Kristal Kar Tanesi" />   | **Kristal Kar Tanesi**<br>Boşlukta süzülen, buz mavisi kristalden bir kar tanesi; altı dallı kolu ışığı yakalayan yüzeylerden oluşur. Hafifçe sallanır, kol uçları ara ara parlar. **Tıklayınca:** etrafından küçük kar taneleri yağar.                                                                                        |
|          <img src="docs/decorations/santa-claus.png" width="140" alt="Noel Baba" />          | **Noel Baba**<br>Yandan duran peluş bir Noel Baba; sırtında hediyelerle dolu kocaman bir çuval, beyaz peluş kenarlı kırmızı kadife kıyafet, kabarık sakal ve parlak siyah botlar. Göz kırpar, hafifçe sallanır. **Tıklayınca:** el sallayıp "Ho ho ho!" der.                                                                   |
|      <img src="docs/decorations/cookie-jar.png" width="140" alt="Kurabiye kavanozu" />       | **Kurabiye kavanozu**<br>Omuzlarına kadar yılbaşı kurabiyeleri ve şekerlerle dolu cam kavanoz: zencefilli kurabiye adamlar, kremalı yıldız, çam ve kar tanesi kurabiyeler, mini baston şekerler ve nane şekerleri. Kapağında sicim ve saten kurdeleyle bağlanmış kırmızı kareli bez var. Hareketsiz durur.                     |
|    <img src="docs/decorations/taskbar-snow.png" width="140" alt="Görev çubuğunda kar" />     | **Görev çubuğunda kar**<br>Ekranın altında, görev çubuğunun üstüne boydan boya yığılmış yumuşak kar: tümsekler, mavimsi gri çukurlar ve buz parıltıları. Üstüne hafif kar yağar, taneler karın üstüne konup erir.                                                                                                              |

Yenileri yolda. Aklında bir süs mü var? [Öner](https://github.com/avciaysegul/NewYearDeskDecor/issues/new?template=decoration_request.yml).

## İndir

NewYearDeskDecor ilk sürümünde ve henüz yayınlanmış bir sürüm yok. O zamana kadar en son derlemeyi deneyebilirsin:

1. [Son başarılı CI çalışmasını](https://github.com/avciaysegul/NewYearDeskDecor/actions/workflows/ci.yml?query=branch%3Amain+is%3Asuccess) aç, _Artifacts_ altındaki **deskdecor-windows-…** dosyasını indir (GitHub'a giriş yapmış olman gerekir).
2. Zip'i çıkart. Kurmak için `NewYearDeskDecor_…_x64-setup.exe`'yi, kurmadan çalıştırmak için `deskdecor.exe`'yi aç.
3. Uygulama imzalı olmadığı için Windows _“Bilgisayarınız korundu”_ diyebilir: **Ek bilgi → Yine de çalıştır**'ı seç.

Sürümler yayınlanmaya başlayınca kurulum dosyası [Releases](https://github.com/avciaysegul/NewYearDeskDecor/releases) sayfasında olacak.

Windows 10 veya 11 gerekir. NewYearDeskDecor, Windows'la gelen Edge WebView2'yi kullandığı için indirme boyutu sadece birkaç MB.

## Kullanım

<img src="docs/gallery-tr.png" width="560" align="right" alt="NewYearDeskDecor galerisi" />

- **Ekle**: galeride süsün altındaki **Masaüstüne ekle** butonuna tıkla. Önizlemeye tıklarsan süs oynar. (Tarayıcıda buton bir önizleme açar.)
- **Taşı**: süsü sürükle.
- **Boyutlandır**: üzerine gelince beliren köşeden sürükle.
- **Oyna**: tıkla, her süs kendince karşılık verir.
- **Kaldır**: sağ tık → _Masaüstünden kaldır_.
- **Tıklama geçirir**: süsün etrafındaki boş yerler tıklamayı alttaki masaüstü simgelerine geçirir.
- **Galeri**: sistem tepsisindeki NewYearDeskDecor simgesine tıkla (saatin yanındaki ^ okunun altında).
- **Kapat**: tepsi simgesine sağ tık → _Çıkış_. Galeriyi kapatmak süsleri masaüstünden kaldırmaz.

NewYearDeskDecor bir sonraki açılışta süsleri bıraktığın yere geri koyar. Arayüz Türkçe ve İngilizce.

<br clear="right" />

## Nasıl çalışır

- **Süsler kodla çizilir.** Her biri `<canvas>` üzerine çizen tek bir JavaScript dosyası; görsel ya da video yok. Bu yüzden her boyutta keskin kalır, birkaç KB tutar. Hareket etmeyen kısımlar bir kez çizilir, her karede sadece değişenler çizilir.
- **Her süs kendi penceresinde.** Masaüstü uygulaması [Tauri](https://tauri.app) ile yapıldı: her süs, pencerelerinin arkasında duran, görev çubuğunda görünmeyen küçük, şeffaf, çerçevesiz bir pencere. Birinde sorun çıkarsa diğerleri çalışmaya devam eder.
- **Süsler birbirine karışmaz.** Her biri kendi klasöründe durur ve sadece kendini kaydedebilir. Bunu bir test kontrol ediyor, yani birini değiştirmek diğerini bozamaz.
- **Gizlilik.** NewYearDeskDecor internete bağlanmaz, hiçbir veri toplamaz. Yerleşim `%APPDATA%\io.github.avciaysegul.deskdecor\layout.json` dosyasına kaydedilir.

## Geliştirme

```
web/                      gördüğün her şey (sade HTML, CSS, JavaScript; derleme adımı yok)
├── gallery.html          galeri penceresi
├── decoration.html       her masaüstü penceresinde bir süs
├── core/                 ortak motor ve uygulamayla köprü
└── decorations/<id>/     her süse bir klasör
src-tauri/                masaüstü uygulaması (Rust): pencereler, tepsi, kayıtlı yerleşim
tools/  tests/  docs/     geliştirici araçları, testler, README görselleri
```

**Süsler üzerinde çalışmak için** sadece [Node.js](https://nodejs.org) 22+ yeterli:

```bash
npm install
npx playwright install chromium          # bir kez; testler ve ekran görüntüleri için
start web/gallery.html                   # canlı önizlemeli galeri, tarayıcıda
npm run new-decoration -- "Kardan Adam" "Snowman"   # şablondan yeni bir süs
npm test                                 # kod kontrolü için: npm run lint
npm run screenshots                      # docs/ içindeki görselleri yenile
```

**Masaüstü uygulamasını çalıştırmak ya da derlemek için** ayrıca [Rust](https://rustup.rs) gerekir (kurulumda önerdiği Microsoft C++ Build Tools'u kabul et):

```bash
npm start            # uygulamayı çalıştır (ilk derleme birkaç dakika sürer)
npm run build        # kurulum dosyasını src-tauri/target/release/bundle/nsis/ içine derle
```

`main` dalına her push GitHub Actions'ta kontrol edilir, test edilir ve derlenir. `v0.1.0` gibi bir etiket push'lamak kurulum dosyasıyla birlikte bir sürüm yayınlar.

## Katkı

Yeni süsler, çeviriler ve hata bildirimleri memnuniyetle karşılanır: [CONTRIBUTING.md](CONTRIBUTING.md). Mimari ve kurallar [AGENTS.md](AGENTS.md)'de, süslerin nasıl görünüp hareket edeceği [DESIGN.md](DESIGN.md)'de.

## Lisans

[MIT](LICENSE) © Ayşegül Avcı
