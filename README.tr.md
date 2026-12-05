<div align="center">

# ❄️ Ayaz

**Kar yağışı, yılbaşı geri sayımı ve gece yarısı havai fişekleriyle sıcacık kış duvar kâğıtları koleksiyonu.**

[Lively Wallpaper](https://www.rocksdanister.com/lively/) · [Wallpaper Engine](https://store.steampowered.com/app/431960/Wallpaper_Engine/) · tarayıcı

[English](README.md) · [Sahneler](#sahneler) · [Kurulum](#kurulum) · [Ayarlar](#ayarlar) · [Katkı](#katkı)

![Ayaz — Yayla sahnesi](docs/aurora.jpg)

</div>

## Özellikler

- **İsimle seçilen sahneler**: tek duvar kâğıdı, birçok dünya, hepsi aynı ayarlarda
- **Canlı kar yağışı**: derinlik hissi, rüzgâr ve imleçten kaçan kar taneleri
- **Yılbaşı geri sayımı**: son dakikada büyük bir on saniyelik finale dönüşür
- **Gece yarısı havai fişekleri**: 00:00'da kendiliğinden başlar, 1 Ocak boyunca sürer; tıklayınca da patlar
- **Türkçe ve İngilizce** arayüz
- **Hafif ve gizli**: sadece HTML, CSS ve JavaScript; internet bağlantısı veya takip yok
- **Performans modu**: dizüstü bilgisayarlar için 30 fps ve daha hafif çizim
- Her yıl kendiliğinden çalışır

## Sahneler

| Sahne                                                                                       |                                    |
| :------------------------------------------------------------------------------------------ | :--------------------------------- |
| **Yayla**<br>Karlı tepeler ve çam ormanı.<br>Gökyüzü: Kuzey ışıkları, Mehtap, Alacakaranlık | ![Yayla](scenes/yayla/preview.jpg) |
| **Kar Küresi**                                                                              | _yakında_                          |

Aklında bir sahne mi var? [Öner](https://github.com/avciaysegul/ayaz-wallpaper/issues/new?template=scene_request.yml).

## Kurulum

[Son sürümden](https://github.com/avciaysegul/ayaz-wallpaper/releases/latest) **`ayaz-vX.Y.Z.zip`** dosyasını indir.

### Lively Wallpaper (ücretsiz)

1. [Lively Wallpaper](https://www.rocksdanister.com/lively/)'ı sitesinden ya da Microsoft Store'dan kur.
2. İndirdiğin zip dosyasını Lively penceresine sürükle (ya da **+ Add Wallpaper → Browse** ile zip'i seç).
3. Duvar kâğıdı olarak ayarla. Sahne ve ayarlar için Lively'de sağ tıklayıp **Customize**'ı seç.

> Kar tanelerinin fareye tepki vermesi için: **Lively Settings → Wallpaper → Wallpaper Input → Mouse**.

### Wallpaper Engine

1. Zip'i `…\steamapps\common\wallpaper_engine\projects\myprojects\ayaz\` içine çıkart.
2. Wallpaper Engine'i yeniden başlat. _Ayaz_ **Installed** listesinde görünür.

### Tarayıcıda

Zip'i çıkart ve `index.html`'i aç. Fareyi oynatınca sağ altta ⚙️ belirir. Tam ekran için <kbd>F11</kbd>.

## Ayarlar

| Ayar                                   | Seçenekler                   | Varsayılan                               |
| -------------------------------------- | ---------------------------- | ---------------------------------------- |
| Sahne                                  | Yayla, …                     | Yayla                                    |
| Dil                                    | Sistem, Türkçe, English      | Sistem                                   |
| Kar yoğunluğu                          | 0 – 100                      | 55                                       |
| Rüzgâr                                 | –50 (sol) – 50 (sağ)         | 10                                       |
| Konum                                  | Otomatik, Orta, Üst, Sağ alt | Otomatik (her sahne en uygun yeri seçer) |
| Yazı boyutu                            | %60 – %150                   | %100                                     |
| Geri sayım · Saniyeler · Saat ve tarih | açık / kapalı                | açık                                     |
| Havai fişekler                         | açık / kapalı                | açık                                     |
| Fare etkileşimi                        | açık / kapalı                | açık                                     |
| Performans modu                        | açık / kapalı                | kapalı                                   |

Sahnelerin kendi ayarları da olabilir; örneğin _Yayla_'nın gökyüzü. **Gece yarısını önizle** düğmesi yılbaşına on saniye kalana atlar.

## Katkı

Hata bildirimleri, sahne fikirleri, çeviriler ve yeni sahneler memnuniyetle karşılanır: [CONTRIBUTING.md](CONTRIBUTING.md).
Projenin yapısı ve kuralları [AGENTS.md](AGENTS.md)'de, tasarım dili [DESIGN.md](DESIGN.md)'de.

## Lisans

[MIT](LICENSE) © Ayşegül Avcı
