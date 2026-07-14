# xAI API：API 调用步骤草稿

- 平台名称：xAI API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.x.ai/developers/quickstart
  - https://docs.x.ai/developers/rest-api-reference
  - https://docs.x.ai/developers/model-capabilities/legacy/chat-completions
  - https://docs.x.ai/developers/model-capabilities/text/comparison

## 1. 调用前准备

- 在 xAI Console 创建 `XAI_API_KEY`。
- 确认使用 `Responses API` 还是旧版 `Chat Completions API`。
- 选择目标模型，例如 `grok-build-0.1` 或其他当前可用模型。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer {XAI_API_KEY}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- Inference API 基础地址：`https://api.x.ai`
- 官方 quickstart 当前推荐入口：
  - `POST https://api.x.ai/v1/responses`
- 旧版聊天补全入口：
  - `POST https://api.x.ai/v1/chat/completions`

## 4. 核心调用步骤

1. 在 Console 中创建并保存 API Key。
2. 优先选择 `Responses API` 作为新接入入口。
3. 向 `/v1/responses` 发送 `POST` 请求。
4. 在请求体中至少传入 `model` 和 `input`。
5. 如果使用 OpenAI 客户端兼容方式，将 `base_url` 指向 `https://api.x.ai/v1`。
6. 读取响应结果；如需继续对话，可使用 `previous_response_id`。

## 5. 结果返回与后续处理

- `Responses API` 支持通过 `previous_response_id` 延续对话，不需要每次手动重发完整历史。
- 如果仍在使用 `Chat Completions API`，则通常需要在后续请求中继续携带完整历史消息。

## 6. 常见注意事项

- xAI 官方文档明确说明，`Responses API` 是推荐方式，`Chat Completions API` 属于旧式接口。
- 如果从旧接口迁移到 `Responses API`，需要同步调整字段，例如 `messages -> input`、`max_tokens -> max_output_tokens`。
- 调用前应先确认当前模型和接口版本，避免沿用旧示例。

## 7. 适合入库的检索问法

- xAI API 怎么调用
- xAI Responses API 怎么用
- xAI Chat Completions 怎么调用
- xAI API Key 怎么放请求头
