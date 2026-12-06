/* English interface strings. Keep the same keys as tr.js. */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});
  DD.i18n = DD.i18n || {};

  DD.i18n.en = {
    langName: 'English',
    tagline: 'New Year and Christmas decorations, alive on your desktop.',
    putOnDesktop: 'Add to desktop',
    preview: 'Preview',
    onDesktop: 'On your desktop',
    onDesktopCount: (n) => (n ? `${n} on your desktop` : 'Nothing on your desktop yet'),
    removeAll: 'Remove all',
    emptyShelf: 'The shelf is empty for now.',
    placeHint:
      'Click a decoration to play it, and “Add to desktop” to add it. On the desktop, drag to move, use the corner to resize, right-click to remove.',
    removeFromDesktop: 'Remove from desktop',
    openGallery: 'Open gallery',
    resize: 'Resize',
    language: 'Language',
  };
})(typeof window !== 'undefined' ? window : globalThis);
