use tauri::{
    menu::{Menu, MenuEvent, MenuItem, MenuItemBuilder, PredefinedMenuItem, Submenu},
    AppHandle, Emitter, Manager,
};

use crate::i18n::{self, Language};

/// Builds the native app menu and installs the event handler. Menus are
/// rebuilt on language changes via [`apply_language`].
pub fn create_menu(app: &tauri::App) -> Result<(), Box<dyn std::error::Error>> {
    app.set_menu(build_menu(app.handle(), Language::En)?)?;
    app.on_menu_event(handle_menu_event);
    Ok(())
}

/// Rebuilds the app menu and tray menu in `language`, preserving every item
/// id, accelerator and event handler.
pub fn apply_language(app: &AppHandle, language: Language) -> tauri::Result<()> {
    app.set_menu(build_menu(app, language)?)?;
    if let Some(tray) = app.tray_by_id(crate::tray::TRAY_ID) {
        tray.set_menu(Some(crate::tray::build_tray_menu(app, language)?))?;
    }
    Ok(())
}

pub fn build_menu(app: &AppHandle, language: Language) -> tauri::Result<Menu<tauri::Wry>> {
    let texts = i18n::texts(language);

    // App menu (macOS only)
    let about = PredefinedMenuItem::about(app, Some(texts.about), None)?;
    let check_updates = MenuItemBuilder::with_id("check_updates", texts.check_updates).build(app)?;
    let separator = PredefinedMenuItem::separator(app)?;
    let settings = MenuItemBuilder::with_id("settings", texts.settings)
        .accelerator("CmdOrCtrl+,")
        .build(app)?;
    let separator2 = PredefinedMenuItem::separator(app)?;
    let hide = PredefinedMenuItem::hide(app, Some(texts.hide))?;
    let hide_others = PredefinedMenuItem::hide_others(app, Some(texts.hide_others))?;
    let show_all = PredefinedMenuItem::show_all(app, Some(texts.show_all))?;
    let separator3 = PredefinedMenuItem::separator(app)?;
    let quit = PredefinedMenuItem::quit(app, Some(texts.quit))?;

    let app_menu = Submenu::with_items(
        app,
        texts.app_name,
        true,
        &[
            &about,
            &check_updates,
            &separator,
            &settings,
            &separator2,
            &hide,
            &hide_others,
            &show_all,
            &separator3,
            &quit,
        ],
    )?;

    // File menu
    let new_task = MenuItemBuilder::with_id("new_task", texts.new_task)
        .accelerator("CmdOrCtrl+N")
        .build(app)?;
    let file_sep = PredefinedMenuItem::separator(app)?;
    let close_window = PredefinedMenuItem::close_window(app, Some(texts.close_window))?;

    let file_menu =
        Submenu::with_items(app, texts.file, true, &[&new_task, &file_sep, &close_window])?;

    // Edit menu
    let undo = PredefinedMenuItem::undo(app, Some(texts.undo))?;
    let redo = PredefinedMenuItem::redo(app, Some(texts.redo))?;
    let edit_sep = PredefinedMenuItem::separator(app)?;
    let cut = PredefinedMenuItem::cut(app, Some(texts.cut))?;
    let copy = PredefinedMenuItem::copy(app, Some(texts.copy))?;
    let paste = PredefinedMenuItem::paste(app, Some(texts.paste))?;
    let select_all = PredefinedMenuItem::select_all(app, Some(texts.select_all))?;

    let edit_menu = Submenu::with_items(
        app,
        texts.edit,
        true,
        &[
            &undo, &redo, &edit_sep, &cut, &copy, &paste, &edit_sep, &select_all,
        ],
    )?;

    // View menu
    let today_view = MenuItemBuilder::with_id("today_view", texts.today)
        .accelerator("CmdOrCtrl+1")
        .build(app)?;
    let calendar_view = MenuItemBuilder::with_id("calendar_view", texts.calendar)
        .accelerator("CmdOrCtrl+2")
        .build(app)?;
    let view_sep = PredefinedMenuItem::separator(app)?;
    let reload = MenuItemBuilder::with_id("reload", texts.reload)
        .accelerator("CmdOrCtrl+R")
        .build(app)?;
    let view_sep2 = PredefinedMenuItem::separator(app)?;
    let fullscreen = PredefinedMenuItem::fullscreen(app, Some(texts.fullscreen))?;

    let view_menu = Submenu::with_items(
        app,
        texts.view,
        true,
        &[
            &today_view,
            &calendar_view,
            &view_sep,
            &reload,
            &view_sep2,
            &fullscreen,
        ],
    )?;

    // Window menu
    let minimize = PredefinedMenuItem::minimize(app, Some(texts.minimize))?;
    let zoom = PredefinedMenuItem::maximize(app, Some(texts.zoom))?;
    let window_sep = PredefinedMenuItem::separator(app)?;
    let bring_all_to_front = MenuItem::with_id(
        app,
        "bring_all_to_front",
        texts.bring_all_to_front,
        true,
        None::<&str>,
    )?;

    let window_menu = Submenu::with_items(
        app,
        texts.window,
        true,
        &[&minimize, &zoom, &window_sep, &bring_all_to_front],
    )?;

    // Help menu
    let documentation = MenuItemBuilder::with_id("documentation", texts.documentation).build(app)?;
    let help_sep = PredefinedMenuItem::separator(app)?;
    let report_issue = MenuItemBuilder::with_id("report_issue", texts.report_issue).build(app)?;
    let help_sep2 = PredefinedMenuItem::separator(app)?;
    let reset_local_data =
        MenuItemBuilder::with_id("reset_local_data", texts.reset_local_data).build(app)?;

    let help_menu = Submenu::with_items(
        app,
        texts.help,
        true,
        &[
            &documentation,
            &help_sep,
            &report_issue,
            &help_sep2,
            &reset_local_data,
        ],
    )?;

    Menu::with_items(
        app,
        &[
            &app_menu,
            &file_menu,
            &edit_menu,
            &view_menu,
            &window_menu,
            &help_menu,
        ],
    )
}

fn handle_menu_event(app: &AppHandle, event: MenuEvent) {
    let id = event.id.as_ref();
    match id {
        "settings" => {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.emit("navigate", "/app/settings");
            }
        }
        "new_task" => {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.emit("quick-add-task", ());
            }
        }
        "today_view" => {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.emit("navigate", "/app");
            }
        }
        "calendar_view" => {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.emit("navigate", "/app/calendar");
            }
        }
        "reload" => {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.eval("window.location.reload()");
            }
        }
        "check_updates" => crate::recovery::check_for_updates(app),
        "reset_local_data" => crate::recovery::reset_local_data(app),
        "documentation" => {
            let _ = tauri::async_runtime::spawn(async {
                let _ = open::that("https://opensunsama.com/docs");
            });
        }
        "report_issue" => {
            let _ = tauri::async_runtime::spawn(async {
                let _ = open::that("https://github.com/kaijiabo/open-sunsama/issues");
            });
        }
        _ => {}
    }
}
