<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import {
  获取已发布教程详情,
  记住学习位置,
  更新学习进度,
  读取学习图片,
  获取模拟首次返回,
} from "../services/learn.service";
import { 渲染Markdown } from "../utils/markdown-renderer";
import { 替换正文图片地址, 释放本地图片地址 } from "../utils/authenticated-markdown";

const route = useRoute();
const router = useRouter();
const 加载中 = ref(false);
const 教程 = ref(null);
const 详细已展开 = ref(false);
const 图片地址 = ref({});
const 模拟返回 = ref(null);
const 步骤详细HTML = ref("");
const 问题详细HTML = ref({});
let 正文图片地址 = [];

const 进度文案 = {
  not_started: "未开始",
  completed: "已完成",
  skipped: "已跳过",
};

const 进度标签 = {
  not_started: "info",
  completed: "success",
  skipped: "warning",
};

const 步骤列表 = computed(() => 教程.value?.steps || []);

const 当前步骤 = computed(() => {
  const 指定编号 = typeof route.query.step === "string" ? route.query.step : "";
  return 步骤列表.value.find((步骤) => 步骤.step_key === 指定编号) || 步骤列表.value[0] || null;
});

const 当前序号 = computed(() => {
  return 步骤列表.value.findIndex((步骤) => 步骤.step_key === 当前步骤.value?.step_key);
});

const 相关问题 = computed(() => {
  const 问题列表 = 教程.value?.faqs || [];
  const 步骤编号 = 当前步骤.value?.step_key;

  return 问题列表.filter((问题) => !问题.step_key || 问题.step_key === 步骤编号);
});

function 渲染正文(文本) {
  const 内容 = String(文本 || "").trim();
  return 内容 ? 渲染Markdown(内容) : "";
}

function 释放正文图片() {
  释放本地图片地址(正文图片地址);
  正文图片地址 = [];
}

async function 刷新正文图片() {
  释放正文图片();
  const 本地地址 = [];
  const 步骤结果 = await 替换正文图片地址(
    渲染正文(当前步骤.value?.detail_md),
    读取学习图片,
  );
  步骤详细HTML.value = 步骤结果.html;
  本地地址.push(...步骤结果.本地地址);

  const 问题表 = {};
  for (const 问题 of 相关问题.value) {
    const 结果 = await 替换正文图片地址(渲染正文(问题.detail_md), 读取学习图片);
    问题表[问题.faq_key] = 结果.html;
    本地地址.push(...结果.本地地址);
  }

  问题详细HTML.value = 问题表;
  正文图片地址 = 本地地址;
}

function 释放图片地址() {
  Object.values(图片地址.value).forEach((地址) => URL.revokeObjectURL(地址));
  图片地址.value = {};
}

function 收集当前图片(步骤) {
  const 列表 = [...(步骤?.assets || [])];
  const 步骤编号 = 步骤?.step_key;

  for (const 问题 of 教程.value?.faqs || []) {
    if (问题.step_key && 问题.step_key !== 步骤编号) {
      continue;
    }

    列表.push(...(问题.assets || []));
  }

  return 列表;
}

async function 加载图片(步骤) {
  释放图片地址();
  const 图片列表 = 收集当前图片(步骤);

  if (!图片列表.length) {
    return;
  }

  const 地址表 = {};
  const 已见 = new Set();

  for (const 图片 of 图片列表) {
    if (已见.has(图片.id)) {
      continue;
    }

    已见.add(图片.id);

    try {
      地址表[图片.id] = await 读取学习图片(图片.id);
    } catch (error) {
      地址表[图片.id] = "";
    }
  }

  图片地址.value = 地址表;
}

async function 读取教程() {
  加载中.value = true;

  try {
    const 结果 = await 获取已发布教程详情(route.params.tutorialKey);
    教程.value = 结果.data;
    const 指定编号 = typeof route.query.step === "string" ? route.query.step : "";
    const 有效步骤 = (教程.value.steps || []).some((步骤) => 步骤.step_key === 指定编号);
    const 目标步骤 = 有效步骤
      ? 指定编号
      : 教程.value.progress?.continue_step_key || 教程.value.steps?.[0]?.step_key;

    if (目标步骤 && 目标步骤 !== 指定编号) {
      await router.replace({
        query: { step: 目标步骤 },
      });
    }

    if (目标步骤) {
      const 位置 = await 记住学习位置(route.params.tutorialKey, 目标步骤);
      if (教程.value) {
        教程.value.progress = 位置.data;
      }
    }
  } catch (error) {
    教程.value = null;
  } finally {
    加载中.value = false;
  }
}

