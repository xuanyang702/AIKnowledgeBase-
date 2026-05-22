import { createRouter, createWebHistory } from "vue-router";
import LoginPage from "../pages/LoginPage.vue";
import RegisterPage from "../pages/RegisterPage.vue";
import HomePage from "../pages/HomePage.vue";
import { 注册权限守卫 } from "../guards/permission.guard";

const routes = [
  {
    path: "/login",
    name: "登录页",
    component: LoginPage,
    meta: {
      title: "登录页",
    },
  },
  {
    path: "/register",
    name: "注册页",
    component: RegisterPage,
    meta: {
      title: "注册页",
    },
  },
  {
    path: "/",
    name: "首页",
    component: HomePage,
    meta: {
      title: "首页",
      requiresAuth: true,
      roles: ["admin", "maintainer", "consumer"],
    },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

注册权限守卫(router);

router.afterEach((to) => {
  document.title = `AI知识库 - ${to.meta?.title || "系统"}`;
});

export default router;
