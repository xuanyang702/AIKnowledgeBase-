<script setup>
import { reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { 登录请求 } from "../services/auth.service";
import { useUserStore } from "../stores/user.store";
import { 登录后的路径 } from "../utils/home-path";

const router = useRouter();
const route = useRoute();
const 用户状态仓库 = useUserStore();
const 表单实例 = ref(null);
const 提交中 = ref(false);

const 表单数据 = reactive({
  username: "",
  password: "",
});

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
      : "";

    await router.push(登录后的路径(roles, 回跳地址));
  } catch (error) {
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "登录失败";
    ElMessage.error(错误消息);
  } finally {
    提交中.value = false;
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-6 py-10">
    <section class="w-full max-w-[440px]">
      <div class="crud-panel overflow-hidden px-8 py-8 sm:px-10">
        <div class="mb-8 text-center">
          <p class="text-sm font-medium tracking-[0.18em] text-[#6b86aa]">
            AI KNOWLEDGE BASE
          </p>
          <h1 class="mt-3 text-[2rem] font-semibold text-[#1f3b63]">
            登录系统
          </h1>
          <p class="mt-3 text-sm leading-7 text-[#6f88aa]">
            登录后进入 DeepSeek macOS 入门教程。管理员会进入教程管理。
          </p>
        </div>

        <el-form
          ref="表单实例"
          :model="表单数据"
          :rules="表单校验规则"
          label-position="top"
          size="large"
        >
          <el-form-item label="用户名" prop="username">
            <el-input
              v-model="表单数据.username"
              clearable
              placeholder="请输入用户名"
              @keyup.enter="执行登录"
            />
          </el-form-item>

          <el-form-item label="密码" prop="password">
            <el-input
              v-model="表单数据.password"
              type="password"
              show-password
              placeholder="请输入密码"
              @keyup.enter="执行登录"
            />
          </el-form-item>

          <el-form-item class="!mb-2 !mt-6">
            <el-button
              type="primary"
              class="!h-11 !w-full !rounded-xl"
              :loading="提交中"
              :disabled="提交中"
              @click="执行登录"
            >
              登录
            </el-button>
          </el-form-item>
        </el-form>

        <div class="mt-6 flex items-center justify-center text-sm text-[#6f88aa]">
          <span>还没有账号？</span>
          <RouterLink to="/register" class="ml-2 font-semibold text-[#3b82f6]">
            去注册一个
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
