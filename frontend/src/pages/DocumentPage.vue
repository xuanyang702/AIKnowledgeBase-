<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Collection,
  Document,
  Files,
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
const 删除中文档ID = ref(null);
const 分类加载中 = ref(false);
const 文档列表 = ref([]);
const 分类选项列表 = ref([]);
const 总数 = ref(0);
const 弹窗可见 = ref(false);
const 当前编辑文档ID = ref(null);
const 表单实例 = ref(null);
const 新增模式 = ref("upload");
const 已选文件 = ref(null);
const 上传文件列表 = ref([]);

const 分页参数 = reactive({
  page: 1,
  page_size: 10,
});

const 筛选条件 = reactive({
  category_id: "",
  process_status: "",
});

const 文档表单 = reactive({
  title: "",
  file_name: "",
  file_type: "md",
  file_path: "",
  category_id: "",
  raw_text: "",
  process_status: "pending",
  process_message: "",
  chunk_count: 0,
});

const 当前是否编辑模式 = computed(() => Boolean(当前编辑文档ID.value));
const 当前是否上传模式 = computed(() => {
  return !当前是否编辑模式.value && 新增模式.value === "upload";
});

function 校验文档标题(rule, value, callback) {
  if (!String(value || "").trim()) {
    callback(new Error("请输入文档标题"));
    return;
  }

  callback();
}

function 校验所属分类(rule, value, callback) {
  if (value === "" || value === null || value === undefined) {
    callback(new Error("请选择所属分类"));
    return;
  }

  callback();
}

function 校验文件名(rule, value, callback) {
  if (当前是否上传模式.value) {
    callback();
    return;
  }

  if (!String(value || "").trim()) {
    callback(new Error("请输入文件名"));
    return;
  }

  callback();
}

function 校验文件类型(rule, value, callback) {
  if (当前是否上传模式.value) {
    callback();
    return;
  }

  if (!value) {
    callback(new Error("请选择文件类型"));
    return;
  }

  callback();
}

function 校验文件路径(rule, value, callback) {
  if (当前是否上传模式.value) {
    callback();
    return;
  }

  if (!String(value || "").trim()) {
    callback(new Error("请输入文件路径"));
    return;
  }

  callback();
}

function 校验正文内容(rule, value, callback) {
  if (当前是否上传模式.value) {
    callback();
    return;
  }

  if (!String(value || "").trim()) {
    callback(new Error("请输入文档正文"));
    return;
  }

  callback();
}

const 表单校验规则 = {
  title: [
    {
      validator: 校验文档标题,
      trigger: "blur",
    },
  ],
  file_name: [
    {
      validator: 校验文件名,
      trigger: "blur",
    },
  ],
  file_type: [
    {
      validator: 校验文件类型,
      trigger: "change",
    },
  ],
  file_path: [
    {
      validator: 校验文件路径,
      trigger: "blur",
    },
  ],
  category_id: [
    {
      validator: 校验所属分类,
      trigger: "change",
    },
  ],
  raw_text: [
    {
      validator: 校验正文内容,
      trigger: "blur",
    },
  ],
};

const 角色名称映射 = {
  admin: "管理员",
  maintainer: "维护员",
  consumer: "普通用户",
};

const 状态选项列表 = [
  { label: "待处理", value: "pending" },
  { label: "已处理", value: "processed" },
  { label: "处理失败", value: "failed" },
];

const 文件类型选项列表 = [
  { label: "Markdown", value: "md" },
  { label: "文本文件", value: "txt" },
  { label: "PDF", value: "pdf" },
  { label: "Word 文档", value: "docx" },
];

const 当前用户名称 = computed(() => {
  return 用户状态仓库.用户信息?.display_name
    || 用户状态仓库.用户信息?.username
    || "未命名用户";
});

const 当前角色列表 = computed(() => {
  return (用户状态仓库.角色列表 || []).map((角色) => 角色名称映射[角色] || 角色);
});

