# OVHcloud AI Endpoints：API 调用步骤草稿

- 平台名称：OVHcloud AI Endpoints
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.ovhcloud.com/en/guides/public-cloud/ai-machine-learning/ai-endpoints-getting-started
  - https://docs.ovhcloud.com/en/guides/public-cloud/ai-machine-learning/ai-endpoints-responses-api
  - https://docs.ovhcloud.com/en/guides/public-cloud/ai-machine-learning/ai-endpoints-function-calling
  - https://docs.ovhcloud.com/en/guides/public-cloud/ai-machine-learning/ai-endpoints-capabilities

## 1. 调用前准备

- 开通 OVHcloud Public Cloud 项目并启用 AI Endpoints。
- 在控制台创建 AI Endpoints API key。
- 选择要使用的模型和访问模式。

## 2. 鉴权方式

- 支持匿名访问和带 API access key 的认证访问。
- 官方建议在生产或更高配额场景下使用 API key。
- 认证方式通常通过环境变量或请求头传入自己的访问令牌。

## 3. 基础调用信息

- OVHcloud AI Endpoints 提供 OpenAI 兼容接口。
- 官方文档说明：
  - `Responses API` 的入口是 `/v1/responses`
  - 也支持 `v1/chat/completions`
- OpenAI 兼容基础地址示例：
  - `https://oai.endpoints.kepler.ai.cloud.ovh.net/v1`

## 4. 核心调用步骤

1. 在 OVHcloud 控制台创建 AI Endpoints API key。
2. 选择目标模型。
3. 以 OpenAI 兼容方式初始化客户端，配置 `base_url` 和 `api_key`。
4. 如果使用新式接口，优先调用 `/v1/responses`。
5. 如果使用聊天补全兼容方式，则调用 `/v1/chat/completions`。
6. 在请求体中传入模型名和输入内容，读取返回结果。

## 5. 结果返回与后续处理

- `Responses API` 适合新接入场景，也支持结构化输出、工具调用和多轮对话等能力。
- 如果需要函数调用或结构化输出，可以继续按官方对应能力文档补充参数。

## 6. 常见注意事项

- OVHcloud 文档明确区分匿名访问和带 API key 的认证访问，速率限制不同。
- 生产场景下应优先使用 API key，否则请求频率限制较低。
- 同一平台文档里同时存在 `Responses API` 和 `Chat Completions API`，后续入库时建议拆分成更细颗粒度知识点。

## 7. 适合入库的检索问法

- OVHcloud AI Endpoints API 怎么调用
- OVHcloud Responses API 怎么用
- OVHcloud OpenAI 兼容接口怎么接
- OVHcloud AI Endpoints API key 怎么配置
