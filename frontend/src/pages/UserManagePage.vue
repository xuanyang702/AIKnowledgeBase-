<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Refresh } from "@element-plus/icons-vue";
import { http } from "../services/http";
import { useUserStore } from "../stores/user.store";
import { 最小密码长度, 校验新密码 } from "../utils/password-policy";

const 用户状态仓库 = useUserStore();
const 页面加载中 = ref(false);
const 弹窗提交中 = ref(false);
const 删除中用户ID = ref(null);
const 用户列表 = ref([]);
const 总数 = ref(0);
const 弹窗可见 = ref(false);
const 当前是否为新增 = ref(false);
const 当前编辑用户 = ref(null);
const 表单实例 = ref(null);

const 分页参数 = reactive({
  page: 1,
  page_size: 10,
});

const 筛选条件 = reactive({
  keyword: "",
});

const 用户表单 = reactive({
  username: "",
  password: "",
  display_name: "",
  status: "active",
  role_keys: ["consumer"],
});

const 表单校验规则 = {
  username: [
    {
      required: true,
      message: "请输入用户账号",
      trigger: "blur",
    },
  ],
  password: [
    {
      validator(rule, value, callback) {
        void rule;
        if (!当前是否为新增.value) {
          callback();
          return;
        }
        const 错误 = 校验新密码(value);
        if (错误) {
          callback(new Error(错误 === "请输入密码" ? "请输入登录密码" : 错误));
          return;
        }
        callback();
      },
      trigger: "blur",
    },
  ],
  display_name: [
    {
      required: true,
      message: "请输入用户名称",
      trigger: "blur",
    },
  ],
  status: [
    {
      required: true,
      message: "请选择账号状态",
      trigger: "change",
    },
  ],
  role_keys: [
    {
      type: "array",
      required: true,
      message: "请选择用户角色",
      trigger: "change",
    },
  ],
};

const 角色名称映射 = {
  admin: "管理员",
  maintainer: "维护员",
  consumer: "普通用户",
};

const 角色选项列表 = [
  { label: "管理员", value: "admin" },
  { label: "维护员", value: "maintainer" },
  { label: "普通用户", value: "consumer" },
];

const 状态选项列表 = [
  { label: "启用", value: "active" },
  { label: "禁用", value: "disabled" },
];

const 当前角色列表 = computed(() => {
  return (用户状态仓库.角色列表 || []).map((角色) => 角色名称映射[角色] || 角色);
});

function 获取状态标签类型(状态值) {
  return 状态值 === "active" ? "success" : "danger";
}

function 获取状态文本(状态值) {
  return 状态值 === "active" ? "启用" : "禁用";
}

function 获取角色显示文本(角色列表 = []) {
  return 角色列表.map((角色) => 角色名称映射[角色] || 角色);
}

function 重置用户表单() {
  当前编辑用户.value = null;
  当前是否为新增.value = false;
  用户表单.username = "";
  用户表单.password = "";
  用户表单.display_name = "";
  用户表单.status = "active";
  用户表单.role_keys = ["consumer"];
}

async function 获取用户列表() {
  页面加载中.value = true;

  try {
    const 响应结果 = await http.get("/users", {
      params: {
        page: 分页参数.page,
        page_size: 分页参数.page_size,
      },
    });

    const 原始列表 = Array.isArray(响应结果.data?.list) ? 响应结果.data.list : [];
    const 关键词 = 筛选条件.keyword.trim().toLowerCase();

    用户列表.value = 关键词
      ? 原始列表.filter((用户项) => {
        return String(用户项.username || "").toLowerCase().includes(关键词)
          || String(用户项.display_name || "").toLowerCase().includes(关键词);
      })
      : 原始列表;
    总数.value = Number(响应结果.data?.total || 0);
  } catch {
    用户列表.value = [];
    总数.value = 0;
  } finally {
    页面加载中.value = false;
  }
}

function 执行搜索() {
  分页参数.page = 1;
  获取用户列表();
}

function 重置搜索() {
  筛选条件.keyword = "";
  分页参数.page = 1;
  获取用户列表();
}

function 打开新增弹窗() {
  重置用户表单();
  当前是否为新增.value = true;
  弹窗可见.value = true;
}

function 打开编辑弹窗(用户项) {
  当前是否为新增.value = false;
  当前编辑用户.value = 用户项;
  用户表单.username = 用户项.username || "";
  用户表单.password = "";
  用户表单.display_name = 用户项.display_name || "";
  用户表单.status = 用户项.status || "active";
  用户表单.role_keys = Array.isArray(用户项.roles) && 用户项.roles.length > 0
    ? [...用户项.roles]
    : ["consumer"];
  弹窗可见.value = true;
}

async function 提交用户表单() {
  if (!表单实例.value || 弹窗提交中.value) {
    return;
  }

  const 校验结果 = await 表单实例.value.validate().catch(() => false);

  if (!校验结果) {
    return;
  }

  try {
    await ElMessageBox.confirm(
      当前是否为新增.value
        ? `确认创建用户“${用户表单.username.trim()}”吗？`
        : `确认更新用户“${当前编辑用户.value.username}”的角色和状态吗？`,
      "操作确认",
      {
        type: "warning",
        confirmButtonText: "确认提交",
        cancelButtonText: "取消",
      },
    );
  } catch {
    return;
  }

  弹窗提交中.value = true;

  try {
    let 响应结果;

    if (当前是否为新增.value) {
      响应结果 = await http.post("/users", {
        username: 用户表单.username.trim(),
        password: 用户表单.password,
        display_name: 用户表单.display_name.trim(),
        status: 用户表单.status,
        role_keys: 用户表单.role_keys,
      });
      ElMessage.success(响应结果.message || "创建用户成功");
    } else {
      响应结果 = await http.put(`/users/${当前编辑用户.value.id}`, {
        display_name: 用户表单.display_name.trim(),
        status: 用户表单.status,
        role_keys: 用户表单.role_keys,
      });
      ElMessage.success(响应结果.message || "更新用户成功");
    }

    弹窗可见.value = false;
    await 获取用户列表();
  } finally {
    弹窗提交中.value = false;
  }
}

