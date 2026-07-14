# 百川智能开放平台：API 调用步骤草稿

- 平台名称：百川智能开放平台
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://platform.baichuan-ai.com/docs/api

## 1. 调用前准备

- 在百川开放平台获取 API Key。
- 确认使用聊天补全或其他目标能力接口。
- 选择目标模型。

## 2. 鉴权方式

- 官方文档采用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer {BAICHUAN_API_KEY}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- 文档提供聊天补全接口能力。
- 文档中可见 `chat/completions` 风格调用方式。

## 4. 核心调用步骤

1. 在平台侧创建并保存 API Key。
2. 选择目标模型。
3. 按文档要求准备请求头和请求体。
4. 以 `Authorization: Bearer ...` 方式传递 API Key。
5. 发送聊天补全请求。
6. 从响应中读取模型结果。

## 5. 结果返回与后续处理

- 正常返回时可直接提取模型输出。
- 如需多轮对话，应继续维护消息历史。

## 6. 常见注意事项

- Bearer 鉴权头是百川文档中的关键接入点。
- 平台同时提供多种能力页面，导入知识库时应尽量按“聊天补全”“Embedding”等能力拆开。

## 7. 适合入库的检索问法

- 百川 API 怎么调用
- 百川 Authorization Bearer 怎么传
- 百川 chat completions 怎么请求
- 百川开放平台 API Key 怎么用
