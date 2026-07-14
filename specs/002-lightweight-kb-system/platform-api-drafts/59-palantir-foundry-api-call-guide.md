# Palantir Foundry API：API 调用步骤草稿

- 平台名称：Palantir Foundry API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://palantir.com/docs/foundry/api/v2/general/overview/getting-started/
  - https://palantir.com/docs/foundry/api/v2/general/overview/authentication/
  - https://palantir.com/docs/foundry/api/v2/general/overview/sdks/

## 1. 调用前准备

- 先确认你已有可访问的 Foundry 实例。
- 在浏览器中登录 Foundry，确认实例 hostname。
- 按官方 Authentication 文档获取可用认证 token。
- 再决定用 REST 直接调用，还是优先用官方 SDK。

## 2. 鉴权方式

- Palantir Foundry API 官方文档要求先获取 authentication token。
- 官方 Getting started 页面示例统一使用 `Authorization: Bearer $FOUNDRY_TOKEN`。
- 官方同时提示应安全存储 token，或改用 OAuth2。

## 3. 基础调用信息

- 官方要求所有 API 调用都使用 `HTTPS`，并带上对应实例 hostname。
- 统一的基础路径模式是：
  - `https://<hostname>/api/v2/...`
- 官方文档给出了通过 cURL、Python SDK、NodeJS 和 Java 发起请求的示例。

## 4. 核心调用步骤

1. 登录 Foundry，在浏览器地址栏确认你的实例 hostname。
2. 按官方 Authentication 文档先获取可用 token。
3. 发起请求时，把 token 放到 `Authorization: Bearer <TOKEN>` 请求头中。
4. 组织目标接口路径，统一走 `https://<hostname>/api/v2/...`。
5. 如果是 `GET` 请求，可直接带鉴权头调用。
6. 如果是 `POST` 请求，额外设置 `Content-Type: application/json`，并提交 JSON 请求体。
7. 先用简单对象查询或 action 调用打通链路，再扩展到更多资源。

## 5. 结果返回与后续处理

- 官方 Getting started 以 Ontology object 查询和 action apply 作为最小调用示例。
- 如果你直接走 REST，可先从对象列表查询开始，再测试带请求体的 action 调用。
- 如果项目需要长期接入，优先评估官方 SDK，以减少手写请求和鉴权处理成本。

## 6. 常见注意事项

- hostname 是 Foundry API 调用的第一前提，不能直接套用别的实例地址。
- Bearer token 不能暴露到浏览器端，官方示例明确建议安全存储或使用 OAuth2。
- `GET` 与 `POST` 的关键差异是是否要提交 JSON body 和 `Content-Type`。

## 7. 适合入库的检索问法

- Palantir Foundry API 怎么调用
- Foundry API Bearer Token 怎么用
- Foundry API hostname 在哪里看
- Foundry API POST 请求怎么发
