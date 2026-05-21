# 任务清单：轻量级知识库系统

**输入**：来自 `/specs/002-lightweight-kb-system/` 的设计文档

**前置条件**：plan.md（必需）、spec.md（必需）、research.md、data-model.md、contracts/、quickstart.md

**测试要求**：检索、上传、认证、接口契约、构建验证必须覆盖；所有性能相关任务都要补充定向验证。

**组织方式**：任务按 4 个里程碑组织，并在里程碑内映射到用户故事，保证每个任务都可在 2 小时内独立完成和测试。

### 强制全局输出规则

- 所有任务标题、描述、验收标准、风险备注、日志提示必须使用中文。
- 所有错误信息、提示信息、用户可见说明必须使用中文。
- 所有代码注释、函数说明、变量命名必须使用中文；技术术语、协议名、标准命令可保留必要英文。
- 禁止出现无意义的英文注释、英文文档或英文提示信息。

## 格式：`[ID] [P?] [Story?] 描述`

- **[P]**：可并行执行（不同文件、无阻塞依赖）
- **[Story]**：用户故事标签，仅在用户故事任务中出现，如 `[US1]`
- 描述必须包含明确文件路径
- 每个任务必须附带中文验收标准

## 宪法护栏

- 每个任务都必须严格处于已批准开题范围内；允许实现自主注册，但不得增加第三方登录、在线编辑或复杂统计报表。
- 每个后端/API 任务都必须保持 `{ code, data, message }` 响应结构。
- 每个数据库任务都必须明确使用参数化 SQL。
- 每个检索或索引任务都必须考虑 `1000 条片段 <= 3 秒` 的性能验证。
- 禁止生成 Redis、MongoDB、Elasticsearch、Docker 化或外部 embedding API 相关任务。

## 里程碑 1：项目初始化与基础框架搭建

**目标**：完成前后端工程骨架、基础依赖、统一规范和可运行的最小框架。

- [ ] T001 创建前后端目录结构与基础占位文件，路径包括 `frontend/src/`、`backend/src/`、`backend/tests/`
  验收标准：目录结构与计划文件一致，前后端目录均可被后续任务直接复用。

- [ ] T002 初始化后端 Node.js 20.x 工程并配置 `Express`、`cors`、`multer`、`jsonwebtoken`、`better-sqlite3` 等依赖到 `backend/package.json`
  验收标准：`backend/package.json` 中依赖齐全，执行安装命令后无缺失依赖报错。

- [ ] T003 [P] 初始化前端 Vue 3 + Vite + Element Plus + Tailwind CSS 工程到 `frontend/package.json`
  验收标准：`frontend/package.json` 中依赖齐全，前端项目可正常安装依赖。

- [ ] T004 [P] 配置后端启动入口与基础应用装配到 `backend/src/app.js` 和 `backend/src/server.js`
  验收标准：后端可启动并暴露基础健康检查接口，返回中文成功提示。

- [ ] T005 [P] 配置前端入口、路由和基础布局到 `frontend/src/main.js`、`frontend/src/router/index.js`、`frontend/src/App.vue`
  验收标准：前端开发服务可启动，并显示基础布局页面。

- [ ] T006 配置前端与后端 lint、格式化和常用脚本到 `frontend/package.json`、`backend/package.json`
  验收标准：`npm run lint`、`npm run build`、`npm run test` 脚本已声明且命令路径正确。

- [ ] T007 实现后端统一响应工具到 `backend/src/utils/response.js`
  验收标准：提供成功/失败响应封装函数，输出结构固定为 `{ code, data, message }`。

- [ ] T008 实现后端统一错误处理中间件到 `backend/src/middleware/error-handler.js`
  验收标准：未捕获错误可被拦截并返回中文错误提示，不暴露原始堆栈给前端。

- [ ] T009 配置前端接口基础封装到 `frontend/src/services/http.js`
  验收标准：统一处理 token 注入、错误提示和中文消息展示。

## 里程碑 2：数据库与核心工具类实现

**目标**：完成数据库结构、索引基础设施、认证基础能力和知识处理工具类。

- [ ] T010 创建数据库初始化脚本到 `backend/src/db/init-schema.js`
  验收标准：可一次性创建 7 张核心业务表和默认五大分类。

- [ ] T011 [P] 配置 SQLite 连接管理到 `backend/src/db/sqlite.js`
  验收标准：提供单例连接能力，支持事务和参数化查询调用。

