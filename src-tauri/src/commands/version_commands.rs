#[cfg(target_os = "windows")]
use crate::services::game_detector::{get_ea_official_version as svc_get_ea_official_version, get_sims4_version as svc_get_sims4_version};

#[cfg(not(target_os = "windows"))]
use crate::services::game_detector::get_ea_official_version as svc_get_ea_official_version;

/// Tauri 命令：获取 The Sims 4 版本信息
#[cfg(target_os = "windows")]
#[tauri::command]
pub async fn get_sims4_version() -> Result<crate::models::version::Sims4VersionInfo, String> {
    svc_get_sims4_version().await
}

/// Tauri 命令：从 EA 官方 API 获取最新游戏版本信息
#[tauri::command]
pub async fn get_ea_official_version() -> Result<crate::models::version::EaOfficialVersionInfo, String> {
    svc_get_ea_official_version().await
}