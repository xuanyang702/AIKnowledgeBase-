# DJI TerraAPI：API 调用步骤草稿

- 平台名称：DJI TerraAPI
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developer.dji.com/doc/terra_api_tutorial/en/quick-start.html
  - https://developer.dji.com/doc/terra_api_tutorial/en/api/terra/
  - https://developer.dji.com/doc/terra_api_tutorial/en/terra-cloud-algo.html
  - https://developer.dji.com/doc/terra_api_tutorial/en/error-code.html
  - https://developer.dji.com/doc/terra_api_tutorial/en/faq.html

## 1. 调用前准备

- 先申请 DJI TerraAPI 接入资格，并等待官方审核。
- 审核通过后，在 TerraAPI Console 获取 `AK/SK`（App Key / Secret Key）。
- 明确你要提交的是哪类重建任务，例如 2D、3D 或 LiDAR 重建。
- 准备任务输入资源，例如影像文件或点云数据。

## 2. 鉴权方式

- 官方 Quick Start 明确要求先申请并在控制台获取 `AK/SK`。
- 官方文档同时提供了 `Gateway Signature Specification`，说明 TerraAPI 调用需要按网关签名规则完成鉴权，而不是直接裸调接口。
- 因此最小接入链路是：
  - 先拿到 `AK/SK`
  - 再按官方签名规范生成请求签名
  - 再调用 TerraAPI 接口

## 3. 基础调用信息

- 官方 API Reference 明确说明：一次 reconstruction task 就是一个 `job`。
- 一个 `job` 必须先有输入资源（input resource）作为数据源，任务完成后会生成对应输出资源（out resource）。
- 官方算法参数页说明，2D、3D 与 LiDAR 重建的参数配置是分别填写的。
- 官方错误码页说明，接口错误需要结合 API Reference 中的错误码体系排查。

## 4. 核心调用步骤

1. 在 DJI TerraAPI 官方流程中提交申请并通过审核。
2. 登录 TerraAPI Console，获取官方分配的 `AK/SK`。
3. 按官方 `Gateway Signature Specification` 生成请求签名。
4. 先准备任务输入资源，确保影像、点云或其他输入文件符合目标重建任务要求。
5. 按 API Reference 创建一个 `job`，把输入资源作为数据源提交。
6. 根据任务类型填写对应算法参数，例如 2D、3D 或 LiDAR 参数。
7. 发起重建任务后，轮询或查询任务状态。
8. 任务完成后读取输出资源，再下载或使用生成结果。

## 5. 结果返回与后续处理

- TerraAPI 的核心对象是 `job`，因此接入时最好围绕“提交任务 -> 查询状态 -> 获取输出资源”这条链路来设计。
- 输出结果会随任务类型而变化，不同重建任务不能共用同一套参数理解。
- 如果调用失败，先按官方错误码页与 FAQ 排查，再回到签名逻辑和算法参数页核对。

## 6. 常见注意事项

- `AK/SK` 只是第一步，真正请求前还需要按官方网关签名规范处理。
- 任务输入资源和算法参数是 TerraAPI 调用正确与否的关键，不能只看接口路径。
- 官方文档把“任务对象”“参数页”“错误码页”“FAQ”分散在多页里，入库检索时应优先回答完整主链路，而不是只返回单个接口名。

## 7. 适合入库的检索问法

- DJI TerraAPI 怎么调用
- TerraAPI AK SK 怎么申请
- TerraAPI job 怎么提交
- TerraAPI 重建任务怎么查询结果
