<script setup>
import { computed, onMounted, reactive, ref } from "vue";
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
import { 渲染Markdown } from "../utils/markdown-renderer";

const router = useRouter();
const route = useRoute();
const 用户状态仓库 = useUserStore();
const 提交中 = ref(false);
const 已执行检索 = ref(false);
const 检索结果列表 = ref([]);
const 检索引导卡片 = ref(null);
const 受众模式 = ref("beginner");
const 分类选项列表 = ref([]);
const 分类加载中 = ref(false);
const 检索统计 = reactive({
  total: 0,
  latency_ms: 0,
});

const 检索表单 = reactive({
  query_text: "",
  search_mode: "hybrid",
  category_id: "",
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

const 检索模式选项列表 = [
  {
    label: "混合检索",
    value: "hybrid",
    description: "综合全文命中与语义召回，适合默认场景",
  },
  {
    label: "全文检索",
    value: "fts",
    description: "优先匹配错误码、接口名、关键词等精确术语",
  },
  {
    label: "向量检索",
    value: "vector",
    description: "适合自然语言问题与语义近似查询",
  },
];

const 受众模式选项列表 = [
  {
    label: "初学者教程",
    value: "beginner",
    description: "按准备、鉴权、调用和排错组织内容",
  },
  {
    label: "技术原文",
    value: "technical",
    description: "按原始章节、参数和代码片段展示",
  },
];

const 当前检索模式说明 = computed(() => {
  return 检索模式选项列表.find((模式项) => 模式项.value === 检索表单.search_mode)
    ?.description || "统一知识检索入口";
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
      route: "/search-logs",
      roles: ["admin", "maintainer", "consumer"],
    },
    {
      key: "users",
      title: "用户权限",
      description: "管理角色与用户状态",
      icon: UserFilled,
      route: "/admin/users",
      roles: ["admin"],
    },
    {
      key: "admin-logs",
      title: "全局日志",
      description: "查看全部用户检索记录",
      icon: Collection,
      route: "/admin/search-logs",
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

function 获取模式标签文本(模式值) {
  return 检索模式选项列表.find((模式项) => 模式项.value === 模式值)?.label || "未知模式";
}

function 获取主得分标签(结果项) {
  if (检索表单.search_mode === "fts") {
    return "全文得分";
  }

  if (检索表单.search_mode === "vector") {
    return "向量得分";
  }

  return "综合得分";
}

function 获取主得分值(结果项) {
  if (检索表单.search_mode === "fts") {
    return 结果项.fts_score;
  }

  if (检索表单.search_mode === "vector") {
    return 结果项.vector_score;
  }

  return 结果项.final_score;
}

function 获取分类名称(categoryId) {
  return 分类选项列表.value.find((分类项) => 分类项.id === categoryId)?.category_name || "未分类";
}

function 获取片段摘要(结果项) {
  const 文本 = String(结果项?.chunk_text || "暂无片段正文")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[#*|`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  return 文本.length > 220 ? `${文本.slice(0, 220)}……` : 文本;
}

function 获取渲染正文(结果项) {
  return 渲染Markdown(结果项?.chunk_text || "暂无片段正文");
}

function 来源文本重复(来源项, 字段) {
  const 当前文本 = 来源项?.[字段] || "";
  if (!当前文本) {
    return true;
  }

  if (字段 === "chunk_title") {
    return 当前文本 === 来源项.document_title;
  }

  return 当前文本 === 来源项.chunk_title || 当前文本 === 来源项.document_title;
}

function 获取引导分组列表() {
  if (!检索引导卡片.value) {
    return [];
  }

  return [
    {
      key: "preparation",
      title: "调用前准备",
      items: 检索引导卡片.value.preparation || [],
      references: 检索引导卡片.value.references?.preparation || [],
    },
    {
      key: "authentication",
      title: "鉴权方式",
      items: 检索引导卡片.value.authentication || [],
      references: 检索引导卡片.value.references?.authentication || [],
    },
    {
      key: "call_steps",
      title: "调用步骤",
      items: 检索引导卡片.value.call_steps || [],
      references: 检索引导卡片.value.references?.call_steps || [],
    },
    {
      key: "result_query",
      title: "结果查询",
      items: 检索引导卡片.value.result_query || [],
      references: 检索引导卡片.value.references?.result_query || [],
    },
    {
      key: "common_errors",
      title: "常见错误",
      items: 检索引导卡片.value.common_errors || [],
      references: 检索引导卡片.value.references?.common_errors || [],
    },
  ].filter((分组) => 分组.items.length > 0);
}

async function 获取分类选项() {
  分类加载中.value = true;

  try {
    const 响应结果 = await http.get("/categories", {
      params: {
        page: 1,
        page_size: 100,
      },
    });

    分类选项列表.value = Array.isArray(响应结果.data?.list) ? 响应结果.data.list : [];
  } catch (error) {
    分类选项列表.value = [];
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "查询分类列表失败";
    ElMessage.error(错误消息);
  } finally {
    分类加载中.value = false;
  }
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
    const 接口路径映射 = {
      hybrid: "/search/hybrid",
      fts: "/search/fts",
      vector: "/search/vector",
    };
    const 响应结果 = await http.post(接口路径映射[检索表单.search_mode] || "/search/hybrid", {
      query_text: 关键词,
      category_id: 检索表单.category_id !== "" ? Number(检索表单.category_id) : undefined,
      audience_mode: 受众模式.value,
      page: 1,
      page_size: 10,
    });

    检索结果列表.value = Array.isArray(响应结果.data?.list)
      ? 响应结果.data.list
      : [];
    检索引导卡片.value = 响应结果.data?.guide || null;
    检索统计.total = Number(响应结果.data?.total || 0);
    检索统计.latency_ms = Number(响应结果.data?.latency_ms || 0);

    if (检索结果列表.value.length === 0) {
      ElMessage.info("未检索到匹配结果");
    } else {
      ElMessage.success(响应结果.message || "检索成功");
    }
  } catch (error) {
    检索结果列表.value = [];
    检索引导卡片.value = null;
    检索统计.total = 0;
    检索统计.latency_ms = 0;
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "检索请求失败，请稍后重试";
    ElMessage.error(错误消息);
  } finally {
    提交中.value = false;
  }
}

onMounted(() => {
  获取分类选项();
});
</script>

<template>
  <div class="crud-page">
    <section class="crud-page-header">
      <div>
        <h2 class="crud-page-title">智能检索</h2>
        <p class="crud-page-subtitle">
          欢迎使用智能检索，{{ 当前用户名称 }}。当前支持全文检索、向量检索和混合检索三种模式。
        </p>
      </div>

      <div class="search-user-status crud-panel-soft px-5 py-4">
        <p class="search-user-status-label text-sm font-medium text-[#6b86aa]">当前工作身份</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <el-tag
            v-for="角色 in 当前角色列表"
            :key="角色"
            type="info"
          >
            {{ 角色 }}
          </el-tag>
        </div>
      </div>
    </section>

    <section class="search-workspace crud-panel p-6 sm:p-8">
        <div class="search-mode-panel mb-6 rounded-[1.4rem] border border-sky-100 bg-[linear-gradient(135deg,rgba(239,246,255,0.98),rgba(248,250,252,0.92))] p-5 shadow-[0_18px_32px_rgba(59,130,246,0.08)]">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div class="max-w-3xl">
              <p class="text-xs font-semibold tracking-[0.18em] text-sky-600">SEARCH MODES</p>
              <h3 class="mt-2 text-[1.2rem] font-semibold text-slate-900">选择合适的检索方式</h3>
              <p class="mt-2 text-sm leading-7 text-slate-600">
                混合检索适合作为默认入口；全文检索适合精确术语；向量检索适合自然语言问题和描述性查询。
              </p>
            </div>

            <div class="search-mode-cards grid gap-3 sm:grid-cols-3">
              <div
                v-for="模式项 in 检索模式选项列表"
                :key="模式项.value"
                :class="['search-mode-card', { 'is-selected': 检索表单.search_mode === 模式项.value }]"
                role="button"
                tabindex="0"
                @click="检索表单.search_mode = 模式项.value"
              >
                <p class="text-xs font-medium tracking-[0.14em] text-slate-400">{{ 模式项.label }}</p>
                <p class="mt-2 text-sm font-semibold text-slate-800">{{ 模式项.description }}</p>
              </div>
            </div>
          </div>
        </div>

        <div class="search-control-layout flex flex-col gap-4 lg:flex-row lg:items-end">
          <div class="search-control-item search-query-item min-w-0 flex-1">
            <label class="mb-3 block text-sm font-medium text-slate-600">
              检索关键词
            </label>
            <el-input
              v-model="检索表单.query_text"
              size="large"
              clearable
              placeholder="例如：京东灵境云怎么调用？阿里云千问 API Key 怎么配置？"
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

          <div class="search-control-item search-audience-item w-full lg:w-[18rem]">
            <label class="mb-3 block text-sm font-medium text-slate-600">
              展示版本
            </label>
            <el-radio-group
              v-model="受众模式"
              class="!flex !w-full !flex-nowrap"
            >
              <el-radio-button
                v-for="模式项 in 受众模式选项列表"
                :key="模式项.value"
                :label="模式项.value"
                class="!flex-1"
              >
                {{ 模式项.label }}
              </el-radio-button>
            </el-radio-group>
          </div>

          <div class="search-control-item search-category-item w-full lg:w-[15rem]">
            <label class="mb-3 block text-sm font-medium text-slate-600">
              知识分类
            </label>
            <el-select
              v-model="检索表单.category_id"
              size="large"
              clearable
              filterable
              :loading="分类加载中"
              placeholder="全部分类"
              class="w-full"
            >
              <el-option
                v-for="分类项 in 分类选项列表"
                :key="分类项.id"
                :label="分类项.category_name"
                :value="分类项.id"
              />
            </el-select>
          </div>

          <el-button
            type="primary"
            size="large"
            class="search-submit-button !h-10 !rounded-xl !border-0 !bg-slate-950 !px-8 !text-base !font-semibold hover:!bg-slate-800"
            :loading="提交中"
            :disabled="提交中"
            @click="执行检索"
          >
            开始检索
          </el-button>
        </div>

        <div class="mt-8">
          <h3 class="crud-page-title !text-[20px]">检索结果</h3>
          <p class="crud-page-subtitle">
            当前模式：{{ 获取模式标签文本(检索表单.search_mode) }}。{{ 当前检索模式说明 }}
            <template v-if="已执行检索">
              本次命中 {{ 检索统计.total }} 条，耗时 {{ 检索统计.latency_ms }} ms。
            </template>
          </p>
        </div>

        <section
          v-if="检索引导卡片 && 受众模式 === 'beginner'"
          class="mt-6 rounded-[1.6rem] border border-emerald-100 bg-[linear-gradient(135deg,rgba(236,253,245,0.96),rgba(248,250,252,0.96))] p-6 shadow-[0_18px_32px_rgba(16,185,129,0.08)]"
        >
          <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div class="min-w-0 flex-1">
              <p class="text-xs font-semibold tracking-[0.18em] text-emerald-600">BEGINNER GUIDE</p>
              <h4 class="mt-2 text-[1.1rem] font-semibold text-slate-950">
                {{ 检索引导卡片.title }}
              </h4>
              <p class="mt-3 text-sm leading-7 text-slate-700">
                {{ 检索引导卡片.core_answer }}
              </p>
            </div>

            <div class="grid min-w-[14rem] gap-3 rounded-2xl border border-white/80 bg-white/85 p-4 text-sm text-slate-600 shadow-sm">
              <div class="flex items-center justify-between gap-3">
                <span>平台提示</span>
                <span class="font-semibold text-slate-900">{{ 检索引导卡片.platform_hint }}</span>
              </div>
              <div class="flex items-center justify-between gap-3">
                <span>参考文档</span>
                <span class="font-semibold text-slate-900">{{ 检索引导卡片.reference_document }}</span>
              </div>
            </div>
          </div>

          <div class="mt-5 rounded-2xl border border-emerald-100 bg-white/85 p-5">
            <p class="text-sm font-semibold text-slate-900">建议阅读步骤</p>
            <ol class="mt-3 space-y-3">
              <li
                v-for="(步骤, index) in 检索引导卡片.steps || []"
                :key="`${index}-${步骤}`"
                class="flex items-start gap-3 text-sm leading-7 text-slate-700"
              >
                <span class="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-emerald-600 text-xs font-semibold text-white">
                  {{ index + 1 }}
                </span>
                <span>{{ 步骤 }}</span>
              </li>
            </ol>
          </div>

          <div class="mt-5 grid gap-4 lg:grid-cols-2">
            <article
              v-for="分组 in 获取引导分组列表()"
              :key="分组.key"
              class="rounded-2xl border border-slate-200 bg-white/90 p-5"
            >
              <h5 class="text-sm font-semibold text-slate-900">{{ 分组.title }}</h5>
              <ul class="mt-3 space-y-3">
                <li
                  v-for="(内容, index) in 分组.items"
                  :key="`${分组.key}-${index}`"
                  class="flex items-start gap-3 text-sm leading-7 text-slate-700"
                >
                  <span class="mt-[0.45rem] inline-block h-2 w-2 flex-none rounded-full bg-slate-400" />
                  <span>{{ 内容 }}</span>
                </li>
              </ul>

              <div
                v-if="(分组.references || []).length > 0"
                class="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3"
              >
                <p class="text-xs font-semibold tracking-[0.12em] text-slate-500">来源片段</p>
                <ul class="mt-2 space-y-2">
                  <li
                    v-for="来源项 in 分组.references"
                    :key="`${分组.key}-ref-${来源项.id}`"
                    class="text-xs leading-6 text-slate-600"
                  >
                    <span class="font-medium text-slate-800">{{ 来源项.document_title }}</span>
                    <span v-if="!来源文本重复(来源项, 'chunk_title')"> · {{ 来源项.chunk_title }}</span>
                    <span v-if="!来源文本重复(来源项, 'source_path')"> · {{ 来源项.source_path }}</span>
                    <a
                      v-if="来源项.source_url"
                      :href="来源项.source_url"
                      target="_blank"
                      rel="noreferrer"
                      class="ml-2 font-semibold text-sky-700 hover:text-sky-900"
                    >
                      查看官方原文
                    </a>
                  </li>
                </ul>
              </div>
            </article>
          </div>
        </section>

        <el-empty
          v-if="已执行检索 && 检索结果列表.length === 0 && !提交中"
          description="暂无匹配结果，请尝试调整检索关键词"
          class="mt-6 rounded-[14px] border border-dashed border-[var(--crud-card-border)] bg-white py-10"
        />

        <div
          v-else-if="检索结果列表.length > 0"
          class="mt-6 space-y-4"
        >
          <article
            v-for="结果项 in 检索结果列表"
            :key="结果项.id"
            class="search-result-card crud-panel p-6"
          >
            <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="rounded-full bg-slate-900 px-3 py-1 text-xs font-medium text-white">
                    文档：{{ 结果项.document_title || "未知文档" }}
                  </span>
                  <span class="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
                    {{ 获取主得分标签(结果项) }}：{{ 格式化得分(获取主得分值(结果项)) }}
                  </span>
                  <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    模式：{{ 获取模式标签文本(检索表单.search_mode) }}
                  </span>
                  <span class="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                    分类：{{ 获取分类名称(结果项.category_id) }}
                  </span>
                </div>
                <h4
                  v-if="结果项.chunk_title"
                  class="mt-4 text-base font-semibold text-slate-950"
                >
                  {{ 结果项.chunk_title }}
                </h4>
                <div
                  class="search-result-content mt-4 text-base leading-7 text-slate-700"
                  v-html="获取渲染正文(结果项)"
                />
                <p
                  v-if="结果项.source_path"
                  class="mt-3 text-xs font-medium text-slate-500"
                >
                  来源位置：{{ 结果项.source_path }}
                </p>
                <a
                  v-if="结果项.source_url"
                  :href="结果项.source_url"
                  target="_blank"
                  rel="noreferrer"
                  class="mt-3 inline-flex text-sm font-semibold text-sky-700 hover:text-sky-900"
                >
                  查看官方原文
                </a>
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
          class="mt-6 rounded-[14px] border border-dashed border-[var(--crud-card-border)] bg-white px-6 py-12 text-center text-sm leading-7 text-[#7f8395]"
        >
          请在上方输入关键词后开始检索。
        </div>
    </section>
  </div>
</template>

<style scoped>
.search-user-status {
  min-width: 174px;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(35, 65, 115, 0.035);
}

.search-user-status-label {
  color: #6b86aa;
}

.search-mode-panel {
  overflow: hidden;
}

.search-mode-panel > div:first-child {
  display: grid;
  grid-template-columns: minmax(250px, 0.85fr) minmax(0, 1.65fr);
  align-items: center;
  gap: 28px;
}

.search-mode-cards {
  min-width: 0;
}

.search-mode-card {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-height: 78px;
  padding: 14px 15px;
  border: 1px solid rgba(255, 255, 255, 0.86);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.78);
  cursor: pointer;
  box-shadow: 0 5px 14px rgba(46, 86, 155, 0.05);
  transition: border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
}

.search-mode-card:hover {
  transform: translateY(-2px);
  border-color: #b7cef5;
  box-shadow: 0 9px 18px rgba(46, 86, 155, 0.1);
}

.search-mode-card.is-selected {
  border-color: #78a2f4;
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(59, 109, 246, 0.1), 0 9px 18px rgba(46, 86, 155, 0.08);
}

.search-mode-card::before {
  display: block;
  flex: 0 0 8px;
  width: 8px;
  height: 8px;
  margin-top: 4px;
  border-radius: 50%;
  background: #b4c4dc;
  content: "";
}

.search-mode-card.is-selected::before {
  background: #3b6df6;
  box-shadow: 0 0 0 4px rgba(59, 109, 246, 0.12);
}

.search-control-layout {
  display: grid !important;
  grid-template-columns: minmax(260px, 0.75fr) minmax(340px, 1.3fr) minmax(220px, 0.8fr) 96px;
  align-items: end;
  gap: 18px;
}

.search-control-layout > div {
  width: auto !important;
}

.search-control-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.search-control-item > label {
  flex: 0 0 auto;
  margin-bottom: 0 !important;
  white-space: nowrap;
}

.search-control-item > .el-input,
.search-control-item > .el-select,
.search-control-item > .el-radio-group {
  min-width: 0;
  flex: 1 1 auto;
}

.search-query-item > label {
  color: #526984;
}

.search-audience-item,
.search-category-item {
  min-width: 0;
}

/* Put the audience choice before the keyword field without changing the form bindings. */
.search-control-layout > div:nth-child(1) {
  order: 2;
}

.search-control-layout > div:nth-child(2) {
  order: 1;
}

.search-control-layout > div:nth-child(3) {
  order: 3;
}

.search-control-layout > .search-submit-button {
  order: 4;
}

.search-control-layout .el-radio-group {
  height: 48px;
  min-height: 48px;
}

:deep(.search-control-layout .el-radio-group) {
  display: flex !important;
  width: 100%;
  gap: 0 !important;
}

:deep(.search-control-layout .el-radio-button) {
  flex: 1 1 0;
}

:deep(.search-control-layout .el-radio-button__inner) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  width: 100%;
  padding-left: 12px;
  padding-right: 12px;
}

:deep(.search-control-layout .el-radio-button:first-child .el-radio-button__inner) {
  border-radius: 10px 0 0 10px;
}

:deep(.search-control-layout .el-radio-button:last-child .el-radio-button__inner) {
  border-radius: 0 10px 10px 0;
}

.search-submit-button {
  min-width: 96px;
  padding-left: 18px !important;
  padding-right: 18px !important;
}

.el-button.search-submit-button {
  height: 40px !important;
  min-height: 40px !important;
  line-height: 38px !important;
  padding-top: 8px !important;
  padding-bottom: 8px !important;
}

.search-audience-item .el-radio-group {
  height: 40px;
  min-height: 40px;
}

:deep(.search-audience-item .el-radio-button__inner) {
  height: 40px;
}

.search-result-card {
  box-shadow: 0 8px 22px rgba(35, 65, 115, 0.045);
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.search-result-card:hover {
  border-color: #c8d9f4;
  box-shadow: 0 12px 26px rgba(35, 65, 115, 0.08);
}

:deep(.search-result-content h1),
:deep(.search-result-content h2),
:deep(.search-result-content h3) {
  margin: 1.1rem 0 0.55rem;
  color: #183153;
  font-weight: 700;
  line-height: 1.45;
}

:deep(.search-result-content h1) { font-size: 1.1rem; }
:deep(.search-result-content h2) { font-size: 1rem; }
:deep(.search-result-content h3) { font-size: 0.95rem; }

:deep(.search-result-content p) {
  margin: 0.65rem 0;
  white-space: normal;
}

:deep(.search-result-content ul),
:deep(.search-result-content ol) {
  margin: 0.7rem 0;
  padding-left: 1.5rem;
}

:deep(.search-result-content li) {
  margin: 0.3rem 0;
}

:deep(.search-result-content pre) {
  max-width: 100%;
  margin: 0.9rem 0;
  overflow-x: auto;
  padding: 0.9rem 1rem;
  border-radius: 0.7rem;
  background: #172033;
  color: #e5edf9;
  font-size: 0.82rem;
  line-height: 1.65;
  white-space: pre;
}

:deep(.search-result-content code) {
  padding: 0.1rem 0.3rem;
  border-radius: 0.3rem;
  background: #eef3fa;
  color: #24548d;
  font-size: 0.88em;
}

:deep(.search-result-content pre code) {
  padding: 0;
  background: transparent;
  color: inherit;
}

:deep(.search-result-content .markdown-table-wrap) {
  max-width: 100%;
  margin: 0.9rem 0;
  overflow-x: auto;
  border: 1px solid #e1e8f2;
  border-radius: 0.7rem;
}

:deep(.search-result-content table) {
  width: 100%;
  min-width: 520px;
  border-collapse: collapse;
  font-size: 0.86rem;
}

:deep(.search-result-content th),
:deep(.search-result-content td) {
  padding: 0.65rem 0.75rem;
  border-bottom: 1px solid #e8eef6;
  text-align: left;
  vertical-align: top;
}

:deep(.search-result-content th) {
  background: #f5f8fc;
  color: #284364;
  font-weight: 700;
}

:deep(.search-result-content a) {
  color: #0369a1;
  text-decoration: underline;
}

:deep(.search-input .el-input__wrapper) {
  border-radius: 1rem;
  box-shadow: 0 0 0 1px rgba(148, 163, 184, 0.22) inset;
  min-height: 3rem;
}

:deep(.search-input .el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px rgba(14, 165, 233, 0.72) inset;
}

@media (max-width: 1280px) {
  .search-control-layout {
    grid-template-columns: minmax(280px, 1fr) minmax(220px, 0.9fr) 112px;
  }

  .search-control-layout > div:first-child {
    grid-column: span 2;
  }

  .search-submit-button {
    grid-column: 3;
  }
}

@media (max-width: 900px) {
  .search-mode-panel > div:first-child {
    grid-template-columns: 1fr;
    gap: 18px;
  }

  .search-control-layout {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .search-control-layout > div:first-child,
  .search-submit-button {
    grid-column: span 2;
  }

  .search-control-item {
    align-items: center;
  }
}

@media (max-width: 640px) {
  .search-user-status {
    width: 100%;
  }

  .search-mode-cards {
    grid-template-columns: 1fr;
  }

  .search-control-layout {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .search-control-layout > div:first-child,
  .search-submit-button {
    grid-column: auto;
  }

  .search-submit-button {
    width: 100%;
  }

  .search-control-item {
    display: grid;
    grid-template-columns: 76px minmax(0, 1fr);
    gap: 10px;
  }
}
</style>
