# Together AI：API 调用步骤草稿

- 平台名称：Together AI
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.together.ai/docs/quickstart
  - https://docs.together.ai/docs/api-keys-authentication
  - https://docs.together.ai/docs/inference/openai-compatibility
  - https://docs.together.ai/intro

## 1. 调用前准备

- 在 Together AI 控制台创建 `TOGETHER_API_KEY`。
- 确认使用 Together SDK，还是 OpenAI 兼容方式接入。
- 选择目标模型。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer {TOGETHER_API_KEY}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- OpenAI 兼容基础地址：
  - `https://api.together.ai/v1`
- 文档示例常见聊天补全入口：
  - `POST https://api.together.ai/v1/chat/completions`

## 4. 核心调用步骤

1. 创建并保存 API Key。
2. 将密钥配置到环境变量，例如 `TOGETHER_API_KEY`。
3. 选择 Together SDK 或 OpenAI 兼容方式。
4. 如果使用兼容方式，把 `base_url` 配置为 `https://api.together.ai/v1`。
5. 向 `chat/completions` 发送请求，并传入 `model` 与 `messages`。
6. 解析响应中的模型输出。

## 5. 结果返回与后续处理

- Together 支持 OpenAI 风格的聊天补全调用。
- 如果后续需要图像、语音、Embedding 等能力，应切换到对应兼容能力或 Together 原生能力页面。

## 6. 常见注意事项

- Together 的 OpenAI 兼容层覆盖聊天、补全、视觉、图像、语音和 Embedding，但并非所有 OpenAI 能力都完全等价。
- 官方文档明确说明 `Assistants`、`Threads`、`Runs` 等并未通过 `/v1` 全量实现。
- 如果从 OpenAI 客户端迁移，至少要替换 `api_key`、`base_url` 和 `model`。

## 7. 适合入库的检索问法

- Together AI API 怎么调用
- Together OpenAI 兼容接口怎么接
- Together chat completions 怎么用
- TOGETHER_API_KEY 怎么配置