- [ ] T012 [P] 创建 FTS5 虚拟表初始化逻辑到 `backend/src/db/init-fts.js`
  验收标准：`knowledge_chunks_fts` 可被成功创建并与知识片段主键关联。

- [ ] T013 [P] 创建 sqlite-vec 索引初始化逻辑到 `backend/src/db/init-vec.js`
  验收标准：向量索引表可成功初始化，并可写入测试向量。

- [ ] T014 实现用户仓储层到 `backend/src/repositories/user-repository.js`
  验收标准：用户查询、创建、状态修改全部使用参数化 SQL。

- [ ] T015 [P] 实现分类仓储层到 `backend/src/repositories/category-repository.js`
  验收标准：支持分类树查询、创建、更新、删除前校验，全部使用参数化 SQL。

- [ ] T016 [P] 实现文档与片段仓储层到 `backend/src/repositories/document-repository.js` 和 `backend/src/repositories/chunk-repository.js`
  验收标准：文档与片段增删改查可用，且支持事务提交与回滚。

- [ ] T017 实现 JWT 认证中间件到 `backend/src/middleware/jwt-auth.js`
  验收标准：无 token、无效 token、过期 token 均返回中文错误提示。

- [ ] T018 [P] 实现角色权限中间件到 `backend/src/middleware/role-guard.js`
  验收标准：可根据 `admin`、`maintainer`、`consumer` 三类角色限制接口访问。

- [ ] T019 实现密码处理工具到 `backend/src/utils/password.js`
  验收标准：支持密码哈希和密码校验，不在日志中输出明文密码。

- [ ] T020 [P] 实现文本清洗工具类到 `backend/src/utils/text-cleaner.js`
  验收标准：可去除无效空白、控制字符和明显脏数据，保留中文内容结构。

- [ ] T021 [P] 实现语义切分工具类到 `backend/src/utils/semantic-segmenter.js`
  验收标准：按标题、段落、列表块等语义边界切分，不采用固定长度切分。

- [ ] T022 [P] 实现向量生成工具类到 `backend/src/utils/embedding-generator.js`
  验收标准：可本地调用 `bge-small-zh-v1.5` 生成向量，不依赖任何外部 API。

- [ ] T023 实现 Markdown、TXT、PDF 解析工具到 `backend/src/utils/document-parser.js`
  验收标准：三种格式文档都能解析为文本并传递给清洗与切分流程。

## 里程碑 3：后端核心业务接口实现

**目标**：完成认证、知识管理、分类管理、检索服务、日志与权限相关后端接口。

### 用户故事 1：统一检索知识（P1）

**独立测试方式**：导入至少一批测试知识后，可通过全文检索、向量检索和混合检索获得可用结果。

- [ ] T024 [P] [US1] 实现搜索控制器到 `backend/src/controllers/search-controller.js`
  验收标准：控制器能接收检索参数并统一返回中文消息。

- [ ] T025 [US1] 实现 FTS5 全文检索服务到 `backend/src/services/search-fts-service.js`
  验收标准：输入关键词可返回按全文得分排序的片段列表。

- [ ] T026 [US1] 实现向量检索服务到 `backend/src/services/search-vector-service.js`
  验收标准：输入自然语言问题可返回语义相近片段列表。

- [ ] T027 [US1] 实现混合检索服务到 `backend/src/services/search-hybrid-service.js`
  验收标准：按全文 0.6、向量 0.4 计算综合得分，并支持术语命中优先。

- [ ] T028 [US1] 实现检索日志写入服务到 `backend/src/services/search-log-service.js`
  验收标准：每次检索都会记录用户、模式、耗时、命中数和首条结果。

- [ ] T029 [US1] 注册全文/向量/混合检索接口到 `backend/src/routes/search-routes.js`
  验收标准：`/api/search/fts`、`/api/search/vector`、`/api/search/hybrid` 可访问且受 JWT 保护。

- [ ] T030 [US1] 编写检索接口契约测试到 `backend/tests/contract/search-contract.test.js`
  验收标准：成功与失败场景都验证 `{ code, data, message }` 结构和中文提示。

- [ ] T031 [US1] 编写混合检索性能验证脚本到 `backend/src/scripts/test-search-performance.js`
  验收标准：可输出 1000 条知识片段下的平均检索耗时。

