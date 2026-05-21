const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");

const 临时目录 = fs.mkdtempSync(path.join(os.tmpdir(), "ai-knowledge-user-model-"));
const 测试数据库路径 = path.join(临时目录, "user-model.db");

process.env.DB_PATH = 测试数据库路径;

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const 用户模型 = require("../../src/models/user.model");

async function 初始化测试数据库() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);

  await 执行语句(数据库, "DELETE FROM user_roles");
  await 执行语句(数据库, "DELETE FROM roles");
  await 执行语句(数据库, "DELETE FROM users");

  return 数据库;
}

async function 创建测试角色(数据库) {
  const 当前时间 = new Date().toISOString();

  const 管理员角色 = await 执行语句(
    数据库,
    "INSERT INTO roles (role_key, role_name, created_at) VALUES (?, ?, ?)",
    ["admin", "系统管理员", 当前时间],
  );
  const 维护人员角色 = await 执行语句(
    数据库,
    "INSERT INTO roles (role_key, role_name, created_at) VALUES (?, ?, ?)",
    ["maintainer", "知识维护人员", 当前时间],
  );

  return {
    管理员角色ID: 管理员角色.lastID,
    维护人员角色ID: 维护人员角色.lastID,
  };
}

test("createUser 应创建用户并自动加密密码", async () => {
  await 初始化测试数据库();

  const 创建结果 = await 用户模型.createUser({
    username: "zhangsan",
    password: "123456",
    display_name: "张三",
    status: "active",
  });

  const 已创建用户 = await 用户模型.getUserById(创建结果.id);

  assert.equal(创建结果.username, "zhangsan");
  assert.equal(已创建用户.display_name, "张三");
  assert.notEqual(已创建用户.password_hash, "123456");
  assert.equal(
    await bcrypt.compare("123456", 已创建用户.password_hash),
    true,
  );
});

test("getUserById 与 getUserByUsername 应返回对应用户", async () => {
  await 初始化测试数据库();

  const 创建结果 = await 用户模型.createUser({
    username: "lisi",
    password: "abcdef",
    display_name: "李四",
  });

  const 按ID查询结果 = await 用户模型.getUserById(创建结果.id);
  const 按用户名查询结果 = await 用户模型.getUserByUsername("lisi");

  assert.equal(按ID查询结果.username, "lisi");
  assert.equal(按用户名查询结果.id, 创建结果.id);
});

test("updateUser 应更新用户信息并在修改密码时重新加密", async () => {
  await 初始化测试数据库();

  const 创建结果 = await 用户模型.createUser({
    username: "wangwu",
    password: "old-password",
    display_name: "王五",
  });

  await 用户模型.updateUser(创建结果.id, {
    display_name: "王五已更新",
    status: "disabled",
    password: "new-password",
  });

  const 更新后用户 = await 用户模型.getUserById(创建结果.id);

  assert.equal(更新后用户.display_name, "王五已更新");
  assert.equal(更新后用户.status, "disabled");
  assert.equal(
    await bcrypt.compare("new-password", 更新后用户.password_hash),
    true,
  );
});

test("deleteUser 应删除用户及其角色关联", async () => {
  const 数据库 = await 初始化测试数据库();
  const { 管理员角色ID } = await 创建测试角色(数据库);
  const 创建结果 = await 用户模型.createUser({
    username: "zhaoliu",
    password: "delete-me",
    display_name: "赵六",
  });

  await 执行语句(
    数据库,
    "INSERT INTO user_roles (user_id, role_id, created_at) VALUES (?, ?, ?)",
    [创建结果.id, 管理员角色ID, new Date().toISOString()],
  );

  const 删除结果 = await 用户模型.deleteUser(创建结果.id);
  const 已删除用户 = await 用户模型.getUserById(创建结果.id);
  const 角色关联 = await 查询单条(
    数据库,
    "SELECT id FROM user_roles WHERE user_id = ?",
    [创建结果.id],
  );

  assert.equal(删除结果, true);
  assert.equal(已删除用户, undefined);
  assert.equal(角色关联, undefined);
});

test("listUsers 应支持分页查询用户列表", async () => {
  await 初始化测试数据库();

  await 用户模型.createUser({
    username: "user01",
    password: "password01",
    display_name: "用户一",
  });
  await 用户模型.createUser({
    username: "user02",
    password: "password02",
    display_name: "用户二",
  });
  await 用户模型.createUser({
    username: "user03",
    password: "password03",
    display_name: "用户三",
  });

  const 分页结果 = await 用户模型.listUsers({
    page: 2,
    pageSize: 1,
  });

  assert.equal(分页结果.total, 3);
  assert.equal(分页结果.page, 2);
  assert.equal(分页结果.pageSize, 1);
  assert.equal(分页结果.list.length, 1);
});

test("getUserRole 应返回用户角色权限列表", async () => {
  const 数据库 = await 初始化测试数据库();
  const { 管理员角色ID, 维护人员角色ID } = await 创建测试角色(数据库);
  const 创建结果 = await 用户模型.createUser({
    username: "sunqi",
    password: "role-pass",
    display_name: "孙七",
  });

  await 执行语句(
    数据库,
    "INSERT INTO user_roles (user_id, role_id, created_at) VALUES (?, ?, ?)",
    [创建结果.id, 管理员角色ID, new Date().toISOString()],
  );
  await 执行语句(
    数据库,
    "INSERT INTO user_roles (user_id, role_id, created_at) VALUES (?, ?, ?)",
    [创建结果.id, 维护人员角色ID, new Date().toISOString()],
  );

  const 角色列表 = await 用户模型.getUserRole(创建结果.id);

  assert.equal(角色列表.length, 2);
  assert.deepEqual(
    角色列表.map((角色) => 角色.role_key),
    ["admin", "maintainer"],
  );
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
