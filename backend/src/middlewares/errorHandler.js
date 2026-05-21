function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  const message = error.message || "服务器内部错误";

  res.status(statusCode).json({
    code: 500,
    data: {},
    message,
  });
}

module.exports = {
  errorHandler,
};
