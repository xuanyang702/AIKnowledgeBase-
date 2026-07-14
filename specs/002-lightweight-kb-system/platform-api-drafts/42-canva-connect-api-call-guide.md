# Canva Connect API：API 调用步骤草稿

- 平台名称：Canva Connect API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://www.canva.dev/docs/connect/
  - https://www.canva.dev/
  - https://www.canva.com/help/canva-api/
  - https://www.postman.com/canva-developers/canva-developers/collection/oi7dfns/canva-connect-api

## 1. 调用前准备

- 注册并登录 Canva 开发者账号。
- 在 Canva Developer Portal 中创建集成应用。
- 确认你要访问的是 Connect APIs，而不是 SCIM 或 Audit Logs。
- 明确你的业务目标，例如创建设计、同步资源、评论协作或把 Canva 嵌入到现有工作流中。

## 2. 鉴权方式

- Canva Connect APIs 采用 OAuth 2.0。
- 官方 Postman 集合给出的推荐授权方式是：
  - `Authorization Code (with PKCE)`
- 认证时需要配置授权地址、回调地址和客户端应用信息。

## 3. 基础调用信息

- Canva 的 Connect APIs 用于把 Canva 能力集成到你自己的 Web 应用或平台中。
- 官方文档说明可以通过 Connect APIs：
  - 创建与同步资产
  - 访问设计
  - 协作评论
  - 将 Canva 嵌入项目工作流

## 4. 核心调用步骤

1. 在 Canva Developer Portal 中创建应用。
2. 配置 OAuth 2.0 授权信息。
3. 按官方建议使用 `Authorization Code + PKCE` 完成授权流程。
4. 用户完成授权后，获取 access token。
5. 使用 access token 调用 Connect API 的目标 endpoint。
6. 根据业务场景继续执行设计创建、资源同步、评论协作等操作。

## 5. 结果返回与后续处理

- 授权成功后，Connect API 可代表用户访问 Canva 资源。
- 不同 endpoint 返回的对象不同，接入前应先固定你需要的一条主链路，例如“创建设计”或“同步资产”。

## 6. 常见注意事项

- Canva 的 API 不是单一“聊天或模型接口”，而是面向设计协作与工作流集成的 Connect API 集合。
- 接入前要先区分你需要的是 `Connect APIs`、`SCIM` 还是 `Audit logs`，不要混用。
- 官方 Postman 集合明确提示 OAuth 2.0 with PKCE，说明如果你要做标准 Web 集成，优先走这一条授权链路。

## 7. 适合入库的检索问法

- Canva API 怎么调用
- Canva Connect API 怎么接
- Canva OAuth 2.0 with PKCE 怎么配置
- Canva Developer Portal 应用怎么创建
