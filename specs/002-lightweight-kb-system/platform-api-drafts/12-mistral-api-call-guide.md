# Mistral AI：API 调用步骤草稿

- 平台名称：Mistral AI Forge / Studio API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.mistral.ai/getting-started/quickstarts/studio/activate-and-generate-api-key
  - https://docs.mistral.ai/studio-api/conversations/chat-completion

## 1. 调用前准备

- 在 Mistral Studio 生成 `MISTRAL_API_KEY`。
- 选择用于测试或正式调用的模型，例如 `mistral-small-latest`。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer {MISTRAL_API_KEY}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- 典型入口：
  - `POST https://api.mistral.ai/v1/chat/completions`

## 4. 核心调用步骤

1. 在 Studio 中创建 API Key 并立即保存。
2. 选择一个聊天模型。
3. 向 `/v1/chat/completions` 发送 `POST` 请求。
4. 在请求体中传入 `model` 和 `messages`。
5. 读取响应中的 `assistant` 消息内容。

## 5. 结果返回与后续处理

- 非流式模式下通常直接返回完整结果。
- 如需流式输出、函数调用或多模态能力，应继续参考对应子文档扩展调用方式。

## 6. 常见注意事项

- Mistral 文档明确提示，API Key 明文只会显示一次。
- Chat Completions 响应中的内容不一定总是单一字符串，也可能是带不同内容块的列表。
- 接入前要确认所选模型是否支持你需要的能力，例如视觉或工具调用。

## 7. 适合入库的检索问法

- Mistral API 怎么调用
- Mistral chat completions 怎么请求
- MISTRAL_API_KEY 怎么配置
- Mistral 模型消息格式怎么传
