const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");

const 临时目录 = fs.mkdtempSync(path.join(os.tmpdir(), "ai-knowledge-migration-"));
const 测试数据库路径 = path.join(临时目录, "migration.db");

process.env.DB_PATH = 测试数据库路径;
process.env.AI_KB_ALLOW_MOCK_EMBEDDING = "true";

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
} = require("../../src/db/sqlite");
const { 初始化数据库 } = require("../../src/db/init");

test("已有数据上再次初始化会保留旧数据，并且新表仍在", async () => {
  await 初始化数据库();
  const 数据库 = await 获取数据库实例();
  const 管理员 = await 查询单条(
    数据库,
    "SELECT id FROM users WHERE username = ?",
    ["admin"],
  );
  const 分类 = await 查询单条(
    数据库,
    "SELECT id FROM categories WHERE category_code = ?",
    ["model-info"],
  );
  const 当前时间 = new Date().toISOString();

  await 执行语句(
    数据库,
    `INSERT INTO users (
      username, password_hash, display_name, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    ["old-learner", "not-a-real-hash", "旧学员", "active", 当前时间, 当前时间],
  );
  await 执行语句(
    数据库,
    `INSERT INTO documents (
      title, file_name, file_type, file_path, category_id, upload_user_id, raw_text,
      process_status, chunk_count, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      "迁移前就存在的资料",
      "old.md",
      "md",
      "/uploads/old.md",
      分类.id,
      管理员.id,
      "这段原文在再次初始化后仍应保留",
      "processed",
      1,
      当前时间,
      当前时间,
    ],
  );

  await 初始化数据库();

  const 旧学员 = await 查询单条(
    数据库,
    "SELECT display_name FROM users WHERE username = ?",
    ["old-learner"],
  );
  const 旧文档 = await 查询单条(
    数据库,
    "SELECT raw_text FROM documents WHERE title = ?",
    ["迁移前就存在的资料"],
  );
  const 教程表 = await 查询单条(
    数据库,
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
    ["tutorials"],
  );
  const 分类数量 = await 查询单条(
    数据库,
    "SELECT COUNT(*) AS total FROM categories",
  );

  assert.equal(旧学员.display_name, "旧学员");
  assert.equal(旧文档.raw_text, "这段原文在再次初始化后仍应保留");
  assert.equal(教程表.name, "tutorials");
  assert.equal(分类数量.total, 5);
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
