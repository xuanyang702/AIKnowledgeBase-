<script setup>
import { computed, onBeforeUnmount, reactive, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  获取管理教程详情,
  保存教程,
  发布教程,
  撤回教程,
  教程改为草稿,
  新建步骤,
  保存步骤,
  发布步骤,
  撤回步骤,
  步骤改为草稿,
  删除步骤,
  调整步骤顺序,
  新建常见问题,
  保存常见问题,
  发布常见问题,
  撤回常见问题,
  常见问题改为草稿,
  获取原始资料对照,
  上传教程图片,
  删除教程图片,
  读取管理图片,
} from "../services/admin-content.service";
import { 渲染Markdown } from "../utils/markdown-renderer";
import { 替换正文图片地址, 释放本地图片地址 } from "../utils/authenticated-markdown";

const route = useRoute();
const 加载中 = ref(false);
const 保存中 = ref(false);
const 详情 = ref(null);
const 页签 = ref("step");
const 当前步骤编号 = ref(null);
const 当前问题编号 = ref(null);
const 资料列表 = ref([]);
const 预览可见 = ref(false);
const 图片说明 = ref("");
const 问题图片说明 = ref("");
const 图片地址 = ref({});
const 预览HTML = ref("");
let 图片加载序号 = 0;
let 正文图片地址 = [];

const 状态文案 = {
  draft: "草稿",
  published: "已发布",
  withdrawn: "已撤回",
};

const 状态标签 = {
  draft: "info",
  published: "success",
  withdrawn: "warning",
};

const 操作文案 = {
  create: "新建",
  update: "修改",
  publish: "发布",
  withdraw: "撤回",
  delete: "删除",
  reorder: "调整顺序",
  upload: "上传图片",
};

const 教程表单 = reactive({
  title: "",
  summary: "",
});

const 步骤表单 = reactive({
  title: "",
  sort_order: 1,
  summary: "",
  detail_md: "",
  code_text: "",
  code_is_placeholder: false,
  source_document_id: null,
  verified_at: null,
});

const 问题表单 = reactive({
  title: "",
  sort_order: 1,
  summary: "",
  detail_md: "",
  code_text: "",
  code_is_placeholder: false,
  source_document_id: null,
  verified_at: null,
  step_id: null,
});

const 教程 = computed(() => 详情.value?.tutorial || null);
const 步骤列表 = computed(() => 详情.value?.steps || []);
const 问题列表 = computed(() => 详情.value?.faqs || []);
const 当前步骤 = computed(() => 步骤列表.value.find((步骤) => 步骤.id === 当前步骤编号.value) || null);
const 当前问题 = computed(() => 问题列表.value.find((问题) => 问题.id === 当前问题编号.value) || null);
const 步骤可编辑 = computed(() => 当前步骤.value?.status === "draft");
const 问题可编辑 = computed(() => 当前问题.value?.status === "draft");
const 教程可编辑 = computed(() => 教程.value?.status === "draft");
const 当前步骤图片 = computed(() => {
  return (详情.value?.assets || []).filter((图片) => 图片.step_id === 当前步骤编号.value);
});
const 当前问题图片 = computed(() => {
  return (详情.value?.assets || []).filter((图片) => 图片.faq_id === 当前问题编号.value && !图片.step_id);
});
const 核验文案 = {
  verified: "已核对",
  pending_manual: "待人工核对",
  rejected: "未通过",
};

const 当前资料 = computed(() => {
  return 资料列表.value.find((资料) => 资料.id === 步骤表单.source_document_id) || null;
});

function 渲染正文(文本) {
  const 内容 = String(文本 || "").trim();
  return 内容 ? 渲染Markdown(内容) : "";
}

function 释放正文图片() {
  释放本地图片地址(正文图片地址);
  正文图片地址 = [];
}

async function 刷新预览正文() {
  释放正文图片();
  const 结果 = await 替换正文图片地址(渲染正文(步骤表单.detail_md), 读取管理图片);
  预览HTML.value = 结果.html;
  正文图片地址 = 结果.本地地址;
}

