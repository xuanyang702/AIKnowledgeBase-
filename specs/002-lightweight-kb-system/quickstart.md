# 快速开始与当前实现说明

本文按当前代码同步，记录仓库已经落地的能力、运行方式和验证入口。开题范围是否已经和导师确认，本文不声称已经确认。原规格仍写着轻量级知识库；当前产品对外名称是「AI API 入门平台」。

## 1. 当前实现状态

前端是 Vue 3 + Vite + Element Plus。后端是 Node.js + Express + SQLite。普通用户走学习端，管理员另外可以维护原始资料和三种检索。

### 1.1 后端能力

- Express 入口与健康检查 `/health`
- SQLite 初始化：用户、角色、分类、文档、片段、检索日志，以及教程、步骤、常见问题、图片、学习进度、上次位置、操作记录
- 默认角色：`admin`、`maintainer`、`consumer`。第一版实际使用管理员和普通用户
- 默认管理员：`admin` / `admin123`。初始化不会覆盖已经改过的密码。答辩或部署前应改掉这把默认密码
- FTS5 全文索引，以及 sqlite-vec 向量表
- JWT 鉴权、角色中间件、刷新数据库角色中间件
- 统一 JSON 响应 `{ code, data, message }`
- 已登录用户可以修改自己的密码；注册、新建用户、修改密码要求新密码至少 8 位

### 1.2 后端接口

#### 用户与权限

- `POST /api/users/register`：注册，默认 `consumer`，密码至少 8 位
- `POST /api/users/login`：登录
- `GET /api/users/me`：当前用户，会从数据库重读状态和角色
- `PUT /api/users/me/password`：已登录用户修改自己的密码，需验证当前密码
- `GET /api/users`：管理员分页查询用户
- `POST /api/users`：管理员创建用户
- `PUT /api/users/:id`：管理员更新显示名、状态、角色。不能禁用或降级自己，也不能去掉最后一个启用的管理员
- `DELETE /api/users/:id`：管理员删除用户。不能删除自己或最后一个启用的管理员。若仍被内容或操作记录引用，返回中文提示并建议改为禁用

#### 学习端（已登录用户）

- `GET /api/learn/tutorials`
- `GET /api/learn/tutorials/:tutorialKey`
- `PUT /api/learn/tutorials/:tutorialKey/position`
- `PUT /api/learn/tutorials/:tutorialKey/steps/:stepKey/progress`
- `POST /api/learn/search`：先查 FTS5；没有命中时再用 `LIKE` 补查已发布步骤和常见问题
- `GET /api/learn/mock/deepseek-first-response`：模拟数据，不是真实调用结果
- `GET /api/learn/assets/:id`：已发布内容关联的图片，需要登录

#### 管理端内容（仅管理员）

- 教程、步骤、常见问题的新建、保存、发布、撤回、改为草稿
- 发布教程前至少要有一个已发布步骤
- `POST /api/admin/assets`、`GET /api/admin/assets/:id`、`DELETE /api/admin/assets/:id`

#### 原始资料（仅管理员，登录后从数据库重读角色）

- `GET /api/categories/tree`：需要管理员登录，不是公开接口
- `GET/POST /api/categories`、`PUT/DELETE /api/categories/:id`
- `GET/POST /api/documents`、`GET/PUT/DELETE /api/documents/:id`。`POST` 可带文件，支持 md、txt、pdf、docx，并会解析、清洗、切分
- 知识片段查询与维护接口
- `POST /api/search`、`/fts`、`/vector`、`/hybrid`

#### 检索日志

- `POST /api/search-logs`：已登录用户写入
- `GET /api/search-logs`：管理员查看全部
- `GET /api/search-logs/mine`：查看自己的记录
- `DELETE /api/search-logs/:id`：管理员删除

普通用户侧栏不再显示「个人日志」。管理员仍可使用检索日志页面。

### 1.3 检索

- 管理员查原始资料：FTS5、向量、混合检索。混合权重为全文 0.6、向量 0.4
- 默认真实向量 1024 维；只有打开模拟向量时是 512 维
- 普通用户学习搜索只查已发布教程步骤和常见问题。主路径是 FTS5；没有结果时再用 `LIKE` 补查，因为默认分词器切不开两个字的中文

### 1.4 前端页面

- `/login`、`/register`
- `/learn`、`/learn/search`、`/learn/tutorials/:tutorialKey`
- `/admin/tutorials`、`/admin/tutorials/:id/edit`
- `/`、`/search`、`/categories`、`/documents`、`/fragments`：管理员
- `/search-logs`、`/admin/search-logs`：管理员
- `/admin/users`：管理员

普通用户登录后进入 `/learn`，管理员进入 `/admin/tutorials`。

## 2. 本地运行

```bash
cd backend
npm install
npm run db:init
# 启动前把 JWT_SECRET 换成足够长的随机值
npm start
```

```bash
cd frontend
npm install
npm run dev
```

再次执行 `npm run db:init` 不会覆盖管理员已经改过的「发送第一次请求」。如果内容仍是旧的种子版本，会继续同步成当前种子。

## 3. 当前验证方式

后端：

```bash
cd backend
npm test
```

前端：

```bash
cd frontend
node --test tests/*.mjs
npm run build
```

本次同步时，后端测试 128 项通过、0 失败；前端测试 11 项通过；前端构建通过。构建仍可能出现第三方依赖注释位置警告和包体积提示，不阻断构建。

## 4. 仍未完成、不能写成已经完成的事项

- 没有用真实密钥实测 DeepSeek
- 没有请真实零基础用户在 macOS 上试用
- 没有部署到公网
- 默认管理员密码仍是 `admin123`，答辩或部署前应修改
- 开题范围是否已经和导师确认，仍待确认
- 定时备份没有配置
