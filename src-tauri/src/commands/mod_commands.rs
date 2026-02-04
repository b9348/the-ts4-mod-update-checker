use crate::extractors::html_parser::debug_fetch_html as html_debug_fetch;
use crate::services::mod_scanner::{get_sims4_mods_path as svc_get_sims4_mods_path, scan_mods_directory as svc_scan_mods_directory};
use crate::services::version_checker::check_mod_update;

/// Tauri 命令：获取 Sims4 Mods 目录路径
#[tauri::command]
pub async fn get_sims4_mods_path() -> Result<String, String> {
    svc_get_sims4_mods_path().await
}

/// Tauri 命令：扫描 Mods 目录
#[tauri::command]
pub async fn scan_mods_directory(path: String) -> Result<crate::models::ScanResult, String> {
    svc_scan_mods_directory(path).await
}

/// Tauri 命令：检测 Mod 的最新更新信息
#[tauri::command]
pub async fn fetch_mod_last_update(url: String) -> Result<crate::models::ModVersionInfo, String> {
    check_mod_update(url).await
}

/// Tauri 命令：调试：获取 HTML 内容
#[tauri::command]
pub async fn debug_fetch_html(url: String) -> Result<String, String> {
    html_debug_fetch(url).await
}

/// Tauri 命令：打开路径（文件或文件夹）
#[tauri::command]
pub async fn open_path(path: String) -> Result<(), String> {
    let path_obj = std::path::Path::new(&path);
    if !path_obj.exists() {
        return Err(format!("路径不存在: {}", path));
    }

    // 使用 opener crate 打开路径，它会自动处理跨平台和路径格式问题
    opener::open(&path).map_err(|e| format!("打开路径失败: {}", e))?;

    Ok(())
}