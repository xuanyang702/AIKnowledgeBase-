const bcrypt = require("bcryptjs");
const 用户模型 = require("../models/user.model");
const { 生成访问令牌 } = require("../middlewares/auth.middleware");
const { 校验新密码 } = require("../utils/password-policy");
const {
  获取数据库实例,
  执行语句,
  查询单条,
  查询多条,
  执行事务,
} = require("../db/sqlite");

const 支持的角色标识 = new Set(["admin", "maintainer", "consumer"]);

function 返回成功(res, data, message = "操作成功", statusCode = 200) {
  res.status(statusCode).json({
    code: statusCode,
    data,
    message,
  });
}

function 返回失败(res, message, statusCode = 400) {
  res.status(statusCode).json({
    code: statusCode,
    data: null,
    message,
  });
}

async function 确保角色存在(roleKey) {
  const 数据库 = await 获取数据库实例();
  const 已存在角色 = await 查询单条(
    数据库,
    "SELECT id, role_key, role_name FROM roles WHERE role_key = ?",
    [roleKey],
  );

  if (已存在角色) {
    return 已存在角色;
  }

  const 角色名称映射 = {
    admin: "系统管理员",
    maintainer: "知识维护人员",
    consumer: "普通用户",
  };
  const 当前时间 = new Date().toISOString();
  const 写入结果 = await 执行语句(
    数据库,
    "INSERT INTO roles (role_key, role_name, created_at) VALUES (?, ?, ?)",
    [roleKey, 角色名称映射[roleKey], 当前时间],
  );

  return 查询单条(
    数据库,
    "SELECT id, role_key, role_name FROM roles WHERE id = ?",
    [写入结果.lastID],
  );
}

async function 获取用户角色列表(userId) {
  return 用户模型.getUserRole(userId);
}

async function 写入用户角色(userId, roleKeys = []) {
  const 数据库 = await 获取数据库实例();
  const 当前时间 = new Date().toISOString();

  await 执行事务(数据库, async () => {
    await 执行语句(
      数据库,
      "DELETE FROM user_roles WHERE user_id = ?",
      [userId],
    );

    for (const roleKey of roleKeys) {
      if (!支持的角色标识.has(roleKey)) {
        throw new Error(`用户角色无效：${roleKey}`);
      }

      const 角色信息 = await 确保角色存在(roleKey);
      await 执行语句(
        数据库,
        "INSERT INTO user_roles (user_id, role_id, created_at) VALUES (?, ?, ?)",
        [userId, 角色信息.id, 当前时间],
      );
    }
  });
}

async function 统计其他启用管理员(排除用户编号) {
  const 数据库 = await 获取数据库实例();
  const 结果 = await 查询单条(
    数据库,
    `SELECT COUNT(*) AS total
     FROM users
     INNER JOIN user_roles ON user_roles.user_id = users.id
     INNER JOIN roles ON roles.id = user_roles.role_id
     WHERE roles.role_key = 'admin'
       AND users.status = 'active'
       AND users.id != ?`,
    [排除用户编号],
  );

  return Number(结果?.total || 0);
}

async function 组装用户输出(user) {
  const 角色列表 = await 获取用户角色列表(user.id);

  return {
    id: user.id,
    username: user.username,
    display_name: user.display_name,
    status: user.status,
    created_at: user.created_at,
    updated_at: user.updated_at,
    roles: 角色列表.map((role) => role.role_key),
  };
}

/**
 * 用户注册。
 * 参数：
 * - req.body.username：用户名
 * - req.body.password：明文密码
 * - req.body.display_name：显示名称
 * 返回值：
 * - 标准 JSON 响应，默认赋予 consumer 角色
 * 异常：
 * - 参数非法、用户名重复或数据库写入失败时返回中文错误
 */
async function registerUser(req, res) {
  try {
    const { username, password, display_name } = req.body || {};

    if (!username || !password || !display_name) {
      返回失败(res, "用户名、密码和显示名称不能为空");
      return;
    }

    const 密码错误 = 校验新密码(password);
    if (密码错误) {
      返回失败(res, 密码错误);
      return;
    }

    const 已存在用户 = await 用户模型.getUserByUsername(username);
    if (已存在用户) {
      返回失败(res, "用户名已存在", 409);
      return;
    }

    const 新用户 = await 用户模型.createUser({
      username,
      password,
      display_name,
      status: "active",
    });

    await 写入用户角色(新用户.id, ["consumer"]);
    const 用户输出 = await 组装用户输出(新用户);

    返回成功(res, 用户输出, "用户注册成功", 201);
  } catch (error) {
    返回失败(res, error.message || "用户注册失败，请稍后重试", 500);
  }
}

/**
 * 管理员创建用户。
 * 参数：
 * - req.body.username：用户名
 * - req.body.password：明文密码
 * - req.body.display_name：显示名称
 * - req.body.status：账号状态，可选
 * - req.body.role_keys：角色数组，可选
 * 返回值：
 * - 标准 JSON 响应，返回创建后的用户信息
 * 异常：
 * - 参数非法、用户名重复或数据库写入失败时返回中文错误
 */
