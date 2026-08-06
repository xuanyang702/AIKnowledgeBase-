#!/usr/bin/env node

/**
 * 批量导入 platform-api-drafts 中的官方 API 指南。
 *
 * 默认导入编号 01-50，脚本可重复执行：已存在的平台会跳过，新增文档
 * 仍然走系统现有的清洗、语义切分和 FTS5 重建流程。
 */
const fs = require("node:fs/promises");
const path = require("node:path");

const { 初始化数据库 } = require("../src/db/init");
const {
  获取数据库实例,
  查询多条,
  关闭数据库实例,
} = require("../src/db/sqlite");
const { 处理上传文档 } = require("../src/services/document.service");
const { 清洗文本 } = require("../src/utils/text-cleaner");

const 指南目录 = path.resolve(
  __dirname,
  "../../specs/002-lightweight-kb-system/platform-api-drafts",
);
const 默认上限 = 50;

function 规范化名称(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[`'"“”‘’：:、，,。./\\()（）\[\]{}\-_/\s]+/g, "")
    .replace(/api调用步骤草稿|api调用指南|api/g, "");
}

function 提取平台名称(rawText, fileName) {
  const 匹配结果 = String(rawText || "").match(/平台名称\s*[：:]\s*(.+)/);
  if (匹配结果?.[1]) {
    return 匹配结果[1].trim();
  }

  const 标题 = String(rawText || "").match(/^#\s+(.+)$/m)?.[1];
  return 标题?.trim() || path.basename(fileName, path.extname(fileName));
}

function 提取文档标题(rawText, platformName) {
  const 标题 = String(rawText || "").match(/^#\s+(.+)$/m)?.[1]?.trim();
  return 标题 || `${platformName} API 调用指南`;
}

function 提取官方来源(rawText) {
  const 来源 = String(rawText || "").match(/https?:\/\/[^\s)>]+/i)?.[0] || null;
  return 来源 ? 来源.replace(/[.,，。；;]+$/, "") : null;
}

function 解析参数(argv) {
  const 参数 = { limit: 默认上限, all: false, dryRun: false };
  for (const value of argv.slice(2)) {
    if (value === "--all") {
      参数.all = true;
      continue;
    }
    if (value === "--dry-run") {
      参数.dryRun = true;
      continue;
    }
    if (value.startsWith("--limit=")) {
      const limit = Number(value.slice("--limit=".length));
      if (!Number.isInteger(limit) || limit < 1) {
        throw new Error("--limit 必须是大于 0 的整数");
      }
      参数.limit = limit;
    }
  }
  return 参数;
}

async function 读取指南文件(limit, all) {
  const 文件名列表 = (await fs.readdir(指南目录))
    .filter((fileName) => /^\d{2,3}-.+\.md$/i.test(fileName))
    .sort((left, right) => left.localeCompare(right, "en", { numeric: true }));

  return (all ? 文件名列表 : 文件名列表.slice(0, limit)).map((fileName) => ({
    fileName,
    filePath: path.join(指南目录, fileName),
  }));
}

function 已有平台(平台名称, 文档列表) {
  const 目标名称 = 规范化名称(平台名称);
  if (!目标名称) {
    return undefined;
  }

  const 旧版平台别名 = new Set([
    "京东云灵境",
    "京东云灵境ai创作平台",
    "京东云灵境ai创作平台通用信息",
    "京东云灵境ai创作平台通用信息与调用",
  ]);

  return 文档列表.find((文档) => {
    const 现有平台名称 = 文档.raw_text?.match(/平台名称\s*[：:]\s*(.+)/)?.[1] || 文档.title;
    const 现有名称 = 规范化名称(现有平台名称);
    if (!现有名称) {
      return false;
    }

    // 不使用包含关系去重：同一厂商的不同产品（如 Bedrock Agents、Vertex
    // Agent Builder）应作为独立 API 文档入库，只有标准化名称完全相等时跳过。
    if (现有名称 === 目标名称) {
      return true;
    }

    // 兼容首批京东灵境文档的历史名称，避免幂等导入产生重复记录。
    return 旧版平台别名.has(现有名称) && 旧版平台别名.has(目标名称);
  });
}

async function 主程序() {
  const 参数 = 解析参数(process.argv);
  await 初始化数据库();
  const 数据库 = await 获取数据库实例();
  const 文档列表 = await 查询多条(
    数据库,
    "SELECT id, title, raw_text, file_name FROM documents",
  );
  const 管理员列表 = await 查询多条(
    数据库,
    "SELECT id FROM users WHERE username = ? LIMIT 1",
    ["admin"],
  );
  const 上传用户ID = 管理员列表[0]?.id;
  if (!上传用户ID) {
    throw new Error("未找到默认管理员用户，无法记录文档上传者");
  }
  const 指南列表 = await 读取指南文件(参数.limit, 参数.all);
  const 结果 = { selected: 指南列表.length, imported: [], skipped: [], failed: [] };

  for (const 指南 of 指南列表) {
    try {
      const 原始文本 = await fs.readFile(指南.filePath, "utf8");
      const 清洗后文本 = 清洗文本(原始文本);
      const 平台名称 = 提取平台名称(清洗后文本, 指南.fileName);
      const 已存在文档 = 已有平台(平台名称, 文档列表);
      const 编号 = Number(指南.fileName.match(/^\d+/)?.[0] || 0);
      const 是否人工核验 = 编号 > 0 && 编号 <= 65;

      if (已存在文档) {
        结果.skipped.push({ fileName: 指南.fileName, platform: 平台名称, documentId: 已存在文档.id });
        continue;
      }

      if (参数.dryRun) {
        结果.imported.push({ fileName: 指南.fileName, platform: 平台名称, dryRun: true });
        continue;
      }

      const 文档 = await 处理上传文档({
        title: 提取文档标题(清洗后文本, 平台名称),
        category_id: 2,
        upload_user_id: 上传用户ID,
        file: {
          originalname: 指南.fileName,
          path: 指南.filePath,
        },
        source_url: 提取官方来源(清洗后文本),
        source_status: "active",
        verification_status: 是否人工核验 ? "verified" : "pending_manual",
        corpus_tier: 是否人工核验 ? "verified" : "candidate",
      });
      文档列表.push(文档);
      结果.imported.push({
        fileName: 指南.fileName,
        platform: 平台名称,
        documentId: 文档.id,
        chunks: 文档.chunk_count,
      });
    } catch (error) {
      结果.failed.push({ fileName: 指南.fileName, error: error.message });
    }
  }

  console.log(JSON.stringify(结果, null, 2));
  if (结果.failed.length > 0) {
    process.exitCode = 1;
  }
}

主程序()
  .catch((error) => {
    console.error(`平台指南导入失败：${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await 关闭数据库实例();
  });
