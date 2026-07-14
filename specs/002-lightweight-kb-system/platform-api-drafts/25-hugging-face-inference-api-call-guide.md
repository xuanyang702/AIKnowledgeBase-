# Hugging Face Inference API：API 调用步骤草稿

- 平台名称：Hugging Face Inference API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://huggingface.co/docs/api-inference/index
  - https://huggingface.co/docs/api-inference/getting-started
  - https://huggingface.co/docs/api-inference/tasks/chat-completion

## 1. 调用前准备

- 注册 Hugging Face 账号。
- 在 Hugging Face 账户中创建 Access Token。
- 确认使用的是 Serverless Inference / Inference API。
- 选择要调用的模型或任务类型。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer {HF_TOKEN}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- Hugging Face 提供统一的 Inference API 文档入口。
- 不同任务会对应不同接口形式。
- 聊天补全场景有单独的 `chat-completion` 任务文档。

## 4. 核心调用步骤

1. 在 Hugging Face 账户中创建访问令牌。
2. 选择目标模型或任务。
3. 根据所选任务类型确认请求路径和请求体结构。
4. 在请求头里使用 `Authorization: Bearer {HF_TOKEN}`。
5. 发送推理请求，并传入输入文本、消息或其他业务参数。
6. 读取响应结果。

## 5. 结果返回与后续处理

- 不同任务返回结构不同，接入前应先固定你要支持的任务类型。
- 聊天补全、文本生成、Embedding 等能力建议拆成独立知识点入库。

## 6. 常见注意事项

- Hugging Face Inference API 覆盖任务非常多，不能把所有任务混成一条“调用说明”。
- 如果业务主要是对话场景，优先参考 `chat-completion` 任务页，而不是只看总入口。
- 模型是否可通过 Inference API 直接调用，要以具体模型与任务页面为准。

## 7. 适合入库的检索问法

- Hugging Face Inference API 怎么调用
- Hugging Face chat completion 怎么用
- Hugging Face token 怎么配置
- Hugging Face Serverless Inference 怎么接
