use crate::constants::HTTP_TIMEOUT_SECONDS;
use regex::Regex;
use std::fs;

/// 将文件修改时间格式化为 YYYY/MM/DD 字符串
pub fn format_file_modified_time(modified: fs::Metadata) -> Option<String> {
    modified
        .modified()
        .ok()
        .and_then(|m| m.duration_since(std::time::UNIX_EPOCH).ok())
        .and_then(|d| chrono::DateTime::from_timestamp(d.as_secs() as i64, 0))
        .map(|date| date.format("%Y/%m/%d").to_string())
}

/// 标准化日期字符串为 YYYY/MM/DD 格式
pub fn normalize_date(date_str: &str) -> String {
    let normalized = date_str
        .replace("\n", " ")
        .replace("\t", " ")
        .trim()
        .to_string();

    // 如果已经是 YYYY/MM/DD 格式，直接返回
    if Regex::new(r"^\d{4}/\d{1,2}/\d{1,2}$")
        .unwrap()
        .is_match(&normalized)
    {
        return normalized;
    }

    // 转换 YYYY-MM-DD 为 YYYY/MM/DD
    if let Some(caps) = Regex::new(r"^(\d{4})-(\d{1,2})-(\d{1,2})$")
        .unwrap()
        .captures(&normalized)
    {
        return format!("{}/{}/{}", &caps[1], &caps[2], &caps[3]);
    }

    // 转换 YYYY年MM月DD日 为 YYYY/MM/DD
    if let Some(caps) = Regex::new(r"^(\d{4})年(\d{1,2})月(\d{1,2})日$")
        .unwrap()
        .captures(&normalized)
    {
        return format!("{}/{}/{}", &caps[1], &caps[2], &caps[3]);
    }

    normalized
}

/// 从 Notion 字段中提取日期
/// 数据结构: [["‣",[["d",{"start_date":"2026-01-03","type":"date"}]]]]
pub fn extract_date_from_notion_field(field: &serde_json::Value) -> Option<String> {
    if let Some(date) = field[0][1][0][1]["start_date"].as_str() {
        return Some(date.replace("-", "/"));
    }
    None
}

/// 从元数据中提取日期（JSON-LD 和 meta 标签）
pub fn extract_date_from_metadata(html: &str) -> Option<String> {
    // 尝试从 JSON-LD 中提取日期
    if let Ok(json_ld_re) = Regex::new(r#"<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>"#) {
        for caps in json_ld_re.captures_iter(html) {
            if let Some(json_str) = caps.get(1) {
                if let Ok(json) = serde_json::from_str::<serde_json::Value>(json_str.as_str()) {
                    if let Some(date) = json.get("dateModified").and_then(|d| d.as_str()) {
                        return Some(normalize_date(date));
                    }
                    if let Some(date) = json.get("datePublished").and_then(|d| d.as_str()) {
                        return Some(normalize_date(date));
                    }
                }
            }
        }
    }

    // 尝试从 meta 标签中提取
    let meta_patterns = [
        (r#"<meta[^>]*property="article:modified_time"[^>]*content="([^"]+)""#, 1),
        (r#"<meta[^>]*name="date"[^>]*content="([^"]+)""#, 1),
        (r#"<meta[^>]*name="last-modified"[^>]*content="([^"]+)""#, 1),
    ];

    for (pattern, group) in &meta_patterns {
        if let Ok(re) = Regex::new(pattern) {
            if let Some(caps) = re.captures(html) {
                if let Some(date_str) = caps.get(*group) {
                    return Some(normalize_date(date_str.as_str()));
                }
            }
        }
    }

    None
}

/// 从 HTML 中提取页面标题
pub fn extract_page_title(html: &str) -> String {
    if let Ok(title_re) = Regex::new(r"(?i)<title>(.*?)</title>") {
        if let Some(caps) = title_re.captures(html) {
            if let Some(title) = caps.get(1) {
                return title.as_str().trim().to_string();
            }
        }
    }
    html.chars().take(100).collect()
}

/// 从 HTML 中提取"最后更新"日期
/// 返回值: (日期, 调试信息)
pub fn extract_last_update_date(html: &str) -> (Option<String>, String) {
    let mut debug_info = String::new();

    // 方法1: 在整个 HTML 中查找所有日期，并检查是否在"最后更新"附近
    debug_info.push_str("方法1: 查找所有日期并检查关联\n");
    let date_regex = Regex::new(r"(\d{4}/\d{1,2}/\d{1,2})").unwrap();
    let mut found_dates = Vec::new();

    for caps in date_regex.captures_iter(html) {
        if let Some(date_str) = caps.get(1) {
            let date_pos = date_str.start();
            let start = date_pos.saturating_sub(1000);
            let end = (date_pos + 1000).min(html.len());
            let context = &html[start..end];

            if context.contains("最后更新") {
                debug_info.push_str(&format!("找到靠近'最后更新'的日期: {}\n", date_str.as_str()));
                let context_clean = context.replace("\n", " ");
                let context_preview = if context_clean.len() > 300 {
                    format!("{}...", &context_clean[..300])
                } else {
                    context_clean
                };
                debug_info.push_str(&format!("上下文: {}\n", context_preview));
                found_dates.push(date_str.as_str().to_string());
            }
        }
    }

    if !found_dates.is_empty() {
        debug_info.push_str(&format!("找到 {} 个日期\n", found_dates.len()));
        return (Some(found_dates[0].clone()), debug_info);
    }

    // 方法2: 在纯文本中查找
    debug_info.push_str("方法2: 纯文本查找\n");
    let text = html.replace(&['<', '>'][..], " ");

    if let Some(pos) = text.find("最后更新") {
        let context = &text[pos..pos.min(pos + 500)];
        debug_info.push_str(&format!("'最后更新'上下文: {}\n", context));

        let date_patterns = [
            r"(\d{4}/\d{1,2}/\d{1,2})",
            r"(\d{4}-\d{1,2}-\d{1,2})",
            r"(\d{4}年\d{1,2}月\d{1,2}日)",
        ];

        for pattern in &date_patterns {
            debug_info.push_str(&format!("尝试模式: {}\n", pattern));
            if let Ok(re) = Regex::new(pattern) {
                if let Some(caps) = re.captures(context) {
                    if let Some(date_str) = caps.get(1) {
                        debug_info.push_str(&format!("找到日期: {}\n", date_str.as_str()));
                        return (Some(normalize_date(date_str.as_str())), debug_info);
                    }
                }
            }
        }
    }

    // 方法3: 在原始 HTML 中查找
    let html_pattern = r#"<div[^>]*role="row"[^>]*>.*?最后更新.*?(\d{4}/\d{1,2}/\d{1,2})"#;
    debug_info.push_str("方法3: HTML 模式查找\n");
    if let Ok(re) = Regex::new(html_pattern) {
        if let Some(caps) = re.captures(html) {
            if let Some(date_str) = caps.get(1) {
                debug_info.push_str(&format!("HTML 模式找到日期: {}\n", date_str.as_str()));
                return (Some(normalize_date(date_str.as_str())), debug_info);
            }
        }
    }

    debug_info.push_str("未找到任何日期\n");
    (None, debug_info)
}

/// 创建带超时的 HTTP 客户端
pub fn create_http_client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(HTTP_TIMEOUT_SECONDS))
        .build()
        .map_err(|e| format!("创建 HTTP 客户端失败: {}", e))
}