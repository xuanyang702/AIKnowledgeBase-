import { computed, ref } from "vue";
import { defineStore } from "pinia";
import {
  令牌键名,
  用户信息键名,
  角色列表键名,
  读取本地存储,
  写入本地存储,
  删除本地存储,
} from "../utils/storage";

export const useUserStore = defineStore("用户状态", () => {
  const token = ref(读取本地存储(令牌键名, ""));
  const 用户信息 = ref(读取本地存储(用户信息键名, null));
  const 角色列表 = ref(读取本地存储(角色列表键名, []));

  const 已登录 = computed(() => Boolean(token.value));

  function 设置登录状态({ 新令牌, 新用户信息, 新角色列表 }) {
    token.value = 新令牌 || "";
    用户信息.value = 新用户信息 || null;
    角色列表.value = Array.isArray(新角色列表) ? 新角色列表 : [];

    写入本地存储(令牌键名, token.value);
    写入本地存储(用户信息键名, 用户信息.value);
    写入本地存储(角色列表键名, 角色列表.value);
  }

  function 清空登录状态() {
    token.value = "";
    用户信息.value = null;
    角色列表.value = [];

    删除本地存储(令牌键名);
    删除本地存储(用户信息键名);
    删除本地存储(角色列表键名);
  }

  return {
    token,
    用户信息,
    角色列表,
    已登录,
    设置登录状态,
    清空登录状态,
  };
});
