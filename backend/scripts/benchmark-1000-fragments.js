const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");

const 临时目录 = fs.mkdtempSync(path.join(os.tmpdir(), "ai-kb-benchmark-"));
process.env.DB_PATH = path.join(临时目录, "benchmark.db");
process.env.AI_KB_ALLOW_MOCK_EMBEDDING = "true";

const { 初始化数据库结构, 初始化默认分类 } = require("../src/db/init-schema");
const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
} = require("../src/db/sqlite");
const 文档模型 = require("../src/models/document.model");
const 片段模型 = require("../src/models/fragment.model");
const 检索服务 = require("../src/services/search.service");

async function 写入基础数据() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);
  await 初始化默认分类(数据库);

  const 当前时间 = new Date().toISOString();
  const 用户写入结果 = await 执行语句(
    数据库,
    `INSERT INTO users (
      username,
      password_hash,
      display_name,
      status,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    ["benchmark-user", "mock-hash", "性能测试用户", "active", 当前时间, 当前时间],
  );

  const 分类 = await 查询单条(
    数据库,
    "SELECT id FROM categories WHERE category_code = ?",
    ["api-integration"],
  );

  const 文档 = await 文档模型.createDocument({
    title: "1000 条片段性能测试文档",
    file_name: "benchmark.md",
    file_type: "md",
    file_path: "/benchmark/benchmark.md",
    category_id: 分类.id,
    upload_user_id: 用户写入结果.lastID,
    raw_text: "性能测试数据",
    process_status: "processed",
    chunk_count: 1000,
  });

  const 片段草稿列表 = Array.from({ length: 1000 }, (_, 索引) => ({
    document_id: 文档.id,
    category_id: 分类.id,
    chunk_index: 索引 + 1,
    chunk_title: `接口接入测试片段 ${索引 + 1}`,
    chunk_text: `灵境云 API 调用测试内容 ${索引 + 1}。包含 AccessKey 鉴权、请求参数、错误码 AUTH_401 和 submitTask 接口说明。`,
    keyword_hint: "灵境云,API,AccessKey,AUTH_401,submitTask",
    source_path: `性能测试 / 第 ${索引 + 1} 段`,
    vector_status: "pending",
  }));

  await 片段模型.batchCreateFragments(片段草稿列表);

  return {
    categoryId: 分类.id,
    userId: 用户写入结果.lastID,
  };
}

async function 计时(label, fn) {
  const 开始时间 = Date.now();
  const 结果 = await fn();
  const 耗时 = Date.now() - 开始时间;
  console.log(`${label}：${耗时} ms，命中 ${结果.total} 条`);
  return 耗时;
}

async function main() {
  try {
    const { categoryId, userId } = await 写入基础数据();

    await 计时("构建全文索引", () => 检索服务.确保全文检索索引已就绪().then(() => ({ total: 1000 })));
    await 计时("构建向量索引", () => 检索服务.确保检索向量索引已就绪().then(() => ({ total: 1000 })));

    const 全文耗时 = await 计时("全文检索", () => 检索服务.ftsSearch({
      query_text: "AUTH_401 接口鉴权失败怎么办",
      category_id: categoryId,
      page: 1,
      page_size: 10,
      user_id: userId,
    }));

    const 混合耗时 = await 计时("混合检索", () => 检索服务.hybridSearch({
      query_text: "灵境云 api 怎么调用",
      category_id: categoryId,
      page: 1,
      page_size: 10,
      user_id: userId,
    }));

    const 是否达标 = 全文耗时 <= 3000 && 混合耗时 <= 3000;
    console.log(`性能目标：${是否达标 ? "达标" : "未达标"}（目标：单次检索不超过 3000 ms）`);

    if (!是否达标) {
      process.exitCode = 1;
    }
  } finally {
    await 关闭数据库实例();
    fs.rmSync(临时目录, { recursive: true, force: true });
  }
}

main().catch((错误) => {
  console.error(`性能验证失败：${错误.message}`);
  process.exitCode = 1;
});
