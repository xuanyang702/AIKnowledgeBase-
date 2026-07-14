# Leonardo AI API：API 调用步骤草稿

- 平台名称：Leonardo AI API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.leonardo.ai/docs/getting-started
  - https://docs.leonardo.ai/docs/api-error-messages
  - https://docs.leonardo.ai/docs/flux-2-pro

## 1. 调用前准备

- 先确认账户已具备 Leonardo API 订阅或可用 API Credits。
- 登录 Leonardo Web App，进入 `API Access` 页面。
- 在 `API Access` 页面点击 `Create New Key` 生成 API Key。
- 如有需要，可在建 Key 时配置 webhook callback URL，用于异步接收生成结果。

## 2. 鉴权方式

- Leonardo 官方文档明确采用 Bearer Token 鉴权。
- 请求头中应加入：
  - `authorization: Bearer <你的 API Key>`

## 3. 基础调用信息

- 官方错误说明页给出图片生成接口示例：
  - `https://cloud.leonardo.ai/api/rest/v1/generations`
- 新版模型文档也给出 REST 生成接口：
  - `https://cloud.leonardo.ai/api/rest/v2/generations`
- 常见请求头：
  - `accept: application/json`
  - `authorization: Bearer <API Key>`
  - `content-type: application/json`

## 4. 核心调用步骤

1. 在 Leonardo 的 `API Access` 页面创建新的 API Key。
2. 选择一个官方支持的生成接口，例如 `v1/generations` 或对应模型文档中的 `v2/generations`。
3. 在请求头中加入 `authorization: Bearer <API Key>`。
4. 在 JSON body 中至少传入生成所需参数，例如：
   - `prompt`
   - `width`
   - `height`
   - 以及文档要求的模型字段，如 `modelId` 或 `model`
5. 发送 `POST` 请求。
6. 生成完成后读取返回内容；如是异步场景，可用 webhook 代替轮询。

## 5. 结果返回与后续处理

- 官方说明生成任务通常需要几秒完成。
- 如果不用 webhook，就需要再查询单个 generation 结果或自行轮询任务状态。
- 官方还明确提示：返回的图片链接不一定永久有效，拿到结果后应及时保存。

## 6. 常见注意事项

- Leonardo Web App 订阅与 API 订阅是区分开的，官方 Quick Start 明确说明 API plans 才解锁 API 访问。
- `authorization` 头必须是 Bearer 格式，否则官方错误页会出现鉴权失败。
- 不同模型页使用的请求体字段可能有差异，接入时应以所选模型页为准。

## 7. 适合入库的检索问法

- Leonardo API 怎么调用
- Leonardo API Key 怎么创建
- Leonardo `authorization: Bearer` 怎么传
- Leonardo `/generations` 怎么请求
