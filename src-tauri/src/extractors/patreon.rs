use crate::utils::date::create_http_client;

/// 从 Patreon API 获取帖子信息（包含附件和版本信息）
/// 返回: (latest_update_date, mod_update_date, translation_update_date, version_compatibility_date)
pub async fn fetch_patreon_api_dates(url: &str) -> Result<(Option<String>, Option<String>, Option<String>, Option<String>), String> {
    // 检查是否是 patreon.com 域名
    if !url.contains("patreon.com") {
        return Err("只支持 patreon.com 域名".to_string());
    }

    // 从 URL 中提取 post_id
    // 格式: https://www.patreon.com/posts/more-columns-in-27751117
    let post_id = url
        .split('/')
        .last()
        .and_then(|s| s.split('-').last())
        .ok_or("无法从 URL 中提取 post_id")?;

    let client = create_http_client()?;

    // 构建 Patreon API 请求，包含附件的 created_at 字段
    let api_url = format!(
        "https://www.patreon.com/api/posts/{}?include=attachments_media&fields[media]=id,image_urls,display,download_url,metadata,file_name,created_at&fields[post]=title,published_at,post_file&json-api-version=1.0&json-api-use-default-includes=false",
        post_id
    );

    let response = client
        .get(&api_url)
        .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")
        .header("Accept", "application/json")
        .send()
        .await
        .map_err(|e| format!("Patreon API 请求失败: {}", e))?;

    if !response.status().is_success() {
        return Err(format!("Patreon API 返回错误: {}", response.status()));
    }

    let data: serde_json::Value = response
        .json()
        .await
        .map_err(|e| format!("解析 Patreon API 响应失败: {}", e))?;

    // 从标题中提取版本号（如果存在）
    let title = data
        .get("data")
        .and_then(|d| d.get("attributes"))
        .and_then(|a| a.get("title"))
        .and_then(|t| t.as_str())
        .unwrap_or("");

    eprintln!("Patreon 帖子标题: {}", title);

    // 提取附件信息，并获取最新的附件创建时间
    let attachments = data
        .get("included")
        .and_then(|i| i.as_array());

    let mut latest_attachment_date: Option<String> = None;

    if let Some(atts) = attachments {
        eprintln!("找到 {} 个附件:", atts.len());
        for att in atts {
            if let Some(attrs) = att.get("attributes") {
                if let Some(file_name) = attrs.get("file_name").and_then(|f| f.as_str()) {
                    eprintln!("  - {}", file_name);

                    // 获取附件的创建时间
                    if let Some(created_at) = attrs.get("created_at").and_then(|d| d.as_str()) {
                        let date_str = created_at
                            .split('T')
                            .next()
                            .unwrap_or(created_at)
                            .replace("-", "/");

                        eprintln!("    创建时间: {}", date_str);

                        // 更新最新的附件时间
                        if latest_attachment_date.is_none() || date_str > *latest_attachment_date.as_ref().unwrap() {
                            latest_attachment_date = Some(date_str);
                        }
                    }
                }
            }
        }
    }

    // 使用附件的最新创建时间作为更新日期
    // 如果没有附件，则使用帖子的发布日期
    let mod_update_date = latest_attachment_date.or_else(|| {
        data.get("data")
            .and_then(|d| d.get("attributes"))
            .and_then(|a| a.get("published_at"))
            .and_then(|d| d.as_str())
            .map(|d| d.split('T').next().unwrap_or(d).replace("-", "/"))
    });

    eprintln!("最终更新日期: {:?}", mod_update_date);

    // Patreon API 主要提供发布日期，其他字段设为 None
    Ok((
        mod_update_date.clone(),
        mod_update_date,
        None, // translation_update_date
        None  // version_compatibility_date
    ))
}