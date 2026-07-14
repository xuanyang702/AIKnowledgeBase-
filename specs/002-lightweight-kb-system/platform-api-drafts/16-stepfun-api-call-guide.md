# 阶跃星辰 StepFun：API 调用步骤草稿

- 平台名称：阶跃星辰 StepFun 开放平台
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://platform.stepfun.com/docs/zh/step-plan/quick-start
  - https://platform.stepfun.com/docs/zh/api-reference/responses/responses-create
  - https://platform.stepfun.com/docs/zh/api-reference/chat/chat-completion-create
  - https://platform.stepfun.com/docs/zh/faq/common-questions

## 1. 调用前准备

- 确认账号已开通可用的 Step Plan。
- 在 Step 开放平台创建 `API Key`。
- 选择使用 OpenAI 兼容的 `Chat Completions API`，或 `Responses API`。

## 2. 鉴权方式

- 使用平台 API Key 进行鉴权。
- 兼容 OpenAI 风格调用时，服务端需传递自己的 Step API Key。

## 3. 基础调用信息

- Chat Completions API Base URL：
  - `https://api.stepfun.com/step_plan/v1`
- Responses API 入口：
  - `POST https://api.stepfun.com/v1/responses`
- 常见验证模型：
  - `step-3.7-flash`

## 4. 核心调用步骤

1. 开通 Step Plan 并创建 API Key。
2. 选择要使用的接口协议。
3. 如果走 OpenAI 兼容方式，配置 `Base URL` 为 `https://api.stepfun.com/step_plan/v1`。
4. 如果走 Responses API，则调用 `/v1/responses`。
5. 在请求体中传入模型名和输入内容。
6. 读取返回结果。

## 5. 结果返回与后续处理

- Chat Completions 和 Responses API 返回结构不同，业务侧要按所选接口分别解析。
- 多轮对话或工具调用场景下，需要继续维护上下文和工具结果。

## 6. 常见注意事项

- StepFun 同时支持 OpenAI 兼容和 Anthropic 兼容等多种接入方式，导入知识库时要明确区分协议。
- 兼容接入时最容易出错的是 `Base URL` 与协议不匹配。
- 官方 FAQ 明确说明可以兼容 LangChain 与 OpenAI SDK，但前提是 endpoint、model 和 API Key 配置正确。

## 7. 适合入库的检索问法

- StepFun API 怎么调用
- 阶跃星辰 OpenAI 兼容接口怎么接
- StepFun Responses API 怎么用
- step-3.7-flash 怎么请求
