<script setup>
import { computed, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { ArrowRight, Lock, User } from "@element-plus/icons-vue";
import { 注册请求 } from "../services/auth.service";

const router = useRouter();
const 表单实例 = ref(null);
const 提交中 = ref(false);

// 注册表单仅维护当前页面所需字段。
const 表单数据 = reactive({
  username: "",
  password: "",
  confirmPassword: "",
});

const 两次密码是否一致 = computed(() => {
  return 表单数据.password === 表单数据.confirmPassword;
});

function 校验确认密码(rule, value, callback) {
  void rule;

  if (!value) {
    callback(new Error("请再次输入密码"));
    return;
  }

  if (!两次密码是否一致.value) {
    callback(new Error("两次输入的密码不一致"));
    return;
  }

  callback();
}

// 注册表单规则包含必填与两次密码一致性校验。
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
  confirmPassword: [
    {
      validator: 校验确认密码,
      trigger: "blur",
    },
  ],
};

async function 执行注册() {
  if (!表单实例.value || 提交中.value) {
    return;
  }

  const 校验结果 = await 表单实例.value.validate().catch(() => false);

  if (!校验结果) {
    return;
  }

  提交中.value = true;

  try {
    const 响应结果 = await 注册请求({
      username: 表单数据.username,
      password: 表单数据.password,
      display_name: 表单数据.username,
    });

    ElMessage.success(响应结果.message || "注册成功");
    await router.push("/login");
  } catch (error) {
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "注册失败，请稍后重试";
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
      <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.22),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(6,182,212,0.2),_transparent_32%)]" />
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
            统一承载平台知识内容、检索能力与角色权限体系，
            为技术支持场景提供稳定、清晰、可持续维护的知识协作入口。
          </p>
        </div>

        <div class="mt-10 grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
          <article class="rounded-[1.5rem] border border-white/10 bg-white/8 p-5 backdrop-blur-sm">
            <p class="text-sm font-semibold">统一知识入口</p>
            <p class="mt-2 text-xs leading-6 text-slate-300">
              统一沉淀接口说明、知识片段与常见排障经验，减少信息分散。
            </p>
          </article>
          <article class="rounded-[1.5rem] border border-white/10 bg-white/8 p-5 backdrop-blur-sm">
            <p class="text-sm font-semibold">混合检索</p>
            <p class="mt-2 text-xs leading-6 text-slate-300">
              同时支持术语精确命中与语义召回，提升问题定位与知识获取效率。
            </p>
          </article>
          <article class="rounded-[1.5rem] border border-white/10 bg-white/8 p-5 backdrop-blur-sm">
            <p class="text-sm font-semibold">分级角色权限</p>
            <p class="mt-2 text-xs leading-6 text-slate-300">
              基于不同身份执行访问控制与能力隔离，保证系统使用边界清晰可控。
            </p>
          </article>
        </div>
      </div>
    </div>

    <div class="flex items-center bg-white/88 px-6 py-8 sm:px-10 lg:px-12 lg:py-14">
      <div class="w-full">
        <div class="mb-8">
          <p class="text-sm font-medium tracking-[0.22em] text-slate-400">
            SIGN UP
          </p>
          <h2 class="mt-3 text-3xl font-semibold text-slate-900 lg:text-[2.4rem]">
            创建账号
          </h2>
          <p class="mt-3 text-sm leading-6 text-slate-500">
            填写基础账号信息，完成 AI 知识库系统注册。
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
              class="register-input"
            />
          </el-form-item>

          <el-form-item
            label="密码"
            prop="password"
            class="!mb-5"
          >
            <el-input
              v-model="表单数据.password"
              type="password"
              placeholder="请输入密码"
              :prefix-icon="Lock"
              show-password
              class="register-input"
            />
          </el-form-item>

          <el-form-item
            label="确认密码"
            prop="confirmPassword"
            class="!mb-4"
          >
            <el-input
              v-model="表单数据.confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              :prefix-icon="Lock"
              show-password
              class="register-input"
              @keyup.enter="执行注册"
            />
          </el-form-item>

          <el-form-item class="!mb-1 !mt-6">
            <el-button
              type="primary"
              class="!h-12 !w-full !rounded-xl !border-0 !bg-slate-950 !text-base !font-semibold !shadow-[0_18px_30px_rgba(15,23,42,0.18)] hover:!bg-slate-800"
              :loading="提交中"
              :disabled="提交中"
              @click="执行注册"
            >
              <span>立即注册</span>
              <el-icon class="ml-2">
                <ArrowRight />
              </el-icon>
            </el-button>
          </el-form-item>
        </el-form>

        <div class="mt-6 flex items-center justify-center text-sm text-slate-500">
          <span>已经有账号？</span>
          <RouterLink
            to="/login"
            class="ml-2 font-semibold text-sky-600 transition hover:text-sky-500"
          >
            返回登录
          </RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
:deep(.register-input .el-input__wrapper) {
  border-radius: 0.95rem;
  box-shadow: 0 0 0 1px rgba(148, 163, 184, 0.22) inset;
  min-height: 3rem;
}

:deep(.register-input .el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px rgba(16, 185, 129, 0.72) inset;
}
</style>
