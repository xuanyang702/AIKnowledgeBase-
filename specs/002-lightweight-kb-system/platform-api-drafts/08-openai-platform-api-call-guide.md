# OpenAI Platform：API 调用步骤草稿

- 平台名称：OpenAI Platform
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developers.openai.com/api/docs/quickstart
  - https://developers.openai.com/api/docs
  - https://developers.openai.com/api/reference/overview/

## 1. 调用前准备

- 在 OpenAI Platform 创建 `API Key`。
- 确认使用 `Responses API` 还是其他接口。
- 选择目标模型。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer {OPENAI_API_KEY}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- 官方 quickstart 推荐的核心入口：
  - `POST https://api.openai.com/v1/responses`

## 4. 核心调用步骤

1. 创建并保存 `OPENAI_API_KEY`。
2. 在服务端使用 Bearer 方式附带密钥。
3. 向 `/v1/responses` 发送 `POST` 请求。
4. 在请求体中至少传入 `model` 和 `input`。
5. 接收响应并提取输出内容。
6. 如果需要文件、图像、结构化输出或工具调用，再按对应能力扩展请求体。

## 5. 结果返回与后续处理

- 响应对象中会包含输出内容，可按文本、结构化内容或多模态内容进一步处理。
- 如果业务侧需要保存上下文，应自行维护会话历史或调用链路。

## 6. 常见注意事项

- 不应在前端直接暴露 API Key。
- OpenAI 近年的推荐入口是 `Responses API`，不是所有新接入都优先使用旧式接口。
- 模型名会调整，接入前应以当前官方文档为准。

## 7. 适合入库的检索问法

- OpenAI API 怎么调用
- OpenAI Responses API 怎么用
- OpenAI API Key 怎么放请求头
- OpenAI /v1/responses 怎么请求
