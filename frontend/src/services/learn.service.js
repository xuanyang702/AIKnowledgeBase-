import axios from "axios";
import { http, 基础请求地址 } from "./http";
import { 令牌键名, 读取本地存储 } from "../utils/storage";

function 获取已发布教程列表() {
  return http.get("/learn/tutorials");
}

function 获取已发布教程详情(tutorialKey) {
  return http.get(`/learn/tutorials/${tutorialKey}`);
}

function 记住学习位置(tutorialKey, stepKey) {
  return http.put(`/learn/tutorials/${tutorialKey}/position`, {
    step_key: stepKey,
  });
}

function 更新学习进度(tutorialKey, stepKey, status) {
  return http.put(`/learn/tutorials/${tutorialKey}/steps/${stepKey}/progress`, {
    status,
  });
}

function 搜索已发布内容(keyword) {
  return http.post("/learn/search", { keyword });
}

function 获取模拟首次返回() {
  return http.get("/learn/mock/deepseek-first-response");
}

async function 读取学习图片(assetId) {
  const token = 读取本地存储(令牌键名, "");
  const 响应 = await axios.get(`${基础请求地址}/learn/assets/${assetId}`, {
    responseType: "blob",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  return URL.createObjectURL(响应.data);
}

export {
  获取已发布教程列表,
  获取已发布教程详情,
  记住学习位置,
  更新学习进度,
  搜索已发布内容,
  获取模拟首次返回,
  读取学习图片,
};
