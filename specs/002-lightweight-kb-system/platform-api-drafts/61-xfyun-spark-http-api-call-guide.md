# 科大讯飞星火 HTTP API：API 调用步骤草稿

- 平台名称：科大讯飞星火认知大模型
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://www.xfyun.cn/doc/spark/HTTP调用文档.html
  - https://xinghuo.xfyun.cn/sparkapi

## 1. 调用前准备

- 先在星火开放平台开通对应模型版本的调用权限。
- 进入讯飞开放平台控制台，在对应模型版本页面获取 HTTP 接口认证信息中的 `APIPassword`。
- 明确你要调用的是 HTTP 对话接口，而不是 WebSocket 接口。

## 2. 鉴权方式

- 官方当前文档给出的 HTTP 调用方式是 Bearer 鉴权。
- 请求头至少包含：
  - `Content-Type: application/json`
  - `Authorization: Bearer <你的 APIPassword>`

## 3. 基础调用信息

- 官方给出的 HTTP 请求地址为：
  - `https://spark-api-open.xf-yun.com/v1/chat/completions`
- 兼容 OpenAI SDK 时，官方要求 `base_url` 配置为：
  - `https://spark-api-open.xf-yun.com/v1/`
- 请求方法：
  - `POST`
- 最核心请求体字段：
  - `model`
  - `messages`

## 4. 核心调用步骤

1. 在星火产品页面领取可用额度，并在控制台拿到当前模型版本对应的 `APIPassword`。
2. 把请求地址设置为 `https://spark-api-open.xf-yun.com/v1/chat/completions`。
3. 在请求头中传入 `Authorization: Bearer <APIPassword>`。
4. 在 JSON body 中至少传入：
   - `model`，例如 `lite`、`generalv3`、`generalv3.5`、`4.0Ultra`
   - `messages`，其中每条消息要带 `role` 和 `content`
5. 发送 `POST` 请求。
6. 如果需要流式返回，可把 `stream` 设为 `true`，官方说明此时服务端会通过 SSE 推送结果。
7. 从响应中的结果内容里读取模型回复。

## 5. 结果返回与后续处理

- 官方文档提供了非流式响应示例，可先用单轮对话验证接入是否成功。
- 如果你希望沿用 OpenAI SDK 的接入方式，官方文档明确支持兼容调用，只需要把 `api_key` 设为 `APIPassword`，并把 `base_url` 指向星火地址。
- 在最小接入跑通后，再扩展 `tools`、`response_format`、`max_tokens` 等高级参数更稳妥。

## 6. 常见注意事项

- 不同模型版本对应不同 `model` 取值，也可能对应不同的默认 `APIPassword`，不要混用。
- HTTP 与 WebSocket 是两套接入方式，当前这份草稿只适用于 HTTP 文档。
- `messages` 中 `role` 需按官方枚举填写，常用值为 `user`、`assistant`、`system`、`tool`。

## 7. 适合入库的检索问法

- 科大讯飞星火 HTTP API 怎么调用
- 星火 APIPassword 怎么用
- 星火 `/v1/chat/completions` 怎么请求
- 星火兼容 OpenAI SDK 怎么接
