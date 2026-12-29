<script setup>
import { computed, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { 注册请求 } from "../services/auth.service";
import { 最小密码长度, 校验新密码 } from "../utils/password-policy";

const router = useRouter();
const 表单实例 = ref(null);
const 提交中 = ref(false);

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
      validator(rule, value, callback) {
        void rule;
        const 错误 = 校验新密码(value);
        if (错误) {
          callback(new Error(错误));
          return;
        }
        callback();
      },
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
      || "注册失败";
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
            AI API 入门平台
          </p>
          <h1 class="mt-3 text-[2rem] font-semibold text-[#1f3b63]">
            注册账号
          </h1>
          <p class="mt-3 text-sm leading-7 text-[#6f88aa]">
            创建新账号后即可进入学习首页，按步骤完成第一次 API 调用。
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
            />
          </el-form-item>

          <el-form-item label="密码" prop="password">
            <el-input
              v-model="表单数据.password"
              type="password"
              show-password
              :placeholder="`至少 ${最小密码长度} 位`"
            />
          </el-form-item>

          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input
              v-model="表单数据.confirmPassword"
              type="password"
              show-password
              placeholder="请再次输入密码"
              @keyup.enter="执行注册"
            />
          </el-form-item>

          <el-form-item class="!mb-2 !mt-6">
            <el-button
              type="primary"
              class="!h-11 !w-full !rounded-xl"
              :loading="提交中"
              :disabled="提交中"
              @click="执行注册"
            >
              完成注册
            </el-button>
          </el-form-item>
        </el-form>

        <div class="mt-6 flex items-center justify-center text-sm text-[#6f88aa]">
          <span>已经有账号？</span>
          <RouterLink to="/login" class="ml-2 font-semibold text-[#1e4e86]">
            去登录
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
