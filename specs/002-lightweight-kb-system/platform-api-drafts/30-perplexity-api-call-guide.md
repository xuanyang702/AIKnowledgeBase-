# Perplexity API：API 调用步骤草稿

- 平台名称：Perplexity API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.perplexity.ai/docs/getting-started/overview
  - https://docs.perplexity.ai/docs/getting-started/quickstart
  - https://docs.perplexity.ai/api-reference/agent-post
  - https://docs.perplexity.ai/docs/search/quickstart
  - https://docs.perplexity.ai/docs/sonar/quickstart

## 1. 调用前准备

- 注册 Perplexity 账号并创建 API Key。
- 确认本次要调用的是 `Agent API`、`Search API`、`Sonar API` 还是 `Embeddings API`。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`

## 3. 基础调用信息

- Perplexity API 当前有多条主要能力线：
  - Agent API
  - Search API
  - Sonar API
  - Embeddings API
- Agent API 的典型入口：
  - `POST /v1/agent`

## 4. 核心调用步骤

1. 创建并保存 Perplexity API Key。
2. 根据业务场景先选择 API 类型。
3. 如果需要多模型统一入口和搜索增强，可优先使用 `Agent API`。
4. 如果需要原始搜索结果，可使用 `Search API`。
5. 如果需要 Web-grounded AI 响应，可使用 `Sonar API`。
6. 向对应接口发送请求，并解析响应结果。

## 5. 结果返回与后续处理

- `Agent API` 更偏统一多模型和智能响应。
- `Search API` 返回的是更结构化、更接近搜索结果的内容。
- `Sonar API` 更适合带网页依据的 AI 响应。

## 6. 常见注意事项

- Perplexity 并不是单一聊天 API，而是多条产品能力线并行。
- 入库时建议将 `Agent API`、`Search API`、`Sonar API` 视为不同知识点，而不是混成一份泛化说明。
- 查询“Perplexity API 怎么调用”时，检索结果应优先先把用户分流到正确 API 类型。

## 7. 适合入库的检索问法

- Perplexity API 怎么调用
- Perplexity Agent API 怎么用
- Perplexity Search API 怎么请求
- Perplexity Sonar API 怎么接
