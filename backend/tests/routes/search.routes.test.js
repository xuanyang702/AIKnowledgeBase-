const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const 临时目录 = fs.mkdtempSync(
  path.join(os.tmpdir(), "ai-knowledge-search-routes-"),
);
const 测试数据库路径 = path.join(临时目录, "search-routes.db");

process.env.DB_PATH = 测试数据库路径;
process.env.JWT_SECRET = "search-route-secret";
process.env.JWT_EXPIRES_IN = "2h";
process.env.AI_KB_ALLOW_MOCK_EMBEDDING = "true";

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const userRoutes = require("../../src/routes/user.routes");
const searchRoutes = require("../../src/routes/search.routes");
const searchLogRoutes = require("../../src/routes/search-log.routes");

async function 初始化测试数据库() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);
  await 执行语句(数据库, "DELETE FROM search_logs");
  await 执行语句(数据库, "DELETE FROM knowledge_chunks");
  await 执行语句(数据库, "DELETE FROM documents");
  await 执行语句(数据库, "DELETE FROM user_roles");
  await 执行语句(数据库, "DELETE FROM roles");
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
    [null, "检索接口分类", "search-route-category", 1, "active", 当前时间, 当前时间],
  );

  return {
    数据库,
    categoryId: 分类写入结果.lastID,
  };
}

async function 发送请求(server, { method, pathName, body, token }) {
  const address = server.address();
  const url = `http://127.0.0.1:${address.port}${pathName}`;
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  return {
    status: response.status,
    body: await response.json(),
  };
}

async function 创建测试服务() {
  const app = express();
  app.use(express.json());
  app.use("/api/users", userRoutes);
  app.use("/api/search", searchRoutes);
  app.use("/api/search-logs", searchLogRoutes);

  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });
}

async function 注册并登录(server, { username, displayName, roleKey }) {
  await 发送请求(server, {
    method: "POST",
    pathName: "/api/users/register",
    body: {
      username,
      password: "123456",
      display_name: displayName,
    },
  });

  if (roleKey && roleKey !== "consumer") {
    const 数据库 = await 获取数据库实例();
    const 用户记录 = await 查询单条(
      数据库,
      "SELECT id FROM users WHERE username = ?",
      [username],
    );
    const 当前时间 = new Date().toISOString();
    const 角色写入结果 = await 执行语句(
      数据库,
      "INSERT INTO roles (role_key, role_name, created_at) VALUES (?, ?, ?)",
      [
        roleKey,
        roleKey === "admin" ? "系统管理员" : "知识维护人员",
        当前时间,
      ],
    );
    await 执行语句(
      数据库,
      "DELETE FROM user_roles WHERE user_id = ?",
      [用户记录.id],
    );
    await 执行语句(
      数据库,
      "INSERT INTO user_roles (user_id, role_id, created_at) VALUES (?, ?, ?)",
      [用户记录.id, 角色写入结果.lastID, 当前时间],
    );
  }

  const 登录结果 = await 发送请求(server, {
    method: "POST",
    pathName: "/api/users/login",
    body: {
      username,
      password: "123456",
    },
  });

  return 登录结果.body.data.token;
}

async function 创建测试文档({
  title,
  fileName,
  categoryId,
  userId,
}) {
  const 数据库 = await 获取数据库实例();
  const 当前时间 = new Date().toISOString();
  const 写入结果 = await 执行语句(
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
      title,
      fileName,
      "md",
      `/uploads/${fileName}`,
      categoryId,
      userId,
      `${title} 原始正文`,
      "processed",
      null,
      0,
      当前时间,
      当前时间,
    ],
  );

  return 写入结果.lastID;
}

async function 创建测试片段({
  documentId,
  categoryId,
  chunkIndex,
  chunkTitle,
  chunkText,
  keywordHint,
  updatedAt,
}) {
  const 数据库 = await 获取数据库实例();
  const 时间 = updatedAt || new Date().toISOString();
  const 写入结果 = await 执行语句(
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
      documentId,
      categoryId,
      chunkIndex,
      chunkTitle,
      chunkText,
      keywordHint ?? null,
      `第${chunkIndex + 1}段`,
      "success",
      时间,
      时间,
    ],
  );

  return 写入结果.lastID;
}

