# 阿里魔搭 ModelScope API-Inference：API 调用步骤草稿

- 平台名称：阿里魔搭 ModelScope API-Inference
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://www.modelscope.cn/docs/model-service/API-Inference/intro
  - https://www.modelscope.cn/docs/model-service/API-Inference/intro#token鉴权
  - https://www.modelscope.cn/docs/accounts/oauth

## 1. 调用前准备

- 注册并登录 ModelScope 账号。
- 确认你要调用的模型已经支持 `API-Inference` 服务化访问。
- 准备访问令牌；如果是第三方应用接入，还可以按官方文档创建互联应用并走 OAuth 2.0。

## 2. 鉴权方式

- ModelScope 官方文档明确给出了两类接入方式：
  - 访问令牌（Token）鉴权
  - OAuth 2.0 三方登录 / 授权接入
- 对 API-Inference 的最小调用链路，优先使用访问令牌最直接。
- 官方文档明确要求在请求头中传递 `Authorization: Bearer <YOUR_API_TOKEN>`。

## 3. 基础调用信息

- 官方说明 `API-Inference` 是把开源模型服务化，通过标准 API 接口进行调用。
- 文档给出的统一域名为 `https://api-inference.modelscope.cn/`。
- 如果需要做第三方应用授权，官方要求先在“访问令牌 -> 互联应用 -> 我创建的应用”中创建互联应用。

## 4. 核心调用步骤

1. 登录 ModelScope，先确认目标模型已支持 `API-Inference`。
2. 获取访问令牌；如果是三方应用接入，则先创建互联应用并按 OAuth 2.0 流程配置。
3. 选择最小可用方案时，优先使用 Token 鉴权。
4. 以 `Authorization: Bearer <YOUR_API_TOKEN>` 方式携带令牌。
5. 按目标模型的 API-Inference 文档组织请求体与模型输入参数。
6. 把请求发送到 `https://api-inference.modelscope.cn/` 下的对应接口。
7. 读取响应结果，并根据模型类型处理文本、图像或其他结构化输出。

## 5. 结果返回与后续处理

- 不同模型的输入输出格式并不相同，统一的是鉴权方式与服务化入口。
- 如果只是做快速集成，建议先选单个支持 API-Inference 的模型打通，再扩展到多模型能力。

## 6. 常见注意事项

- `ModelScope OAuth` 文档适合第三方应用接入，不等于所有 API-Inference 调用都必须走 OAuth。
- 直接调用模型服务时，Token 鉴权是更短的接入路径。
- 当前文档只整理了官方可稳定确认的统一入口、鉴权方式和接入顺序，没有补写未核实的具体模型路径。

## 7. 适合入库的检索问法

- ModelScope API 怎么调用
- 魔搭 API-Inference 怎么接
- ModelScope Bearer Token 怎么用
- ModelScope OAuth 怎么配置
