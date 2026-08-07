const fs = require("node:fs");
const path = require("node:path");

const 平台目录 = path.resolve(__dirname, "../platforms");

function 读取配置文件(id) {
  const filePath = path.join(平台目录, `${id}.json`);
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function 校验平台配置(config) {
  if (!config?.id || !config?.name) throw new Error("平台配置缺少 id 或名称");
  if (!config.entry_urls?.length) throw new Error("平台配置缺少入口 URL");
  if (!config.allowed_hosts?.length) throw new Error("平台配置缺少官方域名白名单");
  for (const url of config.entry_urls) new URL(url);
  return config;
}

function 加载平台配置(id) {
  return 校验平台配置(读取配置文件(id));
}

function 列出平台配置() {
  return fs.readdirSync(平台目录).filter((name) => name.endsWith(".json")).map((name) => name.replace(/\.json$/, ""));
}

module.exports = { 加载平台配置, 列出平台配置, 校验平台配置 };
