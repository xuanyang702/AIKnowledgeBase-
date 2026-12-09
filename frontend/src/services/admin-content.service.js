import axios from "axios";
import { http, 基础请求地址 } from "./http";
import { 令牌键名, 读取本地存储 } from "../utils/storage";

function 获取管理教程列表() {
  return http.get("/admin/tutorials");
}

function 新建教程(payload) {
  return http.post("/admin/tutorials", payload);
}

function 获取管理教程详情(id) {
  return http.get(`/admin/tutorials/${id}`);
}

function 保存教程(id, payload) {
  return http.put(`/admin/tutorials/${id}`, payload);
}

function 发布教程(id) {
  return http.post(`/admin/tutorials/${id}/publish`);
}

function 撤回教程(id) {
  return http.post(`/admin/tutorials/${id}/withdraw`);
}

function 教程改为草稿(id) {
  return http.post(`/admin/tutorials/${id}/to-draft`);
}

function 新建步骤(tutorialId, payload) {
  return http.post(`/admin/tutorials/${tutorialId}/steps`, payload);
}

function 保存步骤(stepId, payload) {
  return http.put(`/admin/steps/${stepId}`, payload);
}

function 发布步骤(stepId) {
  return http.post(`/admin/steps/${stepId}/publish`);
}

function 撤回步骤(stepId) {
  return http.post(`/admin/steps/${stepId}/withdraw`);
}

function 步骤改为草稿(stepId) {
  return http.post(`/admin/steps/${stepId}/to-draft`);
}

function 删除步骤(stepId) {
  return http.delete(`/admin/steps/${stepId}`);
}

function 调整步骤顺序(tutorialId, stepIds) {
  return http.put(`/admin/tutorials/${tutorialId}/steps/order`, {
    step_ids: stepIds,
  });
}

function 新建常见问题(payload) {
  return http.post("/admin/faqs", payload);
}

function 保存常见问题(faqId, payload) {
  return http.put(`/admin/faqs/${faqId}`, payload);
}

function 发布常见问题(faqId) {
  return http.post(`/admin/faqs/${faqId}/publish`);
}

function 撤回常见问题(faqId) {
  return http.post(`/admin/faqs/${faqId}/withdraw`);
}

function 常见问题改为草稿(faqId) {
  return http.post(`/admin/faqs/${faqId}/to-draft`);
}

function 获取原始资料对照(keyword = "") {
  return http.get("/admin/source-documents", {
    params: { keyword },
  });
}

function 上传教程图片(formData) {
  return http.post("/admin/assets", formData);
}

function 删除教程图片(assetId) {
  return http.delete(`/admin/assets/${assetId}`);
}

async function 读取管理图片(assetId) {
  const token = 读取本地存储(令牌键名, "");
  const 响应 = await axios.get(`${基础请求地址}/admin/assets/${assetId}`, {
    responseType: "blob",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  return URL.createObjectURL(响应.data);
}

export {
  获取管理教程列表,
  新建教程,
  获取管理教程详情,
  保存教程,
  发布教程,
  撤回教程,
  教程改为草稿,
  新建步骤,
  保存步骤,
  发布步骤,
  撤回步骤,
  步骤改为草稿,
  删除步骤,
  调整步骤顺序,
  新建常见问题,
  保存常见问题,
  发布常见问题,
  撤回常见问题,
  常见问题改为草稿,
  获取原始资料对照,
  上传教程图片,
  删除教程图片,
  读取管理图片,
};
