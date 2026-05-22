import axios from "axios";
import { ElMessage } from "element-plus";
import { 令牌键名, 读取本地存储 } from "../utils/storage";

const 基础请求地址 = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:3000/api";

const http = axios.create({
  baseURL: 基础请求地址,
  timeout: 10000,
});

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
    const 错误消息 = error?.response?.data?.message
      || error?.message
      || "网络异常，请稍后重试";
    ElMessage.error(错误消息);
    return Promise.reject(error);
  },
);

export {
  基础请求地址,
  http,
};
