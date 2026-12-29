const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const 临时目录 = fs.mkdtempSync(path.join(os.tmpdir(), "ai-knowledge-v1-plan-"));
const 测试数据库路径 = path.join(临时目录, "v1-plan.db");
const 图片目录 = path.resolve(__dirname, "../../uploads/tutorial-assets");
const 测试前图片 = new Set(fs.existsSync(图片目录) ? fs.readdirSync(图片目录) : []);

process.env.DB_PATH = 测试数据库路径;
process.env.JWT_SECRET = "v1-plan-secret";
process.env.JWT_EXPIRES_IN = "2h";

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const userRoutes = require("../../src/routes/user.routes");
const documentRoutes = require("../../src/routes/document.routes");
const fragmentRoutes = require("../../src/routes/fragment.routes");
const searchRoutes = require("../../src/routes/search.routes");
const categoryRoutes = require("../../src/routes/category.routes");
const learnRoutes = require("../../src/routes/learn.routes");
const adminContentRoutes = require("../../src/routes/admin-content.routes");

const 最小Png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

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
  await 执行语句(数据库, "DELETE FROM learning_content_fts");
  await 执行语句(数据库, "DELETE FROM knowledge_chunks");
  await 执行语句(数据库, "DELETE FROM documents");
  await 执行语句(数据库, "DELETE FROM user_roles");
  await 执行语句(数据库, "DELETE FROM roles");
  await 执行语句(数据库, "DELETE FROM categories");
  await 执行语句(数据库, "DELETE FROM users");
  const 当前时间 = new Date().toISOString();
  await 执行语句(
    数据库,
    `INSERT INTO categories (
      parent_id, category_name, category_code, sort_order, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [null, "计划测试分类", "v1-plan", 1, "active", 当前时间, 当前时间],
  );
}

async function 发送请求(server, { method, pathName, body, token }) {
  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}${pathName}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const 类型 = response.headers.get("content-type") || "";
  if (类型.includes("application/json")) {
    return { status: response.status, body: await response.json() };
  }
  return { status: response.status, 缓冲: Buffer.from(await response.arrayBuffer()), 类型 };
}

async function 上传图片(server, token, 字段) {
  const 表单 = new FormData();
  表单.append("file", new Blob([最小Png], { type: "image/png" }), "步骤.png");
  for (const [键, 值] of Object.entries(字段)) {
    表单.append(键, String(值));
  }
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/admin/assets`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: 表单,
  });
  return { status: response.status, body: await response.json() };
}

async function 创建测试服务() {
  const app = express();
  app.use(express.json());
  app.use("/api/users", userRoutes);
  app.use("/api/documents", documentRoutes);
  app.use("/api/fragments", fragmentRoutes);
  app.use("/api/search", searchRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/learn", learnRoutes);
  app.use("/api/admin", adminContentRoutes);
  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });
}

async function 注册并登录(server, { username, roleKey }) {
  await 发送请求(server, {
    method: "POST",
    pathName: "/api/users/register",
    body: { username, password: "12345678", display_name: username },
  });
  if (roleKey && roleKey !== "consumer") {
    const 数据库 = await 获取数据库实例();
    const 用户记录 = await 查询单条(数据库, "SELECT id FROM users WHERE username = ?", [username]);
    const 当前时间 = new Date().toISOString();
    const 角色 = await 执行语句(
      数据库,
      "INSERT INTO roles (role_key, role_name, created_at) VALUES (?, ?, ?)",
      [roleKey, roleKey, 当前时间],
    );
    await 执行语句(数据库, "DELETE FROM user_roles WHERE user_id = ?", [用户记录.id]);
    await 执行语句(
      数据库,
      "INSERT INTO user_roles (user_id, role_id, created_at) VALUES (?, ?, ?)",
      [用户记录.id, 角色.lastID, 当前时间],
    );
  }
  const 登录 = await 发送请求(server, {
    method: "POST",
    pathName: "/api/users/login",
    body: { username, password: "12345678" },
  });
  return { token: 登录.body.data.token, userId: 登录.body.data.user.id };
}

