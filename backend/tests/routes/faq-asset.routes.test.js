const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const 临时目录 = fs.mkdtempSync(path.join(os.tmpdir(), "ai-knowledge-faq-assets-"));
const 测试数据库路径 = path.join(临时目录, "faq-assets.db");
const 图片目录 = path.resolve(__dirname, "../../uploads/tutorial-assets");
const 测试前图片 = new Set(fs.existsSync(图片目录) ? fs.readdirSync(图片目录) : []);

process.env.DB_PATH = 测试数据库路径;
process.env.JWT_SECRET = "faq-asset-secret";
process.env.JWT_EXPIRES_IN = "2h";

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const userRoutes = require("../../src/routes/user.routes");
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
  await 执行语句(数据库, "DELETE FROM user_roles");
  await 执行语句(数据库, "DELETE FROM roles");
  await 执行语句(数据库, "DELETE FROM users");
}

async function 发送请求(server, { method, pathName, body, token }) {
  const address = server.address();
  const headers = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`http://127.0.0.1:${address.port}${pathName}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const 类型 = response.headers.get("content-type") || "";

  if (类型.includes("application/json")) {
    return {
      status: response.status,
      body: await response.json(),
      类型,
    };
  }

  return {
    status: response.status,
    缓冲: Buffer.from(await response.arrayBuffer()),
    类型,
  };
}

async function 上传图片(server, { token, 文件名, 类型, 内容, 字段 }) {
  const 表单 = new FormData();
  表单.append("file", new Blob([内容], { type: 类型 }), 文件名);

  for (const [键, 值] of Object.entries(字段)) {
    表单.append(键, String(值));
  }

  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}/api/admin/assets`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: 表单,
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
  app.use("/api/learn", learnRoutes);
  app.use("/api/admin", adminContentRoutes);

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
      [roleKey, "系统管理员", 当前时间],
    );
    await 执行语句(数据库, "DELETE FROM user_roles WHERE user_id = ?", [用户记录.id]);
    await 执行语句(
      数据库,
      "INSERT INTO user_roles (user_id, role_id, created_at) VALUES (?, ?, ?)",
      [用户记录.id, 角色写入结果.lastID, 当前时间],
    );
  }

  const 登录结果 = await 发送请求(server, {
    method: "POST",
    pathName: "/api/users/login",
    body: { username, password: "12345678" },
  });

  return 登录结果.body.data.token;
}

function 关闭服务(server) {
  return new Promise((resolve, reject) => {
    server.close((错误) => {
      if (错误) {
        reject(错误);
        return;
      }

      resolve();
    });
  });
}

