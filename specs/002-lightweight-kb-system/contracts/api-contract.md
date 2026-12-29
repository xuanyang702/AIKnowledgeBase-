# 接口契约：按当前代码同步

本文按当前实现同步，不声称开题范围已经和导师确认。所有接口统一返回 `{ code, data, message }`。失败时 `code` 与 HTTP 状态码一致，`message` 为中文。

除注册、登录和 `/health` 外，接口都需要 `Authorization: Bearer <token>`。用户管理的已登录接口、检索日志、原始资料、学习端和管理端内容接口，都会从数据库重新读取账号状态和角色。

## 1. 认证与用户

### 1.1 注册

- 方法：`POST`
- 路径：`/api/users/register`
- 权限：访客
- 说明：默认角色 `consumer`。密码至少 8 位

```json
{
  "username": "learner01",
  "password": "12345678",
  "display_name": "学员一号"
}
```

### 1.2 登录

- 方法：`POST`
- 路径：`/api/users/login`

```json
{
  "username": "admin",
  "password": "admin123"
}
```

成功时 `data` 含 `token` 和当前用户信息。默认管理员密码仍是 `admin123`，答辩或部署前应修改。

### 1.3 当前用户与修改密码

- `GET /api/users/me`：已登录用户
- `PUT /api/users/me/password`：已登录用户修改自己的密码

```json
{
  "current_password": "admin123",
  "new_password": "newpass12"
}
```

### 1.4 用户管理

- `GET /api/users`、`POST /api/users`、`PUT /api/users/:id`、`DELETE /api/users/:id`：仅管理员
- 不能禁用、降级或删除自己
- 不能禁用、降级或删除最后一个启用的管理员
- 删除仍被内容或操作记录引用的用户时返回 409，并建议改为禁用

## 2. 学习端

均需登录。普通用户、维护员、管理员都可访问已发布内容。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/learn/tutorials` | 已发布教程列表和当前用户进度 |
| GET | `/api/learn/tutorials/:tutorialKey` | 已发布教程详情、步骤、常见问题 |
| PUT | `/api/learn/tutorials/:tutorialKey/position` | 记住上次位置 |
| PUT | `/api/learn/tutorials/:tutorialKey/steps/:stepKey/progress` | 更新自己的步骤进度 |
| POST | `/api/learn/search` | 搜索已发布步骤和常见问题。先 FTS5，没有命中再 `LIKE` 补查 |
| GET | `/api/learn/mock/deepseek-first-response` | 模拟返回，不是真实调用结果 |
| GET | `/api/learn/assets/:id` | 读取已发布内容关联的图片 |

搜索结果里的常见问题会带 `tutorial_key` 和 `step_key`，前端可以打开它所在的步骤。

## 3. 管理端内容

仅管理员。

- 教程：`GET/POST /api/admin/tutorials`，`GET/PUT /api/admin/tutorials/:id`
- 发布、撤回、改为草稿：`POST /api/admin/tutorials/:id/publish|withdraw|to-draft`
- 发布教程前至少要有一个已发布步骤，否则返回 400「发布教程前至少需要一个已发布步骤」
- 步骤、常见问题、图片接口挂在 `/api/admin`

## 4. 原始资料

仅管理员。分类树不是公开接口。

### 4.1 分类

- `GET /api/categories/tree`：需管理员登录
- `GET/POST /api/categories`
- `PUT/DELETE /api/categories/:id`

### 4.2 文档

- `GET /api/documents`、`GET /api/documents/:id`
- `POST /api/documents`：可上传 md、txt、pdf、docx，并自动解析、清洗、切分
- `PUT /api/documents/:id`、`DELETE /api/documents/:id`

### 4.3 知识片段

- `GET /api/fragments`
- `GET /api/fragments/document/:documentId`
- `POST /api/fragments`
- `PUT /api/fragments/:id`
- `DELETE /api/fragments/:id`
- `DELETE /api/fragments/document/:documentId`

## 5. 原始资料检索

仅管理员。

- `POST /api/search`：混合检索
- `POST /api/search/fts`
- `POST /api/search/vector`
- `POST /api/search/hybrid`

混合权重为全文 0.6、向量 0.4。默认真实向量 1024 维；模拟向量 512 维。

## 6. 检索日志

- `POST /api/search-logs`：已登录用户
- `GET /api/search-logs/mine`：已登录用户查看自己的记录
- `GET /api/search-logs`：仅管理员
- `DELETE /api/search-logs/:id`：仅管理员

普通用户前端不再提供「个人日志」入口。

## 7. 错误语义

- 未登录或令牌无效：401
- 账号已禁用：403「当前账号已禁用，请重新登录」
- 权限不足：403
- 密码少于 8 位：400「密码长度不能少于 8 位」
- 当前密码不正确：400「当前密码不正确」
