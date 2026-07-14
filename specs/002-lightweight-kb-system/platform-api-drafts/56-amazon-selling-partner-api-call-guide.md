# Amazon Selling Partner API：API 调用步骤草稿

- 平台名称：Amazon Selling Partner API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developer.amazonservices.com/sp-api/docs/connecting-to-the-selling-partner-api
  - https://developer.amazonservices.com/sp-api/docs/authorizing-selling-partner-api-applications
  - https://developer.amazonservices.com/sp-api/docs/connecting-to-the-selling-partner-api-using-a-generated-javascript-sdk
  - https://developer.amazonservices.com/sp-api/docs/selling-partner-appstore-authorization-workflow

## 1. 调用前准备

- 注册 Amazon 开发者账号，并创建 Selling Partner API 应用。
- 明确应用类型与接入模式，确认是否需要走 Selling Partner Appstore 授权流程。
- 准备 AWS 凭证、Login with Amazon（LWA）配置和目标 API 模型范围。

## 2. 鉴权方式

- Selling Partner API 官方接入链路是组合式认证，不是单一 API Key。
- 当前可稳定确认的主链路包括：
  - `Login with Amazon (LWA)` OAuth 2.0 授权
  - 获取访问令牌
  - 再连接并调用 SP-API
- 官方文档还提供了“使用生成的 JavaScript SDK 连接 SP-API”的方式，适合先跑通链路。

## 3. 基础调用信息

- 官方文档提供：
  - 应用授权流程
  - 手动连接 SP-API 的步骤
  - 使用生成 SDK 的连接方式
  - Appstore 授权工作流
- 接入前应先确定你要调用的是 orders、listings、reports 等哪个 API 模型。

## 4. 核心调用步骤

1. 在 Amazon 开发者体系中创建 Selling Partner API 应用。
2. 按官方授权文档配置 `Login with Amazon (LWA)`。
3. 如果你的应用需要卖家授权，则按官方 Appstore 或授权工作流完成用户授权。
4. 获取可用访问令牌。
5. 选择接入方式：优先可先用官方生成的 SDK 跑通最小链路，或按官方手动连接文档完成请求配置。
6. 打开对应 API 模型文档，确认目标接口的参数与返回结构。
7. 发起请求并处理结果。

## 5. 结果返回与后续处理

- Amazon SP-API 按业务模型拆分，orders、reports、catalog 等返回结构并不相同。
- 建议先固定一个模型做接入验证，再扩展其他业务能力。

## 6. 常见注意事项

- SP-API 的关键不是“拿到一个 key 就直接请求”，而是先完成应用注册、LWA 授权和目标模型选择。
- 官方文档明确同时提供手动连接方式和生成 SDK 方式，快速接入时优先用 SDK 更稳妥。
- 由于官方文档页面有较强风控，这篇草稿只保留能稳定确认的授权主链路，不扩写未核实的签名细节。

## 7. 适合入库的检索问法

- Amazon SP-API 怎么调用
- Selling Partner API 怎么授权
- LWA 怎么接入 Amazon SP-API
- Amazon Selling Partner API SDK 怎么用
