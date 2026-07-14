# Salesforce Models API：API 调用步骤草稿

- 平台名称：Salesforce Models API / Agentforce Models API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developer.salesforce.com/docs/ai/agentforce/guide/access-models-api-with-rest.html
  - https://developer.salesforce.com/docs/ai/agentforce/references/models-api
  - https://developer.salesforce.com/docs/ai/agentforce/guide/models-api.html
  - https://developer.salesforce.com/docs/ai/agentforce/guide/models-api-names.html

## 1. 调用前准备

- 准备可用的 Salesforce org。
- 确认组织已启用 Models API / Agentforce 相关能力。
- 创建 External Client App，并启用 OAuth 与 JWT。
- 确认要调用的模型 API name。

## 2. 鉴权方式

- Models REST API 通过 Salesforce 的 OAuth / JWT 认证链路访问。
- 官方快速开始强调：
  - 创建 External Client App
  - 生成 JSON Web Token (JWT)
  - 使用 JWT 获取访问能力

## 3. 基础调用信息

- Models REST API 通过 Einstein Trust Layer 连接到可用 LLM。
- 请求通常需要模型 API name。
- 官方还提供 Apex 访问方式，但 REST API 更适合外部集成。

## 4. 核心调用步骤

1. 在 Salesforce 中创建 External Client App。
2. 为该应用配置 OAuth 和 JWT。
3. 根据官方要求准备 JWT 认证链路。
4. 选择一个已启用的模型，并确认它的 `model API name`。
5. 调用 Models REST API 的对应 endpoint。
6. 读取模型返回结果。

## 5. 结果返回与后续处理

- Models API 适合从 Salesforce 体系内统一访问模型。
- 如果你是在 Salesforce org 内开发，还可以继续切换到 Apex 方式接入。

## 6. 常见注意事项

- Salesforce Models API 不是单纯的“拿 key 调聊天接口”，而是依赖 org、OAuth、JWT、External Client App 和模型配置。
- 调用时通常需要模型 API name，而不是通用模型别名。
- 如果是外部系统接入，REST API 是更直接的路径；如果是 Salesforce 内部应用，则应继续评估 Apex 接入方式。

## 7. 适合入库的检索问法

- Salesforce Models API 怎么调用
- Agentforce Models REST API 怎么接
- Salesforce JWT 认证怎么配
- Salesforce model API name 怎么查