const 当前是否管理员 = computed(() => {
  return 用户状态仓库.角色列表.includes("admin");
});

const 当前弹窗标题 = computed(() => {
  return 当前编辑文档ID.value ? "编辑文档" : "新增文档";
});

const 上传模式选项列表 = [
    {
      label: "文件上传",
      value: "upload",
    description: "上传 md、txt、pdf、docx 文档并自动切分入库",
  },
  {
    label: "手工录入",
    value: "manual",
    description: "手工填写文档元数据和正文，适合调试或补录",
  },
];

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

function 获取状态标签类型(状态值) {
  if (状态值 === "processed") {
    return "success";
  }

  if (状态值 === "failed") {
    return "danger";
  }

  return "warning";
}

function 获取状态显示文本(状态值) {
  return 状态选项列表.find((选项) => 选项.value === 状态值)?.label || "未知状态";
}

function 获取分类名称(categoryId) {
  return 分类选项列表.value.find((分类项) => 分类项.id === categoryId)?.category_name || "未知分类";
}

function 重置文档表单() {
  当前编辑文档ID.value = null;
  新增模式.value = "upload";
  已选文件.value = null;
  上传文件列表.value = [];
  文档表单.title = "";
  文档表单.file_name = "";
  文档表单.file_type = "md";
  文档表单.file_path = "";
  文档表单.category_id = "";
  文档表单.raw_text = "";
  文档表单.process_status = "pending";
  文档表单.process_message = "";
  文档表单.chunk_count = 0;
}

function 获取文件类型值(fileName = "") {
  const 匹配结果 = String(fileName).toLowerCase().match(/\.([a-z0-9]+)$/);
  return 匹配结果 ? 匹配结果[1] : "";
}

function 处理模式切换() {
  已选文件.value = null;
  上传文件列表.value = [];
  文档表单.file_name = "";
  文档表单.file_type = "md";
  文档表单.file_path = "";
  文档表单.raw_text = "";
  文档表单.process_status = "pending";
  文档表单.process_message = "";
  文档表单.chunk_count = 0;
}

function 处理上传文件变更(uploadFile, uploadFiles) {
  const 原始文件 = uploadFile?.raw || uploadFile;

  if (!原始文件) {
    return;
  }

  const 文件类型 = 获取文件类型值(原始文件.name);

  if (!["md", "txt", "pdf", "docx"].includes(文件类型)) {
    ElMessage.warning("仅支持上传 md、txt、pdf、docx 文档");
    上传文件列表.value = [];
    已选文件.value = null;
    return;
  }

  已选文件.value = 原始文件;
  上传文件列表.value = uploadFiles.slice(-1);
  文档表单.file_name = 原始文件.name;
  文档表单.file_type = 文件类型 || "md";
  文档表单.file_path = 原始文件.name;

  if (!文档表单.title.trim()) {
    文档表单.title = 原始文件.name.replace(/\.[^.]+$/, "");
  }
}

