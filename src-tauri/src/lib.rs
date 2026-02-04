// Prevents additional console window on Windows, DO NOT REMOVE!!
#![windows_subsystem = "windows"]

// 模块声明
pub mod commands;
pub mod constants;
pub mod extractors;
pub mod models;
pub mod services;
pub mod utils;

// 重新导出常用类型，保持向后兼容
pub use models::*;

// Tauri 应用入口
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(target_os = "windows")]
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            commands::get_sims4_mods_path,
            commands::scan_mods_directory,
            commands::fetch_mod_last_update,
            commands::debug_fetch_html,
            commands::open_path,
            commands::get_sims4_version,
            commands::get_ea_official_version
        ]);

    #[cfg(not(target_os = "windows"))]
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            commands::get_sims4_mods_path,
            commands::scan_mods_directory,
            commands::fetch_mod_last_update,
            commands::debug_fetch_html,
            commands::open_path,
            commands::get_ea_official_version
        ]);

    builder.run(tauri::generate_context!())
        .expect("error while running tauri application");
}