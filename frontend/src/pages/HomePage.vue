<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import {
  Collection,
  DataAnalysis,
  Document,
  FolderOpened,
  Histogram,
  Management,
  Search,
  Tickets,
  UserFilled,
} from "@element-plus/icons-vue";
import { useUserStore } from "../stores/user.store";

const router = useRouter();
const route = useRoute();
const 用户状态仓库 = useUserStore();

const 角色名称映射 = {
  admin: "管理员",
  maintainer: "维护员",
  consumer: "普通用户",
};

const 当前用户名称 = computed(() => {
  return 用户状态仓库.用户信息?.display_name
    || 用户状态仓库.用户信息?.username
    || "未命名用户";
});

const 当前用户名 = computed(() => {
  return 用户状态仓库.用户信息?.username || "未登录";
});

const 当前角色列表 = computed(() => {
  return (用户状态仓库.角色列表 || []).map((角色) => 角色名称映射[角色] || 角色);
});

// 侧边导航按角色控制可见性，仅绑定当前可用的基础路由。
const 导航菜单列表 = computed(() => {
  const 原始菜单 = [
    {
      key: "home",
      title: "系统首页",
      description: "查看系统概览与快捷入口",
      icon: Management,
      route: "/",
      roles: ["admin", "maintainer", "consumer"],
    },
    {
      key: "search",
      title: "智能检索",
      description: "统一知识检索入口",
      icon: Search,
      route: "/search",
      roles: ["admin", "maintainer", "consumer"],
    },
    {
      key: "document",
      title: "文档管理",
      description: "上传与维护知识文档",
      icon: Document,
      route: "/documents",
      roles: ["admin", "maintainer"],
    },
    {
      key: "category",
      title: "分类管理",
      description: "维护树形知识分类",
      icon: FolderOpened,
      route: "/categories",
      roles: ["admin", "maintainer"],
    },
    {
      key: "fragment",
      title: "知识片段",
      description: "维护核心检索片段数据",
      icon: Tickets,
      route: "/fragments",
      roles: ["admin", "maintainer"],
    },
    {
      key: "logs",
      title: "个人日志",
      description: "查看个人检索日志",
      icon: Collection,
      route: "/",
      roles: ["admin", "maintainer", "consumer"],
    },
    {
      key: "users",
      title: "用户权限",
      description: "管理角色与用户状态",
      icon: UserFilled,
      route: "/",
      roles: ["admin"],
    },
  ];

  return 原始菜单.filter((菜单项) => {
    return 菜单项.roles.some((角色) => 用户状态仓库.角色列表.includes(角色));
  });
});

// 快捷入口卡片保持和角色权限同步。
const 快捷入口列表 = computed(() => {
  const 原始入口 = [
    {
      title: "智能检索",
      description: "快速进入统一知识检索入口，定位接口问题、错误码与排障信息。",
      icon: Search,
      roles: ["admin", "maintainer", "consumer"],
      accent: "from-sky-500/20 via-cyan-500/10 to-transparent",
      tag: "常用功能",
    },
    {
      title: "文档管理",
      description: "维护知识文档、处理结果与片段信息，适合管理员与维护员使用。",
      icon: Document,
      roles: ["admin", "maintainer"],
      accent: "from-emerald-500/20 via-lime-500/10 to-transparent",
      tag: "内容维护",
    },
    {
      title: "分类管理",
      description: "维护树形分类结构，统一知识组织方式与归档口径。",
      icon: FolderOpened,
      roles: ["admin", "maintainer"],
      accent: "from-violet-500/20 via-fuchsia-500/10 to-transparent",
      tag: "结构管理",
    },
    {
      title: "知识片段",
      description: "维护知识片段正文、关键词提示与向量生成状态，是智能检索的核心数据源。",
      icon: Tickets,
      roles: ["admin", "maintainer"],
      accent: "from-cyan-500/20 via-sky-500/10 to-transparent",
      tag: "检索数据",
    },
    {
      title: "个人日志",
      description: "查看个人检索日志与日常使用记录，便于回溯历史操作。",
      icon: Histogram,
      roles: ["admin", "maintainer", "consumer"],
      accent: "from-amber-500/20 via-orange-500/10 to-transparent",
      tag: "使用记录",
    },
  ];

  return 原始入口.filter((入口项) => {
    return 入口项.roles.some((角色) => 用户状态仓库.角色列表.includes(角色));
  });
});

const 统计卡片列表 = computed(() => {
  return [
    {
      title: "知识文档总量",
      value: "128",
      unit: "份",
      description: "用于展示知识文档规模的统计占位。",
      icon: Document,
    },
    {
      title: "知识片段总量",
      value: "1,024",
      unit: "条",
      description: "用于展示知识片段规模的统计占位。",
      icon: DataAnalysis,
    },
    {
      title: "检索日志总量",
      value: "256",
      unit: "次",
      description: "用于展示系统日志规模的统计占位。",
      icon: Collection,
    },
  ];
});

function 进入菜单(routePath, title) {
  if (routePath === "/" || routePath === "/search" || routePath === "/categories" || routePath === "/documents" || routePath === "/fragments") {
    router.push(routePath);
    return;
  }

  ElMessage.info(`${title} 页面将在后续阶段开发，目前仅保留入口展示。`);
}
</script>

