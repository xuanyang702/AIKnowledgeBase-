const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const 临时目录 = fs.mkdtempSync(path.join(os.tmpdir(), "ai-knowledge-chapter15-"));
const 测试数据库路径 = path.join(临时目录, "chapter15.db");

process.env.DB_PATH = 测试数据库路径;
process.env.JWT_SECRET = "chapter15-gap-secret";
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
const documentRoutes = require("../../src/routes/document.routes");
const fragmentRoutes = require("../../src/routes/fragment.routes");
const searchRoutes = require("../../src/routes/search.routes");
const learnRoutes = require("../../src/routes/learn.routes");
const adminContentRoutes = require("../../src/routes/admin-content.routes");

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
  const response = await fetch(`http://127.0.0.1:${address.port}${pathName}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  return {
    status: response.status,
    body: await response.json(),
  };
}

function 创建测试服务() {
  const app = express();
  app.use(express.json());
  app.use("/api/users", userRoutes);
  app.use("/api/documents", documentRoutes);
  app.use("/api/fragments", fragmentRoutes);
  app.use("/api/search", searchRoutes);
  app.use("/api/learn", learnRoutes);
  app.use("/api/admin", adminContentRoutes);

  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });
}

function 关闭服务(server) {
  return new Promise((resolve, reject) => {
    server.close((错误) => (错误 ? reject(错误) : resolve()));
  });
}

async function 注册并登录(server, { username, roleKey }) {
  await 发送请求(server, {
    method: "POST",
    pathName: "/api/users/register",
    body: {
      username,
      password: "12345678",
      display_name: username,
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

  return {
    token: 登录结果.body.data.token,
    userId: 登录结果.body.data.user.id,
  };
}

async function 发布两步教程(server, token) {
  const 教程 = await 发送请求(server, {
    method: "POST",
    pathName: "/api/admin/tutorials",
    token,
    body: {
      tutorial_key: "gap-tutorial",
      title: "缺口教程",
      summary: "用来补第 15 章缺口",
      target_os: "macos",
    },
  });
  const 教程编号 = 教程.body.data.id;
  const 步骤编号 = [];

  for (const [索引, 步骤键] of ["step-1", "step-2"].entries()) {
    const 步骤 = await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/steps`,
      token,
      body: {
        step_key: 步骤键,
        sort_order: 索引 + 1,
        title: `步骤${索引 + 1}`,
        summary: "简述",
      },
    });
    步骤编号.push(步骤.body.data.id);
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/steps/${步骤.body.data.id}/publish`,
      token,
    });
  }

  await 发送请求(server, {
    method: "POST",
    pathName: `/api/admin/tutorials/${教程编号}/publish`,
    token,
  });

  return { 教程编号, 步骤编号 };
}

test("重新登录后进度仍在，上次位置仍是已发布步骤，并且可以改回状态", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 管理员 = await 注册并登录(server, { username: "gap-admin", roleKey: "admin" });
    const 学员 = await 注册并登录(server, { username: "gap-learner", roleKey: "consumer" });
    await 发布两步教程(server, 管理员.token);

    const 标记完成 = await 发送请求(server, {
      method: "PUT",
      pathName: "/api/learn/tutorials/gap-tutorial/steps/step-1/progress",
      token: 学员.token,
      body: { status: "completed" },
    });
    assert.equal(标记完成.body.data.progress.percent, 50);

    await 发送请求(server, {
      method: "PUT",
      pathName: "/api/learn/tutorials/gap-tutorial/position",
      token: 学员.token,
      body: { step_key: "step-2" },
    });
    const 离开前 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/gap-tutorial",
      token: 学员.token,
    });
    assert.equal(离开前.body.data.progress.continue_step_key, "step-2");
    assert.equal(离开前.body.data.progress.last_step_key, "step-2");

    const 再次登录 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/login",
      body: { username: "gap-learner", password: "12345678" },
    });
    const 新令牌 = 再次登录.body.data.token;
    assert.equal(再次登录.status, 200);

    const 回来后 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/gap-tutorial",
      token: 新令牌,
    });
    assert.equal(
      回来后.body.data.steps.find((步骤) => 步骤.step_key === "step-1").progress_status,
      "completed",
    );
    assert.equal(回来后.body.data.progress.percent, 50);
    assert.equal(回来后.body.data.progress.continue_step_key, "step-2");

    const 改成跳过 = await 发送请求(server, {
      method: "PUT",
      pathName: "/api/learn/tutorials/gap-tutorial/steps/step-1/progress",
      token: 新令牌,
      body: { status: "skipped" },
    });
    assert.equal(改成跳过.body.data.status, "skipped");
    assert.equal(改成跳过.body.data.progress.percent, 0);
    assert.equal(改成跳过.body.data.progress.skipped_count, 1);

    const 改回完成 = await 发送请求(server, {
      method: "PUT",
      pathName: "/api/learn/tutorials/gap-tutorial/steps/step-1/progress",
      token: 新令牌,
      body: { status: "completed" },
    });
    assert.equal(改回完成.body.data.status, "completed");
    assert.equal(改回完成.body.data.progress.percent, 50);
  } finally {
    await 关闭服务(server);
  }
});

test("删除已有学习进度的步骤时改为撤回，记录保留且不计入比例", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 管理员 = await 注册并登录(server, { username: "delete-admin", roleKey: "admin" });
    const 学员 = await 注册并登录(server, { username: "delete-learner", roleKey: "consumer" });
    const { 教程编号, 步骤编号 } = await 发布两步教程(server, 管理员.token);

    await 发送请求(server, {
      method: "PUT",
      pathName: "/api/learn/tutorials/gap-tutorial/steps/step-1/progress",
      token: 学员.token,
      body: { status: "completed" },
    });

    const 学员删步骤 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/admin/steps/${步骤编号[0]}`,
      token: 学员.token,
    });
    assert.equal(学员删步骤.status, 403);

    const 删除 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/admin/steps/${步骤编号[0]}`,
      token: 管理员.token,
    });
    assert.equal(删除.status, 200);
    assert.equal(删除.body.message, "该步骤已有学习记录，已改为撤回");
    assert.equal(删除.body.data.removed, false);
    assert.equal(删除.body.data.step.status, "withdrawn");

    const 学员看到的 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/gap-tutorial",
      token: 学员.token,
    });
    assert.equal(学员看到的.body.data.steps.some((步骤) => 步骤.step_key === "step-1"), false);
    assert.equal(学员看到的.body.data.progress.total_count, 1);
    assert.equal(学员看到的.body.data.progress.completed_count, 0);
    assert.equal(学员看到的.body.data.progress.percent, 0);

    const 进度仍在 = await 查询单条(
      await 获取数据库实例(),
      "SELECT status FROM learning_progress WHERE user_id = ? AND step_key = ?",
      [学员.userId, "step-1"],
    );
    assert.equal(进度仍在.status, "completed");

    const 管理详情 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/admin/tutorials/${教程编号}`,
      token: 管理员.token,
    });
    const 被删步骤 = 管理详情.body.data.steps.find((步骤) => 步骤.step_key === "step-1");
    assert.equal(被删步骤.status, "withdrawn");
    assert.equal(管理详情.body.data.logs.some((记录) => 记录.action === "publish"), true);
    assert.equal(
      管理详情.body.data.logs.some((记录) => 记录.action === "withdraw" && 记录.note === "已有学习记录，改为撤回，不物理删除"),
      true,
    );
  } finally {
    await 关闭服务(server);
  }
});

