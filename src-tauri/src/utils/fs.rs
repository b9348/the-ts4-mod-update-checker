use crate::constants::{IGNORED_EXTENSIONS, VALID_MOD_EXTENSIONS};
use crate::models::ModInfo;
use crate::utils::date::format_file_modified_time;
use std::fs;
use std::path::Path;

/// 检查文件是否是有效的 Mod 文件
pub fn is_valid_mod_file(path: &Path) -> bool {
    if let Some(ext) = path.extension() {
        let ext_str = ext.to_string_lossy().to_lowercase();
        return VALID_MOD_EXTENSIONS.contains(&ext_str.as_str());
    }
    false
}

/// 检查文件是否应该被忽略
pub fn should_ignore_file(path: &Path) -> bool {
    if let Some(ext) = path.extension() {
        let ext_str = ext.to_string_lossy().to_lowercase();
        return IGNORED_EXTENSIONS.contains(&ext_str.as_str());
    }
    false
}

/// 检查文件是否应该被跳过（隐藏文件或系统文件）
pub fn should_skip_file(path: &Path) -> bool {
    if let Some(name) = path.file_name() {
        let name_str = name.to_string_lossy();
        return name_str.starts_with('.') || name_str == "resource.cfg";
    }
    false
}

/// 获取 Sims4 Mods 目录路径
pub fn get_sims4_mods_path() -> Result<String, String> {
    let home_dir = dirs::document_dir()
        .ok_or_else(|| "无法获取用户文档目录".to_string())?;

    let mods_path = home_dir.join("Electronic Arts").join("The Sims 4").join("Mods");

    if !mods_path.exists() {
        return Err(format!("Mods 目录不存在: {}", mods_path.display()));
    }

    Ok(mods_path.to_string_lossy().to_string())
}

/// 递归扫描目录
pub fn scan_directory_recursive(
    dir_path: &Path,
    mods: &mut Vec<ModInfo>,
    total_size: &mut u64,
) -> Result<(), String> {
    let entries = fs::read_dir(dir_path)
        .map_err(|e| format!("读取目录失败: {}", e))?;

    for entry in entries {
        let entry = entry.map_err(|e| format!("读取条目失败: {}", e))?;
        let path = entry.path();

        // 跳过隐藏文件和系统文件
        if should_skip_file(&path) {
            continue;
        }

        let metadata = entry.metadata().map_err(|e| format!("获取文件元数据失败: {}", e))?;
        let size = metadata.len();
        let is_folder = path.is_dir();

        // 对于文件，检查是否是有效的 mod 文件或应该忽略
        if !is_folder {
            if should_ignore_file(&path) {
                continue;
            }
            if !is_valid_mod_file(&path) {
                continue;
            }
        }

        *total_size += size;

        // 获取文件修改时间
        let local_update_date = format_file_modified_time(metadata);

        if let Some(name) = path.file_name() {
            mods.push(ModInfo {
                name: name.to_string_lossy().to_string(),
                path: path.to_string_lossy().to_string(),
                size,
                is_folder,
                local_update_date,
            });
        }

        // 如果是文件夹，递归扫描
        if is_folder {
            scan_directory_recursive(&path, mods, total_size)?;
        }
    }

    Ok(())
}