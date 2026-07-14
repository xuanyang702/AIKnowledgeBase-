# 智谱 AI：API 调用步骤草稿

- 平台名称：智谱 AI 开放平台
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.bigmodel.cn/cn/api/introduction
  - https://docs.bigmodel.cn/cn/guide/develop/http/introduction

## 1. 调用前准备

- 先创建智谱开放平台的 `API Key`。
- 确认调用的模型与接口能力，例如对话补全。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer {YOUR_API_KEY}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- 对话补全常见接口：
  - `https://open.bigmodel.cn/api/paas/v4/chat/completions`

## 4. 核心调用步骤

1. 获取 `API Key`。
2. 向 `chat/completions` 接口发起 `POST` 请求。
3. 在 Header 中设置 Bearer 鉴权。
4. 在请求体中传入 `model` 和 `messages`。
5. 如果需要流式输出，按流式模式处理。
6. 从响应中提取生成内容。

## 5. 结果返回与后续处理

- 普通模式下可直接读取响应结果。
- 流式模式下需要按事件流逐步消费输出。
- 多轮对话时要继续携带历史消息。

## 6. 常见注意事项

- 智谱文档同时提供普通响应和流式响应示例，入库时可拆成两个知识片段。
- 服务端要保管密钥，不应把 API Key 暴露到前端。
- 调用前需确认当前可用模型名，避免模型版本变更导致请求失败。

## 7. 适合入库的检索问法

- 智谱 API 怎么调用
- GLM chat completions 怎么调用
- 智谱 API Key 怎么放请求头
- 智谱流式输出怎么接
