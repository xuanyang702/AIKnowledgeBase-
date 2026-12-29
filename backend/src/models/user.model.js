const bcrypt = require("bcryptjs");
const {
  获取数据库实例,
  执行语句,
  查询单条,
  查询多条,
  执行事务,
} = require("../db/sqlite");

const 默认密码加密轮次 = 10;

/**
 * 创建新用户。
 * 参数：
 * - userData.username：用户名，必须唯一
 * - userData.password：明文密码，方法内部会自动加密
 * - userData.display_name：用户中文显示名
 * - userData.status：用户状态，可选，默认 active
 * 返回值：
 * - Promise<object>：返回新创建的用户基础信息
 * 异常：
 * - 当参数不完整、密码加密失败或数据库写入失败时抛出错误
 */
async function createUser(userData) {
  if (!userData?.username || !userData?.password || !userData?.display_name) {
    throw new Error("创建用户失败：用户名、密码和显示名称不能为空");
  }

  const 数据库 = await 获取数据库实例();
  const 当前时间 = new Date().toISOString();
  const 密码哈希 = await bcrypt.hash(userData.password, 默认密码加密轮次);
  const 状态 = userData.status || "active";

  const 写入结果 = await 执行语句(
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
      userData.username,
      密码哈希,
      userData.display_name,
      状态,
      当前时间,
      当前时间,
    ],
  );

  return getUserById(写入结果.lastID);
}

/**
 * 根据用户 ID 查询单个用户。
 * 参数：
 * - userId：用户主键 ID
 * 返回值：
 * - Promise<object | undefined>：存在时返回用户对象，不存在时返回 undefined
 * 异常：
 * - 当数据库查询失败时抛出错误
 */
async function getUserById(userId) {
  const 数据库 = await 获取数据库实例();

  return 查询单条(
    数据库,
    `SELECT
      id,
      username,
      password_hash,
      display_name,
      status,
      created_at,
      updated_at
    FROM users
    WHERE id = ?`,
    [userId],
  );
}

/**
 * 根据用户名查询单个用户。
 * 参数：
 * - username：用户名
 * 返回值：
 * - Promise<object | undefined>：存在时返回用户对象，不存在时返回 undefined
 * 异常：
 * - 当数据库查询失败时抛出错误
 */
async function getUserByUsername(username) {
  const 数据库 = await 获取数据库实例();

  return 查询单条(
    数据库,
    `SELECT
      id,
      username,
      password_hash,
      display_name,
      status,
      created_at,
      updated_at
    FROM users
    WHERE username = ?`,
    [username],
  );
}

/**
 * 更新用户信息。
 * 参数：
 * - userId：待更新用户 ID
 * - updateData：允许更新 display_name、status、password
 * 返回值：
 * - Promise<object>：返回更新后的用户对象
 * 异常：
 * - 当没有可更新字段、密码加密失败或数据库更新失败时抛出错误
 */
async function updateUser(userId, updateData) {
  const 可更新字段 = [];
  const 参数列表 = [];

  if (updateData.display_name !== undefined) {
    可更新字段.push("display_name = ?");
    参数列表.push(updateData.display_name);
  }

  if (updateData.status !== undefined) {
    可更新字段.push("status = ?");
    参数列表.push(updateData.status);
  }

  if (updateData.password !== undefined) {
    const 密码哈希 = await bcrypt.hash(updateData.password, 默认密码加密轮次);
    可更新字段.push("password_hash = ?");
    参数列表.push(密码哈希);
  }

  if (可更新字段.length === 0) {
    throw new Error("更新用户失败：未提供可更新字段");
  }

  参数列表.push(new Date().toISOString(), userId);

  const 数据库 = await 获取数据库实例();
  await 执行语句(
    数据库,
    `UPDATE users
     SET ${可更新字段.join(", ")}, updated_at = ?
     WHERE id = ?`,
    参数列表,
  );

  return getUserById(userId);
}

