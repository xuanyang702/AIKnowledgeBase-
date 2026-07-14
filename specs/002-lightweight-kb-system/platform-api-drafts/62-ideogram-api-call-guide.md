# Ideogram AI API：API 调用步骤草稿

- 平台名称：Ideogram AI API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developer.ideogram.ai/api-reference/api-reference/generate-v3
  - https://developer.ideogram.ai/api-reference/api-reference/generate-v4

## 1. 调用前准备

- 先在 Ideogram 开发者平台创建可用 API Key。
- 明确你要调用的能力版本：
  - Ideogram 3.0 可用 `generate-v3`
  - Ideogram 4.0 可用 `generate-v4`
- 如果只是验证最小可用链路，优先从同步生成接口开始。

## 2. 鉴权方式

- 官方文档明确使用 API Key 鉴权。
- 请求头中传递：
  - `Api-Key: <你的 API Key>`

## 3. 基础调用信息

- Ideogram 3.0 生成接口文档给出：
  - 路径：`POST /v1/ideogram-v3/generate`
- Ideogram 4.0 生成接口文档给出：
  - 路径：`POST /v1/ideogram-v4/generate`
- 官方旧版文档还保留了 legacy 生成接口：
  - `POST https://api.ideogram.ai/generate`
- 最小调用时的核心参数：
  - V3：`prompt`
  - V4：`text_prompt` 或 `json_prompt`

## 4. 核心调用步骤

1. 在 Ideogram 控制台生成 API Key。
2. 选择一个生成接口版本；最容易上手的是同步生成接口。
3. 在请求头中加入 `Api-Key`。
4. 如果使用 Ideogram 3.0 生成接口，传入至少一个 `prompt`。
5. 如有需要，再补 `resolution`、`aspect_ratio`、`seed` 等可选参数。
6. 发送请求后读取响应里的图片结果。
7. 官方说明图片链接只在有限时间内可用，若要长期保存，需要主动下载。

## 5. 结果返回与后续处理

- 官方响应结构会返回：
  - `created`
  - `data`
- `data` 内的图片对象通常包含：
  - `prompt`
  - `resolution`
  - `seed`
  - `url`
- 如果后续要做图像编辑、重绘、放大或描述，也都可以沿用同一个 `Api-Key` 头。

## 6. 常见注意事项

- Ideogram 3.0 与 4.0 的请求格式不完全相同，接入时不要混写字段。
- V4 文档说明 `text_prompt` 与 `json_prompt` 互斥，只能二选一。
- 部分图像相关接口要求 `multipart/form-data`，但最小文本生图链路通常从生成接口开始即可。

## 7. 适合入库的检索问法

- Ideogram API 怎么调用
- Ideogram Api-Key 怎么传
- Ideogram 3.0 生成接口怎么用
- Ideogram 4.0 `text_prompt` 怎么传
