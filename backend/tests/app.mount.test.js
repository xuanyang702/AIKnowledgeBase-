const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");

const 临时目录 = fs.mkdtempSync(
  path.join(os.tmpdir(), "ai-knowledge-app-mount-"),
);
const 测试数据库路径 = path.join(临时目录, "app-mount.db");

process.env.DB_PATH = 测试数据库路径;
process.env.JWT_SECRET = "app-mount-secret";
process.env.JWT_EXPIRES_IN = "2h";
process.env.AI_KB_ALLOW_MOCK_EMBEDDING = "true";

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
} = require("../src/db/sqlite");
const { 初始化数据库结构 } = require("../src/db/init-schema");
const app = require("../src/index");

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
    [null, "挂载测试分类", "app-mount-category", 1, "active", 当前时间, 当前时间],
  );

  return {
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

async function 启动测试服务() {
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

test("主应用入口应挂载片段路由与检索路由", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 启动测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "app-mount-admin",
      displayName: "挂载测试管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const 数据库 = await 获取数据库实例();
    const 当前时间 = new Date().toISOString();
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
        "主入口挂载文档",
        "mount.md",
        "md",
        "/uploads/mount.md",
        categoryId,
        当前用户结果.body.data.id,
        "主入口挂载文档正文",
        "processed",
        null,
        0,
        当前时间,
        当前时间,
      ],
    );

    const 片段创建结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/fragments",
      token: adminToken,
      body: {
        fragments: [
          {
            document_id: 文档写入结果.lastID,
            category_id: categoryId,
            chunk_index: 0,
            chunk_title: "主入口片段",
            chunk_text: "主入口挂载测试片段正文",
          },
        ],
      },
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search",
      token: adminToken,
      body: {
        query_text: "挂载测试片段",
        category_id: categoryId,
      },
    });

    assert.equal(片段创建结果.status, 201);
    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.data.list.length, 1);
  } finally {
    server.close();
  }
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
