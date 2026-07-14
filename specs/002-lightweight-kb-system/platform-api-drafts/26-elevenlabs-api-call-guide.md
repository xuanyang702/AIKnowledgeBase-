# ElevenLabs API：API 调用步骤草稿

- 平台名称：ElevenLabs API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://elevenlabs.io/docs/api-reference/introduction
  - https://elevenlabs.io/docs/api-reference/authentication
  - https://elevenlabs.io/docs/api-reference/text-to-speech/convert
  - https://elevenlabs.io/docs/api-reference/speech-to-text/convert

## 1. 调用前准备

- 注册 ElevenLabs 账号。
- 在控制台获取 ElevenLabs API Key。
- 确认本次要调用的是语音合成、语音转写，还是语音克隆等能力。

## 2. 鉴权方式

- ElevenLabs API 使用 API Key 鉴权。
- 常见做法是在请求头中传入平台要求的 API key 字段。
- 根据具体接口，仍需同时传入 `Content-Type` 或 multipart 表单头。

## 3. 基础调用信息

- ElevenLabs 提供统一的 API Reference。
- 语音合成能力有文本转语音接口。
- 语音转写能力有单独的 speech-to-text 接口。

## 4. 核心调用步骤

1. 获取 API Key。
2. 明确要调用的具体能力，例如文本转语音或语音转写。
3. 根据能力页面准备请求头与请求体。
4. 如果是文本转语音，传入 voice、文本内容和语音参数。
5. 如果是语音转写，上传音频文件或提供音视频源地址。
6. 读取返回的音频、文本或任务结果。

## 5. 结果返回与后续处理

- 文本转语音通常直接返回音频内容或音频结果。
- 语音转写则返回转写文本及相关元数据。
- 若涉及 webhook 或流式能力，应按对应接口文档扩展处理逻辑。

## 6. 常见注意事项

- ElevenLabs 的能力跨度较大，文本转语音、语音转写、语音克隆、Agents 不应混成一条文档。
- 某些接口是 JSON 请求，某些接口是 multipart/form-data，请求格式需要按具体能力页面区分。
- 生产接入前应先固定能力边界，否则“ElevenLabs API 怎么调用”容易过泛。

## 7. 适合入库的检索问法

- ElevenLabs API 怎么调用
- ElevenLabs 文本转语音怎么请求
- ElevenLabs 语音转写怎么调用
- ElevenLabs API Key 怎么配置
