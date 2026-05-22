<script setup>
import { reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { ArrowRight, Lock, User } from "@element-plus/icons-vue";
import { 登录请求 } from "../services/auth.service";
import { useUserStore } from "../stores/user.store";

const router = useRouter();
const route = useRoute();
const 用户状态仓库 = useUserStore();
const 表单实例 = ref(null);
const 提交中 = ref(false);

// 登录表单数据，仅收集账号与密码。
const 表单数据 = reactive({
  username: "",
  password: "",
});

// 表单规则仅保留当前阶段所需的必填校验。
const 表单校验规则 = {
  username: [
    {
      required: true,
      message: "请输入用户名",
      trigger: "blur",
    },
  ],
  password: [
    {
      required: true,
      message: "请输入密码",
      trigger: "blur",
    },
  ],
};

async function 执行登录() {
  if (!表单实例.value || 提交中.value) {
    return;
  }

  const 校验结果 = await 表单实例.value.validate().catch(() => false);

  if (!校验结果) {
    return;
  }

  提交中.value = true;

  try {
    const 响应结果 = await 登录请求({
      username: 表单数据.username,
      password: 表单数据.password,
    });
    const token = 响应结果.data?.token || "";
    const user = 响应结果.data?.user || null;
    const roles = Array.isArray(user?.roles) ? user.roles : [];

    用户状态仓库.设置登录状态({
      新令牌: token,
      新用户信息: user,
      新角色列表: roles,
    });

    ElMessage.success(响应结果.message || "登录成功");

    const 回跳地址 = typeof route.query.redirect === "string"
      ? route.query.redirect
      : "/";

    await router.push(回跳地址);
  } catch (error) {
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "登录失败，请稍后重试";
    ElMessage.error(错误消息);
  } finally {
    提交中.value = false;
  }
}
</script>

<template>
  <section
    class="grid w-full max-w-7xl gap-0 overflow-hidden rounded-[2rem] border border-white/70 bg-white/90 shadow-[0_32px_80px_rgba(15,23,42,0.12)] backdrop-blur xl:grid-cols-[1.08fr_0.92fr]"
  >
    <div
      class="relative overflow-hidden bg-slate-950 px-8 py-10 text-white sm:px-10 lg:px-12 lg:py-14"
    >
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.24),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.18),_transparent_30%)]" />
      <div class="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.14)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.14)_1px,transparent_1px)] [background-size:26px_26px]" />
      <div class="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/8 to-transparent" />

      <div class="relative z-10 flex h-full flex-col justify-between">
        <div>
          <span class="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-1 text-[11px] tracking-[0.28em] text-slate-200">
            AI OPEN PLATFORM
          </span>
          <h1 class="mt-6 max-w-xl text-3xl font-semibold leading-tight sm:text-4xl lg:text-[2.75rem]">
            AI知识库技术支持系统
          </h1>
          <p class="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
            聚焦 AI 开放平台技术支持场景，统一沉淀文档、排障经验与检索结果，
            为维护人员和使用者提供清晰、稳定、可追踪的知识入口。
          </p>
        </div>

        <div class="mt-10 grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
          <article class="rounded-[1.5rem] border border-white/10 bg-white/8 p-5 backdrop-blur-sm">
            <p class="text-sm font-semibold">统一知识入口</p>
            <p class="mt-2 text-xs leading-6 text-slate-300">
              聚合常见问题、接口说明与知识片段，降低口径分散带来的沟通成本。
            </p>
          </article>
          <article class="rounded-[1.5rem] border border-white/10 bg-white/8 p-5 backdrop-blur-sm">
            <p class="text-sm font-semibold">混合检索</p>
            <p class="mt-2 text-xs leading-6 text-slate-300">
              结合全文与向量检索能力，兼顾术语精确命中与语义召回效果。
            </p>
          </article>
          <article class="rounded-[1.5rem] border border-white/10 bg-white/8 p-5 backdrop-blur-sm">
            <p class="text-sm font-semibold">分级角色权限</p>
            <p class="mt-2 text-xs leading-6 text-slate-300">
              基于管理员、维护人员、普通用户三类角色执行统一访问控制。
            </p>
          </article>
        </div>
      </div>
    </div>

    <div class="flex items-center bg-white/88 px-6 py-8 sm:px-10 lg:px-12 lg:py-14">
      <div class="w-full">
        <div class="mb-8">
          <p class="text-sm font-medium tracking-[0.22em] text-slate-400">
            SIGN IN
          </p>
          <h2 class="mt-3 text-3xl font-semibold text-slate-900 lg:text-[2.4rem]">
            登录系统
          </h2>
          <p class="mt-3 text-sm leading-6 text-slate-500">
            请输入账号与密码，进入 AI 知识库工作台。
          </p>
        </div>

        <el-form
          ref="表单实例"
          :model="表单数据"
          :rules="表单校验规则"
          label-position="top"
          size="large"
          class="rounded-[1.75rem] border border-slate-200/80 bg-slate-50/80 p-5 shadow-inner shadow-white sm:p-6"
        >
          <el-form-item
            label="用户名"
            prop="username"
            class="!mb-5"
          >
            <el-input
              v-model="表单数据.username"
              placeholder="请输入用户名"
              :prefix-icon="User"
              clearable
              class="login-input"
            />
          </el-form-item>

          <el-form-item
            label="密码"
            prop="password"
            class="!mb-4"
          >
            <el-input
              v-model="表单数据.password"
              type="password"
              placeholder="请输入密码"
              :prefix-icon="Lock"
              show-password
              class="login-input"
              @keyup.enter="执行登录"
            />
          </el-form-item>

          <el-form-item class="!mb-1 !mt-6">
            <el-button
              type="primary"
              class="!h-12 !w-full !rounded-xl !border-0 !bg-slate-950 !text-base !font-semibold !shadow-[0_18px_30px_rgba(15,23,42,0.18)] hover:!bg-slate-800"
              :loading="提交中"
              :disabled="提交中"
              @click="执行登录"
            >
              <span>立即登录</span>
              <el-icon class="ml-2">
                <ArrowRight />
              </el-icon>
            </el-button>
          </el-form-item>
        </el-form>

        <div class="mt-6 flex items-center justify-center text-sm text-slate-500">
          <span>还没有账号？</span>
          <RouterLink
            to="/register"
            class="ml-2 font-semibold text-sky-600 transition hover:text-sky-500"
          >
            前往注册
          </RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
:deep(.login-input .el-input__wrapper) {
  border-radius: 0.95rem;
  box-shadow: 0 0 0 1px rgba(148, 163, 184, 0.22) inset;
  min-height: 3rem;
}

:deep(.login-input .el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px rgba(14, 165, 233, 0.72) inset;
}
</style>
