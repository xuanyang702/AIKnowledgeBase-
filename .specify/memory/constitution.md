<!--
Sync Impact Report
- Version change: 1.0.0 -> 1.1.0
- Modified principles:
  - Template placeholder -> I. Scope-First Delivery
  - Template placeholder -> II. Fixed Stack Compliance
  - III. Chinese-First Collaboration -> 中文输出规则独立章节
  - Template placeholder -> IV. Safe Data and Retrieval
  - Template placeholder -> V. Verifiable Performance and Deployment
- Added sections:
  - 中文输出规则独立章节
- Removed sections:
  - III. Chinese-First Collaboration
- Templates requiring updates:
  - ✅ updated: .specify/templates/plan-template.md
  - ✅ updated: .specify/templates/spec-template.md
  - ✅ updated: .specify/templates/tasks-template.md
  - ⚠ pending: .specify/templates/commands/ (directory absent, no update required)
- Follow-up TODOs:
  - TODO(RATIFICATION_DATE): 首次采用日期无法从仓库历史确认，暂以本次落地日期代填，如需追溯请人工修订。
-->
# AI Knowledge Constitution

## Core Principles

### I. Scope-First Delivery
本项目仅实现开题报告中明确列出的知识库功能，服务于 AI 开放平台技术支持场景。
任何新增能力、技术实验、通用化改造或运维增强，只要未在开题范围内明确出现，
均不得默认实现。需求不清晰时，先收敛范围，再编码。

### II. Fixed Stack Compliance
实现必须严格使用既定技术栈：前端使用 Vue 3、Vite、Element Plus、Tailwind CSS；
后端使用 Node.js 20.x、Express、cors、multer；数据层使用 SQLite 3、FTS5 与
sqlite-vec 0.1.3；向量模型固定为本地运行的 bge-small-zh-v1.5。禁止引入 Redis、
MongoDB、Elasticsearch 或其他额外重型中间件，也不得改为外部向量 API。

### 强制全局输出规则
所有 AI 助手的最终回复、中间过程输出、日志信息、生成文档、计划、任务清单、验收标准、
代码注释、函数说明、变量命名、接口错误信息和提示信息必须默认使用中文表达。技术术语、
协议名、标准库名和不可替换的代码标识符可保留必要英文，但不得出现无意义的英文注释、
英文文档或英文提示信息。任何新生成内容若面向人阅读，默认以中文为准。

### IV. Safe Data and Retrieval
知识检索能力必须同时围绕全文检索和向量检索设计，且默认优先复用 SQLite 原生能力。
任何 SQL 必须防注入，任何文件上传链路必须显式校验类型、大小和落盘位置。向量生成、
索引更新、分片写入和检索排序逻辑必须可追踪、可测试、可回归，不得依赖人工猜测。

### V. Verifiable Performance and Deployment
在 1000 条知识片段规模下，单次检索响应时间必须以本地验证证明不高于 3 秒。
部署形态必须保持单机、轻量、可直接 `node` 运行，不依赖 Docker、外部缓存或额外服务。
完成实现前，必须通过与改动范围匹配的验证，并在输出中明确说明结果、风险和待人工复核项。

## Additional Constraints

- 技术栈与版本约束：
  - 前端：Vue 3 + Vite + Element Plus + Tailwind CSS
  - 后端：Node.js 20.x + Express + cors + multer
  - 数据库：SQLite 3 + FTS5 + sqlite-vec 0.1.3
  - 向量模型：bge-small-zh-v1.5，本地运行
- 功能边界约束：
  - 系统开放用户自主注册功能，访客可自行注册账号
  - 新注册账号默认分配普通用户权限
  - 用户角色由管理员在后台统一调整，可在管理员、运维维护人员、普通用户三类身份间切换
  - 系统管理员、运维维护人员、普通用户三类账号均可正常登录使用
  - 不实现开题报告之外的功能扩展
- 工程约束：
  - 后端只输出 JSON，不承担服务端模板渲染
- 安全与数据约束：
  - 所有 SQL 使用参数绑定，禁止字符串拼接查询
  - 上传文件、导入知识、批量写入向量时必须做失败兜底与回滚策略说明

## Development Workflow

1. 在开始设计或编码前，先核对任务是否属于开题报告范围，以及是否违反固定技术栈。
2. 先更新或确认规格，再落实现有目录结构下的最小必要改动，不为未来可能需求预留复杂抽象。
3. 涉及接口时，先定义请求、响应、错误码和统一返回结构；涉及数据库时，先定义表结构、
   FTS5 或 sqlite-vec 使用方式以及参数化查询方案。
4. 实现过程中必须为核心流程补齐对应验证：前端至少通过 lint 和构建，后端至少通过 lint、
   针对性测试或脚本验证，检索链路必须补充性能验证。
5. 如果改动影响接口契约、检索性能基线、数据库 schema、管理员账号流程或部署方式，
   输出中必须显式标记需要人工复核。
6. 生成规格、计划、任务、日志、注释和用户可见提示时，必须遵循“强制全局输出规则”，
   先检查是否存在英文残留；若无必须保留的技术原因，一律改为中文。

## Governance

本宪法优先于仓库内其他通用约定。所有计划、规格、任务拆解和代码实现都必须显式检查：
是否超出开题报告范围，是否违反固定技术栈，是否破坏统一接口格式，是否绕过参数化查询，
是否削弱本地部署和性能目标，是否违反全中文输出与中文注释/提示规则。

版本规则采用语义化版本：
- MAJOR：删除、重定义或放宽核心原则，导致治理边界发生不兼容变化
- MINOR：新增原则、新增强制章节或显著扩大约束范围
- PATCH：澄清措辞、补充示例、修正错漏但不改变治理语义

修订流程：
1. 先更新 `.specify/memory/constitution.md`
2. 同步检查 `.specify/templates/plan-template.md`、
   `.specify/templates/spec-template.md` 与 `.specify/templates/tasks-template.md`
3. 在变更摘要中说明版本提升理由、受影响原则和后续待办

合规审查要求：
- 每次生成实施计划时，必须通过“宪法检查”
- 每次任务完成汇报时，必须包含验证结果、风险/假设和需人工复核项
- 任何接口、schema、部署方式或性能基线变更都必须在输出中显式标记
**Version**: 1.1.0 | **Ratified**: TODO(RATIFICATION_DATE): 2026-05-21 | **Last Amended**: 2026-05-21
