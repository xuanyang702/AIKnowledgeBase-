const test = require("node:test");
const assert = require("node:assert/strict");

const { 创建角色中间件 } = require("../../src/middlewares/role.middleware");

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

test("admin 角色应可访问所有受保护接口", async () => {
  const 中间件 = 创建角色中间件(["maintainer"]);
  const req = {
    user: {
      id: 1,
      roles: ["admin"],
    },
  };
  const res = 创建响应对象();
  let 是否调用下一步 = false;

  await 中间件(req, res, () => {
    是否调用下一步 = true;
  });

  assert.equal(是否调用下一步, true);
  assert.equal(res.body, null);
});

test("maintainer 角色应可访问维护相关接口", async () => {
  const 中间件 = 创建角色中间件(["maintainer"]);
  const req = {
    user: {
      id: 2,
      roles: ["maintainer"],
    },
  };
  const res = 创建响应对象();
  let 是否调用下一步 = false;

  await 中间件(req, res, () => {
    是否调用下一步 = true;
  });

  assert.equal(是否调用下一步, true);
});

test("consumer 角色应仅在允许 consumer 权限的接口中放行", async () => {
  const 中间件 = 创建角色中间件(["consumer"]);
  const req = {
    user: {
      id: 3,
      roles: ["consumer"],
    },
  };
  const res = 创建响应对象();
  let 是否调用下一步 = false;

  await 中间件(req, res, () => {
    是否调用下一步 = true;
  });

  assert.equal(是否调用下一步, true);
});

test("无权限时应返回统一中文 403 响应", async () => {
  const 中间件 = 创建角色中间件(["admin"]);
  const req = {
    user: {
      id: 5,
      roles: ["maintainer"],
    },
  };
  const res = 创建响应对象();
  let 是否调用下一步 = false;

  await 中间件(req, res, () => {
    是否调用下一步 = true;
  });

  assert.equal(是否调用下一步, false);
  assert.equal(res.statusCode, 403);
  assert.deepEqual(res.body, {
    code: 403,
    message: "暂无权限访问该接口",
    data: null,
  });
});

test("缺少角色信息时应返回统一中文 403 响应", async () => {
  const 中间件 = 创建角色中间件(["consumer"]);
  const req = {
    user: {
      id: 6,
    },
  };
  const res = 创建响应对象();
  let 是否调用下一步 = false;

  await 中间件(req, res, () => {
    是否调用下一步 = true;
  });

  assert.equal(是否调用下一步, false);
  assert.equal(res.statusCode, 403);
  assert.deepEqual(res.body, {
    code: 403,
    message: "暂无权限访问该接口",
    data: null,
  });
});
