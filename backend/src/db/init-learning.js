const { 执行语句, 查询单条, 查询多条 } = require("./sqlite");

/**
 * 创建教程、步骤、常见问题、进度和操作记录表。
 * 不修改 documents，也不给原始资料增加可见性字段。
 */
async function 初始化学习内容表(数据库) {
  await 执行语句(
    数据库,
    `CREATE TABLE IF NOT EXISTS tutorials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tutorial_key TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      platform TEXT NOT NULL DEFAULT 'deepseek',
      target_os TEXT NOT NULL DEFAULT 'macos',
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'withdrawn')),
      created_by INTEGER NOT NULL,
      updated_by INTEGER NULL,
      published_at TEXT NULL,
      withdrawn_at TEXT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(created_by) REFERENCES users(id)
    )`,
  );

  await 执行语句(
    数据库,
    `CREATE TABLE IF NOT EXISTS tutorial_steps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tutorial_id INTEGER NOT NULL,
      step_key TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      detail_md TEXT NOT NULL DEFAULT '',
      code_text TEXT NOT NULL DEFAULT '',
      code_is_placeholder INTEGER NOT NULL DEFAULT 0,
      source_document_id INTEGER NULL,
      source_url TEXT NULL,
      verified_at TEXT NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'withdrawn')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(tutorial_id, step_key),
      FOREIGN KEY(tutorial_id) REFERENCES tutorials(id),
      FOREIGN KEY(source_document_id) REFERENCES documents(id) ON DELETE SET NULL
    )`,
  );

  await 执行语句(
    数据库,
    `CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      faq_key TEXT NOT NULL UNIQUE,
      tutorial_id INTEGER NULL,
      step_id INTEGER NULL,
      title TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      summary TEXT NOT NULL DEFAULT '',
      detail_md TEXT NOT NULL DEFAULT '',
      code_text TEXT NOT NULL DEFAULT '',
      code_is_placeholder INTEGER NOT NULL DEFAULT 0,
      source_document_id INTEGER NULL,
      verified_at TEXT NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'withdrawn')),
      created_by INTEGER NOT NULL,
      updated_by INTEGER NULL,
      published_at TEXT NULL,
      withdrawn_at TEXT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(tutorial_id) REFERENCES tutorials(id),
      FOREIGN KEY(step_id) REFERENCES tutorial_steps(id),
      FOREIGN KEY(source_document_id) REFERENCES documents(id) ON DELETE SET NULL,
      FOREIGN KEY(created_by) REFERENCES users(id)
    )`,
  );

  await 执行语句(
    数据库,
    `CREATE TABLE IF NOT EXISTS tutorial_assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tutorial_id INTEGER NULL,
      step_id INTEGER NULL,
      faq_id INTEGER NULL,
      file_name TEXT NOT NULL,
      stored_name TEXT NOT NULL UNIQUE,
      mime_type TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      alt_text TEXT NULL,
      uploaded_by INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY(tutorial_id) REFERENCES tutorials(id),
      FOREIGN KEY(step_id) REFERENCES tutorial_steps(id),
      FOREIGN KEY(faq_id) REFERENCES faqs(id),
      FOREIGN KEY(uploaded_by) REFERENCES users(id)
    )`,
  );

  await 执行语句(
    数据库,
    `CREATE TABLE IF NOT EXISTS learning_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      tutorial_id INTEGER NOT NULL,
      step_key TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('not_started', 'completed', 'skipped')),
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, tutorial_id, step_key),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(tutorial_id) REFERENCES tutorials(id)
    )`,
  );

  await 执行语句(
    数据库,
    `CREATE TABLE IF NOT EXISTS learning_positions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      tutorial_id INTEGER NOT NULL,
      last_step_key TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, tutorial_id),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(tutorial_id) REFERENCES tutorials(id)
    )`,
  );

  await 执行语句(
    数据库,
    `CREATE TABLE IF NOT EXISTS content_operation_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      operator_id INTEGER NOT NULL,
      target_type TEXT NOT NULL,
      target_id INTEGER NOT NULL,
      action TEXT NOT NULL,
      from_status TEXT NULL,
      to_status TEXT NULL,
      note TEXT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY(operator_id) REFERENCES users(id)
    )`,
  );

  await 执行语句(
    数据库,
    "CREATE INDEX IF NOT EXISTS idx_tutorial_steps_order ON tutorial_steps(tutorial_id, sort_order)",
  );
  await 执行语句(
    数据库,
    "CREATE INDEX IF NOT EXISTS idx_faqs_order ON faqs(tutorial_id, sort_order)",
  );
  await 执行语句(
    数据库,
    "CREATE INDEX IF NOT EXISTS idx_learning_progress_user ON learning_progress(user_id, tutorial_id)",
  );

  await 确保步骤来源地址(数据库);
  await 初始化学习全文索引(数据库);
}

async function 确保步骤来源地址(数据库) {
  const 字段列表 = await 查询多条(数据库, "PRAGMA table_info(tutorial_steps)");
  const 已有来源地址 = 字段列表.some((字段) => 字段.name === "source_url");

  if (!已有来源地址) {
    await 执行语句(数据库, "ALTER TABLE tutorial_steps ADD COLUMN source_url TEXT NULL");
  }
}

/**
 * 已发布教程和常见问题单独建全文索引，不和原始资料的片段索引混用。
 * 优先使用 trigram，方便中文按字面检索；当前 SQLite 不支持时退回默认分词器。
 */
async function 初始化学习全文索引(数据库) {
  const 已存在 = await 查询单条(
    数据库,
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
    ["learning_content_fts"],
  );

  if (已存在) {
    return;
  }

  try {
    await 执行语句(
      数据库,
      `CREATE VIRTUAL TABLE learning_content_fts USING fts5(
        content_type UNINDEXED,
        content_id UNINDEXED,
        title,
        body,
        tokenize = 'trigram'
      )`,
    );
  } catch (error) {
    await 执行语句(
      数据库,
      `CREATE VIRTUAL TABLE learning_content_fts USING fts5(
        content_type UNINDEXED,
        content_id UNINDEXED,
        title,
        body
      )`,
    );
  }
}

module.exports = {
  初始化学习内容表,
  初始化学习全文索引,
};
