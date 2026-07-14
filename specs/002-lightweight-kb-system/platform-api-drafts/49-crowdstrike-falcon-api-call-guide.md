# CrowdStrike Falcon API：API 调用步骤草稿

- 平台名称：CrowdStrike Falcon API
- 文档定位：统一整理“API 怎么调用”的最小可用步骤
- 官方来源：
  - https://developer.crowdstrike.com/api-reference/overview/
  - https://developer.crowdstrike.com/api-reference/collections/oauth2/
  - https://developer.crowdstrike.com/api-reference/all-operations/

## 1. 调用前准备

- 注册并登录 CrowdStrike Developer Center。
- 创建可用于 Falcon API 的 client credentials。
- 获取：
  - `client_id`
  - `client_secret`
- 确认本次要调用的服务集合，例如 `Hosts`、`User Management`、`OAuth2` 等。

## 2. 鉴权方式

- Falcon API 通过 OAuth2 access token 鉴权。
- 官方文档明确说明：
  - 所有 API 请求都需要有效的 bearer token
  - bearer token 通过 `OAuth2` collection 生成
- token 标准有效期为 30 分钟。

## 3. 基础调用信息

- 官方文档按 `service collection` 组织 API。
- 常见调用顺序是：
  1. 先调用 OAuth2 collection 获取 access token
  2. 再调用目标 service collection 的业务接口
- `All Operations` 页面可用于按操作名查具体接口。

## 4. 核心调用步骤

1. 在 CrowdStrike 开发者平台创建 `client_id` 和 `client_secret`。
2. 调用 `OAuth2` collection 获取 access token。
3. 将返回的 bearer token 放入后续 API 请求中。
4. 选择目标 service collection，例如 `Hosts`。
5. 调用对应业务接口并传入参数。
6. 读取返回结果；token 过期后重新获取。

## 5. 结果返回与后续处理

- access token 获取成功后，可在 token 有效期内复用。
- 不同 service collection 的返回结构不同，接入前应先固定你的业务域，例如终端主机查询、用户管理或威胁调查。

## 6. 常见注意事项

- Falcon API 不是直接拿 `client_id/client_secret` 调业务接口，而是先换取 bearer token。
- 官方文档明确说明 access token 通过 OAuth2 collection 生成，并存在标准有效期。
- 如果你的自动化场景会高频批量调用，优先复用临时 token，而不是每次都重新取 token。
- 不同 API 域拆得很细，后续建议按 `Hosts`、`User Management`、`OAuth2` 等服务集合继续细分入库。

## 7. 适合入库的检索问法

- CrowdStrike Falcon API 怎么调用
- CrowdStrike OAuth2 token 怎么获取
- Falcon bearer token 怎么配置
- CrowdStrike Hosts API 怎么请求
