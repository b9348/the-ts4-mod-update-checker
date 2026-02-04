#[cfg(target_os = "windows")]
use crate::constants::registry_paths;
#[cfg(target_os = "windows")]
use crate::models::version::Sims4VersionInfo;

#[cfg(target_os = "windows")]
use winreg::enums::*;
#[cfg(target_os = "windows")]
use winreg::RegKey;

/// 从 EXE 文件读取版本信息
#[cfg(target_os = "windows")]
pub fn get_file_version(exe_path: &str) -> Result<String, String> {
    use std::fs;
    use std::io::Read;

    let path = std::path::Path::new(exe_path);
    if !path.exists() {
        return Err(format!("文件不存在: {}", exe_path));
    }

    // 读取文件内容
    let mut file = fs::File::open(path)
        .map_err(|e| format!("无法打开文件: {}", e))?;

    let mut buffer = Vec::new();
    file.read_to_end(&mut buffer)
        .map_err(|e| format!("无法读取文件: {}", e))?;

    // 使用 pelite 解析 PE 文件
    let version_info = pelite::PeFile::from_bytes(&buffer)
        .map_err(|e| format!("无法解析 PE 文件: {}", e))?;

    // 获取版本信息资源
    let resources = version_info.resources()
        .map_err(|e| format!("无法读取资源: {}", e))?;

    // 查找版本信息
    let version_info_res = resources.version_info()
        .map_err(|e| format!("无法读取版本信息: {}", e))?;

    // 获取固定文件信息
    let fixed_info = version_info_res.fixed()
        .ok_or_else(|| "无法读取固定版本信息".to_string())?;

    // 提取版本号
    let file_version = fixed_info.dwFileVersion;
    let version_string = format!(
        "{}.{}.{}.{}",
        (file_version.Major as u32),
        (file_version.Minor as u32),
        (file_version.Patch as u32),
        (file_version.Build as u32)
    );

    Ok(version_string)
}

/// 尝试从 Steam 注册表获取版本信息
#[cfg(target_os = "windows")]
pub fn get_steam_version() -> Result<Sims4VersionInfo, String> {
    let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);

    for path in registry_paths::STEAM_REGISTRY_PATHS {
        if let Ok(key) = hklm.open_subkey(path) {
            if let Ok(install_location) = key.get_value::<String, _>("InstallLocation") {
                // 尝试读取 EXE 版本信息
                let exe_paths = [
                    format!("{}\\Game\\Bin\\TS4_x64.exe", install_location),
                    format!("{}\\Game\\Bin\\TS4.exe", install_location),
                ];

                for exe_path in &exe_paths {
                    if let Ok(version) = get_file_version(exe_path) {
                        return Ok(Sims4VersionInfo {
                            version: Some(version),
                            install_path: Some(install_location.clone()),
                            source: Some("Steam".to_string()),
                            error: None,
                            latest_ea_version: None,
                        });
                    }
                }

                // 如果找到路径但无法读取版本
                return Ok(Sims4VersionInfo {
                    version: None,
                    install_path: Some(install_location),
                    source: Some("Steam".to_string()),
                    error: Some("找到安装路径但无法读取版本信息".to_string()),
                    latest_ea_version: None,
                });
            }
        }
    }

    Err("未找到 Steam 版本".to_string())
}

/// 尝试从 EA/Origin 注册表获取版本信息
#[cfg(target_os = "windows")]
pub fn get_ea_version() -> Result<Sims4VersionInfo, String> {
    let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);

    for path in registry_paths::EA_REGISTRY_PATHS {
        if let Ok(key) = hklm.open_subkey(path) {
            // EA 版本可能使用 "Install Dir" 或 "InstallDir"
            let install_keys = ["Install Dir", "InstallDir", "InstallPath"];
            let mut install_path = None;

            for install_key in &install_keys {
                if let Ok(path_value) = key.get_value::<String, _>(install_key) {
                    install_path = Some(path_value);
                    break;
                }
            }

            if let Some(location) = install_path {
                // 尝试读取 EXE 版本信息
                let exe_paths = [
                    format!("{}\\Game\\Bin\\TS4_x64.exe", location),
                    format!("{}\\Game\\Bin\\TS4.exe", location),
                ];

                for exe_path in &exe_paths {
                    if let Ok(version) = get_file_version(exe_path) {
                        return Ok(Sims4VersionInfo {
                            version: Some(version),
                            install_path: Some(location.clone()),
                            source: Some("EA/Origin".to_string()),
                            error: None,
                            latest_ea_version: None,
                        });
                    }
                }

                return Ok(Sims4VersionInfo {
                    version: None,
                    install_path: Some(location),
                    source: Some("EA/Origin".to_string()),
                    error: Some("找到安装路径但无法读取版本信息".to_string()),
                    latest_ea_version: None,
                });
            }
        }
    }

    Err("未找到 EA/Origin 版本".to_string())
}

