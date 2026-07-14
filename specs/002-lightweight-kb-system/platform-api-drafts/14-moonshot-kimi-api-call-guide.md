# Moonshot Kimi API：API 调用步骤草稿

- 平台名称：Moonshot Kimi API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://platform.moonshot.cn/docs/api/caching
  - https://platform.moonshot.cn/docs/guide/kimi-k2-6-quickstart
  - https://platform.moonshot.cn/docs/guide/migrating-from-openai-to-kimi

## 1. 调用前准备

- 在 Kimi API 开放平台创建 `API Key`。
- 选择模型，例如 `kimi-k2.6` 或 `kimi-k2.7-code`。
- 建议把密钥配置为环境变量 `MOONSHOT_API_KEY`。

## 2. 鉴权方式

- 使用 API Key 鉴权。
- 常见做法是通过 OpenAI SDK 风格客户端，服务端传入 API Key。

## 3. 基础调用信息

- Kimi API 文档明确说明兼容 OpenAI 的 API 格式。
- 常见 Base URL：
  - `https://api.moonshot.cn/v1`

## 4. 核心调用步骤

1. 登录平台创建 API Key。
2. 选择目标模型。
3. 配置 `base_url` 为 `https://api.moonshot.cn/v1`。
4. 按 OpenAI 兼容格式准备请求。
5. 发送对话补全请求。
6. 解析返回内容。

## 5. 结果返回与后续处理

- 同步请求可直接读取模型输出。
- 多轮对话时，后续请求应继续带上历史消息。

## 6. 常见注意事项

- Kimi API 与 OpenAI 协议兼容，但仍需替换为 Kimi 自己的 `base_url`、模型名和 API Key。
- 官方文档专门提供了从 OpenAI 迁移到 Kimi 的说明，说明兼容时仍存在细节差异，例如流式输出时的 `usage` 字段表现。

## 7. 适合入库的检索问法

- Kimi API 怎么调用
- Moonshot API Key 怎么创建
- Kimi OpenAI 兼容接口怎么接
- kimi-k2.6 怎么请求
