/*
 * Every decoration, in gallery order. Each id is a folder:
 *   web/decorations/<id>/decoration.js
 * `npm run new-decoration` adds new ids here.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});

  DD.decorationList = [
    'christmas-tree',
    'new-year-countdown',
    'snow-globe',
    'candy-cane',
    'pine-wreath',
    'pine-garland',
    'snowman',
    'hot-chocolate',
    'gingerbread-house',
    'gift-boxes',
    'christmas-stocking',
    'candle',
    'kokina',
    'champagne-glasses',
    'mandarin-basket',
    'midnight-clock',
    'santa-hat',
    'gold-party-hat',
    'striped-party-hat',
    'crystal-snowflake',
    'santa-claus',
    'cookie-jar',
    'taskbar-snow',
    // decorations:end
  ];
})(typeof window !== 'undefined' ? window : globalThis);