function 步骤有未保存修改() {
  const 步骤 = 当前步骤.value;
  if (!步骤 || 步骤.status !== "draft") {
    return false;
  }

  return 步骤表单.title !== (步骤.title || "")
    || Number(步骤表单.sort_order) !== Number(步骤.sort_order || 1)
    || 步骤表单.summary !== (步骤.summary || "")
    || 步骤表单.detail_md !== (步骤.detail_md || "")
    || 步骤表单.code_text !== (步骤.code_text || "")
    || Boolean(步骤表单.code_is_placeholder) !== (步骤.code_is_placeholder === 1)
    || (步骤表单.source_document_id || null) !== (步骤.source_document_id || null)
    || (步骤表单.verified_at || null) !== (步骤.verified_at ? String(步骤.verified_at).slice(0, 10) : null);
}

function 问题有未保存修改() {
  const 问题 = 当前问题.value;
  if (!问题 || 问题.status !== "draft") {
    return false;
  }

  return 问题表单.title !== (问题.title || "")
    || Number(问题表单.sort_order) !== Number(问题.sort_order || 0)
    || 问题表单.summary !== (问题.summary || "")
    || 问题表单.detail_md !== (问题.detail_md || "")
    || 问题表单.code_text !== (问题.code_text || "")
    || Boolean(问题表单.code_is_placeholder) !== (问题.code_is_placeholder === 1)
    || (问题表单.source_document_id || null) !== (问题.source_document_id || null)
    || (问题表单.verified_at || null) !== (问题.verified_at ? String(问题.verified_at).slice(0, 10) : null)
    || (问题表单.step_id || null) !== (问题.step_id || null);
}

function 教程有未保存修改() {
  if (!教程.value || 教程.value.status !== "draft") {
    return false;
  }

  return 教程表单.title !== (教程.value.title || "")
    || 教程表单.summary !== (教程.value.summary || "");
}

async function 确认丢弃未保存修改() {
  if (!步骤有未保存修改() && !问题有未保存修改() && !教程有未保存修改()) {
    return true;
  }

  try {
    await ElMessageBox.confirm(
      "当前有尚未保存的修改，继续操作会丢掉这些修改。",
      "未保存的修改",
      {
        type: "warning",
        confirmButtonText: "继续切换",
        cancelButtonText: "留在当前页",
      },
    );
    return true;
  } catch (error) {
    return false;
  }
}

async function 切换步骤(步骤编号) {
  if (步骤编号 === 当前步骤编号.value) {
    return;
  }

  if (!(await 确认丢弃未保存修改())) {
    return;
  }

  当前步骤编号.value = 步骤编号;
}

async function 切换问题(问题编号) {
  if (问题编号 === 当前问题编号.value) {
    return;
  }

  if (!(await 确认丢弃未保存修改())) {
    return;
  }

  当前问题编号.value = 问题编号;
}

function 释放图片() {
  Object.values(图片地址.value).forEach((地址) => URL.revokeObjectURL(地址));
  图片地址.value = {};
}

function 填入步骤(步骤) {
  if (!步骤) {
    return;
  }

  步骤表单.title = 步骤.title || "";
  步骤表单.sort_order = 步骤.sort_order || 1;
  步骤表单.summary = 步骤.summary || "";
  步骤表单.detail_md = 步骤.detail_md || "";
  步骤表单.code_text = 步骤.code_text || "";
  步骤表单.code_is_placeholder = 步骤.code_is_placeholder === 1;
  步骤表单.source_document_id = 步骤.source_document_id || null;
  步骤表单.verified_at = 步骤.verified_at ? String(步骤.verified_at).slice(0, 10) : null;
}

function 填入问题(问题) {
  if (!问题) {
    return;
  }

  问题表单.title = 问题.title || "";
  问题表单.sort_order = 问题.sort_order || 0;
  问题表单.summary = 问题.summary || "";
  问题表单.detail_md = 问题.detail_md || "";
  问题表单.code_text = 问题.code_text || "";
  问题表单.code_is_placeholder = 问题.code_is_placeholder === 1;
  问题表单.source_document_id = 问题.source_document_id || null;
  问题表单.verified_at = 问题.verified_at ? String(问题.verified_at).slice(0, 10) : null;
  问题表单.step_id = 问题.step_id || null;
}

