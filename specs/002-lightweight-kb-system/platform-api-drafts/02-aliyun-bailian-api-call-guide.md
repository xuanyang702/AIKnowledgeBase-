# 阿里云百炼：API 调用步骤草稿

- 平台名称：阿里云百炼（Model Studio / DashScope）
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://help.aliyun.com/zh/model-studio/get-api-key
  - https://help.aliyun.com/zh/model-studio/qwen-api-reference/
  - https://help.aliyun.com/en/model-studio/what-is-model-studio

## 1. 调用前准备

- 先在百炼控制台创建 `API Key`。
- 建议把 `API Key` 配置到环境变量，例如 `DASHSCOPE_API_KEY`。
- 确认调用地域与业务空间，部分 OpenAI 兼容地址需要带 `WorkspaceId`。

## 2. 鉴权方式

- 使用 Bearer 方式鉴权。
- 推荐把密钥保存到环境变量，再由服务端读取。
- 请求头通常使用：
  - `Authorization: Bearer {API Key}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- 百炼支持 OpenAI 兼容接口。
- 中国北京地域常见调用地址：
  - `https://{WorkspaceId}.cn-beijing.maas.aliyuncs.com/compatible-mode/v1/chat/completions`
- 美国弗吉尼亚地域常见调用地址：
  - `https://dashscope-us.aliyuncs.com/compatible-mode/v1/chat/completions`

## 4. 核心调用步骤

1. 登录百炼控制台，创建 API Key。
2. 记录 API Host 或根据地域选择对应的 `base_url`。
3. 选择要调用的模型。
4. 按 OpenAI 兼容格式组装请求体，至少传入 `model` 和 `messages`。
5. 向 `chat/completions` 接口发送 `POST` 请求。
6. 从响应中读取模型输出内容。

## 5. 结果返回与后续处理

- 正常情况下，结果会直接在响应体中返回，不需要像异步任务那样二次查询。
- 如果后续切换到其他能力，例如结构化输出、工具调用、Responses 接口，需要按对应接口文档解析响应。

## 6. 常见注意事项

- 百炼存在地域差异，`base_url` 不是全平台固定一个地址。
- 中国地域常见地址通常要求拼接 `WorkspaceId`。
- 迁移 OpenAI 客户端时，需要同时核对 `base_url`、模型名和鉴权环境变量。
- 阿里云文档明确提醒，创建 API Key 成功后应立即保存，关闭弹窗后通常无法再次查看明文密钥。

## 7. 适合入库的检索问法

- 阿里云百炼 API 怎么调用
- 百炼 API Key 怎么创建
- 百炼 OpenAI 兼容接口怎么用
- DashScope chat completions 怎么调用