async function adminCreateUser(req, res) {
  try {
    const {
      username,
      password,
      display_name,
      status = "active",
      role_keys = ["consumer"],
    } = req.body || {};

    if (!username || !password || !display_name) {
      返回失败(res, "用户名、密码和显示名称不能为空");
      return;
    }

    const 密码错误 = 校验新密码(password);
    if (密码错误) {
      返回失败(res, 密码错误);
      return;
    }

    if (!Array.isArray(role_keys) || role_keys.length === 0) {
      返回失败(res, "角色列表不能为空");
      return;
    }

    const 已存在用户 = await 用户模型.getUserByUsername(username);
    if (已存在用户) {
      返回失败(res, "用户名已存在", 409);
      return;
    }

    const 新用户 = await 用户模型.createUser({
      username,
      password,
      display_name,
      status,
    });

    await 写入用户角色(新用户.id, role_keys);
    const 用户输出 = await 组装用户输出(新用户);

    返回成功(res, 用户输出, "创建用户成功", 201);
  } catch (error) {
    返回失败(res, error.message || "创建用户失败", 500);
  }
}

/**
 * 用户登录。
 * 参数：
 * - req.body.username：用户名
 * - req.body.password：明文密码
 * 返回值：
 * - 标准 JSON 响应，包含 JWT 令牌和当前用户信息
 * 异常：
 * - 用户不存在、密码错误或令牌签发失败时返回中文错误
 */
async function loginUser(req, res) {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      返回失败(res, "用户名和密码不能为空");
      return;
    }

    const 用户信息 = await 用户模型.getUserByUsername(username);
    if (!用户信息) {
      返回失败(res, "账号或密码错误", 401);
      return;
    }

    const 密码正确 = await bcrypt.compare(password, 用户信息.password_hash);
    if (!密码正确) {
      返回失败(res, "账号或密码错误", 401);
      return;
    }

    if (用户信息.status !== "active") {
      返回失败(res, "当前用户已被禁用", 403);
      return;
    }

    const 角色列表 = await 获取用户角色列表(用户信息.id);
    const 角色标识列表 = 角色列表.map((role) => role.role_key);
    const token = await 生成访问令牌({
      id: 用户信息.id,
      username: 用户信息.username,
      roles: 角色标识列表,
    });

    返回成功(
      res,
      {
        token,
        user: {
          id: 用户信息.id,
          username: 用户信息.username,
          display_name: 用户信息.display_name,
          status: 用户信息.status,
          roles: 角色标识列表,
        },
      },
      "登录成功",
    );
  } catch (error) {
    返回失败(res, error.message || "登录失败，请稍后重试", 500);
  }
}

/**
 * 获取当前登录用户信息。
 * 参数：
 * - req.user：JWT 中间件解析后的用户信息
 * 返回值：
 * - 标准 JSON 响应，包含当前用户基础信息和角色列表
 * 异常：
 * - 用户不存在时返回中文错误
 */
async function getCurrentUser(req, res) {
  try {
    const 用户信息 = await 用户模型.getUserById(req.user.id);
    if (!用户信息) {
      返回失败(res, "当前用户不存在", 404);
      return;
    }

    const 用户输出 = await 组装用户输出(用户信息);
    返回成功(res, 用户输出, "获取当前用户信息成功");
  } catch (error) {
    返回失败(res, error.message || "获取当前用户信息失败", 500);
  }
}

/**
 * 已登录用户修改自己的密码。
 * 必须先核对当前密码，新密码遵守最小长度。
 */
async function changeOwnPassword(req, res) {
  try {
    const { current_password: 当前密码, new_password: 新密码 } = req.body || {};

    if (!当前密码 || !新密码) {
      返回失败(res, "当前密码和新密码不能为空");
      return;
    }

    const 密码错误 = 校验新密码(新密码);
    if (密码错误) {
      返回失败(res, 密码错误);
      return;
    }

    if (当前密码 === 新密码) {
      返回失败(res, "新密码不能与当前密码相同");
      return;
    }

    const 用户信息 = await 用户模型.getUserById(req.user.id);
    if (!用户信息) {
      返回失败(res, "当前用户不存在", 404);
      return;
    }

    const 当前密码正确 = await bcrypt.compare(当前密码, 用户信息.password_hash);
    if (!当前密码正确) {
      返回失败(res, "当前密码不正确", 400);
      return;
    }

    await 用户模型.updateUser(用户信息.id, { password: 新密码 });
    返回成功(res, null, "密码已修改");
  } catch (error) {
    返回失败(res, error.message || "修改密码失败", 500);
  }
}

/**
 * 分页查询用户列表，仅管理员可访问。
 * 参数：
 * - req.query.page：页码
 * - req.query.page_size：每页数量
 * 返回值：
 * - 标准 JSON 响应，包含分页用户列表
 * 异常：
 * - 查询失败时返回中文错误
 */
