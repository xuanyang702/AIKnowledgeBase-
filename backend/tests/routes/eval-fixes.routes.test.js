const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const 临时目录 = fs.mkdtempSync(path.join(os.tmpdir(), "ai-knowledge-eval-fixes-"));
const 测试数据库路径 = path.join(临时目录, "eval-fixes.db");

process.env.DB_PATH = 测试数据库路径;
process.env.JWT_SECRET = "eval-fixes-secret";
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
const adminContentRoutes = require("../../src/routes/admin-content.routes");
const learnRoutes = require("../../src/routes/learn.routes");

async function 初始化测试数据库() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);
  await 执行语句(数据库, "DELETE FROM learning_positions");
  await 执行语句(数据库, "DELETE FROM learning_progress");
  await 执行语句(数据库, "DELETE FROM content_operation_logs");
  await 执行语句(数据库, "DELETE FROM tutorial_assets");
  await 执行语句(数据库, "DELETE FROM faqs");
  await 执行语句(数据库, "DELETE FROM tutorial_steps");
  await 执行语句(数据库, "DELETE FROM tutorials");
  await 执行语句(数据库, "DELETE FROM search_logs");
  await 执行语句(数据库, "DELETE FROM knowledge_chunks");
  await 执行语句(数据库, "DELETE FROM documents");
  await 执行语句(数据库, "DELETE FROM user_roles");
  await 执行语句(数据库, "DELETE FROM roles");
  await 执行语句(数据库, "DELETE FROM categories");
  await 执行语句(数据库, "DELETE FROM users");
}

async function 发送请求(server, { method, pathName, body, token }) {
  const address = server.address();
  const headers = { "Content-Type": "application/json" };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`http://127.0.0.1:${address.port}${pathName}`, {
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
  app.use("/api/admin", adminContentRoutes);
  app.use("/api/learn", learnRoutes);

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
    let 角色 = await 查询单条(
      数据库,
      "SELECT id FROM roles WHERE role_key = ?",
      [roleKey],
    );

    if (!角色) {
      const 写入 = await 执行语句(
        数据库,
        "INSERT INTO roles (role_key, role_name, created_at) VALUES (?, ?, ?)",
        [roleKey, roleKey === "admin" ? "系统管理员" : "知识维护人员", 当前时间],
      );
      角色 = { id: 写入.lastID };
    }

    await 执行语句(数据库, "DELETE FROM user_roles WHERE user_id = ?", [用户记录.id]);
    await 执行语句(
      数据库,
      "INSERT INTO user_roles (user_id, role_id, created_at) VALUES (?, ?, ?)",
      [用户记录.id, 角色.id, 当前时间],
    );
  }

  const 登录结果 = await 发送请求(server, {
    method: "POST",
    pathName: "/api/users/login",
    body: { username, password: "12345678" },
  });

  return {
    token: 登录结果.body.data.token,
    userId: 登录结果.body.data.user.id,
  };
}

test("注册和新建用户拒绝过短密码，已登录用户可以修改自己的密码", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 过短注册 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/register",
      body: { username: "short-pass", password: "1", display_name: "短密码" },
    });
    assert.equal(过短注册.status, 400);
    assert.equal(过短注册.body.message, "密码长度不能少于 8 位");

    const 学员 = await 注册并登录(server, {
      username: "pwd-user",
      displayName: "改密学员",
      roleKey: "consumer",
    });
    const 当前密码错误 = await 发送请求(server, {
      method: "PUT",
      pathName: "/api/users/me/password",
      token: 学员.token,
      body: { current_password: "wrong-password", new_password: "newpass12" },
    });
    assert.equal(当前密码错误.status, 400);
    assert.equal(当前密码错误.body.message, "当前密码不正确");

    const 改密成功 = await 发送请求(server, {
      method: "PUT",
      pathName: "/api/users/me/password",
      token: 学员.token,
      body: { current_password: "12345678", new_password: "newpass12" },
    });
    assert.equal(改密成功.status, 200);

    const 旧密码登录 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/login",
      body: { username: "pwd-user", password: "12345678" },
    });
    const 新密码登录 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/login",
      body: { username: "pwd-user", password: "newpass12" },
    });
    assert.equal(旧密码登录.status, 401);
    assert.equal(新密码登录.status, 200);
  } finally {
    server.close();
  }
});

