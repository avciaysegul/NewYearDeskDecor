//! NewYearDeskDecor desktop app.
//!
//! Each decoration on the desktop is its own small, transparent, borderless
//! window that stays behind other windows. The app lives in the system tray;
//! the gallery window is where decorations are put on the desktop. Positions
//! and sizes are saved to `layout.json` in the app's config folder and
//! restored on the next start.
//!
//! Clicks pass through the empty parts of a decoration to the desktop below:
//! the app tells a decoration where the cursor is over it, the decoration
//! checks whether that spot is painted, and asks for its window to let
//! clicks through (`set_click_through`) where it is not.

// No console window in release builds on Windows.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use std::{
    fs,
    path::PathBuf,
    sync::Mutex,
    thread,
    time::{Duration, SystemTime, UNIX_EPOCH},
};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager, RunEvent, WebviewUrl, WebviewWindowBuilder, WindowEvent,
};

/// Window labels of desktop decorations start with this prefix.
const DECORATION_PREFIX: &str = "decoration-";
const GALLERY: &str = "gallery";
/// Placement of decorations that span the top edge of a screen (a garland).
const TOP: &str = "top";
/// Placement of decorations that lie along the bottom of a screen, just above the taskbar (snow).
const BOTTOM: &str = "bottom";
/// Event that tells a decoration where the cursor is over it.
const CURSOR_EVENT: &str = "deskdecor://cursor";
/// How often the cursor is checked, for click-through.
const CURSOR_POLL: Duration = Duration::from_millis(50);

/// The cursor over a decoration, in its window's logical pixels.
#[derive(Clone, Serialize)]
struct CursorAt {
    x: f64,
    y: f64,
}

/// One decoration on the desktop. Sizes and positions are logical pixels.
#[derive(Clone, Debug, Serialize, Deserialize)]
struct Decoration {
    label: String,
    kind: String,
    x: f64,
    y: f64,
    width: f64,
    height: f64,
    /// `Some("top")`: spans the top edge of its screen; `Some("bottom")`: lies along its bottom,
    /// just above the taskbar. Either way as wide as the screen, and not moved or resized.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    placement: Option<String>,
}

#[derive(Default, Serialize, Deserialize)]
struct Layout {
    decorations: Vec<Decoration>,
}

struct AppState {
    layout: Mutex<Layout>,
}

/* ---------------------------------------------------------------------
 * Layout file
 * ------------------------------------------------------------------- */

fn layout_file(app: &AppHandle) -> Option<PathBuf> {
    app.path().app_config_dir().ok().map(|dir| dir.join("layout.json"))
}

fn load_layout(app: &AppHandle) -> Layout {
    layout_file(app)
        .and_then(|path| fs::read_to_string(path).ok())
        .and_then(|json| serde_json::from_str(&json).ok())
        .unwrap_or_default()
}

fn save_layout(app: &AppHandle) {
    let Some(path) = layout_file(app) else { return };
    let state = app.state::<AppState>();
    let json = {
        let layout = state.layout.lock().unwrap();
        serde_json::to_string_pretty(&*layout)
    };
    if let (Some(dir), Ok(json)) = (path.parent(), json) {
        let _ = fs::create_dir_all(dir);
        let _ = fs::write(path, json);
    }
}

/// Applies `change` to the decoration with `label`. Returns true if it exists.
fn update_decoration(app: &AppHandle, label: &str, change: impl FnOnce(&mut Decoration)) -> bool {
    let state = app.state::<AppState>();
    let mut layout = state.layout.lock().unwrap();
    match layout.decorations.iter_mut().find(|d| d.label == label) {
        Some(d) => {
            change(d);
            true
        }
        None => false,
    }
}

fn notify_changed(app: &AppHandle) {
    let _ = app.emit("decorations-changed", ());
}

/* ---------------------------------------------------------------------
 * Windows
 * ------------------------------------------------------------------- */

/// Decoration ids are folder names: lowercase letters, digits and dashes.
fn is_valid_kind(kind: &str) -> bool {
    !kind.is_empty() && kind.chars().all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-')
}

/// Where an edge decoration goes on the screen that contains `at` (logical
/// px), or on the main screen: `(x, y, width)` in logical px. `top` hangs
/// from the top edge of the screen; `bottom` sits on the bottom of the
/// screen's work area, just above the taskbar, `height` tall.
fn screen_edge(app: &AppHandle, at: Option<(f64, f64)>, placement: &str, height: f64) -> Option<(f64, f64, f64)> {
    let monitors = app.available_monitors().unwrap_or_default();
    let contains = |m: &tauri::window::Monitor, (x, y): (f64, f64)| {
        let scale = m.scale_factor();
        let p = m.position().to_logical::<f64>(scale);
        let s = m.size().to_logical::<f64>(scale);
        x >= p.x && x < p.x + s.width && y >= p.y && y < p.y + s.height
    };
    let primary = app.primary_monitor().ok().flatten();
    let monitor = at.and_then(|at| monitors.iter().find(|m| contains(m, at))).or(primary.as_ref())?;
    let scale = monitor.scale_factor();
    if placement == BOTTOM {
        let work = monitor.work_area();
        let p = work.position.to_logical::<f64>(scale);
        let s = work.size.to_logical::<f64>(scale);
        return Some((p.x, p.y + s.height - height, s.width));
    }
    let p = monitor.position().to_logical::<f64>(scale);
    let s = monitor.size().to_logical::<f64>(scale);
    Some((p.x, p.y, s.width))
}