### 用户故事 2：维护知识口径（P2）

**独立测试方式**：知识维护人员可上传文档、完成处理、查看片段并按分类管理知识。

- [ ] T032 [P] [US2] 实现文档控制器到 `backend/src/controllers/document-controller.js`
  验收标准：上传、列表、详情接口返回结构统一，错误消息为中文。

- [ ] T033 [US2] 实现文档上传与存储服务到 `backend/src/services/document-upload-service.js`
  验收标准：仅允许 `.md`、`.txt`、`.pdf`，并正确落盘到本地目录。

- [ ] T034 [US2] 实现文档处理编排服务到 `backend/src/services/document-process-service.js`
  验收标准：完成解析、清洗、切分、片段入库、FTS5 更新、向量写入全流程。

- [ ] T035 [US2] 实现分类控制器与服务到 `backend/src/controllers/category-controller.js` 和 `backend/src/services/category-service.js`
  验收标准：支持分类树查询、创建、修改、删除前校验。

- [ ] T036 [US2] 实现知识片段管理接口到 `backend/src/controllers/chunk-controller.js` 和 `backend/src/routes/chunk-routes.js`
  验收标准：可查询某文档片段列表与片段详情，便于维护人员核查切分结果。

- [ ] T037 [US2] 注册文档与分类路由到 `backend/src/routes/document-routes.js` 和 `backend/src/routes/category-routes.js`
  验收标准：上传、列表、详情、分类树和分类维护接口均可访问。

- [ ] T038 [US2] 编写文档上传与处理集成测试到 `backend/tests/integration/document-process.test.js`
  验收标准：上传文档后能生成片段、更新状态并可被检索命中。

- [ ] T039 [US2] 编写文档处理性能验证脚本到 `backend/src/scripts/test-document-performance.js`
  验收标准：可输出单文档处理平均耗时并判断是否不超过 5 秒。

### 用户故事 3：管理权限与检索日志（P3）

**独立测试方式**：普通用户可自主注册并登录，管理员可调整角色、查看日志，不同角色访问能力受控。

- [ ] T040 [P] [US3] 实现认证控制器与登录服务到 `backend/src/controllers/auth-controller.js` 和 `backend/src/services/auth-service.js`
  验收标准：支持自主注册、三类角色登录；登录成功后返回 JWT 和用户角色信息，失败时返回中文提示。

- [ ] T041 [US3] 实现用户管理控制器与服务到 `backend/src/controllers/user-controller.js` 和 `backend/src/services/user-service.js`
  验收标准：普通用户可前台自主注册；管理员可查看用户、修改状态、调整角色。

- [ ] T042 [US3] 实现检索日志查询控制器与服务到 `backend/src/controllers/log-controller.js` 和 `backend/src/services/log-service.js`
  验收标准：管理员可按用户、模式、时间范围查询检索日志。

- [ ] T043 [US3] 注册认证、用户、日志路由到 `backend/src/routes/auth-routes.js`、`backend/src/routes/user-routes.js`、`backend/src/routes/log-routes.js`
  验收标准：对应接口可访问，且管理员权限控制生效。

- [ ] T044 [US3] 编写认证与权限集成测试到 `backend/tests/integration/auth-role.test.js`
  验收标准：验证三类角色访问边界和中文权限提示。

- [ ] T045 [US3] 编写日志接口契约测试到 `backend/tests/contract/log-contract.test.js`
  验收标准：日志接口成功和失败场景都符合统一返回结构。

## 里程碑 4：前端界面与系统集成

**目标**：完成前端登录、检索、知识管理、分类管理、日志管理，以及三类角色界面联调。

- [ ] T046 [P] 创建登录页面到 `frontend/src/pages/LoginPage.vue`
  验收标准：支持自主注册与账号密码登录，失败提示中文显示、登录成功后保存 token。

- [ ] T047 [P] 创建检索首页到 `frontend/src/pages/SearchPage.vue`
  验收标准：支持输入查询词、切换检索模式、查看结果列表。

- [ ] T048 [P] 创建知识管理页面到 `frontend/src/pages/DocumentPage.vue`
  验收标准：支持上传文档、查看处理状态和片段数量。

- [ ] T049 [P] 创建分类管理页面到 `frontend/src/pages/CategoryPage.vue`
  验收标准：支持树形分类展示与管理员维护操作。

