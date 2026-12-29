<script setup>
import { computed, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import {
  ArrowDown,
  Bell,
  DataAnalysis,
  Document,
  EditPen,
  Expand,
  Fold,
  FolderOpened,
  Histogram,
  Notebook,
  Reading,
  Search,
  SwitchButton,
  Tickets,
  User,
} from "@element-plus/icons-vue";
import { useUserStore } from "../stores/user.store";
import { 修改自己的密码 } from "../services/auth.service";
import { 最小密码长度, 校验新密码 } from "../utils/password-policy";

const 当前路由 = useRoute();
const 路由实例 = useRouter();
const 用户状态仓库 = useUserStore();
const 侧栏是否折叠 = ref(false);
const 改密弹窗可见 = ref(false);
const 改密提交中 = ref(false);
const 改密表单实例 = ref(null);
const 改密表单 = reactive({
  current_password: "",
  new_password: "",
  confirm_password: "",
});

const 是否为认证页面 = computed(() => {
  return ["登录页", "注册页"].includes(当前路由.meta?.title);
});

const 角色名称映射 = {
  admin: "管理员",
  maintainer: "维护员",
  consumer: "普通用户",
};

const 当前用户名称 = computed(() => {
  return 用户状态仓库.用户信息?.display_name
    || 用户状态仓库.用户信息?.username
    || "未登录";
});

const 当前角色文本 = computed(() => {
  return (用户状态仓库.角色列表 || [])
    .map((角色) => 角色名称映射[角色] || 角色)
    .join(" / ");
});

const 当前头像文字 = computed(() => {
  const 名称 = 用户状态仓库.用户信息?.username?.trim()
    || 用户状态仓库.用户信息?.display_name?.trim()
    || "U";

  return 名称.slice(0, 1).toUpperCase();
});

const 当前模块标题 = computed(() => {
  return 当前路由.meta?.title || "系统页面";
});

const 当前日期文本 = computed(() => {
  const 当前时间 = new Date();
  return `${当前时间.getFullYear()}年${String(当前时间.getMonth() + 1).padStart(2, "0")}月${String(当前时间.getDate()).padStart(2, "0")}日`;
});

const 导航菜单列表 = computed(() => {
  const 原始菜单 = [
    {
      key: "learn",
      title: "学习首页",
      icon: Reading,
      route: "/learn",
      roles: ["admin", "maintainer", "consumer"],
    },
    {
      key: "learn-search",
      title: "学习搜索",
      icon: Search,
      route: "/learn/search",
      roles: ["admin", "maintainer", "consumer"],
    },
    {
      key: "tutorials",
      title: "教程管理",
      icon: EditPen,
      route: "/admin/tutorials",
      roles: ["admin"],
    },
    {
      key: "home",
      title: "系统首页",
      icon: DataAnalysis,
      route: "/",
      roles: ["admin"],
    },
    {
      key: "search",
      title: "智能检索",
      icon: Notebook,
      route: "/search",
      roles: ["admin"],
    },
    {
      key: "documents",
      title: "文档管理",
      icon: Document,
      route: "/documents",
      roles: ["admin"],
    },
    {
      key: "categories",
      title: "分类管理",
      icon: FolderOpened,
      route: "/categories",
      roles: ["admin"],
    },
    {
      key: "fragments",
      title: "知识片段",
      icon: Tickets,
      route: "/fragments",
      roles: ["admin"],
    },
    {
      key: "logs",
      title: "个人日志",
      icon: Histogram,
      route: "/search-logs",
      roles: ["admin"],
    },
    {
      key: "admin-logs",
      title: "全局日志",
      icon: Histogram,
      route: "/admin/search-logs",
      roles: ["admin"],
    },
    {
      key: "users",
      title: "用户管理",
      icon: User,
      route: "/admin/users",
      roles: ["admin"],
    },
  ];

  return 原始菜单.filter((菜单项) => {
    return 菜单项.roles.some((角色) => 用户状态仓库.角色列表.includes(角色));
  });
});

const 当前菜单索引 = computed(() => {
  const 路径 = 当前路由.path;
  const 菜单 = [...导航菜单列表.value].sort((左, 右) => 右.route.length - 左.route.length);
  const 命中 = 菜单.find((菜单项) => 路径 === 菜单项.route || 路径.startsWith(`${菜单项.route}/`));

  return 命中?.route || 路径;
});

const 顶部快捷标签 = computed(() => {
  return 导航菜单列表.value.slice(0, 4).map((菜单项) => 菜单项.title);
});

function 切换侧栏() {
  侧栏是否折叠.value = !侧栏是否折叠.value;
}

async function 退出登录() {
  用户状态仓库.清空登录状态();
  await 路由实例.push("/login");
}

function 打开改密弹窗() {
  改密表单.current_password = "";
  改密表单.new_password = "";
  改密表单.confirm_password = "";
  改密弹窗可见.value = true;
}

function 校验确认新密码(rule, value, callback) {
  void rule;

  if (!value) {
    callback(new Error("请再次输入新密码"));
    return;
  }

  if (value !== 改密表单.new_password) {
    callback(new Error("两次输入的新密码不一致"));
    return;
  }

  callback();
}

const 改密校验规则 = {
  current_password: [
    { required: true, message: "请输入当前密码", trigger: "blur" },
  ],
  new_password: [
    {
      validator(rule, value, callback) {
        void rule;
        const 错误 = 校验新密码(value);
        if (错误) {
          callback(new Error(错误 === "请输入密码" ? "请输入新密码" : 错误));
          return;
        }
        callback();
      },
      trigger: "blur",
    },
  ],
  confirm_password: [
    { validator: 校验确认新密码, trigger: "blur" },
  ],
};

async function 提交改密() {
  if (!改密表单实例.value || 改密提交中.value) {
    return;
  }

  const 校验结果 = await 改密表单实例.value.validate().catch(() => false);
  if (!校验结果) {
    return;
  }

  改密提交中.value = true;

  try {
    const 结果 = await 修改自己的密码({
      current_password: 改密表单.current_password,
      new_password: 改密表单.new_password,
    });
    ElMessage.success(结果.message || "密码已修改");
    改密弹窗可见.value = false;
  } finally {
    改密提交中.value = false;
  }
}
</script>

<template>
  <div v-if="是否为认证页面" class="auth-layout-shell">
    <RouterView />
  </div>

  <el-container v-else class="crud-layout-shell">
    <el-aside :width="侧栏是否折叠 ? '72px' : '236px'" class="crud-sidebar">
      <div class="crud-logo">
        <div class="crud-logo-mark">
          {{ 侧栏是否折叠 ? "知" : "AI" }}
        </div>
        <div v-if="!侧栏是否折叠" class="crud-logo-copy">
          <strong>AI API 入门平台</strong>
          <span>跟着步骤完成第一次调用</span>
        </div>
      </div>

      <el-menu
        :key="当前菜单索引"
        :collapse="侧栏是否折叠"
        :default-active="当前菜单索引"
        class="crud-menu"
        router
      >
        <el-menu-item
          v-for="菜单项 in 导航菜单列表"
          :key="菜单项.key"
          :index="菜单项.route"
        >
          <el-icon>
            <component :is="菜单项.icon" />
          </el-icon>
          <template #title>
            {{ 菜单项.title }}
          </template>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container class="crud-main-container">
      <el-header class="crud-header">
        <div class="crud-header-main">
          <div class="crud-header-left">
            <el-button
              class="crud-header-toggle"
              text
              :icon="侧栏是否折叠 ? Expand : Fold"
              @click="切换侧栏"
            />
            <div class="crud-header-titles">
              <span class="crud-header-caption">系统概览</span>
              <h1 class="crud-header-title">{{ 当前模块标题 }}</h1>
            </div>
          </div>

          <div class="crud-header-right">
            <div class="crud-header-meta">
              <span class="crud-header-date">{{ 当前日期文本 }}</span>
              <button class="crud-header-icon" type="button" aria-label="通知中心">
                <el-icon><Bell /></el-icon>
              </button>
            </div>

            <el-dropdown trigger="click">
              <button class="crud-user-trigger" type="button">
                <div class="crud-user-copy">
                  <span class="crud-user-role">{{ 当前角色文本 || "未分配角色" }}</span>
                  <span class="crud-user-name">{{ 当前用户名称 }}</span>
                </div>
                <el-avatar class="crud-user-avatar">{{ 当前头像文字 }}</el-avatar>
                <el-icon class="crud-user-arrow"><ArrowDown /></el-icon>
              </button>

              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item disabled>
                    {{ 当前角色文本 || "未分配角色" }}
                  </el-dropdown-item>
                  <el-dropdown-item @click="打开改密弹窗">
                    修改密码
                  </el-dropdown-item>
                  <el-dropdown-item @click="退出登录">
                    <el-icon class="mr-2">
                      <SwitchButton />
                    </el-icon>
                    退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>

        <div class="crud-header-tabs">
          <span
            v-for="(标签, 索引) in 顶部快捷标签"
            :key="标签"
            :class="['crud-header-tab', {
              'is-active': 标签 === 当前模块标题
                || (索引 === 0 && !顶部快捷标签.includes(当前模块标题)),
            }]"
          >
            {{ 标签 }}
          </span>
        </div>
      </el-header>

      <el-main class="crud-main">
        <RouterView />
      </el-main>
    </el-container>

    <el-dialog
      v-model="改密弹窗可见"
      title="修改密码"
      width="480px"
      destroy-on-close
    >
      <el-form
        ref="改密表单实例"
        :model="改密表单"
        :rules="改密校验规则"
        label-position="top"
      >
        <el-form-item label="当前密码" prop="current_password">
          <el-input
            v-model="改密表单.current_password"
            type="password"
            show-password
            placeholder="请输入当前密码"
          />
        </el-form-item>
        <el-form-item label="新密码" prop="new_password">
          <el-input
            v-model="改密表单.new_password"
            type="password"
            show-password
            :placeholder="`至少 ${最小密码长度} 位`"
          />
        </el-form-item>
        <el-form-item label="确认新密码" prop="confirm_password">
          <el-input
            v-model="改密表单.confirm_password"
            type="password"
            show-password
            placeholder="请再次输入新密码"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="改密弹窗可见 = false">取消</el-button>
        <el-button type="primary" :loading="改密提交中" @click="提交改密">保存新密码</el-button>
      </template>
    </el-dialog>
  </el-container>
</template>
