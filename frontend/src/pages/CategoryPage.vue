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
const 删除中分类ID = ref(null);
const 分类列表 = ref([]);
const 总数 = ref(0);
const 弹窗可见 = ref(false);
const 当前编辑分类ID = ref(null);
const 表单实例 = ref(null);

const 分页参数 = reactive({
  page: 1,
  page_size: 10,
});

const 分类表单 = reactive({
  parent_id: null,
  category_name: "",
  category_code: "",
  sort_order: 0,
  status: "active",
});

const 表单校验规则 = {
  category_name: [
    {
      required: true,
      message: "请输入分类名称",
      trigger: "blur",
    },
  ],
  category_code: [
    {
      required: true,
      message: "请输入分类编码",
      trigger: "blur",
    },
  ],
};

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

const 当前是否管理员 = computed(() => {
  return 用户状态仓库.角色列表.includes("admin");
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

const 父级分类选项 = computed(() => {
  return 分类列表.value.map((分类项) => ({
    label: `${分类项.category_name}（${分类项.category_code}）`,
    value: 分类项.id,
  }));
});

const 当前弹窗标题 = computed(() => {
  return 当前编辑分类ID.value ? "编辑分类" : "新增分类";
});

function 进入菜单(routePath, title) {
  if (!routePath) {
    ElMessage.info(`${title} 页面将在后续阶段开发，目前仅保留入口展示。`);
    return;
  }

  router.push(routePath);
}

function 重置分类表单() {
  当前编辑分类ID.value = null;
  分类表单.parent_id = null;
  分类表单.category_name = "";
  分类表单.category_code = "";
  分类表单.sort_order = 0;
  分类表单.status = "active";
}

async function 获取分类列表() {
  页面加载中.value = true;

  try {
    const 响应结果 = await http.get("/categories", {
      params: {
        page: 分页参数.page,
        page_size: 分页参数.page_size,
      },
    });

    分类列表.value = Array.isArray(响应结果.data?.list) ? 响应结果.data.list : [];
    总数.value = Number(响应结果.data?.total || 0);
  } catch (error) {
    分类列表.value = [];
    总数.value = 0;
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "查询分类列表失败";
    ElMessage.error(错误消息);
  } finally {
    页面加载中.value = false;
  }
}

function 打开新增弹窗() {
  重置分类表单();
  弹窗可见.value = true;
}

function 打开编辑弹窗(分类项) {
  当前编辑分类ID.value = 分类项.id;
  分类表单.parent_id = 分类项.parent_id ?? null;
  分类表单.category_name = 分类项.category_name || "";
  分类表单.category_code = 分类项.category_code || "";
  分类表单.sort_order = Number(分类项.sort_order || 0);
  分类表单.status = 分类项.status || "active";
  弹窗可见.value = true;
}

async function 提交分类表单() {
  if (!表单实例.value || 弹窗提交中.value) {
    return;
  }

  const 校验结果 = await 表单实例.value.validate().catch(() => false);

  if (!校验结果) {
    return;
  }

  弹窗提交中.value = true;

  try {
    const 提交数据 = {
      parent_id: 分类表单.parent_id || null,
      category_name: 分类表单.category_name.trim(),
      category_code: 分类表单.category_code.trim(),
      sort_order: Number(分类表单.sort_order || 0),
      status: 分类表单.status,
    };

    let 响应结果;

    if (当前编辑分类ID.value) {
      响应结果 = await http.put(`/categories/${当前编辑分类ID.value}`, 提交数据);
    } else {
      响应结果 = await http.post("/categories", 提交数据);
    }

    ElMessage.success(响应结果.message || "操作成功");
    弹窗可见.value = false;
    await 获取分类列表();
  } catch (error) {
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "保存分类失败";
    ElMessage.error(错误消息);
  } finally {
    弹窗提交中.value = false;
  }
}

async function 删除分类(分类项) {
  if (!当前是否管理员.value || 删除中分类ID.value === 分类项.id) {
    return;
  }

  try {
    await ElMessageBox.confirm(
      `确认删除分类“${分类项.category_name}”吗？该操作会同步删除其下级分类。`,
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

  删除中分类ID.value = 分类项.id;

  try {
    const 响应结果 = await http.delete(`/categories/${分类项.id}`);
    ElMessage.success(响应结果.message || "删除分类成功");

    const 当前页最大条数 = (分页参数.page - 1) * 分页参数.page_size;
    if (当前页最大条数 >= 总数.value - 1 && 分页参数.page > 1) {
      分页参数.page -= 1;
    }

    await 获取分类列表();
  } catch (error) {
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "删除分类失败";
    ElMessage.error(错误消息);
  } finally {
    删除中分类ID.value = null;
  }
}

function 处理分页变更(页码) {
  分页参数.page = 页码;
  获取分类列表();
}

function 处理每页数量变更(每页数量) {
  分页参数.page = 1;
  分页参数.page_size = 每页数量;
  获取分类列表();
}

onMounted(() => {
  获取分类列表();
});
</script>

<template>
  <div class="crud-page">
    <section class="crud-page-header">
      <div>
        <h2 class="crud-page-title">分类管理</h2>
        <p class="crud-page-subtitle">
          当前页面仅对管理员与维护员开放，用于维护知识分类口径与分类结构。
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
        <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 class="text-xl font-semibold text-slate-900">分类列表</h3>
            <p class="mt-1 text-sm text-slate-500">支持分页查看、编辑与维护知识分类。</p>
          </div>

          <div class="flex flex-col gap-3 sm:flex-row">
            <el-button
              plain
              class="!h-11 !rounded-xl !border-slate-200 !px-5"
              :loading="页面加载中"
              @click="获取分类列表"
            >
              <el-icon class="mr-2">
                <Refresh />
              </el-icon>
              刷新列表
            </el-button>
            <el-button
              type="primary"
              class="!h-11 !rounded-xl !border-0 !bg-slate-950 !px-5 hover:!bg-slate-800"
              @click="打开新增弹窗"
            >
              <el-icon class="mr-2">
                <Plus />
              </el-icon>
              新增分类
            </el-button>
          </div>
        </div>

        <div class="mt-6 overflow-hidden rounded-[1.5rem] border border-slate-200/80">
          <el-table
            :data="分类列表"
            v-loading="页面加载中"
            class="category-table"
            empty-text="暂无分类数据"
          >
            <el-table-column
              prop="category_name"
              label="分类名称"
              min-width="180"
            />
            <el-table-column
              prop="category_code"
              label="分类编码"
              min-width="180"
            />
            <el-table-column
              prop="parent_id"
              label="父级分类"
              min-width="110"
            >
              <template #default="{ row }">
                {{ row.parent_id ?? "根分类" }}
              </template>
            </el-table-column>
            <el-table-column
              prop="sort_order"
              label="排序值"
              width="100"
            />
            <el-table-column
              prop="status"
              label="状态"
              width="110"
            >
              <template #default="{ row }">
                <el-tag :type="row.status === 'active' ? 'success' : 'info'">
                  {{ row.status === "active" ? "启用" : "停用" }}
                </el-tag>
              </template>
            </el-table-column>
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
                    :loading="删除中分类ID === row.id"
                    @click="删除分类(row)"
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
      width="560px"
      destroy-on-close
      @closed="重置分类表单"
    >
      <el-form
        ref="表单实例"
        :model="分类表单"
        :rules="表单校验规则"
        label-position="top"
      >
        <el-form-item
          label="父级分类"
          prop="parent_id"
        >
          <el-select
            v-model="分类表单.parent_id"
            clearable
            placeholder="请选择父级分类，不选则为根分类"
            class="w-full"
          >
            <el-option
              v-for="选项 in 父级分类选项"
              :key="选项.value"
              :label="选项.label"
              :value="选项.value"
              :disabled="选项.value === 当前编辑分类ID"
            />
          </el-select>
        </el-form-item>

        <el-form-item
          label="分类名称"
          prop="category_name"
        >
          <el-input
            v-model="分类表单.category_name"
            placeholder="请输入分类名称"
            class="category-input"
          />
        </el-form-item>

        <el-form-item
          label="分类编码"
          prop="category_code"
        >
          <el-input
            v-model="分类表单.category_code"
            placeholder="请输入分类编码"
            class="category-input"
          />
        </el-form-item>

        <div class="grid gap-4 sm:grid-cols-2">
          <el-form-item
            label="排序值"
            prop="sort_order"
          >
            <el-input-number
              v-model="分类表单.sort_order"
              :min="0"
              class="!w-full"
            />
          </el-form-item>

          <el-form-item
            label="状态"
            prop="status"
          >
            <el-select
              v-model="分类表单.status"
              class="w-full"
            >
              <el-option
                label="启用"
                value="active"
              />
              <el-option
                label="停用"
                value="inactive"
              />
            </el-select>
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
            @click="提交分类表单"
          >
            确认提交
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
:deep(.category-input .el-input__wrapper) {
  border-radius: 0.95rem;
  box-shadow: 0 0 0 1px rgba(148, 163, 184, 0.22) inset;
  min-height: 3rem;
}

:deep(.category-input .el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px rgba(14, 165, 233, 0.72) inset;
}

:deep(.category-table .el-table__header-wrapper th) {
  background: rgba(248, 250, 252, 0.95);
  color: #475569;
}
</style>
