use crate::constants::EA_NEWS_API_BASE;
use crate::models::version::EaOfficialVersionInfo;
#[cfg(target_os = "windows")]
use crate::models::version::Sims4VersionInfo;
use crate::utils::date::create_http_client;

#[cfg(target_os = "windows")]
use crate::utils::registry::{find_steam_library_game, get_ea_app_version, get_ea_version, get_steam_version};

/// 获取 The Sims 4 版本信息（尝试多个来源）
#[cfg(target_os = "windows")]
pub async fn get_sims4_version() -> Result<Sims4VersionInfo, String> {
    // 尝试从 Steam 注册表获取
    if let Ok(info) = get_steam_version() {
        return Ok(info);
    }

    // 尝试从 EA/Origin 注册表获取
    if let Ok(info) = get_ea_version() {
        return Ok(info);
    }

    // 尝试从 EA App 注册表获取
    if let Ok(info) = get_ea_app_version() {
        return Ok(info);
    }

    // 尝试从 Steam 库文件夹查找
    if let Ok(info) = find_steam_library_game() {
        return Ok(info);
    }

    // 如果都失败，返回错误信息
    Ok(Sims4VersionInfo {
        version: None,
        install_path: None,
        source: None,
        error: Some("未找到 The Sims 4 安装信息".to_string()),
        latest_ea_version: None,
    })
}

/// 从 EA 官方 API 获取最新游戏版本信息
pub async fn get_ea_official_version() -> Result<EaOfficialVersionInfo, String> {
    let client = create_http_client()?;

    // 获取新闻文章列表，找到最新的游戏更新
    let list_url = format!(
        "{}?locale=zh-hans&limit=13&offset=0&article-types=game-updates&related-entity-slugs=the-sims-4&linked-to-level=Game&include-featured=true",
        EA_NEWS_API_BASE
    );

    eprintln!("请求 EA 官方 API: {}", list_url);

    let response = client
        .get(&list_url)
        .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")
        .header("Accept", "application/json")
        .send()
        .await
        .map_err(|e| format!("EA API 请求失败: {}", e))?;

    if !response.status().is_success() {
        return Err(format!("EA API 返回错误: {}", response.status()));
    }

    let data: serde_json::Value = response
        .json()
        .await
        .map_err(|e| format!("解析 EA API 响应失败: {}", e))?;

    // 从响应中提取文章数据
    let articles = data
        .get("rtn")
        .and_then(|r| r.get("articles"))
        .and_then(|a| a.as_array())
        .ok_or("无法从 EA API 响应中获取文章列表".to_string())?;

    if articles.is_empty() {
        return Err("EA API 未返回任何文章".to_string());
    }

    // 查找最新的游戏更新文章
    let mut latest_article: Option<&serde_json::Value> = None;
    let mut latest_date: Option<String> = None;

    for article in articles {
        if let Some(article_type) = article.get("type").and_then(|t| t.as_str()) {
            if article_type == "game-update" {
                let date = article
                    .get("publishDate")
                    .and_then(|d| d.as_str())
                    .unwrap_or("");

                // 检查是否是游戏更新（标题中包含 PC/Console 版本）
                if let Some(title) = article.get("title").and_then(|t| t.as_str()) {
                    eprintln!("EA 文章: {} - {}", title, date);

                    // 找到最新日期
                    if latest_date.is_none() || date > latest_date.as_ref().unwrap().as_str() {
                        latest_date = Some(date.to_string());
                        latest_article = Some(article);
                    }
                }
            }
        }
    }

    let article = latest_article.ok_or("未找到游戏更新文章".to_string())?;

    let title = article
        .get("title")
        .and_then(|t| t.as_str())
        .unwrap_or("未知标题")
        .to_string();

    let article_url = article
        .get("link")
        .and_then(|l| l.as_str())
        .unwrap_or("")
        .to_string();

    let publish_date = article
        .get("publishDate")
        .and_then(|d| d.as_str())
        .unwrap_or("")
        .to_string();

    // 从文章内容中提取版本信息
    let (pc_version, mac_version, console_version) = extract_versions_from_article(article);

    Ok(EaOfficialVersionInfo {
        pc_version,
        mac_version,
        console_version,
        update_date: publish_date,
        article_url,
        article_title: title,
    })
}

/// 从 EA 文章中提取版本信息
fn extract_versions_from_article(article: &serde_json::Value) -> (Option<String>, Option<String>, Option<String>) {
    let mut pc_version = None;
    let mut mac_version = None;
    let mut console_version = None;

    // 尝试从内容中提取版本号
    if let Some(content) = article.get("content") {
        let content_str = serde_json::to_string(content).unwrap_or_default();

        // 查找 PC 版本号（格式如 "PC 1.111.102.1030"）
        if let Ok(re) = regex::Regex::new(r"PC\s*(\d+\.\d+\.\d+\.\d+)") {
            if let Some(caps) = re.captures(&content_str) {
                pc_version = Some(caps.get(1).map(|m| m.as_str()).unwrap_or("").to_string());
            }
        }

        // 查找 Mac 版本号
        if let Ok(re) = regex::Regex::new(r"Mac\s*(\d+\.\d+\.\d+\.\d+)") {
            if let Some(caps) = re.captures(&content_str) {
                mac_version = Some(caps.get(1).map(|m| m.as_str()).unwrap_or("").to_string());
            }
        }

        // 查找 Console 版本号
        if let Ok(re) = regex::Regex::new(r"Console\s*(\d+\.\d+\.\d+\.\d+)") {
            if let Some(caps) = re.captures(&content_str) {
                console_version = Some(caps.get(1).map(|m| m.as_str()).unwrap_or("").to_string());
            }
        }
    }

    (pc_version, mac_version, console_version)
}