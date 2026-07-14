# Adobe Stock API：API 调用步骤草稿

- 平台名称：Adobe Stock API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developer.adobe.com/stock/docs/getting-started/
  - https://developer.adobe.com/stock/docs/api/
  - https://developer.adobe.com/stock/docs/openapi.json

## 1. 调用前准备

- 加入 Adobe Affiliate Program。
- 加入 Adobe Stock API Prerelease program。
- 在 Adobe Developer Console 中创建应用并获取凭证。
- 明确你的调用场景是：
  - 搜索素材
  - 获取素材详情
  - 为用户完成素材授权

## 2. 鉴权方式

- Adobe Stock API 通过 Adobe Developer 应用凭证进行访问。
- 接入前需要在 Adobe Developer Console 中完成应用和凭证配置。

## 3. 基础调用信息

- Adobe Stock API 是基于 HTTP 的 Web API。
- 官方文档说明可以：
  - 搜索并检索 Stock 资源
  - 获取素材详情
  - 为用户授权素材
- 平台还提供 OpenAPI 规范文件，便于生成客户端或精确核对 endpoint。

## 4. 核心调用步骤

1. 在 Adobe 侧完成 Affiliate Program 和 Stock API Prerelease 的接入前置条件。
2. 在 Adobe Developer Console 创建应用并获取 API 凭证。
3. 根据业务目标先选择是“搜索素材”还是“授权素材”。
4. 按 API 文档或 OpenAPI 规范组织 HTTP 请求。
5. 发送请求并传入认证信息与业务参数。
6. 解析返回结果，必要时继续完成素材授权流程。

## 5. 结果返回与后续处理

- 搜索接口返回素材列表与元数据。
- 详情接口返回具体资源信息。
- 授权接口涉及用户授权或素材 license 流程，接入前应进一步核实业务链路。

## 6. 常见注意事项

- Adobe Stock API 不只是“拿到凭证就能直接用”，前置还包括 Affiliate Program 和 Prerelease 接入资格。
- 如果只是快速验证可用性，优先先做搜索素材这条最短链路。
- 搜索、详情和授权属于不同调用目标，后续入库时建议继续拆成更细的知识点。

## 7. 适合入库的检索问法

- Adobe Stock API 怎么调用
- Adobe Stock 搜索接口怎么用
- Adobe Stock API 凭证怎么配置
- Adobe Stock 素材授权接口怎么接
