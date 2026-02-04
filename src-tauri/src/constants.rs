// API 端点常量
pub const EA_NEWS_API_BASE: &str = "https://drop-api.ea.com/news-articles/list";
pub const NOTION_API_BASE: &str = "https://www.abonnie.uk/api/v3";

// TS4 Mod 支持的文件类型
pub const VALID_MOD_EXTENSIONS: &[&str] = &[
    "package",    // TS4 Mod 主要格式
    "ts4script",  // 脚本 mod
    "sim",        // 家庭/角色文件
    "blend",      // Blender 文件
    "blueprint",  // 蓝图
    "trayitem",   // 托架项目
    "room",       // 房间
    "house",      // 房屋
    "lot",        // 地块
];

// 应该忽略的文件类型
pub const IGNORED_EXTENSIONS: &[&str] = &[
    // 压缩文件
    "zip", "rar", "7z", "tar", "gz", "bz2",
    // 表格文件
    "xls", "xlsx", "csv", "ods",
    // 文档文件
    "txt", "doc", "docx", "pdf", "rtf",
    // 可执行文件
    "exe", "bat", "cmd", "sh",
    // 图片文件（除非是预览图，但通常不需要）
    "jpg", "jpeg", "png", "gif", "bmp", "webp",
    // 其他不相关文件
    "tmp", "bak", "log",
];

// HTTP 请求超时时间（秒）
pub const HTTP_TIMEOUT_SECONDS: u64 = 30;
pub const BROWSER_WAIT_SECONDS: u64 = 3;

// Windows 注册表路径常量
#[cfg(target_os = "windows")]
pub mod registry_paths {
    pub const STEAM_APP_ID: &str = "1222670";
    pub const STEAM_REGISTRY_PATHS: &[&str] = &[
        r"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\Steam App 1222670",
        r"SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\Steam App 1222670",
    ];
    pub const EA_REGISTRY_PATHS: &[&str] = &[
        r"SOFTWARE\Electronic Arts\The Sims 4",
        r"SOFTWARE\WOW6432Node\Electronic Arts\The Sims 4",
        r"SOFTWARE\EA Games\The Sims 4",
        r"SOFTWARE\WOW6432Node\EA Games\The Sims 4",
    ];
    pub const EA_APP_REGISTRY_PATHS: &[&str] = &[
        r"SOFTWARE\Electronic Arts\EA Desktop\The Sims 4",
        r"SOFTWARE\WOW6432Node\Electronic Arts\EA Desktop\The Sims 4",
    ];
}