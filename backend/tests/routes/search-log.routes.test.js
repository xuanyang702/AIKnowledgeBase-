const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const 临时目录 = fs.mkdtempSync(
  path.join(os.tmpdir(), "ai-knowledge-search-log-routes-"),
);
const 测试数据库路径 = path.join(临时目录, "search-log-routes.db");

process.env.DB_PATH = 测试数据库路径;
process.env.JWT_SECRET = "search-log-route-secret";
process.env.JWT_EXPIRES_IN = "2h";

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const userRoutes = require("../../src/routes/user.routes");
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
    [null, "检索日志分类", "search-log-route-category", 1, "active", 当前时间, 当前时间],
  );
  const 文档上传用户写入结果 = await 执行语句(
    数据库,
    `INSERT INTO users (
      username,
      password_hash,
      display_name,
      status,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    ["search-log-doc-owner", "mock-hash", "检索日志文档拥有者", "active", 当前时间, 当前时间],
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
      "检索日志来源文档",
      "search-log.md",
      "md",
      "/uploads/search-log.md",
      分类写入结果.lastID,
      文档上传用户写入结果.lastID,
      "检索日志来源文档正文",
      "processed",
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
      0,
      "检索日志片段",
      "检索日志片段正文",
      "日志",
      "第一节",
      "success",
      当前时间,
      当前时间,
    ],
  );

  return {
    categoryId: 分类写入结果.lastID,
    topChunkId: 片段写入结果.lastID,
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
      password: "12345678",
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
      password: "12345678",
    },
  });

  return 登录结果.body.data.token;
}

async function 获取当前用户ID(server, token) {
  const 当前用户结果 = await 发送请求(server, {
    method: "GET",
    pathName: "/api/users/me",
    token,
  });

  return 当前用户结果.body.data.id;
}

test("记录检索日志接口应允许登录用户创建日志", async () => {
  const { categoryId, topChunkId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const consumerToken = await 注册并登录(server, {
      username: "search-log-create-consumer",
      displayName: "检索日志创建普通用户",
      roleKey: "consumer",
    });

    const 创建结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search-logs",
      token: consumerToken,
      body: {
        query_text: "如何查看检索日志",
        search_mode: "hybrid",
        category_id: categoryId,
        result_count: 2,
        latency_ms: 45,
        top_chunk_id: topChunkId,
      },
    });

    assert.equal(创建结果.status, 201);
    assert.equal(创建结果.body.message, "记录检索日志成功");
    assert.equal(创建结果.body.data.query_text, "如何查看检索日志");
    assert.equal(创建结果.body.data.search_mode, "hybrid");
  } finally {
    server.close();
  }
});

test("仅 admin 可分页查询全部日志，其他用户访问应被拦截", async () => {
  const { categoryId, topChunkId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-log-list-admin",
      displayName: "检索日志列表管理员",
      roleKey: "admin",
    });
    const consumerToken = await 注册并登录(server, {
      username: "search-log-list-consumer",
      displayName: "检索日志列表普通用户",
      roleKey: "consumer",
    });

    const adminId = await 获取当前用户ID(server, adminToken);
    await 发送请求(server, {
      method: "POST",
      pathName: "/api/search-logs",
      token: adminToken,
      body: {
        query_text: "管理员查看全部日志",
        search_mode: "fts",
        category_id: categoryId,
        result_count: 1,
        latency_ms: 12,
        top_chunk_id: topChunkId,
      },
    });

    const admin查询结果 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/search-logs?page=1&page_size=10&user_id=${adminId}`,
      token: adminToken,
    });
    const consumer查询结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/search-logs?page=1&page_size=10",
      token: consumerToken,
    });

    assert.equal(admin查询结果.status, 200);
    assert.equal(admin查询结果.body.data.total, 1);
    assert.equal(consumer查询结果.status, 403);
    assert.equal(consumer查询结果.body.message, "暂无权限访问该接口");
  } finally {
    server.close();
  }
});

test("所有登录用户应只能分页查询自己的检索日志", async () => {
  const { categoryId, topChunkId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const consumerAToken = await 注册并登录(server, {
      username: "search-log-mine-a",
      displayName: "检索日志本人用户甲",
      roleKey: "consumer",
    });
    const consumerBToken = await 注册并登录(server, {
      username: "search-log-mine-b",
      displayName: "检索日志本人用户乙",
      roleKey: "consumer",
    });

    await 发送请求(server, {
      method: "POST",
      pathName: "/api/search-logs",
      token: consumerAToken,
      body: {
        query_text: "我的第一条日志",
        search_mode: "hybrid",
        category_id: categoryId,
        result_count: 3,
        latency_ms: 33,
        top_chunk_id: topChunkId,
      },
    });
    await 发送请求(server, {
      method: "POST",
      pathName: "/api/search-logs",
      token: consumerBToken,
      body: {
        query_text: "别人的日志",
        search_mode: "vector",
        category_id: categoryId,
        result_count: 1,
        latency_ms: 21,
        top_chunk_id: topChunkId,
      },
    });

    const 本人查询结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/search-logs/mine?page=1&page_size=10",
      token: consumerAToken,
    });

    assert.equal(本人查询结果.status, 200);
    assert.equal(本人查询结果.body.data.total, 1);
    assert.equal(本人查询结果.body.data.list[0].query_text, "我的第一条日志");
  } finally {
    server.close();
  }
});

test("仅 admin 可删除检索日志", async () => {
  const { categoryId, topChunkId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-log-delete-admin",
      displayName: "检索日志删除管理员",
      roleKey: "admin",
    });
    const maintainerToken = await 注册并登录(server, {
      username: "search-log-delete-maintainer",
      displayName: "检索日志删除维护人员",
      roleKey: "maintainer",
    });

    const 创建结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search-logs",
      token: adminToken,
      body: {
        query_text: "待删除检索日志",
        search_mode: "fts",
        category_id: categoryId,
        result_count: 1,
        latency_ms: 19,
        top_chunk_id: topChunkId,
      },
    });

    const 无权限删除结果 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/search-logs/${创建结果.body.data.id}`,
      token: maintainerToken,
    });
    const 管理员删除结果 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/search-logs/${创建结果.body.data.id}`,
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
