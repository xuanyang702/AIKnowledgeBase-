# Cohere API：API 调用步骤草稿

- 平台名称：Cohere Command API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.cohere.com/reference/about
  - https://docs.cohere.com/docs/chat-api
  - https://docs.cohere.com/docs/compatibility-api
  - https://docs.cohere.com/docs/rate-limits

## 1. 调用前准备

- 在 Cohere Dashboard 创建 API Key。
- 确认使用原生 Chat API，还是 OpenAI 兼容接口。
- 选择目标模型。

## 2. 鉴权方式

- 原生 API 与兼容 API 都需要使用 Cohere API Key。
- 常见做法是服务端读取环境变量中的密钥。

## 3. 基础调用信息

- 原生能力：`Chat API`
- 如果使用 OpenAI 兼容方式，文档给出的兼容地址为：
  - `https://api.cohere.ai/compatibility/v1`

## 4. 核心调用步骤

1. 在 Dashboard 创建 API Key。
2. 确认调用原生 Chat API 还是兼容 API。
3. 如果用原生 API，按 Cohere Chat 的消息结构组装请求。
4. 如果用兼容 API，按 OpenAI 风格配置 `base_url` 和 `api_key`。
5. 发送请求并读取模型输出。

## 5. 结果返回与后续处理

- 原生 Chat API 会返回对话结果。
- 兼容 API 则按 OpenAI 风格返回聊天补全结果。
- 多轮对话时，需要持续管理消息历史。

## 6. 常见注意事项

- Cohere 同时支持原生 API 与兼容 API，导入知识库时建议拆成两个知识点。
- Cohere 文档区分 `evaluation keys` 与 `production keys`，免费试用和正式限额不同。
- 迁移 OpenAI 客户端时要注意 `base_url` 和响应结构的具体差异。

## 7. 适合入库的检索问法

- Cohere API 怎么调用
- Cohere Chat API 怎么用
- Cohere OpenAI 兼容接口怎么接
- Cohere API Key 怎么创建