fn open_decoration_window(app: &AppHandle, d: &Decoration) -> tauri::Result<()> {
    let url = WebviewUrl::App(format!("decoration.html?id={}", d.kind).into());
    WebviewWindowBuilder::new(app, &d.label, url)
        .title("NewYearDeskDecor")
        .inner_size(d.width, d.height)
        .min_inner_size(48.0, 48.0)
        .position(d.x, d.y)
        .transparent(true)
        .decorations(false)
        .shadow(false)
        .resizable(d.placement.is_none())
        .skip_taskbar(true)
        .always_on_bottom(true)
        .focused(false)
        .build()?;
    Ok(())
}

fn show_gallery(app: &AppHandle) {
    if let Some(window) = app.get_webview_window(GALLERY) {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
        return;
    }
    let _ = WebviewWindowBuilder::new(app, GALLERY, WebviewUrl::App("gallery.html".into()))
        .title("NewYearDeskDecor")
        .inner_size(900.0, 640.0)
        .min_inner_size(520.0, 420.0)
        .center()
        .build();
}

/* ---------------------------------------------------------------------
 * Commands (called from web/core/app.js)
 * ------------------------------------------------------------------- */

#[tauri::command]
fn add_decoration(
    app: AppHandle,
    state: tauri::State<'_, AppState>,
    kind: String,
    width: f64,
    height: f64,
    x: Option<f64>,
    y: Option<f64>,
    placement: Option<String>,
) -> Result<Decoration, String> {
    if !is_valid_kind(&kind) {
        return Err(format!("invalid decoration id: {kind}"));
    }
    let stamp = SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis()).unwrap_or(0);
    let label = format!("{DECORATION_PREFIX}{stamp}");
    let placement = placement.filter(|p| p == TOP || p == BOTTOM);
    let mut width = width.clamp(48.0, 8000.0);
    let height = height.clamp(48.0, 2000.0);
    let dropped_at = x.zip(y);

    // Where it was dropped; otherwise near the centre of the main screen,
    // nudged so new decorations don't stack exactly.
    let (mut x, mut y) = match (x, y) {
        (Some(x), Some(y)) => (x, y),
        _ => {
            let count = state.layout.lock().unwrap().decorations.len() as f64;
            let mut at = (200.0, 200.0);
            if let Ok(Some(monitor)) = app.primary_monitor() {
                let scale = monitor.scale_factor();
                let size = monitor.size().to_logical::<f64>(scale);
                let origin = monitor.position().to_logical::<f64>(scale);
                let nudge = (count % 6.0) * 36.0;
                at = (
                    origin.x + (size.width - width) / 2.0 + nudge,
                    origin.y + (size.height - height) / 2.0 + nudge,
                );
            }
            at
        }
    };

    // An edge decoration goes to the top or bottom of the screen it was dropped on, full width.
    if let Some(edge) = placement.as_deref() {
        if let Some((edge_x, edge_y, edge_width)) = screen_edge(&app, dropped_at, edge, height) {
            (x, y, width) = (edge_x, edge_y, edge_width);
        }
    }

    let decoration = Decoration { label, kind, x, y, width, height, placement };
    open_decoration_window(&app, &decoration).map_err(|e| e.to_string())?;
    state.layout.lock().unwrap().decorations.push(decoration.clone());
    save_layout(&app);
    notify_changed(&app);
    Ok(decoration)
}

#[tauri::command]
fn remove_decoration(app: AppHandle, state: tauri::State<'_, AppState>, label: String) -> Result<(), String> {
    if !label.starts_with(DECORATION_PREFIX) {
        return Err(format!("not a decoration window: {label}"));
    }
    if let Some(window) = app.get_webview_window(&label) {
        let _ = window.close();
    }
    state.layout.lock().unwrap().decorations.retain(|d| d.label != label);
    save_layout(&app);
    notify_changed(&app);
    Ok(())
}

#[tauri::command]
fn remove_all_decorations(app: AppHandle, state: tauri::State<'_, AppState>) {
    let removed: Vec<Decoration> = std::mem::take(&mut state.layout.lock().unwrap().decorations);
    for d in removed {
        if let Some(window) = app.get_webview_window(&d.label) {
            let _ = window.close();
        }
    }
    save_layout(&app);
    notify_changed(&app);
}

