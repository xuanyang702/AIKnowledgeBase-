<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  Collection,
  Document,
  FolderOpened,
  Management,
  Refresh,
  Search,
  Tickets,
  UserFilled,
} from "@element-plus/icons-vue";
import { http } from "../services/http";
import { useUserStore } from "../stores/user.store";

const router = useRouter();
const route = useRoute();
const 用户状态仓库 = useUserStore();
const 页面加载中 = ref(false);
const 日志列表 = ref([]);
const 总数 = ref(0);

const 分页参数 = reactive({
  page: 1,
  page_size: 10,
});

const 角色名称映射 = {
  admin: "管理员",
  maintainer: "维护员",
  consumer: "普通用户",
};

const 检索模式名称映射 = {
  hybrid: "混合检索",
  fts: "全文检索",
  vector: "向量检索",
};

const 当前用户名称 = computed(() => {
  return 用户状态仓库.用户信息?.display_name
    || 用户状态仓库.用户信息?.username
    || "未命名用户";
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
      key: "fragment",
      title: "知识片段",
      description: "维护核心检索片段数据",
      icon: Tickets,
      route: "/fragments",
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

function 进入菜单(routePath) {
  if (!routePath) {
    return;
  }

  router.push(routePath);
}

function 获取检索模式文本(检索模式) {
  return 检索模式名称映射[检索模式] || 检索模式 || "未知模式";
}

function 格式化时间(时间字符串) {
  if (!时间字符串) {
    return "--";
  }

  const 时间 = new Date(时间字符串);

  if (Number.isNaN(时间.getTime())) {
    return 时间字符串;
  }

  return 时间.toLocaleString("zh-CN", {
    hour12: false,
  });
}

async function 获取个人日志列表() {
  页面加载中.value = true;

  try {
    const 响应结果 = await http.get("/search-logs/mine", {
      params: {
        page: 分页参数.page,
        page_size: 分页参数.page_size,
      },
    });

    日志列表.value = Array.isArray(响应结果.data?.list) ? 响应结果.data.list : [];
    总数.value = Number(响应结果.data?.total || 0);
  } catch (error) {
    日志列表.value = [];
    总数.value = 0;
  } finally {
    页面加载中.value = false;
  }
}

function 处理分页变更(页码) {
  分页参数.page = 页码;
  获取个人日志列表();
}

function 处理每页数量变更(每页数量) {
  分页参数.page = 1;
  分页参数.page_size = 每页数量;
  获取个人日志列表();
}

onMounted(() => {
  获取个人日志列表();
});
</script>

<template>
  <div class="crud-page">
    <section class="crud-page-header">
      <div>
        <h2 class="crud-page-title">个人检索日志</h2>
        <p class="crud-page-subtitle">
          当前页面面向全部登录角色开放，仅展示本人历史检索记录，不提供编辑或删除操作。
        </p>
      </div>

      <div class="crud-panel-soft px-5 py-4">
        <p class="text-sm font-medium text-[#6b86aa]">当前可用角色</p>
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

    <section class="crud-panel p-6 sm:p-8">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 class="text-xl font-semibold text-slate-900">历史检索记录</h3>
            <p class="mt-1 text-sm text-slate-500">展示个人历史检索关键词、检索时间与命中结果数量。</p>
          </div>

          <el-button
            plain
            class="!h-10 !rounded-xl !border-slate-200"
            :loading="页面加载中"
            @click="获取个人日志列表"
          >
            <el-icon class="mr-2">
              <Refresh />
            </el-icon>
            刷新记录
          </el-button>
        </div>

        <div class="mt-6 overflow-hidden rounded-[1.5rem] border border-slate-200/80">
          <el-table
            :data="日志列表"
            v-loading="页面加载中"
            class="search-log-table"
            empty-text="暂无个人检索记录"
          >
            <el-table-column
              prop="query_text"
              label="检索关键词"
              min-width="240"
              show-overflow-tooltip
            />
            <el-table-column
              label="检索模式"
              width="120"
            >
              <template #default="{ row }">
                <el-tag type="info">
                  {{ 获取检索模式文本(row.search_mode) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              prop="result_count"
              label="匹配结果数"
              width="120"
            />
            <el-table-column
              prop="latency_ms"
              label="耗时(ms)"
              width="120"
            />
            <el-table-column
              label="检索时间"
              min-width="180"
            >
              <template #default="{ row }">
                {{ 格式化时间(row.created_at) }}
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="mt-5 flex justify-end">
          <el-pagination
            background
            layout="total, sizes, prev, pager, next"
            :total="总数"
            :current-page="分页参数.page"
            :page-size="分页参数.page_size"
            :page-sizes="[10, 20, 50]"
            @current-change="处理分页变更"
            @size-change="处理每页数量变更"
          />
        </div>
    </section>
  </div>
</template>

<style scoped>
:deep(.search-log-table .el-table__header-wrapper th) {
  background: rgba(248, 250, 252, 0.95);
  color: #475569;
}
</style>
