/**
 * 按角色决定登录后的落点。
 * 管理员进入教程管理，其他账号进入学习首页。
 */
function 登录后的路径(角色列表 = [], 回跳地址 = "") {
  const 是管理员 = Array.isArray(角色列表) && 角色列表.includes("admin");
  const 默认页 = 是管理员 ? "/admin/tutorials" : "/learn";

  if (typeof 回跳地址 !== "string" || !回跳地址.startsWith("/") || 回跳地址.startsWith("//")) {
    return 默认页;
  }

  const 路径 = 回跳地址.split("?")[0];
  const 是原始资料页面 = 路径 === "/search"
    || 路径.startsWith("/documents")
    || 路径.startsWith("/categories")
    || 路径.startsWith("/fragments")
    || 路径.startsWith("/admin");

  if (!是管理员 && (路径 === "/" || 是原始资料页面)) {
    return 默认页;
  }

  if (路径 === "/") {
    return 默认页;
  }

  return 回跳地址;
}

export {
  登录后的路径,
};
