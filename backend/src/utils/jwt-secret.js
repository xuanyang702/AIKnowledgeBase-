/**
 * 只在真正启动服务时检查 JWT_SECRET。
 * 自动化测试会自己设置较短的密钥，不走这条检查。
 * 真实密钥只放在部署环境，不能写进仓库。
 */

const 最短长度 = 32;

const 占位密钥 = new Set([
  "replace-with-a-long-local-secret",
  "secret",
  "changeme",
  "change-me",
  "jwt-secret",
  "jwt_secret",
  "admin123",
  "your-secret",
  "change_this_secret",
]);

function 校验服务启动密钥(密钥 = process.env.JWT_SECRET) {
  const 文本 = String(密钥 ?? "").trim();

  if (!文本) {
    throw new Error(
      "JWT_SECRET 未配置。启动前请设置至少 32 位的随机值，不要使用 .env.example 里的占位符，也不要把真实密钥写入仓库。",
    );
  }

  const 字符种类 = new Set(文本).size;

  if (文本.length < 最短长度 || 占位密钥.has(文本.toLowerCase()) || 字符种类 < 8) {
    throw new Error(
      "JWT_SECRET 太短、过于单一，或仍是占位符。请换成至少 32 位的随机值后再启动。真实密钥只放在部署环境，不要写入仓库。",
    );
  }

  return 文本;
}

module.exports = {
  最短长度,
  校验服务启动密钥,
};
