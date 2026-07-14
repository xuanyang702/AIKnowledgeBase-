# Azure AI Foundry / Azure OpenAI：API 调用步骤草稿

- 平台名称：Azure AI Foundry / Azure OpenAI
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://learn.microsoft.com/en-us/azure/foundry/openai/api-version-lifecycle
  - https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/chatgpt
  - https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/responses
  - https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/endpoints

## 1. 调用前准备

- 创建 Azure 资源并部署模型。
- 获取 Azure OpenAI / Foundry 的 endpoint 与 API Key。
- 确认使用 `Responses API` 还是 `Chat Completions API`。

## 2. 鉴权方式

- 常见方式是通过 API Key 鉴权。
- 接入时通常需要同时配置：
  - `base_url`
  - `api_key`

## 3. 基础调用信息

- Microsoft 当前文档建议优先使用 `Responses API`。
- `base_url` 常见两种格式：
  - `https://YOUR-RESOURCE-NAME.openai.azure.com/openai/v1/`
  - `https://YOUR-RESOURCE-NAME.services.ai.azure.com/openai/v1/`
- 也支持 `chat completions` 风格调用。

## 4. 核心调用步骤

1. 在 Azure 中部署模型。
2. 获取模型推理 endpoint 与 API Key。
3. 如果是新接入，优先选择 `Responses API`。
4. 向 `/openai/v1/responses` 发送请求，并传入 `model` 与 `input`。
5. 如果兼容旧式调用，可继续使用 `chat completions` 风格接口。
6. 解析返回内容。

## 5. 结果返回与后续处理

- `Responses API` 支持更统一的状态式多轮响应能力。
- 如果业务仍沿用旧式聊天调用，可以继续使用 `chat completions`，但建议逐步统一到 `Responses API`。

## 6. 常见注意事项

- Azure AI Foundry / Azure OpenAI 当前同时存在 `Responses API` 与 `Chat Completions` 两种主要接入方式。
- 接入前要确认模型是否支持你选择的 API 形态。
- 实际请求中的 `model` 常常对应部署名，而不是裸模型名，这一点和部分独立 API 平台不同。

## 7. 适合入库的检索问法

- Azure AI Foundry API 怎么调用
- Azure OpenAI Responses API 怎么用
- Azure OpenAI Chat Completions 怎么请求
- Azure endpoint 和 API Key 怎么配置
