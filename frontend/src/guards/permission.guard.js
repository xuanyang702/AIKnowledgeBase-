import { useUserStore } from "../stores/user.store";
import { 登录后的路径 } from "../utils/home-path";

function 是否具备角色权限(用户角色列表 = [], 允许角色列表 = []) {
  if (!Array.isArray(允许角色列表) || 允许角色列表.length === 0) {
    return true;
  }

  return 用户角色列表.some((角色) => 允许角色列表.includes(角色));
}

function 注册权限守卫(router) {
  router.beforeEach((to) => {
    const 用户状态仓库 = useUserStore();
    const 需要登录 = Boolean(to.meta?.requiresAuth);
    const 允许角色列表 = to.meta?.roles || [];

    if (需要登录 && !用户状态仓库.已登录) {
      return {
        name: "登录页",
        query: {
          redirect: to.fullPath,
        },
      };
    }

    if (
      需要登录
      && !是否具备角色权限(用户状态仓库.角色列表, 允许角色列表)
    ) {
      return 登录后的路径(用户状态仓库.角色列表);
    }

    if (
      用户状态仓库.已登录
      && ["登录页", "注册页"].includes(to.name)
    ) {
      return 登录后的路径(用户状态仓库.角色列表);
    }

    return true;
  });
}

export {
  注册权限守卫,
};
