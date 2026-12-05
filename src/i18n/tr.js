/* Türkçe arayüz metinleri. Yeni bir anahtar eklerken en.js'e de ekleyin. */
(function (root) {
  'use strict';

  const Ayaz = (root.Ayaz = root.Ayaz || {});
  Ayaz.i18n = Ayaz.i18n || {};

  Ayaz.i18n.tr = {
    name: 'Türkçe',
    locale: 'tr-TR',

    // HUD
    eyebrow: (year) => `Yeni yıla kalan · ${year}`,
    days: 'gün',
    hours: 'saat',
    minutes: 'dakika',
    seconds: 'saniye',
    happy: 'Mutlu Yıllar',
    previewing: 'Gece yarısı önizlemesi',

    // Panel
    settings: 'Ayarlar',
    close: 'Kapat',
    reset: 'Sıfırla',
    preview: 'Gece yarısını önizle',
    sceneOptions: 'Sahne ayarları',

    labels: {
      scene: 'Sahne',
      lang: 'Dil',
      snow: 'Kar yoğunluğu',
      wind: 'Rüzgâr',
      position: 'Konum',
      scale: 'Yazı boyutu',
      showCountdown: 'Geri sayım',
      showSeconds: 'Saniyeleri göster',
      showClock: 'Saat ve tarih',
      fireworks: 'Havai fişekler',
      interactive: 'Fare etkileşimi',
      performance: 'Performans modu',
      previewMidnight: 'Gece yarısını önizle',
    },

    hints: {
      fireworks: 'Yılbaşı gecesi kendiliğinden başlar.',
      interactive: 'Kar taneleri imleçten kaçar, tıklayınca havai fişek patlar.',
      performance: 'Dizüstü ve eski bilgisayarlar için daha hafif çizim.',
    },

    // "<option>.<value>" overrides the plain "<value>" label.
    options: {
      'lang.auto': 'Sistem',
      tr: 'Türkçe',
      en: 'English',
      'position.auto': 'Otomatik',
      center: 'Orta',
      top: 'Üst',
      'bottom-right': 'Sağ alt',
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
