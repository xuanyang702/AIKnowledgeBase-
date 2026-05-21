# 数据模型设计：轻量级知识库系统

## 1. 核心表总览

说明：本数据模型基于 `SQLite 3 + FTS5 + sqlite-vec 0.1.3` 设计，保持单机单文件部署约束不变。

本系统使用 7 张核心业务表：

1. `users`：用户表
2. `roles`：角色表
3. `user_roles`：用户角色关联表
4. `categories`：知识分类表
5. `documents`：知识文档表
6. `knowledge_chunks`：知识片段表
7. `search_logs`：检索日志表

补充说明：
- `knowledge_chunks_fts` 为 FTS5 虚拟表，用于全文检索，不计入 7 张核心业务表
- `knowledge_chunk_vectors` 为 sqlite-vec 索引表，用于向量检索，不计入 7 张核心业务表

## 2. 表结构设计

### 2.1 users

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | 用户主键 |
| username | TEXT | NOT NULL UNIQUE | 登录名 |
| password_hash | TEXT | NOT NULL | 密码哈希 |
| display_name | TEXT | NOT NULL | 中文显示名 |
| status | TEXT | NOT NULL DEFAULT 'active' | 状态：active / disabled |
| created_at | TEXT | NOT NULL | 创建时间 |
| updated_at | TEXT | NOT NULL | 更新时间 |

### 2.2 roles

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | 角色主键 |
| role_key | TEXT | NOT NULL UNIQUE | 角色标识：admin / maintainer / consumer |
| role_name | TEXT | NOT NULL | 角色中文名称 |
| created_at | TEXT | NOT NULL | 创建时间 |

### 2.3 user_roles

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | 关联主键 |
| user_id | INTEGER | NOT NULL, FOREIGN KEY(users.id) | 用户 ID |
| role_id | INTEGER | NOT NULL, FOREIGN KEY(roles.id) | 角色 ID |
| created_at | TEXT | NOT NULL | 创建时间 |
| UNIQUE(user_id, role_id) | - | 唯一约束 | 禁止重复授权 |

### 2.4 categories

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | 分类主键 |
| parent_id | INTEGER | NULL, FOREIGN KEY(categories.id) | 父分类 ID |
| category_name | TEXT | NOT NULL | 分类中文名称 |
| category_code | TEXT | NOT NULL UNIQUE | 分类编码 |
| sort_order | INTEGER | NOT NULL DEFAULT 0 | 排序值 |
| status | TEXT | NOT NULL DEFAULT 'active' | 状态 |
| created_at | TEXT | NOT NULL | 创建时间 |
| updated_at | TEXT | NOT NULL | 更新时间 |

### 2.5 documents

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | 文档主键 |
| title | TEXT | NOT NULL | 文档标题 |
| file_name | TEXT | NOT NULL | 原始文件名 |
| file_type | TEXT | NOT NULL | 文件类型：md/txt/pdf |
| file_path | TEXT | NOT NULL | 本地存储路径 |
| category_id | INTEGER | NOT NULL, FOREIGN KEY(categories.id) | 所属分类 |
| upload_user_id | INTEGER | NOT NULL, FOREIGN KEY(users.id) | 上传人 |
| raw_text | TEXT | NOT NULL | 原始抽取文本 |
| process_status | TEXT | NOT NULL DEFAULT 'pending' | 处理状态：pending / success / failed |
| process_message | TEXT | NULL | 中文处理结果说明 |
| chunk_count | INTEGER | NOT NULL DEFAULT 0 | 片段数量 |
| created_at | TEXT | NOT NULL | 创建时间 |
| updated_at | TEXT | NOT NULL | 更新时间 |

### 2.6 knowledge_chunks

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | 片段主键 |
| document_id | INTEGER | NOT NULL, FOREIGN KEY(documents.id) | 所属文档 |
| category_id | INTEGER | NOT NULL, FOREIGN KEY(categories.id) | 所属分类 |
| chunk_index | INTEGER | NOT NULL | 文档内片段序号 |
| chunk_title | TEXT | NULL | 片段标题 |
| chunk_text | TEXT | NOT NULL | 片段正文 |
| keyword_hint | TEXT | NULL | 提取的术语提示 |
| source_path | TEXT | NULL | 来源路径或章节标识 |
| vector_status | TEXT | NOT NULL DEFAULT 'pending' | 向量状态：pending / success / failed |
| created_at | TEXT | NOT NULL | 创建时间 |
| updated_at | TEXT | NOT NULL | 更新时间 |
| UNIQUE(document_id, chunk_index) | - | 唯一约束 | 保证片段序号唯一 |

### 2.7 search_logs

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY AUTOINCREMENT | 日志主键 |
| user_id | INTEGER | NOT NULL, FOREIGN KEY(users.id) | 执行人 |
| query_text | TEXT | NOT NULL | 检索词 |
| search_mode | TEXT | NOT NULL | 检索模式：fts / vector / hybrid |
| category_id | INTEGER | NULL, FOREIGN KEY(categories.id) | 分类筛选 |
| result_count | INTEGER | NOT NULL DEFAULT 0 | 命中数量 |
| latency_ms | INTEGER | NOT NULL | 耗时（毫秒） |
| top_chunk_id | INTEGER | NULL, FOREIGN KEY(knowledge_chunks.id) | 第一条结果片段 |
| created_at | TEXT | NOT NULL | 执行时间 |

## 3. 检索基础设施表

### 3.1 knowledge_chunks_fts（FTS5 虚拟表）

| 字段 | 类型 | 说明 |
|------|------|------|
| chunk_id | UNINDEXED | 对应 knowledge_chunks.id |
| chunk_title | TEXT | 片段标题全文索引 |
| chunk_text | TEXT | 片段正文全文索引 |
| keyword_hint | TEXT | 术语提示全文索引 |

### 3.2 knowledge_chunk_vectors（sqlite-vec 索引表）

| 字段 | 类型 | 说明 |
|------|------|------|
| chunk_id | INTEGER | 对应 knowledge_chunks.id |
| embedding | VECTOR | 片段向量 |

## 4. 关系说明

- `users` 与 `roles` 通过 `user_roles` 建立多对多关系
- `categories` 通过 `parent_id` 构成树形结构
- `documents` 归属一个分类、一个上传用户
- `knowledge_chunks` 归属一个文档、一个分类
- `search_logs` 记录一次用户检索行为，可选关联分类与命中片段

## 5. 状态流转

### 文档处理状态

- `pending`：刚上传，待处理
- `success`：清洗、切分、索引全部完成
- `failed`：处理失败，需要中文错误说明

### 片段向量状态

- `pending`：待生成向量
- `success`：向量已写入 sqlite-vec
- `failed`：向量生成失败，需要后续重试

## 6. 数据校验规则

- 用户名必须唯一，不能为空
- 角色标识必须唯一，只允许 `admin`、`maintainer`、`consumer`
- 顶层分类默认初始化五项：模型说明、接口接入、鉴权配置、错误处理、开发者FAQ
- 文档类型只允许 `md`、`txt`、`pdf`
- 文档处理结果说明必须为中文
- 知识片段正文不能为空
- 检索日志必须记录查询词、模式、耗时和执行时间
