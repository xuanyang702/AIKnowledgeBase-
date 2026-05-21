const jwt = require("jsonwebtoken");

const 默认令牌有效期 = "2h";

function 获取JWT密钥() {
  const jwt密钥 = process.env.JWT_SECRET;

  if (!jwt密钥) {
    throw new Error("JWT 密钥未配置，请检查环境变量 JWT_SECRET");
  }

  return jwt密钥;
}

function 获取令牌有效期() {
  return process.env.JWT_EXPIRES_IN || 默认令牌有效期;
}

/**
 * 生成 JWT 访问令牌。
 * 参数：
 * - userPayload.id：用户 ID
 * - userPayload.username：用户名
 * - userPayload.roles：角色列表，可选
 * 返回值：
 * - Promise<string>：返回签发后的 JWT 字符串
 * 异常：
 * - 当缺少必要用户信息、密钥缺失或签发失败时抛出错误
 */
function 生成访问令牌(userPayload) {
  return new Promise((resolve, reject) => {
    if (userPayload?.id === undefined || !userPayload?.username) {
      reject(new Error("生成访问令牌失败：用户 ID 和用户名不能为空"));
      return;
    }

    jwt.sign(
      {
        id: userPayload.id,
        username: userPayload.username,
        roles: userPayload.roles || [],
      },
      获取JWT密钥(),
      {
        expiresIn: 获取令牌有效期(),
      },
      (error, token) => {
        if (error) {
          reject(new Error(`生成访问令牌失败：${error.message}`));
          return;
        }

        resolve(token);
      },
    );
  });
}

/**
 * 验证 JWT 访问令牌。
 * 参数：
 * - token：待验证的 JWT 字符串
 * 返回值：
 * - Promise<object>：返回令牌中解析出的用户信息
 * 异常：
 * - 当令牌缺失、无效、过期或验证失败时抛出中文错误
 */
function 验证访问令牌(token) {
  return new Promise((resolve, reject) => {
    if (!token) {
      reject(new Error("未提供访问令牌"));
      return;
    }

    jwt.verify(token, 获取JWT密钥(), (error, payload) => {
      if (error) {
        if (error.name === "TokenExpiredError") {
          reject(new Error("访问令牌已过期"));
          return;
        }

        reject(new Error("访问令牌无效"));
        return;
      }

      resolve(payload);
    });
  });
}

/**
 * Express 身份认证中间件。
 * 参数：
 * - req：请求对象，会在验证成功后挂载 req.user
 * - res：响应对象
 * - next：后续中间件回调
 * 返回值：
 * - Promise<void>：验证成功时调用 next，失败时直接返回标准错误响应
 * 异常：
 * - 中间件内部自行处理异常，不向外抛出未处理错误
 */
async function 身份认证中间件(req, res, next) {
  try {
    const authorization = req.headers?.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      res.status(401).json({
        code: 401,
        data: {},
        message: "未提供访问令牌",
      });
      return;
    }

    const token = authorization.slice("Bearer ".length).trim();
    const 用户信息 = await 验证访问令牌(token);

    req.user = {
      id: 用户信息.id,
      username: 用户信息.username,
      roles: 用户信息.roles || [],
    };

    next();
  } catch (error) {
    res.status(401).json({
      code: 401,
      data: {},
      message: error.message || "身份认证失败",
    });
  }
}

module.exports = {
  生成访问令牌,
  验证访问令牌,
  身份认证中间件,
};
