# Workday REST API：API 调用步骤草稿

- 平台名称：Workday REST API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developer.workday.com/documentation
  - https://developer.workday.com/documentation/jzx1537909761291/ReferenceOAuth2AuthorizationCode
  - https://developer.workday.com/documentation/bik1537909706439/ReferenceWorkdaySingleSignOn
  - https://developer.workday.com/documentation/GUID-0df5cd55-e578-43d3-b58f-ae98825d1df0-enHYPHENus

## 1. 调用前准备

- 先加入 Workday Developer Program，并确认自己可访问对应 tenant。
- 在 Workday 开发者环境中确认应用、目标服务和认证方式。
- 先缩小服务范围，不要泛化成“整个 Workday API”，例如可先从 `Events REST API` 这类具体服务入手。

## 2. 鉴权方式

- Workday 官方文档明确给出了多种认证方式，当前可稳定确认的最常见方案包括：
  - `Workday Single Sign-On (SSO)`
  - `OAuth 2.0 Authorization Code`
- 不同 REST 服务或 endpoint 允许的认证方案可能不同，调用前要先看该服务文档，而不是先假设所有接口都共用一种 token。

## 3. 基础调用信息

- Workday Developers 文档中心统一承载 REST API、Graph API、SOAP 与 Extend 文档。
- `Events REST API` 属于 Business Process REST service，可用于检索 Workday delivered 和 Extend business process events。

## 4. 核心调用步骤

1. 登录 Workday Developers，确认你的 tenant、应用和目标 REST 服务已经可访问。
2. 打开目标服务文档，先确认该服务要求的是 `SSO` 还是 `OAuth 2.0 Authorization Code`。
3. 如果服务走 OAuth 2.0，则按官方 Authorization Code 文档完成授权流程并获取可用访问令牌。
4. 如果服务走 SSO，则按官方 SSO 文档完成 endpoint 访问配置。
5. 再进入具体 REST 服务页面，例如 `Events REST API`，确认请求路径、参数和返回结构。
6. 按该服务文档组织请求并发起调用。
7. 读取响应结果，并按具体服务文档处理分页、字段差异或事件类型差异。

## 5. 结果返回与后续处理

- Workday 不同 REST 服务的返回结构差异较大，接入时最好按单个服务逐步落地。
- 如果你的场景是业务流程事件集成，建议先用 `Events REST API` 打通一条最小链路，再扩展到其他服务。

## 6. 常见注意事项

- Workday 文档体系很大，REST、SOAP、Graph 和 Extend 在同一套文档里，入库时只能按具体服务逐步细化。
- “先确认 endpoint 的认证方案”是 Workday 接入里的关键步骤，不能把 SSO 和 OAuth 2.0 混成同一种接法。
- 当前这篇文档只整理了官方可稳定确认的通用调用主链路，没有扩写具体业务服务的字段细节。

## 7. 适合入库的检索问法

- Workday API 怎么调用
- Workday REST API 怎么认证
- Workday OAuth2 Authorization Code 怎么配置
- Workday Events REST API 怎么请求
