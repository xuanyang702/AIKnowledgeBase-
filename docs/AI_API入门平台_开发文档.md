# AI API 入门平台：开发文档

| 项目 | 内容 |
|---|---|
| 文档名称 | AI API 入门平台：开发文档（第一版） |
| 文档版本 | v1.0（定稿） |
| 编写日期 | 初稿 v0.1：2026-12-09 15:00；定稿 v1.0：2026-12-09 |
| 依据代码 | 第 4 章“改造前现状”依据 `main` 提交 `2ace4f9`（完整 SHA `2ace4f901e958612d55ee3280610a971c1dc80fa`）；4.12 节“合并后实现情况”依据合并后的 `main` 提交 `216cd365`（完整 SHA `216cd3655ade36b8567d88657d2e87e52d41a530`，PR #1 合并提交） |
| 方向原文 | 用户提供的《AI API 入门平台：第一版开发文档》 |
| 毕设题目 | 《面向 AI 开放平台技术文档的轻量级知识库系统设计与实现》 |
| 状态 | 用户已确认提交到 GitHub，将通过 PR 放入 docs/ |
| 存放位置 | 仓库 `docs/AI_API入门平台_开发文档.md`（本次按这个位置提交；用户确认的是提交到 GitHub 并开 PR，没有单独指定目录） |

### 标记说明

本文用以下标记区分结论的确定程度：

- **【已确认，2026-12-09】**：用户在 2026-12-09 明确决定的事项，或用户同意“其余细节都按助手建议”后由助手定下的事项。
- **【方向】**：来自用户提供的《AI API 入门平台：第一版开发文档》原文的方向。初稿编写时没有找到原文，当时把这些方向视为“待确认”；用户后来提供了原文，这一点不再待确认。原文里个别建议（例如“修改已发布内容时建议形成待审核版本”“按引导检查或安装 Python”）已被用户 2026-12-09 之后的确认决定替代，以【已确认】为准，正文相应位置有说明。
- **【建议】**：本文提出的实现或部署建议，用户没有逐条确认。
- **【待确认】**：仍需用户决定的问题，汇总在第 21 章。
- **【代码现状】**：在提交 `2ace4f9`（改造前）的代码或仓库文件中实际看到的事实，后面注明文件路径。
- **【合并后实现】**：根据 PR #1 合并后的 `main`（`216cd365`）整理的实现情况。依据是合并结果说明，以及对合并提交改动文件列表和部分文件（建表、路由、状态与进度逻辑、种子数据、前端路由）的抽查；**没有逐文件核对合并后的代码**。

### 定稿相对初稿的主要变化

1. 初稿中大量【建议】【待确认】已按用户 2026-12-09 15:25 至 16:03 的确认改为【已确认，2026-12-09】，汇总见第 21 章 21.1 节。
2. 第 4 章新增 4.12 节，说明 PR #1 合并后 `main` 已经实现了哪些第一版能力、还有哪些没做；4.1 至 4.11 节保留为改造前（`2ace4f9`）现状。
3. 第 5 章差距表增加“合并后情况”一列。
4. 第 21 章由“待用户确认的问题”改为“确认结果与仍待确认的问题”：先列出初稿 18 个问题的确认结果，再单独、简短列出仍待确认的少数项。

---

## 目录

1. 项目背景与目标
2. 用户角色与使用场景
3. 第一版范围与不做的范围
4. 现有系统现状（基于代码调查）
5. 现状与第一版目标的差距
6. 技术架构
7. 数据模型
8. 权限与数据隔离方案
9. 内容状态流转
10. 接口设计
11. 前端页面与风格要求
12. 搜索方案
13. 教程内容（macOS + DeepSeek）的编写与核对
14. 分阶段开发计划与验收标准
15. 测试计划（含越权测试）
16. 网站部署说明
17. 约束与规范
18. 风险与注意事项
19. 后续方向
20. 附录：关键文件索引、术语表
21. 确认结果与仍待确认的问题

---

## 1. 项目背景与目标

### 1.1 毕设题目与现有系统定位

毕设题目是《面向 AI 开放平台技术文档的轻量级知识库系统设计与实现》（`AI_KNOWLEDGE_中期答辩讲解.md`）。现有系统把 AI 开放平台的技术文档统一上传、清洗、切分成知识片段，再建立索引，提供全文检索、向量检索和混合检索（`AI_KNOWLEDGE_中期答辩讲解.md` 第 1、2 节）。

### 1.2 新方向：AI API 入门平台

用户提出把系统往“AI API 入门平台”方向发展。以下要点来自用户提供的《AI API 入门平台：第一版开发文档》原文【方向】：

- **产品目标**：帮助零基础用户在自己的 macOS 上，跟着分步教程完成 DeepSeek API 的首次调用，并看到模型返回结果。教程直接从操作开始，相关概念在用到时解释。
- **有基础的用户**：产品也服务有基础的用户，他们可以展开详情、跳过已掌握的步骤【已确认，2026-12-09，见 3.4 节】。
- **管理员工作方式**：管理员导入或录入官方原始资料，手动编写教程和常见问题，审核后发布；教程支持管理员上传图片。
- **普通用户的边界**：普通用户不能搜索或读取原始资料。
- **答案可靠性**：自由输入问题时从已发布内容中检索；没有可靠结果时明确提示“未找到”，不生成未经核实的答案。

第一次调用的方式：原文的用户流程里写的是“按引导检查或安装 Python”。【已确认，2026-12-09 15:43】第一版教程的第一次调用改用 macOS 终端的 curl，Python 作为后续的另一种调用方式。

### 1.3 关于 macOS 与网站部署的澄清

**【已确认，2026-12-09】**
- 教程先只按 macOS 的操作来写，Windows 教程放到以后再做。
- 系统最终要部署成网站，Windows 电脑也能通过网址访问。文档里的“macOS”指的是**教程内容针对的操作系统**，不是系统本身的运行要求。

### 1.4 本文档的目的

1. 基于提交 `2ace4f9` 的实际代码，说清楚改造前系统有什么、缺什么；并说明合并后的 `main`（`216cd365`）已经实现了哪些第一版能力。
2. 把第一版的范围、数据模型、权限隔离、接口、页面、搜索和测试方案整理成一份可以执行的开发文档，并与用户 2026-12-09 已确认的决定保持一致。
3. 把仍未决定的少数问题单独列出，避免把建议当成已定结论。

---

## 2. 用户角色与使用场景

### 2.1 现有角色

【代码现状】系统有三种角色，角色标识为 `admin`、`maintainer`、`consumer`。数据库初始化时写入的中文名称分别是“系统管理员”“知识维护人员”“普通用户”（`backend/src/db/init.js` 中的 `默认角色列表`，`backend/src/controllers/user.controller.js` 中的 `确保角色存在`）。中期答辩讲解稿把 `consumer` 称为“知识调用方”（`AI_KNOWLEDGE_中期答辩讲解.md` 第 7.1 节）。

注册接口 `POST /api/users/register` 会给新用户默认分配 `consumer` 角色（`backend/src/controllers/user.controller.js` 的 `registerUser`）。

### 2.2 第一版角色

**【已确认，2026-12-09 15:25】** 第一版不使用知识维护人员，只按管理员和普通用户两种角色。数据库里的 `maintainer` 角色先不删，但不给它原始资料和发布权限。

| 角色 | 现有标识 | 第一版定位 | 标记 |
|---|---|---|---|
| 系统管理员 | `admin` | 管理用户；导入原始资料；编写、审核、发布、撤回教程、步骤和常见问题；上传教程图片；查看操作记录；用现有全文/向量/混合检索查原始资料 | 【已确认，2026-12-09】 |
| 普通用户 | `consumer` | 注册、登录；阅读已发布教程；记录和查看自己的学习进度；在已发布的教程步骤和常见问题中搜索 | 【方向】【已确认，2026-12-09】 |
| 知识维护人员 | `maintainer` | 第一版不使用。数据库中保留该角色，但不授予原始资料和发布权限 | 【已确认，2026-12-09 15:25】 |

【已确认，2026-12-09】审核由管理员完成，不设单独的审核角色。
【已确认，2026-12-09】保持开放注册，新用户默认 `consumer`。

### 2.3 使用场景

**场景 A：普通用户完成 DeepSeek API 首次调用（目标闭环）**【方向】

1. 在网站上注册并登录，进入学习首页 `/learn`。
2. 打开 DeepSeek 入门教程，看到步骤目录、自己的进度和上次学习位置。
3. 按步骤在自己的 Mac 上操作：打开终端、准备 API Key、用 curl 发送请求、查看返回结果。
4. 每完成一步就由自己标记“已完成”，或者标记“已跳过”；下次登录可以接着学，也可以回看并修改状态。
5. 有基础的用户可以展开详细说明，跳过已经掌握的步骤。
6. 遇到问题时查看当前步骤的常见问题，或用搜索查找已发布的教程步骤和常见问题；搜不到时看到“未找到”的提示。

**场景 B：管理员维护内容**【方向】【已确认，2026-12-09】

1. 管理员用现有的文件上传功能导入 DeepSeek 官方文档等原始资料（md、txt、pdf、docx），记录标题、官方来源、获取时间和核对状态。原始资料仅管理员可见。
2. 在后台新建教程，在固定字段表单中逐条编写步骤（标题、顺序、简述、详细说明、代码、图片、依据资料和核对时间），并上传步骤截图。第一版不用文件导入教程。
3. 用同样的固定字段表单编写常见问题。
4. 在左右分栏的编辑页里，左边编辑，右边对照原始资料，并可预览。
5. 核对内容后发布；发现问题就撤回。修改已发布内容要先撤回成草稿。
6. 所有状态变更写入操作记录。

**场景 C：管理员查看原始资料**【已确认，2026-12-09】

管理员可以继续查看、检索原始资料（现有文档、片段、全文/向量/混合检索），用于编写和核对教程。普通用户和维护员不能访问这些内容。

---

## 3. 第一版范围与不做的范围

### 3.1 第一版范围【方向】

| 编号 | 功能 | 说明 | 标记 |
|---|---|---|---|
| V1-01 | 登录 | 沿用现有注册、登录、JWT 鉴权；保持开放注册，新用户默认 `consumer` | 【方向】【已确认，2026-12-09】 |
| V1-02 | 分步教程 | 教程包含多个有顺序的步骤，步骤可以配图片；第一次调用用 macOS 终端 curl | 【方向】【已确认，2026-12-09】 |
| V1-03 | 按账号记录学习进度 | 每个账号独立记录每个步骤的状态（未开始、已完成、已跳过），记住上次位置；进度按稳定步骤编号保存；进度是用户自己声明的 | 【方向】【已确认，2026-12-09】 |
| V1-04 | 已发布内容搜索 | 普通用户只用 FTS5 关键词检索，只查已发布的教程步骤和常见问题。代码现状：FTS5 没有命中时，还会在已发布步骤和常见问题上做一次 `LIKE` 补查，因为默认分词器切不开两个字的中文 | 【方向】【已确认，2026-12-09】 |
| V1-05 | 管理员管理资料和内容 | 用现有文件上传导入原始资料；在后台固定字段表单中编写教程、步骤、常见问题；审核后发布；上传教程图片 | 【方向】【已确认，2026-12-09】 |
| V1-06 | 原始资料隔离 | 原始资料一律仅管理员；普通用户不能搜索或读取原始资料 | 【方向】【已确认，2026-12-09】 |
| V1-07 | 未找到提示 | 搜不到可靠结果时明确提示未找到，不生成答案 | 【方向】【已确认，2026-12-09】 |
| V1-08 | macOS 教程 | 教程内容只按 macOS 操作编写 | 【已确认，2026-12-09】 |

### 3.2 第一版不做的范围【方向】

- 其他 AI 平台的教程（第一版只做 DeepSeek）
- Windows 教程
- 本地部署大模型
- 自动抓取官方文档（仓库里已有采集工具 `tools/doc-collector/`，第一版不接入业务流程）
- AI 辅助更新内容
- 生成式问答（仓库中 `specs/002-lightweight-kb-system/system-extension-guide.md` 描述了后续接入大模型的扩展方式，第一版不做）
- Python 调用方式（【已确认，2026-12-09 15:43】作为后续的另一种调用方式）
- 知识维护人员角色的使用（【已确认，2026-12-09 15:25】）
- 待审核版本（【已确认，2026-12-09 15:31】）
- 用文件导入教程（【已确认，2026-12-09 15:45】）

### 3.3 第一版附加约束

初稿 3.3 节列出的四条建议都已确认：

- 第一版审核只用“草稿、已发布、已撤回”三个状态，不做多版本、不做待审核版本。【已确认，2026-12-09 15:31】
- 教程步骤和常见问题由管理员在后台固定字段表单中直接编辑，不用文件导入。【已确认，2026-12-09 15:45】
- 学习进度绑定稳定的步骤编号 `step_key`，不绑定顺序号。【已确认，2026-12-09 15:52】
- 普通用户的搜索只做 FTS5 关键词检索。【已确认，2026-12-09 16:02】代码现状：FTS 没有结果时会再用 `LIKE` 搜索一次，用来弥补两个字的中文词。

### 3.4 已确认决定一览（2026-12-09）

