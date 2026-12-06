# Changelog

All notable changes to NewYearDeskDecor are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.0] - Unreleased

### Added

- Desktop app (Tauri): each decoration is a transparent window on the desktop, behind other windows. Drag to move, resize from the corner, right-click to remove.
- System tray with the gallery and Quit; the layout is saved and restored on the next start.
- Gallery with live previews of every decoration, in Turkish and English; a click plays a preview, **Add to desktop** adds it. A snowy winter sky with falling snow that settles on the cases, and a Santa hat hopping on the name.
- Clicks pass through the empty parts of a decoration to the desktop below.
- Decorations with `placement: 'bottom'` lie along the bottom of the main screen, just above the taskbar, as wide as the screen.
- Decorations with `placement: 'top'` span the top edge of the main screen, as wide as the screen.
- Decoration runtime, template and `new-decoration` tool; tests, screenshots, CI and release workflow that builds the Windows installer.

### Changed

- The project started as _Ayaz_, a full-screen live wallpaper for Lively Wallpaper and Wallpaper Engine. It is now **NewYearDeskDecor**: individual decorations that live on your own desktop. The wallpaper engine was removed.
