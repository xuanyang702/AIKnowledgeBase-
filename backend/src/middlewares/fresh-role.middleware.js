const { getUserById, getUserRole } = require("../models/user.model");

/**
 * 从数据库重新读取账号状态和角色。
 * 原始资料和发布相关接口使用它，避免只相信登录时写进令牌的角色。
 * 账号被禁用或改成普通用户后，旧令牌会立刻失去管理权限。
 */
async function 刷新数据库角色中间件(req, res, next) {
  try {
    const 用户编号 = Number(req.user?.id);

    if (!Number.isInteger(用户编号) || 用户编号 <= 0) {
      res.status(401).json({
        code: 401,
        data: null,
        message: "登录状态无效，请重新登录",
      });
      return;
    }

    const 用户 = await getUserById(用户编号);

    if (!用户 || 用户.status !== "active") {
      res.status(403).json({
        code: 403,
        data: null,
        message: "当前账号已禁用，请重新登录",
      });
      return;
    }

    const 角色列表 = await getUserRole(用户编号);

    req.user = {
      id: 用户.id,
      username: 用户.username,
      display_name: 用户.display_name,
      status: 用户.status,
      roles: 角色列表.map((角色) => 角色.role_key),
    };

    next();
  } catch (error) {
    res.status(500).json({
      code: 500,
      data: null,
      message: error.message || "校验账号状态失败",
    });
  }
}

module.exports = {
  刷新数据库角色中间件,
};
