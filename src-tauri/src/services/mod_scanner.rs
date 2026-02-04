use crate::models::ScanResult;
use crate::utils::fs::scan_directory_recursive;
use std::path::Path;

/// 扫描 Mod 目录
pub async fn scan_mods_directory(path: String) -> Result<ScanResult, String> {
    let mod_path = Path::new(&path);

    if !mod_path.exists() {
        return Err(format!("目录不存在: {}", path));
    }

    let mut mods = Vec::new();
    let mut total_size = 0u64;

    // 递归扫描所有子文件夹
    scan_directory_recursive(mod_path, &mut mods, &mut total_size)?;

    let total_count = mods.len();

    Ok(ScanResult {
        mods,
        total_count,
        total_size,
        path: path.clone(),
    })
}

/// 获取 Sims4 Mods 目录路径
pub async fn get_sims4_mods_path() -> Result<String, String> {
    crate::utils::fs::get_sims4_mods_path()
}