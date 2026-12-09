const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
  查询多条,
  执行事务,
} = require("./sqlite");
const { 初始化数据库结构, 初始化默认分类 } = require("./init-schema");
const { 初始化全文检索表 } = require("./init-fts");
const { 初始化向量索引表, 检查向量扩展是否可用 } = require("./init-vec");
const { 初始化入门内容种子 } = require("./seed-learning");
const bcrypt = require("bcryptjs");

const 默认角色列表 = [
  { role_key: "admin", role_name: "系统管理员" },
  { role_key: "maintainer", role_name: "知识维护人员" },
  { role_key: "consumer", role_name: "普通用户" },
];

async function 初始化默认角色(数据库) {
  const 当前时间 = new Date().toISOString();

  await 执行事务(数据库, async () => {
    for (const 角色 of 默认角色列表) {
      const 已存在角色 = await 查询单条(
        数据库,
        "SELECT id FROM roles WHERE role_key = ?",
        [角色.role_key],
      );

      if (已存在角色) {
        continue;
      }

      await 执行语句(
        数据库,
        "INSERT INTO roles (role_key, role_name, created_at) VALUES (?, ?, ?)",
        [角色.role_key, 角色.role_name, 当前时间],
      );
    }
  });
}

async function 初始化默认管理员(数据库) {
  const 当前时间 = new Date().toISOString();
  const 默认管理员用户名 = "admin";
  const 默认管理员密码 = "admin123";
  const 默认管理员显示名 = "系统管理员";
  const 密码哈希 = await bcrypt.hash(默认管理员密码, 10);

  await 执行事务(数据库, async () => {
    const 管理员角色 = await 查询单条(
      数据库,
      "SELECT id FROM roles WHERE role_key = ?",
      ["admin"],
    );

    if (!管理员角色) {
      throw new Error("初始化默认管理员失败：未找到 admin 角色");
    }

    const 已存在管理员 = await 查询单条(
      数据库,
      "SELECT id FROM users WHERE username = ?",
      [默认管理员用户名],
    );

    let 管理员用户ID = 已存在管理员?.id;

    if (管理员用户ID) {
      await 执行语句(
        数据库,
        `UPDATE users
         SET password_hash = ?, display_name = ?, status = ?, updated_at = ?
         WHERE id = ?`,
        [密码哈希, 默认管理员显示名, "active", 当前时间, 管理员用户ID],
      );
    } else {
      const 创建结果 = await 执行语句(
        数据库,
        `INSERT INTO users (
          username,
          password_hash,
          display_name,
          status,
          created_at,
          updated_at
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          默认管理员用户名,
          密码哈希,
          默认管理员显示名,
          "active",
          当前时间,
          当前时间,
        ],
      );

      管理员用户ID = 创建结果.lastID;
    }

    const 已绑定管理员角色 = await 查询单条(
      数据库,
      "SELECT id FROM user_roles WHERE user_id = ? AND role_id = ?",
      [管理员用户ID, 管理员角色.id],
    );

    if (!已绑定管理员角色) {
      await 执行语句(
        数据库,
        "INSERT INTO user_roles (user_id, role_id, created_at) VALUES (?, ?, ?)",
        [管理员用户ID, 管理员角色.id, 当前时间],
      );
    }
  });
}

async function 初始化数据库() {
  const 数据库 = await 获取数据库实例();

  await 初始化数据库结构(数据库);
  await 初始化默认角色(数据库);
  await 初始化默认管理员(数据库);
  await 初始化默认分类(数据库);
  await 初始化全文检索表(数据库);
  await 初始化向量索引表(数据库);
  await 初始化入门内容种子(数据库);

  const 分类统计 = await 查询单条(
    数据库,
    "SELECT COUNT(*) AS total FROM categories",
  );
  const 用户统计 = await 查询单条(
    数据库,
    "SELECT COUNT(*) AS total FROM users",
  );
  const 表列表 = await 查询多条(
    数据库,
    `SELECT name
     FROM sqlite_master
     WHERE type IN ('table', 'view')
     ORDER BY name`,
  );
  const 向量扩展版本 = await 检查向量扩展是否可用(数据库);

  return {
    分类数量: 分类统计.total,
    用户数量: 用户统计.total,
    已初始化对象: 表列表.map((项目) => 项目.name),
    向量扩展版本,
  };
}

async function 执行初始化() {
  try {
    const 结果 = await 初始化数据库();
    console.log("数据库初始化完成");
    console.log(`默认分类数量：${结果.分类数量}`);
    console.log(`用户数量：${结果.用户数量}`);
    console.log(`向量扩展版本：${结果.向量扩展版本}`);
  } catch (错误) {
    console.error(`数据库初始化失败：${错误.message}`);
    process.exitCode = 1;
  } finally {
    await 关闭数据库实例();
  }
}

if (require.main === module) {
  执行初始化();
}

module.exports = {
  初始化数据库,
};
