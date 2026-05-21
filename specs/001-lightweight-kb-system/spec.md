# Feature Specification: 轻量级知识库系统

**Feature Branch**: `001-lightweight-kb-system`

**Created**: 2026-05-21

**Status**: Draft

**Input**: User description: "我要实现面向AI开放平台技术支持场景的轻量级知识库系统，严格遵循已建立的项目宪法。项目核心需求：1. 解决AI开放平台技术资料分散、检索效率低的问题 2. 统一管理模型说明、接口接入、鉴权配置、错误处理、开发者FAQ五类知识 3. 实现关键词全文检索+向量语义检索的混合检索机制 4. 支持三类角色：系统管理员、知识维护人员、知识调用方 5. 所有功能在单文件SQLite数据库上实现，不依赖任何外部服务。功能范围：- 文档上传与管理：支持.md、.txt、.pdf格式文档上传 - 知识处理：自动文本清洗、按语义单元切分知识片段 - 分类管理：支持树形知识分类，默认五大分类 - 检索服务：全文检索(FTS5)、向量检索(vec0)、混合检索(6:4权重) - 基础管理：用户角色权限、检索日志记录 - 不实现：用户注册、第三方登录、文件在线编辑、复杂统计报表。性能目标：- 支持1000条知识片段的稳定存储与检索 - 单次检索平均响应时间≤3秒 - 单文档处理时间≤5秒"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 快速检索知识 (Priority: P1)

知识调用方需要在技术支持场景下快速输入关键词或问题描述，检索与 AI 开放平台相关的知识内容，
以便在处理模型说明、接口接入、鉴权配置、错误处理和开发者 FAQ 问题时，快速获得可用答案。

**Why this priority**: 检索能力是系统存在的核心价值。如果不能稳定找回相关知识，上传、分类和维护能力都无法产生实际业务价值。

**Independent Test**: 导入覆盖五大分类的知识内容后，知识调用方可以独立完成一次搜索，并获得按相关性排序的结果列表与关联知识片段。

**Acceptance Scenarios**:

1. **Given** 系统中已存在覆盖五大分类的知识内容，**When** 知识调用方输入关键词检索，**Then** 系统返回相关知识结果，并展示命中的标题、摘要、分类和更新时间。
2. **Given** 系统中已存在语义相近但措辞不同的知识内容，**When** 知识调用方输入自然语言问题进行检索，**Then** 系统仍能返回语义相关的知识结果。
3. **Given** 同时存在全文命中和语义命中的候选结果，**When** 知识调用方发起混合检索，**Then** 系统按统一相关性排序返回结果，并保证结果可解释和可使用。

---

### User Story 2 - 维护知识内容 (Priority: P2)

知识维护人员需要上传技术文档、更新知识内容、查看处理结果，并将知识归入正确分类，
以保证系统中的内容持续准确、完整且可检索。

**Why this priority**: 没有稳定的知识维护能力，系统中的检索结果会快速失真，难以支持持续的技术支持工作。

**Independent Test**: 知识维护人员可独立上传一份支持格式的文档，看到处理成功结果、切分后的知识片段数量和所属分类，并在后续检索中命中该内容。

**Acceptance Scenarios**:

1. **Given** 知识维护人员具备上传权限，**When** 上传 `.md`、`.txt` 或 `.pdf` 文档，**Then** 系统完成接收、处理并反馈成功或失败结果。
2. **Given** 上传文档内容包含可识别的多个知识单元，**When** 系统完成知识处理，**Then** 文档被清洗并拆分为多个可检索知识片段。
3. **Given** 维护人员需要归档知识内容，**When** 选择或调整知识分类，**Then** 系统将知识归入树形分类，并允许后续按分类检索或筛选。

---

### User Story 3 - 管理权限与审计 (Priority: P3)

系统管理员需要管理用户角色权限、维护默认分类体系并查看检索日志，
以确保系统能够在多人协作下受控运行，并保留基本可追溯性。

**Why this priority**: 角色与日志不是首个可交付能力，但它们决定系统是否能被稳定交给不同角色长期使用。

**Independent Test**: 管理员可独立创建或维护可用账号、分配角色、查看检索日志，并验证不同角色只看到各自允许的操作。

**Acceptance Scenarios**:

1. **Given** 系统中存在不同角色账号，**When** 不同角色登录并访问功能，**Then** 系统仅展示并允许其权限范围内的操作。
2. **Given** 管理员需要初始化系统分类，**When** 首次进入分类管理，**Then** 系统提供默认五大分类并支持树形维护。
3. **Given** 知识调用方执行过检索操作，**When** 管理员查看检索日志，**Then** 系统展示检索关键词、时间、执行人和结果概况。