async function 选择步骤(步骤) {
  if (!步骤 || 步骤.step_key === 当前步骤.value?.step_key) {
    return;
  }

  详细已展开.value = false;
  await router.push({
    query: { step: 步骤.step_key },
  });

  try {
    const 结果 = await 记住学习位置(route.params.tutorialKey, 步骤.step_key);
    if (教程.value) {
      教程.value.progress = 结果.data;
    }
  } catch (error) {
    // 位置保存失败时仍允许阅读，拦截器会提示。
  }
}

function 切换相邻步骤(偏移) {
  const 目标 = 步骤列表.value[当前序号.value + 偏移];

  if (目标) {
    选择步骤(目标);
  }
}

async function 修改进度(状态) {
  if (!当前步骤.value) {
    return;
  }

  const 结果 = await 更新学习进度(
    route.params.tutorialKey,
    当前步骤.value.step_key,
    状态,
  );
  const 步骤 = 步骤列表.value.find((项目) => 项目.step_key === 当前步骤.value.step_key);

  if (步骤) {
    步骤.progress_status = 结果.data.status;
  }

  if (教程.value) {
    教程.value.progress = 结果.data.progress;
  }
}

async function 复制代码() {
  const 代码 = 当前步骤.value?.code_text || "";

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(代码);
      ElMessage.success("代码已复制");
      return;
    }
  } catch (error) {
    // 浏览器拒绝剪贴板权限时，改用页面内选择复制。
  }

  const 文本框 = document.createElement("textarea");
  文本框.value = 代码;
  文本框.setAttribute("readonly", "readonly");
  文本框.style.position = "fixed";
  文本框.style.left = "-9999px";
  document.body.appendChild(文本框);
  文本框.select();
  const 成功 = document.execCommand("copy");
  文本框.remove();

  if (成功) {
    ElMessage.success("代码已复制");
    return;
  }

  ElMessage.error("复制失败，请手动选择代码");
}

watch(
  () => route.params.tutorialKey,
  () => {
    详细已展开.value = false;
    读取教程();
  },
  { immediate: true },
);

const 模拟返回文本 = computed(() => {
  if (!模拟返回.value?.响应) {
    return "";
  }

  return JSON.stringify(模拟返回.value.响应, null, 2);
});

async function 加载模拟返回(步骤) {
  模拟返回.value = null;

  if (步骤?.step_key !== "read-response") {
    return;
  }

  try {
    const 结果 = await 获取模拟首次返回();
    模拟返回.value = 结果.data;
  } catch (error) {
    模拟返回.value = null;
  }
}

watch(当前步骤, (步骤) => {
  加载图片(步骤);
  加载模拟返回(步骤);
  刷新正文图片();
});

onBeforeUnmount(() => {
  释放图片地址();
  释放正文图片();
});
</script>

