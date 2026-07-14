# Flexport Logistics API：API 调用步骤草稿

- 平台名称：Flexport Logistics API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.logistics-api.flexport.com/
  - https://docs.logistics-api.flexport.com/api-reference/introduction
  - https://docs.logistics-api.flexport.com/getting-started/authentication-and-authorization
  - https://docs.logistics-api.flexport.com/getting-started/testing-in-sandbox

## 1. 调用前准备

- 先申请或加入 Flexport Logistics API 的合作伙伴接入流程。
- 获取正式环境或 Sandbox 环境的可用访问凭证。
- 明确你要接入的业务范围，例如 quote、shipment、tracking 或 document 等具体资源。

## 2. 鉴权方式

- Flexport Logistics API 官方文档提供单独的 `Authentication and Authorization` 章节。
- 当前可稳定确认的通用方式是：
  - 使用官方分配的访问凭证
  - 以 `Bearer` 方式携带到请求中
- 不同环境的凭证和 base URL 需要分开管理。

## 3. 基础调用信息

- 官方 API Reference 以 OpenAPI 形式提供 REST 接口说明。
- 文档提供 `Sandbox` 测试环境，适合先验证请求链路，再切生产环境。
- 接口按资源域拆分，可从单个业务对象开始接入，而不是一次覆盖全部物流能力。

## 4. 核心调用步骤

1. 在 Flexport 合作接入流程中拿到 API 访问权限。
2. 先决定使用 `Sandbox` 还是生产环境。
3. 按官方鉴权文档配置访问凭证，并在请求头中携带 `Bearer` 认证信息。
4. 打开 API Reference，定位你要调用的具体资源与操作。
5. 根据接口文档组织路径参数、查询参数和请求体。
6. 先在 Sandbox 验证请求和返回结构。
7. 验证通过后，再切换到生产环境调用。

## 5. 结果返回与后续处理

- 返回结构会随资源域不同而变化，例如运单、报价、跟踪和文档的字段并不相同。
- 建议先固定单一业务主链路，例如“创建 shipment”或“查询 tracking”，再扩展其他接口。

## 6. 常见注意事项

- Flexport 文档当前能稳定确认的是“合作接入 + Bearer 鉴权 + Sandbox 验证 + API Reference 定位资源”的主链路。
- 具体字段和资源路径需要以对应 API Reference 页面为准，不能把别的物流资源字段挪用过来。
- 正式环境与 Sandbox 应分开测试，避免直接在生产链路试错。

## 7. 适合入库的检索问法

- Flexport API 怎么调用
- Flexport Logistics API 怎么认证
- Flexport Sandbox 怎么测试
- Flexport shipment API 怎么请求
