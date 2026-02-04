use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct Sims4VersionInfo {
    pub version: Option<String>,
    pub install_path: Option<String>,
    pub source: Option<String>, // "Steam" 或 "EA/Origin"
    pub error: Option<String>,
    pub latest_ea_version: Option<EaOfficialVersionInfo>, // EA 官方最新版本信息
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct EaOfficialVersionInfo {
    pub pc_version: Option<String>,
    pub mac_version: Option<String>,
    pub console_version: Option<String>,
    pub update_date: String,
    pub article_url: String,
    pub article_title: String,
}