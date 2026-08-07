# 真实 BGE 向量模型运行证据

## 环境

- 模型：`BAAI/bge-large-zh-v1.5`
- 模型运行库：`sentence-transformers 5.7.0`
- 推理框架：`torch 2.13.0`
- 向量维度：1024
- 数据库：SQLite + sqlite-vec
- 运行日期：2026-08-07

## 模型输出验证

输入：`京东灵境云怎么调用`

实测输出：1024 维，向量范数约 `1.00000009`，模型加载成功。

## 批量建索引

执行命令：

```bash
cd backend
node scripts/build-real-vectors.js --dry-run
node scripts/build-real-vectors.js
```

预检结果：

```json
{"mode":"dry-run","model":"BAAI/bge-large-zh-v1.5","dimension":1024,"chunk_count":355}
```

真实构建结果：

```json
{"mode":"real-model","model":"BAAI/bge-large-zh-v1.5","dimension":1024,"chunk_count":355,"vector_count":355}
```

## 索引一致性

`node scripts/corpus-report.js` 实测结果：

```json
{
  "documents": {"total": 2, "processed": 2, "verified": 2, "candidate": 0},
  "chunks": {"total": 355, "verified": 355, "candidate": 0},
  "indexes": {"fts": 355, "vector": 355},
  "index_consistency": {
    "fts": {"missing": [], "extra": []},
    "vector": {"missing": [], "extra": []},
    "consistent": true
  }
}
```

## 在线检索

服务启动时预热模型，后续请求复用常驻模型进程。查询词为：`京东灵境云怎么调用`。

| 接口 | HTTP状态 | 候选数 | 页面返回 | 单次耗时 | 首条结果 |
|---|---:|---:|---:|---:|---|
| `/api/search/vector` | 200 | 50 | 5 | 约1013 ms | 京东灵境云 API 官方调用文档 |
| `/api/search/hybrid` | 200 | 79 | 5 | 约142 ms | 京东灵境云 API 官方调用文档 |

混合检索的候选经过平台别名和术语重排后回到京东灵境云文档，页面再通过规则抽取接口名、参数和响应字段，填入初学者教程模板。上述证据证明真实BGE模型已经参与向量建库和在线检索，但不等同于完成了大规模人工标注的语义质量评测。