test("管理员可以给常见问题上传图片，未发布图片和非法文件会被拦住", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 管理员令牌 = await 注册并登录(server, {
      username: "faq-asset-admin",
      displayName: "图片管理员",
      roleKey: "admin",
    });
    const 学员令牌 = await 注册并登录(server, {
      username: "faq-asset-learner",
      displayName: "图片学员",
      roleKey: "consumer",
    });
    const 教程 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/admin/tutorials",
      token: 管理员令牌,
      body: {
        tutorial_key: "faq-asset-demo",
        title: "常见问题配图教程",
        summary: "用来核对常见问题图片",
        target_os: "macos",
      },
    });
    const 教程编号 = 教程.body.data.id;
    const 配图步骤 = await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/steps`,
      token: 管理员令牌,
      body: {
        step_key: "faq-asset-step",
        sort_order: 1,
        title: "配图步骤",
        summary: "用来挂上已发布步骤",
      },
    });
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/steps/${配图步骤.body.data.id}/publish`,
      token: 管理员令牌,
    });
    const 问题 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/admin/faqs",
      token: 管理员令牌,
      body: {
        faq_key: "mask-the-key",
        tutorial_id: 教程编号,
        title: "截图里为什么不能留下密钥？",
        summary: "上传前先遮住 API Key。",
        detail_md: "只保留操作界面，密钥用色块盖住。",
        sort_order: 1,
      },
    });
    const 问题编号 = 问题.body.data.id;
    const 说明 = "终端窗口示意，密钥已遮挡";
    const 上传 = await 上传图片(server, {
      token: 管理员令牌,
      文件名: "密钥已遮挡.png",
      类型: "image/png",
      内容: 最小Png,
      字段: {
        faq_id: 问题编号,
        tutorial_id: 教程编号,
        alt_text: 说明,
      },
    });

    assert.equal(上传.status, 201);
    assert.equal(上传.body.message, "图片已上传");
    assert.equal(上传.body.data.faq_id, 问题编号);
    assert.equal(上传.body.data.step_id, null);
    assert.equal(上传.body.data.alt_text, 说明);
    assert.equal(上传.body.data.mime_type, "image/png");

    const 图片编号 = 上传.body.data.id;
    const 管理端图片 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/admin/assets/${图片编号}`,
      token: 管理员令牌,
    });
    assert.equal(管理端图片.status, 200);
    assert.match(管理端图片.类型, /image\/png/);
    assert.equal(管理端图片.缓冲[0], 0x89);
    assert.equal(管理端图片.缓冲[1], 0x50);

    const 管理详情 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/admin/tutorials/${教程编号}`,
      token: 管理员令牌,
    });
    const 管理端问题图片 = (管理详情.body.data.assets || []).filter((图片) => 图片.faq_id === 问题编号);
    assert.equal(管理端问题图片.length, 1);
    assert.equal(管理端问题图片[0].alt_text, 说明);

    const 草稿图片 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/learn/assets/${图片编号}`,
      token: 学员令牌,
    });
    assert.equal(草稿图片.status, 404);
    assert.equal(草稿图片.body.message, "图片不存在");

    const 非法类型 = await 上传图片(server, {
      token: 管理员令牌,
      文件名: "说明.gif",
      类型: "image/gif",
      内容: Buffer.from("GIF89a不是支持的图片"),
      字段: {
        faq_id: 问题编号,
        tutorial_id: 教程编号,
        alt_text: "不该保存",
      },
    });
    assert.equal(非法类型.status, 400);
    assert.equal(非法类型.body.message, "只支持 png、jpg 和 webp 图片");

    const 超大内容 = Buffer.alloc(5 * 1024 * 1024 + 1);
    最小Png.copy(超大内容);
    const 超大文件 = await 上传图片(server, {
      token: 管理员令牌,
      文件名: "太大.png",
      类型: "image/png",
      内容: 超大内容,
      字段: {
        faq_id: 问题编号,
        tutorial_id: 教程编号,
        alt_text: "超大图片",
      },
    });
    assert.equal(超大文件.status, 400);
    assert.equal(超大文件.body.message, "图片不能超过 5 MB");

    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/faqs/${问题编号}/publish`,
      token: 管理员令牌,
    });
    const 教程未发布 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/learn/assets/${图片编号}`,
      token: 学员令牌,
    });
    assert.equal(教程未发布.status, 404);

    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/publish`,
      token: 管理员令牌,
    });
    const 已发布图片 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/learn/assets/${图片编号}`,
      token: 学员令牌,
    });
    assert.equal(已发布图片.status, 200);
    assert.match(已发布图片.类型, /image\/png/);

    const 学员详情 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/faq-asset-demo",
      token: 学员令牌,
    });
    const 学员问题 = 学员详情.body.data.faqs.find((项) => 项.faq_key === "mask-the-key");
    assert.equal(学员问题.assets.length, 1);
    assert.equal(学员问题.assets[0].id, 图片编号);
    assert.equal(学员问题.assets[0].alt_text, 说明);

    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/faqs/${问题编号}/withdraw`,
      token: 管理员令牌,
    });
    const 撤回后图片 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/learn/assets/${图片编号}`,
      token: 学员令牌,
    });
    assert.equal(撤回后图片.status, 404);
    assert.equal(撤回后图片.body.message, "图片不存在");
    const 撤回后详情 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/faq-asset-demo",
      token: 学员令牌,
    });
    assert.equal(
      撤回后详情.body.data.faqs.some((项) => 项.faq_key === "mask-the-key"),
      false,
    );

    const 撤回后管理端仍可看 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/admin/assets/${图片编号}`,
      token: 管理员令牌,
    });
    assert.equal(撤回后管理端仍可看.status, 200);

    const 步骤 = await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/steps`,
      token: 管理员令牌,
      body: {
        step_key: "hidden-step",
        sort_order: 1,
        title: "尚未发布的步骤",
        summary: "学员还看不到",
      },
    });
    const 关联问题 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/admin/faqs",
      token: 管理员令牌,
      body: {
        faq_key: "hidden-step-faq",
        tutorial_id: 教程编号,
        step_id: 步骤.body.data.id,
        title: "未发布步骤下的问题",
        summary: "步骤发布前不能看图",
      },
    });
    const 关联上传 = await 上传图片(server, {
      token: 管理员令牌,
      文件名: "步骤未发布.png",
      类型: "image/png",
      内容: 最小Png,
      字段: {
        faq_id: 关联问题.body.data.id,
        tutorial_id: 教程编号,
        alt_text: "步骤未发布时的说明",
      },
    });
    assert.equal(关联上传.status, 201);
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/faqs/${关联问题.body.data.id}/publish`,
      token: 管理员令牌,
    });
    const 步骤未发布 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/learn/assets/${关联上传.body.data.id}`,
      token: 学员令牌,
    });
    assert.equal(步骤未发布.status, 404);

    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/steps/${步骤.body.data.id}/publish`,
      token: 管理员令牌,
    });
    const 步骤发布后 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/learn/assets/${关联上传.body.data.id}`,
      token: 学员令牌,
    });
    assert.equal(步骤发布后.status, 200);

    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/faqs/${问题编号}/to-draft`,
      token: 管理员令牌,
    });
    const 删除 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/admin/assets/${图片编号}`,
      token: 管理员令牌,
    });
    assert.equal(删除.status, 200);
    assert.equal(删除.body.message, "图片已删除");
    const 删除后 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/admin/assets/${图片编号}`,
      token: 管理员令牌,
    });
    assert.equal(删除后.status, 404);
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