#[tauri::command]
fn list_decorations(state: tauri::State<'_, AppState>) -> Vec<Decoration> {
    state.layout.lock().unwrap().decorations.clone()
}

#[tauri::command]
fn open_gallery(app: AppHandle) {
    show_gallery(&app);
}

/* ---------------------------------------------------------------------
 * App
 * ------------------------------------------------------------------- */

/// Lets clicks pass through a decoration's window (`true`), or catches them again.
/// Only decoration windows can be made click-through.
#[tauri::command]
fn set_click_through(window: tauri::WebviewWindow, through: bool) -> Result<(), String> {
    if !window.label().starts_with(DECORATION_PREFIX) {
        return Ok(());
    }
    window.set_ignore_cursor_events(through).map_err(|e| e.to_string())
}

/// Watches the cursor and, while it is over a decoration, tells that
/// decoration where it is, so it can let clicks through its empty parts.
/// A window that lets clicks through gets no mouse events of its own, so
/// this is how it knows when to catch them again.
fn watch_cursor(app: AppHandle) {
    thread::spawn(move || {
        let mut last: Option<(String, i64, i64)> = None;
        loop {
            thread::sleep(CURSOR_POLL);
            let Ok(cursor) = app.cursor_position() else { continue };
            let hit = app.webview_windows().into_iter().find_map(|(label, window)| {
                if !label.starts_with(DECORATION_PREFIX) {
                    return None;
                }
                let pos = window.inner_position().ok()?;
                let size = window.inner_size().ok()?;
                let scale = window.scale_factor().ok()?;
                let x = cursor.x - pos.x as f64;
                let y = cursor.y - pos.y as f64;
                let inside = x >= 0.0 && y >= 0.0 && x < size.width as f64 && y < size.height as f64;
                inside.then(|| (label, x / scale, y / scale))
            });
            match hit {
                Some((label, x, y)) => {
                    let key = (label.clone(), x.round() as i64, y.round() as i64);
                    if last.as_ref() != Some(&key) {
                        let _ = app.emit_to(label.as_str(), CURSOR_EVENT, CursorAt { x, y });
                        last = Some(key);
                    }
                }
                None => last = None,
            }
        }
    });
}

fn main() {
    tauri::Builder::default()
        // A second launch just opens the gallery of the running app.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| show_gallery(app)))
        .invoke_handler(tauri::generate_handler![
            add_decoration,
            remove_decoration,
            remove_all_decorations,
            list_decorations,
            open_gallery,
            set_click_through
        ])
        // Remember where decorations are moved and how big they are.
        .on_window_event(|window, event| {
            let label = window.label().to_string();
            if !label.starts_with(DECORATION_PREFIX) {
                return;
            }
            let app = window.app_handle();
            let scale = window.scale_factor().unwrap_or(1.0);
            let changed = match event {
                WindowEvent::Moved(position) => {
                    let p = position.to_logical::<f64>(scale);
                    update_decoration(app, &label, |d| {
                        d.x = p.x;
                        d.y = p.y;
                    })
                }
                WindowEvent::Resized(size) if size.width > 0 && size.height > 0 => {
                    let s = size.to_logical::<f64>(scale);
                    update_decoration(app, &label, |d| {
                        d.width = s.width;
                        d.height = s.height;
                    })
                }
                _ => false,
            };
            if changed {
                save_layout(app);
            }
        })
        .setup(|app| {
            let handle = app.handle().clone();
            let mut layout = load_layout(&handle);
            // Edge decorations follow their screen, in case its resolution or taskbar changed.
            for d in layout.decorations.iter_mut() {
                let Some(edge) = d.placement.clone() else { continue };
                if let Some((x, y, width)) = screen_edge(&handle, Some((d.x + 1.0, d.y + 1.0)), &edge, d.height) {
                    (d.x, d.y, d.width) = (x, y, width);
                }
            }
            let restore = layout.decorations.clone();
            app.manage(AppState { layout: Mutex::new(layout) });
            watch_cursor(handle.clone());

            // Put back what was on the desktop last time; skip anything invalid.
            for d in restore.iter().filter(|d| is_valid_kind(&d.kind) && d.label.starts_with(DECORATION_PREFIX)) {
                let _ = open_decoration_window(&handle, d);
            }

            let gallery = MenuItem::with_id(app, "gallery", "Galeri / Gallery", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Çıkış / Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&gallery, &quit])?;

            let mut tray = TrayIconBuilder::with_id("main")
                .tooltip("NewYearDeskDecor")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "gallery" => show_gallery(app),
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        show_gallery(tray.app_handle());
                    }
                });
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;

            if restore.is_empty() {
                show_gallery(&handle);
            }
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while building NewYearDeskDecor")
        .run(|_app, event| {
            // Closing the gallery keeps the app (and the decorations) running in the tray.
            if let RunEvent::ExitRequested { code: None, api, .. } = event {
                api.prevent_exit();
            }
        });
}
