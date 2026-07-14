# PlayHT API：API 调用步骤草稿

- 平台名称：PlayHT API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.play.ht/reference/api-getting-started
  - https://docs.play.ht/reference
  - https://docs.play.ht/reference/api-generate-tts-audio-stream
  - https://docs.play.ht/reference/models

## 1. 调用前准备

- 注册 PlayHT 账号。
- 在控制台生成 `User ID` 和 `API Key`。
- 确认使用的是文本转语音 HTTP API，还是流式 TTS / SDK 调用方式。

## 2. 鉴权方式

- PlayHT HTTP API 需要 `User ID` 和 `API Key`。
- 官方 quickstart 说明应先在 dashboard 生成这两个认证字段。

## 3. 基础调用信息

- PlayHT 提供统一 API Reference。
- 文本转语音可通过 HTTP API 调用。
- 也支持流式 TTS 与 SDK 调用。

## 4. 核心调用步骤

1. 在 dashboard 生成 `User ID` 和 `API Key`。
2. 选择要调用的模型，例如 `Play3.0-mini`。
3. 如果使用 SDK，先初始化 SDK 并传入 `userId` 与 `apiKey`。
4. 如果使用 HTTP API，按接口要求准备请求头和请求体。
5. 发送文本转语音请求。
6. 读取返回音频或音频流结果。

## 5. 结果返回与后续处理

- HTTP API 更适合标准后端集成。
- 流式 TTS 更适合低延迟语音交互场景。
- 如果需要音色管理、模型选择或语音克隆，应继续查看模型与音色相关文档。

## 6. 常见注意事项

- PlayHT 的鉴权不是单独一个 Bearer token，而是 `User ID + API Key` 组合。
- 文本转语音和流式语音生成调用方式不同，后续建议拆成两个更细的知识点。
- 模型能力差异较大，调用前应先固定所用模型和语种范围。

## 7. 适合入库的检索问法

- PlayHT API 怎么调用
- PlayHT User ID 和 API Key 怎么配置
- PlayHT 文本转语音怎么请求
- PlayHT 流式 TTS 怎么接
