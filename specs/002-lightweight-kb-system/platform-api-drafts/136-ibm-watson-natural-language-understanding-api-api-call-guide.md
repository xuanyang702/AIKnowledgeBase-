# IBM Watson Natural Language Understanding：API 调用步骤指南

- 平台名称：IBM Watson Natural Language Understanding
- 英文名称：IBM Watson Natural Language Understanding API
- 文档定位：统一整理官方 API 的鉴权、请求地址、核心调用和结果处理步骤
- 官方来源：
  - https://cloud.ibm.com/apidocs/natural-language-understanding

## 1. 调用前准备

- 注册或登录 IBM Watson Natural Language Understanding 开发者控制台。
- 阅读官方来源中的快速开始、API Reference 和认证章节。
- 确认账号已开通对应产品、项目、区域或模型权限。
- 准备调用所需的模型名、资源 ID、项目 ID 或 workspace 参数。

## 2. 鉴权方式

- IAM bearer token 或 API key。
- 密钥应通过环境变量或密钥管理服务注入，不要写入源码、日志或知识库正文中的真实凭证。
- 请求前确认 token 的作用域、地域和有效期；出现 401 或 403 时优先检查权限和 endpoint 配置。

## 3. 基础调用信息

- 提交 text 或 url 及 features 配置，读取情感、实体、关键词等分析结果。
- 通常使用 HTTPS 与 JSON 请求；HTTP 方法、版本号、请求头和响应结构以官方来源的当前版本为准。
- 对异步任务应保存任务 ID，并按官方规定轮询状态，不要重复提交造成重复计费。

## 4. 最小调用流程

1. 在官方控制台创建应用、项目或服务凭证。
2. 根据官方文档选择区域、模型、资源和 API 版本。
3. 设置认证请求头、Content-Type 与必要的版本字段。
4. 提交 JSON 请求或使用官方 SDK 发起调用。
5. 校验 HTTP 状态码和业务错误字段，记录请求 ID 或 trace ID。
6. 对返回内容进行结构化解析，并保存来源文档和版本信息。

## 5. 请求示例骨架

```bash
curl -X POST "<official-endpoint>" \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"<model>","input":"<input>"}'
```

示例中的 endpoint、model 和 input 仅表示字段位置，实际值必须替换为官方文档当前版本给出的内容。

## 6. 结果处理与错误排查

- 先检查 HTTP 状态码，再解析响应中的 request ID、error code、message 和业务结果字段。
- 429 或配额错误通常需要降低并发、退避重试或申请配额；5xx 错误应记录请求 ID 后按官方建议重试。
- 不同区域、模型版本和账号套餐可能返回不同字段，生产代码应保留兼容性校验。

## 7. 适合入库的检索问法

- IBM Watson Natural Language Understanding 的 API Key 如何配置？
- IBM Watson Natural Language Understanding 的 endpoint、模型名和请求体如何填写？
- IBM Watson Natural Language Understanding 返回 401、403、429 或 5xx 时如何排查？
- IBM Watson Natural Language Understanding 的异步任务如何查询状态和获取结果？
