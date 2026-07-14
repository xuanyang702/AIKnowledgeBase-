# 有道翻译开放平台：API 调用步骤草稿

- 平台名称：有道翻译开放平台
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://ai.youdao.com/DOCSIRMA/html/trans/api/wbfy/index.html
  - https://ai.youdao.com/product-fanyi-text.s

## 1. 调用前准备

- 在有道智云控制台创建应用，获取：
  - `应用ID`
  - `应用密钥`
- 确认要接入的是文本翻译 HTTP API。
- 先准备一段要翻译的文本，以及源语言 `from` 和目标语言 `to`。

## 2. 鉴权方式

- 有道文本翻译 API 采用签名鉴权。
- 官方文档给出的核心参数包括：
  - `appKey`
  - `salt`
  - `curtime`
  - `signType`
  - `sign`
- 官方示例采用：
  - `signType = v3`
- 官方示例签名规则为：
  - 先拼接 `appKey + truncate(q) + salt + curtime + 应用密钥`
  - 再对拼接结果做 `SHA256`

## 3. 基础调用信息

- 官方 HTTPS 地址：
  - `https://openapi.youdao.com/api`
- 请求方式：
  - `GET` 或 `POST`
- 传输协议：
  - `HTTPS`
- 请求格式：
  - 表单
- 最核心参数：
  - `q`
  - `from`
  - `to`
  - `appKey`
  - `salt`
  - `sign`
  - `signType`
  - `curtime`

## 4. 核心调用步骤

1. 在有道智云后台创建应用，拿到 `应用ID` 和 `应用密钥`。
2. 将 `应用ID` 作为 `appKey` 使用。
3. 准备待翻译文本 `q`，并设置 `from` 与 `to`。
4. 生成随机字符串 `salt`，并生成当前时间戳秒值 `curtime`。
5. 按官方规则计算签名：
   - 先执行 `truncate(q)`
   - 再拼接 `appKey + truncate(q) + salt + curtime + 应用密钥`
   - 最后做 `SHA256` 得到 `sign`
6. 向 `https://openapi.youdao.com/api` 发起表单请求。
7. 读取 JSON 响应中的翻译结果。

## 5. 结果返回与后续处理

- 官方说明响应格式为 JSON。
- 跑通最小调用链路后，可以再增加术语词表等扩展参数。
- 如果调用量较大，建议把签名和请求逻辑放在后端统一处理。

## 6. 常见注意事项

- 官方文档要求统一使用 UTF-8 编码。
- `truncate(q)` 不是直接使用原文长度无限拼接，长文本必须按官方规则先截断后再参与签名。
- `resolution`、图像等字段不适用于文本翻译 API，不要和其他产品文档混用。

## 7. 适合入库的检索问法

- 有道翻译 API 怎么调用
- 有道翻译 `signType=v3` 怎么签名
- 有道翻译 `truncate(q)` 是什么
- `openapi.youdao.com/api` 怎么请求
