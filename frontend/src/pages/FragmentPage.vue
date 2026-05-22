<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Collection,
  Document,
  FolderOpened,
  Management,
  Plus,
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
const 弹窗提交中 = ref(false);
const 分类加载中 = ref(false);
const 文档加载中 = ref(false);
const 片段列表 = ref([]);
const 分类选项列表 = ref([]);
const 文档选项列表 = ref([]);
const 总数 = ref(0);
const 弹窗可见 = ref(false);
const 当前编辑片段ID = ref(null);
const 表单实例 = ref(null);

const 分页参数 = reactive({
  page: 1,
  page_size: 10,
});

const 筛选条件 = reactive({
  document_id: "",
  category_id: "",
});

const 片段表单 = reactive({
  document_id: "",
  category_id: "",
  chunk_index: 1,
  chunk_title: "",
  chunk_text: "",
  keyword_hint: "",
  source_path: "",
  vector_status: "pending",
});

const 表单校验规则 = {
  document_id: [
    {
      required: true,
      message: "请选择所属文档",
      trigger: "change",
    },
  ],
  category_id: [
    {
      required: true,
      message: "请选择所属分类",
      trigger: "change",
    },
  ],
  chunk_index: [
    {
      required: true,
      message: "请输入片段序号",
      trigger: "change",
    },
  ],
  chunk_text: [
    {
      required: true,
      message: "请输入片段正文",
      trigger: "blur",
    },
  ],
};

const 角色名称映射 = {
  admin: "管理员",
  maintainer: "维护员",
  consumer: "普通用户",
};

const 向量状态选项列表 = [
  { label: "待生成", value: "pending" },
  { label: "已生成", value: "ready" },
  { label: "生成失败", value: "failed" },
];

const 当前用户名称 = computed(() => {
  return 用户状态仓库.用户信息?.display_name
    || 用户状态仓库.用户信息?.username
    || "未命名用户";
});

const 当前角色列表 = computed(() => {
  return (用户状态仓库.角色列表 || []).map((角色) => 角色名称映射[角色] || 角色);
});

