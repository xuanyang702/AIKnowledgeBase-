# 火山方舟：API 调用步骤草稿

- 平台名称：火山引擎火山方舟
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://www.volcengine.com/docs/82379/1399009?lang=zh
  - https://www.volcengine.com/docs/82379/1330626
  - https://www.volcengine.com/docs/82379/1285207?lang=zh

## 1. 调用前准备

- 获取火山方舟专属 `API Key`。
- 确认调用的是模型 API、Bot API，还是其他能力接口。
- 确认所用模型是否支持 OpenAI 兼容协议。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 常见请求头：
  - `Authorization: Bearer {ARK_API_KEY}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- 文本生成常见 OpenAI 兼容地址：
  - `https://ark.cn-beijing.volces.com/api/v3/chat/completions`
- 方舟文档也提供“兼容 OpenAI SDK”的接入方式。

## 4. 核心调用步骤

1. 在火山方舟侧获取专属 API Key。
2. 确认所选能力的 `Base URL` 和接口路径。
3. 如果采用 OpenAI 兼容方式，按 `chat/completions` 的请求格式组装参数。
4. 在请求体中传入模型名和消息内容。
5. 发起 `POST` 请求。
6. 读取返回结果；如果接入的是其他能力，再按对应 API 文档处理。

## 5. 结果返回与后续处理

- 文本生成场景通常是同步返回。
- 如果后续切换到图片、视频或 Bot 能力，应根据对应 API 的结果结构解析，不要混用文本生成的返回字段。

## 6. 常见注意事项

- 火山方舟的文档分能力较细，文本、Bot、视频、图片接口入口不同。
- 使用 OpenAI SDK 兼容接入时，核心是替换 `base_url`、`api_key` 和 `model`。
- 不同能力可能对应不同的文档章节，导入知识库时要尽量拆成“文本生成”“Bot 对话”等更细的条目。

## 7. 适合入库的检索问法

- 火山方舟 API 怎么调用
- 方舟 ARK_API_KEY 怎么用
- 火山方舟 chat completions 怎么调用
- 火山方舟 OpenAI 兼容接口怎么接
