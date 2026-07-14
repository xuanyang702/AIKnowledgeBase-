<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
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

const 导航菜单列表 = computed(() => {
  const 原始菜单 = [
    {
      key: "home",
      title: "系统首页",
      description: "查看系统概览与快捷入口",
      icon: Management,
      route: "/",
      roles: ["admin", "maintainer", "consumer"],
      color: "var(--crud-app-blue)",
    },
    {
      key: "search",
      title: "智能检索",
      description: "统一知识检索入口",
      icon: Search,
      route: "/search",
      roles: ["admin", "maintainer", "consumer"],
      color: "var(--crud-app-cyan)",
    },
    {
      key: "document",
      title: "文档管理",
      description: "上传与维护知识文档",
      icon: Document,
      route: "/documents",
      roles: ["admin", "maintainer"],
      color: "var(--crud-app-orange)",
    },
    {
      key: "category",
      title: "分类管理",
      description: "维护树形知识分类",
      icon: FolderOpened,
      route: "/categories",
      roles: ["admin", "maintainer"],
      color: "var(--crud-app-teal)",
    },
    {
      key: "fragment",
      title: "知识片段",
      description: "维护核心检索片段数据",
      icon: Tickets,
      route: "/fragments",
      roles: ["admin", "maintainer"],
      color: "var(--crud-app-violet)",
    },
    {
      key: "logs",
      title: "个人日志",
      description: "查看个人检索日志",
      icon: Collection,
      route: "/search-logs",
      roles: ["admin", "maintainer", "consumer"],
      color: "var(--crud-app-green)",
    },
    {
      key: "users",
      title: "用户权限",
      description: "管理角色与用户状态",
      icon: UserFilled,
      route: "/admin/users",
      roles: ["admin"],
      color: "var(--crud-app-indigo)",
    },
    {
      key: "admin-logs",
      title: "全局日志",
      description: "查看全部用户检索记录",
      icon: Histogram,
      route: "/admin/search-logs",
      roles: ["admin"],
      color: "var(--crud-app-amber)",
    },
  ];

  return 原始菜单.filter((菜单项) => {
    return 菜单项.roles.some((角色) => 用户状态仓库.角色列表.includes(角色));
  });
});

const 统计卡片列表 = computed(() => {
  return [
    {
      title: "知识文档",
      value: "128",
      unit: "份",
      icon: Document,
      progress: "30%",
      description: "当前知识文档已完成基础整理和导入。",
      color: "var(--crud-app-blue)",
    },
    {
      title: "知识片段",
      value: "1,024",
      unit: "条",
      icon: DataAnalysis,
      progress: "2 分",
      description: "语义切分与索引构建状态可供后续接入真实数据。",
      color: "var(--crud-app-green)",
    },
    {
      title: "检索记录",
      value: "256",
      unit: "次",
      icon: Collection,
      progress: "1 场",
      description: "系统正在积累用户检索行为，便于后续优化排序策略。",
      color: "var(--crud-app-orange)",
    },
  ];
});

const 常用事项列表 = computed(() => {
  return [
    {
      title: "优先检查新导入文档的分类归属",
      description: "建议在文档管理页完成上传后，立即核对分类树映射与清洗结果。",
      tag: "文档处理",
      color: "var(--crud-app-red)",
    },
    {
      title: "定期复核热门检索词与命中片段",
      description: "可在个人日志或全局日志中回溯常见问题，统一术语与答案口径。",
      tag: "检索优化",
      color: "var(--crud-app-blue)",
    },
    {
      title: "维护知识片段的摘要与关键词",
      description: "核心片段建议补齐关键词和说明，提升全文检索和术语命中优先级。",
      tag: "片段维护",
      color: "var(--crud-app-orange)",
    },
    {
      title: "管理员定期核查角色权限分配",
      description: "用户管理页可统一查看角色状态，避免非目标账号访问维护能力。",
      tag: "权限检查",
      color: "var(--crud-app-teal)",
    },
  ];
});

