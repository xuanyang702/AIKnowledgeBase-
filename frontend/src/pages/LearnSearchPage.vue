<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { 搜索已发布内容 } from "../services/learn.service";

const router = useRouter();
const 关键词 = ref("");
const 搜索中 = ref(false);
const 已搜索 = ref(false);
const 结果列表 = ref([]);
const 提示 = ref("");

const 类型文案 = {
  tutorial_step: "教程步骤",
  faq: "常见问题",
};

async function 执行搜索() {
  const 文本 = 关键词.value.trim();

  if (!文本) {
    已搜索.value = true;
    结果列表.value = [];
    提示.value = "请输入要搜索的内容";
    return;
  }

  搜索中.value = true;

  try {
    const 结果 = await 搜索已发布内容(文本);
    结果列表.value = 结果.data?.list || [];
    已搜索.value = true;
    提示.value = 结果列表.value.length ? "" : "未找到相关内容";
  } catch (error) {
    结果列表.value = [];
    已搜索.value = true;
    提示.value = "";
  } finally {
    搜索中.value = false;
  }
}

function 可以打开结果(结果) {
  return Boolean(结果?.tutorial_key);
}

function 打开结果(结果) {
  if (!可以打开结果(结果)) {
    return;
  }

  router.push({
    path: `/learn/tutorials/${结果.tutorial_key}`,
    query: 结果.step_key ? { step: 结果.step_key } : {},
  });
}
</script>

<template>
  <div class="crud-page" data-testid="learn-search">
    <section class="crud-panel learn-search-panel">
      <h2 class="crud-page-title">学习搜索</h2>
      <p class="learn-search-lead">
        只在已发布的教程步骤和常见问题里查找。没有匹配结果时会提示未找到，不会生成答案。
      </p>
      <div class="learn-search-bar">
        <el-input
          v-model="关键词"
          size="large"
          clearable
          placeholder="输入关键词，例如 curl、终端、API Key"
          data-testid="search-input"
          @keyup.enter="执行搜索"
        />
        <el-button
          type="primary"
          size="large"
          :loading="搜索中"
          data-testid="search-submit"
          @click="执行搜索"
        >
          搜索
        </el-button>
      </div>
    </section>

    <section v-if="已搜索" class="learn-result-list">
      <article
        v-for="(结果, 索引) in 结果列表"
        :key="`${结果.content_type}-${结果.step_key || 结果.faq_key || 索引}`"
        class="crud-panel learn-result"
      >
        <div class="learn-result-top">
          <el-tag :type="结果.content_type === 'faq' ? 'warning' : 'primary'">
            {{ 类型文案[结果.content_type] || "内容" }}
          </el-tag>
          <span v-if="结果.tutorial_title">来自《{{ 结果.tutorial_title }}》</span>
        </div>
        <h3>{{ 结果.title }}</h3>
        <p>{{ 结果.excerpt || "没有摘要" }}</p>
        <el-button
          v-if="可以打开结果(结果)"
          text
          type="primary"
          @click="打开结果(结果)"
        >
          {{ 结果.content_type === "faq" ? "打开所在步骤" : "打开这一步" }}
        </el-button>
      </article>

      <div
        v-if="结果列表.length === 0"
        class="crud-panel learn-empty"
        data-testid="search-empty"
      >
        <h3>{{ 提示 || "未找到相关内容" }}</h3>
      </div>
    </section>
  </div>
</template>

<style scoped>
.learn-search-panel {
  padding: 24px;
}

.learn-search-lead,
.learn-result p,
.learn-empty p,
.learn-result-top span {
  color: #5d7190;
  line-height: 1.7;
}

.learn-search-bar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 12px;
  margin-top: 16px;
}

.learn-result-list {
  display: grid;
  gap: 12px;
}

.learn-result,
.learn-empty {
  padding: 18px 20px;
}

.learn-result-top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.learn-result h3,
.learn-empty h3 {
  margin: 10px 0 6px;
  color: #183153;
}

@media (max-width: 700px) {
  .learn-search-bar {
    grid-template-columns: 1fr;
  }
}
</style>
