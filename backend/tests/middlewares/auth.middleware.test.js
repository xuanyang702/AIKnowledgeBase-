const test = require("node:test");
const assert = require("node:assert/strict");

process.env.JWT_SECRET = "test-jwt-secret";
process.env.JWT_EXPIRES_IN = "2h";

const {
  生成访问令牌,
  验证访问令牌,
  身份认证中间件,
} = require("../../src/middlewares/auth.middleware");

function 创建响应对象() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test("生成访问令牌后应可成功验证并解析用户信息", async () => {
  const token = await 生成访问令牌({
    id: 1,
    username: "zhangsan",
    roles: ["admin"],
  });

  const payload = await 验证访问令牌(token);

  assert.equal(payload.id, 1);
  assert.equal(payload.username, "zhangsan");
  assert.deepEqual(payload.roles, ["admin"]);
});

test("身份认证中间件在缺少令牌时应返回中文错误", async () => {
  const req = {
    headers: {},
  };
  const res = 创建响应对象();
  let 是否调用下一步 = false;

  await 身份认证中间件(req, res, () => {
    是否调用下一步 = true;
  });

  assert.equal(是否调用下一步, false);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, {
    code: 401,
    data: {},
    message: "未提供访问令牌",
  });
});

test("身份认证中间件在令牌无效时应返回中文错误", async () => {
  const req = {
    headers: {
      authorization: "Bearer invalid-token",
    },
  };
  const res = 创建响应对象();
  let 是否调用下一步 = false;

  await 身份认证中间件(req, res, () => {
    是否调用下一步 = true;
  });

  assert.equal(是否调用下一步, false);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(res.body, {
    code: 401,
    data: {},
    message: "访问令牌无效",
  });
});

test("身份认证中间件应将令牌中的用户信息挂载到请求对象", async () => {
  const token = await 生成访问令牌({
    id: 2,
    username: "lisi",
    roles: ["maintainer"],
  });
  const req = {
    headers: {
      authorization: `Bearer ${token}`,
    },
  };
  const res = 创建响应对象();
  let 是否调用下一步 = false;

  await 身份认证中间件(req, res, () => {
    是否调用下一步 = true;
  });

  assert.equal(是否调用下一步, true);
  assert.equal(req.user.id, 2);
  assert.equal(req.user.username, "lisi");
  assert.deepEqual(req.user.roles, ["maintainer"]);
});

test("验证访问令牌在令牌过期时应抛出中文错误", async () => {
  process.env.JWT_EXPIRES_IN = "1ms";
  const token = await 生成访问令牌({
    id: 3,
    username: "wangwu",
    roles: ["consumer"],
  });

  await new Promise((resolve) => {
    setTimeout(resolve, 10);
  });

  await assert.rejects(
    () => 验证访问令牌(token),
    /访问令牌已过期/,
  );

  process.env.JWT_EXPIRES_IN = "2h";
});