async function 删除用户(用户项) {
  if (删除中用户ID.value === 用户项.id) {
    return;
  }

  try {
    await ElMessageBox.confirm(
      `确认删除用户“${用户项.username}”吗？删除后将无法恢复。`,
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

  删除中用户ID.value = 用户项.id;

  try {
    const 响应结果 = await http.delete(`/users/${用户项.id}`);
    ElMessage.success(响应结果.message || "删除用户成功");
    await 获取用户列表();
  } finally {
    删除中用户ID.value = null;
  }
}

function 处理分页变更(页码) {
  分页参数.page = 页码;
  获取用户列表();
}

function 处理每页数量变更(每页数量) {
  分页参数.page = 1;
  分页参数.page_size = 每页数量;
  获取用户列表();
}

onMounted(() => {
  获取用户列表();
});
</script>

<template>
  <div class="crud-page">
    <section class="crud-page-header">
      <div>
        <h2 class="crud-page-title">用户管理</h2>
        <p class="crud-page-subtitle">
          管理员可新增、删除、修改用户基础信息、角色和账号状态。修改自己的密码请用右上角账户菜单。不能禁用、降级或删除自己，也不能去掉最后一个启用的管理员。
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
      <div class="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div class="flex flex-1 flex-col gap-4 sm:flex-row">
          <el-input
            v-model="筛选条件.keyword"
            clearable
            placeholder="按用户名或显示名称搜索"
            @keyup.enter="执行搜索"
          />
          <div class="flex gap-3">
            <el-button
              plain
              class="!h-10 !rounded-xl !border-slate-200"
              @click="重置搜索"
            >
              重置
            </el-button>
            <el-button
              plain
              class="!h-10 !rounded-xl !border-slate-200"
              :loading="页面加载中"
              @click="执行搜索"
            >
              <el-icon class="mr-2">
                <Refresh />
              </el-icon>
              查询
            </el-button>
          </div>
        </div>

        <el-button
          type="primary"
          class="!h-10 !rounded-xl"
          @click="打开新增弹窗"
        >
          新增用户
        </el-button>
      </div>

      <div class="mt-6 overflow-hidden rounded-[1.5rem] border border-slate-200/80">
        <el-table
          :data="用户列表"
          v-loading="页面加载中"
          class="user-table"
          empty-text="暂无用户数据"
        >
          <el-table-column
            prop="username"
            label="用户账号"
            min-width="160"
          />
          <el-table-column
            prop="display_name"
            label="显示名称"
            min-width="160"
          />
          <el-table-column
            label="角色"
            min-width="180"
          >
            <template #default="{ row }">
              <div class="flex flex-wrap gap-2">
                <el-tag
                  v-for="角色 in 获取角色显示文本(row.roles)"
                  :key="角色"
                  type="info"
                >
                  {{ 角色 }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            label="账号状态"
            width="120"
          >
            <template #default="{ row }">
              <el-tag :type="获取状态标签类型(row.status)">
                {{ 获取状态文本(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column
            label="创建时间"
            min-width="180"
          >
            <template #default="{ row }">
              {{ row.created_at ? new Date(row.created_at).toLocaleString("zh-CN", { hour12: false }) : "--" }}
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            width="180"
            fixed="right"
          >
            <template #default="{ row }">
              <div class="flex items-center gap-3">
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
                  :loading="删除中用户ID === row.id"
                  @click="删除用户(row)"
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
      :title="当前是否为新增 ? '新增用户' : '用户角色与状态配置'"
      width="620px"
      destroy-on-close
      @closed="重置用户表单"
    >
      <el-form
        ref="表单实例"
        :model="用户表单"
        :rules="表单校验规则"
        label-position="top"
      >
        <el-form-item
          label="用户账号"
          :prop="当前是否为新增 ? 'username' : undefined"
        >
          <el-input
            v-model="用户表单.username"
            :disabled="!当前是否为新增"
            placeholder="请输入用户账号"
          />
        </el-form-item>

        <el-form-item
          v-if="当前是否为新增"
          label="登录密码"
          prop="password"
        >
          <el-input
            v-model="用户表单.password"
            type="password"
            show-password
            :placeholder="`至少 ${最小密码长度} 位`"
          />
        </el-form-item>

        <el-form-item
          label="显示名称"
          prop="display_name"
        >
          <el-input
            v-model="用户表单.display_name"
            placeholder="请输入显示名称"
          />
        </el-form-item>

        <div class="grid gap-4 sm:grid-cols-2">
          <el-form-item
            label="账号状态"
            prop="status"
          >
            <el-select
              v-model="用户表单.status"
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
            label="角色分配"
            prop="role_keys"
          >
            <el-select
              v-model="用户表单.role_keys"
              multiple
              collapse-tags
              class="w-full"
              placeholder="请选择用户角色"
            >
              <el-option
                v-for="角色项 in 角色选项列表"
                :key="角色项.value"
                :label="角色项.label"
                :value="角色项.value"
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
            @click="提交用户表单"
          >
            确认提交
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
:deep(.user-table .el-table__header-wrapper th) {
  background: rgba(238, 245, 255, 0.95);
  color: #475569;
}
</style>
