# DJI Cloud API：API 调用步骤草稿

- 平台名称：DJI Cloud API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developer.dji.com/doc/cloud-api-tutorial/en/
  - https://developer.dji.com/doc/cloud-api-tutorial/en/overview/basic-concept/https.html
  - https://developer.dji.com/doc/cloud-api-tutorial/en/feature-set/pilot-feature-set/pilot-access-to-cloud.html
  - https://developer.dji.com/doc/cloud-api-tutorial/en/api-reference/pilot-to-cloud/jsbridge.html

## 1. 调用前准备

- 注册 DJI 开发者账号。
- 创建 Cloud API 应用。
- 完成 Cloud API 应用的 license authentication verification。
- 确认你的接入场景是：
  - 设备到云
  - Pilot 到云
  - Dock 到云

## 2. 鉴权方式

- DJI Cloud API 接入前需要先完成应用级别的 license 认证校验。
- 官方文档明确指出，某些能力在完成认证前无法调用。
- 例如 JSBridge 相关接口调用前必须先通过认证。

## 3. 基础调用信息

- DJI Cloud API 同时使用：
  - MQTT
  - HTTP
- 官方文档说明：
  - 除 MQTT 之外，部分功能还必须通过 HTTP 与服务器通信
- 云接入链路按不同场景分为 Pilot、Dock 等不同 feature set。

## 4. 核心调用步骤

1. 在 DJI 开发者平台注册并创建 Cloud API 应用。
2. 完成应用的 license authentication verification。
3. 根据你的业务场景选择 Pilot-to-Cloud、Dock-to-Cloud 或其他能力集。
4. 按官方文档建立 MQTT 通信链路。
5. 对需要 HTTP 的功能，再补充对应 HTTP 请求调用。
6. 如果涉及 Pilot 侧能力，再按 JSBridge 或 Pilot feature set 文档完成额外接入。

## 5. 结果返回与后续处理

- MQTT 更适合持续状态上报、属性同步和设备侧事件流。
- HTTP 更适合某些控制、配置或管理类调用。
- 如果涉及 Pilot 侧功能，通常还要额外处理 Pilot 到云的接入链路。

## 6. 常见注意事项

- DJI Cloud API 不是单纯的“一个 REST endpoint”，而是 MQTT + HTTP + 场景特性文档组合。
- 官方文档明确说明并非所有能力都只靠 MQTT 就能完成，部分功能必须经由 HTTP。
- JSBridge 类接口调用前需要先完成认证，不能跳过 license 验证直接接入。

## 7. 适合入库的检索问法

- DJI Cloud API 怎么调用
- DJI Cloud API license authentication 怎么做
- DJI Cloud API 为什么同时要 MQTT 和 HTTP
- DJI Pilot to Cloud 怎么接
