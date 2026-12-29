const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const 临时目录 = fs.mkdtempSync(
  path.join(os.tmpdir(), "ai-knowledge-fragment-routes-"),
);
const 测试数据库路径 = path.join(临时目录, "fragment-routes.db");

process.env.DB_PATH = 测试数据库路径;
process.env.JWT_SECRET = "fragment-route-secret";
process.env.JWT_EXPIRES_IN = "2h";

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const userRoutes = require("../../src/routes/user.routes");
const fragmentRoutes = require("../../src/routes/fragment.routes");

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
    [null, "片段接口分类", "fragment-route-category", 1, "active", 当前时间, 当前时间],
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

async function 创建测试服务() {
  const app = express();
  app.use(express.json());
  app.use("/api/users", userRoutes);
  app.use("/api/fragments", fragmentRoutes);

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

async function 创建测试文档(数据) {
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
      数据.title,
      数据.file_name,
      数据.file_type,
      数据.file_path,
      数据.category_id,
      数据.upload_user_id,
      数据.raw_text,
      数据.process_status ?? "pending",
      数据.process_message ?? null,
      数据.chunk_count ?? 0,
      当前时间,
      当前时间,
    ],
  );

  return 写入结果.lastID;
}

test("仅 admin 可批量创建知识片段", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "fragment-admin-create",
      displayName: "片段管理员创建",
      roleKey: "admin",
    });
    const maintainerToken = await 注册并登录(server, {
      username: "fragment-maintainer-create",
      displayName: "片段维护创建",
      roleKey: "maintainer",
    });

    const 登录用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const documentId = await 创建测试文档({
      title: "片段源文档",
      file_name: "fragment.md",
      file_type: "md",
      file_path: "/uploads/fragment.md",
      category_id: categoryId,
      upload_user_id: 登录用户结果.body.data.id,
      raw_text: "片段源文档正文",
      process_status: "processed",
    });

    const 创建结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/fragments",
      token: adminToken,
      body: {
        fragments: [
          {
            document_id: documentId,
            category_id: categoryId,
            chunk_index: 0,
            chunk_title: "第一段",
            chunk_text: "第一段正文",
          },
          {
            document_id: documentId,
            category_id: categoryId,
            chunk_index: 1,
            chunk_title: "第二段",
            chunk_text: "第二段正文",
            vector_status: "success",
          },
        ],
      },
    });

    assert.equal(创建结果.status, 201);
    assert.equal(创建结果.body.message, "批量创建知识片段成功");
    assert.equal(创建结果.body.data.length, 2);
    assert.equal(创建结果.body.data[1].vector_status, "success");
  } finally {
    server.close();
  }
});

test("仅 admin 可查询片段，普通用户应被拒绝", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "fragment-admin-query",
      displayName: "片段管理员查询",
      roleKey: "admin",
    });
    const consumerToken = await 注册并登录(server, {
      username: "fragment-consumer-query",
      displayName: "片段普通查询",
      roleKey: "consumer",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const documentId = await 创建测试文档({
      title: "查询片段文档",
      file_name: "query-fragment.md",
      file_type: "md",
      file_path: "/uploads/query-fragment.md",
      category_id: categoryId,
      upload_user_id: 当前用户结果.body.data.id,
      raw_text: "查询片段文档正文",
      process_status: "processed",
    });

    await 发送请求(server, {
      method: "POST",
      pathName: "/api/fragments",
      token: adminToken,
      body: {
        fragments: [
          {
            document_id: documentId,
            category_id: categoryId,
            chunk_index: 0,
            chunk_title: "查询片段一",
            chunk_text: "查询片段正文一",
          },
          {
            document_id: documentId,
            category_id: categoryId,
            chunk_index: 1,
            chunk_title: "查询片段二",
            chunk_text: "查询片段正文二",
          },
        ],
      },
    });

    const 拒绝文档片段 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/fragments/document/${documentId}`,
      token: consumerToken,
    });
    const 拒绝分页 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/fragments?page=1&page_size=10&document_id=${documentId}&category_id=${categoryId}`,
      token: consumerToken,
    });
    const 文档片段结果 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/fragments/document/${documentId}`,
      token: adminToken,
    });
    const 分页查询结果 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/fragments?page=1&page_size=10&document_id=${documentId}&category_id=${categoryId}`,
      token: adminToken,
    });

    assert.equal(拒绝文档片段.status, 403);
    assert.equal(拒绝分页.status, 403);
    assert.equal(文档片段结果.status, 200);
    assert.equal(文档片段结果.body.data.length, 2);
    assert.equal(分页查询结果.status, 200);
    assert.equal(分页查询结果.body.data.total, 2);
    assert.equal(分页查询结果.body.data.list[0].chunk_title, "查询片段一");
  } finally {
    server.close();
  }
});

