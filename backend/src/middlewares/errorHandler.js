function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  const message = error.message || "服务器内部错误";

  // JSON 里的 code 与实际 HTTP 状态码一致。未匹配路由和敏感路径是 404，不能再固定写成 500。
  res.status(statusCode).json({
    code: statusCode,
    data: {},
    message,
  });
}

module.exports = {
  errorHandler,
};
