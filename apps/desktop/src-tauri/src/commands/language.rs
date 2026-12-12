use crate::i18n::Language;

/// Rebuild the native menu and tray in the requested language. The web app
/// calls this once after i18n initialization and again on every manual
/// switch. The preference itself lives in the web app's localStorage, so
/// nothing is persisted here.
#[tauri::command]
pub async fn set_app_language(app: tauri::AppHandle, language: String) -> Result<(), String> {
    crate::menu::apply_language(&app, Language::from_tag(&language))
        .map_err(|error| error.to_string())
}