### Edge Cases

- 当上传文档格式不在支持范围内时，系统如何拒绝并提示用户？
- 当上传文档内容为空、清洗后无有效知识片段或无法切分时，系统如何处理？
- 当同一文档被重复上传时，系统如何避免产生难以识别的重复知识？
- 当检索词没有命中任何全文结果或语义结果时，系统如何返回空结果并提示下一步？
- 当知识分类节点被删除、移动或重命名时，已归类知识如何保持可追踪？
- 当单文档处理超时或失败时，系统如何保证不会留下不完整的知识数据？
- 当单次检索请求量不大但知识片段达到 1000 条时，系统如何保持稳定响应？
- 当低权限用户尝试访问管理能力时，系统如何阻止并记录行为？

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a centralized knowledge repository for AI开放平台技术支持资料，覆盖模型说明、接口接入、鉴权配置、错误处理、开发者 FAQ 五类默认知识。
- **FR-002**: System MUST allow authorized knowledge maintainers to upload `.md`、`.txt`、`.pdf` documents into the repository.
- **FR-003**: System MUST clean uploaded text content and split it into retrievable knowledge chunks based on coherent semantic units.
- **FR-004**: System MUST store knowledge documents, knowledge chunks, classifications, users, role assignments, and retrieval logs in a single local database-backed system without relying on external services.
- **FR-005**: System MUST provide tree-based category management and initialize the repository with the five default knowledge categories.
- **FR-006**: System MUST support full-text retrieval, semantic retrieval, and hybrid retrieval for knowledge queries.
- **FR-007**: System MUST rank hybrid retrieval results using a fixed weighting model where full-text contribution is 60% and semantic contribution is 40%.
- **FR-008**: System MUST present retrieval results with enough context for support use, including matched content summary and category attribution.
- **FR-009**: System MUST support three roles: system administrator, knowledge maintainer, and knowledge consumer.
- **FR-010**: System MUST enforce role-based access so that only authorized users can manage users, categories, documents, and logs.
- **FR-011**: System MUST allow administrator-managed account provisioning and MUST NOT provide self-service user registration.
- **FR-012**: System MUST record retrieval logs for audit and operational traceability.
- **FR-013**: System MUST allow knowledge maintainers to review document processing outcomes, including success, failure, and resulting chunk information.
- **FR-014**: System MUST reject unsupported uploads and return a clear user-facing reason for the rejection.
- **FR-015**: System MUST preserve clear scope boundaries by excluding third-party login, online file editing, and complex statistical reporting from this feature.

### Key Entities *(include if feature involves data)*

- **Knowledge Document**: A source document uploaded into the repository, including file metadata, original content source, processing status, owner, and associated category.
- **Knowledge Chunk**: A semantic unit derived from a source document and used as the smallest retrievable knowledge record.
- **Knowledge Category**: A hierarchical classification node used to organize documents and chunks, seeded with five default top-level categories.
- **User Account**: A manually provisioned identity used to access the system, with assigned role and status.
- **Role Assignment**: The mapping that determines whether a user acts as system administrator, knowledge maintainer, or knowledge consumer.
- **Retrieval Request**: A user search action containing query text, optional category constraints, execution time, and result summary.
- **Retrieval Log**: A persisted audit record of a retrieval request and its outcome.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Support personnel can retrieve relevant knowledge for the five default categories from one system instead of searching across scattered sources.
- **SC-002**: The system supports stable storage and retrieval for at least 1000 knowledge chunks without functional degradation.
- **SC-003**: Average response time for a single retrieval request is 3 seconds or less under the 1000-chunk target dataset.
- **SC-004**: A single uploaded document completes ingestion and becomes retrievable within 5 seconds on average under the target workload.
- **SC-005**: Authorized knowledge maintainers can upload, process, classify, and later retrieve newly added knowledge without administrator intervention.
- **SC-006**: Unauthorized users cannot access administrator-only or maintainer-only operations.
- **SC-007**: The delivered feature set does not include user registration, third-party login, online editing, or complex statistical reporting.

## Assumptions

- 项目主要服务对象是处理 AI 开放平台接入、排障与答疑工作的内部技术支持人员或知识调用方。
- 系统初始知识量控制在毕业设计目标范围内，1000 条知识片段是核心性能验收规模而不是极限扩展目标。
- 默认五大分类能够覆盖首版知识整理需求，后续仅在树形分类内扩展，不新增全新业务域。
- 上传文档在进入系统前已具备合法来源，版权和内容审核流程由系统外部负责。
- 管理员账号创建流程由人工线下执行，系统只负责后续登录、授权和使用。
