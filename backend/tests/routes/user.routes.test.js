const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const 临时目录 = fs.mkdtempSync(
  path.join(os.tmpdir(), "ai-knowledge-user-routes-"),
);
const 测试数据库路径 = path.join(临时目录, "user-routes.db");

process.env.DB_PATH = 测试数据库路径;
process.env.JWT_SECRET = "route-test-secret";
process.env.JWT_EXPIRES_IN = "2h";

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const userRoutes = require("../../src/routes/user.routes");

async function 初始化测试数据库() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);
  await 执行语句(数据库, "DELETE FROM user_roles");
  await 执行语句(数据库, "DELETE FROM roles");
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

  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });
}

test("用户注册后应默认赋予 consumer 角色", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const response = await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/register",
      body: {
        username: "consumer01",
        password: "12345678",
        display_name: "普通用户一号",
      },
    });

    assert.equal(response.status, 201);
    assert.equal(response.body.message, "用户注册成功");
    assert.deepEqual(response.body.data.roles, ["consumer"]);
  } finally {
    server.close();
  }
});

test("用户登录成功后应返回 JWT 和用户信息", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/register",
      body: {
        username: "login01",
        password: "12345678",
        display_name: "登录用户",
      },
    });

    const response = await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/login",
      body: {
        username: "login01",
        password: "12345678",
      },
    });

    assert.equal(response.status, 200);
    assert.equal(response.body.message, "登录成功");
    assert.ok(response.body.data.token);
    assert.equal(response.body.data.user.username, "login01");
  } finally {
    server.close();
  }
});

test("获取当前登录用户信息接口应返回当前用户数据", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/register",
      body: {
        username: "me01",
        password: "12345678",
        display_name: "当前用户",
      },
    });
    const 登录结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/login",
      body: {
        username: "me01",
        password: "12345678",
      },
    });

    const response = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: 登录结果.body.data.token,
    });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.username, "me01");
    assert.deepEqual(response.body.data.roles, ["consumer"]);
  } finally {
    server.close();
  }
});

test("管理员应可分页查询用户列表并更新、删除用户", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/register",
      body: {
        username: "admin01",
        password: "12345678",
        display_name: "管理员一号",
      },
    });
    await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/register",
      body: {
        username: "consumer02",
        password: "12345678",
        display_name: "普通用户二号",
      },
    });

    const 数据库 = await 获取数据库实例();
    const 管理员用户 = await 执行语句(
      数据库,
      "UPDATE users SET status = ? WHERE username = ?",
      ["active", "admin01"],
    );
    void 管理员用户;
    const 管理员记录 = await new Promise((resolve, reject) => {
      数据库.get(
        "SELECT id FROM users WHERE username = ?",
        ["admin01"],
        (error, row) => {
          if (error) {
            reject(error);
            return;
          }
          resolve(row);
        },
      );
    });
    const 当前时间 = new Date().toISOString();
    const 角色写入结果 = await 执行语句(
      数据库,
      "INSERT INTO roles (role_key, role_name, created_at) VALUES (?, ?, ?)",
      ["admin", "系统管理员", 当前时间],
    );
    await 执行语句(
      数据库,
      "INSERT INTO user_roles (user_id, role_id, created_at) VALUES (?, ?, ?)",
      [管理员记录.id, 角色写入结果.lastID, 当前时间],
    );

    const 登录结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/login",
      body: {
        username: "admin01",
        password: "12345678",
      },
    });

    const 列表结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users?page=1&page_size=10",
      token: 登录结果.body.data.token,
    });
    assert.equal(列表结果.status, 200);
    assert.ok(列表结果.body.data.total >= 2);

    const 待更新用户 = 列表结果.body.data.list.find(
      (user) => user.username === "consumer02",
    );
    const 更新结果 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/users/${待更新用户.id}`,
      token: 登录结果.body.data.token,
      body: {
        display_name: "普通用户二号已更新",
        role_keys: ["maintainer"],
      },
    });
    assert.equal(更新结果.status, 200);
    assert.deepEqual(更新结果.body.data.roles, ["maintainer"]);

    const 删除结果 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/users/${待更新用户.id}`,
      token: 登录结果.body.data.token,
    });
    assert.equal(删除结果.status, 200);
    assert.equal(删除结果.body.message, "删除用户成功");
  } finally {
    server.close();
  }
});

test("非管理员访问用户列表接口时应被角色中间件拦截", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/register",
      body: {
        username: "consumer03",
        password: "12345678",
        display_name: "普通用户三号",
      },
    });
    const 登录结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/login",
      body: {
        username: "consumer03",
        password: "12345678",
      },
    });

    const response = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users",
      token: 登录结果.body.data.token,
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