- [ ] T050 [P] 创建检索日志页面到 `frontend/src/pages/LogPage.vue`
  验收标准：管理员可查看日志列表并按条件筛选。

- [ ] T051 [P] 实现认证状态仓库到 `frontend/src/stores/auth-store.js`
  验收标准：可保存用户、角色、token，并在刷新后恢复基本状态。

- [ ] T052 [P] 实现前端权限守卫到 `frontend/src/guards/permission-guard.js`
  验收标准：不同角色进入不同页面时会被正确放行或拦截，并显示中文提示。

- [ ] T053 [P] 实现认证接口调用层到 `frontend/src/services/auth-service.js`
  验收标准：注册、登录、登出、获取当前用户信息流程可用。

- [ ] T054 [P] 实现检索接口调用层到 `frontend/src/services/search-service.js`
  验收标准：可调用全文、向量、混合检索接口并解析结果。

- [ ] T055 [P] 实现文档接口调用层到 `frontend/src/services/document-service.js`
  验收标准：可上传文档、读取列表、查看详情。

- [ ] T056 [P] 实现分类和日志接口调用层到 `frontend/src/services/category-service.js` 和 `frontend/src/services/log-service.js`
  验收标准：分类树和日志数据可正常拉取与更新。

- [ ] T057 实现系统管理员后台首页到 `frontend/src/pages/admin/AdminDashboard.vue`
  验收标准：管理员可看到用户管理、分类管理、日志管理入口。

- [ ] T058 [P] 实现知识维护人员后台首页到 `frontend/src/pages/maintainer/MaintainerDashboard.vue`
  验收标准：知识维护人员可看到文档上传、分类查看、片段核查入口。

- [ ] T059 [P] 实现普通用户后台首页到 `frontend/src/pages/consumer/ConsumerDashboard.vue`
  验收标准：普通用户可直接进入统一检索入口，只看到检索相关能力。

- [ ] T060 实现前后端联调与中文异常提示优化到 `frontend/src/utils/error-message.js` 和 `frontend/src/App.vue`
  验收标准：常见失败场景均显示中文友好提示，不暴露技术堆栈。

- [ ] T061 编写前端关键流程联调清单到 `specs/002-lightweight-kb-system/quickstart.md`
  验收标准：登录、上传、分类、检索、日志五条核心流程均有手工联调步骤。

- [ ] T062 执行系统集成验收到 `specs/002-lightweight-kb-system/checklists/integration-checklist.md`
  验收标准：记录四个里程碑完成情况、性能验证结果和剩余风险。

## 依赖关系与执行顺序

### 里程碑依赖

- **里程碑 1**：无依赖，可立即开始
- **里程碑 2**：依赖里程碑 1 完成
- **里程碑 3**：依赖里程碑 2 完成
- **里程碑 4**：依赖里程碑 3 提供稳定接口后开始联调

### 用户故事依赖

- **用户故事 1（P1）**：依赖里程碑 1、2 完成后优先开始，是 MVP 核心
- **用户故事 2（P2）**：依赖文档处理工具、分类结构和基础认证完成
- **用户故事 3（P3）**：依赖用户、角色、JWT 和日志基础能力完成

### 核心阻塞关系

- T010-T013 完成后，后续所有仓储和检索服务任务才能开始
- T017-T018 完成后，后端需要鉴权的接口任务才能开始
- T020-T023 完成后，文档处理和检索实现任务才能开始
- T024-T045 完成后，前端里程碑任务才能进入正式联调

## 并行机会

- 里程碑 1 中的 T003、T004、T005 可并行
- 里程碑 2 中的 T012、T013、T015、T016、T018、T020、T021、T022、T023 可并行
- 里程碑 3 中不同用户故事的控制器、服务、契约测试可在阻塞基础能力完成后部分并行
- 里程碑 4 中页面、接口调用层和角色首页任务可由多人并行推进

## MVP 建议范围

- 建议 MVP 先完成：里程碑 1、里程碑 2、里程碑 3 中的用户故事 1
- 该范围即可交付统一检索入口、全文检索、向量检索、混合检索和检索日志核心能力

## 格式校验说明

- 任务总数：62
- 所有任务均采用 `- [ ] Txxx` 格式
- 用户故事任务均带有 `[US1]`、`[US2]`、`[US3]` 标签
- 每个任务都包含明确文件路径与中文验收标准