async function 加载当前图片() {
  const 序号 = 图片加载序号 + 1;
  图片加载序号 = 序号;
  const 待加载 = [];
  const 已见 = new Set();

  for (const 图片 of [...当前步骤图片.value, ...当前问题图片.value]) {
    if (已见.has(图片.id)) {
      continue;
    }

    已见.add(图片.id);
    待加载.push(图片);
  }

  const 地址表 = {};

  for (const 图片 of 待加载) {
    try {
      地址表[图片.id] = await 读取管理图片(图片.id);
    } catch (error) {
      地址表[图片.id] = "";
    }
  }

  if (序号 !== 图片加载序号) {
    Object.values(地址表).forEach((地址) => {
      if (地址) {
        URL.revokeObjectURL(地址);
      }
    });
    return;
  }

  释放图片();
  图片地址.value = 地址表;
}

async function 读取资料() {
  const 结果 = await 获取原始资料对照("");
  const 列表 = 结果.data?.list || [];
  const 已选编号 = 步骤表单.source_document_id;

  if (已选编号 && !列表.some((资料) => 资料.id === 已选编号)) {
    const 补齐 = await 获取原始资料对照("");
    资料列表.value = 补齐.data?.list || 列表;
    return;
  }

  资料列表.value = 列表;
}

async function 读取详情(保留步骤编号) {
  加载中.value = true;

  try {
    const 结果 = await 获取管理教程详情(route.params.id);
    详情.value = 结果.data;
    教程表单.title = 结果.data.tutorial?.title || "";
    教程表单.summary = 结果.data.tutorial?.summary || "";
    const 步骤 = 结果.data.steps || [];
    const 问题 = 结果.data.faqs || [];
    当前步骤编号.value = 步骤.some((项) => 项.id === 保留步骤编号)
      ? 保留步骤编号
      : (步骤[0]?.id || null);
    当前问题编号.value = 问题.some((项) => 项.id === 当前问题编号.value)
      ? 当前问题编号.value
      : (问题[0]?.id || null);
    填入步骤(步骤.find((项) => 项.id === 当前步骤编号.value));
    填入问题(问题.find((项) => 项.id === 当前问题编号.value));
    await 读取资料();
    await 加载当前图片();
  } finally {
    加载中.value = false;
  }
}

function 编辑限制说明(状态) {
  if (状态 === "published") {
    return "已发布内容不能直接修改。请先撤回，再改为草稿。";
  }

  if (状态 === "withdrawn") {
    return "已撤回的内容需要先改为草稿，然后才能编辑。";
  }

  return "";
}

async function 变更教程状态(动作) {
  const 编号 = 教程.value?.id;

  if (!编号) {
    return;
  }

  if (动作 === "publish") {
    await 发布教程(编号);
  } else if (动作 === "withdraw") {
    await 撤回教程(编号);
  } else {
    await 教程改为草稿(编号);
  }

  await 读取详情(当前步骤编号.value);
}

async function 保存当前教程() {
  await 保存教程(教程.value.id, {
    title: 教程表单.title,
    summary: 教程表单.summary,
    platform: 教程.value.platform,
    target_os: 教程.value.target_os,
  });
  ElMessage.success("教程已保存");
  await 读取详情(当前步骤编号.value);
}

async function 保存当前步骤() {
  保存中.value = true;

  try {
    await 保存步骤(当前步骤编号.value, {
      ...步骤表单,
      code_is_placeholder: 步骤表单.code_is_placeholder,
      source_document_id: 步骤表单.source_document_id || null,
      verified_at: 步骤表单.verified_at || null,
    });
    ElMessage.success("步骤已保存");
    await 读取详情(当前步骤编号.value);
  } finally {
    保存中.value = false;
  }
}

async function 变更当前步骤状态(动作) {
  const 编号 = 当前步骤编号.value;

  if (动作 === "publish") {
    await 发布步骤(编号);
  } else if (动作 === "withdraw") {
    await 撤回步骤(编号);
  } else {
    await 步骤改为草稿(编号);
  }

  await 读取详情(编号);
}

