const 令牌键名 = "ai-knowledge-token";
const 用户信息键名 = "ai-knowledge-user-info";
const 角色列表键名 = "ai-knowledge-user-roles";

function 读取本地存储(键名, 默认值 = null) {
  const 原始值 = window.localStorage.getItem(键名);

  if (!原始值) {
    return 默认值;
  }

  try {
    return JSON.parse(原始值);
  } catch (错误) {
    return 默认值;
  }
}

function 写入本地存储(键名, 值) {
  window.localStorage.setItem(键名, JSON.stringify(值));
}

function 删除本地存储(键名) {
  window.localStorage.removeItem(键名);
}

export {
  令牌键名,
  用户信息键名,
  角色列表键名,
  读取本地存储,
  写入本地存储,
  删除本地存储,
};