test("普通用户不能调用管理端步骤接口", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 管理员 = await 注册并登录(server, { username: "step-admin", roleKey: "admin" });
    const 学员 = await 注册并登录(server, { username: "step-learner", roleKey: "consumer" });
    const 教程 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/admin/tutorials",
      token: 管理员.token,
      body: {
        tutorial_key: "step-guard",
        title: "步骤权限",
        summary: "草稿",
        target_os: "macos",
      },
    });

    const 越权 = await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程.body.data.id}/steps`,
      token: 学员.token,
      body: { step_key: "hidden", sort_order: 1, title: "不该建成", summary: "学员" },
    });
    assert.equal(越权.status, 403);
  } finally {
    await 关闭服务(server);
  }
});

test("未登录调用学习端接口应返回 401", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 路径列表 = [
      ["GET", "/api/learn/tutorials"],
      ["GET", "/api/learn/tutorials/deepseek-macos-first-call"],
      ["PUT", "/api/learn/tutorials/deepseek-macos-first-call/position"],
      ["PUT", "/api/learn/tutorials/deepseek-macos-first-call/steps/prepare/progress"],
      ["POST", "/api/learn/search"],
      ["GET", "/api/learn/assets/1"],
      ["GET", "/api/learn/mock/deepseek-first-response"],
    ];

    for (const [方法, 路径] of 路径列表) {
      const 响应 = await 发送请求(server, {
        method: 方法,
        pathName: 路径,
        body: 方法 === "GET" ? undefined : { keyword: "curl", step_key: "prepare", status: "completed" },
      });

      assert.equal(响应.status, 401, `${方法} ${路径}`);
      assert.equal(响应.body.code, 401, `${方法} ${路径}`);
    }
  } finally {
    await 关闭服务(server);
  }
});

test("普通用户和维护员调用原始资料写接口和检索接口应返回 403", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 学员 = await 注册并登录(server, { username: "raw-learner", roleKey: "consumer" });
    const 维护员 = await 注册并登录(server, { username: "raw-maintainer", roleKey: "maintainer" });
    const 请求列表 = [
      ["POST", "/api/documents"],
      ["DELETE", "/api/documents/1"],
      ["POST", "/api/fragments"],
      ["POST", "/api/search"],
      ["POST", "/api/search/fts"],
      ["POST", "/api/search/vector"],
      ["POST", "/api/search/hybrid"],
    ];

    for (const 账号 of [学员, 维护员]) {
      for (const [方法, 路径] of 请求列表) {
        const 响应 = await 发送请求(server, {
          method: 方法,
          pathName: 路径,
          token: 账号.token,
          body: { title: "不行", query_text: "机密", fragments: [] },
        });

        assert.equal(响应.status, 403, `${账号.userId} ${方法} ${路径}`);
        assert.equal(响应.body.code, 403, `${方法} ${路径}`);
      }
    }
  } finally {
    await 关闭服务(server);
  }
});

test("普通用户的学习端响应不含服务器文件路径和原始资料编号", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 管理员 = await 注册并登录(server, { username: "field-admin", roleKey: "admin" });
    const 学员 = await 注册并登录(server, { username: "field-learner", roleKey: "consumer" });
    const 数据库 = await 获取数据库实例();
    const 当前时间 = new Date().toISOString();
    const 原文 = "仅原始资料里的句子丙丙丙";
    const 分类 = await 执行语句(
      数据库,
      `INSERT INTO categories (
        parent_id, category_name, category_code, sort_order, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [null, "字段隔离分类", "field-category", 1, "active", 当前时间, 当前时间],
    );
    const 文档 = await 执行语句(
      数据库,
      `INSERT INTO documents (
        title, file_name, file_type, file_path, category_id, upload_user_id, raw_text,
        process_status, chunk_count, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        "字段隔离原始资料",
        "secret.md",
        "md",
        "/uploads/secret-field.md",
        分类.lastID,
        管理员.userId,
        原文,
        "processed",
        0,
        当前时间,
        当前时间,
      ],
    );
    const 教程 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/admin/tutorials",
      token: 管理员.token,
      body: {
        tutorial_key: "field-tutorial",
        title: "字段隔离教程",
        summary: "学员不该看到原始资料编号",
        target_os: "macos",
      },
    });
    const 步骤 = await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程.body.data.id}/steps`,
      token: 管理员.token,
      body: {
        step_key: "field-step",
        sort_order: 1,
        title: "字段隔离步骤甲",
        summary: "只给学员看的简述",
        source_document_id: 文档.lastID,
      },
    });
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/steps/${步骤.body.data.id}/publish`,
      token: 管理员.token,
    });
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程.body.data.id}/publish`,
      token: 管理员.token,
    });

    const 列表 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials",
      token: 学员.token,
    });
    const 详情 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/field-tutorial",
      token: 学员.token,
    });
    const 搜索 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/learn/search",
      token: 学员.token,
      body: { keyword: "字段隔离步骤甲" },
    });

    assert.equal(详情.status, 200);
    assert.equal(详情.body.data.steps[0].title, "字段隔离步骤甲");
    assert.equal(搜索.body.data.list.length > 0, true);

    for (const 响应 of [列表, 详情, 搜索]) {
      const 文本 = JSON.stringify(响应.body);
      assert.equal(文本.includes("file_path"), false);
      assert.equal(文本.includes("source_document_id"), false);
      assert.equal(文本.includes("raw_text"), false);
      assert.equal(文本.includes("stored_name"), false);
      assert.equal(文本.includes(原文), false);
      assert.equal(文本.includes("/uploads/secret-field.md"), false);
    }
  } finally {
    await 关闭服务(server);
  }
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
