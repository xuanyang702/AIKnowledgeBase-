const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const 临时目录 = fs.mkdtempSync(path.join(os.tmpdir(), "ai-knowledge-learn-routes-"));
const 测试数据库路径 = path.join(临时目录, "learn-routes.db");

process.env.DB_PATH = 测试数据库路径;
process.env.JWT_SECRET = "learn-route-secret";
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
    [null, "学习测试分类", "learn-category", 1, "active", 当前时间, 当前时间],
  );
}

async function 发送请求(server, { method, pathName, body, token }) {
  const address = server.address();
  const url = `http://127.0.0.1:${address.port}${pathName}`;
  const headers = { "Content-Type": "application/json" };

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
      [roleKey, roleKey === "admin" ? "系统管理员" : "知识维护人员", 当前时间],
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

async function 发布教程和步骤(server, token) {
  const 教程 = await 发送请求(server, {
    method: "POST",
    pathName: "/api/admin/tutorials",
    token,
    body: {
      tutorial_key: "demo-macos",
      title: "示例教程",
      summary: "用于测试的教程",
      target_os: "macos",
    },
  });
  const 教程编号 = 教程.body.data.id;
  const 步骤键 = ["step-a", "step-b", "step-c"];
  const 步骤编号 = [];

  for (let 索引 = 0; 索引 < 步骤键.length; 索引 += 1) {
    const 步骤 = await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/steps`,
      token,
      body: {
        step_key: 步骤键[索引],
        sort_order: 索引 + 1,
        title: 索引 === 1 ? "检索专用步骤甲" : `步骤${索引 + 1}`,
        summary: 索引 === 1 ? "这里写着终端里的 curl" : "简述",
        detail_md: "详细说明",
        code_text: 索引 === 2 ? "curl --version" : "",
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

  return { 教程编号, 步骤编号, 步骤键 };
}

test("普通用户和维护员不能读取原始资料，禁用或改角色会立即生效", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 管理员 = await 注册并登录(server, {
      username: "raw-admin",
      displayName: "资料管理员",
      roleKey: "admin",
    });
    const 学员 = await 注册并登录(server, {
      username: "raw-consumer",
      displayName: "资料学员",
      roleKey: "consumer",
    });
    const 维护员 = await 注册并登录(server, {
      username: "raw-maintainer",
      displayName: "资料维护员",
      roleKey: "maintainer",
    });
    const 分类 = await 查询单条(await 获取数据库实例(), "SELECT id FROM categories LIMIT 1");
    const 创建文档 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/documents",
      token: 管理员.token,
      body: {
        title: "原始资料机密词丙丙",
        file_name: "secret.md",
        file_type: "md",
        file_path: "/uploads/secret.md",
        category_id: 分类.id,
        raw_text: "原始资料机密词丙丙不应该被学员搜到",
      },
    });

    for (const token of [学员.token, 维护员.token]) {
      const 文档列表 = await 发送请求(server, {
        method: "GET",
        pathName: "/api/documents",
        token,
      });
      const 文档详情 = await 发送请求(server, {
        method: "GET",
        pathName: `/api/documents/${创建文档.body.data.id}`,
        token,
      });
      const 片段 = await 发送请求(server, {
        method: "GET",
        pathName: "/api/fragments",
        token,
      });
      const 检索 = await 发送请求(server, {
        method: "POST",
        pathName: "/api/search",
        token,
        body: { query_text: "机密" },
      });
      const 分类树 = await 发送请求(server, {
        method: "GET",
        pathName: "/api/categories/tree",
        token,
      });

      assert.equal(文档列表.status, 403);
      assert.equal(文档详情.status, 403);
      assert.equal(片段.status, 403);
      assert.equal(检索.status, 403);
      assert.equal(分类树.status, 403);
    }

    const 数据库 = await 获取数据库实例();
    await 执行语句(数据库, "UPDATE users SET status = 'disabled' WHERE id = ?", [管理员.userId]);
    const 禁用后 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/documents",
      token: 管理员.token,
    });
    assert.equal(禁用后.status, 403);

    await 执行语句(数据库, "UPDATE users SET status = 'active' WHERE id = ?", [管理员.userId]);
    await 执行语句(数据库, "DELETE FROM user_roles WHERE user_id = ?", [管理员.userId]);
    const 学员角色 = await 查询单条(数据库, "SELECT id FROM roles WHERE role_key = 'consumer'");
    await 执行语句(
      数据库,
      "INSERT INTO user_roles (user_id, role_id, created_at) VALUES (?, ?, ?)",
      [管理员.userId, 学员角色.id, new Date().toISOString()],
    );
    const 降权后 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/documents",
      token: 管理员.token,
    });
    assert.equal(降权后.status, 403);
    assert.equal(JSON.stringify(降权后.body).includes("secret.md"), false);
  } finally {
    server.close();
  }
});

test("学员只能看到已发布教程和步骤，进度按步骤编号保存并在撤回后跳转", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 管理员 = await 注册并登录(server, {
      username: "learn-admin",
      displayName: "学习管理员",
      roleKey: "admin",
    });
    const 学员甲 = await 注册并登录(server, {
      username: "learn-user-a",
      displayName: "学员甲",
      roleKey: "consumer",
    });
    const 学员乙 = await 注册并登录(server, {
      username: "learn-user-b",
      displayName: "学员乙",
      roleKey: "consumer",
    });
    const 维护员 = await 注册并登录(server, {
      username: "learn-maintainer",
      displayName: "学习维护员",
      roleKey: "maintainer",
    });

    const 草稿列表 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials",
      token: 学员甲.token,
    });
    assert.equal(草稿列表.status, 200);
    assert.equal(草稿列表.body.data.length, 0);

    const { 教程编号, 步骤编号, 步骤键 } = await 发布教程和步骤(server, 管理员.token);
    const 直接修改 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/admin/steps/${步骤编号[1]}`,
      token: 管理员.token,
      body: { title: "不能直接改", summary: "不能", sort_order: 2 },
    });
    assert.equal(直接修改.status, 400);

    const 维护员发布 = await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/withdraw`,
      token: 维护员.token,
    });
    assert.equal(维护员发布.status, 403);

    const 详情 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/demo-macos",
      token: 学员甲.token,
    });
    assert.equal(详情.status, 200);
    assert.equal(详情.body.data.steps.length, 3);
    assert.equal(JSON.stringify(详情.body).includes("source_document_id"), false);
    assert.equal(JSON.stringify(详情.body).includes("file_path"), false);
    assert.equal(JSON.stringify(详情.body).includes("raw_text"), false);

    const 完成 = await 发送请求(server, {
      method: "PUT",
      pathName: "/api/learn/tutorials/demo-macos/steps/step-a/progress",
      token: 学员甲.token,
      body: { status: "completed" },
    });
    const 跳过 = await 发送请求(server, {
      method: "PUT",
      pathName: "/api/learn/tutorials/demo-macos/steps/step-b/progress",
      token: 学员甲.token,
      body: { status: "skipped" },
    });
    await 发送请求(server, {
      method: "PUT",
      pathName: "/api/learn/tutorials/demo-macos/position",
      token: 学员甲.token,
      body: { step_key: "step-b" },
    });

    assert.equal(完成.body.data.status, "completed");
    assert.equal(跳过.body.data.progress.completed_count, 1);
    assert.equal(跳过.body.data.progress.skipped_count, 1);
    assert.equal(跳过.body.data.progress.total_count, 3);
    // 已跳过不增加比例：1 个已完成 ÷ 3 个已发布步骤，四舍五入为 33。
    assert.equal(跳过.body.data.progress.percent, 33);

    const 进度列表 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials",
      token: 学员甲.token,
    });
    assert.equal(进度列表.body.data[0].progress.percent, 33);

    const 学员乙详情 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/demo-macos",
      token: 学员乙.token,
    });
    assert.equal(学员乙详情.body.data.progress.completed_count, 0);
    assert.equal(
      学员乙详情.body.data.steps.every((步骤) => 步骤.progress_status === "not_started"),
      true,
    );

    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/steps/${步骤编号[1]}/withdraw`,
      token: 管理员.token,
    });

    const 撤回后 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/demo-macos",
      token: 学员甲.token,
    });
    assert.equal(撤回后.body.data.steps.some((步骤) => 步骤.step_key === "step-b"), false);
    assert.equal(撤回后.body.data.progress.total_count, 2);
    assert.equal(撤回后.body.data.progress.skipped_count, 0);
    assert.equal(撤回后.body.data.progress.completed_count, 1);
    // 已撤回步骤不进分母：1 个已完成 ÷ 2 个仍发布的步骤，比例为 50。
    assert.equal(撤回后.body.data.progress.percent, 50);
    assert.equal(撤回后.body.data.progress.continue_step_key, "step-c");

    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/steps/${步骤编号[2]}/withdraw`,
      token: 管理员.token,
    });
    const 再撤回 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/demo-macos",
      token: 学员甲.token,
    });
    assert.equal(再撤回.body.data.progress.continue_step_key, "step-a");
    assert.equal(再撤回.body.data.progress.percent, 100);

    const 数据库 = await 获取数据库实例();
    const 进度仍在 = await 查询单条(
      数据库,
      "SELECT status FROM learning_progress WHERE user_id = ? AND step_key = ?",
      [学员甲.userId, "step-b"],
    );
    assert.equal(进度仍在.status, "skipped");

    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/steps/${步骤编号[1]}/to-draft`,
      token: 管理员.token,
    });
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/withdraw`,
      token: 管理员.token,
    });
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/to-draft`,
      token: 管理员.token,
    });
    const 调整顺序 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/admin/tutorials/${教程编号}/steps/order`,
      token: 管理员.token,
      body: { step_ids: [步骤编号[2], 步骤编号[0], 步骤编号[1]] },
    });
    assert.equal(调整顺序.status, 200);
    assert.equal(调整顺序.body.data[1].step_key, 步骤键[0]);

    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/steps/${步骤编号[1]}/publish`,
      token: 管理员.token,
    });
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/steps/${步骤编号[2]}/to-draft`,
      token: 管理员.token,
    });
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/steps/${步骤编号[2]}/publish`,
      token: 管理员.token,
    });
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/tutorials/${教程编号}/publish`,
      token: 管理员.token,
    });

    const 重排后 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/tutorials/demo-macos",
      token: 学员甲.token,
    });
    const 步骤乙 = 重排后.body.data.steps.find((步骤) => 步骤.step_key === "step-b");
    assert.equal(步骤乙.progress_status, "skipped");
    assert.notEqual(重排后.body.data.steps[1].step_key, "step-b");
  } finally {
    server.close();
  }
});

test("学习搜索只返回已发布教程和常见问题，没有结果时明确提示未找到", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 管理员 = await 注册并登录(server, {
      username: "search-admin",
      displayName: "搜索管理员",
      roleKey: "admin",
    });
    const 学员 = await 注册并登录(server, {
      username: "search-user",
      displayName: "搜索学员",
      roleKey: "consumer",
    });
    const { 教程编号 } = await 发布教程和步骤(server, 管理员.token);
    const 分类 = await 查询单条(await 获取数据库实例(), "SELECT id FROM categories LIMIT 1");
    await 发送请求(server, {
      method: "POST",
      pathName: "/api/documents",
      token: 管理员.token,
      body: {
        title: "原始资料机密词丙丙",
        file_name: "secret.md",
        file_type: "md",
        file_path: "/uploads/secret.md",
        category_id: 分类.id,
        raw_text: "原始资料机密词丙丙只应留在原始资料里",
      },
    });

    const 问题 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/admin/faqs",
      token: 管理员.token,
      body: {
        faq_key: "faq-curl",
        title: "curl 找不到时看哪里",
        summary: "先确认终端里的 curl",
        detail_md: "这是一条已发布常见问题",
        tutorial_id: 教程编号,
        step_id: (await 发送请求(server, {
          method: "GET",
          pathName: `/api/admin/tutorials/${教程编号}`,
          token: 管理员.token,
        })).body.data.steps[0].id,
      },
    });
    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/faqs/${问题.body.data.id}/publish`,
      token: 管理员.token,
    });

    const 命中 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/learn/search",
      token: 学员.token,
      body: { keyword: "检索专用步骤甲" },
    });
    const 问题命中 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/learn/search",
      token: 学员.token,
      body: { keyword: "常见问题" },
    });
    const 未找到 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/learn/search",
      token: 学员.token,
      body: { keyword: "完全不存在的检索词乙乙乙" },
    });
    const 原始资料 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/learn/search",
      token: 学员.token,
      body: { keyword: "原始资料机密词丙丙" },
    });

    assert.equal(命中.status, 200);
    assert.equal(命中.body.data.list.length, 1);
    assert.equal(命中.body.data.list[0].content_type, "tutorial_step");
    assert.equal(命中.body.data.list[0].step_key, "step-b");
    const 常见问题结果 = 问题命中.body.data.list.find((项) => 项.content_type === "faq");
    assert.equal(Boolean(常见问题结果), true);
    assert.equal(常见问题结果.tutorial_key, "demo-macos");
    assert.equal(Boolean(常见问题结果.step_key), true);
    assert.equal(未找到.body.message, "未找到相关内容");
    assert.deepEqual(未找到.body.data.list, []);
    assert.equal(原始资料.body.message, "未找到相关内容");
    assert.equal(JSON.stringify(命中.body).includes("file_path"), false);

    await 发送请求(server, {
      method: "POST",
      pathName: `/api/admin/faqs/${问题.body.data.id}/withdraw`,
      token: 管理员.token,
    });
    const 撤回后 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/learn/search",
      token: 学员.token,
      body: { keyword: "curl 找不到时看哪里" },
    });
    assert.equal(撤回后.body.data.list.length, 0);
  } finally {
    server.close();
  }
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