test("混合检索接口应按术语命中优先并写入检索日志", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-admin",
      displayName: "检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const 文档一 = await 创建测试文档({
      title: "鉴权排障手册",
      fileName: "auth-guide.md",
      categoryId,
      userId,
    });
    const 文档二 = await 创建测试文档({
      title: "通用排障说明",
      fileName: "general-guide.md",
      categoryId,
      userId,
    });

    const 精确命中片段ID = await 创建测试片段({
      documentId: 文档一,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "错误码 AUTH_401 处理",
      chunkText: "当接口返回 AUTH_401 时，需要检查令牌是否过期并重新登录。",
      keywordHint: "AUTH_401,令牌过期,鉴权",
      updatedAt: "2026-05-21T10:00:00.000Z",
    });
    await 创建测试片段({
      documentId: 文档二,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "访问控制说明",
      chunkText: "当用户无法访问资源时，可以先核对权限配置和接口路径。",
      keywordHint: "权限,访问控制",
      updatedAt: "2026-05-21T11:00:00.000Z",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search",
      token: adminToken,
      body: {
        query_text: "AUTH_401 怎么处理",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.message, "混合检索成功");
    assert.equal(检索结果.body.data.search_mode, "hybrid");
    assert.equal(检索结果.body.data.list.length, 2);
    assert.equal(检索结果.body.data.list[0].id, 精确命中片段ID);
    assert.equal(检索结果.body.data.list[0].term_hit, true);
    assert.equal(检索结果.body.data.list[0].document_title, "鉴权排障手册");

    const 日志列表结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/search-logs?page=1&page_size=10&search_mode=hybrid",
      token: adminToken,
    });

    assert.equal(日志列表结果.status, 200);
    assert.equal(日志列表结果.body.data.total, 1);
    assert.equal(日志列表结果.body.data.list[0].query_text, "AUTH_401 怎么处理");
    assert.equal(日志列表结果.body.data.list[0].top_chunk_id, 精确命中片段ID);
  } finally {
    server.close();
  }
});

test("consumer 应可查询自己的检索日志，maintainer 无权限删除，admin 应可删除检索日志", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-log-admin",
      displayName: "检索日志管理员",
      roleKey: "admin",
    });
    const consumerToken = await 注册并登录(server, {
      username: "search-log-consumer",
      displayName: "检索日志普通用户",
      roleKey: "consumer",
    });
    const maintainerToken = await 注册并登录(server, {
      username: "search-log-maintainer",
      displayName: "检索日志维护人员",
      roleKey: "maintainer",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;
    const 文档ID = await 创建测试文档({
      title: "日志来源文档",
      fileName: "log-source.md",
      categoryId,
      userId,
    });
    const 片段ID = await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "日志来源片段",
      chunkText: "日志接口测试正文",
      keywordHint: "日志",
    });

    await 发送请求(server, {
      method: "POST",
      pathName: "/api/search",
      token: consumerToken,
      body: {
        query_text: "日志接口测试",
        category_id: categoryId,
      },
    });

    const 列表结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/search-logs/mine?page=1&page_size=10",
      token: consumerToken,
    });

    assert.equal(列表结果.status, 200);
    assert.equal(列表结果.body.data.total, 1);
    assert.equal(列表结果.body.data.list[0].top_chunk_id, 片段ID);

    const 日志ID = 列表结果.body.data.list[0].id;

    const 无权限删除结果 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/search-logs/${日志ID}`,
      token: maintainerToken,
    });
    const 管理员删除结果 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/search-logs/${日志ID}`,
      token: adminToken,
    });

    assert.equal(无权限删除结果.status, 403);
    assert.equal(管理员删除结果.status, 200);
    assert.equal(管理员删除结果.body.message, "删除检索日志成功");
  } finally {
    server.close();
  }
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
