<script setup>
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { 获取已发布教程列表 } from "../services/learn.service";

const router = useRouter();
const 加载中 = ref(false);
const 教程列表 = ref([]);

const 系统文案 = {
  macos: "macOS",
};

async function 读取教程() {
  加载中.value = true;

  try {
    const 结果 = await 获取已发布教程列表();
    教程列表.value = Array.isArray(结果.data) ? 结果.data : [];
  } catch (error) {
    教程列表.value = [];
  } finally {
    加载中.value = false;
  }
}

function 打开教程(教程) {
  const 步骤编号 = 教程.progress?.continue_step_key;

  router.push({
    path: `/learn/tutorials/${教程.tutorial_key}`,
    query: 步骤编号 ? { step: 步骤编号 } : {},
  });
}

function 打开搜索() {
  router.push("/learn/search");
}

onMounted(读取教程);
</script>

<template>
  <div class="crud-page" data-testid="learn-home">
    <section class="crud-panel learn-hero">
      <div>
        <p class="learn-kicker">DeepSeek · macOS</p>
        <h2 class="crud-page-title">学习首页</h2>
        <p class="learn-lead">
          跟着步骤，在你自己的 Mac 终端里用 curl 完成第一次 API 调用。进度由你自己标记，系统不会检查电脑上的命令是否已经执行。
        </p>
      </div>
      <el-button type="primary" @click="打开搜索">搜索教程和常见问题</el-button>
    </section>

    <section v-loading="加载中" class="learn-card-list">
      <article
        v-for="教程 in 教程列表"
        :key="教程.tutorial_key"
        class="crud-panel learn-card"
        data-testid="tutorial-card"
      >
        <div class="learn-card-top">
          <el-tag type="info">{{ 系统文案[教程.target_os] || 教程.target_os }}</el-tag>
          <span class="learn-percent">进度 {{ 教程.progress?.percent || 0 }}%</span>
        </div>
        <h3>{{ 教程.title }}</h3>
        <p>{{ 教程.summary }}</p>
        <el-progress
          class="learn-progress"
          :percentage="教程.progress?.percent || 0"
          :stroke-width="8"
          :show-text="false"
          color="#1e4e86"
        />
        <p class="learn-progress-text">
          已完成 {{ 教程.progress?.completed_count || 0 }}
          · 已跳过 {{ 教程.progress?.skipped_count || 0 }}
          · 共 {{ 教程.progress?.total_count || 0 }} 步
        </p>
        <p v-if="教程.progress?.continue_title" class="learn-progress-text">
          上次位置：{{ 教程.progress.continue_title }}
        </p>
        <div class="learn-card-actions">
          <el-button
            type="primary"
            data-testid="continue-learning"
            @click="打开教程(教程)"
          >
            继续学习
          </el-button>
          <el-button @click="打开教程(教程)">查看步骤</el-button>
        </div>
      </article>

      <el-empty
        v-if="!加载中 && 教程列表.length === 0"
        description="还没有已发布的教程"
      />
    </section>
  </div>
</template>

<style scoped>
.learn-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding: 24px;
}

.learn-kicker {
  margin: 0 0 8px;
  color: #5d7ea8;
  font-size: 13px;
  letter-spacing: 0.08em;
}

.learn-lead {
  max-width: 720px;
  margin: 8px 0 0;
  color: #5d7190;
  line-height: 1.8;
}

.learn-card-list {
  display: grid;
  gap: 16px;
}

.learn-card {
  padding: 22px 24px;
}

.learn-card h3 {
  margin: 12px 0 8px;
  color: #183153;
  font-size: 22px;
}

.learn-card p {
  margin: 0 0 14px;
  color: #5d7190;
  line-height: 1.7;
}

.learn-card-top,
.learn-card-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.learn-percent,
.learn-progress-text {
  color: #1e4e86;
  font-size: 13px;
}

.learn-progress-text {
  color: #5d7190;
}

.learn-progress :deep(.el-progress-bar__outer) {
  background-color: #e4eef6;
}

.learn-progress :deep(.el-progress-bar__inner) {
  background-color: #1e4e86;
}

.learn-card-actions {
  margin-top: 16px;
}

@media (max-width: 800px) {
  .learn-hero {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