function 处理上传文件移除() {
  已选文件.value = null;
  上传文件列表.value = [];
  文档表单.file_name = "";
  文档表单.file_path = "";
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

async function 获取文档列表() {
  页面加载中.value = true;

  try {
    const 请求参数 = {
      page: 分页参数.page,
      page_size: 分页参数.page_size,
    };

    if (筛选条件.category_id !== "") {
      请求参数.category_id = Number(筛选条件.category_id);
    }

    if (筛选条件.process_status) {
      请求参数.process_status = 筛选条件.process_status;
    }

    const 响应结果 = await http.get("/documents", {
      params: 请求参数,
    });

    文档列表.value = Array.isArray(响应结果.data?.list) ? 响应结果.data.list : [];
    总数.value = Number(响应结果.data?.total || 0);
  } catch (error) {
    文档列表.value = [];
    总数.value = 0;
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "查询文档列表失败";
    ElMessage.error(错误消息);
  } finally {
    页面加载中.value = false;
  }
}

function 处理筛选() {
  分页参数.page = 1;
  获取文档列表();
}

function 重置筛选条件() {
  筛选条件.category_id = "";
  筛选条件.process_status = "";
  分页参数.page = 1;
  获取文档列表();
}

function 打开新增弹窗() {
  重置文档表单();
  弹窗可见.value = true;
}

function 打开编辑弹窗(文档项) {
  当前编辑文档ID.value = 文档项.id;
  文档表单.title = 文档项.title || "";
  文档表单.file_name = 文档项.file_name || "";
  文档表单.file_type = 文档项.file_type || "md";
  文档表单.file_path = 文档项.file_path || "";
  文档表单.category_id = 文档项.category_id ?? "";
  文档表单.raw_text = 文档项.raw_text || "";
  文档表单.process_status = 文档项.process_status || "pending";
  文档表单.process_message = 文档项.process_message || "";
  文档表单.chunk_count = Number(文档项.chunk_count || 0);
  弹窗可见.value = true;
}

async function 提交文档表单() {
  if (!表单实例.value || 弹窗提交中.value) {
    return;
  }

  const 校验结果 = await 表单实例.value.validate().catch(() => false);

  if (!校验结果) {
    return;
  }

  弹窗提交中.value = true;

  try {
    let 响应结果;

    if (当前是否上传模式.value) {
      if (!已选文件.value) {
        ElMessage.warning("请先选择需要上传的文档文件");
        return;
      }

      const 表单数据 = new FormData();
      表单数据.set("title", 文档表单.title.trim());
      表单数据.set("category_id", String(Number(文档表单.category_id)));
      表单数据.set("file", 已选文件.value);

      响应结果 = await http.post("/documents", 表单数据, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
    } else {
      const 提交数据 = {
        title: 文档表单.title.trim(),
        file_name: 文档表单.file_name.trim(),
        file_type: 文档表单.file_type,
        file_path: 文档表单.file_path.trim(),
        category_id: Number(文档表单.category_id),
        raw_text: 文档表单.raw_text.trim(),
        process_status: 文档表单.process_status,
        process_message: 文档表单.process_message.trim() || null,
        chunk_count: Number(文档表单.chunk_count || 0),
      };

      if (当前编辑文档ID.value) {
        响应结果 = await http.put(`/documents/${当前编辑文档ID.value}`, 提交数据);
      } else {
        响应结果 = await http.post("/documents", 提交数据);
      }
    }

    if (当前编辑文档ID.value) {
      响应结果 = await http.put(`/documents/${当前编辑文档ID.value}`, 提交数据);
    }

    ElMessage.success(响应结果.message || "操作成功");
    弹窗可见.value = false;
    await 获取文档列表();
  } catch (error) {
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "保存文档失败";
    ElMessage.error(错误消息);
  } finally {
    弹窗提交中.value = false;
  }
}

async function 删除文档(文档项) {
  if (!当前是否管理员.value || 删除中文档ID.value === 文档项.id) {
    return;
  }

  try {
    await ElMessageBox.confirm(
      `确认删除文档“${文档项.title}”吗？删除后将无法恢复。`,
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

  删除中文档ID.value = 文档项.id;

  try {
    const 响应结果 = await http.delete(`/documents/${文档项.id}`);
    ElMessage.success(响应结果.message || "删除文档成功");

    const 当前页最大条数 = (分页参数.page - 1) * 分页参数.page_size;
    if (当前页最大条数 >= 总数.value - 1 && 分页参数.page > 1) {
      分页参数.page -= 1;
    }

    await 获取文档列表();
  } catch (error) {
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "删除文档失败";
    ElMessage.error(错误消息);
  } finally {
    删除中文档ID.value = null;
  }
}

function 处理分页变更(页码) {
  分页参数.page = 页码;
  获取文档列表();
}

function 处理每页数量变更(每页数量) {
  分页参数.page = 1;
  分页参数.page_size = 每页数量;
  获取文档列表();
}

onMounted(async () => {
  await 获取分类选项();
  await 获取文档列表();
});
</script>

<template>
  <div class="crud-page">
    <section class="crud-page-header">
      <div>
        <h2 class="crud-page-title">文档管理</h2>
        <p class="crud-page-subtitle">
          当前页面仅对管理员与维护员开放，支持真实文件上传自动处理，也保留手工录入作为调试与补录兜底。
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
        <div class="mb-6 rounded-[1.4rem] border border-sky-100 bg-[linear-gradient(135deg,rgba(239,246,255,0.98),rgba(248,250,252,0.92))] p-5 shadow-[0_18px_32px_rgba(59,130,246,0.08)]">
          <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div class="max-w-3xl">
              <p class="text-xs font-semibold tracking-[0.18em] text-sky-600">DOCUMENT PIPELINE</p>
              <h3 class="mt-2 text-[1.2rem] font-semibold text-slate-900">优先使用文件上传模式</h3>
              <p class="mt-2 text-sm leading-7 text-slate-600">
                上传 Markdown、TXT、PDF 或 Word 后，后端会自动完成解析、清洗、语义切分与知识片段入库。手工录入模式仍保留，适合补录或排查问题。
              </p>
            </div>

            <div class="grid gap-3 sm:grid-cols-3">
              <div class="rounded-2xl border border-white/80 bg-white/80 px-4 py-3 shadow-sm">
                <p class="text-xs font-medium tracking-[0.14em] text-slate-400">支持格式</p>
                <p class="mt-2 text-sm font-semibold text-slate-800">Markdown / TXT / PDF / Word</p>
              </div>
              <div class="rounded-2xl border border-white/80 bg-white/80 px-4 py-3 shadow-sm">
                <p class="text-xs font-medium tracking-[0.14em] text-slate-400">处理结果</p>
                <p class="mt-2 text-sm font-semibold text-slate-800">自动生成片段与状态回写</p>
              </div>
              <div class="rounded-2xl border border-white/80 bg-white/80 px-4 py-3 shadow-sm">
                <p class="text-xs font-medium tracking-[0.14em] text-slate-400">适用角色</p>
                <p class="mt-2 text-sm font-semibold text-slate-800">管理员 / 维护员</p>
              </div>
            </div>
          </div>
        </div>

        <div class="grid gap-4 xl:grid-cols-[1fr_12rem_12rem_auto]">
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

          <el-select
            v-model="筛选条件.process_status"
            clearable
            placeholder="按处理状态筛选"
          >
            <el-option
              v-for="状态项 in 状态选项列表"
              :key="状态项.value"
              :label="状态项.label"
              :value="状态项.value"
            />
          </el-select>

          <el-button
            plain
            class="!h-10 !rounded-xl !border-slate-200"
            @click="重置筛选条件"
          >
            重置筛选
          </el-button>

          <div class="flex flex-col gap-3 sm:flex-row xl:justify-end">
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
              新增文档
            </el-button>
          </div>
        </div>

        <div class="mt-6 overflow-hidden rounded-[1.5rem] border border-slate-200/80">
          <el-table
            :data="文档列表"
            v-loading="页面加载中"
            class="document-table"
            empty-text="暂无文档数据"
          >
            <el-table-column
              prop="title"
              label="文档标题"
              min-width="200"
            />
            <el-table-column
              prop="file_name"
              label="文件名"
              min-width="180"
            />
            <el-table-column
              prop="file_type"
              label="类型"
              width="100"
            />
            <el-table-column
              label="所属分类"
              min-width="140"
            >
              <template #default="{ row }">
                {{ 获取分类名称(row.category_id) }}
              </template>
            </el-table-column>
            <el-table-column
              label="处理状态"
              width="120"
            >
              <template #default="{ row }">
                <el-tag :type="获取状态标签类型(row.process_status)">
                  {{ 获取状态显示文本(row.process_status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column
              prop="chunk_count"
              label="片段数"
              width="100"
            />
            <el-table-column
              label="操作"
              min-width="220"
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
                    v-if="当前是否管理员"
                    text
                    class="!px-0 !text-rose-600 hover:!text-rose-500"
                    :loading="删除中文档ID === row.id"
                    @click="删除文档(row)"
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

    <el-dialog
      v-model="弹窗可见"
      :title="当前弹窗标题"
      width="720px"
      destroy-on-close
      @closed="重置文档表单"
    >
      <el-form
        ref="表单实例"
        :model="文档表单"
        :rules="表单校验规则"
        label-position="top"
      >
        <div
          v-if="!当前是否编辑模式"
          class="mb-6 rounded-[1.35rem] border border-slate-200 bg-slate-50/80 p-4"
        >
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-white">
              <el-icon>
                <Files />
              </el-icon>
            </div>
            <div>
              <h4 class="m-0 text-sm font-semibold text-slate-900">新增方式</h4>
              <p class="mt-1 text-xs leading-6 text-slate-500">
                推荐优先使用文件上传模式，由后端自动处理知识片段。
              </p>
            </div>
          </div>

          <el-radio-group
            v-model="新增模式"
            class="mt-4 !flex !flex-col gap-3"
            @change="处理模式切换"
          >
            <el-radio-button
              v-for="模式项 in 上传模式选项列表"
              :key="模式项.value"
              :value="模式项.value"
            >
              {{ 模式项.label }}
            </el-radio-button>
          </el-radio-group>

          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <div
              v-for="模式项 in 上传模式选项列表"
              :key="`${模式项.value}-desc`"
              class="rounded-2xl border border-slate-200 bg-white px-4 py-3"
            >
              <p class="text-sm font-semibold text-slate-800">{{ 模式项.label }}</p>
              <p class="mt-1 text-xs leading-6 text-slate-500">{{ 模式项.description }}</p>
            </div>
          </div>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <el-form-item
            label="文档标题"
            prop="title"
          >
            <el-input
              v-model="文档表单.title"
              placeholder="请输入文档标题"
              class="document-input"
            />
          </el-form-item>

          <template v-if="!当前是否上传模式">
            <el-form-item
              label="文件名"
              prop="file_name"
            >
              <el-input
                v-model="文档表单.file_name"
                placeholder="请输入文件名"
                class="document-input"
              />
            </el-form-item>
          </template>

          <template v-else>
            <div class="rounded-[1.1rem] border border-dashed border-sky-200 bg-sky-50/70 px-4 py-4">
              <div class="flex items-center gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-600/10 text-sky-600">
                  <el-icon>
                    <Document />
                  </el-icon>
                </div>
                <div>
                  <p class="text-sm font-semibold text-slate-800">自动识别文件名与类型</p>
                  <p class="mt-1 text-xs leading-6 text-slate-500">
                    上传文件后会自动填充文件名，并由后端根据扩展名识别文档类型。
                  </p>
                </div>
              </div>
            </div>
          </template>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <el-form-item
            label="所属分类"
            prop="category_id"
          >
            <el-select
              v-model="文档表单.category_id"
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

          <template v-if="!当前是否上传模式">
            <el-form-item
              label="文件类型"
              prop="file_type"
            >
              <el-select
                v-model="文档表单.file_type"
                class="w-full"
              >
                <el-option
                  v-for="类型项 in 文件类型选项列表"
                  :key="类型项.value"
                  :label="类型项.label"
                  :value="类型项.value"
                />
              </el-select>
            </el-form-item>
          </template>

          <template v-else>
            <div class="rounded-[1.1rem] border border-slate-200 bg-white px-4 py-4 shadow-sm">
              <p class="text-xs font-medium tracking-[0.14em] text-slate-400">当前处理方式</p>
              <p class="mt-2 text-sm font-semibold text-slate-800">上传后自动解析与切分</p>
              <p class="mt-1 text-xs leading-6 text-slate-500">
                片段数量、处理状态和处理说明将由后端自动回写，新增时无需手工填写。
              </p>
            </div>
          </template>
        </div>

        <template v-if="当前是否上传模式">
          <el-form-item label="上传文件">
            <el-upload
              class="document-upload w-full"
              drag
              action="#"
              :auto-upload="false"
              :limit="1"
              :file-list="上传文件列表"
              :on-change="处理上传文件变更"
              :on-remove="处理上传文件移除"
              :show-file-list="true"
            >
              <el-icon class="el-icon--upload text-[28px] text-sky-500">
                <Files />
              </el-icon>
              <div class="mt-3 text-base font-semibold text-slate-800">
                拖拽文件到此处，或点击选择文档
              </div>
              <p class="mt-2 text-sm text-slate-500">
                当前支持 md、txt、pdf、docx。上传成功后会自动完成解析、清洗与片段生成。
              </p>
            </el-upload>
          </el-form-item>
        </template>

        <template v-else>
          <el-form-item
            label="文件路径"
            prop="file_path"
          >
            <el-input
              v-model="文档表单.file_path"
              placeholder="请输入本地文件路径"
              class="document-input"
            />
          </el-form-item>

          <el-form-item
            label="文档正文"
            prop="raw_text"
          >
            <el-input
              v-model="文档表单.raw_text"
              type="textarea"
              :rows="6"
              placeholder="请输入文档正文内容"
            />
          </el-form-item>
        </template>

        <template v-if="!当前是否上传模式">
          <div class="grid gap-4 sm:grid-cols-2">
            <el-form-item
              label="处理状态"
              prop="process_status"
            >
              <el-select
                v-model="文档表单.process_status"
                class="w-full"
              >
                <el-option
                  v-for="状态项 in 状态选项列表"
                  :key="状态项.value"
                  :label="状态项.label"
                  :value="状态项.value"
                />
              </el-select>
            </el-form-item>

            <el-form-item
              label="知识片段数量"
              prop="chunk_count"
            >
              <el-input-number
                v-model="文档表单.chunk_count"
                :min="0"
                class="!w-full"
              />
            </el-form-item>
          </div>

          <el-form-item
            label="处理说明"
            prop="process_message"
          >
            <el-input
              v-model="文档表单.process_message"
              type="textarea"
              :rows="3"
              placeholder="请输入处理说明，可选"
            />
          </el-form-item>
        </template>

        <template v-else>
          <div class="rounded-[1.2rem] border border-emerald-100 bg-emerald-50/70 px-4 py-4">
            <p class="text-sm font-semibold text-emerald-800">自动处理提示</p>
            <p class="mt-2 text-sm leading-7 text-emerald-700/90">
              上传成功后，系统会自动回写处理状态、处理说明与知识片段数量。文档列表刷新后即可查看处理结果。
            </p>
          </div>
        </template>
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
            @click="提交文档表单"
          >
            确认提交
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
:deep(.document-input .el-input__wrapper) {
  border-radius: 0.95rem;
  box-shadow: 0 0 0 1px rgba(148, 163, 184, 0.22) inset;
  min-height: 3rem;
}

:deep(.document-input .el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px rgba(14, 165, 233, 0.72) inset;
}

:deep(.document-table .el-table__header-wrapper th) {
  background: rgba(248, 250, 252, 0.95);
  color: #475569;
}

:deep(.document-upload .el-upload-dragger) {
  border-radius: 1.15rem;
  border-color: rgba(125, 211, 252, 0.72);
  background:
    linear-gradient(180deg, rgba(248, 250, 252, 0.98), rgba(239, 246, 255, 0.92));
  padding: 2rem 1.5rem;
}

:deep(.document-upload .el-upload-list__item) {
  border-radius: 1rem;
}
</style>
