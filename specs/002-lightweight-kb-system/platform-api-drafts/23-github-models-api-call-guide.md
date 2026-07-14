# GitHub Models：API 调用步骤草稿

- 平台名称：GitHub Models
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.github.com/en/github-models/quickstart
  - https://docs.github.com/github-models/prototyping-with-ai-models
  - https://docs.github.com/en/rest/models/catalog

## 1. 调用前准备

- 确认 GitHub 账号已可使用 GitHub Models。
- 在 GitHub Models 页面选择要实验或调用的模型。
- 准备 GitHub 认证信息。

## 2. 鉴权方式

- GitHub Models 使用 GitHub 凭证进行 API 调用。
- 具体认证方式应按当前 GitHub Models quickstart 文档执行。

## 3. 基础调用信息

- GitHub Models 是 GitHub 提供的推理 API 能力。
- 官方 quickstart 说明可以直接通过 API 或 GitHub Actions 运行模型。
- GitHub 还提供 Models Catalog 的 REST API，用于查询可用模型列表。

## 4. 核心调用步骤

1. 进入 GitHub Models 页面选择一个模型。
2. 在 Playground 中验证模型可用性。
3. 按 quickstart 中给出的 API 方式组织请求。
4. 使用 GitHub 凭证完成认证。
5. 发送模型调用请求。
6. 读取模型输出结果。

## 5. 结果返回与后续处理

- 若只是验证模型，可先在 Playground 中试用。
- 若要接入代码，可继续转到 API 或 GitHub Actions 场景。
- 若要查询可用模型和能力边界，可使用 Models Catalog REST API。

## 6. 常见注意事项

- GitHub Models 当前部分能力仍处于 public preview，具体行为和限制可能调整。
- GitHub Models 更强调“通过 GitHub 凭证直接试用模型”，与独立 API 平台的密钥管理方式不完全一样。
- 如果业务目标是“先选模型再调用”，适合把“Models Catalog 查询”和“模型调用”拆成两个知识点。

## 7. 适合入库的检索问法

- GitHub Models API 怎么调用
- GitHub Models Quickstart 怎么做
- GitHub Models 怎么认证
- GitHub Models catalog API 怎么查模型
