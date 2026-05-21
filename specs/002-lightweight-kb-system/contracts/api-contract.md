# 接口契约：轻量级知识库系统

## 1. 统一返回结构

所有接口统一返回：

```json
{
  "code": 200,
  "data": {},
  "message": "成功"
}
```

失败时：

```json
{
  "code": 500,
  "data": {},
  "message": "中文错误提示"
}
```

## 2. 认证接口

### 2.1 用户登录

- 方法：`POST`
- 路径：`/api/auth/login`

### 2.2 用户注册

- 方法：`POST`
- 路径：`/api/auth/register`
- 权限：访客可访问
- 说明：新注册账号默认授予 `consumer` 角色，后续由管理员后台调整角色

请求体：

```json
{
  "username": "admin",
  "password": "123456"
}
```

成功返回：

```json
{
  "code": 200,
  "data": {
    "token": "jwt-token",
    "user": {
      "id": 1,
      "username": "admin",
      "display_name": "系统管理员",
      "roles": ["admin"]
    }
  },
  "message": "登录成功"
}
```

## 3. 知识管理接口

### 3.1 上传知识文档

- 方法：`POST`
- 路径：`/api/documents/upload`
- 权限：`admin`、`maintainer`

表单字段：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | File | 是 | `.md` / `.txt` / `.pdf` 文件 |
| title | string | 是 | 文档标题 |
| category_id | number | 是 | 分类 ID |

成功返回：

```json
{
  "code": 200,
  "data": {
    "document_id": 12,
    "process_status": "success",
    "chunk_count": 18
  },
  "message": "文档上传并处理成功"
}
```

### 3.2 文档列表

- 方法：`GET`
- 路径：`/api/documents`
- 权限：`admin`、`maintainer`

查询参数：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| category_id | number | 否 | 分类筛选 |
| page | number | 否 | 页码 |
| page_size | number | 否 | 每页数量 |

### 3.3 文档详情

- 方法：`GET`
- 路径：`/api/documents/:id`
- 权限：`admin`、`maintainer`

## 4. 分类管理接口

### 4.1 获取分类树

- 方法：`GET`
- 路径：`/api/categories/tree`
- 权限：所有登录角色

### 4.2 新增分类

- 方法：`POST`
- 路径：`/api/categories`
- 权限：`admin`

请求体：

```json
{
  "parent_id": 1,
  "category_name": "模型调用示例",
  "category_code": "model-call-example",
  "sort_order": 10
}
```

### 4.3 修改分类

- 方法：`PUT`
- 路径：`/api/categories/:id`
- 权限：`admin`

### 4.4 删除分类

- 方法：`DELETE`
- 路径：`/api/categories/:id`
- 权限：`admin`

## 5. 检索服务接口

### 5.1 全文检索

- 方法：`POST`
- 路径：`/api/search/fts`
- 权限：所有登录角色

请求体：

```json
{
  "query_text": "鉴权失败",
  "category_id": 4,
  "page": 1,
  "page_size": 10
}
```

### 5.2 向量检索

- 方法：`POST`
- 路径：`/api/search/vector`
- 权限：所有登录角色

请求体与全文检索一致。

### 5.3 混合检索

- 方法：`POST`
- 路径：`/api/search/hybrid`
- 权限：所有登录角色

请求体：

```json
{
  "query_text": "接口签名校验失败怎么办",
  "category_id": null,
  "page": 1,
  "page_size": 10
}
```

成功返回：

```json
{
  "code": 200,
  "data": {
    "items": [
      {
        "chunk_id": 101,
        "document_id": 12,
        "title": "接口鉴权失败排查",
        "summary": "说明接口签名校验失败的常见原因与处理步骤",
        "category_name": "鉴权配置",
        "fts_score": 0.88,
        "vector_score": 0.71,
        "final_score": 0.812
      }
    ],
    "result_count": 1,
    "latency_ms": 420
  },
  "message": "检索成功"
}
```

## 6. 日志接口

### 6.1 检索日志列表

- 方法：`GET`
- 路径：`/api/logs/search`
- 权限：`admin`

查询参数：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| user_id | number | 否 | 执行人筛选 |
| search_mode | string | 否 | 检索模式筛选 |
| start_time | string | 否 | 开始时间 |
| end_time | string | 否 | 结束时间 |
| page | number | 否 | 页码 |
| page_size | number | 否 | 每页数量 |

## 7. 用户与权限接口

### 7.1 用户列表

- 方法：`GET`
- 路径：`/api/users`
- 权限：`admin`

### 7.2 创建用户

- 方法：`POST`
- 路径：`/api/users`
- 权限：`admin`

请求体：

```json
{
  "username": "maintainer01",
  "password": "123456",
  "display_name": "知识维护人员一号",
  "role_keys": ["maintainer"]
}
```

### 7.3 修改用户状态与角色

- 方法：`PUT`
- 路径：`/api/users/:id`
- 权限：`admin`

## 8. 错误语义约定

- 未登录：`message = "请先登录"`
- JWT 无效：`message = "登录状态无效，请重新登录"`
- 权限不足：`message = "当前账号无权执行该操作"`
- 文件格式不支持：`message = "仅支持上传 md、txt、pdf 格式文件"`
- 文档处理失败：`message = "文档处理失败，请检查内容后重试"`
- 检索失败：`message = "检索失败，请稍后重试"`
