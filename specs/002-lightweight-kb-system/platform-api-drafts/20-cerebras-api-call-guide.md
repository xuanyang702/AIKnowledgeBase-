# Cerebras Inference：API 调用步骤草稿

- 平台名称：Cerebras Inference
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://inference-docs.cerebras.ai/quickstart
  - https://inference-docs.cerebras.ai/resources/openai
  - https://inference-docs.cerebras.ai/

## 1. 调用前准备

- 在 Cerebras Cloud Console 创建 `CEREBRAS_API_KEY`。
- 选择使用 Cerebras 官方 SDK，还是 OpenAI 兼容方式。
- 选择目标模型，例如当前支持的推理模型。

## 2. 鉴权方式

- 使用 API Key 鉴权。
- 使用官方 SDK 时，通常通过环境变量读取 `CEREBRAS_API_KEY`。
- OpenAI 兼容方式下，按兼容客户端的 API Key 配置方式传入。

## 3. 基础调用信息

- 文档说明 Cerebras API 与 OpenAI 客户端“基本兼容”。
- OpenAI 兼容基础地址：
  - `https://api.cerebras.ai/v1`
- Quickstart 默认以 `chat completions` 形式展示首个推理请求。

## 4. 核心调用步骤

1. 登录 Cloud Console，创建 API Key。
2. 把密钥配置为环境变量 `CEREBRAS_API_KEY`。
3. 选择使用 Cerebras SDK 或 OpenAI 兼容客户端。
4. 如果走兼容方式，配置 `base_url` 为 `https://api.cerebras.ai/v1`。
5. 发送聊天补全请求，并传入 `model` 和 `messages`。
6. 读取返回结果。

## 5. 结果返回与后续处理

- 普通对话场景通常直接读取聊天补全结果。
- 如果后续使用 Structured Outputs、Reasoning、Tool Calling 等能力，需要按对应能力文档扩展请求参数。

## 6. 常见注意事项

- Cerebras 提供官方 SDK 和 OpenAI 兼容两种接入方式，导入知识库时建议后续拆成两个知识点。
- API Key 在控制台创建后应安全保存，通常通过环境变量注入。
- 接入前应先确认所选模型是否支持你需要的能力，例如推理、结构化输出或工具调用。

## 7. 适合入库的检索问法

- Cerebras API 怎么调用
- Cerebras OpenAI 兼容接口怎么接
- Cerebras chat completions 怎么请求
- CEREBRAS_API_KEY 怎么配置
