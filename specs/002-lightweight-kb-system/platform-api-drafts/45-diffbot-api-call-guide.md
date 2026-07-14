# Diffbot API：API 调用步骤草稿

- 平台名称：Diffbot API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.diffbot.com/reference/authentication
  - https://docs.diffbot.com/docs/introduction-to-custom-api
  - https://docs.diffbot.com/reference/retrieve-a-custom-api
  - https://docs.diffbot.com/docs/getting-started-with-crawl

## 1. 调用前准备

- 注册 Diffbot 账号并获取 Diffbot token。
- 确认本次要调用的是：
  - Extract / Analyze 类提取接口
  - Knowledge Graph Enhance
  - Custom API
  - Crawl API
- 选择目标 URL 或规则配置方式。

## 2. 鉴权方式

- Diffbot 通过 `token` 参数进行认证。
- 官方文档示例中，认证方式是把 token 放到请求 URL 中。

## 3. 基础调用信息

- 提取类请求示例：
  - `GET https://api.diffbot.com/v3/analyze?token=YOURDIFFBOTTOKEN&url=...`
- Knowledge Graph 增强示例：
  - `POST https://kg.diffbot.com/kg/v3/enhance?token=YOURDIFFBOTTOKEN`
- Custom API 创建示例：
  - `POST https://api.diffbot.com/v3/custom?token=YOURDIFFBOTTOKEN`

## 4. 核心调用步骤

1. 在 Diffbot Dashboard 获取 token。
2. 根据业务场景选择接口类型。
3. 如果是网页提取，准备目标页面 URL 并调用 Analyze / Extract 类接口。
4. 如果是知识图谱增强，构造实体 JSON 并 POST 到 Knowledge Graph 接口。
5. 如果是自定义规则提取，先构造 Custom API ruleset，再 POST 到 `/v3/custom`。
6. 解析返回 JSON 结果。

## 5. 结果返回与后续处理

- Extract / Analyze 接口返回结构化网页内容。
- Enhance 接口返回实体增强结果。
- Custom API 返回的是自定义规则驱动的提取结果，且可通过同一 `api + urlPattern` 组合持续覆盖更新。
- Crawl API 更适合批量站点抓取与集合式处理。

## 6. 常见注意事项

- Diffbot 的 token 是 URL 参数式认证，不是常见 Bearer token 头。
- `Custom API` 的唯一标识由 `api + urlPattern` 组合决定；同组合再次提交会覆盖已有规则。
- `Crawl API` 不是所有套餐都默认可用，官方文档明确提到它受套餐限制。
- 不同 API 类型差异很大，后续建议拆成 `Analyze`、`Custom API`、`Knowledge Graph`、`Crawl` 几条独立知识点。

## 7. 适合入库的检索问法

- Diffbot API 怎么调用
- Diffbot token 怎么配置
- Diffbot Analyze API 怎么请求
- Diffbot Custom API 怎么创建
