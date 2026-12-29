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

test("再次初始化不会覆盖管理员改过的首次请求，但仍会同步旧的种子命令", async () => {
  await 初始化数据库();
  const 数据库 = await 获取数据库实例();
  const 原步骤 = await 查询单条(
    数据库,
    `SELECT tutorial_steps.id, tutorial_steps.code_text, tutorial_steps.summary
     FROM tutorial_steps
     INNER JOIN tutorials ON tutorials.id = tutorial_steps.tutorial_id
     WHERE tutorials.tutorial_key = ? AND tutorial_steps.step_key = ?`,
    ["deepseek-macos-first-call", "first-request"],
  );

  assert.match(原步骤.code_text, /export DEEPSEEK_API_KEY=/);
  assert.match(原步骤.code_text, /curl https:\/\/api\.deepseek\.com\/chat\/completions/);

  await 执行语句(
    数据库,
    "UPDATE tutorial_steps SET summary = ?, code_text = ?, detail_md = ? WHERE id = ?",
    ["管理员改过的简述", "echo admin-edited", "管理员改过的详细说明", 原步骤.id],
  );
  await 初始化数据库();

  const 改过后 = await 查询单条(
    数据库,
    "SELECT summary, code_text, detail_md FROM tutorial_steps WHERE id = ?",
    [原步骤.id],
  );
  assert.equal(改过后.summary, "管理员改过的简述");
  assert.equal(改过后.code_text, "echo admin-edited");
  assert.equal(改过后.detail_md, "管理员改过的详细说明");

  await 执行语句(
    数据库,
    `UPDATE tutorial_steps
     SET summary = ?, detail_md = ?, code_text = ?
     WHERE id = ?`,
    [
      "在终端里用 curl 调用 DeepSeek 的对话接口。下面的命令来自官方首次调用示例，执行前要先设置环境变量 DEEPSEEK_API_KEY。",
      `这条命令抄自 DeepSeek 官方文档《Your First API Call》。核对日期是 2026-12-09，来源地址是 https://api-docs.deepseek.com/ 。

在执行 curl 之前，先在同一个终端窗口设置环境变量。下面这一行是 macOS 终端的设置方法，不是接口参数：
export DEEPSEEK_API_KEY="这里换成你自己的密钥"

\${DEEPSEEK_API_KEY} 不是密钥本身，而是这个环境变量的名字。curl 执行时，终端会把它换成你刚才放进去的密钥。官方示例用的就是这种写法。不要把真实密钥写进命令文本、截图或这个网站。

这次核对到的官方内容：
- 接口地址：https://api.deepseek.com/chat/completions
- 鉴权：请求头 Authorization，值为 Bearer 加上你的密钥
- 模型名：deepseek-flash。同一页还列出 deepseek-v4-pro，首次调用示例使用 deepseek-flash
- 请求 JSON 字段：model、messages、thinking、reasoning_effort、stream。示例里 thinking.type 是 enabled，reasoning_effort 是 high，stream 是 false

调用可能产生费用，以你在 DeepSeek 平台上看到的规则为准。`,
      `curl https://api.deepseek.com/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer \${DEEPSEEK_API_KEY}" \\
  -d '{
        "model": "deepseek-flash",
        "messages": [
          {"role": "system", "content": "You are a helpful assistant."},
          {"role": "user", "content": "Hello!"}
        ],
        "thinking": {"type": "enabled"},
        "reasoning_effort": "high",
        "stream": false
      }'`,
      原步骤.id,
    ],
  );
  await 初始化数据库();

  const 同步后 = await 查询单条(
    数据库,
    "SELECT code_text FROM tutorial_steps WHERE id = ?",
    [原步骤.id],
  );
  assert.match(同步后.code_text, /export DEEPSEEK_API_KEY=/);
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
