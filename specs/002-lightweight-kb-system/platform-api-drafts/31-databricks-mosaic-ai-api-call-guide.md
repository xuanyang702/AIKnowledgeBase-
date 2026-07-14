# Databricks Mosaic AI / Model Serving：API 调用步骤草稿

- 平台名称：Databricks Mosaic AI / Model Serving
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.databricks.com/aws/en/machine-learning/model-serving/
  - https://docs.databricks.com/aws/en/machine-learning/foundation-model-apis/
  - https://docs.databricks.com/aws/en/machine-learning/model-serving/create-manage-serving-endpoints
  - https://docs.databricks.com/aws/en/machine-learning/foundation-models/external-models/

## 1. 调用前准备

- 准备 Databricks workspace。
- 确认使用的是 `Model Serving`、`Foundation Model APIs`，还是 `External Models`。
- 创建或选择一个 serving endpoint。
- 准备访问令牌或对应的提供方凭证。

## 2. 鉴权方式

- Databricks Model Serving 通过 Databricks 凭证访问 serving endpoint。
- 如果是 `External Models`，还需要在 Databricks 中配置上游模型提供方的 API key 或认证字段。

## 3. 基础调用信息

- Databricks 的核心抽象是 `serving endpoint`。
- 每个部署完成的模型或基础模型接口都可以通过 REST API 访问。
- `Foundation Model APIs` 用于直接访问 Databricks 托管的基础模型。
- `External Models` 用于通过 Databricks 统一代理 OpenAI、Anthropic 等外部模型。

## 4. 核心调用步骤

1. 在 Databricks 中创建或选择一个 serving endpoint。
2. 如果要调用 Databricks 托管基础模型，使用 `Foundation Model APIs`。
3. 如果要通过 Databricks 代理外部模型，先在 `External Models` 中配置提供方凭证。
4. 获取 serving endpoint 的 REST API 调用方式。
5. 构造请求体并发送推理请求。
6. 解析返回结果。

## 5. 结果返回与后续处理

- 结果会通过 serving endpoint 的 REST API 返回。
- 如果业务场景是统一治理多个外部模型，Databricks 更适合作为统一访问层，而不是直接替代底层模型提供方。

## 6. 常见注意事项

- Databricks 同时支持自定义模型、托管基础模型和外部模型三类 serving 场景，入库时建议后续拆成更细的知识点。
- `External Models` 的核心价值是统一凭证管理和治理，并不等于 Databricks 自己托管所有底层模型。
- 如果只是问“Databricks API 怎么调用”，应先区分到底是 `serving endpoint`、`foundation model api`，还是 `external models`。

## 7. 适合入库的检索问法

- Databricks Mosaic AI API 怎么调用
- Databricks Model Serving 怎么请求
- Databricks Foundation Model APIs 怎么用
- Databricks External Models 怎么接
