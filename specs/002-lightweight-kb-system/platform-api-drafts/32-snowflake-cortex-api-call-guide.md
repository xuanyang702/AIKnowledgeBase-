# Snowflake Cortex REST API：API 调用步骤草稿

- 平台名称：Snowflake Cortex REST API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-rest-api
  - https://docs.snowflake.com/en/user-guide/snowflake-cortex/aisql
  - https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-rest-api
  - https://docs.snowflake.com/en/sql-reference/functions/complete-snowflake-cortex

## 1. 调用前准备

- 准备可用的 Snowflake 账户与权限。
- 确认要调用的是 `Cortex REST API`、`Cortex Agents REST API`，还是 SQL/函数式能力。
- 选择目标模型或目标 Agent 能力。

## 2. 鉴权方式

- Cortex REST API 通过 Snowflake 账户侧认证与权限体系进行访问。
- 接入前应先确认 API 访问所需的账户、角色与权限配置。

## 3. 基础调用信息

- Snowflake Cortex 提供 REST API 用于低延迟交互式 AI 场景。
- 官方说明中，REST API 适合：
  - `Complete API`
  - `Embed API`
  - `Agents API`
- 对于批量处理，官方更推荐 SQL / AI Functions。

## 4. 核心调用步骤

1. 确认你的 Snowflake 账户已具备 Cortex 可用权限。
2. 选择要调用的 API 类型，例如 `Complete API`、`Embed API` 或 `Agents API`。
3. 如果是交互式调用，优先使用 Cortex REST API。
4. 如果是批量表数据处理，则优先考虑 SQL / AI Functions。
5. 按对应 API 文档组织请求并发送。
6. 解析返回结果。

## 5. 结果返回与后续处理

- `Complete API` 适合简单推理调用。
- `Agents API` 适合更偏 Agent 对象管理和交互的场景。
- 如果只是批量处理文本、表格或管道任务，Snowflake 更推荐 SQL 层的 Cortex AI Functions。

## 6. 常见注意事项

- Snowflake Cortex 不是单一聊天 API，它同时有 SQL 函数式入口和 REST API 入口。
- 官方建议：低延迟交互场景用 REST API；批处理场景优先用 SQL / AI Functions。
- `COMPLETE` 这一旧函数仍存在，但文档提示新场景应优先转向更规范的接口能力。

## 7. 适合入库的检索问法

- Snowflake Cortex API 怎么调用
- Snowflake Cortex REST API 怎么用
- Snowflake Cortex Agents API 怎么请求
- Snowflake Complete API 和 SQL 函数怎么选
