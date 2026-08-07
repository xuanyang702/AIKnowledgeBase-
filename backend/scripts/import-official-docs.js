#!/usr/bin/env node

const fs = require("node:fs/promises");
const path = require("node:path");
const { 初始化数据库 } = require("../src/db/init");
const {
  获取数据库实例,
  查询单条,
  关闭数据库实例,
} = require("../src/db/sqlite");
const { 处理上传文档 } = require("../src/services/document.service");
const {
  确保上传目录存在,
  生成存储文件名,
  构造上传文件路径,
} = require("../src/services/document.service");

function 读取参数(argv) {
  const 配置 = [];
  for (const value of argv.slice(2)) {
    if (!value.startsWith("--file=")) {
      continue;
    }

    const filePath = path.resolve(value.slice("--file=".length));
    const sourceUrl = filePath.includes("京东")
      ? "https://docs.jdcloud.com/cn/lingjing/commoninfo"
      : "https://help.aliyun.com/zh/model-studio/qwen-api-reference/";
    配置.push({ filePath, sourceUrl });
  }

  if (配置.length === 0) {
    throw new Error("请使用 --file=/path/to/official-guide.md 指定至少一个官方文档");
  }

  return 配置;
}

async function 主程序() {
  const 配置列表 = 读取参数(process.argv);
  await 初始化数据库();
  const 数据库 = await 获取数据库实例();
  const 管理员 = await 查询单条(数据库, "SELECT id FROM users WHERE username = ?", ["admin"]);
  const 分类 = await 查询单条(数据库, "SELECT id FROM categories WHERE category_code = ?", ["api-integration"]);

  if (!管理员 || !分类) {
    throw new Error("数据库缺少默认管理员或接口接入分类");
  }

  const 结果 = [];
  确保上传目录存在();
  for (const 配置 of 配置列表) {
    const 原始文本 = await fs.readFile(配置.filePath, "utf8");
    const 文件名 = path.basename(配置.filePath);
    const 标题 = 文件名.includes("京东")
      ? "京东灵境云 API 官方调用文档"
      : "阿里云百炼千问 API 官方调用文档";
    const 存储文件名 = 生成存储文件名(文件名);
    const 存储文件路径 = 构造上传文件路径(存储文件名);
    await fs.copyFile(配置.filePath, 存储文件路径);
    const 已存在 = await 查询单条(
      数据库,
      "SELECT id, chunk_count FROM documents WHERE source_url = ? OR title = ? LIMIT 1",
      [配置.sourceUrl, 标题],
    );

    if (已存在) {
      await require("../src/db/sqlite").执行语句(
        数据库,
        "UPDATE documents SET file_path = ?, file_name = ?, updated_at = ? WHERE id = ?",
        [存储文件路径, 文件名, new Date().toISOString(), 已存在.id],
      );
      结果.push({ file: 文件名, status: "skipped", document_id: 已存在.id, chunks: 已存在.chunk_count });
      continue;
    }

    const 文档 = await 处理上传文档({
      title: 标题,
      category_id: 分类.id,
      upload_user_id: 管理员.id,
      file: { originalname: 文件名, path: 存储文件路径 },
      source_url: 配置.sourceUrl,
      source_status: "active",
      verification_status: "verified",
      corpus_tier: "verified",
    });
    结果.push({ file: 文件名, status: "imported", document_id: 文档.id, chunks: 文档.chunk_count, source_url: 配置.sourceUrl });
  }

  console.log(JSON.stringify(结果, null, 2));
}

主程序()
  .catch((error) => {
    console.error(`官方文档导入失败：${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await 关闭数据库实例();
  });
