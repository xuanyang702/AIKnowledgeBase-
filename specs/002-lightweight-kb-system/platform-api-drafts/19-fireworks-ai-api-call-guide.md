# Fireworks AI：API 调用步骤草稿

- 平台名称：Fireworks AI
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.fireworks.ai/getting-started/quickstart
  - https://docs.fireworks.ai/guides/querying-text-models
  - https://docs.fireworks.ai/tools-sdks/openai-compatibility
  - https://docs.fireworks.ai/api-reference/post-chatcompletions

## 1. 调用前准备

- 在 Fireworks 控制台创建 `FIREWORKS_API_KEY`。
- 选择使用原生接口还是 OpenAI 兼容方式。
- 确认目标模型或部署 ID。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer {FIREWORKS_API_KEY}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- Fireworks 推理基础地址：
  - `https://api.fireworks.ai/inference/v1`
- 聊天补全入口：
  - `POST https://api.fireworks.ai/inference/v1/chat/completions`

## 4. 核心调用步骤

1. 在控制台创建并保存 API Key。
2. 将密钥配置为环境变量，例如 `FIREWORKS_API_KEY`。
3. 选择聊天补全能力或其他所需能力。
4. 使用原生 REST 请求，或把 OpenAI 客户端的 `base_url` 指向 `https://api.fireworks.ai/inference/v1`。
5. 向 `chat/completions` 发送请求，并在请求体中传 `model` 和 `messages`。
6. 读取返回结果。

## 5. 结果返回与后续处理

- 文本模型调用通常可以直接读取聊天补全响应。
- 如果使用部署 ID 进行请求，返回结构仍沿用同一 API 形式，但模型标识会换成部署路径。

## 6. 常见注意事项

- Fireworks 文档建议大多数文本场景优先使用 `Chat Completions`，而不是旧式 `Completions`。
- 从 OpenAI 迁移时，关键改动是替换 `base_url` 和 API Key，并确保 `model` 使用 Fireworks 支持的模型或部署标识。
- Fireworks 的 Responses API 与 Chat Completions API 都存在，接入前应先统一选择。

## 7. 适合入库的检索问法

- Fireworks AI API 怎么调用
- Fireworks chat completions 怎么请求
- Fireworks OpenAI 兼容接口怎么接
- FIREWORKS_API_KEY 怎么配置
