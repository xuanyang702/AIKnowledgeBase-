#!/usr/bin/env node
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");
const { 初始化数据库 } = require("../src/db/init");
const { 获取数据库实例, 查询单条, 查询多条, 关闭数据库实例 } = require("../src/db/sqlite");
const { 处理上传文档, 替换文档内容 } = require("../src/services/document.service");
const { 加载平台配置, 列出平台配置 } = require("../../tools/doc-collector/src/platform-config");

const 输出根目录 = path.resolve(__dirname, "../../tools/doc-collector/output");
const 主题名称 = {
  index: "平台文档目录",
  authentication: "鉴权与密钥",
  quickstart: "快速开始",
  "api-reference": "API 参考",
  errors: "错误码与错误处理",
  sdk: "SDK 文档",
  uncategorized: "未分类官方页面",
};

function 解析参数(argv) {
  const platformArg = argv.slice(2).find((value) => value.startsWith("--platform="));
  if (platformArg) return [platformArg.slice("--platform=".length)];
  if (argv.includes("--all")) return 列出平台配置();
  throw new Error("请使用 --platform=<平台 ID> 或 --all");
}

function 计算哈希(text) {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex");
}

async function 读取主题文件(directory) {
  const names = (await fs.readdir(directory)).filter((name) => name.endsWith(".md"));
  return Promise.all(names.map(async (fileName) => ({ fileName, filePath: path.join(directory, fileName), text: await fs.readFile(path.join(directory, fileName), "utf8") })));
}

async function 导入平台(platformId, database, adminId, categoryId) {
  const config = 加载平台配置(platformId);
  const directory = path.join(输出根目录, platformId);
  const files = await 读取主题文件(directory);
  const result = { platform: config.name, imported: [], updated: [], skipped: [], failed: [] };

  for (const file of files) {
    const theme = path.basename(file.fileName, ".md");
    const title = `${config.name}：${主题名称[theme] || theme}`;
    const sourceUrl = config.entry_urls[0];
    const contentHash = 计算哈希(file.text);
    try {
      const existing = await 查询单条(database, "SELECT id, content_hash FROM documents WHERE title = ? AND source_url = ? LIMIT 1", [title, sourceUrl]);
      if (existing?.content_hash === contentHash) {
        result.skipped.push({ file: file.fileName, documentId: existing.id });
        continue;
      }
      const common = {
        title,
        category_id: categoryId,
        file_name: file.fileName,
        file_type: "md",
        file_path: file.filePath,
        raw_text: file.text,
        source_url: sourceUrl,
        source_status: "active",
        verification_status: "pending_manual",
        corpus_tier: "candidate",
        content_hash: contentHash,
        collected_at: new Date().toISOString(),
      };
      if (existing) {
        await 替换文档内容(existing.id, common);
        result.updated.push({ file: file.fileName, documentId: existing.id });
      } else {
        const document = await 处理上传文档({
          ...common,
          upload_user_id: adminId,
          file: { originalname: file.fileName, path: file.filePath },
        });
        result.imported.push({ file: file.fileName, documentId: document.id, chunks: document.chunk_count });
      }
    } catch (error) {
      result.failed.push({ file: file.fileName, error: error.message });
    }
  }
  return result;
}

async function 主程序() {
  const platformIds = 解析参数(process.argv);
  await 初始化数据库();
  const database = await 获取数据库实例();
  const admin = await 查询单条(database, "SELECT id FROM users WHERE username = ? LIMIT 1", ["admin"]);
  const category = await 查询单条(database, "SELECT id FROM categories WHERE category_code = ? LIMIT 1", ["api-integration"]);
  if (!admin || !category) throw new Error("数据库缺少默认管理员或接口接入分类");
  const results = [];
  for (const platformId of platformIds) {
    try {
      results.push(await 导入平台(platformId, database, admin.id, category.id));
    } catch (error) {
      results.push({ platform: platformId, failed: [{ error: error.message }] });
    }
  }
  console.log(JSON.stringify(results, null, 2));
  if (results.some((item) => item.failed?.length)) process.exitCode = 1;
}

if (require.main === module) {
  主程序().catch((error) => {
    console.error(`采集文档导入失败：${error.message}`);
    process.exitCode = 1;
  }).finally(() => 关闭数据库实例());
}

module.exports = { 解析参数, 计算哈希 };