async function 新增步骤() {
  if (!(await 确认丢弃未保存修改())) {
    return;
  }

  const 结果 = await ElMessageBox.prompt("请输入步骤标题", "新建步骤", {
    confirmButtonText: "创建草稿",
    cancelButtonText: "取消",
    inputPattern: /\S+/,
    inputErrorMessage: "标题不能为空",
  }).catch(() => null);

  if (!结果?.value) {
    return;
  }

  const 创建结果 = await 新建步骤(教程.value.id, {
    title: 结果.value.trim(),
    sort_order: 步骤列表.value.length + 1,
    summary: "",
    detail_md: "",
    code_text: "",
  });
  await 读取详情(创建结果.data.id);
}

async function 移除当前步骤() {
  await ElMessageBox.confirm("如果已有学员学过这一步，系统会改为撤回并保留进度。", "删除或撤回步骤", {
    confirmButtonText: "继续",
    cancelButtonText: "取消",
    type: "warning",
  });
  const 结果 = await 删除步骤(当前步骤编号.value);
  ElMessage.success(结果.message || "已处理");
  await 读取详情(null);
}

async function 移动步骤(方向) {
  if (!(await 确认丢弃未保存修改())) {
    return;
  }

  const 列表 = 步骤列表.value.map((步骤) => 步骤.id);
  const 位置 = 列表.indexOf(当前步骤编号.value);
  const 目标 = 位置 + 方向;

  if (位置 < 0 || 目标 < 0 || 目标 >= 列表.length) {
    return;
  }

  const 临时 = 列表[位置];
  列表[位置] = 列表[目标];
  列表[目标] = 临时;
  await 调整步骤顺序(教程.value.id, 列表);
  await 读取详情(当前步骤编号.value);
}

async function 保存当前问题() {
  await 保存常见问题(当前问题编号.value, {
    ...问题表单,
    tutorial_id: 教程.value.id,
    step_id: 问题表单.step_id || null,
    source_document_id: 问题表单.source_document_id || null,
    verified_at: 问题表单.verified_at || null,
  });
  ElMessage.success("常见问题已保存");
  await 读取详情(当前步骤编号.value);
}

async function 变更当前问题状态(动作) {
  const 编号 = 当前问题编号.value;

  if (动作 === "publish") {
    await 发布常见问题(编号);
  } else if (动作 === "withdraw") {
    await 撤回常见问题(编号);
  } else {
    await 常见问题改为草稿(编号);
  }

  await 读取详情(当前步骤编号.value);
}

async function 新增问题() {
  if (!(await 确认丢弃未保存修改())) {
    return;
  }

  const 结果 = await ElMessageBox.prompt("请输入问题标题", "新建常见问题", {
    confirmButtonText: "创建草稿",
    cancelButtonText: "取消",
    inputPattern: /\S+/,
    inputErrorMessage: "标题不能为空",
  }).catch(() => null);

  if (!结果?.value) {
    return;
  }

  const 创建结果 = await 新建常见问题({
    title: 结果.value.trim(),
    tutorial_id: 教程.value.id,
    sort_order: 问题列表.value.length + 1,
    summary: "",
    detail_md: "",
  });
  当前问题编号.value = 创建结果.data.id;
  await 读取详情(当前步骤编号.value);
}

async function 上传图片(事件) {
  const 文件 = 事件.target.files?.[0];
  事件.target.value = "";

  if (!文件 || !当前步骤编号.value) {
    return;
  }

  const 表单 = new FormData();
  表单.append("file", 文件);
  表单.append("step_id", String(当前步骤编号.value));
  表单.append("tutorial_id", String(教程.value.id));
  表单.append("alt_text", 图片说明.value.trim());
  await 上传教程图片(表单);
  图片说明.value = "";
  ElMessage.success("图片已上传");
  await 读取详情(当前步骤编号.value);
}