| 时间（UTC+8） | 决定 |
|---|---|
| 15:25 | 第一版不使用知识维护人员，只按管理员和普通用户两种角色；数据库里的 `maintainer` 先不删，但不给它原始资料和发布权限 |
| 15:31 | 内容状态只有草稿、已发布、已撤回，不做待审核版本；修改已发布内容需先撤回成草稿 |
| 15:33 | 学习进度按步骤三种状态：未开始、已完成、已跳过；记住上次位置；可回看和修改状态；进度是用户自己声明的 |
| 15:33 | 有基础的用户可展开详细说明，可跳过已掌握的步骤 |
| 15:43 | 第一版教程第一次调用用 macOS 终端 curl；Python 作为后续另一种调用方式 |
| 15:45 | 原始资料用现有文件上传（md、txt、pdf、docx），记录标题、官方来源、获取时间、核对状态，仅管理员可见；教程步骤和常见问题在后台固定字段表单编辑（标题、顺序、简述、详细说明、代码、图片、依据资料和核对时间），可预览，左右分栏对照原始资料；第一版不用文件导入教程 |
| 15:52 | 进度绑定稳定步骤编号 `step_key`，不绑定顺序；改文字保留进度；新增步骤为未开始，完成比例可以下降；有进度的步骤不物理删除，改为撤回，记录保留但不计入比例、用户端不显示；上次位置若被撤回，跳到后面最近的已发布步骤，没有则前面最近的 |
| 15:55 | 教程、步骤、常见问题各自有草稿、已发布、已撤回；普通用户看到某步骤，需要教程和该步骤都是已发布 |
| 15:57 | 第一版不加 `documents.visibility`；原始资料一律仅管理员，服务端按角色拒绝普通用户访问文档列表、详情、片段和现有搜索 |
| 16:02 | 普通用户搜索只用 FTS5 关键词检索，只查已发布教程步骤和常见问题；普通用户不再显示现有“智能检索”页面和“初学者教程”引导；管理员可继续用现有全文/向量/混合检索查原始资料；无结果提示未找到，不生成兜底句。代码现状：FTS 没有结果时会再用 `LIKE` 补查一次 |
| 16:03 | 用户表示其余细节都按助手建议。助手当时定下：开发从阶段 1 权限和数据隔离开始，同时做可见页面；`GET /api/categories/tree` 需要登录且仅管理员；保持开放注册，新用户默认 `consumer`；涉及原始资料的管理接口从数据库重读角色和账号状态；操作记录表要做；审核由管理员完成；普通用户登录后进入学习首页 `/learn`，管理员进入管理端 |
| — | 教程先只按 macOS 操作写；系统最终部署为网站，Windows 用户也能通过网址访问 |
| — | 前端遵循 `DESIGN.md`：克制的管理后台风格，主色深蓝、深灰、青蓝，用户可见文案中文；不用 Redis、MongoDB、Elasticsearch、Docker、外部 embedding API；中文注释 |
| — | 本文档放到仓库 `docs/`，文件名 `AI_API入门平台_开发文档.md` |

---

## 4. 现有系统现状（基于代码调查）

4.1 至 4.11 节记录的是**改造前**的现状，只记录在提交 `2ace4f9` 中实际看到的内容。PR #1 合并后 `main`（`216cd365`）的实现情况见 4.12 节。

### 4.1 技术栈

| 层 | 现状 | 依据文件 |
|---|---|---|
| 前端 | Vue 3（`^3.5.34`）、Vue Router 4、Pinia 3、Element Plus 2、Tailwind CSS 4、Axios、Vite 8 | `frontend/package.json` |
| 后端 | Node.js + Express 5（`^5.2.1`）、cors、body-parser、multer、jsonwebtoken、bcryptjs、mammoth、pdf-parse | `backend/package.json` |
| 数据库 | SQLite（`sqlite3 ^6.0.1`），默认文件 `backend/data/ai-knowledge.db`，可用 `DB_PATH` 修改；开启外键约束和 WAL 日志模式 | `backend/src/db/sqlite.js`、`backend/.env.example` |
| 全文检索 | SQLite FTS5 虚拟表 `knowledge_chunks_fts`，字段为 `chunk_id`、`chunk_title`、`chunk_text`、`keyword_hint`，未指定分词器 | `backend/src/db/init-fts.js` |
| 向量检索 | sqlite-vec 0.1.3 虚拟表 `knowledge_chunk_vectors`；向量由本地 Python 脚本调用 bge 模型生成，默认 1024 维；`AI_KB_ALLOW_MOCK_EMBEDDING=true` 时使用 512 维模拟向量 | `backend/src/db/init-vec.js`、`backend/src/utils/embedding-generator.js`、`backend/.env.example` |
| 认证 | JWT，默认有效期 2 小时（`JWT_EXPIRES_IN`），角色列表写在令牌里 | `backend/src/middlewares/auth.middleware.js` |

### 4.2 数据库表

【代码现状】`backend/src/db/init-schema.js` 创建 7 张业务表：`users`、`roles`、`user_roles`、`categories`、`documents`、`knowledge_chunks`、`search_logs`。另外有 FTS5 虚拟表 `knowledge_chunks_fts`（`backend/src/db/init-fts.js`）和 sqlite-vec 虚拟表 `knowledge_chunk_vectors`（`backend/src/db/init-vec.js`）。

**没有**教程、步骤、学习进度、常见问题或操作记录表。

`documents` 表除基础字段外，还有一组来源治理字段（`backend/src/db/init-schema.js` 的 `确保文档来源字段`）：

| 字段 | 默认值 | 取值（`backend/src/models/document.model.js`） | 含义 |
|---|---|---|---|
| `source_url` | NULL | 文本 | 来源链接 |
| `source_status` | `unreviewed` | `active` / `unreviewed` / `unavailable` | 来源页面是否可用 |
| `verification_status` | `pending_manual` | `verified` / `pending_manual` / `rejected` | 来源是否经过人工核验 |
| `corpus_tier` | `candidate` | `verified` / `candidate` | 语料层级 |
| `content_hash` | 正文的 SHA-256 | 文本 | 内容指纹 |
| `collected_at` | NULL | 时间 | 采集时间 |

这些字段描述的是**资料来源的质量**，**不表示内容是否对普通用户公开**。

### 4.3 后端接口与角色权限

【代码现状】路由挂载见 `backend/src/index.js`。

| 接口 | 允许角色 | 依据文件 |
|---|---|---|
| `GET /health` | 无需登录 | `backend/src/index.js` |
| `POST /api/users/register`、`POST /api/users/login` | 无需登录 | `backend/src/routes/user.routes.js` |
| `GET /api/users/me` | 已登录 | 同上 |
| `GET/POST /api/users`、`PUT/DELETE /api/users/:id` | `admin` | 同上 |
| `GET /api/categories/tree` | **无需登录**（路由注释写“公开分类树接口”） | `backend/src/routes/category.routes.js` |
| `GET /api/categories` | `admin`、`maintainer`、`consumer` | 同上 |
| `POST/PUT /api/categories...` | `admin`、`maintainer` | 同上 |
| `DELETE /api/categories/:id` | `admin` | 同上 |
| `GET /api/documents`、`GET /api/documents/:id` | **`admin`、`maintainer`、`consumer`** | `backend/src/routes/document.routes.js` |
| `POST /api/documents`（支持文件上传）、`PUT /api/documents/:id` | `admin`、`maintainer` | 同上 |
| `DELETE /api/documents/:id` | `admin` | 同上 |
| `GET /api/fragments`、`GET /api/fragments/document/:documentId` | **`admin`、`maintainer`、`consumer`** | `backend/src/routes/fragment.routes.js` |
| `POST /api/fragments`、`PUT /api/fragments/:id` | `admin`、`maintainer` | 同上 |
| `DELETE /api/fragments/:id`、`DELETE /api/fragments/document/:documentId` | `admin` | 同上 |
| `POST /api/search`、`/api/search/fts`、`/api/search/vector`、`/api/search/hybrid` | **`admin`、`maintainer`、`consumer`** | `backend/src/routes/search.routes.js` |
| `POST /api/search-logs`、`GET /api/search-logs/mine` | `admin`、`maintainer`、`consumer` | `backend/src/routes/search-log.routes.js` |
| `GET /api/search-logs`、`DELETE /api/search-logs/:id` | `admin` | 同上 |

角色中间件的特点（`backend/src/middlewares/role.middleware.js`）：只要用户拥有 `admin` 角色就直接放行，不受允许列表限制。

### 4.4 文档上传与处理

【代码现状】`POST /api/documents` 带文件时，调用 `backend/src/services/document.service.js` 的 `处理上传文档`：识别文件类型 → 解析文本 → 清洗 → 按语义切分 → 写入 `documents` 和 `knowledge_chunks` → 写入 FTS5 索引。支持的文件类型为 `md`、`txt`、`pdf`、`docx`（`backend/src/utils/document-parser.js`）。上传文件保存在 `backend/uploads/`。后端没有用 `express.static` 对外提供上传目录（`backend/src/index.js`）。

文档的处理状态在代码中为 `pending`、`processed`、`failed`（`backend/src/models/document.model.js` 的 `支持的文档状态`）。

### 4.5 检索

【代码现状】`backend/src/services/search.service.js`：

- 全文检索：FTS5 `MATCH` + bm25 排序，另外加上“文档标题 LIKE”和“来源链接 LIKE”的匹配。查询词会做扩展，例如 `api` 扩展出“接口”“调用”，平台别名扩展出连续双字词。
- 向量检索：sqlite-vec，向量生成有 3 秒超时；混合检索中向量部分失败时只用全文结果。
- 混合检索：全文权重 0.6、向量权重 0.4，并优先排平台命中和术语命中的结果。
- 三种检索都只按 `category_id` 过滤，**没有按来源状态或公开状态过滤**。

### 4.6 “初学者说明”逻辑

【代码现状】检索请求可以带 `audience_mode` 参数，取值为 `beginner` 或 `technical`，默认 `beginner`（`backend/src/controllers/search.controller.js`；`search.service.js` 的 `规范化受众模式`）。为 `beginner` 时，全文检索和混合检索会额外返回 `guide` 字段，由 `构建步骤化引导` 生成，内容按“准备事项、鉴权说明、调用步骤、结果查询、常见错误”分组，并附引用来源。`生成初学者说明` 会把代码、JSON 示例和表格转换成“请阅读……重点查看……”这类引导语。

需要注意两点：
1. 当某个分组没有命中内容时，代码会填入通用兜底句，例如“先确认平台账号、访问权限以及相关接口能力是否已开通。”（`构建步骤化引导` 中 `准备事项.length === 0` 等分支）。
2. 仓库中的设计文档 `docs/superpowers/specs/2026-08-07-search-result-readable-design.md` 要求“缺少关键证据时明确显示‘当前资料不足’，不拼接默认常识”。

这与第一版“搜不到可靠结果时明确提示未找到，不生成未经核实的答案”的方向有冲突，详见第 5 章和第 12 章。

### 4.7 前端页面

【代码现状】`frontend/src/router/index.js`：

| 路径 | 页面 | 前端允许角色 |
|---|---|---|
| `/login` | 登录页 | 公开 |
| `/register` | 注册页 | 公开 |
| `/` | 首页 | 三种角色 |
| `/search` | 智能检索页 | 三种角色 |
| `/categories` | 分类管理页 | `admin`、`maintainer` |
| `/documents` | 文档管理页 | `admin`、`maintainer` |
| `/fragments` | 知识片段管理页 | `admin`、`maintainer` |
| `/search-logs` | 个人检索日志页 | 三种角色 |
| `/admin/search-logs` | 全局日志管理页 | `admin` |
| `/admin/users` | 用户管理页 | `admin` |

前端路由守卫在 `frontend/src/guards/permission.guard.js`。侧边菜单按角色过滤（`frontend/src/layouts/BasicLayout.vue`）。

**前后端不一致**：前端把文档、片段、分类管理页限制为管理员和维护人员，但后端的文档列表、文档详情、片段列表接口允许 `consumer` 访问。普通用户在页面上看不到这些入口，但可以直接调用接口拿到数据。

前端检索页默认选中“初学者教程”受众模式，可以切换到“技术原文”（`frontend/src/pages/SearchPage.vue` 的 `受众模式选项列表`）。无结果时显示“暂无匹配结果，请尝试调整检索关键词”（同文件 `el-empty`）。

前端有一个自写的 Markdown 渲染器 `frontend/src/utils/markdown-renderer.js`，支持标题、列表、代码块、表格、行内代码和链接，会转义 HTML。改造前不支持图片语法。后续已支持 `![说明](地址)`，地址只允许本站 `/api/learn/assets/:id` 和 `/api/admin/assets/:id`。

### 4.8 初始化与默认账号

【代码现状】数据库初始化会创建默认管理员 `admin`，密码 `admin123`。改造前如果该账号已存在，初始化会把它的密码重置为 `admin123`（`backend/src/db/init.js` 的 `初始化默认管理员`）。后续已改为：只有首次创建管理员时写入默认密码，之后初始化不再覆盖已经修改过的密码。

### 4.9 测试

【代码现状】后端测试使用 Node.js 内置测试运行器（`backend/package.json` 中 `"test": "node --test"`），测试文件在 `backend/tests/`，包括中间件、模型、路由和工具函数测试，其中 `backend/tests/utils/beginner-guide.test.js` 针对初学者引导。前端测试在 `frontend/tests/`。

### 4.10 DeepSeek 相关资料

【代码现状】仓库中与 DeepSeek 有关的资料：

- `specs/002-lightweight-kb-system/platform-api-drafts/07-deepseek-api-call-guide.md`：中文的“API 调用步骤草稿”，内容包括创建 API Key、HTTP Bearer 鉴权、基础地址 `https://api.deepseek.com`。
- `tools/doc-collector/output/deepseek/`：官方文档采集结果（采集时间 2026-08-07），包括 `uncategorized.md`（含英文 “Your First API Call” 页面）和 `api-reference.md`。
- 采集结果中的 curl 示例使用模型名 `deepseek-v4-pro`，参数表列出 `deepseek-v4-flash` 和 `deepseek-v4-pro`（`tools/doc-collector/output/deepseek/uncategorized.md`）。这些是 2026-08-07 的快照，编写教程前需要对照官方文档重新核对。

仓库里**没有**按 macOS 操作编写的分步教程。

### 4.11 《AI API 入门平台：第一版开发文档》原文查找结果

初稿编写时，在提交 `2ace4f9` 的完整文件树（540 个文件）中按文件名查找“入门”“第一版”“开发文档”等关键词，没有找到这份文档；GitHub 代码搜索“入门平台”也没有结果，所以初稿对新方向的描述来自另一个助手“总管”的转述。

**定稿更新**：用户后来提供了原文，初稿中“方向依据是转述”的问题已经解决。定稿中的【方向】以用户提供的原文为准。

### 4.12 合并后的实现情况（`main` 提交 `216cd365`）

【合并后实现】

**合并信息**