/// 尝试从 EA App 注册表获取版本信息
#[cfg(target_os = "windows")]
pub fn get_ea_app_version() -> Result<Sims4VersionInfo, String> {
    let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);

    for path in registry_paths::EA_APP_REGISTRY_PATHS {
        if let Ok(key) = hklm.open_subkey(path) {
            if let Ok(install_location) = key.get_value::<String, _>("InstallLocation") {
                let exe_paths = [
                    format!("{}\\Game\\Bin\\TS4_x64.exe", install_location),
                    format!("{}\\Game\\Bin\\TS4.exe", install_location),
                ];

                for exe_path in &exe_paths {
                    if let Ok(version) = get_file_version(exe_path) {
                        return Ok(Sims4VersionInfo {
                            version: Some(version),
                            install_path: Some(install_location.clone()),
                            source: Some("EA App".to_string()),
                            error: None,
                            latest_ea_version: None,
                        });
                    }
                }

                return Ok(Sims4VersionInfo {
                    version: None,
                    install_path: Some(install_location),
                    source: Some("EA App".to_string()),
                    error: Some("找到安装路径但无法读取版本信息".to_string()),
                    latest_ea_version: None,
                });
            }
        }
    }

    Err("未找到 EA App 版本".to_string())
}

/// 从 Steam 库文件夹查找游戏
#[cfg(target_os = "windows")]
pub fn find_steam_library_game() -> Result<Sims4VersionInfo, String> {
    let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);

    // 获取 Steam 安装路径
    let steam_key_path = r"SOFTWARE\Valve\Steam";
    if let Ok(steam_key) = hklm.open_subkey(steam_key_path) {
        if let Ok(steam_path) = steam_key.get_value::<String, _>("InstallPath") {
            // 读取库文件夹配置
            let library_vdf_path = format!("{}\\steamapps\\libraryfolders.vdf", steam_path);
            if let Ok(vdf_content) = std::fs::read_to_string(&library_vdf_path) {
                // 解析 VDF 文件查找库文件夹
                for line in vdf_content.lines() {
                    if line.contains("\"path\"") {
                        // 提取路径
                        let path_str = line.split("\"").nth(3).unwrap_or("");
                        if !path_str.is_empty() {
                            let game_path = std::path::PathBuf::from(path_str)
                                .join("steamapps")
                                .join("common")
                                .join("The Sims 4");

                            if game_path.exists() {
                                let exe_paths = [
                                    game_path.join("Game").join("Bin").join("TS4_x64.exe"),
                                    game_path.join("Game").join("Bin").join("TS4.exe"),
                                ];

                                for exe_path in &exe_paths {
                                    if let Ok(version) = get_file_version(&exe_path.to_string_lossy()) {
                                        return Ok(Sims4VersionInfo {
                                            version: Some(version),
                                            install_path: Some(game_path.to_string_lossy().to_string()),
                                            source: Some("Steam".to_string()),
                                            error: None,
                                            latest_ea_version: None,
                                        });
                                    }
                                }

                                return Ok(Sims4VersionInfo {
                                    version: None,
                                    install_path: Some(game_path.to_string_lossy().to_string()),
                                    source: Some("Steam".to_string()),
                                    error: Some("找到安装路径但无法读取版本信息".to_string()),
                                    latest_ea_version: None,
                                });
                            }
                        }
                    }
                }
            }
        }
    }

    Err("未在 Steam 库文件夹中找到游戏".to_string())
}