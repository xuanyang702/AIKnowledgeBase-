# 腾讯云混元：API 调用步骤草稿

- 平台名称：腾讯云混元
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://cloud.tencent.com/document/product/1729/111007
  - https://cloud.tencent.com/document/product/1729/111006

## 1. 调用前准备

- 先获取混元专用 `API Key`。
- 确认使用 OpenAI 兼容接口方式接入。
- 选择目标模型，例如混元文本模型。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer {HUNYUAN_API_KEY}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- Base URL：`https://api.hunyuan.cloud.tencent.com/v1`
- 对话补全接口：`POST /chat/completions`

## 4. 核心调用步骤

1. 获取 `HUNYUAN_API_KEY`。
2. 初始化客户端时，把 `base_url` 配置为 `https://api.hunyuan.cloud.tencent.com/v1`。
3. 调用 `chat/completions` 接口。
4. 请求体至少传入 `model` 和 `messages`。
5. 接收返回结果并提取内容。
6. 如果需要多轮对话，把历史消息一并拼接后再次发送。

## 5. 结果返回与后续处理

- 单轮调用可直接读取响应中的生成内容。
- 多轮对话场景下，服务端应维护上下文消息数组，以便后续继续请求。

## 6. 常见注意事项

- 虽然接口兼容 OpenAI，但不能直接使用 OpenAI 的官方 endpoint，必须替换为混元自己的 endpoint。
- 模型名使用腾讯云混元文档中的模型名。
- 多轮对话依赖完整历史消息，不是只传当前问题。

## 7. 适合入库的检索问法

- 腾讯混元 API 怎么调用
- 混元 HUNYUAN_API_KEY 怎么用
- 混元 chat completions 怎么调用
- 腾讯混元 OpenAI 兼容接口怎么接
