use crate::constants::BROWSER_WAIT_SECONDS;
use crate::utils::date::{create_http_client, extract_last_update_date, extract_page_title};

/// 使用无头浏览器获取动态渲染的页面
pub async fn fetch_with_headless_browser(url: &str) -> Result<String, String> {
    use headless_chrome::Browser;

    // 创建无头浏览器实例
    let browser = Browser::default()
        .map_err(|e| format!("创建浏览器失败: {}", e))?;

    // 创建新标签页
    let tab = browser.new_tab()
        .map_err(|e| format!("创建标签页失败: {}", e))?;

    // 导航到目标 URL
    tab.navigate_to(url)
        .map_err(|e| format!("导航失败: {}", e))?;

    // 等待页面加载完成
    tab.wait_until_navigated()
        .map_err(|e| format!("等待导航失败: {}", e))?;

    // 额外等待，确保 JavaScript 渲染完成
    std::thread::sleep(std::time::Duration::from_secs(BROWSER_WAIT_SECONDS));

    // 获取页面 HTML
    let html = tab.get_content()
        .map_err(|e| format!("获取页面内容失败: {}", e))?;

    // 关闭标签页
    let _ = tab.close(true);

    Ok(html)
}

/// 使用 HTTP 请求获取页面内容
pub async fn fetch_with_http(url: &str) -> Result<String, String> {
    let client = create_http_client()?;

    let response = client
        .get(url)
        .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")
        .send()
        .await
        .map_err(|e| format!("请求失败: {}", e))?;

    if !response.status().is_success() {
        return Err(format!("HTTP 错误: {}", response.status()));
    }

    response
        .text()
        .await
        .map_err(|e| format!("读取响应失败: {}", e))
}

/// 从 HTML 中提取版本信息
pub fn extract_version_info_from_html(html: &str, source: &str) -> (Option<String>, String) {
    let title = extract_page_title(html);
    let (latest_update_date, debug_details) = extract_last_update_date(html);

    let debug_info = format!(
        "使用{}\n页面标题: {}\nHTML 长度: {}\n包含'最后更新': {}\n提取详情:\n{}",
        source,
        title,
        html.len(),
        html.contains("最后更新"),
        debug_details
    );

    (latest_update_date, debug_info)
}

/// 调试函数：获取 HTML 中包含"最后更新"的片段
pub async fn debug_fetch_html(url: String) -> Result<String, String> {
    let client = create_http_client()?;

    let response = client
        .get(&url)
        .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")
        .send()
        .await
        .map_err(|e| format!("请求失败: {}", e))?;

    if !response.status().is_success() {
        return Err(format!("HTTP 错误: {}", response.status()));
    }

    let html = response
        .text()
        .await
        .map_err(|e| format!("读取响应失败: {}", e))?;

    // 查找包含"最后更新"的片段
    if let Some(pos) = html.find("最后更新") {
        let start = pos.saturating_sub(100);
        let end = (pos + 300).min(html.len());
        Ok(format!("找到 '最后更新'，上下文:\n{}", &html[start..end]))
    } else {
        Ok("未找到 '最后更新' 关键词".to_string())
    }
}
