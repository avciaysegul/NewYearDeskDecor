/* Türkçe arayüz metinleri. Yeni bir anahtar eklerken en.js'e de ekleyin. */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});
  DD.i18n = DD.i18n || {};

  DD.i18n.tr = {
    langName: 'Türkçe',
    tagline: 'Masaüstün için canlı yılbaşı ve Noel süsleri.',
    putOnDesktop: 'Masaüstüne ekle',
    preview: 'Önizle',
    onDesktop: 'Masaüstündekiler',
    onDesktopCount: (n) => (n ? `${n} süs masaüstünde` : 'Masaüstünde henüz süs yok'),
    removeAll: 'Hepsini kaldır',
    emptyShelf: 'Vitrin şimdilik boş.',
    placeHint:
      'Bir süse tıklayınca oynar, “Masaüstüne ekle” ile eklenir. Masaüstünde sürükleyerek taşı, köşesinden büyüt, sağ tıklayıp kaldır.',
    removeFromDesktop: 'Masaüstünden kaldır',
    openGallery: 'Galeriyi aç',
    resize: 'Boyutlandır',
    language: 'Dil',
  };
})(typeof window !== 'undefined' ? window : globalThis);
