const 默认主题规则 = {
  authentication: { urls: ["auth", "api-key", "apikey", "token", "credential", "鉴权", "密钥"], titles: ["鉴权", "认证", "API Key", "密钥", "Token"] },
  quickstart: { urls: ["quickstart", "getting-started", "quick-start", "快速开始", "入门"], titles: ["快速开始", "快速入门", "开始使用", "入门"] },
  "api-reference": { urls: ["api-reference", "reference", "rest-api", "接口", "api/"], titles: ["API Reference", "接口参考", "接口文档", "请求参数"] },
  errors: { urls: ["error", "errors", "错误", "status-code"], titles: ["错误码", "错误处理", "错误信息", "状态码"] },
  sdk: { urls: ["sdk", "python", "java", "node", "javascript", "安装"], titles: ["SDK", "安装", "Python", "Java", "Node.js"] },
};

function 命中(value, candidates) {
  const lower = String(value || "").toLowerCase();
  return candidates.some((candidate) => lower.includes(String(candidate).toLowerCase()));
}

function 分类页面({ url, title, 规则 = {} }) {
  const 合并规则 = { ...默认主题规则, ...规则 };
  for (const [主题, 条件] of Object.entries(合并规则)) {
    if (命中(url, 条件.urls || []) || 命中(title, 条件.titles || [])) {
      return 主题;
    }
  }
  return "uncategorized";
}

module.exports = { 默认主题规则, 分类页面 };
