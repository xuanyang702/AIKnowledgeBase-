/**
 * 拦住通过网址直接读取上传目录、数据库文件和环境变量文件的请求。
 * 教程图片不走这些路径，只经 /api/learn/assets/:id 和 /api/admin/assets/:id 按编号返回。
 */

function 解码路径(路径) {
  const 文本 = String(路径 || "/");

  try {
    return decodeURIComponent(文本);
  } catch {
    return 文本;
  }
}

function 路径试图直接读取敏感文件(路径) {
  const 小写 = 解码路径(路径).replace(/\\/g, "/").toLowerCase();

  if (小写.includes("..")) {
    return true;
  }

  if (小写 === "/uploads" || 小写.startsWith("/uploads/") || 小写.includes("/uploads/")) {
    return true;
  }

  if (小写 === "/data" || 小写.startsWith("/data/") || 小写.includes("/data/")) {
    return true;
  }

  if (小写.includes(".env")) {
    return true;
  }

  if (/(^|\/)[^/]+\.(db|sqlite|sqlite3)(-wal|-shm)?$/.test(小写)) {
    return true;
  }

  return false;
}

function 拒绝直接下载敏感文件(req, res, next) {
  const 原始路径 = String(req.originalUrl || req.url || "/").split("?")[0];
  const 待查路径 = [req.path || "/", 原始路径];

  if (待查路径.some((路径) => 路径试图直接读取敏感文件(路径))) {
    const error = new Error("请求的接口不存在");
    error.statusCode = 404;
    next(error);
    return;
  }

  next();
}

module.exports = {
  路径试图直接读取敏感文件,
  拒绝直接下载敏感文件,
};