async function 上传问题图片(事件) {
  const 文件 = 事件.target.files?.[0];
  事件.target.value = "";

  if (!文件 || !当前问题编号.value) {
    return;
  }

  const 表单 = new FormData();
  表单.append("file", 文件);
  表单.append("faq_id", String(当前问题编号.value));
  表单.append("tutorial_id", String(教程.value.id));
  表单.append("alt_text", 问题图片说明.value.trim());
  await 上传教程图片(表单);
  问题图片说明.value = "";
  ElMessage.success("图片已上传");
  await 读取详情(当前步骤编号.value);
}

async function 移除图片(图片编号) {
  await 删除教程图片(图片编号);
  await 读取详情(当前步骤编号.value);
}

watch(当前步骤编号, () => {
  填入步骤(当前步骤.value);
  加载当前图片();
});

watch(当前问题编号, () => {
  填入问题(当前问题.value);
  加载当前图片();
});

watch(预览可见, (可见) => {
  if (可见) {
    刷新预览正文();
  }
});

watch(
  () => route.params.id,
  () => {
    读取详情(null);
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  释放图片();
  释放正文图片();
});
</script>

<template>
  <div v-loading="加载中" class="crud-page" data-testid="admin-editor">
    <section v-if="教程" class="crud-panel editor-head">
      <div>
        <p class="editor-kicker">教程编辑</p>
        <h2>{{ 教程.title }}</h2>
        <p>{{ 编辑限制说明(教程.status) || "草稿可以修改。发布后学员才能看到。" }}</p>
      </div>
      <div class="editor-status" data-testid="status-actions">
        <el-tag :type="状态标签[教程.status]">{{ 状态文案[教程.status] }}</el-tag>
        <span class="status-word" :class="{ 'is-current': 教程.status === 'draft' }">草稿</span>
        <span class="status-word" :class="{ 'is-current': 教程.status === 'published' }">已发布</span>
        <span class="status-word" :class="{ 'is-current': 教程.status === 'withdrawn' }">已撤回</span>
        <el-button v-if="教程.status === 'draft'" type="primary" data-testid="publish-tutorial" @click="变更教程状态('publish')">发布</el-button>
        <el-button v-if="教程.status === 'published'" type="warning" data-testid="withdraw-tutorial" @click="变更教程状态('withdraw')">撤回</el-button>
        <el-button v-if="教程.status === 'withdrawn'" data-testid="draft-tutorial" @click="变更教程状态('to_draft')">改为草稿</el-button>
        <el-button v-if="教程.status === 'withdrawn'" type="primary" @click="变更教程状态('publish')">重新发布</el-button>
      </div>
    </section>

    <section v-if="教程" class="editor-split">
      <div class="crud-panel editor-main">
        <el-tabs v-model="页签">
          <el-tab-pane label="步骤" name="step">
            <div class="editor-toolbar">
              <el-select
                :model-value="当前步骤编号"
                placeholder="选择步骤"
                class="editor-select"
                @change="切换步骤"
              >
                <el-option
                  v-for="步骤 in 步骤列表"
                  :key="步骤.id"
                  :label="`${步骤.sort_order}. ${步骤.title}`"
                  :value="步骤.id"
                />
              </el-select>
              <el-tag v-if="当前步骤" :type="状态标签[当前步骤.status]">
                {{ 状态文案[当前步骤.status] }}
              </el-tag>
              <el-button @click="新增步骤">新建步骤</el-button>
              <el-button :disabled="!教程可编辑" @click="移动步骤(-1)">上移</el-button>
              <el-button :disabled="!教程可编辑" @click="移动步骤(1)">下移</el-button>
            </div>

            <el-alert
              v-if="当前步骤 && !步骤可编辑"
              :title="编辑限制说明(当前步骤.status)"
              type="info"
              :closable="false"
              show-icon
            />

            <el-form
              v-if="当前步骤"
              label-position="top"
              class="editor-form"
              data-testid="step-form"
              :disabled="!步骤可编辑"
            >
              <div class="editor-grid">
                <el-form-item label="标题">
                  <el-input v-model="步骤表单.title" maxlength="80" />
                </el-form-item>
                <el-form-item label="顺序">
                  <el-input-number v-model="步骤表单.sort_order" :min="0" :step="1" />
                </el-form-item>
              </div>
              <el-form-item label="简述">
                <el-input v-model="步骤表单.summary" type="textarea" :rows="3" maxlength="1000" />
              </el-form-item>
              <el-form-item label="详细说明">
                <el-input v-model="步骤表单.detail_md" type="textarea" :rows="5" maxlength="8000" />
              </el-form-item>
              <el-form-item label="代码">
                <el-input v-model="步骤表单.code_text" type="textarea" :rows="6" maxlength="8000" class="code-input" />
              </el-form-item>
              <el-form-item label="代码是否为占位示例">
                <el-switch v-model="步骤表单.code_is_placeholder" active-text="占位示例" inactive-text="已可展示" />
              </el-form-item>
              <div class="editor-grid">
                <el-form-item label="依据的原始资料">
                  <el-select v-model="步骤表单.source_document_id" clearable filterable placeholder="选择已导入的资料">
                    <el-option
                      v-for="资料 in 资料列表"
                      :key="资料.id"
                      :label="资料.title"
                      :value="资料.id"
                    />
                  </el-select>
                </el-form-item>
                <el-form-item label="核对时间">
                  <el-date-picker
                    v-model="步骤表单.verified_at"
                    type="date"
                    value-format="YYYY-MM-DD"
                    placeholder="尚未核对可留空"
                  />
                </el-form-item>
              </div>
              <el-form-item label="图片">
                <div class="image-row">
                  <el-input v-model="图片说明" maxlength="80" placeholder="图片说明，上传前请遮挡密钥" :disabled="!步骤可编辑" />
                  <label class="upload-label">
                    选择图片
                    <input type="file" accept="image/png,image/jpeg,image/webp" :disabled="!步骤可编辑" @change="上传图片">
                  </label>
                </div>
                <div class="image-list">
                  <figure v-for="图片 in 当前步骤图片" :key="图片.id">
                    <img v-if="图片地址[图片.id]" :src="图片地址[图片.id]" :alt="图片.alt_text || '步骤图片'">
                    <figcaption>{{ 图片.alt_text || "未填写说明" }}</figcaption>
                    <el-button text type="danger" :disabled="!步骤可编辑" @click="移除图片(图片.id)">删除</el-button>
                  </figure>
                </div>
              </el-form-item>
            </el-form>

            <div v-if="当前步骤" class="editor-actions">
              <el-button type="primary" :disabled="!步骤可编辑" :loading="保存中" @click="保存当前步骤">保存步骤</el-button>
              <el-button :disabled="!教程可编辑" @click="保存当前教程">保存教程信息</el-button>
              <el-button @click="预览可见 = true">预览</el-button>
              <el-button v-if="当前步骤.status === 'draft'" type="primary" plain @click="变更当前步骤状态('publish')">发布步骤</el-button>
              <el-button v-if="当前步骤.status === 'published'" type="warning" @click="变更当前步骤状态('withdraw')">撤回步骤</el-button>
              <el-button v-if="当前步骤.status === 'withdrawn'" @click="变更当前步骤状态('to_draft')">改为草稿</el-button>
              <el-button type="danger" plain @click="移除当前步骤">删除或撤回</el-button>
            </div>
            <el-empty v-else description="还没有步骤" />
          </el-tab-pane>

          <el-tab-pane label="常见问题" name="faq">
            <div class="editor-toolbar">
              <el-select
                :model-value="当前问题编号"
                placeholder="选择常见问题"
                class="editor-select"
                @change="切换问题"
              >
                <el-option
                  v-for="问题 in 问题列表"
                  :key="问题.id"
                  :label="问题.title"
                  :value="问题.id"
                />
              </el-select>
              <el-tag v-if="当前问题" :type="状态标签[当前问题.status]">
                {{ 状态文案[当前问题.status] }}
              </el-tag>
              <el-button @click="新增问题">新建问题</el-button>
            </div>
            <el-alert
              v-if="当前问题 && !问题可编辑"
              :title="编辑限制说明(当前问题.status)"
              type="info"
              :closable="false"
              show-icon
            />
            <el-form v-if="当前问题" label-position="top" :disabled="!问题可编辑">
              <el-form-item label="标题">
                <el-input v-model="问题表单.title" maxlength="120" />
              </el-form-item>
              <el-form-item label="顺序">
                <el-input-number v-model="问题表单.sort_order" :min="0" />
              </el-form-item>
              <el-form-item label="简述">
                <el-input v-model="问题表单.summary" type="textarea" :rows="2" />
              </el-form-item>
              <el-form-item label="详细说明">
                <el-input v-model="问题表单.detail_md" type="textarea" :rows="4" />
              </el-form-item>
              <el-form-item label="代码">
                <el-input v-model="问题表单.code_text" type="textarea" :rows="4" />
              </el-form-item>
              <el-form-item label="依据的原始资料">
                <el-select v-model="问题表单.source_document_id" clearable filterable placeholder="选择已导入的资料">
                  <el-option
                    v-for="资料 in 资料列表"
                    :key="资料.id"
                    :label="资料.title"
                    :value="资料.id"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="代码是否为占位示例">
                <el-switch v-model="问题表单.code_is_placeholder" active-text="占位示例" inactive-text="已可展示" />
              </el-form-item>
              <el-form-item label="核对时间">
                <el-date-picker v-model="问题表单.verified_at" type="date" value-format="YYYY-MM-DD" placeholder="尚未核对可留空" />
              </el-form-item>
              <el-form-item label="图片">
                <p class="image-hint">上传前请遮挡截图中的 API Key 等敏感信息。</p>
                <div class="image-row">
                  <el-input
                    v-model="问题图片说明"
                    maxlength="80"
                    placeholder="图片说明，上传前请遮挡密钥"
                    :disabled="!问题可编辑"
                  />
                  <label class="upload-label" :class="{ 'is-disabled': !问题可编辑 }">
                    选择图片
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      :disabled="!问题可编辑"
                      data-testid="faq-image-input"
                      @change="上传问题图片"
                    >
                  </label>
                </div>
                <div class="image-list" data-testid="faq-image-list">
                  <figure v-for="图片 in 当前问题图片" :key="图片.id">
                    <img v-if="图片地址[图片.id]" :src="图片地址[图片.id]" :alt="图片.alt_text || '常见问题图片'">
                    <figcaption>{{ 图片.alt_text || "未填写说明" }}</figcaption>
                    <el-button text type="danger" :disabled="!问题可编辑" @click="移除图片(图片.id)">删除</el-button>
                  </figure>
                </div>
              </el-form-item>
            </el-form>
            <div v-if="当前问题" class="editor-actions">
              <el-button type="primary" :disabled="!问题可编辑" @click="保存当前问题">保存问题</el-button>
              <el-button v-if="当前问题.status === 'draft'" @click="变更当前问题状态('publish')">发布</el-button>
              <el-button v-if="当前问题.status === 'published'" type="warning" @click="变更当前问题状态('withdraw')">撤回</el-button>
              <el-button v-if="当前问题.status === 'withdrawn'" @click="变更当前问题状态('to_draft')">改为草稿</el-button>
            </div>
            <el-empty v-else description="还没有常见问题" />
          </el-tab-pane>
        </el-tabs>

        <el-form label-position="top" class="tutorial-meta" :disabled="!教程可编辑">
          <el-form-item label="教程标题">
            <el-input v-model="教程表单.title" maxlength="80" />
          </el-form-item>
          <el-form-item label="教程简介">
            <el-input v-model="教程表单.summary" type="textarea" :rows="2" maxlength="500" />
          </el-form-item>
        </el-form>
      </div>

      <aside class="crud-panel source-panel" data-testid="source-panel">
        <h3>对照原始资料</h3>
        <p>只显示管理员已导入的资料，用来核对步骤，不会出现在学员搜索里。</p>
        <el-select
          v-model="步骤表单.source_document_id"
          clearable
          filterable
          placeholder="选择资料"
          :disabled="!步骤可编辑"
        >
          <el-option
            v-for="资料 in 资料列表"
            :key="资料.id"
            :label="资料.title"
            :value="资料.id"
          />
        </el-select>
        <div v-if="当前资料" class="source-body">
          <p>来源链接：{{ 当前资料.source_url || "未填写" }}</p>
          <p>获取时间：{{ 当前资料.collected_at || "未填写" }}</p>
          <p>核验状态：{{ 核验文案[当前资料.verification_status] || "未填写" }}</p>
          <pre>{{ 当前资料.raw_text || "这份资料没有正文" }}</pre>
        </div>
        <el-empty v-else description="选择左侧步骤所依据的资料" />
      </aside>
    </section>

    <section v-if="详情?.logs?.length" class="crud-panel log-panel">
      <h3>操作记录</h3>
      <el-table :data="详情.logs" size="small">
        <el-table-column prop="created_at" label="时间" min-width="180" />
        <el-table-column prop="operator_name" label="操作人" width="120" />
        <el-table-column label="动作" width="120">
          <template #default="{ row }">
            {{ 操作文案[row.action] || row.action }}
          </template>
        </el-table-column>
        <el-table-column label="状态变化" min-width="160">
          <template #default="{ row }">
            {{ 状态文案[row.from_status] || row.from_status || "—" }} → {{ 状态文案[row.to_status] || row.to_status || "—" }}
          </template>
        </el-table-column>
        <el-table-column prop="note" label="备注" min-width="180" />
      </el-table>
    </section>

    <el-dialog v-model="预览可见" title="步骤预览" width="720px">
      <div v-if="当前步骤" class="preview">
        <h3>{{ 步骤表单.title }}</h3>
        <p>{{ 步骤表单.summary }}</p>
        <div class="preview-detail markdown-body" v-html="预览HTML || '这一步没有补充说明。'"></div>
        <el-alert
          v-if="步骤表单.code_is_placeholder && 步骤表单.code_text"
          type="warning"
          :closable="false"
          show-icon
          title="占位示例，不是已核对的官方命令"
        />
        <pre v-if="步骤表单.code_text">{{ 步骤表单.code_text }}</pre>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped>