<template>
  <div v-loading="加载中" class="crud-page" data-testid="learn-reader">
    <section v-if="教程" class="learn-reader">
      <aside class="crud-panel learn-toc">
        <div class="learn-toc-head">
          <h2>{{ 教程.title }}</h2>
          <p>
            已完成 {{ 教程.progress?.completed_count || 0 }}
            · 已跳过 {{ 教程.progress?.skipped_count || 0 }}
            · 共 {{ 教程.progress?.total_count || 0 }} 步
          </p>
        </div>
        <button
          v-for="(步骤, 索引) in 步骤列表"
          :key="步骤.step_key"
          type="button"
          class="learn-step-link"
          :class="{ 'is-active': 步骤.step_key === 当前步骤?.step_key }"
          data-testid="step-item"
          @click="选择步骤(步骤)"
        >
          <span class="learn-step-index">{{ 索引 + 1 }}</span>
          <span class="learn-step-copy">
            <strong>{{ 步骤.title }}</strong>
            <el-tag size="small" :type="进度标签[步骤.progress_status] || 'info'">
              {{ 进度文案[步骤.progress_status] || "未开始" }}
            </el-tag>
          </span>
        </button>
      </aside>

      <article v-if="当前步骤" class="crud-panel learn-step">
        <header class="learn-step-head">
          <div>
            <p class="learn-kicker">第 {{ 当前序号 + 1 }} 步 / 共 {{ 步骤列表.length }} 步</p>
            <h2>{{ 当前步骤.title }}</h2>
          </div>
          <el-tag :type="进度标签[当前步骤.progress_status] || 'info'">
            {{ 进度文案[当前步骤.progress_status] || "未开始" }}
          </el-tag>
        </header>

        <p class="learn-summary">{{ 当前步骤.summary }}</p>
        <el-alert
          v-if="当前步骤.step_key === 'first-request'"
          class="learn-key-hint"
          type="info"
          :closable="false"
          show-icon
          title="先设置环境变量，再执行 curl"
          description="请先在同一个终端窗口运行 export DEEPSEEK_API_KEY=这里换成你自己的密钥。不要把真实密钥写进教程、截图或发给别人。"
        />
        <p class="learn-verify">
          核对时间：{{ 当前步骤.verified_at || "尚未核对" }}
        </p>
        <p v-if="当前步骤.source_url" class="learn-verify">
          官方来源：
          <a :href="当前步骤.source_url" target="_blank" rel="noopener noreferrer">
            {{ 当前步骤.source_url }}
          </a>
        </p>

        <el-button
          text
          type="primary"
          data-testid="detail-toggle"
          @click="详细已展开 = !详细已展开"
        >
          {{ 详细已展开 ? "收起详细说明" : "展开详细说明" }}
        </el-button>
        <div
          v-if="详细已展开"
          class="learn-detail markdown-body"
          data-testid="step-detail"
          v-html="步骤详细HTML || '这一步没有补充说明。'"
        ></div>

        <section v-if="当前步骤.code_text" class="learn-code-wrap">
          <div class="learn-code-bar">
            <span>终端命令</span>
            <el-button size="small" data-testid="copy-code" @click="复制代码">复制代码</el-button>
          </div>
          <el-alert
            v-if="当前步骤.code_is_placeholder"
            type="warning"
            :closable="false"
            show-icon
            title="占位示例，不是已核对的官方命令"
            description="地址、模型名和请求字段需要对照 DeepSeek 官方文档替换后再在你的 Mac 上执行。"
          />
          <pre class="learn-code" data-testid="code-block">{{ 当前步骤.code_text }}</pre>
        </section>

        <section
          v-if="当前步骤.step_key === 'read-response'"
          class="mock-response"
          data-testid="mock-response"
        >
          <el-alert
            type="warning"
            :closable="false"
            show-icon
            title="模拟数据 / 示例返回，不是真实调用结果"
            description="字段结构照抄 DeepSeek 官方 Chat Completions 的非流式示例。本站没有用真实密钥验证过。你自己的终端里打印出来的内容，以当次实际结果为准。"
          />
          <p v-if="模拟返回?.说明" class="mock-note">{{ 模拟返回.说明 }}</p>
          <p v-if="模拟返回?.来源" class="learn-verify">
            结构来源：
            <a :href="模拟返回.来源" target="_blank" rel="noopener noreferrer">{{ 模拟返回.来源 }}</a>
            <span v-if="模拟返回.核对日期">（核对日期 {{ 模拟返回.核对日期 }}）</span>
          </p>
          <pre v-if="模拟返回文本" class="learn-code" data-testid="mock-response-json">{{ 模拟返回文本 }}</pre>
        </section>

        <div v-if="当前步骤.assets?.length" class="learn-images">
          <figure v-for="图片 in 当前步骤.assets" :key="图片.id">
            <img v-if="图片地址[图片.id]" :src="图片地址[图片.id]" :alt="图片.alt_text || '教程图片'">
            <figcaption>{{ 图片.alt_text || "教程图片" }}</figcaption>
          </figure>
        </div>

        <section v-if="相关问题.length" class="learn-faq">
          <h3>相关常见问题</h3>
          <article v-for="问题 in 相关问题" :key="问题.faq_key">
            <strong>{{ 问题.title }}</strong>
            <p>{{ 问题.summary }}</p>
            <div
              v-if="问题.detail_md"
              class="learn-faq-detail markdown-body"
              v-html="问题详细HTML[问题.faq_key] || ''"
            ></div>
            <section v-if="问题.code_text" class="learn-code-wrap" data-testid="faq-code">
              <div class="learn-code-bar">
                <span>相关命令</span>
              </div>
              <el-alert
                v-if="问题.code_is_placeholder"
                type="warning"
                :closable="false"
                show-icon
                title="占位示例，请换成你自己的内容后再执行"
                description="这里不会显示真实密钥。请把占位文字换成你自己的 API Key，并且只放在你自己的电脑上。"
              />
              <pre class="learn-code">{{ 问题.code_text }}</pre>
            </section>
            <div v-if="问题.assets?.length" class="learn-images" data-testid="faq-images">
              <figure v-for="图片 in 问题.assets" :key="图片.id">
                <img v-if="图片地址[图片.id]" :src="图片地址[图片.id]" :alt="图片.alt_text || '常见问题图片'">
                <figcaption>{{ 图片.alt_text || "常见问题图片" }}</figcaption>
              </figure>
            </div>
          </article>
        </section>

        <footer class="learn-actions">
          <el-button :disabled="当前序号 <= 0" @click="切换相邻步骤(-1)">上一步</el-button>
          <el-button
            type="primary"
            data-testid="mark-complete"
            @click="修改进度('completed')"
          >
            标记已完成
          </el-button>
          <el-button data-testid="skip-step" @click="修改进度('skipped')">跳过</el-button>
          <el-button text @click="修改进度('not_started')">标为未开始</el-button>
          <el-button
            :disabled="当前序号 < 0 || 当前序号 >= 步骤列表.length - 1"
            @click="切换相邻步骤(1)"
          >
            下一步
          </el-button>
        </footer>
      </article>
      <el-empty
        v-else
        class="crud-panel"
        description="这篇教程还没有已发布的步骤"
      />
    </section>

    <el-empty v-else-if="!加载中" description="没有找到这篇已发布教程" />
  </div>