const 系统提示列表 = computed(() => {
  return [
    "首页采用现有业务内容重排，不引入额外公告接口。",
    "右侧面板保留系统说明与角色信息，便于统一知识库首页的信息层级。",
    "后续如接入真实统计接口，可直接替换当前占位数字与说明。",
    "退出登录入口保留在右上角账户下拉菜单中。",
  ];
});

const 使用建议列表 = computed(() => {
  return [
    {
      time: "10:30 - 11:30",
      title: "先进入智能检索定位问题片段",
      description: "适用于快速确认错误码、接口名或配置项。",
    },
    {
      time: "13:30 - 14:30",
      title: "再到文档管理核对原始资料",
      description: "适用于维护员复核文档内容和语义切分结果。",
    },
    {
      time: "15:30 - 16:30",
      title: "最后查看日志回溯检索行为",
      description: "适用于管理员或维护员复盘高频问题。",
    },
  ];
});

const 顶部导航提示 = [
  "首页",
  "检索概览",
  "知识分类",
  "文档维护",
  "日志追踪",
];

function 进入菜单(routePath, title) {
  if (
    routePath === "/"
    || routePath === "/search"
    || routePath === "/categories"
    || routePath === "/documents"
    || routePath === "/fragments"
    || routePath === "/search-logs"
    || routePath === "/admin/search-logs"
    || routePath === "/admin/users"
  ) {
    router.push(routePath);
    return;
  }

  ElMessage.info(`${title} 页面将在后续阶段开发，目前仅保留入口展示。`);
}
</script>

