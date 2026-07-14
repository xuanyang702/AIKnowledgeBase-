# AssemblyAI API：API 调用步骤草稿

- 平台名称：AssemblyAI API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://www.assemblyai.com/docs/
  - https://www.assemblyai.com/docs/getting-started
  - https://www.assemblyai.com/docs/speech-to-text/pre-recorded-audio
  - https://www.assemblyai.com/docs/speech-to-text/streaming

## 1. 调用前准备

- 注册 AssemblyAI 账号。
- 在控制台获取 API Key。
- 确认调用的是预录音频转写、实时流式转写，还是其他 Voice Agent / LLM Gateway 能力。

## 2. 鉴权方式

- 使用 API Key 鉴权。
- 官方文档说明请求时需要使用账户 API Key。

## 3. 基础调用信息

- AssemblyAI 提供统一开发文档入口。
- 语音转写主要分为：
  - `Pre-recorded Audio`
  - `Streaming`
- 官方 SDK 和 HTTP API 都可用。

## 4. 核心调用步骤

1. 创建并保存 API Key。
2. 选择是预录音频还是实时流式转写。
3. 如果是预录音频，上传音频文件或提供远程音频地址。
4. 向对应转写接口发送请求，并附带鉴权信息。
5. 如果是流式转写，建立实时连接并持续发送音频数据。
6. 读取转写结果、状态或流式文本输出。

## 5. 结果返回与后续处理

- 预录音频转写更适合异步处理或上传后等待结果。
- 流式转写更适合实时字幕、会议记录、语音助手等场景。
- 如果后续要做摘要、结构化提取或 AI 代理，应继续查看对应高级能力文档。

## 6. 常见注意事项

- AssemblyAI 的产品线不只语音转写，还包括 Voice Agents、LLM Gateway 等能力，入库时不应混成一条。
- 实时流式和预录音频的调用方式不同，后续建议拆成两份更细的知识文档。
- 接入前要先确定你的场景是文件转写还是低延迟流式转写。

## 7. 适合入库的检索问法

- AssemblyAI API 怎么调用
- AssemblyAI 预录音频转写怎么请求
- AssemblyAI Streaming API 怎么接
- AssemblyAI API Key 怎么配置
