# 京东云灵境 AI 创作平台：API 调用步骤草稿

- 平台名称：京东云灵境 AI 创作平台
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：https://docs.jdcloud.com/cn/lingjing/commoninfo

## 1. 调用前准备

- 开通灵境 AI 创作平台相关能力。
- 获取平台可用的 `API Key`。
- 确认要调用的模型与场景，例如生图、生成视频等。

## 2. 鉴权方式

- 通过 HTTP Header 鉴权。
- 关键请求头：
  - `Authorization: Bearer {your_api_key}`
  - `x-jdcloud-request-id: {request_id}`
  - `Content-Type: application/json`

## 3. 基础调用信息

- 请求域名：`https://model.jdcloud.com`
- 提交任务接口：`POST /joycreator/openApi/submitTask`
- 查询结果接口：`POST /joycreator/openApi/queryTasKResult`
- 数据格式：`application/json`

## 4. 核心调用步骤

1. 先准备好 API Key、请求唯一 ID 和业务参数。
2. 向任务提交接口发送 `POST` 请求，提交模型调用任务。
3. 从提交结果里获取任务 ID，例如 `genTaskId`。
4. 如果该能力是异步任务模式，再调用结果查询接口轮询任务状态。
5. 根据结果中的状态字段判断任务是否完成、失败或仍在处理中。
6. 成功后读取返回的资源地址或生成结果。

## 5. 结果返回与后续处理

- 查询接口的核心输入是提交阶段返回的任务 ID。
- 返回结果中通常包含：
  - 请求唯一标识
  - 任务状态
  - 模型编码
  - 结果数量
  - 子任务结果
  - 资源 URL 或水印资源 URL

## 6. 常见注意事项

- 灵境云文档明确说明多个模型共用统一的异步任务提交端点，因此不能只做提交，不做结果查询。
- `x-jdcloud-request-id` 建议由客户端生成唯一值，便于排查问题。
- 任务失败时需要结合外层错误信息和业务结果里的错误字段一起定位问题。

## 7. 适合入库的检索问法

- 灵境云 API 怎么调用
- 京东灵境云怎么提交任务
- 京东灵境云怎么查任务结果
- 灵境云 API Key 怎么放请求头
