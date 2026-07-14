# Notion API：API 调用步骤草稿

- 平台名称：Notion API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developers.notion.com/guides/get-started/overview
  - https://developers.notion.com/guides/get-started/quick-start
  - https://developers.notion.com/reference/authentication
  - https://developers.notion.com/guides/get-started/personal-access-tokens

## 1. 调用前准备

- 注册或登录 Notion 账号。
- 确认使用 `Personal Access Token`、内部连接，还是 OAuth 公共连接。
- 准备要访问的页面、数据库或数据源对象。

## 2. 鉴权方式

- Notion API 使用 Bearer token。
- 官方要求在请求头中设置：
  - `Authorization: Bearer {token}`
  - `Notion-Version: 2026-03-11`
  - `Content-Type: application/json`

## 3. 基础调用信息

- Notion API 可以读写 pages、databases、data sources、users 等对象。
- 官方 quickstart 给出了使用 `Personal Access Token` 创建页面的最小调用流程。

## 4. 核心调用步骤

1. 在 Developer portal 创建 `Personal Access Token`，或创建内部/公共连接。
2. 将目标页面或数据库共享给对应连接或 token 身份。
3. 在请求头中设置 `Authorization`、`Notion-Version` 和 `Content-Type`。
4. 选择目标接口，例如创建页面、查询数据库、搜索内容。
5. 发送请求并传入相应 JSON 请求体。
6. 读取返回结果。

## 5. 结果返回与后续处理

- 如果只是快速验证接入，可先从“创建页面”或“搜索”接口开始。
- 如果要做数据库同步、知识管理或页面自动化，后续应继续拆解到 `pages`、`databases`、`search` 等更细的知识点。

## 6. 常见注意事项

- `Personal Access Token` 没有 OAuth 流程，但权限范围受所选 workspace 和能力控制。
- Notion API 的关键前提不是只有 token，还包括“内容是否共享给该连接”。
- 所有请求都应显式设置 `Notion-Version`，避免接口版本变化带来不兼容。

## 7. 适合入库的检索问法

- Notion API 怎么调用
- Notion Personal Access Token 怎么创建
- Notion Bearer token 和 Notion-Version 怎么配
- Notion 数据库查询 API 怎么用
