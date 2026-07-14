# HubSpot API：API 调用步骤草稿

- 平台名称：HubSpot API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developers.hubspot.com/docs/api-reference/latest/overview
  - https://developers.hubspot.com/docs/apps/developer-platform/build-apps/authentication/overview
  - https://developers.hubspot.com/docs/apps/legacy-apps/authentication/intro-to-auth
  - https://developers.hubspot.com/docs/api-reference/latest/authentication/manage-oauth-tokens
  - https://developers.hubspot.com/docs/apps/developer-platform/build-apps/authentication/account-service-keys

## 1. 调用前准备

- 注册并登录 HubSpot 账号。
- 确认你的集成场景：
  - 单账户内部集成
  - 多客户公共应用
  - 开发调试或简化单账户数据访问
- 选择认证方式：
  - OAuth
  - Private app access token
  - Service key（Beta）

## 2. 鉴权方式

- HubSpot API 常见认证方式包括：
  - `Authorization: Bearer <OAuth access token>`
  - `Authorization: Bearer <private app token>`
  - `Authorization: Bearer <service key>`
- 多客户公共应用优先使用 OAuth。
- 单账户内部集成可使用 private app token。
- 简化的 REST API 数据访问可使用 service key（Beta）。

## 3. 基础调用信息

- HubSpot 新版 date-versioned API 的根域名仍为：
  - `https://api.hubapi.com/`
- 文档说明新接口采用日期版本路径，例如：
  - `/crm/objects/2026-03/contacts`
- 旧路径如 `/crm/v3/` 仍是历史参考，但新集成应优先最新 date-versioned 文档。

## 4. 核心调用步骤

1. 先确认你的应用类型和安装方式。
2. 如果是公共应用，创建 app 并配置 OAuth。
3. 如果是单账户内部集成，可创建 private app token。
4. 如果只是快速对接单账户 REST API，可创建 service key。
5. 为应用或 key 配置所需 scopes。
6. 使用 Bearer token 方式调用目标 REST API endpoint，例如 CRM 对象接口。

## 5. 结果返回与后续处理

- 获取到 token 后，即可按所选 API 资源调用 HubSpot REST API。
- 不同资源需要不同 scopes；调用失败时应先检查 scope 与对象权限是否匹配。
- 若使用 OAuth，还需要管理 access token 和 refresh token 生命周期。

## 6. 常见注意事项

- HubSpot 文档明确区分公共 app OAuth、private app token 和 service key，不同场景不应混用。
- 新集成应优先使用最新版 date-versioned API 文档，而不是只参考旧 `v3` 路径。
- 即使认证成功，如果缺少 endpoint 所需 scope，也会返回 `403 Forbidden`。
- service key 是公开 beta 能力，更适合单账户 REST API 简化访问，不适用于全部平台开发场景。

## 7. 适合入库的检索问法

- HubSpot API 怎么调用
- HubSpot OAuth 怎么配置
- HubSpot private app token 怎么用
- HubSpot service key 怎么创建
