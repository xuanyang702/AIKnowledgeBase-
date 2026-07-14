# C3 AI Platform API：API 调用步骤草稿

- 平台名称：C3 AI Platform API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.c3.ai/docs/platform/8.10/topic/oauth-example
  - https://docs.c3.ai/docs/platform/8.10/topic/oauth-get-token
  - https://docs.c3.ai/docs/platform/8.9/topic/visual-notebooks-rest

## 1. 调用前准备

- 先进入 C3 AI 平台或对应开发环境。
- 确认已注册可用应用，并拿到应用名、`clientId` 与 `clientSecret`。
- 明确你要调用的是 OAuth 获取 token 的链路，还是后续 REST 数据访问链路。

## 2. 鉴权方式

- C3 AI 官方文档明确给出了基于 OAuth 2.0 的接入方式。
- 当前可稳定确认的最小可用模式是：
  - 注册应用
  - 使用 `client_credentials` grant type
  - 通过 OAuth token 接口换取 access token
- 官方示例中 `fetchToken` 会提交：
  - `client_id`
  - `client_secret`
  - `grant_type=client_credentials`

## 3. 基础调用信息

- 官方 OAuth 示例文档说明，可先为应用创建获取 token 的能力，再调用 REST API。
- 官方 REST 文档说明，调用 REST 端点时至少要明确：
  - URL
  - Request Type（例如 `GET`）
  - Headers
  - Response Accessor
- 文档示例展示了通过 REST 节点访问外部 REST endpoint 并把响应解析成 dataframe。

## 4. 核心调用步骤

1. 在 C3 AI 平台中注册应用，并记录应用名、`clientId`、`clientSecret`。
2. 按官方 OAuth 示例配置 `client_credentials` 授权模式。
3. 向 OAuth token 接口提交 `client_id`、`client_secret` 和 `grant_type=client_credentials`，先获取 access token。
4. 确认 token 获取成功后，再进入目标 REST 调用链路。
5. 在具体 REST 请求中填写目标 URL、请求方法、请求头和需要的请求体。
6. 如果响应是嵌套 JSON，再按官方文档设置 `Response Accessor` 指向目标对象路径。
7. 发起请求并读取返回结果。

## 5. 结果返回与后续处理

- C3 AI 的 REST 访问结果会随资源和配置不同而变化。
- 如果是通过官方 REST Node 方式接入，返回结果可被整理成表格化数据结构。
- 建议先选单一接口验证 token 获取和响应解析，再扩展到更复杂的业务对象。

## 6. 常见注意事项

- `client_credentials` 是当前官方文档中最清晰、最适合最小接入稿的 OAuth 流程。
- token 获取和后续 REST 访问是两段链路，不应混成一次请求。
- `Response Accessor` 只在响应是嵌套 JSON 时才有意义，不能在不了解返回结构时随意填写。

## 7. 适合入库的检索问法

- C3 AI API 怎么调用
- C3 AI OAuth token 怎么获取
- C3 AI client credentials 怎么配置
- C3 AI REST API 怎么请求
