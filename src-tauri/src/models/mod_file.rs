use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ModInfo {
    pub name: String,
    pub path: String,
    pub size: u64,
    pub is_folder: bool,
    pub local_update_date: Option<String>, // 本地更新日期（文件修改时间）
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ModVersionInfo {
    pub url: String,
    pub latest_update_date: Option<String>, // 最后更新日期（通用字段，格式如 "2026/01/03"）
    pub mod_update_date: Option<String>,    // 模组更新日期（格式如 "2026/02/02"）
    pub translation_update_date: Option<String>, // 汉化更新日期（格式如 "2026/01/26"）
    pub version_compatibility_date: Option<String>, // 版本适配日期（格式如 "2026/02/02"）
    pub error: Option<String>,
    pub debug_info: Option<String>, // 调试信息
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ScanResult {
    pub mods: Vec<ModInfo>,
    pub total_count: usize,
    pub total_size: u64,
    pub path: String,
}