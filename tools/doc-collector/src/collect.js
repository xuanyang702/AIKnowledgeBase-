#!/usr/bin/env node
const { 加载平台配置, 列出平台配置 } = require("./platform-config");
const { 采集平台 } = require("./collector");

function 解析参数(argv) {
  const 参数 = { platform: null, all: false, dryRun: false, browserProfile: null, maxPages: null };
  for (const value of argv.slice(2)) {
    if (value === "--all") 参数.all = true;
    else if (value === "--dry-run") 参数.dryRun = true;
    else if (value.startsWith("--platform=")) 参数.platform = value.slice("--platform=".length);
    else if (value.startsWith("--browser-profile=")) 参数.browserProfile = value.slice("--browser-profile=".length);
    else if (value.startsWith("--max-pages=")) 参数.maxPages = Number(value.slice("--max-pages=".length));
  }
  if (!参数.all && !参数.platform) throw new Error("请使用 --platform=<平台 ID> 或 --all");
  return 参数;
}

async function 主程序() {
  const 参数 = 解析参数(process.argv);
  const ids = 参数.all ? 列出平台配置() : [参数.platform];
  const results = [];
  for (const id of ids) {
    try {
      results.push(await 采集平台(加载平台配置(id), 参数));
    } catch (error) {
      results.push({ platform: id, failed: 1, error: error.message });
    }
  }
  console.log(JSON.stringify(results, null, 2));
  if (results.some((item) => item.error || item.failed > 0)) process.exitCode = 1;
}

if (require.main === module) {
  主程序().catch((error) => {
    console.error(`文档采集失败：${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { 解析参数 };
