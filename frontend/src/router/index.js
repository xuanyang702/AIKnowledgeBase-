import { createRouter, createWebHistory } from "vue-router";
import LoginPage from "../pages/LoginPage.vue";
import RegisterPage from "../pages/RegisterPage.vue";
import HomePage from "../pages/HomePage.vue";
import SearchPage from "../pages/SearchPage.vue";
import CategoryPage from "../pages/CategoryPage.vue";
import DocumentPage from "../pages/DocumentPage.vue";
import FragmentPage from "../pages/FragmentPage.vue";
import SearchLogPage from "../pages/SearchLogPage.vue";
import AdminSearchLogPage from "../pages/AdminSearchLogPage.vue";
import UserManagePage from "../pages/UserManagePage.vue";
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
  {
    path: "/search",
    name: "智能检索页",
    component: SearchPage,
    meta: {
      title: "智能检索",
      requiresAuth: true,
      roles: ["admin", "maintainer", "consumer"],
    },
  },
  {
    path: "/categories",
    name: "分类管理页",
    component: CategoryPage,
    meta: {
      title: "分类管理",
      requiresAuth: true,
      roles: ["admin", "maintainer"],
    },
  },
  {
    path: "/documents",
    name: "文档管理页",
    component: DocumentPage,
    meta: {
      title: "文档管理",
      requiresAuth: true,
      roles: ["admin", "maintainer"],
    },
  },
  {
    path: "/fragments",
    name: "知识片段管理页",
    component: FragmentPage,
    meta: {
      title: "知识片段管理",
      requiresAuth: true,
      roles: ["admin", "maintainer"],
    },
  },
  {
    path: "/search-logs",
    name: "个人检索日志页",
    component: SearchLogPage,
    meta: {
      title: "个人检索日志",
      requiresAuth: true,
      roles: ["admin", "maintainer", "consumer"],
    },
  },
  {
    path: "/admin/search-logs",
    name: "全局日志管理页",
    component: AdminSearchLogPage,
    meta: {
      title: "全局日志管理",
      requiresAuth: true,
      roles: ["admin"],
    },
  },
  {
    path: "/admin/users",
    name: "用户管理页",
    component: UserManagePage,
    meta: {
      title: "用户管理",
      requiresAuth: true,
      roles: ["admin"],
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
