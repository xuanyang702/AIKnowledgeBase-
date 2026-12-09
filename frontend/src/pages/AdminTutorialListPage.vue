<script setup>
import { onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { 获取管理教程列表, 新建教程 } from "../services/admin-content.service";

const router = useRouter();
const 加载中 = ref(false);
const 教程列表 = ref([]);
const 新建可见 = ref(false);
const 提交中 = ref(false);
const 新建表单 = reactive({
  title: "",
  summary: "",
  target_os: "macos",
});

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

async function 读取列表() {
  加载中.value = true;

  try {
    const 结果 = await 获取管理教程列表();
    教程列表.value = Array.isArray(结果.data) ? 结果.data : [];
  } catch (error) {
    教程列表.value = [];
  } finally {
    加载中.value = false;
  }
}

function 打开编辑(教程) {
  router.push(`/admin/tutorials/${教程.id}/edit`);
}

async function 创建教程() {
  if (!新建表单.title.trim()) {
    return;
  }

  提交中.value = true;

  try {
    const 结果 = await 新建教程({
      title: 新建表单.title.trim(),
      summary: 新建表单.summary.trim(),
      target_os: "macos",
      platform: "deepseek",
    });
    新建可见.value = false;
    新建表单.title = "";
    新建表单.summary = "";
    await router.push(`/admin/tutorials/${结果.data.id}/edit`);
  } catch (error) {
    提交中.value = false;
    return;
  }

  提交中.value = false;
}

onMounted(读取列表);
</script>

<template>
  <div class="crud-page">
    <section class="crud-panel admin-list-head">
      <div>
        <h2 class="crud-page-title">教程管理</h2>
        <p>编写 macOS 教程、步骤和常见问题。已发布内容要先撤回，再改为草稿后才能修改。</p>
      </div>
      <el-button type="primary" @click="新建可见 = true">新建教程</el-button>
    </section>

    <section class="crud-panel admin-list-table">
      <el-table v-loading="加载中" :data="教程列表" empty-text="还没有教程">
        <el-table-column prop="title" label="标题" min-width="240" />
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="状态标签[row.status] || 'info'">
              {{ 状态文案[row.status] || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="target_os" label="系统" width="120" />
        <el-table-column prop="updated_at" label="更新时间" min-width="180" />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button text type="primary" @click="打开编辑(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <el-dialog v-model="新建可见" title="新建教程" width="520px">
      <el-form label-position="top">
        <el-form-item label="标题">
          <el-input v-model="新建表单.title" maxlength="80" placeholder="请输入教程标题" />
        </el-form-item>
        <el-form-item label="简介">
          <el-input v-model="新建表单.summary" type="textarea" :rows="3" maxlength="500" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="新建可见 = false">取消</el-button>
        <el-button type="primary" :loading="提交中" @click="创建教程">保存草稿</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.admin-list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 22px 24px;
}

.admin-list-head p,
.admin-list-table {
  color: #5d7190;
}

.admin-list-table {
  padding: 8px 8px 16px;
}

@media (max-width: 800px) {
  .admin-list-head {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
