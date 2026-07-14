# DeepSeek：API 调用步骤草稿

- 平台名称：DeepSeek 开放平台
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://api-docs.deepseek.com/zh-cn/
  - https://api-docs.deepseek.com/zh-cn/api/deepseek-api

## 1. 调用前准备

- 先在 DeepSeek 平台创建 `API Key`。
- 确认选择的接口风格和目标模型。

## 2. 鉴权方式

- 官方文档说明为 HTTP Bearer Auth。
- 常见请求头：
  - `Authorization: Bearer {DEEPSEEK_API_KEY}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- DeepSeek 官方文档提供独立 API 文档入口。
- 常见基础地址可按文档配置为：
  - `https://api.deepseek.com`

## 4. 核心调用步骤

1. 创建 API Key。
2. 选择要调用的模型接口。
3. 按 HTTP Bearer 鉴权方式发送请求。
4. 在请求体里传模型名、输入消息和业务参数。
5. 解析返回内容，读取模型输出。
6. 多轮对话场景下继续传递上下文消息。

## 5. 结果返回与后续处理

- 同步响应场景可直接提取返回内容。
- 如果业务侧要做上下文对话、日志记录或错误重试，需要在服务端补充自己的编排逻辑。

## 6. 常见注意事项

- 调用前先确认当前推荐模型名和 API 文档版本。
- 与兼容 OpenAI 风格的平台类似，真正需要替换的不仅是模型名，还包括 endpoint 和密钥。
- 密钥应只保存在服务端。

## 7. 适合入库的检索问法

- DeepSeek API 怎么调用
- DeepSeek API Key 怎么用
- DeepSeek Bearer 鉴权怎么配
- DeepSeek base url 是什么
