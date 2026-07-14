# Amazon Polly：API 调用步骤草稿

- 平台名称：Amazon Polly
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://docs.aws.amazon.com/polly/latest/dg/getting-started.html
  - https://docs.aws.amazon.com/polly/latest/dg/API_Reference.html
  - https://docs.aws.amazon.com/polly/latest/APIReference/API_SynthesizeSpeech.html
  - https://docs.aws.amazon.com/polly/latest/APIReference/API_StartSpeechSynthesisTask.html

## 1. 调用前准备

- 开通 AWS 账号并获取 AWS 凭证。
- 确认要调用的是同步语音合成还是异步语音合成任务。
- 选择 voice、输出格式和文本类型（纯文本或 SSML）。

## 2. 鉴权方式

- Amazon Polly 通过 AWS SDK、CLI 或签名后的 HTTP 请求进行认证。
- 官方推荐使用 AWS SDK，这样请求会自动完成签名与认证。

## 3. 基础调用信息

- 常见核心操作包括：
  - `SynthesizeSpeech`
  - `StartSpeechSynthesisTask`
- `SynthesizeSpeech` 适合同步生成语音。
- `StartSpeechSynthesisTask` 适合异步生成并输出到 S3。

## 4. 核心调用步骤

1. 配置 AWS 凭证。
2. 选择 `SynthesizeSpeech` 或 `StartSpeechSynthesisTask`。
3. 如果是同步调用，传入文本、voice、输出格式等参数。
4. 如果是异步任务，还需要提供 S3 bucket 等任务输出配置。
5. 发送请求。
6. 读取返回音频流或异步任务结果。

## 5. 结果返回与后续处理

- `SynthesizeSpeech` 可直接返回音频流。
- `StartSpeechSynthesisTask` 会返回任务对象，并把结果写入 S3。
- 如果业务文本很长或需要后台批量生成，异步任务更合适。

## 6. 常见注意事项

- `SynthesizeSpeech` 与 `StartSpeechSynthesisTask` 的文本长度上限不同，长文本应优先考虑异步任务。
- Amazon Polly 支持 SSML，若要精细控制发音、停顿和风格，需按 SSML 规范组织输入。
- 生产集成时建议使用 AWS SDK，减少手工签名请求的复杂度。

## 7. 适合入库的检索问法

- Amazon Polly API 怎么调用
- Polly SynthesizeSpeech 怎么请求
- Polly StartSpeechSynthesisTask 怎么用
- Amazon Polly 长文本语音合成怎么做