const 当前弹窗标题 = computed(() => {
  return 当前编辑片段ID.value ? "编辑知识片段" : "新增知识片段";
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

function 获取分类名称(categoryId) {
  return 分类选项列表.value.find((分类项) => 分类项.id === categoryId)?.category_name || "未知分类";
}

function 获取文档标题(documentId) {
  return 文档选项列表.value.find((文档项) => 文档项.id === documentId)?.title || "未知文档";
}

function 获取向量状态标签类型(状态值) {
  if (状态值 === "ready") {
    return "success";
  }

  if (状态值 === "failed") {
    return "danger";
  }

  return "warning";
}

function 获取向量状态文本(状态值) {
  return 向量状态选项列表.find((状态项) => 状态项.value === 状态值)?.label || "待生成";
}

function 重置片段表单() {
  当前编辑片段ID.value = null;
  片段表单.document_id = "";
  片段表单.category_id = "";
  片段表单.chunk_index = 1;
  片段表单.chunk_title = "";
  片段表单.chunk_text = "";
  片段表单.keyword_hint = "";
  片段表单.source_path = "";
  片段表单.vector_status = "pending";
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

async function 获取文档选项() {
  文档加载中.value = true;

  try {
    const 响应结果 = await http.get("/documents", {
      params: {
        page: 1,
        page_size: 200,
      },
    });

    文档选项列表.value = Array.isArray(响应结果.data?.list) ? 响应结果.data.list : [];
  } catch (error) {
    文档选项列表.value = [];
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "查询文档列表失败";
    ElMessage.error(错误消息);
  } finally {
    文档加载中.value = false;
  }
}

async function 获取片段列表() {
  页面加载中.value = true;

  try {
    const 请求参数 = {
      page: 分页参数.page,
      page_size: 分页参数.page_size,
    };

    if (筛选条件.document_id !== "") {
      请求参数.document_id = Number(筛选条件.document_id);
    }

    if (筛选条件.category_id !== "") {
      请求参数.category_id = Number(筛选条件.category_id);
    }

    const 响应结果 = await http.get("/fragments", {
      params: 请求参数,
    });

    片段列表.value = Array.isArray(响应结果.data?.list) ? 响应结果.data.list : [];
    总数.value = Number(响应结果.data?.total || 0);
  } catch (error) {
    片段列表.value = [];
    总数.value = 0;
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "查询知识片段列表失败";
    ElMessage.error(错误消息);
  } finally {
    页面加载中.value = false;
  }
}

function 处理筛选() {
  分页参数.page = 1;
  获取片段列表();
}

function 重置筛选条件() {
  筛选条件.document_id = "";
  筛选条件.category_id = "";
  分页参数.page = 1;
  获取片段列表();
}

function 打开新增弹窗() {
  重置片段表单();
  弹窗可见.value = true;
}

function 打开编辑弹窗(片段项) {
  当前编辑片段ID.value = 片段项.id;
  片段表单.document_id = 片段项.document_id;
  片段表单.category_id = 片段项.category_id;
  片段表单.chunk_index = Number(片段项.chunk_index || 1);
  片段表单.chunk_title = 片段项.chunk_title || "";
  片段表单.chunk_text = 片段项.chunk_text || "";
  片段表单.keyword_hint = 片段项.keyword_hint || "";
  片段表单.source_path = 片段项.source_path || "";
  片段表单.vector_status = "pending";
  弹窗可见.value = true;
}

function 构造片段提交体(片段数据) {
  return {
    document_id: Number(片段数据.document_id),
    category_id: Number(片段数据.category_id),
    chunk_index: Number(片段数据.chunk_index),
    chunk_title: 片段数据.chunk_title?.trim() || null,
    chunk_text: 片段数据.chunk_text.trim(),
    keyword_hint: 片段数据.keyword_hint?.trim() || null,
    source_path: 片段数据.source_path?.trim() || null,
    vector_status: "pending",
  };
}

async function 提交片段表单() {
  if (!表单实例.value || 弹窗提交中.value) {
    return;
  }

  const 校验结果 = await 表单实例.value.validate().catch(() => false);

  if (!校验结果) {
    return;
  }

  弹窗提交中.value = true;

  try {
    const 提交数据 = 构造片段提交体(片段表单);

    if (当前编辑片段ID.value) {
      await http.put(`/fragments/${当前编辑片段ID.value}`, 提交数据);
      ElMessage.success("更新知识片段成功，已触发向量重新生成");
    } else {
      await http.post("/fragments", {
        fragments: [提交数据],
      });
      ElMessage.success("新增知识片段成功，已进入向量生成队列");
    }

    弹窗可见.value = false;
    await 获取片段列表();
  } catch (error) {
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "保存知识片段失败";
    ElMessage.error(错误消息);
  } finally {
    弹窗提交中.value = false;
  }
}

async function 删除片段(片段项) {
  if (弹窗提交中.value) {
    return;
  }

  try {
    await ElMessageBox.confirm(
      `确认删除片段“${片段项.chunk_title || `片段 #${片段项.chunk_index}`}”吗？删除后将无法恢复。`,
      "删除确认",
      {
        type: "warning",
        confirmButtonText: "确认删除",
        cancelButtonText: "取消",
      },
    );
  } catch {
    return;
  }

  try {
    await http.delete(`/fragments/${片段项.id}`);
    ElMessage.success("删除知识片段成功");

    const 当前页最大条数 = (分页参数.page - 1) * 分页参数.page_size;
    if (当前页最大条数 >= 总数.value - 1 && 分页参数.page > 1) {
      分页参数.page -= 1;
    }

    await 获取片段列表();
  } catch (error) {
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "删除知识片段失败";
    ElMessage.error(错误消息);
  }
}

function 处理分页变更(页码) {
  分页参数.page = 页码;
  获取片段列表();
}

function 处理每页数量变更(每页数量) {
  分页参数.page = 1;
  分页参数.page_size = 每页数量;
  获取片段列表();
}

onMounted(async () => {
  await Promise.all([获取分类选项(), 获取文档选项()]);
  await 获取片段列表();
});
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
            <h1 class="mt-3 text-2xl font-semibold text-white">知识片段管理</h1>
            <p class="mt-3 text-sm leading-6 text-slate-300">
              面向核心检索数据源维护知识片段，支持文档、分类筛选与正文编辑。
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
              FRAGMENT CENTER
            </p>
            <h2 class="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">
              欢迎进入知识片段管理，{{ 当前用户名称 }}
            </h2>
            <p class="mt-4 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
              当前页面对管理员与维护员开放，新增或编辑片段会默认回到向量待生成状态，以便后端重新生成向量。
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
        <div class="grid gap-4 xl:grid-cols-[1fr_1fr_auto]">
          <el-select
            v-model="筛选条件.document_id"
            clearable
            filterable
            :loading="文档加载中"
            placeholder="按文档筛选"
          >
            <el-option
              v-for="文档项 in 文档选项列表"
              :key="文档项.id"
              :label="文档项.title"
              :value="文档项.id"
            />
          </el-select>

          <el-select
            v-model="筛选条件.category_id"
            clearable
            filterable
            :loading="分类加载中"
            placeholder="按分类筛选"
          >
            <el-option
              v-for="分类项 in 分类选项列表"
              :key="分类项.id"
              :label="`${分类项.category_name}（${分类项.category_code}）`"
              :value="分类项.id"
            />
          </el-select>

          <div class="flex flex-col gap-3 sm:flex-row xl:justify-end">
            <el-button
              plain
              class="!h-10 !rounded-xl !border-slate-200"
              @click="重置筛选条件"
            >
              重置筛选
            </el-button>
            <el-button
              plain
              class="!h-10 !rounded-xl !border-slate-200"
              :loading="页面加载中"
              @click="处理筛选"
            >
              <el-icon class="mr-2">
                <Refresh />
              </el-icon>
              刷新列表
            </el-button>
            <el-button
              type="primary"
              class="!h-10 !rounded-xl !border-0 !bg-slate-950 hover:!bg-slate-800"
              @click="打开新增弹窗"
            >
              <el-icon class="mr-2">
                <Plus />
              </el-icon>
              新增片段
            </el-button>
          </div>
        </div>

        <div class="mt-6 overflow-hidden rounded-[1.5rem] border border-slate-200/80">
          <el-table
            :data="片段列表"
            v-loading="页面加载中"
            class="fragment-table"
            empty-text="暂无知识片段数据"
          >
            <el-table-column
              prop="chunk_index"
              label="序号"
              width="90"
            />
            <el-table-column
              label="所属文档"
              min-width="180"
            >
              <template #default="{ row }">
                {{ 获取文档标题(row.document_id) }}
              </template>
            </el-table-column>
            <el-table-column
              label="所属分类"
              min-width="140"
            >
              <template #default="{ row }">
                {{ 获取分类名称(row.category_id) }}
              </template>
            </el-table-column>
            <el-table-column
              prop="chunk_title"
              label="片段标题"
              min-width="160"
            >
              <template #default="{ row }">
                {{ row.chunk_title || "--" }}
              </template>
            </el-table-column>
            <el-table-column
              prop="chunk_text"
              label="片段正文"
              min-width="260"
              show-overflow-tooltip
            />
            <el-table-column
              label="向量状态"
              width="120"
            >
              <template #default="{ row }">
                <el-tag :type="获取向量状态标签类型(row.vector_status)">
                  {{ 获取向量状态文本(row.vector_status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              label="操作"
              min-width="240"
              fixed="right"
            >
              <template #default="{ row }">
                <div class="flex flex-wrap gap-2">
                  <el-button
                    text
                    class="!px-0 !text-sky-600 hover:!text-sky-500"
                    @click="打开编辑弹窗(row)"
                  >
                    编辑
                  </el-button>
                  <el-button
                    text
                    class="!px-0 !text-rose-600 hover:!text-rose-500"
                    v-if="用户状态仓库.角色列表.includes('admin')"
                    @click="删除片段(row)"
                  >
                    删除
                  </el-button>
                </div>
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

    <el-dialog
      v-model="弹窗可见"
      :title="当前弹窗标题"
      width="760px"
      destroy-on-close
      @closed="重置片段表单"
    >
      <el-alert
        class="!mb-5"
        type="info"
        show-icon
        :closable="false"
        title="新增或编辑片段后，向量状态将自动重置为待生成，后续由后端检索链路补齐向量。"
      />

      <el-form
        ref="表单实例"
        :model="片段表单"
        :rules="表单校验规则"
        label-position="top"
      >
        <div class="grid gap-4 sm:grid-cols-2">
          <el-form-item
            label="所属文档"
            prop="document_id"
          >
            <el-select
              v-model="片段表单.document_id"
              filterable
              :loading="文档加载中"
              class="w-full"
              placeholder="请选择所属文档"
            >
              <el-option
                v-for="文档项 in 文档选项列表"
                :key="文档项.id"
                :label="文档项.title"
                :value="文档项.id"
              />
            </el-select>
          </el-form-item>

          <el-form-item
            label="所属分类"
            prop="category_id"
          >
            <el-select
              v-model="片段表单.category_id"
              filterable
              :loading="分类加载中"
              class="w-full"
              placeholder="请选择所属分类"
            >
              <el-option
                v-for="分类项 in 分类选项列表"
                :key="分类项.id"
                :label="`${分类项.category_name}（${分类项.category_code}）`"
                :value="分类项.id"
              />
            </el-select>
          </el-form-item>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <el-form-item
            label="片段序号"
            prop="chunk_index"
          >
            <el-input-number
              v-model="片段表单.chunk_index"
              :min="1"
              class="!w-full"
            />
          </el-form-item>

          <el-form-item
            label="向量状态"
          >
            <el-input
              model-value="待生成"
              disabled
            />
          </el-form-item>
        </div>

        <el-form-item label="片段标题">
          <el-input
            v-model="片段表单.chunk_title"
            placeholder="请输入片段标题，可选"
            class="fragment-input"
          />
        </el-form-item>

        <el-form-item
          label="片段正文"
          prop="chunk_text"
        >
          <el-input
            v-model="片段表单.chunk_text"
            type="textarea"
            :rows="7"
            placeholder="请输入片段正文内容"
          />
        </el-form-item>

        <div class="grid gap-4 sm:grid-cols-2">
          <el-form-item label="关键词提示">
            <el-input
              v-model="片段表单.keyword_hint"
              placeholder="请输入关键词提示，可选"
              class="fragment-input"
            />
          </el-form-item>

          <el-form-item label="来源路径">
            <el-input
              v-model="片段表单.source_path"
              placeholder="请输入来源路径或章节标识，可选"
              class="fragment-input"
            />
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <div class="flex justify-end gap-3">
          <el-button
            class="!rounded-xl"
            @click="弹窗可见 = false"
          >
            取消
          </el-button>
          <el-button
            type="primary"
            class="!rounded-xl !border-0 !bg-slate-950 hover:!bg-slate-800"
            :loading="弹窗提交中"
            :disabled="弹窗提交中"
            @click="提交片段表单"
          >
            确认提交
          </el-button>
        </div>
      </template>
    </el-dialog>
  </section>
</template>

<style scoped>
:deep(.fragment-input .el-input__wrapper) {
  border-radius: 0.95rem;
  box-shadow: 0 0 0 1px rgba(148, 163, 184, 0.22) inset;
  min-height: 3rem;
}

:deep(.fragment-input .el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px rgba(14, 165, 233, 0.72) inset;
}

:deep(.fragment-table .el-table__header-wrapper th) {
  background: rgba(248, 250, 252, 0.95);
  color: #475569;
}
</style>
