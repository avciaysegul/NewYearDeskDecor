/* English interface strings. Keep the same keys as tr.js. */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});
  DD.i18n = DD.i18n || {};

  DD.i18n.en = {
    langName: 'English',
    tagline: 'Animated holiday decorations for your desktop.',
    putOnDesktop: 'Put on desktop',
    preview: 'Preview',
    onDesktop: 'On your desktop',
    onDesktopCount: (n) => (n ? `${n} on your desktop` : 'Nothing on your desktop yet'),
    removeAll: 'Remove all',
    emptyShelf: 'The shelf is empty for now.',
    placeHint:
      'Drag a decoration out of this window to drop it on your desktop. There, drag to move, use the corner to resize, right-click to remove.',
    dropOutside: 'Drag outside this window to drop it on your desktop',
    removeFromDesktop: 'Remove from desktop',
    openGallery: 'Open gallery',
    resize: 'Resize',
    language: 'Language',
  };
})(typeof window !== 'undefined' ? window : globalThis);
