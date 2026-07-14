# 阿里翻译开放平台：API 调用步骤草稿

- 平台名称：阿里翻译开放平台
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://help.aliyun.com/zh/machine-translation/developer-reference/typescript-sdk
  - https://next.api.aliyun.com/api/alimt/2018-10-12/TranslateGeneral
  - https://www.aliyun.com/product/ai/alimt

## 1. 调用前准备

- 在阿里云机器翻译产品中开通服务。
- 准备可用的阿里云访问凭证：
  - `AccessKey ID`
  - `AccessKey Secret`
- 官方当前公开文档对快速接入更推荐直接走 SDK 示例，而不是手写签名请求。

## 2. 鉴权方式

- 阿里云机器翻译属于阿里云 OpenAPI 体系，官方 SDK 使用阿里云访问凭证完成鉴权。
- 最小可用接入中，需要在 SDK Client 初始化时配置：
  - `accessKeyId`
  - `accessKeySecret`

## 3. 基础调用信息

- 官方 TypeScript SDK 包：
  - `@alicloud/alimt20181012`
- 官方示例能力：
  - `TranslateGeneral`
- 官方文档明确这份 SDK 示例用于“调用 TranslateGeneral API 进行机翻翻译通用版请求”。

## 4. 核心调用步骤

1. 在阿里云后台开通机器翻译并准备 `AccessKey ID` 与 `AccessKey Secret`。
2. 安装官方 SDK：
   - `npm install --save @alicloud/alimt20181012@1.0.4`
3. 按官方 SDK 示例初始化客户端，并注入访问凭证。
4. 调用 `TranslateGeneral` 接口。
5. 在请求参数中至少传入：
   - `SourceLanguage`
   - `TargetLanguage`
   - `SourceText`
6. 发送请求并读取翻译结果。

## 5. 结果返回与后续处理

- 官方这份文档把可直接运行的完整示例放在 API Explorer 的 SDK 示例页中。
- 最小接入建议先使用官方 SDK 示例跑通，再按业务语言改写。
- 如果后续需要更细粒度控制，可以再转向 API Explorer 查看完整接口字段与示例代码。

## 6. 常见注意事项

- 这份草稿基于阿里云官方公开 SDK 文档整理，优先保证“步骤准确”，不手写未在当前公开页中明确展开的底层签名细节。
- 不同语言 SDK 的初始化写法不同，但接入思路一致，都是先初始化 Client，再调用 `TranslateGeneral`。
- 访问凭证应只保存在服务端，不要直接暴露给前端。

## 7. 适合入库的检索问法

- 阿里翻译 API 怎么调用
- 阿里云机器翻译 `TranslateGeneral` 怎么用
- `@alicloud/alimt20181012` 怎么接
- 阿里机器翻译 SDK 怎么初始化
