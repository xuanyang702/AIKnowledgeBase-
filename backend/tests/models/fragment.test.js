const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");

const 临时目录 = fs.mkdtempSync(
  path.join(os.tmpdir(), "ai-knowledge-fragment-model-"),
);
const 测试数据库路径 = path.join(临时目录, "fragment-model.db");

process.env.DB_PATH = 测试数据库路径;

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const 片段模型 = require("../../src/models/fragment.model");

async function 初始化测试数据库() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);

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
    [null, "片段分类", "fragment-category", 1, "active", 当前时间, 当前时间],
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
    ["fragment-user", "mock-hash", "片段用户", "active", 当前时间, 当前时间],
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
      "测试文档",
      "test.md",
      "md",
      "/uploads/test.md",
      分类写入结果.lastID,
      用户写入结果.lastID,
      "原始文档正文",
      "pending",
      null,
      0,
      当前时间,
      当前时间,
    ],
  );

  return {
    数据库,
    categoryId: 分类写入结果.lastID,
    documentId: 文档写入结果.lastID,
    userId: 用户写入结果.lastID,
  };
}

test("createFragment 应新增单条知识片段", async () => {
  const { categoryId, documentId } = await 初始化测试数据库();

  const 创建结果 = await 片段模型.createFragment({
    document_id: documentId,
    category_id: categoryId,
    chunk_index: 1,
    chunk_title: "片段标题一",
    chunk_text: "片段正文一",
    keyword_hint: "错误码",
    source_path: "第一章",
  });

  assert.equal(创建结果.document_id, documentId);
  assert.equal(创建结果.category_id, categoryId);
  assert.equal(创建结果.chunk_index, 1);
  assert.equal(创建结果.chunk_text, "片段正文一");
  assert.equal(创建结果.vector_status, "pending");
});

test("batchCreateFragments 应批量插入片段", async () => {
  const { categoryId, documentId } = await 初始化测试数据库();

  const 创建结果 = await 片段模型.batchCreateFragments([
    {
      document_id: documentId,
      category_id: categoryId,
      chunk_index: 1,
      chunk_title: "批量片段一",
      chunk_text: "批量正文一",
    },
    {
      document_id: documentId,
      category_id: categoryId,
      chunk_index: 2,
      chunk_title: "批量片段二",
      chunk_text: "批量正文二",
      vector_status: "success",
    },
  ]);

  assert.equal(创建结果.length, 2);
  assert.equal(创建结果[0].chunk_index, 1);
  assert.equal(创建结果[1].vector_status, "success");
});

test("getFragmentsByDocumentId 应返回文档所属全部片段", async () => {
  const { categoryId, documentId } = await 初始化测试数据库();

  await 片段模型.batchCreateFragments([
    {
      document_id: documentId,
      category_id: categoryId,
      chunk_index: 2,
      chunk_title: "片段二",
      chunk_text: "正文二",
    },
    {
      document_id: documentId,
      category_id: categoryId,
      chunk_index: 1,
      chunk_title: "片段一",
      chunk_text: "正文一",
    },
  ]);

  const 查询结果 = await 片段模型.getFragmentsByDocumentId(documentId);

  assert.equal(查询结果.length, 2);
  assert.deepEqual(
    查询结果.map((片段) => 片段.chunk_index),
    [1, 2],
  );
});

test("updateFragment 应更新单条知识片段", async () => {
  const { categoryId, documentId } = await 初始化测试数据库();

  const 创建结果 = await 片段模型.createFragment({
    document_id: documentId,
    category_id: categoryId,
    chunk_index: 1,
    chunk_title: "更新前标题",
    chunk_text: "更新前正文",
    keyword_hint: "旧关键词",
  });

  const 更新结果 = await 片段模型.updateFragment(创建结果.id, {
    chunk_title: "更新后标题",
    chunk_text: "更新后正文",
    keyword_hint: "新关键词",
    vector_status: "ready",
  });

  assert.equal(更新结果.id, 创建结果.id);
  assert.equal(更新结果.chunk_title, "更新后标题");
  assert.equal(更新结果.chunk_text, "更新后正文");
  assert.equal(更新结果.keyword_hint, "新关键词");
  assert.equal(更新结果.vector_status, "ready");
});

test("deleteFragmentById 应删除单条知识片段", async () => {
  const { categoryId, documentId } = await 初始化测试数据库();

  const 创建结果 = await 片段模型.createFragment({
    document_id: documentId,
    category_id: categoryId,
    chunk_index: 1,
    chunk_text: "待删除正文",
  });

  const 删除结果 = await 片段模型.deleteFragmentById(创建结果.id);
  const 剩余片段 = await 片段模型.getFragmentsByDocumentId(documentId);

  assert.equal(删除结果, true);
  assert.equal(剩余片段.length, 0);
});

test("deleteFragmentsByDocumentId 应删除文档关联全部片段", async () => {
  const { categoryId, documentId } = await 初始化测试数据库();

  await 片段模型.batchCreateFragments([
    {
      document_id: documentId,
      category_id: categoryId,
      chunk_index: 1,
      chunk_text: "正文一",
    },
    {
      document_id: documentId,
      category_id: categoryId,
      chunk_index: 2,
      chunk_text: "正文二",
    },
  ]);

  const 删除数量 = await 片段模型.deleteFragmentsByDocumentId(documentId);
  const 剩余片段 = await 片段模型.getFragmentsByDocumentId(documentId);

  assert.equal(删除数量, 2);
  assert.equal(剩余片段.length, 0);
});

test("listFragments 应支持分页检索片段数据", async () => {
  const { 数据库, categoryId, documentId, userId } = await 初始化测试数据库();
  const 当前时间 = new Date().toISOString();
  const 第二文档 = await 执行语句(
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
      "第二测试文档",
      "test-2.md",
      "md",
      "/uploads/test-2.md",
      categoryId,
      userId,
      "第二文档正文",
      "pending",
      null,
      0,
      当前时间,
      当前时间,
    ],
  );

  await 片段模型.batchCreateFragments([
    {
      document_id: documentId,
      category_id: categoryId,
      chunk_index: 1,
      chunk_text: "文档一片段一",
    },
    {
      document_id: documentId,
      category_id: categoryId,
      chunk_index: 2,
      chunk_text: "文档一片段二",
    },
    {
      document_id: 第二文档.lastID,
      category_id: categoryId,
      chunk_index: 1,
      chunk_text: "文档二片段一",
    },
  ]);

  const 分页结果 = await 片段模型.listFragments({
    page: 2,
    pageSize: 1,
    document_id: documentId,
  });

  assert.equal(分页结果.total, 2);
  assert.equal(分页结果.page, 2);
  assert.equal(分页结果.pageSize, 1);
  assert.equal(分页结果.list.length, 1);
  assert.equal(分页结果.list[0].chunk_text, "文档一片段二");
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