test("consumer 删除片段应被拦截，admin 应可删除指定文档下全部片段", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "fragment-admin-delete",
      displayName: "片段管理员删除",
      roleKey: "admin",
    });
    const consumerToken = await 注册并登录(server, {
      username: "fragment-consumer-delete",
      displayName: "片段普通删除",
      roleKey: "consumer",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const documentId = await 创建测试文档({
      title: "删除片段文档",
      file_name: "delete-fragment.md",
      file_type: "md",
      file_path: "/uploads/delete-fragment.md",
      category_id: categoryId,
      upload_user_id: 当前用户结果.body.data.id,
      raw_text: "删除片段文档正文",
      process_status: "processed",
    });

    await 发送请求(server, {
      method: "POST",
      pathName: "/api/fragments",
      token: adminToken,
      body: {
        fragments: [
          {
            document_id: documentId,
            category_id: categoryId,
            chunk_index: 0,
            chunk_text: "待删除片段正文",
          },
        ],
      },
    });

    const 无权限删除结果 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/fragments/document/${documentId}`,
      token: consumerToken,
    });
    const 管理员删除结果 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/fragments/document/${documentId}`,
      token: adminToken,
    });
    const 删除后查询结果 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/fragments/document/${documentId}`,
      token: adminToken,
    });

    assert.equal(无权限删除结果.status, 403);
    assert.equal(无权限删除结果.body.message, "暂无权限访问该接口");
    assert.equal(管理员删除结果.status, 200);
    assert.equal(管理员删除结果.body.message, "删除知识片段成功");
    assert.equal(删除后查询结果.body.data.length, 0);
  } finally {
    server.close();
  }
});

test("仅 admin 可更新单条片段，maintainer 与 consumer 应被拦截", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "fragment-admin-update",
      displayName: "片段管理员更新",
      roleKey: "admin",
    });
    const maintainerToken = await 注册并登录(server, {
      username: "fragment-maintainer-update",
      displayName: "片段维护更新",
      roleKey: "maintainer",
    });
    const consumerToken = await 注册并登录(server, {
      username: "fragment-consumer-update",
      displayName: "片段普通更新",
      roleKey: "consumer",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const documentId = await 创建测试文档({
      title: "更新片段文档",
      file_name: "update-fragment.md",
      file_type: "md",
      file_path: "/uploads/update-fragment.md",
      category_id: categoryId,
      upload_user_id: 当前用户结果.body.data.id,
      raw_text: "更新片段文档正文",
      process_status: "processed",
    });

    const 创建结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/fragments",
      token: adminToken,
      body: {
        fragments: [
          {
            document_id: documentId,
            category_id: categoryId,
            chunk_index: 0,
            chunk_title: "更新前标题",
            chunk_text: "更新前正文",
          },
        ],
      },
    });
    const fragmentId = 创建结果.body.data[0].id;

    const 无权限更新结果 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/fragments/${fragmentId}`,
      token: consumerToken,
      body: {
        chunk_text: "普通用户尝试更新",
      },
    });
    const 维护员更新结果 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/fragments/${fragmentId}`,
      token: maintainerToken,
      body: {
        chunk_title: "维护员尝试更新",
        chunk_text: "不应成功",
      },
    });
    const 更新结果 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/fragments/${fragmentId}`,
      token: adminToken,
      body: {
        chunk_title: "更新后标题",
        chunk_text: "更新后正文",
        vector_status: "ready",
      },
    });

    assert.equal(无权限更新结果.status, 403);
    assert.equal(维护员更新结果.status, 403);
    assert.equal(更新结果.status, 200);
    assert.equal(更新结果.body.message, "更新知识片段成功");
    assert.equal(更新结果.body.data.chunk_title, "更新后标题");
    assert.equal(更新结果.body.data.vector_status, "ready");
  } finally {
    server.close();
  }
});

test("maintainer 删除单条片段应被拦截，admin 应可删除单条片段", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "fragment-admin-delete-one",
      displayName: "片段管理员单删",
      roleKey: "admin",
    });
    const maintainerToken = await 注册并登录(server, {
      username: "fragment-maintainer-delete-one",
      displayName: "片段维护单删",
      roleKey: "maintainer",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const documentId = await 创建测试文档({
      title: "单删片段文档",
      file_name: "delete-one-fragment.md",
      file_type: "md",
      file_path: "/uploads/delete-one-fragment.md",
      category_id: categoryId,
      upload_user_id: 当前用户结果.body.data.id,
      raw_text: "单删片段文档正文",
      process_status: "processed",
    });

    const 创建结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/fragments",
      token: adminToken,
      body: {
        fragments: [
          {
            document_id: documentId,
            category_id: categoryId,
            chunk_index: 0,
            chunk_text: "待单条删除正文",
          },
        ],
      },
    });
    const fragmentId = 创建结果.body.data[0].id;

    const 无权限删除结果 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/fragments/${fragmentId}`,
      token: maintainerToken,
    });
    const 管理员删除结果 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/fragments/${fragmentId}`,
      token: adminToken,
    });
    const 删除后查询结果 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/fragments/document/${documentId}`,
      token: adminToken,
    });

    assert.equal(无权限删除结果.status, 403);
    assert.equal(管理员删除结果.status, 200);
    assert.equal(管理员删除结果.body.message, "删除知识片段成功");
    assert.equal(删除后查询结果.body.data.length, 0);
  } finally {
    server.close();
  }
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
