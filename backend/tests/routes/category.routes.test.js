const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const 临时目录 = fs.mkdtempSync(
  path.join(os.tmpdir(), "ai-knowledge-category-routes-"),
);
const 测试数据库路径 = path.join(临时目录, "category-routes.db");

process.env.DB_PATH = 测试数据库路径;
process.env.JWT_SECRET = "category-route-secret";
process.env.JWT_EXPIRES_IN = "2h";

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const categoryRoutes = require("../../src/routes/category.routes");
const userRoutes = require("../../src/routes/user.routes");

async function 初始化测试数据库() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);
  await 执行语句(数据库, "DELETE FROM user_roles");
  await 执行语句(数据库, "DELETE FROM roles");
  await 执行语句(数据库, "DELETE FROM categories");
  await 执行语句(数据库, "DELETE FROM users");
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
  app.use("/api/categories", categoryRoutes);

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

test("分类树需要登录，并且仅管理员可访问", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 未登录 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/categories/tree",
    });
    const consumerToken = await 注册并登录(server, {
      username: "tree-consumer",
      displayName: "分类树普通用户",
      roleKey: "consumer",
    });
    const adminToken = await 注册并登录(server, {
      username: "tree-admin",
      displayName: "分类树管理员",
      roleKey: "admin",
    });
    const 普通用户 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/categories/tree",
      token: consumerToken,
    });
    const 管理员 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/categories/tree",
      token: adminToken,
    });

    assert.equal(未登录.status, 401);
    assert.equal(普通用户.status, 403);
    assert.equal(管理员.status, 200);
    assert.equal(管理员.body.message, "获取分类树成功");
    assert.ok(Array.isArray(管理员.body.data));
  } finally {
    server.close();
  }
});

test("仅 admin 可创建和更新分类，maintainer 应被拒绝", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const token = await 注册并登录(server, {
      username: "admin-category-edit",
      displayName: "分类管理员",
      roleKey: "admin",
    });
    const maintainerToken = await 注册并登录(server, {
      username: "maintainer01",
      displayName: "知识维护人员一号",
      roleKey: "maintainer",
    });
    const 拒绝结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/categories",
      token: maintainerToken,
      body: {
        category_name: "维护员分类",
        category_code: "maintainer-category",
      },
    });

    assert.equal(拒绝结果.status, 403);

    const 创建结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/categories",
      token,
      body: {
        category_name: "分类管理",
        category_code: "category-manage",
        sort_order: 1,
      },
    });

    assert.equal(创建结果.status, 201);
    assert.equal(创建结果.body.data.category_code, "category-manage");

    const 更新结果 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/categories/${创建结果.body.data.id}`,
      token,
      body: {
        category_name: "分类管理已更新",
      },
    });

    assert.equal(更新结果.status, 200);
    assert.equal(更新结果.body.data.category_name, "分类管理已更新");
  } finally {
    server.close();
  }
});

test("admin 应可递归删除分类", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "admin-category",
      displayName: "分类管理员",
      roleKey: "admin",
    });

    const 创建父分类 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/categories",
      token: adminToken,
      body: {
        category_name: "父分类",
        category_code: "parent-category",
        sort_order: 1,
      },
    });
    await 发送请求(server, {
      method: "POST",
      pathName: "/api/categories",
      token: adminToken,
      body: {
        parent_id: 创建父分类.body.data.id,
        category_name: "子分类",
        category_code: "child-category",
        sort_order: 1,
      },
    });

    const 删除结果 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/categories/${创建父分类.body.data.id}`,
      token: adminToken,
    });

    assert.equal(删除结果.status, 200);
    assert.equal(删除结果.body.message, "删除分类成功");
  } finally {
    server.close();
  }
});

test("仅 admin 可分页查询分类，普通用户应被拒绝", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "admin-list",
      displayName: "管理员列表",
      roleKey: "admin",
    });
    const consumerToken = await 注册并登录(server, {
      username: "consumer-list",
      displayName: "普通用户列表",
      roleKey: "consumer",
    });

    await 发送请求(server, {
      method: "POST",
      pathName: "/api/categories",
      token: adminToken,
      body: {
        category_name: "分页分类",
        category_code: "page-category",
        sort_order: 1,
      },
    });

    const 拒绝结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/categories?page=1&page_size=10",
      token: consumerToken,
    });
    const 查询结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/categories?page=1&page_size=10",
      token: adminToken,
    });

    assert.equal(拒绝结果.status, 403);
    assert.equal(查询结果.status, 200);
    assert.ok(查询结果.body.data.total >= 1);
    assert.ok(Array.isArray(查询结果.body.data.list));
  } finally {
    server.close();
  }
});

test("consumer 无权限创建分类时应返回中文 403 响应", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const consumerToken = await 注册并登录(server, {
      username: "consumer-create",
      displayName: "普通用户创建",
      roleKey: "consumer",
    });

    const response = await 发送请求(server, {
      method: "POST",
      pathName: "/api/categories",
      token: consumerToken,
      body: {
        category_name: "无权限分类",
        category_code: "no-permission-category",
      },
    });

    assert.equal(response.status, 403);
    assert.deepEqual(response.body, {
      code: 403,
      message: "暂无权限访问该接口",
      data: null,
    });
  } finally {
    server.close();
  }
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
