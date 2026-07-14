# Cloudflare Workers AI：API 调用步骤草稿

- 平台名称：Cloudflare Workers AI
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developers.cloudflare.com/workers-ai/get-started/rest-api/
  - https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/
  - https://developers.cloudflare.com/workers-ai/

## 1. 调用前准备

- 注册并登录 Cloudflare 账号。
- 获取 Cloudflare API Token。
- 确认自己的 `account_id`。
- 选择要调用的 Workers AI 模型。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer {CLOUDFLARE_API_TOKEN}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- Workers AI 提供 REST API。
- 按账户调用的 REST 路径通常需要带 `account_id`。
- 官方也提供 OpenAI 兼容端点：
  - 文本生成：`/v1/chat/completions`
  - 向量能力：`/v1/embeddings`

## 4. 核心调用步骤

1. 准备 Cloudflare API Token 和 `account_id`。
2. 选择一个 Workers AI 模型。
3. 如果使用原生 REST API，按官方 REST 路径组织请求。
4. 如果使用 OpenAI 兼容方式，则把代码切换到 Workers AI 的兼容端点。
5. 在请求体里传入模型名与输入内容。
6. 解析返回结果。

## 5. 结果返回与后续处理

- REST API 适合直接从后端或脚本调用模型。
- OpenAI 兼容端点适合快速迁移已有 OpenAI 风格客户端。

## 6. 常见注意事项

- Workers AI 的模型名使用 `@cf/` 前缀体系时，应按文档中的模型标识使用。
- OpenAI 兼容并不代表完全等价，仍需核对 endpoint 和支持的能力范围。
- Cloudflare 的原生 REST API 与兼容 API 是两套入口，接入前先统一一种方式。

## 7. 适合入库的检索问法

- Cloudflare Workers AI API 怎么调用
- Workers AI REST API 怎么用
- Workers AI OpenAI 兼容接口怎么接
- Cloudflare API Token 怎么配置