</template>

<style scoped>
.learn-reader {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.learn-toc,
.learn-step {
  padding: 20px;
}

.learn-toc-head h2,
.learn-step h2 {
  margin: 0;
  color: #183153;
  font-size: 22px;
  line-height: 1.4;
}

.learn-toc-head p,
.learn-kicker,
.learn-verify {
  color: #6b82a3;
  font-size: 13px;
}

.learn-verify a {
  color: #1e4e86;
  word-break: break-all;
}

.learn-step-link {
  display: flex;
  gap: 10px;
  width: 100%;
  margin-top: 8px;
  padding: 10px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.learn-step-link.is-active {
  border-color: #d5e3fb;
  background: #f4f8ff;
}

.learn-step-index {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #e7eefb;
  color: #2453b8;
  font-size: 13px;
}

.learn-step-copy {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.learn-step-copy strong {
  color: #183153;
  font-size: 14px;
}

.learn-step-head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.learn-key-hint {
  margin: 12px 0;
}

.learn-summary,
.learn-detail {
  color: #314864;
  line-height: 1.8;
  white-space: pre-wrap;
}

.learn-detail {
  margin-top: 8px;
  padding: 14px 16px;
  border-radius: 12px;
  background: #f6f9fd;
}

.markdown-body :deep(img) {
  max-width: 100%;
  border-radius: 12px;
  border: 1px solid #e5ecf6;
}

.markdown-body :deep(p),
.learn-faq-detail {
  margin: 8px 0 0;
}

.learn-code-wrap {
  display: grid;
  gap: 10px;
  margin-top: 16px;
}

.learn-code-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #183153;
  font-weight: 600;
}

.learn-code {
  margin: 0;
  padding: 16px;
  overflow: auto;
  border-radius: 12px;
  background: #183153;
  color: #e7eef8;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
}

.mock-response {
  display: grid;
  gap: 10px;
  margin-top: 16px;
}

.mock-note {
  margin: 0;
  color: #5d7190;
  line-height: 1.7;
}

.learn-images {
  display: grid;
  gap: 12px;
  margin-top: 16px;
}

.learn-images img {
  max-width: 100%;
  border-radius: 12px;
  border: 1px solid #e5ecf6;
}

.learn-images figcaption,
.learn-faq p {
  color: #5d7190;
}

.learn-faq {
  margin-top: 18px;
}

.learn-faq h3 {
  margin: 0 0 8px;
  color: #183153;
  font-size: 16px;
}

.learn-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 20px;
}

@media (max-width: 900px) {
  .learn-reader {
    grid-template-columns: 1fr;
  }
}
</style>
