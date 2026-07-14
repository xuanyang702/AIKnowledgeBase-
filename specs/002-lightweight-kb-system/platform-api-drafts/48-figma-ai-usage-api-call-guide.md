# Figma AI Usage API：API 调用步骤草稿

- 平台名称：Figma AI Usage API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developers.figma.com/docs/rest-api/ai-usage/
  - https://developers.figma.com/docs/rest-api/ai-usage-endpoints/
  - https://developers.figma.com/docs/rest-api/authentication/

## 1. 调用前准备

- 你的组织必须是 Figma Enterprise plan。
- 调用方必须是组织管理员。
- 需要先创建 `plan access token`。
- 该 token 必须具备 `org:ai_metering_usage_read` scope。

## 2. 鉴权方式

- Figma AI Usage API 只能使用 `plan access token`。
- 普通 personal access token 或 OAuth token 不能用于该接口。

## 3. 基础调用信息

- 核心接口：
  - `GET /v1/ai_usage/daily`
- 该接口返回按用户、按天统计的 AI credit 使用情况。

## 4. 核心调用步骤

1. 确认组织已开通 Enterprise plan。
2. 由组织管理员创建 `plan access token`。
3. 为该 token 授予 `org:ai_metering_usage_read` scope。
4. 使用该 token 调用 `GET /v1/ai_usage/daily`。
5. 根据需要附带日期或筛选参数。
6. 读取返回的 seat-level 和 plan-level AI credit 使用数据。

## 5. 结果返回与后续处理

- 返回数据会按用户、日期、workspace、team 和 license group 归因。
- 官方文档说明该数据并非实时，通常会有数小时延迟。
- 适合做内部报表、成本归因和 chargeback 流程。

## 6. 常见注意事项

- 该接口不是通用 Figma REST API 的普通能力，而是 Enterprise 专属 AI 计量接口。
- 只有组织管理员创建的 `plan access token` 才能访问。
- 数据可能滞后 5 到 6 小时，不能按实时监控接口使用。

## 7. 适合入库的检索问法

- Figma AI API 怎么调用
- Figma AI Usage API 怎么查
- Figma plan access token 怎么创建
- Figma AI credit 使用量怎么获取
