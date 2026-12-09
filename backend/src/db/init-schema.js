const {
  执行语句,
  查询单条,
  查询多条,
  执行事务,
} = require("./sqlite");
const { 初始化学习内容表 } = require("./init-learning");

const 默认分类列表 = [
  { 名称: "模型说明", 编码: "model-info", 排序: 1 },
  { 名称: "接口接入", 编码: "api-integration", 排序: 2 },
  { 名称: "鉴权配置", 编码: "auth-config", 排序: 3 },
  { 名称: "错误处理", 编码: "error-handling", 排序: 4 },
  { 名称: "开发者FAQ", 编码: "developer-faq", 排序: 5 },
];

async function 确保文档来源字段(数据库) {
  const 字段列表 = await 查询多条(数据库, "PRAGMA table_info(documents)");
  const 已有字段集合 = new Set(字段列表.map((字段) => 字段.name));
  const 新增字段列表 = [
    ["source_url", "TEXT NULL"],
    ["source_status", "TEXT NOT NULL DEFAULT 'unreviewed'"],
    ["verification_status", "TEXT NOT NULL DEFAULT 'pending_manual'"],
    ["corpus_tier", "TEXT NOT NULL DEFAULT 'candidate'"],
    ["content_hash", "TEXT NULL"],
    ["collected_at", "TEXT NULL"],
  ];

  for (const [字段名, 字段定义] of 新增字段列表) {
    if (!已有字段集合.has(字段名)) {
      await 执行语句(数据库, `ALTER TABLE documents ADD COLUMN ${字段名} ${字段定义}`);
    }
  }
}

async function 初始化数据库结构(数据库) {
  await 执行事务(数据库, async () => {
    await 执行语句(
      数据库,
      `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        display_name TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
    );

    await 执行语句(
      数据库,
      `CREATE TABLE IF NOT EXISTS roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        role_key TEXT NOT NULL UNIQUE,
        role_name TEXT NOT NULL,
        created_at TEXT NOT NULL
      )`,
    );

    await 执行语句(
      数据库,
      `CREATE TABLE IF NOT EXISTS user_roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        role_id INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE(user_id, role_id),
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(role_id) REFERENCES roles(id)
      )`,
    );

    await 执行语句(
      数据库,
      `CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        parent_id INTEGER NULL,
        category_name TEXT NOT NULL,
        category_code TEXT NOT NULL UNIQUE,
        sort_order INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'active',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY(parent_id) REFERENCES categories(id)
      )`,
    );

    await 执行语句(
      数据库,
      `CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        file_name TEXT NOT NULL,
        file_type TEXT NOT NULL,
        file_path TEXT NOT NULL,
        category_id INTEGER NOT NULL,
        upload_user_id INTEGER NOT NULL,
        raw_text TEXT NOT NULL,
        process_status TEXT NOT NULL DEFAULT 'pending',
        process_message TEXT NULL,
        chunk_count INTEGER NOT NULL DEFAULT 0,
        source_url TEXT NULL,
        source_status TEXT NOT NULL DEFAULT 'unreviewed',
        verification_status TEXT NOT NULL DEFAULT 'pending_manual',
        corpus_tier TEXT NOT NULL DEFAULT 'candidate',
        content_hash TEXT NULL,
        collected_at TEXT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY(category_id) REFERENCES categories(id),
        FOREIGN KEY(upload_user_id) REFERENCES users(id)
      )`,
    );

    await 确保文档来源字段(数据库);

    await 执行语句(
      数据库,
      `CREATE TABLE IF NOT EXISTS knowledge_chunks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        document_id INTEGER NOT NULL,
        category_id INTEGER NOT NULL,
        chunk_index INTEGER NOT NULL,
        chunk_title TEXT NULL,
        chunk_text TEXT NOT NULL,
        keyword_hint TEXT NULL,
        source_path TEXT NULL,
        vector_status TEXT NOT NULL DEFAULT 'pending',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        UNIQUE(document_id, chunk_index),
        FOREIGN KEY(document_id) REFERENCES documents(id),
        FOREIGN KEY(category_id) REFERENCES categories(id)
      )`,
    );

    await 执行语句(
      数据库,
      `CREATE TABLE IF NOT EXISTS search_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        query_text TEXT NOT NULL,
        search_mode TEXT NOT NULL,
        category_id INTEGER NULL,
        result_count INTEGER NOT NULL DEFAULT 0,
        latency_ms INTEGER NOT NULL,
        top_chunk_id INTEGER NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id),
        FOREIGN KEY(category_id) REFERENCES categories(id),
        FOREIGN KEY(top_chunk_id) REFERENCES knowledge_chunks(id)
      )`,
    );
  });

  await 初始化学习内容表(数据库);
}

async function 初始化默认分类(数据库) {
  const 当前时间 = new Date().toISOString();

  await 执行事务(数据库, async () => {
    for (const 分类 of 默认分类列表) {
      const 已存在分类 = await 查询单条(
        数据库,
        "SELECT id FROM categories WHERE category_code = ?",
        [分类.编码],
      );

      if (已存在分类) {
        continue;
      }

      await 执行语句(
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
        [
          null,
          分类.名称,
          分类.编码,
          分类.排序,
          "active",
          当前时间,
          当前时间,
        ],
      );
    }
  });
}

module.exports = {
  默认分类列表,
  初始化数据库结构,
  初始化默认分类,
  确保文档来源字段,
};
