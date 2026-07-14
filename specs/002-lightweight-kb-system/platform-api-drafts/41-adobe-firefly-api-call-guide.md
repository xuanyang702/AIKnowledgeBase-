# Adobe Firefly API：API 调用步骤草稿

- 平台名称：Adobe Firefly API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developer.adobe.com/firefly-services/docs/firefly-api/
  - https://developer.adobe.com/firefly-services/docs/firefly-api/guides/get_started/
  - https://developer.adobe.com/firefly-services/docs/firefly-api/api/
  - https://developer.adobe.com/firefly-services/docs/guides/

## 1. 调用前准备

- 准备可用的 Adobe Developer 账号和 Firefly API 访问权限。
- 在 Adobe Developer Console 中创建项目并获取 API 访问凭证。
- 确认你要调用的是哪类 Firefly 能力，例如图像生成、Composite、Upscale 或 Custom Models。

## 2. 鉴权方式

- Firefly API 通过 Adobe Developer 凭证体系进行认证。
- 接入前需要先在开发者控制台生成 API key 与授权 token，并在请求中传递。

## 3. 基础调用信息

- Firefly API 提供统一文档入口。
- 当前主要能力包括：
  - Generate Image
  - Custom Models
  - Composite Operations APIs
  - Upscale API
- 官方提供 Quickstart Guide 和 Try the API 入口，适合先做首个成功调用。

## 4. 核心调用步骤

1. 在 Adobe Developer Console 中创建项目并获取 API 凭证。
2. 明确当前要用的 Firefly 能力类型。
3. 根据具体能力页面查看 endpoint、输入参数和输出结构。
4. 在请求中传入 Adobe 认证信息和业务参数。
5. 发送请求。
6. 读取返回结果，若是异步任务则继续查询状态或结果资源。

## 5. 结果返回与后续处理

- 图像生成通常会返回生成结果或资源引用。
- 如果是 Composite、Custom Models 或其他高级能力，返回结构会更复杂，后续应按各自能力文档分别处理。
- 若业务要批量处理或生产化调用，建议继续拆到更细的能力文档级别。

## 6. 常见注意事项

- Firefly Services 不是单一接口，而是一组能力套件，不能用一份泛化说明覆盖全部场景。
- 接入前要先分清你要的是 `Generate Image`、`Custom Models`、`Composite`，还是 `Upscale`。
- 如果只是做首个成功调用，优先按官方 Quickstart 做一条最小链路，不要一开始混入太多高级能力。

## 7. 适合入库的检索问法

- Adobe Firefly API 怎么调用
- Firefly Generate Image API 怎么用
- Firefly API 凭证怎么配置
- Firefly Custom Models API 怎么接
