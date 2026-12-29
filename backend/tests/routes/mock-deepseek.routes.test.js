const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const 临时目录 = fs.mkdtempSync(path.join(os.tmpdir(), "ai-knowledge-mock-deepseek-"));
process.env.DB_PATH = path.join(临时目录, "mock-deepseek.db");
process.env.JWT_SECRET = "mock-deepseek-secret";
process.env.JWT_EXPIRES_IN = "2h";

const { 获取数据库实例, 关闭数据库实例, 执行语句 } = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const userRoutes = require("../../src/routes/user.routes");
const learnRoutes = require("../../src/routes/learn.routes");

async function 初始化测试数据库() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);
  await 执行语句(数据库, "DELETE FROM user_roles");
  await 执行语句(数据库, "DELETE FROM roles");
  await 执行语句(数据库, "DELETE FROM users");
}

function 创建测试服务() {
  const app = express();
  app.use(express.json());
  app.use("/api/users", userRoutes);
  app.use("/api/learn", learnRoutes);
  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });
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
  return { status: response.status, body: await response.json() };
}

test("学习端可以读取标注清楚的 DeepSeek 模拟返回", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const 未登录 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/mock/deepseek-first-response",
    });
    assert.equal(未登录.status, 401);

    await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/register",
      body: { username: "mock-learner", password: "12345678", display_name: "模拟学员" },
    });
    const 登录 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/users/login",
      body: { username: "mock-learner", password: "12345678" },
    });
    const 结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/learn/mock/deepseek-first-response",
      token: 登录.body.data.token,
    });

    assert.equal(结果.status, 200);
    assert.equal(结果.body.message, "这是模拟数据，不是真实调用结果");
    assert.match(结果.body.data.标注, /模拟数据/);
    assert.match(结果.body.data.标注, /不是真实调用结果/);
    assert.equal(结果.body.data.响应.object, "chat.completion");
    assert.equal(结果.body.data.响应.model, "deepseek-flash");
    assert.equal(结果.body.data.响应.choices[0].message.role, "assistant");
    assert.equal(结果.body.data.响应.choices[0].finish_reason, "stop");
    assert.equal(结果.body.data.响应.usage.prompt_tokens, 7);
    assert.equal(结果.body.data.响应.usage.completion_tokens, 11);
    assert.equal(结果.body.data.响应.usage.total_tokens, 18);
    assert.equal(JSON.stringify(结果.body).includes("sk-"), false);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((错误) => (错误 ? reject(错误) : resolve()));
    });
  }
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
