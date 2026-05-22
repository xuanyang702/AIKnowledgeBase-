<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";

const 当前路由 = useRoute();

// 登录与注册页采用居中容器，其余页面采用基础内容区布局。
const 是否为认证页面 = computed(() => {
  return ["登录页", "注册页"].includes(当前路由.meta?.title);
});
</script>

<template>
  <div class="min-h-screen bg-slate-100 text-slate-900">
    <main
      v-if="是否为认证页面"
      class="mx-auto flex min-h-screen w-full max-w-7xl items-center justify-center px-6 py-10"
    >
      <RouterView />
    </main>
    <main
      v-else
      class="mx-auto min-h-screen w-full max-w-7xl px-6 py-8"
    >
      <RouterView />
    </main>
  </div>
</template>
