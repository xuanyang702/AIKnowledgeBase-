# Figma REST API：API 调用步骤草稿

- 平台名称：Figma REST API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developers.figma.com/docs/rest-api/
  - https://developers.figma.com/docs/rest-api/authentication/
  - https://developers.figma.com/docs/rest-api/oauth-apps/
  - https://developers.figma.com/docs/rest-api/personal-access-tokens/
  - https://developers.figma.com/docs/rest-api/plan-access-tokens/

## 1. 调用前准备

- 注册并登录 Figma 账号。
- 确认接入方式：
  - OAuth app
  - Personal Access Token
  - Plan Access Token
- 明确要访问的资源类型，例如文件、项目、组织级资源。

## 2. 鉴权方式

- Figma REST API 支持 3 种认证方式：
  - OAuth 2
  - Personal Access Token
  - Plan Access Token
- OAuth 和 Personal Access Token 都依赖作用域控制。
- Plan Access Token 更适合组织级自动化与 CI/CD。

## 3. 基础调用信息

- Figma API 基于 REST 风格。
- 请求通过 HTTP endpoint 发起，并返回标准响应码。
- 不同 endpoint 可能要求不同的 scope。

## 4. 核心调用步骤

1. 先判断你的场景是“代表用户访问”还是“组织级自动化访问”。
2. 如果代表用户访问，优先创建 OAuth app。
3. 如果是个人脚本或本地工具，可使用 Personal Access Token。
4. 如果是组织级自动化、日志或 CI/CD，更适合使用 Plan Access Token。
5. 根据所选 token 或 OAuth 流程完成鉴权配置。
6. 选择目标 endpoint 并发送 REST 请求。

## 5. 结果返回与后续处理

- 返回结果按所访问的 endpoint 决定，例如用户、文件、评论、组织日志等。
- 若要做组织级治理或开发日志查询，应进一步切到 Enterprise 相关 endpoint 文档。

## 6. 常见注意事项

- Figma 的认证方式不是单一 Bearer token 思路，而是需要先根据接入场景选对 token 类型。
- 某些 endpoint 只能使用特定认证方式，例如部分组织级或治理类接口更适合 Plan Access Token。
- 实际调用前要先核对所需 scope，否则即使 token 正确也可能无权限访问。

## 7. 适合入库的检索问法

- Figma API 怎么调用
- Figma OAuth app 怎么配置
- Figma personal access token 怎么用
- Figma plan access token 和 OAuth 怎么选