/**
 * 删除用户。
 * 参数：
 * - userId：待删除用户 ID
 * 返回值：
 * - Promise<boolean>：删除成功返回 true；未删除任何记录返回 false
 * 异常：
 * - 当删除角色关联或用户记录失败时抛出错误
 */
async function 用户仍被引用(userId) {
  const 数据库 = await 获取数据库实例();
  const 引用检查 = [
    ["SELECT id FROM documents WHERE upload_user_id = ? LIMIT 1", userId],
    ["SELECT id FROM search_logs WHERE user_id = ? LIMIT 1", userId],
    ["SELECT id FROM tutorials WHERE created_by = ? OR updated_by = ? LIMIT 1", userId, userId],
    ["SELECT id FROM faqs WHERE created_by = ? OR updated_by = ? LIMIT 1", userId, userId],
    ["SELECT id FROM tutorial_assets WHERE uploaded_by = ? LIMIT 1", userId],
    ["SELECT id FROM content_operation_logs WHERE operator_id = ? LIMIT 1", userId],
  ];

  for (const [语句, ...参数] of 引用检查) {
    try {
      const 命中 = await 查询单条(数据库, 语句, 参数);
      if (命中) {
        return true;
      }
    } catch (error) {
      // 学习相关表在旧库或局部测试库里可能还不存在，忽略缺表错误。
      if (!String(error.message || "").includes("no such table")) {
        throw error;
      }
    }
  }

  return false;
}

async function deleteUser(userId) {
  const 数据库 = await 获取数据库实例();

  return 执行事务(数据库, async () => {
    await 执行语句(
      数据库,
      "DELETE FROM user_roles WHERE user_id = ?",
      [userId],
    );

    const 删除结果 = await 执行语句(
      数据库,
      "DELETE FROM users WHERE id = ?",
      [userId],
    );

    return 删除结果.changes > 0;
  });
}

/**
 * 分页查询用户列表。
 * 参数：
 * - options.page：页码，从 1 开始
 * - options.pageSize：每页数量
 * 返回值：
 * - Promise<object>：返回 total、page、pageSize 和 list
 * 异常：
 * - 当分页参数非法或数据库查询失败时抛出错误
 */
async function listUsers(options = {}) {
  const page = Number(options.page || 1);
  const pageSize = Number(options.pageSize || 10);

  if (page < 1 || pageSize < 1) {
    throw new Error("查询用户列表失败：分页参数必须大于 0");
  }

  const offset = (page - 1) * pageSize;
  const 数据库 = await 获取数据库实例();
  const 总数结果 = await 查询单条(
    数据库,
    "SELECT COUNT(*) AS total FROM users",
  );
  const 用户列表 = await 查询多条(
    数据库,
    `SELECT
      id,
      username,
      display_name,
      status,
      created_at,
      updated_at
    FROM users
    ORDER BY id ASC
    LIMIT ? OFFSET ?`,
    [pageSize, offset],
  );

  return {
    total: 总数结果.total,
    page,
    pageSize,
    list: 用户列表,
  };
}

/**
 * 获取用户拥有的角色权限。
 * 参数：
 * - userId：用户 ID
 * 返回值：
 * - Promise<Array<object>>：返回角色列表，包含角色标识和角色中文名称
 * 异常：
 * - 当数据库查询失败时抛出错误
 */
async function getUserRole(userId) {
  const 数据库 = await 获取数据库实例();

  return 查询多条(
    数据库,
    `SELECT
      roles.id,
      roles.role_key,
      roles.role_name,
      roles.created_at
    FROM user_roles
    INNER JOIN roles ON roles.id = user_roles.role_id
    WHERE user_roles.user_id = ?
    ORDER BY roles.id ASC`,
    [userId],
  );
}

module.exports = {
  createUser,
  getUserById,
  getUserByUsername,
  updateUser,
  deleteUser,
  用户仍被引用,
  listUsers,
  getUserRole,
};