function 关闭服务(server) {
  return new Promise((resolve, reject) => {
    server.close((错误) => (错误 ? reject(错误) : resolve()));
  });
}

test("第一版越权和内容流程中原先缺少的用例", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 未登录文档 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/documents",
    });
    assert.equal(未登录文档.status, 401);

    const 管理员 = await 注册并登录(server, { username: "plan-admin", roleKey: "admin" });
    const 学员甲 = await 注册并登录(server, { username: "plan-user-a", roleKey: "consumer" });
    const 学员乙 = await 注册并登录(server, { username: "plan-user-b", roleKey: "consumer" });
    const 维护员 = await 注册并登录(server, { username: "plan-maintainer", roleKey: "maintainer" });
    const 分类 = await 查询单条(await 获取数据库实例(), "SELECT id FROM categories LIMIT 1");
    const 原文 = "仅管理员可见的原文甲甲甲";
    const 文档 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/documents",
      token: 管理员.token,
      body: {
        title: "隔离文档",
        file_name: "secret.md",
        file_type: "md",
        file_path: "/uploads/secret.md",
        category_id: 分类.id,
        raw_text: 原文,
      },
    });
    const 学员文档 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/documents/${文档.body.data.id}`,
      token: 学员甲.token,
    });
    assert.equal(学员文档.status, 403);
    assert.equal(JSON.stringify(学员文档.body).includes(原文), false);

    const 学员片段 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/fragments",
      token: 学员甲.token,
    });
    const 学员文档片段 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/fragments/document/${文档.body.data.id}`,
      token: 学员甲.token,
    });
    assert.equal(学员片段.status, 403);
    assert.equal(学员文档片段.status, 403);

    for (const 路径 of ["/api/search", "/api/search/fts", "/api/search/vector", "/api/search/hybrid"]) {
      const 检索 = await 发送请求(server, {
        method: "POST",
        pathName: 路径,
        token: 学员甲.token,
        body: { query_text: "原文甲甲甲" },
      });
      assert.equal(检索.status, 403, 路径);
    }

    const 教程 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/admin/tutorials",
      token: 管理员.token,
      body: {
        tutorial_key: "plan-demo",
        title: "计划教程",
        summary: "草稿教程",
        target_os: "macos",
      },
    });
    assert.equal(教程.body.data.status, "draft");
    const 教程编号 = 教程.body.data.id;
    const 步骤甲 = await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/steps`,
      token: 管理员.token,
      body: { step_key: "visible-step", sort_order: 1, title: "可见步骤", summary: "已准备发布" },
    });
    const 步骤乙 = await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/steps`,
      token: 管理员.token,
      body: { step_key: "draft-step", sort_order: 2, title: "草稿步骤", summary: "学员不该看到" },
    });
    assert.equal(步骤甲.body.data.status, "draft");
    assert.equal(步骤乙.body.data.status, "draft");

    for (const [方法, 路径] of [
      ["GET", "/api/admin/tutorials"],
      ["POST", "/api/admin/faqs"],
      ["POST", `/api/admin/tutorials/${教程编号}/publish`],
      ["POST", `/api/admin/tutorials/${教程编号}/withdraw`],
    ]) {
      const 越权 = await 发送请求(server, {
        method: 方法,
        pathName: 路径,
        token: 学员甲.token,
        body: 方法 === "GET" ? undefined : { title: "不行" },
      });
      assert.equal(越权.status, 403, `${方法} ${路径}`);
      const 维护员越权 = await 发送请求(server, {
        method: 方法,
        pathName: 路径,
        token: 维护员.token,
        body: 方法 === "GET" ? undefined : { title: "不行" },
      });
      assert.equal(维护员越权.status, 403, `维护员 ${方法} ${路径}`);
    }

    const 草稿教程 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/plan-demo",
      token: 学员甲.token,
    });
    assert.equal(草稿教程.status, 404);

    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/steps/${步骤甲.body.data.id}/publish`,
      token: 管理员.token,
    });
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/publish`,
      token: 管理员.token,
    });
    const 只看到已发布步骤 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/plan-demo",
      token: 学员甲.token,
    });
    assert.equal(只看到已发布步骤.body.data.steps.some((步骤) => 步骤.step_key === "draft-step"), false);
    assert.equal(只看到已发布步骤.body.data.steps.some((步骤) => 步骤.step_key === "visible-step"), true);

    const 直接改已发布 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/admin/steps/${步骤甲.body.data.id}`,
      token: 管理员.token,
      body: { title: "不能直接改", summary: "先撤回", sort_order: 1 },
    });
    assert.equal(直接改已发布.status, 400);
    assert.match(直接改已发布.body.message, /请先撤回/);

    const 图片 = await 上传图片(server, 管理员.token, {
      step_id: 步骤乙.body.data.id,
      tutorial_id: 教程编号,
      alt_text: "草稿步骤图片",
    });
    assert.equal(图片.status, 201);
    const 草稿图片 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/learn/assets/${图片.body.data.id}`,
      token: 学员甲.token,
    });
    assert.equal(草稿图片.status, 404);

    const 学员甲完成 = await 发送请求(server, {
      method: "PUT",
      pathName: "/api/learn/tutorials/plan-demo/steps/visible-step/progress",
      token: 学员甲.token,
      body: { status: "completed", user_id: 学员乙.userId },
    });
    assert.equal(学员甲完成.body.data.status, "completed");
    const 伪造别人的进度 = await 发送请求(server, {
      method: "PUT",
      pathName: "/api/learn/tutorials/plan-demo/steps/visible-step/progress",
      token: 学员乙.token,
      body: { status: "skipped", user_id: 学员甲.userId },
    });
    assert.equal(伪造别人的进度.body.data.status, "skipped");
    const 学员甲仍是自己的进度 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/plan-demo",
      token: 学员甲.token,
    });
    assert.equal(
      学员甲仍是自己的进度.body.data.steps.find((步骤) => 步骤.step_key === "visible-step").progress_status,
      "completed",
    );

    const 管理详情 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/admin/tutorials/${教程编号}`,
      token: 管理员.token,
    });
    assert.equal(管理详情.body.data.logs.some((记录) => 记录.action === "publish"), true);

    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/withdraw`,
      token: 管理员.token,
    });
    const 撤回后学员 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/plan-demo",
      token: 学员甲.token,
    });
    const 撤回后管理端 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/admin/tutorials/${教程编号}`,
      token: 管理员.token,
    });
    assert.equal(撤回后学员.status, 404);
    assert.equal(撤回后管理端.status, 200);
    assert.equal(撤回后管理端.body.data.tutorial.status, "withdrawn");

    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/to-draft`,
      token: 管理员.token,
    });
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/steps/${步骤甲.body.data.id}/withdraw`,
      token: 管理员.token,
    });
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/steps/${步骤甲.body.data.id}/to-draft`,
      token: 管理员.token,
    });
    const 改为草稿后可改 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/admin/steps/${步骤甲.body.data.id}`,
      token: 管理员.token,
      body: { title: "草稿可以改", summary: "已撤回再改草稿", sort_order: 1 },
    });
    assert.equal(改为草稿后可改.status, 200);
    assert.equal(改为草稿后可改.body.data.title, "草稿可以改");
  } finally {
    await 关闭服务(server);
  }
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
  if (!fs.existsSync(图片目录)) {
    return;
  }
  for (const 文件名 of fs.readdirSync(图片目录)) {
    if (!测试前图片.has(文件名)) {
      fs.rmSync(path.join(图片目录, 文件名), { force: true });
    }
  }
});
