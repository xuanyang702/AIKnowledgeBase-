# Snyk REST API：API 调用步骤草稿

- 平台名称：Snyk REST API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.snyk.io/developer-tools/snyk-api/rest-api
  - https://docs.snyk.io/developer-tools/snyk-api/authentication-for-api
  - https://docs.snyk.io/developer-tools/snyk-api/v1-api

## 1. 调用前准备

- 注册并登录 Snyk 账号。
- 确认当前账户具备可用的 API 访问权限。
- 获取 Snyk API token。
- 确认调用的是 `REST API` 还是历史 `V1 API`。

## 2. 鉴权方式

- Snyk API 使用 token 认证。
- 官方文档要求：
  - 先从账户设置中获取 API token
  - 调用时使用你所在区域对应的 API URL

## 3. 基础调用信息

- Snyk 当前推荐使用 `REST API`。
- 旧版 `V1 API` 仍存在，但属于历史接口体系。
- 调用前需要先确认自己的区域 endpoint。

## 4. 核心调用步骤

1. 在 Snyk 账户设置中生成或查看 API token。
2. 根据你的组织或账户所在区域，选择对应的 API URL。
3. 优先使用 Snyk `REST API` 文档中的资源路径。
4. 在请求中附带 API token 完成认证。
5. 发送目标资源请求，例如项目、组织或漏洞相关查询。
6. 读取返回结果。

## 5. 结果返回与后续处理

- REST API 适合做新集成。
- 如果现有系统仍依赖 V1 API，迁移时应注意 endpoint 和返回结构差异。

## 6. 常见注意事项

- Snyk 文档明确区分 `REST API` 与 `V1 API`，新接入应优先走 `REST API`。
- 调用前要先确认区域 URL，否则 token 正确也可能请求错 endpoint。
- 企业计划和权限范围会影响可调用能力，接入前应先核实权限边界。

## 7. 适合入库的检索问法

- Snyk API 怎么调用
- Snyk REST API 怎么用
- Snyk API token 怎么获取
- Snyk V1 API 和 REST API 怎么选