async function listUsers(req, res) {
  try {
    const page = Number(req.query.page || 1);
    const pageSize = Number(req.query.page_size || 10);
    const 分页结果 = await 用户模型.listUsers({ page, pageSize });
    const 用户列表 = await Promise.all(
      分页结果.list.map((user) => 组装用户输出(user)),
    );

    返回成功(
      res,
      {
        total: 分页结果.total,
        page: 分页结果.page,
        page_size: 分页结果.pageSize,
        list: 用户列表,
      },
      "查询用户列表成功",
    );
  } catch (error) {
    返回失败(res, error.message || "查询用户列表失败", 500);
  }
}

/**
 * 更新用户信息和角色，仅管理员可访问。
 * 参数：
 * - req.params.id：目标用户 ID
 * - req.body.display_name：显示名称，可选
 * - req.body.status：用户状态，可选
 * - req.body.role_keys：角色标识数组，可选
 * 返回值：
 * - 标准 JSON 响应，包含更新后的用户信息
 * 异常：
 * - 参数非法、用户不存在或更新失败时返回中文错误
 * 说明：
 * - 管理员用户管理接口不支持修改密码，密码修改不在本页面职责范围内
 */
async function updateUser(req, res) {
  try {
    const userId = Number(req.params.id);
    const { display_name, status, role_keys } = req.body || {};

    const 已存在用户 = await 用户模型.getUserById(userId);
    if (!已存在用户) {
      返回失败(res, "用户不存在", 404);
      return;
    }

    const 当前角色 = (await 获取用户角色列表(userId)).map((角色) => 角色.role_key);
    const 目标是管理员 = 当前角色.includes("admin");
    const 操作自己 = Number(req.user.id) === userId;
    const 将要禁用 = status === "disabled" && 已存在用户.status !== "disabled";
    const 将要降级 = Array.isArray(role_keys) && 目标是管理员 && !role_keys.includes("admin");

    if (操作自己 && 将要禁用) {
      返回失败(res, "不能禁用自己的账号");
      return;
    }

    if (操作自己 && 将要降级) {
      返回失败(res, "不能取消自己的管理员角色");
      return;
    }

    if (目标是管理员 && 已存在用户.status === "active" && (将要禁用 || 将要降级)) {
      const 其他启用管理员 = await 统计其他启用管理员(userId);
      if (其他启用管理员 === 0) {
        返回失败(res, 将要禁用
          ? "不能禁用最后一个启用的管理员"
          : "不能取消最后一个启用管理员的管理员角色");
        return;
      }
    }

    const 更新字段 = {};
    if (display_name !== undefined) {
      更新字段.display_name = display_name;
    }
    if (status !== undefined) {
      更新字段.status = status;
    }

    let 更新后用户 = 已存在用户;
    if (Object.keys(更新字段).length > 0) {
      更新后用户 = await 用户模型.updateUser(userId, 更新字段);
    }

    if (role_keys !== undefined) {
      if (!Array.isArray(role_keys) || role_keys.length === 0) {
        返回失败(res, "角色列表不能为空");
        return;
      }

      await 写入用户角色(userId, role_keys);
    }

    const 用户输出 = await 组装用户输出(更新后用户);
    返回成功(res, 用户输出, "更新用户成功");
  } catch (error) {
    返回失败(res, error.message || "更新用户失败", 500);
  }
}

/**
 * 删除用户，仅管理员可访问。
 * 参数：
 * - req.params.id：目标用户 ID
 * 返回值：
 * - 标准 JSON 响应
 * 异常：
 * - 用户不存在或删除失败时返回中文错误
 */
async function deleteUser(req, res) {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      返回失败(res, "用户编号不正确");
      return;
    }

    if (Number(req.user.id) === userId) {
      返回失败(res, "不能删除自己的账号");
      return;
    }

    const 已存在用户 = await 用户模型.getUserById(userId);
    if (!已存在用户) {
      返回失败(res, "用户不存在", 404);
      return;
    }

    const 当前角色 = (await 获取用户角色列表(userId)).map((角色) => 角色.role_key);
    if (当前角色.includes("admin") && 已存在用户.status === "active") {
      const 其他启用管理员 = await 统计其他启用管理员(userId);
      if (其他启用管理员 === 0) {
        返回失败(res, "不能删除最后一个启用的管理员");
        return;
      }
    }

    const 仍被引用 = await 用户模型.用户仍被引用(userId);
    if (仍被引用) {
      返回失败(res, "该用户仍被内容或操作记录引用，不能删除。建议改为禁用。", 409);
      return;
    }

    const 删除结果 = await 用户模型.deleteUser(userId);

    if (!删除结果) {
      返回失败(res, "用户不存在", 404);
      return;
    }

    返回成功(res, null, "删除用户成功");
  } catch (error) {
    if (String(error.message || "").includes("FOREIGN KEY") || error.code === "SQLITE_CONSTRAINT") {
      返回失败(res, "该用户仍被内容或操作记录引用，不能删除。建议改为禁用。", 409);
      return;
    }

    返回失败(res, error.message || "删除用户失败", 500);
  }
}

module.exports = {
  registerUser,
  adminCreateUser,
  loginUser,
  getCurrentUser,
  changeOwnPassword,
  listUsers,
  updateUser,
  deleteUser,
};