| 项目 | 内容 |
|---|---|
| PR | [PR #1：增加 DeepSeek macOS 入门教程的学习端和管理端](https://github.com/xuanyang702/AIKnowledgeBase-/pull/1) |
| 合并时间 | 2026-12-09 17:16（UTC+8） |
| 合并提交 | `216cd3655ade36b8567d88657d2e87e52d41a530` |
| 功能分支 | `cursor/ai-api-learn-platform-69c2` |
| 分支提交 | `86493d9` 增加学习端和管理端；`23ca3b8` 核对 DeepSeek 首次调用命令并改用官方原文对照 |
| 改动规模 | 合并提交相对 `2ace4f9` 改动 36 个文件 |

**已经实现的第一版能力**

| 方面 | 合并后情况 | 对应的已确认决定 |
|---|---|---|
| 角色 | 后端原始资料相关路由（文档、片段、现有检索、分类）全部改为仅 `admin`，`maintainer` 和 `consumer` 都不能访问；前端原始资料页面（系统首页、智能检索、文档管理、分类管理、知识片段）也改为仅管理员 | 15:25、15:57 |
| 原始资料隔离 | 文档列表、详情、片段、现有全文/向量/混合检索接口只允许管理员；没有给 `documents` 增加 `visibility` 字段 | 15:57 |
| 数据库重读角色 | 新增 `backend/src/middlewares/fresh-role.middleware.js`，在原始资料、分类、学习端、管理端路由上从数据库重新读取角色和账号状态，禁用账号或改角色后旧令牌立即失效 | 16:03 |
| 分类树 | `GET /api/categories/tree` 需要登录且仅管理员 | 16:03 |
| 内容模型 | 新增 `backend/src/db/init-learning.js`，创建 `tutorials`、`tutorial_steps`、`faqs`、`tutorial_assets`、`learning_progress`、`learning_positions`（上次位置）、`content_operation_logs` 表，以及已发布内容的 FTS5 索引 `learning_content_fts` | 15:31、15:33、16:03 |
| 内容状态 | 教程、步骤、常见问题的 `status` 都限制为 `draft`、`published`、`withdrawn`；管理端有发布、撤回、改为草稿接口；已发布内容不能直接修改，已发布也不能直接改为草稿，需要先撤回、再改为草稿；没有待审核版本 | 15:31、15:55 |
| 步骤删除 | 有学习记录的步骤不物理删除，改为撤回并写操作记录；没有学习记录的步骤需先改为草稿才能删除 | 15:52 |
| 学习进度 | `learning_progress` 按 `user_id`、`tutorial_id`、`step_key` 记录，状态为 `not_started`、`completed`、`skipped`；`learning_positions` 记住上次位置；上次位置落在已撤回步骤上时，改到后面最近的已发布步骤，没有则前面最近的 | 15:33、15:52 |
| 学习端页面 | 新增学习首页 `/learn`、教程阅读页 `/learn/tutorials/:tutorialKey`、学习搜索页 `/learn/search`；阅读页有“展开详细说明”、复制代码、“相关常见问题” | 15:33、15:43 |
| 登录落点 | 新增 `frontend/src/utils/home-path.js`：管理员登录后进入教程管理 `/admin/tutorials`，其他账号进入学习首页 `/learn` | 16:03 |
| 管理端页面 | 新增教程管理页 `/admin/tutorials` 和教程编辑页 `/admin/tutorials/:id/edit`；编辑页左边是固定字段表单，有“预览”，右边是“对照原始资料”和“操作记录” | 15:45、16:03 |
| 学习搜索 | 新增 `POST /api/learn/search`，只查已发布教程步骤和常见问题；`learning_content_fts` 优先使用 `trigram` 分词器，当前 SQLite 不支持时退回默认分词器；无结果时接口和页面都提示“未找到相关内容”，不生成答案 | 16:02 |
| 图片 | 管理端可上传、查看、删除教程图片，只支持 png、jpg、webp，单张不超过 5 MB | 【方向】 |
| 教程内容 | 种子数据写入教程《在 macOS 上完成 DeepSeek API 的第一次调用》，含 7 个步骤（准备工作、获取 API Key、打开终端、确认 curl 可用、发送第一次请求、查看返回结果、常见问题排查）和 3 条常见问题 | 15:43 |
| 首次调用命令 | “发送第一次请求”的 curl 已按 2026-12-09 的官方页 https://api-docs.deepseek.com/ 核对：接口地址 `https://api.deepseek.com/chat/completions`；鉴权 `Authorization: Bearer ${DEEPSEEK_API_KEY}`；首次调用示例模型 `deepseek-flash`，同一页还列出 `deepseek-v4-pro`；请求字段有 `model`、`messages`、`thinking`、`reasoning_effort`、`stream`，示例中 `thinking.type=enabled`、`reasoning_effort=high`、`stream=false`。**没有用真实密钥实际调用。** 已建立标注清楚的模拟数据，真实调用和真实实测仍未进行。 | 15:43 |
| 官方原文对照 | 管理员编辑页右边显示的原始资料是《DeepSeek 官方文档：Your First API Call》，来源是上述官方页，仅管理员可见 | 15:45 |
| 风格 | 登录页顶部标识现为「AI API 入门平台」；侧边栏改为深蓝到深灰渐变（`#1a2740` 到 `#243044`），主色和主按钮改为深蓝 `#1e4e86`，当前菜单左侧标记为青蓝 `#5eb4c6` | 遵循 `DESIGN.md` |
| 测试 | 新增后端测试 `backend/tests/routes/learn.routes.test.js`，覆盖普通用户和维护员不能读取原始资料、禁用或改角色立即生效、学员只能看到已发布教程和步骤、进度按步骤编号保存并在撤回后跳转、学习搜索只返回已发布内容且无结果提示未找到 | — |

**本地演示账号**（只用于本地演示，部署到网站前不要使用）：

- 普通用户：`learner` / `learner123`
- 管理员：`admin` / `admin123`

默认管理员密码 `admin123` 只在首次创建账号时写入。之后再初始化不会把已经修改过的密码覆盖回去（见 4.8 节）。

**仍未做或仍有差异的部分**

- 常见问题单独上传图片已实现：图片挂在对应的常见问题上；草稿和已撤回的常见问题图片普通用户不能访问。
- 还没有请零基础用户在真实的 macOS 上按教程实际操作一遍。已建立标注清楚的模拟数据，真实调用和真实实测仍未进行。
- 首次调用命令只对照官方文档核对过写法，没有用真实密钥实际发请求。已建立标注清楚的模拟数据，真实调用和真实实测仍未进行。
- 学习首页进度条已改为深蓝 `#1e4e86`。
- 上线前安全检查里，初始化不再覆盖管理员密码，跨域来源改为可配置并保留本地开发地址。2026-12-09 又在仓库里让服务拒绝弱的 `JWT_SECRET` 和占位符，确认本服务不会通过网址直接下载上传目录和数据库文件，并提供 `npm run backup:data`。部署环境仍要自己设置足够长的随机 `JWT_SECRET`，并自行安排定期备份；默认管理员密码在部署到网站前仍应改掉。网站本身仍未部署（见 16.3 节）。
- 合并后的接口路径和初稿设计有少量不同（例如初稿设计的独立步骤详情、常见问题列表接口），见第 10 章。

---

## 5. 现状与第一版目标的差距

下表中的“改造前现状”指提交 `2ace4f9`；“合并后情况”原先指 PR #1 合并后的 `main`（`216cd365`）【合并后实现】。G-11 这一格已按后来的 PR #4（`8f825c9`）和 2026-12-09 的仓库改动改正，不能再理解成“截至 `216cd365` 没有任何安全改动”。

| 编号 | 第一版目标 | 改造前现状（`2ace4f9`） | 差距 | 标记 | 合并后情况（`216cd365`） |
|---|---|---|---|---|---|
| G-01 | 普通用户不能读取原始资料 | 文档列表、文档详情接口允许 `consumer`；文档查询会返回 `raw_text` 全文和 `file_path`（`backend/src/models/document.model.js`） | 需要在后端收回权限 | 【方向】要求隔离；【已确认，2026-12-09】原始资料一律仅管理员，不加 `documents.visibility` | 文档接口改为仅管理员，并增加数据库重读角色 |
| G-02 | 普通用户不能搜索原始资料 | 全部搜索路由允许 `consumer`，检索结果包含片段正文和来源字段 | 需要收回普通用户对原始检索接口的访问，另建已发布内容搜索 | 【方向】【已确认，2026-12-09】 | 现有检索接口改为仅管理员；新增学习端搜索 `POST /api/learn/search` |
| G-03 | 普通用户不能读取知识片段 | 片段列表和按文档查片段接口允许 `consumer` | 同上 | 【方向】【已确认，2026-12-09】 | 片段接口改为仅管理员 |
| G-04 | 分步教程 | 没有教程、步骤表 | 需要新增内容模型 | 【方向】 | 新增 `tutorials`、`tutorial_steps` 表和学习端、管理端页面 |
| G-05 | 学习进度 | 没有进度表 | 需要新增进度模型 | 【方向】【已确认，2026-12-09】三种状态、上次位置 | 新增 `learning_progress`（按 `step_key`，三种状态）和 `learning_positions`（上次位置） |
| G-06 | 常见问题 | 只有默认分类“开发者FAQ”（`backend/src/db/init-schema.js`），没有独立的常见问题表 | 需要新增常见问题模型 | 【方向】 | 新增 `faqs` 表；阅读页显示“相关常见问题”；常见问题可以单独上传图片 |
| G-07 | 草稿/发布/撤回 | 文档只有处理状态（`pending/processed/failed`）和来源治理字段 | 需要新增内容发布状态 | 【已确认，2026-12-09】 | 教程、步骤、常见问题各有三种状态，有发布、撤回、改为草稿接口 |
| G-08 | 操作记录 | 只有检索日志 `search_logs` | 需要新增内容操作记录 | 【已确认，2026-12-09】操作记录表要做 | 新增 `content_operation_logs` 表，编辑页右侧显示操作记录 |
| G-09 | 教程图片 | 文档上传只支持 `md/txt/pdf/docx`；Markdown 渲染器不支持图片 | 需要图片上传、存储、鉴权访问和展示 | 【方向】 | 新增 `tutorial_assets` 表和管理端图片上传、删除接口（png、jpg、webp，不超过 5 MB）；常见问题可以单独上传图片 |
| G-10 | 未找到时不生成答案 | 普通用户检索页默认“初学者教程”模式，引导逻辑存在通用兜底句 | 普通用户不再使用这个引导 | 【已确认，2026-12-09 16:02】 | 普通用户不再显示“智能检索”页；学习搜索无结果时提示“未找到相关内容” |
| G-11 | 网站部署 | 现有代码面向本地运行；默认管理员密码固定且每次初始化都重置；跨域 `app.use(cors())` 未限制来源；前端默认请求 `http://127.0.0.1:3000/api`（`frontend/src/services/http.js`） | 需要部署配置、安全加固 | 【已确认，2026-12-09】要部署成网站 | PR #1（`216cd365`）没有网站部署和上线前安全检查的改动。PR #4（`8f825c9`）已让初始化不再覆盖已修改的管理员密码，并把跨域来源改为 `CORS_ORIGINS` 可配置。网站仍未部署。2026-12-09 又在仓库里拒绝弱的 `JWT_SECRET`、拦住上传目录和数据库文件的直接下载，并增加备份脚本；生产环境的随机密钥和定时备份仍未做，见 16.3 节 |

### 5.1 本次代码调查中新发现的问题

这些是初稿代码调查中发现的、补充说明中没有提到、或与部分仓库文档不一致的地方。每条后面注明合并后的情况【合并后实现】：

1. **文档查询返回原文**：`backend/src/models/document.model.js` 的 `getDocumentById` 和 `listDocuments` 都查询了 `raw_text` 和 `file_path`，所以普通用户通过文档列表接口就能拿到原始资料全文和服务器文件路径。合并后：文档接口只允许管理员。
2. **接口契约与代码不一致**：`specs/002-lightweight-kb-system/contracts/api-contract.md` 第 3.2、3.3 节写文档列表和详情的权限是 `admin`、`maintainer`，改造前代码中却允许 `consumer`（`backend/src/routes/document.routes.js`）。同一契约第 4.1 节写分类树权限是“所有登录角色”，改造前代码中 `GET /api/categories/tree` 不需要登录。契约中的登录路径 `/api/auth/login`、上传路径 `/api/documents/upload` 也与代码实际路径 `/api/users/login`、`POST /api/documents` 不同。合并后：代码中这些接口已改为仅管理员；契约文档是否同步更新，本次没有核对。
3. **`quickstart.md` 部分内容已过时**：`specs/002-lightweight-kb-system/quickstart.md` 第 1.3、2.1、2.3 节说独立的全文和向量检索接口尚未暴露、文件上传解析链路不完整；代码中已经有 `/api/search/fts`、`/api/search/vector` 路由（`backend/src/routes/search.routes.js`），文档上传也会自动解析、清洗、切分（`backend/src/services/document.service.js`）。
4. **来源治理字段不等于公开字段**：`documents` 已有 `source_status`、`verification_status`、`corpus_tier`，但它们表示来源质量，不能直接当作“是否对普通用户公开”。【已确认，2026-12-09 15:57】第一版不加公开字段，靠服务端角色限制保证原始资料仅管理员可见。
5. **初学者引导的兜底句**：见 4.6 节，与“不生成未经核实的答案”有冲突。【已确认，2026-12-09 16:02】普通用户不再显示“智能检索”页面和“初学者教程”引导。
6. **默认管理员密码会被重置**：见 4.8 节。已改为只有首次创建时写入默认密码。
7. **角色写在 JWT 里**：认证中间件直接使用令牌中的 `roles`，不查数据库（`backend/src/middlewares/auth.middleware.js`）。管理员修改某个用户的角色或禁用账号后，旧令牌在过期前（默认 2 小时）仍然有效。合并后：新增 `刷新数据库角色中间件`，用在原始资料、分类、学习端、管理端路由上。后来用户管理和检索日志路由也加上了它，这些路由会从数据库重新读取角色和账号状态。
8. **前端 Markdown 渲染器不支持图片**：改造前 `frontend/src/utils/markdown-renderer.js` 没有处理 `![说明](地址)`。现已支持，并且只允许本站图片接口地址。

---

## 6. 技术架构

### 6.1 现有架构【代码现状】

```text
浏览器（Vue3 + Element Plus + Pinia + Vue Router）
        │  HTTP + JWT（Authorization: Bearer ...）
        ▼
Node.js + Express 后端
  ├── routes/        路由与角色限制
  ├── middlewares/   JWT 认证、角色校验、统一错误处理
  ├── controllers/   参数处理与响应
  ├── services/      文档处理、检索编排
  ├── models/        参数化 SQL 数据访问
  └── db/            SQLite、FTS5、sqlite-vec 初始化
        │
        ▼
SQLite 单文件数据库（业务表 + FTS5 + sqlite-vec）
```

### 6.2 第一版目标架构【已确认，2026-12-09】

在现有架构上增加“学习内容”模块，并把访问分成两条线：

```text
                      ┌──────────────────────────────┐
 普通用户 ──────────► │ 学习端：教程阅读、进度、      │
                      │ 已发布内容搜索（FTS5）        │
                      └──────────────┬───────────────┘
                                     │ 只读“已发布”内容
                                     ▼
                      ┌──────────────────────────────┐
                      │ 内容层：教程 / 步骤 / 常见问题│
                      │ （draft / published / withdrawn）
                      └──────────────┬───────────────┘
                                     ▲ 编写、审核、发布
                      ┌──────────────┴───────────────┐
 管理员 ────────────► │ 管理端：原始资料导入、内容编写│
                      │ 图片上传、操作记录、原始检索  │
                      └──────────────┬───────────────┘
                                     │
                      ┌──────────────▼───────────────┐
                      │ 原始资料层：documents /       │
                      │ knowledge_chunks / 三种检索   │
                      │ （仅管理员可访问）            │
                      └──────────────────────────────┘
```

第一版不使用知识维护人员，所以图中只有普通用户和管理员两条线。

原则：
- **数据上分开**：原始资料和学习内容存在不同的表中，普通用户的接口只查学习内容表。
- **接口上分开**：原始资料接口只允许管理员；学习端接口只返回已发布内容。
- **不引入新的中间件**：继续只用 SQLite 和它的 FTS5 扩展；不用 Redis、MongoDB、Elasticsearch、Docker、外部 embedding API。

### 6.3 新增的后端文件

初稿列出的是建议文件名。PR #1 合并后实际新增的后端文件如下【合并后实现】：

| 文件 | 作用 |
|---|---|
| `backend/src/db/init-learning.js` | 创建教程、步骤、常见问题、图片、进度、上次位置、操作记录等新表，以及已发布内容的 FTS5 索引 `learning_content_fts`；不修改 `documents`，不增加可见性字段 |
| `backend/src/db/seed-learning.js` | 写入 DeepSeek macOS 入门教程、常见问题、官方原文对照资料和示例学员账号 |
| `backend/src/routes/learn.routes.js`、`backend/src/controllers/learn.controller.js` | 学习端接口 |
| `backend/src/routes/admin-content.routes.js`、`backend/src/controllers/admin-content.controller.js` | 管理端内容接口 |
| `backend/src/models/learning.model.js` | 学习内容的数据访问和状态、进度规则 |
| `backend/src/middlewares/fresh-role.middleware.js` | 从数据库重新读取角色和账号状态 |
| `backend/tests/routes/learn.routes.test.js` | 学习端、权限隔离和搜索测试 |

---

## 7. 数据模型

本章先给出第一版的数据模型（已按 2026-12-09 的确认决定修订），再在每节末尾注明合并后的实际表结构【合并后实现】。

### 7.1 现有表概览

字段详情见 `backend/src/db/init-schema.js` 和 `specs/002-lightweight-kb-system/data-model.md`。

| 表 | 用途 | 第一版处理 |
|---|---|---|
| `users` | 用户账号 | 沿用 |
| `roles` | 角色 | 沿用；`maintainer` 角色保留但不使用【已确认，2026-12-09 15:25】 |
| `user_roles` | 用户角色关系 | 沿用 |
| `categories` | 树形分类 | 沿用（原始资料分类），仅管理员 |
| `documents` | 原始资料 | 沿用，**不加** `visibility` 字段【已确认，2026-12-09 15:57】 |
| `knowledge_chunks` | 知识片段 | 沿用，仅管理员 |
| `search_logs` | 检索日志 | 沿用 |
| `knowledge_chunks_fts` | 原始片段全文索引 | 沿用，仅管理员 |
| `knowledge_chunk_vectors` | 原始片段向量索引 | 沿用，仅管理员 |

### 7.2 新增表总览【已确认，2026-12-09】

| 表 | 用途 |
|---|---|
| `tutorials` | 教程基本信息（第一版主要是 DeepSeek + macOS 入门教程） |
| `tutorial_steps` | 教程步骤 |
| `tutorial_assets` | 教程图片等资源的元数据 |
| `faqs` | 常见问题 |
| `learning_progress` | 用户学习进度（按稳定步骤编号 `step_key`，三种状态） |
| `learning_positions` | 用户在每个教程中的上次位置 |
| `content_operation_logs` | 内容操作记录（创建、修改、发布、撤回等），【已确认，2026-12-09 16:03】要做 |
| `learning_content_fts` | 已发布教程步骤和常见问题的 FTS5 索引 |

`learning_positions` 是合并后实现中单独建的上次位置表；初稿没有单独列出这张表。

### 7.3 `documents` 可见性字段【已确认，2026-12-09 15:57：第一版不加】

初稿建议给 `documents` 增加 `visibility` 字段（对应总管建议 1）。用户已确认：**第一版不加 `documents.visibility`**。原始资料一律仅管理员，由服务端按角色拒绝普通用户和维护员访问文档列表、详情、片段和现有搜索。

- 不复用 `corpus_tier` 或 `verification_status` 表示公开状态，因为它们的含义是来源质量。
- 合并后实现：`backend/src/db/init-learning.js` 的注释写明“不修改 documents，也不给原始资料增加可见性字段”。

### 7.4 `tutorials`（教程）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | 主键 |
| `tutorial_key` | TEXT | NOT NULL UNIQUE | 稳定的教程编号，如 `deepseek-macos-first-call`，用于链接和进度统计 |
| `title` | TEXT | NOT NULL | 教程标题（中文） |
| `summary` | TEXT | NULL | 简介 |
| `platform` | TEXT | NOT NULL DEFAULT `'deepseek'` | 目标 AI 平台 |
| `target_os` | TEXT | NOT NULL DEFAULT `'macos'` | 教程针对的操作系统；第一版固定 `macos`【已确认，2026-12-09】 |
| `status` | TEXT | NOT NULL DEFAULT `'draft'` | `draft` / `published` / `withdrawn`【已确认，2026-12-09】 |
| `cover_asset_id` | INTEGER | NULL | 封面图片，关联 `tutorial_assets.id`（初稿建议字段） |
| `created_by` | INTEGER | NOT NULL | 创建人，关联 `users.id` |
| `updated_by` | INTEGER | NULL | 最后修改人 |
| `published_at` | TEXT | NULL | 最近一次发布时间 |
| `withdrawn_at` | TEXT | NULL | 最近一次撤回时间 |
| `created_at` | TEXT | NOT NULL | 创建时间 |
| `updated_at` | TEXT | NOT NULL | 更新时间 |

合并后实现：实际 `tutorials` 表包含上表除 `cover_asset_id` 外的字段，`status` 有 `CHECK (status IN ('draft', 'published', 'withdrawn'))` 约束。

### 7.5 `tutorial_steps`（教程步骤）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | 主键 |
| `tutorial_id` | INTEGER | NOT NULL | 所属教程 |
| `step_key` | TEXT | NOT NULL | **稳定的步骤编号**，如 `first-request`；在同一教程内唯一【已确认，2026-12-09 15:52】 |
| `sort_order` | INTEGER | NOT NULL | 显示顺序，可以调整，不影响进度 |
| `title` | TEXT | NOT NULL | 步骤标题 |
| `summary` | TEXT | NOT NULL | 简述（零基础用户直接看到的内容） |
| `detail_md` | TEXT | NOT NULL | 详细说明（Markdown），有基础的用户可展开查看【已确认，2026-12-09 15:33】 |
| `code_text` | TEXT | NOT NULL | 命令或代码 |
| `status` | TEXT | NOT NULL DEFAULT `'draft'` | 步骤状态：`draft` / `published` / `withdrawn`【已确认，2026-12-09 15:55】 |
| `source_document_id` | INTEGER | NULL | 依据的原始资料，关联 `documents.id`，只给管理端看 |
| `source_url` | TEXT | NULL | 依据的官方链接 |
| `verified_at` | TEXT | NULL | 最近一次人工核对时间 |
| `created_at` / `updated_at` | TEXT | NOT NULL | 时间 |

约束：`UNIQUE(tutorial_id, step_key)`。`step_key` 一旦创建就不修改；调整顺序只改 `sort_order`。

后台固定字段表单的字段为：标题、顺序、简述、详细说明、代码、图片、依据资料和核对时间【已确认，2026-12-09 15:45】。图片存在 `tutorial_assets` 中。

合并后实现：实际 `tutorial_steps` 表的字段与上表一致，另外有 `code_is_placeholder`（代码是否为占位）字段。初稿中的 `content_md`、`expected_result`、`tips`、`verified_by` 在实际表中没有对应字段。

### 7.6 `tutorial_assets`（教程图片）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | 主键 |
| `tutorial_id` | INTEGER | NULL | 所属教程 |
| `step_id` | INTEGER | NULL | 关联步骤 |
| `faq_id` | INTEGER | NULL | 关联常见问题 |
| `file_name` | TEXT | NOT NULL | 原始文件名 |
| `stored_name` | TEXT | NOT NULL UNIQUE | 服务器保存名 |
| `mime_type` | TEXT | NOT NULL | 如 `image/png`、`image/jpeg`、`image/webp` |
| `file_size` | INTEGER | NOT NULL | 字节数 |
| `alt_text` | TEXT | NULL | 图片说明（中文） |
| `uploaded_by` | INTEGER | NOT NULL | 上传人 |
| `created_at` | TEXT | NOT NULL | 上传时间 |

存储位置【建议】：单独的目录，不和原始资料上传目录混在一起，也不要用静态目录直接对外暴露，通过接口按权限返回。

合并后实现：实际表包含 `faq_id` 字段。常见问题可以单独上传图片，图片通过 `faq_id` 挂在对应的常见问题上；草稿和已撤回的常见问题图片只允许管理员访问。

### 7.7 `faqs`（常见问题）

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | 主键 |
| `faq_key` | TEXT | NOT NULL UNIQUE | 稳定编号 |
| `title` | TEXT | NOT NULL | 问题标题 |
| `summary` | TEXT | NOT NULL | 简述 |
| `detail_md` | TEXT | NOT NULL | 详细说明（Markdown） |
| `code_text` | TEXT | NOT NULL | 命令或代码 |
| `tutorial_id` | INTEGER | NULL | 关联教程 |
| `step_id` | INTEGER | NULL | 关联步骤（用户可以从常见问题跳到对应步骤，或在步骤下看到相关常见问题） |
| `source_document_id` | INTEGER | NULL | 依据的原始资料（管理端） |
| `verified_at` | TEXT | NULL | 核对时间 |
| `status` | TEXT | NOT NULL DEFAULT `'draft'` | `draft` / `published` / `withdrawn`【已确认，2026-12-09 15:55】 |
| `sort_order` | INTEGER | NOT NULL DEFAULT 0 | 排序 |
| `created_by` / `updated_by` | INTEGER | | 操作人 |
| `published_at` / `withdrawn_at` | TEXT | NULL | 时间 |
| `created_at` / `updated_at` | TEXT | NOT NULL | 时间 |

合并后实现：实际 `faqs` 表字段与上表一致，另有 `code_is_placeholder`；没有单独的 `source_url` 字段。

### 7.8 `learning_progress`（学习进度）与 `learning_positions`（上次位置）

【已确认，2026-12-09 15:33】
- 每个步骤有三种进度状态：未开始、已完成、已跳过。
- 记住上次位置；用户可以回看和修改状态。
- 进度是用户自己声明的，不代表系统验证过用户在自己电脑上的操作。

【已确认，2026-12-09 15:52】
- 进度绑定稳定步骤编号 `step_key`，不绑定顺序。
- 修改步骤文字，用户进度保留。
- 新增步骤为“未开始”，完成比例可以下降。
- 已有进度的步骤不物理删除，改为撤回；记录保留，但不计入比例，用户端不显示。
- 上次位置若所在步骤被撤回，跳到后面最近的已发布步骤；后面没有，则跳到前面最近的已发布步骤。

`learning_progress`：

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | 主键 |
| `user_id` | INTEGER | NOT NULL | 用户 |
| `tutorial_id` | INTEGER | NOT NULL | 教程 |
| `step_key` | TEXT | NOT NULL | 稳定步骤编号 |
| `status` | TEXT | NOT NULL | `not_started`（未开始）/ `completed`（已完成）/ `skipped`（已跳过） |
| `updated_at` | TEXT | NOT NULL | 更新时间 |

约束：`UNIQUE(user_id, tutorial_id, step_key)`。

`learning_positions`：

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | 主键 |
| `user_id` | INTEGER | NOT NULL | 用户 |
| `tutorial_id` | INTEGER | NOT NULL | 教程 |
| `last_step_key` | TEXT | NOT NULL | 上次位置的步骤编号 |
| `updated_at` | TEXT | NOT NULL | 更新时间 |

约束：`UNIQUE(user_id, tutorial_id)`。

完成比例：分母是当前已发布的步骤数；已撤回的步骤不计入。已按 2026-12-09 15:52 用户同意的规则修正代码：`汇总学习进度` 的比例按“已完成的已发布步骤数 ÷ 当前已发布步骤数”计算，分子只含已完成，已跳过不计入；分母为 0 时比例为 0。

### 7.9 `content_operation_logs`（操作记录）【已确认，2026-12-09 16:03：要做】

| 字段 | 类型 | 约束 | 说明 |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | 主键 |
| `operator_id` | INTEGER | NOT NULL | 操作人 |
| `target_type` | TEXT | NOT NULL | `tutorial` / `step` / `faq` / `asset` / `document` |
| `target_id` | INTEGER | NOT NULL | 目标 ID |
| `action` | TEXT | NOT NULL | `create` / `update` / `publish` / `withdraw` / `delete` / `upload` / `reorder` 等 |
| `from_status` | TEXT | NULL | 变更前状态 |
| `to_status` | TEXT | NULL | 变更后状态 |
| `note` | TEXT | NULL | 备注，如撤回原因 |
| `created_at` | TEXT | NOT NULL | 操作时间 |

对应总管建议 2：“加一张操作记录表，不做多版本”。操作记录只记“谁在什么时候对什么做了什么、状态怎么变”，不保存内容快照。合并后实现：已创建该表，管理员教程编辑页右侧显示操作记录。

### 7.10 `learning_content_fts`（已发布内容全文索引）【已确认，2026-12-09 16:02：普通用户搜索只用 FTS5】

代码现状：搜索先查这张 FTS5 表；没有命中时，再对已发布步骤和常见问题做一次 `LIKE` 补查。

```sql
CREATE VIRTUAL TABLE IF NOT EXISTS learning_content_fts
USING fts5(
  content_type UNINDEXED,   -- tutorial_step / faq
  content_id UNINDEXED,     -- 对应步骤或常见问题的 ID
  title,                    -- 步骤标题或问题
  body                      -- 步骤正文或答案
);
```

- 单独建索引表，不和原始片段的 `knowledge_chunks_fts` 混用，从数据层面保证普通用户搜索碰不到原始资料。
- 合并后实现：优先用 `trigram` 分词器建表（`tokenize = 'trigram'`），当前 SQLite 不支持时退回默认分词器。

### 7.11 关系示意

```text
users ──< learning_progress >── tutorial_steps >── tutorials
  │                                   │
  └──< learning_positions             └──< tutorial_assets

tutorials ──< faqs
users ──< content_operation_logs
documents（原始资料，仅管理员） <── tutorial_steps.source_document_id（仅管理端使用）
```

---

## 8. 权限与数据隔离方案

### 8.1 目标

- 普通用户只能看到**已发布**的教程、步骤、常见问题和教程图片；看到某个步骤，需要教程和该步骤都是已发布【已确认，2026-12-09 15:55】。
- 普通用户**不能**通过页面或直接调用接口读取、搜索原始资料（`documents`、`knowledge_chunks` 及三种原始检索）【已确认，2026-12-09 15:57】。
- 维护员也不获得原始资料和发布权限【已确认，2026-12-09 15:25】。
- 草稿和已撤回的内容只有管理员能看到。

### 8.2 改造前问题回顾【代码现状】

- `backend/src/routes/document.routes.js`：`GET /`、`GET /:id` 允许 `consumer`。
- `backend/src/routes/fragment.routes.js`：`GET /`、`GET /document/:documentId` 允许 `consumer`。
- `backend/src/routes/search.routes.js`：`/`、`/fts`、`/vector`、`/hybrid` 允许 `consumer`。
- `backend/src/routes/category.routes.js`：`GET /tree` 不需要登录。

### 8.3 方案【已确认，2026-12-09】

**第一层：收回原始资料接口的权限，只允许管理员**

| 接口 | 改造前允许 | 第一版改为 | 合并后情况 |
|---|---|---|---|
| `GET /api/documents`、`GET /api/documents/:id` | `admin`、`maintainer`、`consumer` | 仅 `admin`【已确认，2026-12-09 15:57】 | 仅 `admin` |
| `POST /api/documents`、`PUT /api/documents/:id` | `admin`、`maintainer` | 仅 `admin`（原始资料一律仅管理员） | 仅 `admin` |
| `GET /api/fragments`、`GET /api/fragments/document/:documentId`、片段写入接口 | `admin`、`maintainer`、`consumer`（查询）/ `admin`、`maintainer`（写入） | 仅 `admin` | 仅 `admin` |
| `POST /api/search`、`/fts`、`/vector`、`/hybrid` | `admin`、`maintainer`、`consumer` | 仅 `admin` | 仅 `admin` |
| `GET /api/categories/tree` | 无需登录 | 需要登录且仅 `admin`【已确认，2026-12-09 16:03】 | 需要登录且仅 `admin` |
| 其他分类接口 | 见 4.3 节 | 仅 `admin` | 仅 `admin` |

修改后需要同步更新 `specs/002-lightweight-kb-system/contracts/api-contract.md`，让契约和代码一致。

**第二层：学习端接口只读已发布内容**

- 学习端接口（第 10 章）的 SQL 中固定加上 `status = 'published'` 条件，并且步骤所属教程也必须是已发布状态。
- 管理端接口可以按状态筛选，查看草稿和已撤回内容。

**第三层：响应字段裁剪**

- 普通用户接口不返回 `source_document_id`、服务器文件路径、操作人等管理信息。
- 【建议】为普通用户和管理员分别定义输出字段列表，避免把整行数据直接返回。

**第四层：图片访问控制**

- 图片通过接口返回，接口检查：图片关联的步骤或教程是否已发布；未发布时只允许管理员访问。

**关于 JWT 中的角色**【已确认，2026-12-09 16:03】

- 涉及原始资料的管理接口，在权限校验时从数据库重新读取用户角色和账号状态，这样禁用账号或收回角色会立即生效。
- 合并后实现：新增 `backend/src/middlewares/fresh-role.middleware.js`（`刷新数据库角色中间件`）。它用在文档、片段、现有检索、分类路由上，学习端 `/api/learn`、管理端 `/api/admin`、用户管理 `/api/users` 的已登录接口和检索日志 `/api/search-logs` 也使用了它；账号不存在或不是 `active` 时返回 403。

### 8.4 隔离检查清单

- [x] 普通用户令牌调用原始资料接口返回 403。文档列表和详情：`backend/tests/routes/document.routes.test.js`「仅 admin 可查询文档，普通用户应被拒绝」；文档更新：同文件「仅 admin 可更新文档，maintainer 与 consumer 无权限」。片段列表和按文档查询：`backend/tests/routes/fragment.routes.test.js`「仅 admin 可查询片段，普通用户应被拒绝」；片段更新和删除：同文件「仅 admin 可更新单条片段，maintainer 与 consumer 应被拦截」「consumer 删除片段应被拦截，admin 应可删除指定文档下全部片段」。四个检索接口：`backend/tests/routes/v1-plan.routes.test.js`「第一版越权和内容流程中原先缺少的用例」。文档创建、文档删除、片段创建和四个检索接口再由 `backend/tests/routes/chapter15-gaps.routes.test.js`「普通用户和维护员调用原始资料写接口和检索接口应返回 403」覆盖。分类树：`backend/tests/routes/category.routes.test.js`「分类树需要登录，并且仅管理员可访问」。
- [x] 维护员令牌调用原始资料接口和发布、撤回接口返回 403。文档、片段、检索和分类树：`backend/tests/routes/learn.routes.test.js`「普通用户和维护员不能读取原始资料，禁用或改角色会立即生效」。教程发布和撤回、管理端教程与常见问题：`v1-plan.routes.test.js` 同上。文档创建、更新、删除和片段更新、删除见上面的文档、片段测试。写接口和四个检索接口见 `chapter15-gaps.routes.test.js`「普通用户和维护员调用原始资料写接口和检索接口应返回 403」。
- [x] 未登录调用学习端接口返回 401。`chapter15-gaps.routes.test.js`「未登录调用学习端接口应返回 401」覆盖教程列表、教程详情、记住位置、更新进度、学习搜索、图片和模拟返回。
- [x] 普通用户访问草稿或已撤回的教程、步骤、常见问题、图片，返回 404 或看不到该内容。`v1-plan.routes.test.js` 同上：草稿教程 404，草稿步骤不出现，撤回后教程 404，草稿图片 404。`learn.routes.test.js`「学员只能看到已发布教程和步骤，进度按步骤编号保存并在撤回后跳转」撤回步骤后学员看不到；「学习搜索只返回已发布教程和常见问题，没有结果时明确提示未找到」撤回常见问题后搜不到。`backend/tests/routes/faq-asset.routes.test.js`「管理员可以给常见问题上传图片，未发布图片和非法文件会被拦住」覆盖草稿、教程未发布和撤回后的图片 404。
- [x] 学习端搜索结果中不出现原始资料片段。`learn.routes.test.js`「学习搜索只返回已发布教程和常见问题，没有结果时明确提示未找到」：只存在于原始资料中的关键词得到「未找到相关内容」，结果列表为空。
- [x] 普通用户接口响应中没有服务器文件路径和原始资料编号。`learn.routes.test.js` 进度用例断言教程详情不含 `source_document_id`、`file_path`、`raw_text`；搜索用例断言命中结果不含 `file_path`。`chapter15-gaps.routes.test.js`「普通用户的学习端响应不含服务器文件路径和原始资料编号」在步骤挂了原始资料编号之后，检查教程列表、详情和搜索结果都不含 `file_path`、`source_document_id`、`raw_text`、`stored_name` 和那份原文。

---

## 9. 内容状态流转

### 9.1 状态定义【已确认，2026-12-09 15:31】

内容状态只有三个，不做待审核版本。

| 状态 | 中文 | 普通用户可见 | 说明 |
|---|---|---|---|
| `draft` | 草稿 | 否 | 新建内容的默认状态，可以反复编辑 |
| `published` | 已发布 | 是（步骤还要求所属教程已发布） | 普通用户可以阅读和搜索 |
| `withdrawn` | 已撤回 | 否 | 曾经发布过，后来下线；可以重新发布，或改为草稿后修改 |

### 9.2 状态流转图【已确认，2026-12-09】

```text
            发布                       撤回
  草稿 ─────────────► 已发布 ─────────────────► 已撤回
   ▲                                              │
   │                   改为草稿                    │
   └──────────────────────────────────────────────┘
   
  已撤回 ──发布──► 已发布
```

- 已发布的内容不能直接编辑，也不能直接改为草稿：要先撤回，再改为草稿，修改后重新发布。
- 合并后实现：`backend/src/models/learning.model.js` 的 `计算下一状态` 与上述规则一致——发布只允许从草稿或已撤回；撤回只允许从已发布；改为草稿只允许从已撤回，已发布直接改为草稿会返回“已发布内容不能直接改为草稿，请先撤回”。`断言草稿可编辑` 拒绝修改已发布或已撤回的内容。

### 9.3 流转规则【已确认，2026-12-09】

| 操作 | 允许的起始状态 | 结果状态 | 记录 |
|---|---|---|---|
| 新建 | — | `draft` | 写操作记录 `create` |
| 编辑 | `draft` | 不变 | 写操作记录 `update` |
| 发布 | `draft`、`withdrawn` | `published`，写 `published_at` | 写操作记录 `publish` |
| 撤回 | `published` | `withdrawn`，写 `withdrawn_at` | 写操作记录 `withdraw`，可填原因 |
| 改为草稿 | `withdrawn` | `draft` | 写操作记录 |

【已确认，2026-12-09 15:31】修改已发布内容需先撤回成草稿。因此用户在修改期间看不到这份内容，修改并重新发布后才再次可见。原文第 5 节中“修改已发布内容时建议形成待审核版本，审核前保留线上版本”的建议，已被这一决定替代。

【已确认，2026-12-09 16:03】审核由管理员完成。

### 9.4 教程、步骤与常见问题的状态关系【已确认，2026-12-09 15:55】

- 教程、步骤、常见问题**各自**有草稿、已发布、已撤回三种状态。
- 普通用户看到某个步骤，需要**教程和该步骤都是已发布**。
- 这样管理员可以先发布前几步，后面的步骤继续打草稿。

步骤的删除与撤回【已确认，2026-12-09 15:52】：已有学习进度的步骤不物理删除，改为撤回。合并后实现：`删除或撤回步骤` 检查该步骤是否有学习记录，有则改为撤回并记录“已有学习记录，改为撤回，不物理删除”；没有学习记录的步骤需先改为草稿才能删除。

---

## 10. 接口设计

### 10.1 通用约定

- 所有接口返回 `{ code, data, message }`（`specs/002-lightweight-kb-system/tasks.md` 宪法护栏）。
- 需要登录的接口使用 `Authorization: Bearer <token>`。
- 错误信息和用户可见提示使用中文。
- 所有 SQL 使用参数绑定（`.specify/memory/constitution.md`）。

### 10.2 现有接口的权限调整【已确认，2026-12-09】

见 8.3 节第一层：原始资料、片段、现有检索、分类接口都改为需要登录且仅管理员。

### 10.3 学习端接口（登录用户可用）

下表是 PR #1 合并后实际的学习端接口【合并后实现】，挂载在 `/api/learn`，都需要登录，并使用数据库重读角色中间件。

| 方法 | 路径 | 允许角色 | 说明 |
|---|---|---|---|
| GET | `/api/learn/tutorials` | 已登录用户 | 已发布教程列表，附当前用户进度 |
| GET | `/api/learn/tutorials/:tutorialKey` | 已登录用户 | 已发布教程详情 + 已发布步骤 + 当前用户进度和上次位置 |
| PUT | `/api/learn/tutorials/:tutorialKey/position` | 已登录用户 | 记住当前用户的上次位置 |
| PUT | `/api/learn/tutorials/:tutorialKey/steps/:stepKey/progress` | 已登录用户 | 设置步骤进度状态（未开始、已完成、已跳过，只能改自己的） |
| POST | `/api/learn/search` | 已登录用户 | 在已发布教程步骤和常见问题中做 FTS5 关键词搜索；没有命中时再用 `LIKE` 补查一次 |
| GET | `/api/learn/assets/:id` | 已登录用户 | 教程图片（仅已发布内容关联的图片） |

与初稿设计的差异：初稿列出的 `GET /api/learn/tutorials/:tutorialKey/steps/:stepKey`、`GET /api/learn/faqs`、`GET /api/learn/faqs/:faqKey` 和 `GET /api/learn/progress/:tutorialKey` 在合并后的学习端路由中没有单独出现；步骤和进度由教程详情接口一起返回，相关常见问题在教程阅读页中显示。学习端路由对 `admin`、`maintainer`、`consumer` 三种标识都放行，因为学习内容本身只返回已发布内容。

示例：进度汇总（字段名参考合并后的实现）

```json
{
  "progress": {
    "completed_count": 2,
    "skipped_count": 1,
    "total_count": 7,
    "percent": 43,
    "last_step_key": "first-request",
    "continue_step_key": "first-request"
  }
}
```

（示例中的数值只是占位。）

### 10.4 管理端接口（教程、步骤、常见问题、图片）【已确认，2026-12-09：仅管理员】

下表是 PR #1 合并后实际的管理端接口【合并后实现】，挂载在 `/api/admin`，全部仅 `admin`。

| 方法 | 路径 | 允许角色 | 说明 |
|---|---|---|---|
| GET | `/api/admin/source-documents` | `admin` | 编辑页右侧“对照原始资料” |
| GET | `/api/admin/tutorials` | `admin` | 教程列表，可按状态筛选 |
| POST | `/api/admin/tutorials` | `admin` | 新建教程（草稿） |
| GET | `/api/admin/tutorials/:id` | `admin` | 教程详情（含所有状态的步骤） |
| PUT | `/api/admin/tutorials/:id` | `admin` | 修改教程基本信息（仅草稿） |
| POST | `/api/admin/tutorials/:id/publish` | `admin` | 发布教程 |
| POST | `/api/admin/tutorials/:id/withdraw` | `admin` | 撤回教程 |
| POST | `/api/admin/tutorials/:id/to-draft` | `admin` | 已撤回的教程改为草稿 |
| POST | `/api/admin/tutorials/:id/steps` | `admin` | 新建步骤（`step_key` 创建后不改） |
| PUT | `/api/admin/tutorials/:id/steps/order` | `admin` | 调整步骤顺序（只改 `sort_order`） |
| PUT | `/api/admin/steps/:id` | `admin` | 修改步骤内容（仅草稿） |
| POST | `/api/admin/steps/:id/publish`、`/withdraw`、`/to-draft` | `admin` | 步骤发布、撤回、改为草稿 |
| DELETE | `/api/admin/steps/:id` | `admin` | 删除步骤；有学习记录的步骤改为撤回 |
| POST | `/api/admin/faqs` | `admin` | 新建常见问题 |
| PUT | `/api/admin/faqs/:id` | `admin` | 修改常见问题 |
| POST | `/api/admin/faqs/:id/publish`、`/withdraw`、`/to-draft` | `admin` | 常见问题发布、撤回、改为草稿 |
| POST | `/api/admin/assets` | `admin` | 上传教程图片（multipart，字段 `file`） |
| GET | `/api/admin/assets/:id` | `admin` | 查看图片（含未发布内容的图片） |
| DELETE | `/api/admin/assets/:id` | `admin` | 删除图片 |

初稿中“允许角色（待确认）”一列，现已确认为仅管理员。操作记录没有单独的接口，在管理员教程编辑页中显示。

### 10.5 图片上传规则

- 只允许 `image/png`、`image/jpeg`、`image/webp`。合并后实现：按文件头判断类型，不支持的类型提示“只支持 png、jpg 和 webp 图片”。
- 单张大小限制 5 MB。合并后实现：超过时提示“图片不能超过 5 MB”。
- 服务器保存名使用随机名，不使用用户提供的文件名，防止路径穿越。【建议】
- 校验文件头（魔数），不只看扩展名。【建议】
- 上传前提示管理员遮挡截图中的 API Key 等敏感信息。
- 常见问题可以单独上传图片：管理端在常见问题编辑处上传、查看、删除，并填写中文图片说明；普通用户只能看到已发布常见问题的图片。

---

## 11. 前端页面与风格要求

### 11.1 风格规则（必须遵守）【已确认，2026-12-09】

前端遵循 `DESIGN.md`：

- 专业、稳定、克制、现代的管理后台风格，不做营销化或娱乐化设计。
- 主色以深蓝、深灰、青蓝体系为主；不大面积使用高饱和纯色；不使用“紫色渐变 + 白底”的常见 AI 风格。
- 布局采用顶部信息区、侧边导航区、主内容区、卡片式分组；内容顺序为“先总览、后操作、再结果”。
- 字体优先 `PingFang SC`、`Microsoft YaHei`。
- 组件优先用 Element Plus，Tailwind CSS 负责布局和细节。
- 以 PC 端为主，兼顾移动端。
- **所有用户可见文案必须使用中文。**
- 检索类页面：搜索框显著；无结果、加载、异常状态都要有清晰中文提示。

初稿提到 `docs/superpowers/specs/2026-08-07-frontend-workbench-ui-design.md` 记录的工作台方向写明主色继续使用 `#3b6df6`、`#3266df`，与 `DESIGN.md` 的深蓝、深灰、青蓝不一致。用户已确认前端遵循 `DESIGN.md`。

合并后实现：登录页顶部标识现为「AI API 入门平台」；侧边栏由亮蓝渐变改为深蓝到深灰渐变（`#1a2740` 到 `#243044`）；Element Plus 主色和主按钮改为深蓝 `#1e4e86`；当前菜单左侧标记为青蓝 `#5eb4c6`。学习首页进度条已改为深蓝 `#1e4e86`。

### 11.2 学习端页面

| 路径 | 页面 | 主要内容 |
|---|---|---|
| `/learn` | 学习首页 | 教程卡片、当前进度（已完成、已跳过、共几步）、“继续学习”按钮、上次位置、搜索入口 |
| `/learn/tutorials/:tutorialKey` | 教程阅读页 | 步骤目录（显示进度状态），当前步骤的简述、可展开的详细说明、代码和“复制代码”、图片、进度状态按钮（已完成、已跳过等）、“上一步/下一步”、相关常见问题 |
| `/learn/search` | 学习搜索页 | 搜索已发布教程步骤和常见问题；无结果时显示“未找到相关内容” |

- 普通用户登录后的默认首页：学习首页 `/learn`；管理员登录后进入管理端（教程管理 `/admin/tutorials`）。【已确认，2026-12-09 16:03】
- 有基础的用户可以展开详细说明，可以跳过已掌握的步骤。【已确认，2026-12-09 15:33】
- 初稿列出的独立常见问题页 `/learn/faqs` 在合并后的前端路由中没有单独出现，常见问题以“相关常见问题”的形式显示在教程阅读页，并出现在学习搜索结果中。

合并后实现：前端路由中 `/learn`、`/learn/search`、`/learn/tutorials/:tutorialKey` 对三种角色标识开放；`/`（系统首页）仅管理员。

### 11.3 管理端页面

| 路径 | 页面 | 主要内容 |
|---|---|---|
| `/admin/tutorials` | 教程管理 | 教程列表、状态标签（草稿/已发布/已撤回）、新建 |
| `/admin/tutorials/:id/edit` | 教程编辑 | 左右分栏：左边是固定字段表单（标题、顺序、简述、详细说明、代码、图片、依据资料和核对时间），可预览；右边是对照原始资料和操作记录；发布、撤回、改为草稿 |

- 教程步骤和常见问题在后台固定字段表单中编辑，第一版不用文件导入教程。【已确认，2026-12-09 15:45】
- 合并后实现：编辑页右边显示的原始资料是《DeepSeek 官方文档：Your First API Call》，仅管理员可见。常见问题在教程编辑页中管理，没有单独的常见问题管理页和操作记录页。
- 现有“文档管理”“知识片段”页面继续作为原始资料管理入口，只对管理员显示。

### 11.4 侧边菜单调整【已确认，2026-12-09】

在 `frontend/src/layouts/BasicLayout.vue` 的 `导航菜单列表` 中：

- 普通用户：学习首页、学习搜索等学习端入口；**不再显示**现有“智能检索”页面和“初学者教程”引导。【已确认，2026-12-09 16:02】
- 管理员：在学习端入口之外，增加教程管理，并保留系统首页、智能检索、文档管理、分类管理、知识片段等原始资料入口。

合并后实现：菜单中有“学习首页”“学习搜索”“教程管理”，以及仅管理员可见的“系统首页”“智能检索”“文档管理”“分类管理”“知识片段”。

### 11.5 教程正文与图片展示

- 步骤详细说明用 Markdown 保存。图片列表仍显示在步骤和常见问题下方。正文里的 `![说明](地址)` 也已能渲染，地址只允许本站图片接口，HTML 继续转义。
- 扩展时继续保持 HTML 转义，图片地址只允许本站图片接口。已按这条实现。
- 代码块（如终端命令）要能一键复制，方便零基础用户照着输入。合并后实现：教程阅读页有“复制代码”按钮。
- 截图需要有中文说明文字（`alt_text`）。

---

## 12. 搜索方案

### 12.1 目标【方向】【已确认，2026-12-09 16:02】

- 普通用户只能在**已发布的教程步骤和常见问题**中搜索。
- 搜不到可靠结果时明确提示未找到，不生成未经核实的答案。

### 12.2 方案【已确认，2026-12-09 16:02】

1. 普通用户搜索只用 FTS5 关键词检索。代码现状：FTS 没有结果时会再用 `LIKE` 搜索一次。
2. 新建 `learning_content_fts` 索引表，只索引已发布的教程步骤和常见问题。
3. 发布、撤回、修改内容时同步更新索引：
   - 发布：写入或更新索引。
   - 撤回：从索引中删除。
   - 内容修改（仅草稿可修改）：重新发布时更新索引。
4. 学习端搜索接口 `POST /api/learn/search` 只查 `learning_content_fts`。
5. 原始资料的三种检索（全文、向量、混合）保留，只给管理员使用。

### 12.3 中文分词问题

- 现有原始资料 FTS5 表没有指定分词器（`backend/src/db/init-fts.js`），中文连续文本可能被当作一个整体，导致部分关键词搜不到。现有检索通过查询词扩展和文档标题 `LIKE` 来弥补（`backend/src/services/search.service.js` 的 `构建全文检索候选查询`、`执行全文检索`）。
- 合并后实现：`learning_content_fts` 优先使用 `trigram` 分词器，当前 SQLite 不支持时退回默认分词器。FTS 没有命中时，`搜索已发布内容` 会再对已发布步骤和常见问题做一次 `LIKE` 补查。

### 12.4 “未找到”规则【已确认，2026-12-09 16:02】

- 结果为空时提示未找到，不生成兜底句，不调用大模型。
- 合并后实现：接口无结果时 `message` 为“未找到相关内容”；学习搜索页显示“未找到相关内容”，并说明“只在已发布的教程步骤和常见问题里查找。没有匹配结果时会提示未找到，不会生成答案。”
- 普通用户不再显示现有“智能检索”页面和“初学者教程”引导，因此不会再看到 4.6 节所说的通用兜底句。管理员可以继续使用现有智能检索查原始资料；合并提交中 `SearchPage.vue` 只改了配色，原有的受众模式切换仍然保留在管理员使用的页面中。

### 12.5 搜索日志【建议】

- 现有 `search_logs` 的 `top_chunk_id` 外键指向 `knowledge_chunks`（`backend/src/db/init-schema.js`），不适合直接记录学习内容。
- 可以给 `search_logs` 增加 `search_scope`（`raw` / `learning`）字段，或者单独建学习搜索日志表，也可以第一版先不记录学习端搜索。这一项用户没有单独确认。
- 学习端搜索日志可以帮助发现用户常搜但没有答案的问题，用来补充常见问题。

---

## 13. 教程内容（macOS + DeepSeek）的编写与核对

### 13.1 内容原则

- 【已确认，2026-12-09】教程只按 macOS 操作编写。
- 【已确认，2026-12-09 15:43】第一版教程的第一次调用用 macOS 终端 curl；Python 作为后续的另一种调用方式。
- 【方向】面向零基础用户，目标是完成 DeepSeek API 的首次调用；也服务有基础的用户。
- 【方向】搜不到或没有依据的内容不写进教程；每一步的关键信息（地址、请求头、模型名）都要有官方依据。
- 【方向】进度由用户自己声明，系统不声称已经验证用户在自己电脑上的操作。

### 13.2 可参考的资料

| 资料 | 路径或地址 | 说明 |
|---|---|---|
| DeepSeek 官方文档“Your First API Call” | https://api-docs.deepseek.com/ | 首次调用 curl 示例的官方来源，2026-12-09 核对 |
| DeepSeek API 调用步骤草稿 | `specs/002-lightweight-kb-system/platform-api-drafts/07-deepseek-api-call-guide.md` | 中文草稿：创建 API Key、Bearer 鉴权、基础地址 |
| DeepSeek 官方采集结果 | `tools/doc-collector/output/deepseek/uncategorized.md`、`api-reference.md` | 2026-08-07 采集的英文官方页面，含 “Your First API Call” |
| 采集来源列表 | `tools/doc-collector/output/deepseek/sources.json` | 采集的官方页面地址和内容指纹 |

注意：仓库里 2026-08-07 的采集结果模型名是 `deepseek-v4-flash`、`deepseek-v4-pro`，与 2026-12-09 官方页的写法不同，编写教程时要以**当时的官方文档**为准，不能直接照搬仓库快照。

### 13.3 教程步骤【合并后实现】

PR #1 合并后，种子数据中的教程《在 macOS 上完成 DeepSeek API 的第一次调用》包含以下步骤：

| 步骤编号 `step_key` | 步骤标题 | 内容要点 |
|---|---|---|
| `prepare` | 准备工作 | 确认用的是自己的 Mac；第一次调用用终端里的 curl，不要求先安装 Python；费用以 DeepSeek 平台上看到的规则为准 |
| `get-api-key` | 获取 API Key | 创建 API Key；提醒妥善保存 |
| `open-terminal` | 打开终端 | 在 macOS 上打开“终端” |
| `check-curl` | 确认 curl 可用 | 执行 `curl --version` 查看本机 curl |
| `first-request` | 发送第一次请求 | 先在同一终端窗口设置环境变量 `export DEEPSEEK_API_KEY="这里换成你自己的密钥"`，再执行官方 curl 示例 |
| `read-response` | 查看返回结果 | 判断是否收到响应；不编造固定的成功返回 |
| `troubleshoot` | 常见问题排查 | 找不到 curl、密钥没有带上、网络没有连上等 |

常见问题 3 条：“终端提示 command not found: curl 怎么办？”“怎样避免 API Key 留在命令里？”“命令执行后没有任何输出，要先看什么？”

初稿中的建议编号（`ds-mac-prepare` 等）已被实现中的 `prepare` 等编号替代。

### 13.4 首次调用命令的核对结果【合并后实现】

“发送第一次请求”的 curl 已按 2026-12-09 的官方页 https://api-docs.deepseek.com/ 核对：

| 项目 | 核对结果 |
|---|---|
| 接口地址 | `https://api.deepseek.com/chat/completions` |
| 鉴权 | `Authorization: Bearer ${DEEPSEEK_API_KEY}` |
| 首次调用示例模型 | `deepseek-flash`；同一页还列出 `deepseek-v4-pro` |
| 请求字段 | `model`、`messages`、`thinking`、`reasoning_effort`、`stream` |
| 示例取值 | `thinking.type=enabled`，`reasoning_effort=high`，`stream=false` |

**这次只核对了官方文档里的写法，没有用真实密钥实际发一次请求。** 已建立标注清楚的模拟数据，真实调用和真实实测仍未进行。 步骤中记录了官方来源地址和核对日期 2026-12-09。管理员编辑页右边显示的原始资料是《DeepSeek 官方文档：Your First API Call》。

### 13.5 macOS 编写注意事项

- 说明在 macOS 上如何打开“终端”，以及命令输入后需要按回车执行。
- 环境变量占位符：合并后的教程采用官方示例的 `${DEEPSEEK_API_KEY}` 写法，并教用户先在同一个终端窗口执行 `export DEEPSEEK_API_KEY="这里换成你自己的密钥"`；说明 `${DEEPSEEK_API_KEY}` 是环境变量的名字，不是密钥本身，不要把真实密钥写进命令文本、截图或网站。
- 注意中文输入法下输入的引号、横线可能是全角字符，导致命令出错。这是零基础用户常见的问题，适合写进常见问题。
- 截图使用 macOS 界面，标注关键位置。

### 13.6 核对流程

1. 编写：根据官方文档写步骤草稿（状态为草稿）。
2. 核对：对照当时的官方文档核对命令和参数，记录来源和 `verified_at`；在一台干净的 Mac 上按步骤从头操作一遍。
3. 审核：由管理员检查文字、截图、敏感信息。【已确认，2026-12-09 16:03：审核由管理员完成】
4. 发布。
5. 定期复查：官方文档更新后重新核对（第一版手动进行）。

目前的情况：curl 写法已对照官方文档核对；**还没有用真实密钥实际调用，也还没有请零基础用户在真实的 macOS 上按教程实际操作一遍。** 已建立标注清楚的模拟数据，真实调用和真实实测仍未进行。

---

## 14. 分阶段开发计划与验收标准

### 14.1 阶段顺序【方向】

用户原文第 7 节的推荐开发顺序：

1. 权限和数据隔离
2. 教程、步骤、常见问题的内容模型和草稿/发布状态
3. 核对 DeepSeek 教程内容
4. 学习页面、进度和图片
5. 已发布内容搜索
6. 联调，并找零基础用户实测

【已确认，2026-12-09 16:03】开发从阶段 1“权限和数据隔离”开始，同时做可见页面。

### 14.2 各阶段内容与验收标准

下表各阶段的“合并后情况”来自合并结果说明和抽查，没有逐文件核对，也没有运行测试【合并后实现】。

#### 阶段 1：权限和数据隔离

**内容**
- 收回 `consumer` 和 `maintainer` 对文档列表、文档详情、片段、全部原始检索接口的访问权限，只允许管理员。
- 不给 `documents` 增加 `visibility` 字段【已确认，2026-12-09 15:57】。
- `GET /api/categories/tree` 改为需要登录且仅管理员。
- 涉及原始资料的管理接口从数据库重新读取角色和账号状态。
- 补充普通用户直接调用接口的越权测试。
- 同步更新接口契约文档。

**验收标准**
- 普通用户和维护员令牌调用上述接口全部返回 403，响应为 `{ code, data, message }`，提示中文。
- 未登录调用分类树接口返回 401。
- 管理员的现有原始资料功能不受影响。
- 被禁用或被改角色的账号，旧令牌立即失去管理权限。
- 后端 `npm run test` 全部通过。

**合并后情况**：文档、片段、现有检索、分类路由已改为仅管理员并加了数据库重读角色中间件；新增测试覆盖“普通用户和维护员不能读取原始资料，禁用或改角色会立即生效”。

#### 阶段 2：内容模型和状态

**内容**
- 新建 `tutorials`、`tutorial_steps`、`faqs`、`tutorial_assets`、`content_operation_logs` 表。
- 实现管理端教程、步骤、常见问题的增删改查和草稿/发布/撤回/改为草稿。
- 状态变更写入操作记录。

**验收标准**
- 初始化脚本可重复执行，不破坏现有数据。
- 管理员可以新建教程和步骤，调整顺序后 `step_key` 不变。
- 状态只能按第 9 章的规则流转，非法流转返回中文错误。
- 每次发布、撤回都有操作记录。

**合并后情况**：已新增这些表和操作记录表，管理端有发布、撤回、改为草稿接口。

#### 阶段 3：核对 DeepSeek 教程内容（与开发并行）

**内容**
- 编写 macOS + DeepSeek 首次调用（curl）的分步教程和常见问题。
- 对照官方文档核对，并在 Mac 上实际操作核对。

**验收标准**
- 每个步骤的关键信息有官方依据，并记录核对日期。
- 零基础读者能看懂每一步要做什么、完成后应该看到什么。

**合并后情况**：“发送第一次请求”的 curl 已按 2026-12-09 官方页核对写法（见 13.4 节）；没有用真实密钥实际调用。已建立标注清楚的模拟数据，真实调用和真实实测仍未进行。

#### 阶段 4：学习页面、进度和图片

**内容**
- 学习端教程列表、阅读页、常见问题展示。
- 进度记录（三种状态）、上次位置和页面展示。
- 教程图片上传和鉴权访问。
- 管理端教程编辑页（左右分栏、预览、对照原始资料）。

**验收标准**
- 普通用户只能看到已发布的教程，以及所属教程已发布且步骤本身已发布的步骤。
- 用户标记完成后，退出再登录，进度和上次位置仍然保留。
- 管理员调整步骤顺序后，用户进度不错位。
- 有进度的步骤被删除时改为撤回，记录保留但不计入比例，用户端不显示。
- 上次位置所在步骤被撤回时，跳到后面最近的已发布步骤，没有则前面最近的。
- 未发布内容的图片，普通用户无法访问。
- 页面符合 `DESIGN.md`，文案为中文。

**合并后情况**：学习首页、教程阅读页、管理端教程编辑页已实现；进度按 `step_key` 保存三种状态，有上次位置和撤回后的跳转逻辑。常见问题可以单独上传图片。学习首页进度条已改为深蓝。

#### 阶段 5：已发布内容搜索

**内容**
- 新建 `learning_content_fts`，发布、撤回、修改时同步索引。
- 学习端搜索接口和页面。
- “未找到”提示。

**验收标准**
- 搜索结果只包含已发布的教程步骤和常见问题。
- 撤回后的内容不再出现在搜索结果中。
- 无结果时显示明确的中文“未找到”提示，不出现生成的答案。

**合并后情况**：`POST /api/learn/search` 和学习搜索页已实现，无结果提示“未找到相关内容”。

#### 阶段 6：联调和实测

**内容**
- 前后端联调、越权测试、部署演练。
- 找零基础用户在 Mac 上按教程实测。

**验收标准**
- 第 15 章测试用例全部通过。
- 实测用户能在指导下或独立完成 DeepSeek API 首次调用；记录卡住的步骤并修改教程。
- 部署环境中默认管理员密码已修改。

**合并后情况**：还没有请零基础用户在真实的 macOS 上实测。已建立标注清楚的模拟数据，真实调用和真实实测仍未进行。默认管理员密码只在首次创建时写入，之后初始化不再覆盖。本机联调、浏览器走查、性能测试和本机部署演练已在 PR #5 分支记录，详见 `docs/优先迭代内容.md`。真实实测、公网部署和修改默认管理员密码仍未做。

---

## 15. 测试计划（含越权测试）

### 15.1 测试方式

- 后端：Node.js 内置测试运行器（`backend/package.json` 的 `"test": "node --test"`），参考现有 `backend/tests/app.mount.test.js` 的做法，用临时数据库启动应用并发送请求。
- 前端：`npm run build` 确认构建通过；现有前端测试在 `frontend/tests/`。
- 手工测试：按角色在浏览器中走一遍主要流程。

### 15.2 越权测试用例

| 编号 | 操作 | 期望结果 |
|---|---|---|
| S-01 | 未登录调用 `GET /api/documents` | 401 |
| S-02 | 普通用户调用 `GET /api/documents` | 403 |
| S-03 | 普通用户调用 `GET /api/documents/:id` | 403，响应中没有 `raw_text` |
| S-04 | 普通用户调用 `GET /api/fragments`、`GET /api/fragments/document/:id` | 403 |
| S-05 | 普通用户调用 `POST /api/search`、`/fts`、`/vector`、`/hybrid` | 403 |
| S-06 | 普通用户调用管理端教程、步骤、常见问题接口 | 403 |
| S-07 | 普通用户调用发布、撤回接口 | 403 |
| S-08 | 普通用户请求草稿教程或草稿步骤（学习端接口） | 404 或 403 |
| S-09 | 普通用户请求已撤回内容 | 404 或 403 |
| S-10 | 普通用户请求未发布内容的图片 | 404 或 403 |
| S-11 | 普通用户修改其他用户的学习进度（伪造用户 ID） | 只能修改自己的进度 |
| S-12 | 普通用户在学习端搜索一个只存在于原始资料中的关键词 | 结果为空，提示未找到 |
| S-13 | 维护员调用原始资料接口、管理端内容接口和发布、撤回接口 | 403【已确认，2026-12-09 15:25】 |
| S-14 | 被禁用或被改成普通用户的管理员使用旧令牌访问原始资料接口 | 403，因为这些接口从数据库重新读取角色和账号状态【已确认，2026-12-09 16:03】 |
| S-15 | 未登录调用 `GET /api/categories/tree` | 401【已确认，2026-12-09 16:03】 |

### 15.3 功能测试用例

| 编号 | 场景 | 期望结果 |
|---|---|---|
| F-01 | 注册新用户 | 默认 `consumer` 角色 |
| F-02 | 管理员新建教程和步骤 | 状态为草稿 |
| F-03 | 发布教程 | 普通用户可以看到 |
| F-04 | 撤回教程 | 普通用户看不到，管理端可以看到 |
| F-05 | 调整步骤顺序 | 顺序变化，`step_key` 和进度不变 |
| F-06 | 用户把步骤标记为已完成或已跳过 | 进度更新，重新登录后保留；可以回看并修改状态 |
| F-06a | 用户离开后再次进入教程 | 回到上次位置；上次位置所在步骤已撤回时，跳到后面最近的已发布步骤，没有则前面最近的 |
| F-06b | 管理员删除一个已有学习进度的步骤 | 步骤改为撤回，不物理删除；用户端不显示，记录保留且不计入比例 |
| F-06c | 管理员修改已发布内容 | 被拒绝并提示先撤回；撤回并改为草稿后才能修改 |
| F-06d | 教程已发布、其中某步骤是草稿 | 普通用户看不到该步骤 |
| F-07 | 上传教程图片 | 合法图片成功；非法类型或超大文件被拒绝并提示中文 |
| F-08 | 学习端搜索已发布内容 | 返回相关步骤和常见问题 |
| F-09 | 学习端搜索无结果 | 显示“未找到”提示 |
| F-10 | 查看操作记录 | 能看到发布、撤回记录 |
| F-11 | 普通用户登录 / 管理员登录 | 普通用户进入 `/learn`，管理员进入管理端 |

### 15.4 迁移测试

- 在已有数据的数据库上执行初始化，确认新表创建成功、旧数据不丢失。
- 重复执行初始化不报错。

### 15.5 性能测试

- 现有要求：1000 条知识片段规模下单次检索平均响应时间不超过 3 秒（`specs/002-lightweight-kb-system/spec.md` SC-003）。
- 学习端内容量预计较小（一个教程加若干常见问题），但仍建议记录学习端搜索耗时。

---

合并后实现：新增后端测试 `backend/tests/routes/learn.routes.test.js`，包含“普通用户和维护员不能读取原始资料，禁用或改角色会立即生效”“学员只能看到已发布教程和步骤，进度按步骤编号保存并在撤回后跳转”“学习搜索只返回已发布教程和常见问题，没有结果时明确提示未找到”等用例。2026-12-09 在 PR #3（`fc048c8`）和 PR #4（`8f825c9`）都进入 `main` 之后运行了后端 `npm test`，当时 106 通过、0 失败；随后补上部署安全检查及其测试后再跑全套，115 通过、0 失败。同一天前端 `npm run build` 通过。随后补上第 15 章缺口测试，后端全套 119 通过、0 失败。本机浏览器走查了登录落点、学习页和进度、已发布内容搜索和「未找到」、管理端草稿、发布、撤回和图片。2026-12-09 22:42 测了第 15.5 节：学习端搜索平均 3.3 毫秒（有命中）和 2.0 毫秒（无结果）；1000 条片段全文检索平均 136.9 毫秒，混合检索平均 179.8 毫秒，混合检索用的是模拟向量。没有在浏览器里把每一条越权接口都手点一遍。修正错误响应的 JSON code，并补上未登录学习端和响应字段测试之后，后端全套 122 通过、0 失败。

---

## 16. 网站部署说明

**【已确认，2026-12-09】** 系统最终部署成网站，Windows、macOS 电脑都可以通过网址访问。

### 16.1 部署形态【建议】

- 前端构建为静态文件（`frontend` 执行 `npm run build`），由 Web 服务器（如 Nginx）提供。
- 后端用 `node` 直接运行（`backend` 执行 `npm start`），Web 服务器把 `/api` 转发到后端。
- 数据库仍是 SQLite 单文件，放在不会被 Web 服务器直接访问的目录。
- 不使用 Docker（约束见第 17 章）。
- 使用 HTTPS。

### 16.2 前端接口地址【代码现状与建议】

【代码现状】`frontend/src/services/http.js` 中接口地址为 `import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:3000/api"`。部署到网站时，需要在构建时设置 `VITE_API_BASE_URL`，或者让前后端同域并通过 `/api` 转发。

### 16.3 上线前安全检查【建议】

- [x] 处理初始化时重置密码的问题（`backend/src/db/init.js`）：只有首次创建 `admin` 时写入 `admin123`。部署到网站前仍应把这把默认密码改掉。
- [ ] `JWT_SECRET` 使用足够长的随机值。`backend/.env.example` 仍是占位符 `replace-with-a-long-local-secret`，真实密钥不能写入仓库。2026-12-09 起，`node src/index.js` 在监听端口前会拒绝空密钥、短于 32 位的密钥、字符种类过少的密钥和已知占位符（`backend/src/utils/jwt-secret.js`）。自动化测试仍使用各自的短密钥，不经过这条启动检查。部署环境仍需自行设置随机值，所以本项不勾选。
- [x] 限制跨域来源：`CORS_ORIGINS` 可配置，本地 `http://127.0.0.1:5173` 和 `http://localhost:5173` 始终允许，不把部署域名写死。
- [x] 确认本服务不会把上传目录和数据库文件通过网址直接下载。`backend/src/index.js` 没有使用 `express.static`。入口会拒绝 `/uploads/`、`/data/`、数据库文件名和 `.env` 这类路径，回归测试确认响应里没有文件内容。教程图片仍只从 `/api/learn/assets/:id` 和 `/api/admin/assets/:id` 按编号读取，并限制在 `uploads/tutorial-assets` 内。若前面另有 Web 服务器，网站根目录不能指到仓库或 `backend/`；这一条要在部署时配置，本仓库没有替线上服务器改过配置。
- [x] 普通用户无法访问原始资料接口。文档、片段和检索路由仅 `admin`，并会从数据库重读角色。2026-12-09 在 PR #3、PR #4 合入后的代码上运行后端测试，其中包括“普通用户和维护员不能读取原始资料，禁用或改角色会立即生效”。这是自动化测试结果，不是公网复测。
- [ ] 定期备份 SQLite 数据库和教程图片目录。2026-12-09 增加 `backend` 的 `npm run backup:data`（`backend/scripts/backup-data.js`）：用 `VACUUM INTO` 复制数据库，并复制 `uploads/tutorial-assets`，默认写到 `backend/backups/`（已忽略，不提交）。没有部署，也没有配置定时任务，所以“定期”仍未完成，本项不勾选。

### 16.4 向量检索在部署环境的影响【代码现状】

向量检索依赖 sqlite-vec 扩展和本地 Python 向量模型（`backend/src/db/init-vec.js`、`backend/src/utils/embedding-generator.js`）。如果第一版普通用户搜索只做 FTS5，学习端就不依赖向量模型和 sqlite-vec，可以降低部署复杂度。【已确认，2026-12-09 16:02：普通用户搜索只用 FTS5 关键词检索】代码现状：学习端搜索在 FTS 没有结果时还会做一次 `LIKE` 补查，仍然不调用向量模型。

---

## 17. 约束与规范

依据 `specs/002-lightweight-kb-system/tasks.md`、`specs/002-lightweight-kb-system/plan.md`、`.specify/memory/constitution.md`、`DESIGN.md`：

1. 任务标题、描述、验收标准、日志提示、错误信息、用户可见说明使用中文。【已确认，2026-12-09】
2. 代码注释、函数说明使用中文；变量命名要求中文（`tasks.md`）。技术术语可保留英文。【已确认，2026-12-09】
3. 禁止引入 Redis、MongoDB、Elasticsearch、Docker 和外部 embedding API。【已确认，2026-12-09】
4. 后端只返回 `{ code, data, message }` 结构的 JSON。
5. 所有 SQL 使用参数绑定。
6. 固定技术栈：Vue 3 + Vite + Element Plus + Tailwind CSS；Node.js + Express + JWT；SQLite 3 + FTS5 + sqlite-vec。
7. 前端页面遵守 `DESIGN.md`：克制的管理后台风格，主色深蓝、深灰、青蓝。【已确认，2026-12-09】
8. 项目宪法要求“仅实现开题报告中明确列出的知识库功能”（`.specify/memory/constitution.md` 原则 I）。新方向是否需要和导师确认、同步更新开题或规格文档，仍待确认，见第 21 章。

---

## 18. 风险与注意事项

| 编号 | 风险 | 说明 | 处理情况 |
|---|---|---|---|
| R-01 | 原始资料泄露 | 改造前普通用户可以直接调用文档、片段、检索接口 | 合并后这些接口已改为仅管理员 |
| R-02 | 默认管理员密码 | 首次创建仍是 `admin123` | 初始化不再覆盖已修改的密码；部署前仍应改掉默认密码 |
| R-03 | 令牌中的角色不刷新 | 修改角色或禁用账号后旧令牌仍有效 | 合并后原始资料、分类、学习端、管理端路由已从数据库重新读取角色和账号状态 |
| R-04 | 中文全文检索效果 | 默认分词器对中文支持有限 | 学习内容索引优先使用 `trigram`，不支持时退回默认分词器 |
| R-05 | 初学者引导兜底句 | 可能给出没有依据的通用建议 | 普通用户不再显示“智能检索”页和“初学者教程”引导，改用学习端搜索 |
| R-06 | 教程内容过时 | DeepSeek 官方文档和模型名会变化 | 记录来源和核对日期，定期复查；当前命令只对照官方文档核对过写法 |
| R-07 | 截图泄露密钥 | 教程截图可能包含 API Key | 上传前检查并遮挡 |
| R-08 | 方向依据是转述 | 初稿编写时仓库中没有找到原文 | 已解决：用户后来提供了原文 |
| R-09 | 与开题范围的关系 | 宪法要求不超出开题范围 | 仍待确认是否与导师确认新方向的定位 |
| R-10 | 零基础用户实测缺失 | 还没有请零基础用户在真实的 macOS 上按教程操作 | 已建立标注清楚的模拟数据，真实调用和真实实测仍未进行 |

---

## 19. 后续方向

【方向】以下内容第一版不做：

- 其他 AI 平台的入门教程
- Windows 教程（【已确认，2026-12-09】放到以后）
- Python 调用方式（【已确认，2026-12-09 15:43】作为后续的另一种调用方式）
- 本地部署大模型
- 自动抓取官方文档
- AI 辅助更新内容
- 独立的平台选型功能（原文写明“留待后续讨论”）

数据模型中已经有 `tutorials.platform` 和 `tutorials.target_os` 字段，后续扩展其他平台或 Windows 教程时不需要改表结构。

---

## 20. 附录

### 20.1 关键文件索引

| 类别 | 文件 |
|---|---|
| 项目讲解 | `AI_KNOWLEDGE_中期答辩讲解.md` |
| 页面风格 | `DESIGN.md`、`docs/superpowers/specs/2026-08-07-frontend-workbench-ui-design.md`、`docs/superpowers/specs/2026-08-07-search-result-readable-design.md` |
| 规格 | `specs/002-lightweight-kb-system/spec.md`、`plan.md`、`tasks.md`、`data-model.md`、`contracts/api-contract.md`、`quickstart.md` |
| 宪法 | `.specify/memory/constitution.md` |
| 后端入口 | `backend/src/index.js` |
| 数据库 | `backend/src/db/init.js`、`init-schema.js`、`init-fts.js`、`init-vec.js`、`sqlite.js` |
| 路由 | `backend/src/routes/*.routes.js` |
| 中间件 | `backend/src/middlewares/auth.middleware.js`、`role.middleware.js`、`fresh-role.middleware.js`（合并后新增） |
| 学习内容（合并后新增） | `backend/src/db/init-learning.js`、`backend/src/db/seed-learning.js`、`backend/src/models/learning.model.js`、`backend/src/routes/learn.routes.js`、`backend/src/routes/admin-content.routes.js`、`backend/tests/routes/learn.routes.test.js` |
| 学习端与管理端页面（合并后新增） | `frontend/src/pages/LearnHomePage.vue`、`LearnTutorialPage.vue`、`LearnSearchPage.vue`、`AdminTutorialListPage.vue`、`AdminTutorialEditPage.vue`、`frontend/src/utils/home-path.js` |
| 检索 | `backend/src/services/search.service.js`、`backend/src/controllers/search.controller.js` |
| 文档处理 | `backend/src/services/document.service.js`、`backend/src/models/document.model.js`、`backend/src/utils/document-parser.js` |
| 前端路由 | `frontend/src/router/index.js`、`frontend/src/guards/permission.guard.js` |
| 前端布局 | `frontend/src/layouts/BasicLayout.vue` |
| 前端渲染 | `frontend/src/utils/markdown-renderer.js` |
| DeepSeek 资料 | `specs/002-lightweight-kb-system/platform-api-drafts/07-deepseek-api-call-guide.md`、`tools/doc-collector/output/deepseek/` |

### 20.2 术语表

| 术语 | 说明 |
|---|---|
| 原始资料 | 管理员导入的官方文档等资料，存在 `documents`、`knowledge_chunks` 中，仅管理员可访问 |
| 学习内容 | 管理员编写并发布的教程、步骤、常见问题 |
| 稳定步骤编号 | `step_key`，创建后不随顺序调整而改变，学习进度绑定它 |
| FTS5 | SQLite 的全文检索扩展 |
| sqlite-vec | SQLite 的向量检索扩展 |
| 草稿 / 已发布 / 已撤回 | 第一版的三种内容状态，教程、步骤、常见问题各自有这三种状态 |
| 未开始 / 已完成 / 已跳过 | 学习进度中每个步骤的三种状态，由用户自己声明 |
| 上次位置 | 用户在某个教程中最后停留的步骤，记录在 `learning_positions` |

---

## 21. 确认结果与仍待确认的问题

### 21.1 初稿第 21 章问题的确认结果

初稿第 21 章列出了 18 个待用户确认的问题。下表逐条给出确认结果（2026-12-09）。其中第 16 项没有单独的确认记录，第 17 项仍待确认。

| 编号 | 初稿问题 | 确认结果 | 标记 |
|---|---|---|---|
| 1 | 从哪一步开始 | 开发从阶段 1“权限和数据隔离”开始，同时做可见页面 | 【已确认，2026-12-09 16:03】 |
| 2 | 方向原文 | 用户已提供《AI API 入门平台：第一版开发文档》原文 | 已解决 |
| 3 | 知识维护人员的权限 | 第一版不使用知识维护人员，只按管理员和普通用户两种角色；数据库里的 `maintainer` 先不删，但不给它原始资料和发布权限 | 【已确认，2026-12-09 15:25】 |
| 4 | 文档可见性字段 | 第一版不加 `documents.visibility`；原始资料一律仅管理员，由服务端按角色限制 | 【已确认，2026-12-09 15:57】 |
| 5 | 状态设计 | 只用草稿、已发布、已撤回三个状态，不做待审核版本；操作记录表要做 | 【已确认，2026-12-09 15:31、16:03】 |
| 6 | 步骤级状态 | 教程、步骤、常见问题各自有三种状态；普通用户看到某步骤，需要教程和该步骤都是已发布 | 【已确认，2026-12-09 15:55】 |
| 7 | 已发布内容的编辑 | 修改已发布内容需先撤回成草稿 | 【已确认，2026-12-09 15:31】 |
| 8 | 内容编辑方式 | 教程步骤和常见问题在后台固定字段表单中编辑，可预览，左右分栏对照原始资料；第一版不用文件导入教程 | 【已确认，2026-12-09 15:45】 |
| 9 | 进度绑定 | 进度绑定稳定步骤编号 `step_key`；改文字保留进度；新增步骤为未开始；有进度的步骤不物理删除，改为撤回，记录保留但不计入比例、用户端不显示；上次位置被撤回时跳到后面最近的已发布步骤，没有则前面最近的 | 【已确认，2026-12-09 15:52】 |
| 10 | 搜索方式 | 普通用户搜索只用 FTS5 关键词检索，只查已发布教程步骤和常见问题。代码现状：FTS 没有结果时会再用 `LIKE` 补查一次 | 【已确认，2026-12-09 16:02】 |
| 11 | 现有智能检索页 | 普通用户不再显示现有“智能检索”页面和“初学者教程”引导；管理员可继续用现有全文/向量/混合检索查原始资料 | 【已确认，2026-12-09 16:02】 |
| 12 | 普通用户首页 | 普通用户登录后进入学习首页 `/learn`，管理员进入管理端 | 【已确认，2026-12-09 16:03】 |
| 13 | 分类树接口 | `GET /api/categories/tree` 需要登录且仅管理员 | 【已确认，2026-12-09 16:03】 |
| 14 | 注册开放 | 保持开放注册，新用户默认 `consumer` | 【已确认，2026-12-09 16:03】 |
| 15 | 令牌角色校验 | 涉及原始资料的管理接口从数据库重新读取角色和账号状态 | 【已确认，2026-12-09 16:03】 |
| 16 | 教程内容排期 | 原文第 7 节把“DeepSeek 教程内容”列为开发顺序的第 3 步，并写明“管理员实际验证后再发布”；合并后 curl 写法已对照官方文档核对，但还没有用真实密钥实际调用，也没有请零基础用户实测。已建立标注清楚的模拟数据，真实调用和真实实测仍未进行 | 没有单独确认 |
| 17 | 开题范围 | 用户尚未说明是否和导师确认新方向的定位，或同步更新规格文档 | 【待确认】 |
| 18 | 文档存放位置 | 放到仓库 `docs/`，文件名 `AI_API入门平台_开发文档.md`。用户确认的是提交到 GitHub 并开 PR，目录是本次安排 | 本次安排 |

### 21.2 仍待确认的问题

1. **开题范围**：新方向是否需要和导师确认，或同步更新开题、规格文档（原问题 17）。这是沟通事项，本轮没有把它写成已确认。

**已经落地、不再待确认**

- **完成比例中的“已跳过”**：2026-12-09 15:45 提出、用户 15:52 同意的规则是，进度比例按“已完成的已发布步骤数 ÷ 当前已发布步骤数”计算。`backend/src/models/learning.model.js` 的 `汇总学习进度` 已按该规则实现，已跳过不计入分子。`backend/tests/routes/learn.routes.test.js` 断言 1 个已完成、1 个已跳过、3 个已发布步骤时比例为 33。2026-12-09 在 PR #3（`fc048c8`）与 PR #4（`8f825c9`）都已进入 `main` 之后运行后端测试，该用例通过。

原问题 16（教程内容的编写、核对和实测是否单独排期、与开发并行）没有单独的确认记录，原文把它列为开发顺序的第 3 步；实际剩下的是核对和实测工作：curl 写法已对照官方文档核对，但还没有用真实密钥实际调用，也没有请零基础用户在真实的 macOS 上实测。已建立标注清楚的模拟数据，真实调用和真实实测仍未进行。

---

*文档结束。本文档为 v1.0 定稿，用户已确认提交到 GitHub，将通过 PR 放入 docs/。*