.editor-head,
.editor-toolbar,
.editor-actions,
.editor-status,
.image-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.editor-head,
.editor-main,
.source-panel,
.log-panel {
  padding: 20px;
}

.editor-kicker,
.editor-head p,
.source-panel p,
.preview-detail {
  color: #5d7190;
  line-height: 1.7;
}

.preview-detail :deep(img) {
  max-width: 100%;
  border-radius: 12px;
}

.editor-head h2,
.source-panel h3,
.log-panel h3,
.preview h3 {
  margin: 0;
  color: #183153;
}

.status-word {
  padding: 2px 8px;
  border-radius: 999px;
  color: #6b82a3;
  background: #f3f6fb;
  font-size: 12px;
}

.status-word.is-current {
  color: #1d4e89;
  background: #e5f0fb;
}

.editor-split {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(280px, 0.8fr);
  gap: 16px;
  align-items: start;
}

.editor-select {
  width: 280px;
}

.editor-form,
.tutorial-meta {
  margin-top: 12px;
}

.editor-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 220px;
  gap: 12px;
}

.source-panel pre,
.preview pre {
  max-height: 420px;
  margin: 12px 0 0;
  padding: 12px;
  overflow: auto;
  border-radius: 12px;
  background: #f5f8fc;
  color: #24344d;
  white-space: pre-wrap;
  line-height: 1.7;
}

.preview pre {
  background: #183153;
  color: #e7eef8;
}

.upload-label {
  position: relative;
  overflow: hidden;
  padding: 8px 12px;
  border-radius: 8px;
  background: #eef4ff;
  color: #2453b8;
  cursor: pointer;
}

.upload-label input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}

.upload-label.is-disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.image-hint {
  margin: 0 0 8px;
  color: #5d7190;
  line-height: 1.7;
}

.image-list {
  display: grid;
  gap: 10px;
  margin-top: 10px;
}

.image-list img {
  max-width: 240px;
  border-radius: 10px;
}

.code-input :deep(textarea) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}

@media (max-width: 980px) {
  .editor-split,
  .editor-grid {
    grid-template-columns: 1fr;
  }
}
</style>
