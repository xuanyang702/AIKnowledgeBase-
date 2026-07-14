# Amazon Bedrock：API 调用步骤草稿

- 平台名称：Amazon Bedrock
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started-api.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys-use.html
  - https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_InvokeModel.html
  - https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started-api-keys.html

## 1. 调用前准备

- 开通 AWS 账号并获取 Amazon Bedrock 使用权限。
- 确认模型调用所需的 IAM 权限或 Bedrock API Key。
- 选择要调用的模型。

## 2. 鉴权方式

- Amazon Bedrock 支持传统 AWS 凭证方式，也支持 API Key。
- 使用 API Key 时，可通过 Bearer token 风格认证。
- 官方还支持通过环境变量 `AWS_BEARER_TOKEN_BEDROCK` 传递 API Key。

## 3. 基础调用信息

- Bedrock Runtime 提供模型推理 API。
- 常见推理操作包括：
  - `InvokeModel`
  - `InvokeModelWithResponseStream`
- 官方还提供基于 API Key 的快速开始流程。

## 4. 核心调用步骤

1. 先配置传统 AWS 凭证，或创建 Bedrock API Key。
2. 确认当前账号对目标模型有调用权限。
3. 选择使用 `InvokeModel` 还是其他推理接口。
4. 构造请求体，传入 prompt 或模型输入参数。
5. 发送推理请求。
6. 读取模型输出或流式响应结果。

## 5. 结果返回与后续处理

- 普通调用可直接读取推理结果。
- 流式调用需要逐段消费返回内容。
- 不同模型的请求参数和返回字段可能不同，应进一步查看具体模型的参数说明。

## 6. 常见注意事项

- Bedrock 的通用入口统一，但不同模型的请求参数并不完全一样。
- 如果使用 API Key，官方建议根据场景选择短期或长期 key。
- 如果只做快速接入，可以先用 API Key；如果要长期生产化，仍要评估 IAM 与权限治理方式。

## 7. 适合入库的检索问法

- Amazon Bedrock API 怎么调用
- Bedrock API Key 怎么用
- Bedrock InvokeModel 怎么请求
- Bedrock 流式调用怎么接
