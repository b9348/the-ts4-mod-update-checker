use crate::utils::date::{create_http_client, extract_date_from_notion_field};

/// 从 Notion API 获取所有日期字段
/// 返回: (latest_update_date, mod_update_date, translation_update_date, version_compatibility_date)
pub async fn fetch_notion_api_dates(url: &str) -> Result<(Option<String>, Option<String>, Option<String>, Option<String>), String> {
    // 检查是否是 abonnie.uk 域名
    if !url.contains("abonnie.uk") {
        return Err("只支持 abonnie.uk 域名".to_string());
    }

    // 提取 slug（例如从 https://www.abonnie.uk/fonts 提取 fonts）
    let slug = url.split('/').last().ok_or("无法提取 slug")?;

    let client = create_http_client()?;

    // 1. 获取页面数据
    let request_body = serde_json::json!({
        "type": "block-space",
        "name": "page",
        "slug": slug,
        "spaceDomain": "www.abonnie.uk",
        "requestedOnPublicDomain": true,
        "requestedOnExternalDomain": true,
        "embedded": false,
        "showMoveTo": false,
        "saveParent": false,
        "shouldDuplicate": false,
        "projectManagementLaunch": false,
        "configureOpenInDesktopApp": false,
        "mobileData": {"isPush": false},
        "demoWorkspaceMode": false
    });

    let response = client
        .post("https://www.abonnie.uk/api/v3/getPublicPageDataForDomain")
        .header("Content-Type", "application/json")
        .body(request_body.to_string())
        .send()
        .await
        .map_err(|e| format!("请求页面数据失败: {}", e))?;

    if !response.status().is_success() {
        return Err(format!("获取页面数据失败: {}", response.status()));
    }

    let page_data: serde_json::Value = response
        .json()
        .await
        .map_err(|e| format!("解析页面数据失败: {}", e))?;

    let page_id = page_data
        .get("pageId")
        .and_then(|v| v.as_str())
        .ok_or("无法获取 pageId")?;

    let space_id = page_data
        .get("spaceId")
        .and_then(|v| v.as_str())
        .ok_or("无法获取 spaceId")?;

    // 2. 获取记录数据
    let record_body = serde_json::json!({
        "requests": [{
            "pointer": {
                "id": page_id,
                "table": "block",
                "spaceId": space_id
            },
            "version": -1
        }]
    });

    let response = client
        .post("https://www.abonnie.uk/api/v3/syncRecordValuesSpaceInitial")
        .header("Content-Type", "application/json")
        .header("x-notion-space-id", space_id)
        .body(record_body.to_string())
        .send()
        .await
        .map_err(|e| format!("Notion API syncRecordValuesSpaceInitial 请求失败: {}", e))?;

    if !response.status().is_success() {
        return Err(format!(
            "Notion API syncRecordValuesSpaceInitial 返回错误: {}",
            response.status()
        ));
    }

    let record_data: serde_json::Value = response
        .json()
        .await
        .map_err(|e| format!("解析 Notion API 响应失败: {}", e))?;

    // 调试：打印接收到的数据
    eprintln!("=== Notion API Properties 字段 ===");
    if let Some(record_map) = record_data.get("recordMap") {
        if let Some(block) = record_map.get("block") {
            if let Some(page_block) = block.get(page_id) {
                let value_obj = if let Some(v) = page_block.get("value") {
                    if let Some(inner) = v.get("value") {
                        inner
                    } else {
                        v
                    }
                } else {
                    page_block
                };

                if let Some(props) = value_obj.get("properties") {
                    eprintln!("{}", serde_json::to_string_pretty(props).unwrap_or_else(|_| "无法格式化".to_string()));
                } else {
                    eprintln!("未找到 properties 字段");
                }
            }
        }
    }

    // 3. 提取所有日期字段
    let mut latest_update_date: Option<String> = None;
    let mut mod_update_date: Option<String> = None;
    let mut translation_update_date: Option<String> = None;
    let mut version_compatibility_date: Option<String> = None;

    if let Some(record_map) = record_data.get("recordMap") {
        if let Some(block) = record_map.get("block") {
            if let Some(page_block) = block.get(page_id) {
                let value_obj = if let Some(v) = page_block.get("value") {
                    if let Some(inner) = v.get("value") {
                        inner
                    } else {
                        v
                    }
                } else {
                    page_block
                };

                if let Some(props) = value_obj.get("properties") {
                    // 提取"最后更新" (mJuf)
                    if let Some(mjuf) = props.get("mJuf") {
                        if let Some(date) = extract_date_from_notion_field(mjuf) {
                            latest_update_date = Some(date);
                        }
                    }

                    // 提取"模组更新" (C`dV)
                    if let Some(field) = props.get("C`dV") {
                        if let Some(date) = extract_date_from_notion_field(field) {
                            mod_update_date = Some(date);
                        }
                    }

                    // 提取"汉化更新" (YD^c)
                    if let Some(field) = props.get("YD^c") {
                        if let Some(date) = extract_date_from_notion_field(field) {
                            translation_update_date = Some(date);
                        }
                    }

                    // 提取"版本适配" (kAWG)
                    if let Some(field) = props.get("kAWG") {
                        if let Some(date) = extract_date_from_notion_field(field) {
                            version_compatibility_date = Some(date);
                        }
                    }
                }
            }
        }
    }

    // 如果没有"最后更新"，尝试使用其他字段作为备用
    if latest_update_date.is_none() {
        if let Some(date) = mod_update_date.clone() {
            latest_update_date = Some(date);
        } else if let Some(date) = translation_update_date.clone() {
            latest_update_date = Some(date);
        } else if let Some(date) = version_compatibility_date.clone() {
            latest_update_date = Some(date);
        }
    }

    Ok((latest_update_date, mod_update_date, translation_update_date, version_compatibility_date))
}