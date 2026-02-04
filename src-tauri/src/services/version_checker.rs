use crate::extractors::html_parser::{fetch_with_headless_browser, fetch_with_http, extract_version_info_from_html};
use crate::extractors::notion::fetch_notion_api_dates;
use crate::extractors::patreon::fetch_patreon_api_dates;
use crate::models::ModVersionInfo;

/// 检测 Mod 的最新更新信息
/// 按优先级尝试多种方法：
/// 1. Notion API (abonnie.uk)
/// 2. Patreon API (patreon.com)
/// 3. 无头浏览器（处理动态内容）
/// 4. HTTP 请求（降级方案）
pub async fn check_mod_update(url: String) -> Result<ModVersionInfo, String> {
    // 方法1: 尝试使用 Notion API 获取日期（仅支持 abonnie.uk）
    if url.contains("abonnie.uk") {
        match fetch_notion_api_dates(&url).await {
            Ok((latest_date, mod_date, translation_date, version_date)) => {
                return Ok(ModVersionInfo {
                    url: url.clone(),
                    latest_update_date: latest_date,
                    mod_update_date: mod_date,
                    translation_update_date: translation_date,
                    version_compatibility_date: version_date,
                    error: None,
                    debug_info: Some("使用 Notion API".to_string()),
                });
            }
            Err(e) => {
                eprintln!("Notion API 失败: {}, 尝试其他方法", e);
            }
        }
    }

    // 方法2: 尝试使用 Patreon API 获取日期（仅支持 patreon.com）
    if url.contains("patreon.com") {
        match fetch_patreon_api_dates(&url).await {
            Ok((latest_date, mod_date, translation_date, version_date)) => {
                return Ok(ModVersionInfo {
                    url: url.clone(),
                    latest_update_date: latest_date,
                    mod_update_date: mod_date,
                    translation_update_date: translation_date,
                    version_compatibility_date: version_date,
                    error: None,
                    debug_info: Some("使用 Patreon API".to_string()),
                });
            }
            Err(e) => {
                eprintln!("Patreon API 失败: {}, 尝试其他方法", e);
            }
        }
    }

    // 方法3: 尝试使用无头浏览器获取动态渲染的页面
    match fetch_with_headless_browser(&url).await {
        Ok(html) => {
            let (latest_update_date, debug_info) = extract_version_info_from_html(&html, "无头浏览器");
            return Ok(ModVersionInfo {
                url: url.clone(),
                latest_update_date,
                mod_update_date: None,
                translation_update_date: None,
                version_compatibility_date: None,
                error: None,
                debug_info: Some(debug_info),
            });
        }
        Err(e) => {
            eprintln!("无头浏览器失败: {}, 尝试 HTTP 请求", e);
        }
    }

    // 方法4: 降级到 HTTP 请求
    match fetch_with_http(&url).await {
        Ok(html) => {
            use crate::utils::date::{extract_date_from_metadata, extract_last_update_date};

            let title = crate::utils::date::extract_page_title(&html);
            let (latest_update_date, debug_details) = extract_last_update_date(&html);
            let latest_update_date = latest_update_date.or_else(|| extract_date_from_metadata(&html));

            let debug_info = format!(
                "使用 HTTP 请求\n页面标题: {}\nHTML 长度: {}\n包含'最后更新': {}\n提取详情:\n{}",
                title,
                html.len(),
                html.contains("最后更新"),
                debug_details
            );

            Ok(ModVersionInfo {
                url,
                latest_update_date,
                mod_update_date: None,
                translation_update_date: None,
                version_compatibility_date: None,
                error: None,
                debug_info: Some(debug_info),
            })
        }
        Err(e) => {
            // 所有方法都失败
            Ok(ModVersionInfo {
                url: url.clone(),
                latest_update_date: None,
                mod_update_date: None,
                translation_update_date: None,
                version_compatibility_date: None,
                error: Some(e),
                debug_info: None,
            })
        }
    }
}