# Sourcegraph Cody：API 调用步骤草稿

- 平台名称：Sourcegraph Cody / Cody Gateway
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://sourcegraph.com/cody/api
  - https://sourcegraph.com/docs/cody/capabilities/model-configuration
  - https://sourcegraph.com/docs/cody/clients

## 1. 调用前准备

- 准备可用的 Sourcegraph / Cody 账号或企业环境。
- 确认你要接入的是 Cody 客户端能力，还是通过 Gateway / API 方式统一访问模型。
- 明确当前使用的模型配置和可用客户端。

## 2. 鉴权方式

- Cody API / Gateway 依赖 Sourcegraph 侧认证与网关访问控制。
- 接入前需要先确认账户、实例或企业网关配置是否已就绪。

## 3. 基础调用信息

- Sourcegraph 更强调 Cody 客户端和网关化能力，而不是单一裸 REST 对话接口。
- 文档重点通常在：
  - Cody 客户端接入
  - 模型配置
  - 统一访问网关

## 4. 核心调用步骤

1. 确认当前 Sourcegraph/Cody 环境具备模型访问能力。
2. 如果从 IDE 或客户端侧接入，先选择对应客户端并完成登录配置。
3. 如果从统一模型网关侧接入，则先确认网关地址和认证方式。
4. 按模型配置文档选择可用模型。
5. 发起请求或通过客户端触发模型能力。
6. 读取返回结果。

## 5. 结果返回与后续处理

- Cody 更适合“代码上下文增强 + 模型访问”场景，而不是只作为一个裸聊天 API。
- 如果是企业内部统一模型出口，后续应继续细化到网关策略、模型配置和客户端能力分层。

## 6. 常见注意事项

- Sourcegraph Cody 的产品定位与独立模型推理平台不同，知识入库时不应按普通 chat completions 平台强行套模板。
- 如果是“怎么用 Cody Gateway / API”，应优先先区分“客户端集成”与“网关访问”。
- 由于 Cody 更偏开发工具链能力，后续建议拆成 `客户端接入`、`模型配置`、`统一网关` 三类知识点。

## 7. 适合入库的检索问法

- Sourcegraph Cody API 怎么接
- Cody Gateway 怎么用
- Cody 模型配置怎么做
- Sourcegraph Cody 客户端怎么接入