<template>
  <div class="home-dashboard">
    <section class="home-hero">
      <div class="home-hero-cloud" />
      <div class="home-hero-body">
        <p class="home-hero-label">系统管理员，您好</p>
        <h2 class="home-hero-title">欢迎进入 AI 开放平台知识库系统</h2>
        <p class="home-hero-subtitle">
          当前登录账号为 {{ 当前用户名 }}，展示名称为 {{ 当前用户名称 }}。
          你可以通过下方应用入口进入检索、文档、分类与日志模块。
        </p>
      </div>
    </section>

    <section class="home-breadcrumb-strip crud-panel">
      <span
        v-for="(提示项, 索引) in 顶部导航提示"
        :key="提示项"
        :class="['home-breadcrumb-item', { 'is-active': 索引 === 0 }]"
      >
        {{ 提示项 }}
      </span>
    </section>

    <section class="home-block crud-panel">
      <div class="home-block-head">
        <div>
          <h3 class="home-block-title">应用中心</h3>
          <p class="home-block-subtitle">根据当前角色展示可访问的核心模块入口。</p>
        </div>
      </div>

      <div class="home-app-grid">
        <button
          v-for="入口项 in 导航菜单列表"
          :key="入口项.key"
          type="button"
          class="home-app-card"
          @click="进入菜单(入口项.route, 入口项.title)"
        >
          <span class="home-app-icon" :style="{ backgroundColor: 入口项.color }">
            <el-icon size="22">
              <component :is="入口项.icon" />
            </el-icon>
          </span>
          <span class="home-app-name">{{ 入口项.title }}</span>
          <span class="home-app-desc">{{ 入口项.description }}</span>
        </button>
      </div>
    </section>

    <section class="home-dashboard-main">
      <div class="home-dashboard-left">
        <article class="home-block crud-panel">
          <div class="home-block-head">
            <div>
              <h3 class="home-block-title">待办事项统计</h3>
              <p class="home-block-subtitle">当前为首页概览占位，可在后续阶段接入真实统计接口。</p>
            </div>
          </div>

          <div class="home-metrics">
            <div
              v-for="统计项 in 统计卡片列表"
              :key="统计项.title"
                class="home-metric-card"
            >
              <div class="home-metric-progress" :style="{ borderColor: 统计项.color }">
                <span>{{ 统计项.progress }}</span>
              </div>
              <div class="home-metric-copy">
                <div class="home-metric-top">
                  <p class="home-metric-name">{{ 统计项.title }}</p>
                  <el-icon class="home-metric-icon" size="18">
                    <component :is="统计项.icon" />
                  </el-icon>
                </div>
                <p class="home-metric-value">
                  {{ 统计项.value }}<small>{{ 统计项.unit }}</small>
                </p>
                <p class="home-metric-desc">{{ 统计项.description }}</p>
              </div>
            </div>
          </div>
        </article>

        <div class="home-lower-grid">
          <article class="home-block crud-panel">
            <div class="home-block-head">
              <div>
                <h3 class="home-block-title">待办事项</h3>
                <p class="home-block-subtitle">使用现有首页说明内容重排，帮助快速进入常见操作。</p>
              </div>
            </div>

            <div class="home-todo-list">
              <article
                v-for="事项 in 常用事项列表"
                :key="事项.title"
                class="home-todo-item"
              >
                <span class="home-todo-dot" :style="{ backgroundColor: 事项.color }" />
                <div class="home-todo-body">
                  <div class="home-todo-top">
                    <h4>{{ 事项.title }}</h4>
                    <span>{{ 事项.tag }}</span>
                  </div>
                  <p>{{ 事项.description }}</p>
                </div>
              </article>
            </div>
          </article>

          <article class="home-block crud-panel">
            <div class="home-block-head">
              <div>
                <h3 class="home-block-title">分析概览</h3>
                <p class="home-block-subtitle">通过占位统计与检索分布说明展示当前知识库使用概况。</p>
              </div>
            </div>

            <div class="home-analysis">
              <div class="home-analysis-ring">
                <div class="home-analysis-ring-core">
                  <strong>34</strong>
                  <span>检索总数</span>
                </div>
              </div>
              <div class="home-analysis-legend">
                <div class="home-analysis-legend-item">
                  <span class="home-analysis-chip is-blue" />
                  <span>全文检索占比 23.41%</span>
                </div>
                <div class="home-analysis-legend-item">
                  <span class="home-analysis-chip is-green" />
                  <span>语义检索占比 22.41%</span>
                </div>
                <div class="home-analysis-legend-item">
                  <span class="home-analysis-chip is-orange" />
                  <span>混合检索占比 22.41%</span>
                </div>
                <div class="home-analysis-legend-item">
                <span class="home-analysis-chip is-yellow" />
                  <span>日志查询占比 22.41%</span>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>

      <aside class="home-dashboard-right">
        <article class="home-block crud-panel">
          <div class="home-block-head">
            <div>
              <h3 class="home-block-title">通知公告</h3>
              <p class="home-block-subtitle">使用当前用户与角色信息承接右侧信息面板。</p>
            </div>
          </div>

          <div class="home-notice-list">
            <div class="home-notice-user">
              <div>
                <strong>{{ 当前用户名称 }}</strong>
                <span>账号：{{ 当前用户名 }}</span>
              </div>
              <div class="home-role-tags">
                <el-tag
                  v-for="角色 in 当前角色列表"
                  :key="角色"
                  type="primary"
                  effect="plain"
                >
                  {{ 角色 }}
                </el-tag>
              </div>
            </div>

            <article
              v-for="提示 in 系统提示列表"
              :key="提示"
              class="home-notice-item"
            >
              <div class="home-notice-copy">
                <p>{{ 提示 }}</p>
                <small>系统提示</small>
              </div>
              <span>查看</span>
            </article>
          </div>
        </article>

        <article class="home-block crud-panel">
          <div class="home-block-head">
            <div>
              <h3 class="home-block-title">日程安排</h3>
              <p class="home-block-subtitle">按时间线排版首页说明内容，保留参考图右下区域结构。</p>
            </div>
          </div>

          <div class="home-timeline">
            <article
              v-for="建议 in 使用建议列表"
              :key="建议.title"
              class="home-timeline-item"
            >
              <div class="home-timeline-time">{{ 建议.time }}</div>
              <div class="home-timeline-node" />
              <div class="home-timeline-card">
                <h4>{{ 建议.title }}</h4>
                <p>{{ 建议.description }}</p>
              </div>
            </article>
          </div>
        </article>
      </aside>
    </section>
  </div>
</template>