<template>
  <section class="grid gap-6 xl:grid-cols-[17rem_minmax(0,1fr)]">
    <aside class="overflow-hidden rounded-[2rem] border border-white/60 bg-slate-950 text-white shadow-[0_30px_70px_rgba(15,23,42,0.18)]">
      <div class="relative h-full px-6 py-8">
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.22),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(34,197,94,0.18),_transparent_30%)]" />
        <div class="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:24px_24px]" />

        <div class="relative z-10">
          <div class="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 backdrop-blur">
            <p class="text-xs tracking-[0.24em] text-slate-300">AI KNOWLEDGE BASE</p>
            <h1 class="mt-3 text-2xl font-semibold text-white">后台首页</h1>
            <p class="mt-3 text-sm leading-6 text-slate-300">
              基于角色权限展示可访问模块，统一承载知识检索与管理入口。
            </p>
          </div>

          <nav class="mt-6 space-y-3">
            <button
              v-for="菜单项 in 导航菜单列表"
              :key="菜单项.key"
              type="button"
              :class="[
                'flex w-full items-start gap-4 rounded-2xl border px-4 py-4 text-left transition',
                route.path === 菜单项.route
                  ? 'border-cyan-300/40 bg-white/14 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                  : 'border-white/8 bg-white/6 hover:border-white/20 hover:bg-white/12'
              ]"
              @click="进入菜单(菜单项.route, 菜单项.title)"
            >
              <span class="mt-1 rounded-xl bg-white/12 p-2">
                <el-icon size="18">
                  <component :is="菜单项.icon" />
                </el-icon>
              </span>
              <span class="min-w-0">
                <span class="block text-sm font-semibold text-white">{{ 菜单项.title }}</span>
                <span class="mt-1 block text-xs leading-5 text-slate-300">{{ 菜单项.description }}</span>
              </span>
            </button>
          </nav>
        </div>
      </div>
    </aside>

    <div class="space-y-6">
      <header class="overflow-hidden rounded-[2rem] border border-white/70 bg-white/90 shadow-[0_24px_60px_rgba(148,163,184,0.18)]">
        <div class="grid gap-6 px-6 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:px-10">
          <div>
            <p class="text-sm font-medium uppercase tracking-[0.22em] text-slate-400">
              DASHBOARD
            </p>
            <h2 class="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
              欢迎回来，{{ 当前用户名称 }}
            </h2>
            <p class="mt-4 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
              当前已进入 AI 知识库系统首页，你可以从左侧导航或下方快捷入口进入对应功能模块。
            </p>
          </div>

          <div class="rounded-3xl border border-slate-200 bg-slate-50 p-5">
            <p class="text-sm font-medium text-slate-500">当前登录信息</p>
            <dl class="mt-4 space-y-4">
              <div>
                <dt class="text-xs uppercase tracking-[0.18em] text-slate-400">登录账号</dt>
                <dd class="mt-1 text-sm font-semibold text-slate-900">{{ 当前用户名 }}</dd>
              </div>
              <div>
                <dt class="text-xs uppercase tracking-[0.18em] text-slate-400">所属角色</dt>
                <dd class="mt-1 flex flex-wrap gap-2">
                  <span
                    v-for="角色 in 当前角色列表"
                    :key="角色"
                    class="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white"
                  >
                    {{ 角色 }}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-xl font-semibold text-slate-900">核心功能快捷入口</h3>
            <p class="mt-1 text-sm text-slate-500">根据当前角色展示常用功能入口。</p>
          </div>
        </div>

        <div class="grid gap-5 md:grid-cols-2 2xl:grid-cols-4">
          <article
            v-for="入口项 in 快捷入口列表"
            :key="入口项.title"
            class="group relative overflow-hidden rounded-[1.75rem] border border-white/70 bg-white p-6 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-[0_24px_50px_rgba(148,163,184,0.24)]"
          >
            <div :class="`absolute inset-0 bg-gradient-to-br ${入口项.accent}`" />
            <div class="relative z-10">
              <div class="flex items-center justify-between">
                <span class="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">
                  {{ 入口项.tag }}
                </span>
                <span class="rounded-2xl bg-white/90 p-3 shadow-sm">
                  <el-icon size="20">
                    <component :is="入口项.icon" />
                  </el-icon>
                </span>
              </div>
              <h4 class="mt-6 text-xl font-semibold text-slate-900">{{ 入口项.title }}</h4>
              <p class="mt-3 text-sm leading-6 text-slate-600">{{ 入口项.description }}</p>
              <el-button
                text
                class="!mt-5 !px-0 !text-sky-600 hover:!text-sky-500"
                @click="进入菜单(
                  入口项.title === '智能检索'
                    ? '/search'
                    : 入口项.title === '文档管理'
                      ? '/documents'
                    : 入口项.title === '知识片段'
                      ? '/fragments'
                    : 入口项.title === '分类管理'
                      ? '/categories'
                      : '/',
                  入口项.title,
                )"
              >
                进入模块
              </el-button>
            </div>
          </article>
        </div>
      </section>

      <section class="space-y-4">
        <div>
          <h3 class="text-xl font-semibold text-slate-900">知识库基础数据概览</h3>
          <p class="mt-1 text-sm text-slate-500">当前为首页展示占位，后续可接入真实接口统计数据。</p>
        </div>

        <div class="grid gap-5 lg:grid-cols-3">
          <article
            v-for="统计项 in 统计卡片列表"
            :key="统计项.title"
            class="rounded-[1.75rem] border border-white/70 bg-white p-6 shadow-lg shadow-slate-200/60"
          >
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-slate-500">{{ 统计项.title }}</p>
                <div class="mt-4 flex items-end gap-2">
                  <span class="text-4xl font-semibold text-slate-900">{{ 统计项.value }}</span>
                  <span class="pb-1 text-sm text-slate-400">{{ 统计项.unit }}</span>
                </div>
              </div>
              <span class="rounded-2xl bg-slate-100 p-3 text-slate-700">
                <el-icon size="20">
                  <component :is="统计项.icon" />
                </el-icon>
              </span>
            </div>
            <p class="mt-4 text-sm leading-6 text-slate-500">{{ 统计项.description }}</p>
          </article>
        </div>
      </section>
    </div>
  </section>
</template>
