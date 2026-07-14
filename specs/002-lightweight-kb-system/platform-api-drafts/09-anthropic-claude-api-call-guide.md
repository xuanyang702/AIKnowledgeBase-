# Anthropic Claude：API 调用步骤草稿

- 平台名称：Anthropic Claude Console
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.anthropic.com/en/docs/get-started
  - https://docs.anthropic.com/en/api/messages
  - https://docs.anthropic.com/en/api/errors

## 1. 调用前准备

- 在 Anthropic Console 创建 `API Key`。
- 确认使用的是 Claude API 的 `Messages API`。
- 选择目标模型。

## 2. 鉴权方式

- 使用请求头携带 API Key。
- 常见请求头：
  - `x-api-key: {ANTHROPIC_API_KEY}`
  - `anthropic-version: 2023-06-01`
  - `content-type: application/json`

## 3. 基础调用信息

- 核心入口：`POST https://api.anthropic.com/v1/messages`

## 4. 核心调用步骤

1. 在 Console 中创建并保存 API Key。
2. 选择要调用的 Claude 模型。
3. 向 `/v1/messages` 发送 `POST` 请求。
4. 在 Header 中加入 `x-api-key`、`anthropic-version` 和 `content-type`。
5. 在请求体中传入 `model`、`max_tokens` 和 `messages`。
6. 从响应中读取模型返回内容。

## 5. 结果返回与后续处理

- 正常响应会返回消息对象和内容块。
- 如果要持续对话，需要在后续请求里继续传历史消息。
- 发生异常时，可结合 `request-id` 和错误对象排查问题。

## 6. 常见注意事项

- Anthropic 使用 `x-api-key`，不是通用的 Bearer 鉴权写法。
- `anthropic-version` 是必需请求头之一。
- 错误响应里通常会给出标准 HTTP 状态码和结构化错误对象。

## 7. 适合入库的检索问法

- Claude API 怎么调用
- Anthropic Messages API 怎么用
- Claude API key 怎么放请求头
- Anthropic /v1/messages 怎么请求
