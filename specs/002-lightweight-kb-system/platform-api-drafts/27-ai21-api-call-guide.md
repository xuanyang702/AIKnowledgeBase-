# AI21 Labs API：API 调用步骤草稿

- 平台名称：AI21 Labs API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.ai21.com/reference/introduction
  - https://docs.ai21.com/reference/authentication
  - https://docs.ai21.com/reference/jamba-1-6-api-ref
  - https://docs.ai21.com/docs/sdk

## 1. 调用前准备

- 注册 AI21 Studio 账号。
- 创建 AI21 API Key。
- 确认使用的是 Foundation Models（例如 Jamba）还是 Maestro 等其他能力。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 官方文档给出的请求头格式：
  - `Authorization: Bearer <your-api-key>`

## 3. 基础调用信息

- AI21 提供独立的 API Reference。
- Foundation Models 中，Jamba 有单独的聊天请求接口文档。
- 官方还提供 SDK 文档，支持通过 Python 或 TypeScript 调用。

## 4. 核心调用步骤

1. 在 AI21 Studio 中创建并保存 API Key。
2. 选择要调用的能力，例如 Jamba 聊天模型。
3. 按对应接口文档准备请求头与请求体。
4. 在请求头中使用 `Authorization: Bearer ...`。
5. 发送聊天请求，并传入 `model`、`messages` 等参数。
6. 读取返回结果；如果使用 SDK，则按 SDK 示例封装同样的调用流程。

## 5. 结果返回与后续处理

- 聊天模型请求会返回聊天响应对象。
- 如果后续切换到 Maestro、RAG 或其他能力，应按不同 API 文档分别处理，不应复用聊天接口假设。

## 6. 常见注意事项

- AI21 的文档覆盖 Foundation Models 和 Maestro 等多个产品线，接入前要先明确使用哪个产品能力。
- Bearer 鉴权是基础前提，但不同能力的请求路径和返回结构不同。
- 如果只是做大模型对话接入，优先固定在 Jamba / Foundation Models 文档，不要一开始混入 Maestro。

## 7. 适合入库的检索问法

- AI21 API 怎么调用
- AI21 Jamba 聊天接口怎么用
- AI21 Bearer 鉴权怎么配
- AI21 API Key 怎么创建
