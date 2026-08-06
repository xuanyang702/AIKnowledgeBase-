const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");

const 临时目录 = fs.mkdtempSync(
  path.join(os.tmpdir(), "ai-knowledge-document-model-"),
);
const 测试数据库路径 = path.join(临时目录, "document-model.db");

process.env.DB_PATH = 测试数据库路径;

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const 文档模型 = require("../../src/models/document.model");

async function 初始化测试数据库() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);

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
    [null, "文档分类", "document-category", 1, "active", 当前时间, 当前时间],
  );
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
    ["document-user", "mock-hash", "文档用户", "active", 当前时间, 当前时间],
  );

  return {
    数据库,
    categoryId: 分类写入结果.lastID,
    userId: 用户写入结果.lastID,
  };
}

test("createDocument 与 getDocumentById 应创建并查询文档", async () => {
  const { categoryId, userId } = await 初始化测试数据库();

  const 创建结果 = await 文档模型.createDocument({
    title: "接口接入说明",
    file_name: "api-guide.md",
    file_type: "md",
    file_path: "/uploads/api-guide.md",
    category_id: categoryId,
    upload_user_id: userId,
    raw_text: "这里是文档内容",
  });

  const 查询结果 = await 文档模型.getDocumentById(创建结果.id);

  assert.equal(创建结果.process_status, "pending");
  assert.equal(查询结果.title, "接口接入说明");
  assert.equal(查询结果.chunk_count, 0);
});

test("createDocument 应保存来源地址、核验状态和语料层级", async () => {
  const { categoryId, userId } = await 初始化测试数据库();

  const 创建结果 = await 文档模型.createDocument({
    title: "官方 API 接入说明",
    file_name: "api-guide.md",
    file_type: "md",
    file_path: "/uploads/api-guide.md",
    category_id: categoryId,
    upload_user_id: userId,
    raw_text: "官方文档正文",
    source_url: "https://example.com/api-guide",
    source_status: "active",
    verification_status: "verified",
    corpus_tier: "verified",
    content_hash: "sha256:test",
  });

  assert.equal(创建结果.source_url, "https://example.com/api-guide");
  assert.equal(创建结果.verification_status, "verified");
  assert.equal(创建结果.corpus_tier, "verified");
  assert.equal(创建结果.content_hash, "sha256:test");
});

test("updateDocument 应更新文档信息、状态和处理进度", async () => {
  const { categoryId, userId } = await 初始化测试数据库();

  const 创建结果 = await 文档模型.createDocument({
    title: "原始文档",
    file_name: "origin.txt",
    file_type: "txt",
    file_path: "/uploads/origin.txt",
    category_id: categoryId,
    upload_user_id: userId,
    raw_text: "原始内容",
  });

  const 更新结果 = await 文档模型.updateDocument(创建结果.id, {
    title: "更新后文档",
    raw_text: "更新后内容",
    process_status: "processed",
    process_message: "处理完成",
    chunk_count: 6,
  });

  assert.equal(更新结果.title, "更新后文档");
  assert.equal(更新结果.raw_text, "更新后内容");
  assert.equal(更新结果.process_status, "processed");
  assert.equal(更新结果.process_message, "处理完成");
  assert.equal(更新结果.chunk_count, 6);
});

test("deleteDocument 应删除文档记录", async () => {
  const { categoryId, userId } = await 初始化测试数据库();

  const 创建结果 = await 文档模型.createDocument({
    title: "待删除文档",
    file_name: "delete.pdf",
    file_type: "pdf",
    file_path: "/uploads/delete.pdf",
    category_id: categoryId,
    upload_user_id: userId,
    raw_text: "待删除内容",
  });

  const 删除结果 = await 文档模型.deleteDocument(创建结果.id);
  const 查询结果 = await 文档模型.getDocumentById(创建结果.id);

  assert.equal(删除结果, true);
  assert.equal(查询结果, undefined);
});

test("listDocuments 应支持按分类和状态分页筛选", async () => {
  const { 数据库, categoryId, userId } = await 初始化测试数据库();
  const 当前时间 = new Date().toISOString();
  const 第二分类 = await 执行语句(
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
    [null, "第二分类", "second-category", 2, "active", 当前时间, 当前时间],
  );

  await 文档模型.createDocument({
    title: "文档一",
    file_name: "doc-1.md",
    file_type: "md",
    file_path: "/uploads/doc-1.md",
    category_id: categoryId,
    upload_user_id: userId,
    raw_text: "内容一",
    process_status: "pending",
  });
  await 文档模型.createDocument({
    title: "文档二",
    file_name: "doc-2.md",
    file_type: "md",
    file_path: "/uploads/doc-2.md",
    category_id: categoryId,
    upload_user_id: userId,
    raw_text: "内容二",
    process_status: "processed",
  });
  await 文档模型.createDocument({
    title: "文档三",
    file_name: "doc-3.md",
    file_type: "md",
    file_path: "/uploads/doc-3.md",
    category_id: 第二分类.lastID,
    upload_user_id: userId,
    raw_text: "内容三",
    process_status: "processed",
  });

  const 分页结果 = await 文档模型.listDocuments({
    page: 1,
    pageSize: 5,
    category_id: categoryId,
    process_status: "processed",
  });

  assert.equal(分页结果.total, 1);
  assert.equal(分页结果.list.length, 1);
  assert.equal(分页结果.list[0].title, "文档二");
});

test("countDocuments 应支持按条件统计文档数量", async () => {
  const { categoryId, userId } = await 初始化测试数据库();

  await 文档模型.createDocument({
    title: "统计文档一",
    file_name: "count-1.txt",
    file_type: "txt",
    file_path: "/uploads/count-1.txt",
    category_id: categoryId,
    upload_user_id: userId,
    raw_text: "统计内容一",
    process_status: "processed",
  });
  await 文档模型.createDocument({
    title: "统计文档二",
    file_name: "count-2.txt",
    file_type: "txt",
    file_path: "/uploads/count-2.txt",
    category_id: categoryId,
    upload_user_id: userId,
    raw_text: "统计内容二",
    process_status: "failed",
  });

  const 已处理数量 = await 文档模型.countDocuments({
    category_id: categoryId,
    process_status: "processed",
  });
  const 总数量 = await 文档模型.countDocuments({
    category_id: categoryId,
  });

  assert.equal(已处理数量, 1);
  assert.equal(总数量, 2);
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
