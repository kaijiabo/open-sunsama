use tauri::{
    menu::{Menu, MenuItem, PredefinedMenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager,
};

use crate::i18n::{self, Language};

/// Stable id so the tray menu can be rebuilt when the UI language changes.
pub const TRAY_ID: &str = "main";

pub fn create_tray(app: &tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    let menu = build_tray_menu(app.handle(), Language::En)?;

    // macOS tints template icons for the menu bar. Other platforms use the
    // colored app icon so it remains visible against light taskbars.
    #[cfg(target_os = "macos")]
    let tray_icon = tauri::image::Image::from_bytes(include_bytes!("../icons/tray-icon.png"))?;
    #[cfg(not(target_os = "macos"))]
    let tray_icon = tauri::image::Image::from_bytes(include_bytes!("../icons/icon.png"))?;

    let tray = TrayIconBuilder::with_id(TRAY_ID).icon(tray_icon);
    #[cfg(target_os = "macos")]
    let tray = tray.icon_as_template(true);

    let _tray = tray
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id.as_ref() {
            "new_task" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                    let _ = window.emit("quick-add-task", ());
                }
            }
            "today" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                    let _ = window.emit("navigate", "/app");
                }
            }
            "calendar" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                    let _ = window.emit("navigate", "/app/calendar");
                }
            }
            "show_hide" => {
                if let Some(window) = app.get_webview_window("main") {
                    if window.is_visible().unwrap_or(false) {
                        let _ = window.hide();
                    } else {
                        let _ = window.show();
                        let _ = window.set_focus();
                    }
                }
            }
            "settings" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                    let _ = window.emit("navigate", "/app/settings");
                }
            }
            "tray_check_updates" => crate::recovery::check_for_updates(app),
            "tray_reset_local_data" => crate::recovery::reset_local_data(app),
            "quit" => {
                app.exit(0);
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                let app = tray.app_handle();
                if let Some(window) = app.get_webview_window("main") {
                    if window.is_visible().unwrap_or(false) {
                        let _ = window.hide();
                    } else {
                        let _ = window.show();
                        let _ = window.set_focus();
                    }
                }
            }
        })
        .build(app)?;

    Ok(())
}

pub fn build_tray_menu(app: &AppHandle, language: Language) -> tauri::Result<Menu<tauri::Wry>> {
    let texts = i18n::texts(language);

    let new_task = MenuItem::with_id(
        app,
        "new_task",
        texts.tray_new_task,
        true,
        Some("CmdOrCtrl+Shift+T"),
    )?;
    let today = MenuItem::with_id(app, "today", texts.tray_today, true, None::<&str>)?;
    let calendar = MenuItem::with_id(app, "calendar", texts.tray_calendar, true, None::<&str>)?;
    let separator1 = PredefinedMenuItem::separator(app)?;
    let show_hide = MenuItem::with_id(
        app,
        "show_hide",
        texts.tray_show_hide,
        true,
        Some("CmdOrCtrl+Shift+O"),
    )?;
    let separator2 = PredefinedMenuItem::separator(app)?;
    let settings = MenuItem::with_id(app, "settings", texts.tray_settings, true, None::<&str>)?;
    // Distinct ids from the app menu's, so the global menu handler doesn't
    // run them a second time.
    let check_updates = MenuItem::with_id(
        app,
        "tray_check_updates",
        texts.tray_check_updates,
        true,
        None::<&str>,
    )?;
    let reset_local_data = MenuItem::with_id(
        app,
        "tray_reset_local_data",
        texts.tray_reset_local_data,
        true,
        None::<&str>,
    )?;
    let separator3 = PredefinedMenuItem::separator(app)?;
    let quit = MenuItem::with_id(
        app,
        "quit",
        texts.tray_quit,
        true,
        Some("CmdOrCtrl+Q"),
    )?;

    Menu::with_items(
        app,
        &[
            &new_task,
            &today,
            &calendar,
            &separator1,
            &show_hide,
            &separator2,
            &settings,
            &check_updates,
            &reset_local_data,
            &separator3,
            &quit,
        ],
    )
}
