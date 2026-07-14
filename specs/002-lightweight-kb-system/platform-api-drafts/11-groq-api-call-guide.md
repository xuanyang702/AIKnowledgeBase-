# Groq Cloud API：API 调用步骤草稿

- 平台名称：Groq Cloud API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://console.groq.com/docs/quickstart
  - https://console.groq.com/docs/text-chat
  - https://console.groq.com/docs/openai
  - https://console.groq.com/docs/errors

## 1. 调用前准备

- 在 Groq Console 获取 `GROQ_API_KEY`。
- 确认调用 `Chat Completions API`。
- 选择目标模型。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer {GROQ_API_KEY}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- Groq 提供 OpenAI 兼容风格的接口。
- 典型能力是 `chat completions`。

## 4. 核心调用步骤

1. 在 Console 中生成 API Key。
2. 把密钥保存到环境变量，例如 `GROQ_API_KEY`。
3. 选择聊天补全模型。
4. 按 OpenAI 兼容格式准备 `messages` 请求体。
5. 向 Groq 的聊天补全接口发送请求。
6. 解析响应中的生成结果。

## 5. 结果返回与后续处理

- 正常情况下会同步返回模型生成内容。
- 出错时需要结合 HTTP 状态码和错误响应体排查。

## 6. 常见注意事项

- Groq 文档明确说明其 API 与 OpenAI 客户端“基本兼容”，但仍应使用 Groq 自己的 endpoint、模型名和 API Key。
- 若从 OpenAI 客户端迁移，只替换一部分配置通常不够，至少要核对 `base_url`、密钥和模型名。

## 7. 适合入库的检索问法

- Groq API 怎么调用
- Groq chat completions 怎么用
- GROQ_API_KEY 怎么配置
- Groq OpenAI 兼容接口怎么接
