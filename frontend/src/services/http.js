import axios from "axios";
import { ElMessage } from "element-plus";
import {
  令牌键名,
  用户信息键名,
  角色列表键名,
  读取本地存储,
  删除本地存储,
} from "../utils/storage";

const 基础请求地址 = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:3000/api";

const http = axios.create({
  baseURL: 基础请求地址,
  timeout: 60000,
});

let 正在跳转登录 = false;

function 清理失效登录状态() {
  删除本地存储(令牌键名);
  删除本地存储(用户信息键名);
  删除本地存储(角色列表键名);
}

function 处理身份失效(error) {
  if (error?.response?.status !== 401) {
    return;
  }

  清理失效登录状态();

  if (
    typeof window !== "undefined"
    && !window.location.pathname.startsWith("/login")
    && !正在跳转登录
  ) {
    正在跳转登录 = true;
    const redirect = `${window.location.pathname}${window.location.search}`;
    window.location.assign(`/login?redirect=${encodeURIComponent(redirect)}`);
  }
}

function 获取网络错误消息(error) {
  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT" || /timeout/i.test(error?.message || "")) {
    return "请求超时，向量模型可能正在加载，请稍后重试";
  }

  if (error?.code === "ERR_NETWORK" || error?.message === "Network Error") {
    return "无法连接后端服务，请确认后端服务已经启动";
  }

  return error?.response?.data?.message || "网络异常，请稍后重试";
}

// 统一追加 JWT 访问令牌。
http.interceptors.request.use(
  (config) => {
    const token = 读取本地存储(令牌键名, "");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// 统一适配后端 { code, data, message } 返回格式。
http.interceptors.response.use(
  (response) => {
    const 响应体 = response.data;

    if (响应体?.code >= 200 && 响应体?.code < 300) {
      return 响应体;
    }

    const 错误消息 = 响应体?.message || "请求失败，请稍后重试";
    ElMessage.error(错误消息);
    return Promise.reject(new Error(错误消息));
  },
  (error) => {
    处理身份失效(error);
    const 错误消息 = 获取网络错误消息(error);
    error.message = 错误消息;
    ElMessage.error(错误消息);
    return Promise.reject(error);
  },
);

export {
  基础请求地址,
  http,
};
