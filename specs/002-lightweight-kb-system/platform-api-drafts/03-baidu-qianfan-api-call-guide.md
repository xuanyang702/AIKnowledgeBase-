# 百度智能云千帆：API 调用步骤草稿

- 平台名称：百度智能云千帆
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://cloud.baidu.com/doc/WENXINWORKSHOP/index.html
  - https://ai.baidu.com/ai-doc/WENXINWORKSHOP/Dlkm79mnx

## 1. 调用前准备

- 在百度智能云侧创建应用，获取应用 `API Key` 和 `Secret Key`。
- 先基于 `API Key/Secret Key` 获取 `access_token`。
- 确认要调用的模型接口或能力接口。

## 2. 鉴权方式

- 千帆常见公开调用方式为 `access_token` 鉴权。
- 官方说明中，调用开放 API 时需要在 URL 上带 `access_token` 参数。

## 3. 基础调用信息

- 千帆 ModelBuilder 使用 OAuth 2.0 授权调用开放 API。
- 官方示例地址形态：
  - `https://aip.baidubce.com/rpc/2.0/ai_custom/v1/wenxinworkshop/chat/completions?access_token={access_token}`

## 4. 核心调用步骤

1. 在控制台创建应用，拿到 `API Key` 和 `Secret Key`。
2. 调用获取访问凭证接口，换取 `access_token`。
3. 根据所选模型或能力，确定目标接口地址。
4. 将 `access_token` 拼接到请求 URL。
5. 发送 `POST` 请求，并在请求体中传入 prompt、messages 或其他业务参数。
6. 解析返回结果，读取模型输出或错误信息。

## 5. 结果返回与后续处理

- 响应体中重点关注：
  - 调用是否成功
  - 模型输出字段
  - 错误码与错误描述
- 如对话场景需要上下文，应在后续请求中继续携带历史消息。

## 6. 常见注意事项

- 千帆调用前通常不是直接拿 `API Key` 发请求，而是先换 `access_token`。
- `access_token` 一般有有效期，失效后需要重新获取。
- 请求路径会随具体能力不同而不同，不能把某个模型接口当成全平台统一地址。

## 7. 适合入库的检索问法

- 百度千帆 API 怎么调用
- 千帆 access_token 怎么获取
- 千帆 chat completions 怎么调用
- 百度千帆 API Key 和 Secret Key 怎么用
