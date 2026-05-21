const 角色别名映射 = {
  admin: "admin",
  maintainer: "maintainer",
  consumer: "consumer",
};

function 归一化角色列表(roles = []) {
  return roles
    .map((role) => 角色别名映射[role] || role)
    .filter(Boolean);
}

/**
 * 创建角色权限控制中间件。
 * 参数：
 * - allowedRoles：允许访问当前接口的角色列表
 * 返回值：
 * - Promise<Function>：返回可直接挂载到 Express 路由上的中间件函数
 * 异常：
 * - 当 allowedRoles 非法时抛出错误
 */
function 创建角色中间件(allowedRoles = []) {
  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) {
    throw new Error("角色权限中间件创建失败：必须提供允许访问的角色列表");
  }

  const 允许角色列表 = 归一化角色列表(allowedRoles);

  /**
   * 执行角色权限校验。
   * 参数：
   * - req：请求对象，依赖 req.user.roles 中的角色信息
   * - res：响应对象
   * - next：后续中间件回调
   * 返回值：
   * - Promise<void>：有权限时调用 next，无权限时返回 403 中文响应
   * 异常：
   * - 中间件内部自行兜底，不向外抛出未处理异常
   */
  return async function 角色权限中间件(req, res, next) {
    const 当前用户角色 = 归一化角色列表(req.user?.roles || []);

    if (当前用户角色.includes("admin")) {
      next();
      return;
    }

    const 是否有权限 = 当前用户角色.some((role) => 允许角色列表.includes(role));

    if (!是否有权限) {
      res.status(403).json({
        code: 403,
        message: "暂无权限访问该接口",
        data: null,
      });
      return;
    }

    next();
  };
}

module.exports = {
  创建角色中间件,
};
