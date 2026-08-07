const 主题标题 = {
  index: "平台文档目录",
  authentication: "鉴权与密钥",
  quickstart: "快速开始",
  "api-reference": "API 参考",
  errors: "错误码与错误处理",
  sdk: "SDK 文档",
  uncategorized: "未分类官方页面",
};

function 生成主题文档(theme, pages) {
  const lines = [`# ${主题标题[theme] || theme}`, "", "本文件由官方页面采集器生成，正文仅保留官方来源内容。", ""];
  for (const page of pages) {
    lines.push(`## ${page.title || page.url}`, "", "### 来源元数据", "", `- 官方地址：${page.url}`, `- 抓取时间：${page.fetched_at}`, `- 内容哈希：${page.content_hash}`, `- 抓取方式：${page.fetch_method || "http"}`, "", "### 官方正文", "", page.content.trim(), "");
  }
  return `${lines.join("\n").trim()}\n`;
}

function 生成来源清单(platform, pages) {
  return { platform, generated_at: new Date().toISOString(), pages: pages.map(({ content, ...page }) => page) };
}

function 生成平台索引(config, pages) {
  const lines = [`# ${config.name} 官方 API 文档`, "", "本目录由官方页面采集器生成。正文仅来自官方页面，未使用自动补全。", "", "## 采集信息", "", `- 官方入口：${config.entry_urls.join("、")}`, `- 采集时间：${new Date().toISOString()}`, `- 页面数量：${pages.length}`, "", "## 主题文件", ""];
  const themes = [...new Set(pages.map((page) => page.theme))];
  for (const theme of themes) lines.push(`- [${主题标题[theme] || theme}](./${theme}.md)`);
  return `${lines.join("\n").trim()}\n`;
}

module.exports = { 生成主题文档, 生成来源清单, 生成平台索引 };
