# Murf API：API 调用步骤草稿

- 平台名称：Murf API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://murf.ai/api/docs/api-reference/authentication/generate-token
  - https://murf.ai/api/docs/api-reference/text-to-speech/stream-input
  - https://murf.ai/api/docs/api-reference/voices/get-voices
  - https://murf.ai/api/docs/api-reference

## 1. 调用前准备

- 注册 Murf 账号并获取 API Key。
- 确认本次要调用的是文本转语音、流式语音、翻译、配音还是其他能力。
- 如需语音合成，先确定要使用的 voice 与模型。

## 2. 鉴权方式

- Murf API 的第一步通常是先通过 API Key 换取 auth token。
- 认证入口：
  - `GET https://api.murf.ai/v1/auth/token`
- 获取 token 后，再用该 token 调用后续能力接口。

## 3. 基础调用信息

- Murf 文档将能力拆为：
  - Text to Speech - Streaming
  - Text to Speech - Non-Streaming
  - Voices
  - Voice Changer
  - Translation
  - Dubbing
- 流式文本转语音支持 WebSocket 方式。

## 4. 核心调用步骤

1. 在 Murf 平台获取 API Key。
2. 调用 `/v1/auth/token` 获取 auth token。
3. 根据业务场景选择非流式 TTS、流式 TTS 或其他能力。
4. 如果要先选音色，可先调用 voices 相关接口。
5. 如果是流式语音生成，连接对应 WebSocket / streaming 地址。
6. 发送文本或任务参数，读取返回音频流或任务结果。

## 5. 结果返回与后续处理

- 文本转语音通常返回音频内容、音频流或任务对象。
- 如果是更复杂的配音、翻译或项目型能力，还会有任务状态查询过程。

## 6. 常见注意事项

- Murf 的鉴权不是直接长期复用 API Key 调业务接口，而是先生成 auth token。
- 流式文本转语音与非流式文本转语音是不同调用路径，后续建议拆成更细的知识点。
- Murf 的文档能力范围很广，入库时应优先补 TTS 主链路，再补 dubbing、translation 等能力。

## 7. 适合入库的检索问法

- Murf API 怎么调用
- Murf auth token 怎么获取
- Murf 文本转语音怎么请求
- Murf 流式语音接口怎么接
