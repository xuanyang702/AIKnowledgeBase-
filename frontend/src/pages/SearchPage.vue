<script setup>
import { computed, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import {
  Collection,
  Document,
  FolderOpened,
  Histogram,
  Management,
  Search,
  Search as SearchIcon,
  Tickets,
  UserFilled,
} from "@element-plus/icons-vue";
import { http } from "../services/http";
import { useUserStore } from "../stores/user.store";

const router = useRouter();
const route = useRoute();
const 用户状态仓库 = useUserStore();
const 提交中 = ref(false);
const 已执行检索 = ref(false);
const 检索结果列表 = ref([]);

// 检索条件仅保留关键词输入，当前阶段不扩展更多筛选项。
const 检索表单 = reactive({
  query_text: "",
});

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

const 当前角色列表 = computed(() => {
  return (用户状态仓库.角色列表 || []).map((角色) => 角色名称映射[角色] || 角色);
});

// 页面侧边导航与首页保持统一语义，但仅对已接入路由执行真实跳转。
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
      route: "",
      roles: ["admin", "maintainer", "consumer"],
    },
    {
      key: "users",
      title: "用户权限",
      description: "管理角色与用户状态",
      icon: UserFilled,
      route: "",
      roles: ["admin"],
    },
  ];

  return 原始菜单.filter((菜单项) => {
    return 菜单项.roles.some((角色) => 用户状态仓库.角色列表.includes(角色));
  });
});

function 进入菜单(routePath, title) {
  if (!routePath) {
    ElMessage.info(`${title} 页面将在后续阶段开发，目前仅保留入口展示。`);
    return;
  }

  router.push(routePath);
}

function 格式化得分(score) {
  if (typeof score !== "number") {
    return "--";
  }

  return score.toFixed(3);
}

async function 执行检索() {
  const 关键词 = 检索表单.query_text.trim();

  if (!关键词) {
    ElMessage.warning("请输入检索关键词");
    return;
  }

  if (提交中.value) {
    return;
  }

  提交中.value = true;
  已执行检索.value = true;

  try {
    const 响应结果 = await http.post("/search", {
      query_text: 关键词,
      page: 1,
      page_size: 10,
    });

    检索结果列表.value = Array.isArray(响应结果.data?.list)
      ? 响应结果.data.list
      : [];

    if (检索结果列表.value.length === 0) {
      ElMessage.info("未检索到匹配结果");
    } else {
      ElMessage.success(响应结果.message || "检索成功");
    }
  } catch (error) {
    检索结果列表.value = [];
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "检索请求失败，请稍后重试";
    ElMessage.error(错误消息);
  } finally {
    提交中.value = false;
  }
}
</script>

<template>
  <section class="grid gap-6 xl:grid-cols-[18rem_minmax(0,1fr)]">
    <aside class="overflow-hidden rounded-[2rem] border border-white/60 bg-slate-950 text-white shadow-[0_30px_70px_rgba(15,23,42,0.18)]">
      <div class="relative h-full px-6 py-8">
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.22),_transparent_35%),radial-gradient(circle_at_bottom_right,_rgba(34,197,94,0.18),_transparent_30%)]" />
        <div class="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:24px_24px]" />

        <div class="relative z-10">
          <div class="rounded-2xl border border-white/10 bg-white/10 px-4 py-4 backdrop-blur">
            <p class="text-xs tracking-[0.24em] text-slate-300">AI KNOWLEDGE BASE</p>
            <h1 class="mt-3 text-2xl font-semibold text-white">智能检索</h1>
            <p class="mt-3 text-sm leading-6 text-slate-300">
              面向当前登录角色开放的统一知识检索入口，支持混合检索结果展示。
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
              SEARCH CENTER
            </p>
            <h2 class="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
              欢迎使用智能检索，{{ 当前用户名称 }}
            </h2>
            <p class="mt-4 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
              输入关键词后将调用后端混合检索接口，返回匹配片段、所属文档与综合得分信息。
            </p>
          </div>

          <div class="rounded-3xl border border-slate-200 bg-slate-50 p-5">
            <p class="text-sm font-medium text-slate-500">当前可用角色</p>
            <div class="mt-4 flex flex-wrap gap-2">
              <span
                v-for="角色 in 当前角色列表"
                :key="角色"
                class="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white"
              >
                {{ 角色 }}
              </span>
            </div>
          </div>
        </div>
      </header>

      <section class="rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-[0_24px_60px_rgba(148,163,184,0.18)] sm:p-8">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div class="min-w-0 flex-1">
            <label class="mb-3 block text-sm font-medium text-slate-600">
              检索关键词
            </label>
            <el-input
              v-model="检索表单.query_text"
              size="large"
              clearable
              placeholder="请输入错误码、接口名、配置项或问题描述"
              class="search-input"
              @keyup.enter="执行检索"
            >
              <template #prefix>
                <el-icon>
                  <SearchIcon />
                </el-icon>
              </template>
            </el-input>
          </div>

          <el-button
            type="primary"
            size="large"
            class="!h-12 !rounded-xl !border-0 !bg-slate-950 !px-8 !text-base !font-semibold hover:!bg-slate-800"
            :loading="提交中"
            :disabled="提交中"
            @click="执行检索"
          >
            开始检索
          </el-button>
        </div>
      </section>

      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-xl font-semibold text-slate-900">检索结果</h3>
            <p class="mt-1 text-sm text-slate-500">展示片段正文、归属文档与匹配得分信息。</p>
          </div>
        </div>

        <el-empty
          v-if="已执行检索 && 检索结果列表.length === 0 && !提交中"
          description="暂无匹配结果，请尝试调整检索关键词"
          class="rounded-[2rem] border border-dashed border-slate-300 bg-white/70 py-10"
        />

        <div
          v-else-if="检索结果列表.length > 0"
          class="space-y-4"
        >
          <article
            v-for="结果项 in 检索结果列表"
            :key="结果项.id"
            class="rounded-[1.75rem] border border-white/70 bg-white p-6 shadow-lg shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-[0_24px_50px_rgba(148,163,184,0.24)]"
          >
            <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">
                    文档：{{ 结果项.document_title || "未知文档" }}
                  </span>
                  <span class="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
                    综合得分：{{ 格式化得分(结果项.final_score) }}
                  </span>
                </div>
                <p class="mt-4 text-base leading-7 text-slate-700">
                  {{ 结果项.chunk_text || "暂无片段正文" }}
                </p>
              </div>

              <div class="grid min-w-[11rem] gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                <div class="flex items-center justify-between gap-3">
                  <span>全文得分</span>
                  <span class="font-semibold text-slate-900">{{ 格式化得分(结果项.fts_score) }}</span>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <span>向量得分</span>
                  <span class="font-semibold text-slate-900">{{ 格式化得分(结果项.vector_score) }}</span>
                </div>
                <div class="flex items-center justify-between gap-3">
                  <span>片段序号</span>
                  <span class="font-semibold text-slate-900">{{ 结果项.chunk_index ?? "--" }}</span>
                </div>
              </div>
            </div>
          </article>
        </div>

        <div
          v-else
          class="rounded-[2rem] border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center text-sm leading-7 text-slate-500"
        >
          请在上方输入关键词后开始检索。
        </div>
      </section>
    </div>
  </section>
</template>

<style scoped>
:deep(.search-input .el-input__wrapper) {
  border-radius: 1rem;
  box-shadow: 0 0 0 1px rgba(148, 163, 184, 0.22) inset;
  min-height: 3rem;
}

:deep(.search-input .el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px rgba(14, 165, 233, 0.72) inset;
}
</style>
