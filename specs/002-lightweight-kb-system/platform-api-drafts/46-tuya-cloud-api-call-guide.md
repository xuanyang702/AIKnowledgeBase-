# 涂鸦 Tuya Cloud API：API 调用步骤草稿

- 平台名称：涂鸦 Tuya Cloud API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developer.tuya.com/cn/docs/developer/apply-cloud-api-key?id=Kff30z8sv62ah
  - https://developer.tuya.com/cn/docs/cloud
  - https://developer.tuya.com/cn/cloud-development
  - https://developer.tuya.com/cn/docs/developer

## 1. 调用前准备

- 注册并登录涂鸦开发者平台。
- 创建云开发项目或进入可用项目空间。
- 按官方流程申请 `Tuya Cloud API Key`。
- 获取以下关键凭证：
  - `TUYA_ACCESS_ID`
  - `TUYA_ACCESS_SECRET`
  - `TUYA_UID`

## 2. 鉴权方式

- Tuya Cloud API 采用 `Access ID + Access Secret` 的云端认证方式。
- 官方申请文档明确要求先生成：
  - `TUYA_ACCESS_ID`
  - `TUYA_ACCESS_SECRET`
- 调用前通常需要先完成平台项目、应用或云服务开通。

## 3. 基础调用信息

- Tuya Developer 文档中心提供 Cloud API 文档入口。
- 平台还提供：
  - 云服务中心
  - API 调试工具
  - 开发者指南
- 官方文档说明可以通过网页版 API 调试工具先验证接口。

## 4. 核心调用步骤

1. 在涂鸦开发者平台创建项目并申请 Cloud API Key。
2. 记录 `TUYA_ACCESS_ID`、`TUYA_ACCESS_SECRET` 和 `TUYA_UID`。
3. 在云服务中心开通所需能力。
4. 先使用官方 API 调试工具验证目标接口是否可用。
5. 按目标接口文档构造请求参数与签名认证信息。
6. 发起请求并解析返回结果。

## 5. 结果返回与后续处理

- 对设备、用户、场景、IoT 云能力的调用返回结构会不同。
- 接入前应先固定你的业务能力类型，例如设备控制、设备查询或智能体能力，而不是把所有云 API 混成一条说明。

## 6. 常见注意事项

- 涂鸦平台文档体系较大，`Cloud API`、`云开发`、`智能体开发` 和 `TuyaOS` 不是同一能力层。
- 接入前要先区分你要用的是通用 Cloud API，还是更高层的智能体能力或云开发能力。
- 申请到 `Access ID/Secret` 只是第一步，很多能力还依赖项目开通与云服务中心配置。

## 7. 适合入库的检索问法

- 涂鸦 Cloud API 怎么调用
- Tuya Cloud API Key 怎么申请
- TUYA_ACCESS_ID 和 TUYA_ACCESS_SECRET 怎么用
- 涂鸦 API 调试工具怎么验证接口
