# Jasper API：API 调用步骤草稿

- 平台名称：Jasper API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developers.jasper.ai/docs/getting-started-1.md
  - https://developers.jasper.ai/docs/authentication.md
  - https://developers.jasper.ai/reference/command-2.md

## 1. 调用前准备

- 先确认你所在账户具备 Jasper Business plan 访问资格。
- 确认当前 workspace 中你拥有 `Admin` 或 `Developer` 角色。
- 在 Jasper 应用中进入 API Tokens 页面生成 API Key。
- 明确你要调用的具体接口；最小可用链路可先从 `/v1/command` 开始。

## 2. 鉴权方式

- Jasper 官方文档明确说明 Jasper API 使用 `API Keys` 鉴权。
- 官方要求在请求头中传递：
  - `X-API-Key: YOUR_JASPER_API_KEY`
- `Run command` 的 OpenAPI 定义还显示该接口支持：
  - `X-API-Key`
  - OAuth2
- 对最小接入链路，优先使用 `X-API-Key` 最直接。

## 3. 基础调用信息

- 官方 Getting Started 建议先调用 commands 能力生成第一批内容。
- `Run command` 接口的基础信息可稳定确认：
  - 服务域名：`https://api.jasper.ai`
  - 路径：`/v1/command`
  - 方法：`POST`
  - 请求体类型：`application/json`
- 请求体中最核心的必填字段是：
  - `command`

## 4. 核心调用步骤

1. 在 Jasper 应用中进入 `API Tokens` 页面生成 API Key。
2. 发起请求时，在请求头中加入 `X-API-Key`。
3. 把目标地址设置为 `https://api.jasper.ai/v1/command`。
4. 设置 `accept: application/json` 和 `content-type: application/json`。
5. 在 JSON body 中至少传入 `command` 字段；如有需要再补 `context`、`knowledgeIds`、`styleId`、`toneId` 等可选项。
6. 发送 `POST` 请求。
7. 读取返回结果中的生成内容。

## 5. 结果返回与后续处理

- 官方 Getting Started 示例返回结构包含：
  - `requestId`
  - `resource`
  - `data`
- 生成文本内容位于 `data` 数组中，适合先按单次命令调用验证输出效果。
- 后续如果要做更复杂接入，可以再扩展到 agents、templates、knowledge 与 image 相关接口。

## 6. 常见注意事项

- Jasper API 当前不是所有套餐默认开放，官方明确写明需要 Business plan 资格。
- API Key 属于敏感凭证，官方明确要求不要暴露到前端，调用应通过你自己的后端服务发起。
- `Run command` 是最短接入路径，但并不代表所有 Jasper 能力都走这一条接口。

## 7. 适合入库的检索问法

- Jasper API 怎么调用
- Jasper API Key 怎么生成
- Jasper /v1/command 怎么请求
- Jasper X-API-Key 怎么传