test("管理员被降级或禁用后，旧令牌不能再访问用户管理和检索日志", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 管理员甲 = await 注册并登录(server, {
      username: "eval-admin-a",
      displayName: "管理员甲",
      roleKey: "admin",
    });
    const 管理员乙 = await 注册并登录(server, {
      username: "eval-admin-b",
      displayName: "管理员乙",
      roleKey: "admin",
    });

    const 降级 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/users/${管理员乙.userId}`,
      token: 管理员甲.token,
      body: { role_keys: ["consumer"] },
    });
    assert.equal(降级.status, 200);

    const 降级后用户列表 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users",
      token: 管理员乙.token,
    });
    const 降级后日志 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/search-logs",
      token: 管理员乙.token,
    });
    assert.equal(降级后用户列表.status, 403);
    assert.equal(降级后日志.status, 403);

    const 再启用管理员乙 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/users/${管理员乙.userId}`,
      token: 管理员甲.token,
      body: { role_keys: ["admin"], status: "active" },
    });
    assert.equal(再启用管理员乙.status, 200);

    const 管理员乙重新登录 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/login",
      body: { username: "eval-admin-b", password: "12345678" },
    });
    const 管理员乙新令牌 = 管理员乙重新登录.body.data.token;

    const 禁用 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/users/${管理员乙.userId}`,
      token: 管理员甲.token,
      body: { status: "disabled" },
    });
    assert.equal(禁用.status, 200);

    const 禁用后自启用 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/users/${管理员乙.userId}`,
      token: 管理员乙新令牌,
      body: { status: "active" },
    });
    assert.equal(禁用后自启用.status, 403);
    assert.equal(禁用后自启用.body.message, "当前账号已禁用，请重新登录");
  } finally {
    server.close();
  }
});

test("管理员不能禁用、降级或删除自己，也不能去掉最后一个启用的管理员", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 管理员 = await 注册并登录(server, {
      username: "solo-admin",
      displayName: "唯一管理员",
      roleKey: "admin",
    });
    const 学员 = await 注册并登录(server, {
      username: "solo-learner",
      displayName: "普通学员",
      roleKey: "consumer",
    });

    const 禁用自己 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/users/${管理员.userId}`,
      token: 管理员.token,
      body: { status: "disabled" },
    });
    const 降级自己 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/users/${管理员.userId}`,
      token: 管理员.token,
      body: { role_keys: ["consumer"] },
    });
    const 删除自己 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/users/${管理员.userId}`,
      token: 管理员.token,
    });

    assert.equal(禁用自己.status, 400);
    assert.equal(禁用自己.body.message, "不能禁用自己的账号");
    assert.equal(降级自己.status, 400);
    assert.equal(降级自己.body.message, "不能取消自己的管理员角色");
    assert.equal(删除自己.status, 400);
    assert.equal(删除自己.body.message, "不能删除自己的账号");

    const 删除学员 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/users/${学员.userId}`,
      token: 管理员.token,
    });
    assert.equal(删除学员.status, 200);
  } finally {
    server.close();
  }
});

test("删除仍被内容引用的用户时返回中文提示，并建议改为禁用", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 管理员 = await 注册并登录(server, {
      username: "ref-admin",
      displayName: "引用管理员",
      roleKey: "admin",
    });
    const 教程 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/admin/tutorials",
      token: 管理员.token,
      body: {
        tutorial_key: "ref-demo",
        title: "引用教程",
        summary: "用来制造用户引用",
        target_os: "macos",
      },
    });
    assert.equal(教程.status, 201);

    const 另一管理员 = await 注册并登录(server, {
      username: "ref-admin-b",
      displayName: "另一管理员",
      roleKey: "admin",
    });
    const 删除结果 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/users/${管理员.userId}`,
      token: 另一管理员.token,
    });

    assert.equal(删除结果.status, 409);
    assert.equal(删除结果.body.message, "该用户仍被内容或操作记录引用，不能删除。建议改为禁用。");
  } finally {
    server.close();
  }
});

test("没有已发布步骤时不能发布教程", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 管理员 = await 注册并登录(server, {
      username: "publish-admin",
      displayName: "发布管理员",
      roleKey: "admin",
    });
    const 教程 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/admin/tutorials",
      token: 管理员.token,
      body: {
        tutorial_key: "empty-demo",
        title: "空教程",
        summary: "还没有步骤",
        target_os: "macos",
      },
    });
    const 发布结果 = await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程.body.data.id}/publish`,
      token: 管理员.token,
    });

    assert.equal(发布结果.status, 400);
    assert.equal(发布结果.body.message, "发布教程前至少需要一个已发布步骤");
  } finally {
    server.close();
  }
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
