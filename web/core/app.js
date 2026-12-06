/*
 * Bridge to the desktop app (Tauri). Every call is a no-op in a plain browser,
 * so the gallery and decorations can be developed by opening the HTML files.
 */
(function (root) {
  'use strict';

  const DD = (root.DeskDecor = root.DeskDecor || {});
  if (typeof document === 'undefined') return;

  const tauri = () => root.__TAURI__;
  const win = () => tauri().window.getCurrentWindow();

  DD.app = {
    /** True inside the NewYearDeskDecor app, false in a browser. */
    get available() {
      return !!(tauri() && tauri().core);
    },

    invoke(cmd, args) {
      return DD.app.available ? tauri().core.invoke(cmd, args) : Promise.resolve(null);
    },

    /**
     * Opens a new desktop window with the decoration at its design size.
     * `at` = { x, y } in screen coordinates (top-left of the window); centred on the screen if omitted.
     * A decoration with `placement: 'top'` spans the top edge of the screen that contains `at`
     * (the main screen if omitted), as wide as that screen; one with `placement: 'bottom'`
     * lies along the bottom of that screen, just above the taskbar.
     */
    addToDesktop(id, at) {
      const d = DD.getDecoration(id);
      return DD.app.invoke('add_decoration', {
        kind: id,
        width: d.size.width,
        height: d.size.height,
        x: at ? Math.round(at.x) : null,
        y: at ? Math.round(at.y) : null,
        placement: d.placement || null,
      });
    },

    /** Decorations currently on the desktop: [{ label, kind, x, y, width, height }]. */
    listOnDesktop: () => DD.app.invoke('list_decorations').then((list) => list || []),

    remove: (label) => DD.app.invoke('remove_decoration', { label }),
    removeAll: () => DD.app.invoke('remove_all_decorations'),
    openGallery: () => DD.app.invoke('open_gallery'),
    /** Lets clicks pass through this decoration's window to the desktop (true), or catches them again. */
    setClickThrough: (through) => DD.app.invoke('set_click_through', { through }),
    /** Calls back with { x, y } (CSS px) while the cursor is over this decoration's window. */
    onCursor(callback) {
      if (!DD.app.available) return;
      tauri().event.listen('deskdecor://cursor', (e) => callback(e.payload));
    },

    /** Label of this window (each desktop decoration is its own window). */
    get label() {
      return DD.app.available ? win().label : null;
    },

    startDragging: () => (DD.app.available ? win().startDragging() : Promise.resolve()),
    startResizing: () => (DD.app.available ? win().startResizeDragging('SouthEast') : Promise.resolve()),
    setSize(width, height) {
      if (!DD.app.available) return Promise.resolve();
      return win().setSize(new (tauri().dpi.LogicalSize)(Math.round(width), Math.round(height)));
    },

    /** Runs `fn` whenever the set of desktop decorations changes. */
    onChange(fn) {
      if (DD.app.available) tauri().event.listen('decorations-changed', () => fn());
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
