# Hyperbolic Inference：API 调用步骤草稿

- 平台名称：Hyperbolic Inference
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.hyperbolic.xyz/docs/getting-started
  - https://docs.hyperbolic.xyz/docs/inference
  - https://docs.hyperbolic.xyz/docs/text-generation-apis
  - https://docs.hyperbolic.xyz/docs/integrations

## 1. 调用前准备

- 注册 Hyperbolic 账号并进入控制台。
- 获取用于推理调用的 API Key。
- 确认使用的是 Serverless Inference 能力。
- 选择目标模型。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer {HYPERBOLIC_API_KEY}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- Hyperbolic 文档将推理能力归类在 `Serverless Inference`。
- 文本生成调用使用 `Text Generation APIs`。
- 文档同时提供 `Integrations` 入口，适合通过兼容客户端或现成 SDK 集成。

## 4. 核心调用步骤

1. 在 Hyperbolic 平台创建并保存 API Key。
2. 确认要调用的模型属于 Serverless Inference 可用范围。
3. 按文本生成 API 要求准备请求头和请求体。
4. 发送文本生成请求，并传入模型名与输入内容。
5. 读取返回结果。
6. 如需通过现成客户端或框架集成，再参考 `Integrations` 章节切换接入方式。

## 5. 结果返回与后续处理

- 文本生成场景通常直接返回模型推理结果。
- 如果业务需要更复杂的框架接入，可继续参考平台的集成文档。

## 6. 常见注意事项

- Hyperbolic 文档将推理、GPU 实例和集群等能力拆成不同模块，接入前先确认你使用的是 `Serverless Inference`，不是 GPU 实例能力。
- 由于平台同时提供基础设施和推理能力，入库时应尽量把“推理 API 调用”和“GPU 实例使用”拆成不同知识点。

## 7. 适合入库的检索问法

- Hyperbolic API 怎么调用
- Hyperbolic Inference 怎么接
- Hyperbolic 文本生成 API 怎么用
- HYPERBOLIC_API_KEY 怎么配置
