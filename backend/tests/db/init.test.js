const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");

const 临时目录 = fs.mkdtempSync(path.join(os.tmpdir(), "ai-knowledge-db-"));
const 测试数据库路径 = path.join(临时目录, "test.db");

process.env.DB_PATH = 测试数据库路径;

const {
  获取数据库实例,
  关闭数据库实例,
  查询单条,
  查询多条,
  执行语句,
} = require("../../src/db/sqlite");
const { 初始化数据库 } = require("../../src/db/init");
const { 加载向量扩展 } = require("../../src/db/init-vec");

test("数据库初始化后应创建核心表、检索表和默认分类", async () => {
  const 初始化结果 = await 初始化数据库();
  const 数据库 = await 获取数据库实例();

  const 表列表 = await 查询多条(
    数据库,
    `SELECT name
     FROM sqlite_master
     WHERE type IN ('table', 'view')
     ORDER BY name`,
  );
  const 分类统计 = await 查询单条(
    数据库,
    "SELECT COUNT(*) AS total FROM categories",
  );
  const 分类列表 = await 查询多条(
    数据库,
    "SELECT category_name, category_code FROM categories ORDER BY sort_order ASC",
  );

  const 已创建表名 = 表列表.map((项目) => 项目.name);

  assert.equal(fs.existsSync(测试数据库路径), true);
  assert.equal(分类统计.total, 5);
  assert.deepEqual(
    分类列表.map((项目) => 项目.category_name),
    ["模型说明", "接口接入", "鉴权配置", "错误处理", "开发者FAQ"],
  );
  assert.deepEqual(
    分类列表.map((项目) => 项目.category_code),
    [
      "model-info",
      "api-integration",
      "auth-config",
      "error-handling",
      "developer-faq",
    ],
  );
  assert.equal(初始化结果.分类数量, 5);
  assert.ok(初始化结果.向量扩展版本);

  for (const 必需表 of [
    "categories",
    "documents",
    "knowledge_chunk_vectors",
    "knowledge_chunks",
    "knowledge_chunks_fts",
    "roles",
    "search_logs",
    "user_roles",
    "users",
    "tutorials",
    "tutorial_steps",
    "tutorial_assets",
    "faqs",
    "learning_progress",
    "learning_positions",
    "content_operation_logs",
    "learning_content_fts",
  ]) {
    assert.ok(已创建表名.includes(必需表), `缺少表或虚拟表：${必需表}`);
  }
});

test("重复初始化不应重复插入默认分类", async () => {
  await 初始化数据库();
  const 数据库 = await 获取数据库实例();
  const 分类统计 = await 查询单条(
    数据库,
    "SELECT COUNT(*) AS total FROM categories",
  );

  assert.equal(分类统计.total, 5);
});

test("重复初始化不再覆盖已经修改的管理员密码", async () => {
  await 初始化数据库();
  const 数据库 = await 获取数据库实例();
  const 原记录 = await 查询单条(
    数据库,
    "SELECT id, password_hash FROM users WHERE username = ?",
    ["admin"],
  );

  assert.equal(await bcrypt.compare("admin123", 原记录.password_hash), true);

  const 新密码哈希 = await bcrypt.hash("changed-admin-password", 10);
  await 执行语句(
    数据库,
    "UPDATE users SET password_hash = ? WHERE id = ?",
    [新密码哈希, 原记录.id],
  );
  await 初始化数据库();

  const 再查 = await 查询单条(
    数据库,
    "SELECT password_hash FROM users WHERE username = ?",
    ["admin"],
  );
  assert.equal(await bcrypt.compare("changed-admin-password", 再查.password_hash), true);
  assert.equal(await bcrypt.compare("admin123", 再查.password_hash), false);
});

test("向量索引表在删除旧记录后应可继续写入新向量", async () => {
  await 初始化数据库();
  const 数据库 = await 获取数据库实例();
  await 加载向量扩展(数据库);

  await 执行语句(
    数据库,
    `INSERT INTO knowledge_chunk_vectors (chunk_id, embedding)
     VALUES (?, vec_f32(?))`,
    [1001, JSON.stringify(new Array(1024).fill(0.01))],
  );
  await 执行语句(
    数据库,
    "DELETE FROM knowledge_chunk_vectors WHERE chunk_id = ?",
    [1001],
  );

  await 执行语句(
    数据库,
    `INSERT INTO knowledge_chunk_vectors (chunk_id, embedding)
     VALUES (?, vec_f32(?))`,
    [1002, JSON.stringify(new Array(1024).fill(0.02))],
  );

  const 结果 = await 查询单条(
    数据库,
    "SELECT chunk_id FROM knowledge_chunk_vectors WHERE chunk_id = ?",
    [1002],
  );

  assert.equal(结果.chunk_id, 1002);
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
