# Adobe Creative Cloud Libraries API：API 调用步骤草稿

- 平台名称：Adobe Creative Cloud Libraries API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developer.adobe.com/creative-cloud-libraries/
  - https://developer.adobe.com/creative-cloud-libraries/docs/integrate/setup/developer-credentials/
  - https://developer.adobe.com/creative-cloud-libraries/docs/get-started/authentication/
  - https://developer.adobe.com/creative-cloud-libraries/docs/api/

## 1. 调用前准备

- 具备 Adobe Developer Console 账号。
- 在 Adobe Developer Console 中创建项目。
- 为项目添加 `Creative Cloud Libraries` API。
- 获取：
  - `Client ID`
  - `Client Secret`
- 配置所需 scopes，例如文档中给出的：
  - `openid,creative_sdk,profile,address,AdobeID,email,cc_files,cc_libraries`

## 2. 鉴权方式

- Libraries API 使用 Adobe IMS access token。
- 官方文档说明，调用前需要：
  - 先在 Developer Console 配置凭证
  - 再通过 OAuth 获取 access token
- 请求时需要同时传：
  - `Authorization: Bearer <access_token>`
  - `x-api-key: <client_id>`

## 3. 基础调用信息

- Libraries API 用于访问和管理 Creative Cloud Libraries 中的设计资产。
- 资源类型包括颜色、字符样式、logo、图片等。
- 官方提供 OpenAPI 规范，可用于核对 endpoint、参数和响应结构。

## 4. 核心调用步骤

1. 在 Adobe Developer Console 创建项目。
2. 添加 `Creative Cloud Libraries` API。
3. 配置认证方式，通常为 OAuth 2.0 Web。
4. 设置 redirect URI、redirect URI pattern 和必需 scopes。
5. 获取 `Client ID` 和 `Client Secret`。
6. 通过 OAuth 流程获取用户 access token。
7. 在请求中同时携带 `Authorization: Bearer <access_token>` 和 `x-api-key: <client_id>`。
8. 调用目标 Libraries API endpoint，读取或管理库资产。

## 5. 结果返回与后续处理

- 调用成功后可读取用户的 Creative Cloud Libraries 资产，或将资产同步到集成应用中。
- 若是开发调试阶段，可先用官方 OAuth playground 获取自己的 access token 再验证 API。

## 6. 常见注意事项

- 官方文档明确要求同时传 `access token` 和 `x-api-key`，不能只带其中之一。
- Libraries API 是面向用户数据访问的接口，因此需要用户授权，不是单纯的服务端匿名调用。
- 新项目需要先把 `Creative Cloud Libraries` API 加入 Developer Console 项目，否则无法拿到可用的凭证和 scopes。
- 官方主页明确说明目前不再接受新的集成申请，因此后续使用前还应核实当前准入政策是否发生变化。

## 7. 适合入库的检索问法

- Adobe Creative Cloud API 怎么调用
- Creative Cloud Libraries API 怎么接
- Adobe IMS access token 怎么获取
- Adobe x-api-key 和 Bearer token 怎么一起传
