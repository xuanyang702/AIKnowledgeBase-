const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");

const 临时目录 = fs.mkdtempSync(
  path.join(os.tmpdir(), "ai-knowledge-search-log-model-"),
);
const 测试数据库路径 = path.join(临时目录, "search-log-model.db");

process.env.DB_PATH = 测试数据库路径;

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const 日志模型 = require("../../src/models/search-log.model");

async function 初始化测试数据库() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);

  await 执行语句(数据库, "DELETE FROM search_logs");
  await 执行语句(数据库, "DELETE FROM knowledge_chunks");
  await 执行语句(数据库, "DELETE FROM documents");
  await 执行语句(数据库, "DELETE FROM categories");
  await 执行语句(数据库, "DELETE FROM users");

  const 当前时间 = new Date().toISOString();
  const 分类写入结果 = await 执行语句(
    数据库,
    `INSERT INTO categories (
      parent_id,
      category_name,
      category_code,
      sort_order,
      status,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [null, "日志分类", "search-log-category", 1, "active", 当前时间, 当前时间],
  );
  const 用户一写入结果 = await 执行语句(
    数据库,
    `INSERT INTO users (
      username,
      password_hash,
      display_name,
      status,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    ["search-user-1", "mock-hash", "检索用户一", "active", 当前时间, 当前时间],
  );
  const 用户二写入结果 = await 执行语句(
    数据库,
    `INSERT INTO users (
      username,
      password_hash,
      display_name,
      status,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    ["search-user-2", "mock-hash", "检索用户二", "active", 当前时间, 当前时间],
  );
  const 文档写入结果 = await 执行语句(
    数据库,
    `INSERT INTO documents (
      title,
      file_name,
      file_type,
      file_path,
      category_id,
      upload_user_id,
      raw_text,
      process_status,
      process_message,
      chunk_count,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      "日志测试文档",
      "search-log.md",
      "md",
      "/uploads/search-log.md",
      分类写入结果.lastID,
      用户一写入结果.lastID,
      "原始文档正文",
      "pending",
      null,
      0,
      当前时间,
      当前时间,
    ],
  );
  const 片段写入结果 = await 执行语句(
    数据库,
    `INSERT INTO knowledge_chunks (
      document_id,
      category_id,
      chunk_index,
      chunk_title,
      chunk_text,
      keyword_hint,
      source_path,
      vector_status,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      文档写入结果.lastID,
      分类写入结果.lastID,
      1,
      "日志片段",
      "日志片段正文",
      "接口",
      "第一章",
      "pending",
      当前时间,
      当前时间,
    ],
  );

  return {
    数据库,
    categoryId: 分类写入结果.lastID,
    userId1: 用户一写入结果.lastID,
    userId2: 用户二写入结果.lastID,
    topChunkId: 片段写入结果.lastID,
  };
}

test("createSearchLog 与 getSearchLogById 应创建并查询检索日志", async () => {
  const { categoryId, userId1, topChunkId } = await 初始化测试数据库();

  const 创建结果 = await 日志模型.createSearchLog({
    user_id: userId1,
    query_text: "鉴权错误码",
    search_mode: "hybrid",
    category_id: categoryId,
    result_count: 3,
    latency_ms: 120,
    top_chunk_id: topChunkId,
  });

  const 查询结果 = await 日志模型.getSearchLogById(创建结果.id);

  assert.equal(创建结果.query_text, "鉴权错误码");
  assert.equal(创建结果.search_mode, "hybrid");
  assert.equal(查询结果.result_count, 3);
  assert.equal(查询结果.top_chunk_id, topChunkId);
});

test("listSearchLogs 应支持分页并按用户和时间范围筛选", async () => {
  const { userId1, userId2 } = await 初始化测试数据库();

  await 日志模型.createSearchLog({
    user_id: userId1,
    query_text: "模型调用",
    search_mode: "fts",
    result_count: 1,
    latency_ms: 50,
  });
  await 日志模型.createSearchLog({
    user_id: userId2,
    query_text: "向量检索",
    search_mode: "vector",
    result_count: 2,
    latency_ms: 80,
  });
  await 日志模型.createSearchLog({
    user_id: userId1,
    query_text: "混合排序",
    search_mode: "hybrid",
    result_count: 4,
    latency_ms: 110,
  });

  const 当前时间 = new Date().toISOString();
  const 分页结果 = await 日志模型.listSearchLogs({
    page: 1,
    pageSize: 5,
    user_id: userId1,
    start_time: "2000-01-01T00:00:00.000Z",
    end_time: 当前时间,
  });

  assert.equal(分页结果.total, 2);
  assert.equal(分页结果.list.length, 2);
  assert.deepEqual(
    分页结果.list.map((日志) => 日志.user_id),
    [userId1, userId1],
  );
});

test("countSearchLogs 应支持统计总次数和用户检索次数", async () => {
  const { userId1, userId2 } = await 初始化测试数据库();

  await 日志模型.createSearchLog({
    user_id: userId1,
    query_text: "测试一",
    search_mode: "fts",
    result_count: 1,
    latency_ms: 40,
  });
  await 日志模型.createSearchLog({
    user_id: userId1,
    query_text: "测试二",
    search_mode: "vector",
    result_count: 2,
    latency_ms: 70,
  });
  await 日志模型.createSearchLog({
    user_id: userId2,
    query_text: "测试三",
    search_mode: "hybrid",
    result_count: 3,
    latency_ms: 90,
  });

  const 总次数 = await 日志模型.countSearchLogs();
  const 用户一次数 = await 日志模型.countSearchLogs({
    user_id: userId1,
  });

  assert.equal(总次数, 3);
  assert.equal(用户一次数, 2);
});

test("deleteSearchLog 应删除单条检索日志", async () => {
  const { userId1 } = await 初始化测试数据库();

  const 创建结果 = await 日志模型.createSearchLog({
    user_id: userId1,
    query_text: "待删除日志",
    search_mode: "fts",
    result_count: 1,
    latency_ms: 30,
  });

  const 删除结果 = await 日志模型.deleteSearchLog(创建结果.id);
  const 查询结果 = await 日志模型.getSearchLogById(创建结果.id);

  assert.equal(删除结果, true);
  assert.equal(查询结果, undefined);
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
