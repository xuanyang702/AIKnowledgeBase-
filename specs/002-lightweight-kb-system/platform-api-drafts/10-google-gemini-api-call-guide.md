# Google Gemini API：API 调用步骤草稿

- 平台名称：Google Gemini AI Studio
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://ai.google.dev/gemini-api/docs/get-started
  - https://ai.google.dev/api
  - https://ai.google.dev/gemini-api/docs/api-key

## 1. 调用前准备

- 在 Google AI Studio 创建 Gemini API Key。
- 确认使用 `Interactions API` 或 `generateContent` 风格接口。
- 选择目标模型，例如 `gemini-3.5-flash`。

## 2. 鉴权方式

- 通过 API Key 鉴权。
- 常见请求头：
  - `x-goog-api-key: {GEMINI_API_KEY}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- 当前文档示例常见入口：
  - `POST https://generativelanguage.googleapis.com/v1beta/interactions`

## 4. 核心调用步骤

1. 在 AI Studio 创建并复制 API Key。
2. 选择 Gemini 模型。
3. 向 Gemini API 的 REST 入口发送 `POST` 请求。
4. 在 Header 中放入 `x-goog-api-key`。
5. 在请求体中传入 `model` 和 `input`。
6. 读取响应中的模型输出。

## 5. 结果返回与后续处理

- 正常调用会直接返回模型响应。
- 若做多轮对话或更复杂上下文编排，需要在业务端自行维护上下文。

## 6. 常见注意事项

- Google Gemini 文档存在不同 API 风格页面，接入前要先统一你使用的版本。
- `x-goog-api-key` 是核心鉴权头，不是 Bearer 方式。
- 接口路径和字段名应以当前所选 API 版本文档为准。

## 7. 适合入库的检索问法

- Gemini API 怎么调用
- Google AI Studio API Key 怎么用
- Gemini x-goog-api-key 怎么传
- Gemini interactions API 怎么请求
