const fs = require("node:fs/promises");
const path = require("node:path");
const { 提取正文 } = require("./extract-content");
const { 分类页面 } = require("./classify-page");
const { 发现链接 } = require("./discover-links");
const { 抓取页面 } = require("./fetch-http");
const { 浏览器抓取页面 } = require("./fetch-browser");
const { 计算内容哈希, 比较页面快照, 读取快照索引, 写入快照索引 } = require("./snapshot-store");
const { 生成主题文档, 生成来源清单, 生成平台索引 } = require("./markdown-output");
const { 生成变更报告 } = require("./report");

const 根目录 = path.resolve(__dirname, "..");

function 安全文件名(value) {
  return String(value).replace(/[^\w\u4e00-\u9fa5.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120) || "page";
}

function 提取标题(html, url) {
  const raw = String(html || "").match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]
    || String(html || "").match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  return String(raw || new URL(url).pathname.split("/").filter(Boolean).pop() || url).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

async function 抓取单页(url, config, options) {
  try {
    const response = await 抓取页面(url, options);
    if (提取正文(response.html)) return response;
    if (!config.browser_fallback) throw new Error("页面正文为空");
    return await 浏览器抓取页面(url, { profilePath: options.browserProfile, timeoutMs: options.timeoutMs });
  } catch (httpError) {
    if (!config.browser_fallback) throw httpError;
    try {
      return await 浏览器抓取页面(url, { profilePath: options.browserProfile, timeoutMs: options.timeoutMs });
    } catch (browserError) {
      throw new Error(`HTTP：${httpError.message}；浏览器：${browserError.message}`);
    }
  }
}

async function 采集平台(config, options = {}) {
  const startedAt = new Date().toISOString();
  const maxPages = Number(options.maxPages || config.max_pages || 80);
  const queue = [...config.entry_urls];
  const queued = new Set(queue);
  const visited = new Set();
  const previous = await 读取快照索引(fs, path.join(根目录, "snapshots", `${config.id}.json`));
  const currentSnapshots = {};
  const pages = [];
  const results = [];
  let crawlFailed = false;

  while (queue.length > 0 && visited.size < maxPages) {
    const url = queue.shift();
    if (visited.has(url)) continue;
    visited.add(url);
    try {
      const response = await 抓取单页(url, config, { timeoutMs: options.timeoutMs || 15000, browserProfile: options.browserProfile });
      const finalUrl = response.finalUrl || url;
      if (!config.allowed_hosts.includes(new URL(finalUrl).hostname)) throw new Error("最终地址不在官方域名白名单内");
      const content = 提取正文(response.html);
      if (!content) throw new Error("页面正文为空");
      const page = {
        platform: config.id,
        title: 提取标题(response.html, finalUrl),
        url: finalUrl,
        fetched_at: new Date().toISOString(),
        content_hash: 计算内容哈希(content),
        content,
        fetch_method: response.fetch_method,
        status: "active",
      };
      const old = previous[finalUrl];
      const comparison = 比较页面快照(old, page);
      currentSnapshots[finalUrl] = { ...page, content: undefined, status: "active" };
      pages.push({ ...page, theme: 分类页面({ url: finalUrl, title: page.title, 规则: config.rules }) });
      results.push({ status: comparison.status, url: finalUrl, title: page.title });
      for (const link of 发现链接(finalUrl, response.html, config.allowed_hosts)) {
        if (!queued.has(link) && !visited.has(link) && queue.length + visited.size < maxPages) {
          queued.add(link);
          queue.push(link);
        }
      }
    } catch (error) {
      crawlFailed = true;
      results.push({ status: "failed", url, error: error.message });
    }
  }

  if (!crawlFailed && visited.size > 0) {
    for (const oldUrl of Object.keys(previous)) {
      if (!currentSnapshots[oldUrl]) results.push({ status: "removed", url: oldUrl });
    }
  }

  const outputDirectory = path.join(根目录, "output", config.id);
  const reportDirectory = path.join(根目录, "reports");
  if (!options.dryRun) {
    await fs.mkdir(outputDirectory, { recursive: true });
    await fs.mkdir(reportDirectory, { recursive: true });
    const byTheme = new Map();
    for (const page of pages) {
      if (!byTheme.has(page.theme)) byTheme.set(page.theme, []);
      byTheme.get(page.theme).push(page);
    }
    for (const [theme, themePages] of byTheme) {
      await fs.writeFile(path.join(outputDirectory, `${安全文件名(theme)}.md`), 生成主题文档(theme, themePages), "utf8");
    }
    await fs.writeFile(path.join(outputDirectory, "index.md"), 生成平台索引(config, pages), "utf8");
    await fs.writeFile(path.join(outputDirectory, "sources.json"), `${JSON.stringify(生成来源清单(config.name, pages), null, 2)}\n`, "utf8");
    await 写入快照索引(fs, path.join(根目录, "snapshots", `${config.id}.json`), currentSnapshots);
    const finishedAt = new Date().toISOString();
    await fs.writeFile(path.join(reportDirectory, `${new Date().toISOString().slice(0, 10)}-${config.id}.md`), 生成变更报告(config.name, { startedAt, finishedAt, results }), "utf8");
  }

  return { platform: config.name, pages: pages.length, attempted: visited.size, failed: results.filter((item) => item.status === "failed").length, results, dryRun: Boolean(options.dryRun) };
}

module.exports = { 采集平台, 提取标题, 安全文件名 };
