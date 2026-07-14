# 系统后续扩展指南

本文说明如何在当前轻量级知识库系统基础上，继续接入生成式大模型，扩展为完整 RAG 智能问答系统。

## 当前系统边界

当前毕设阶段已经提供标准化检索接口：

- `POST /api/search/fts`：全文检索
- `POST /api/search/vector`：向量检索
- `POST /api/search/hybrid`：混合检索

推荐后续 AI 问答统一复用 `hybridSearch` 服务，不修改现有检索链路。检索返回结构已经包含片段 ID、标题、正文、来源文档、分类、来源位置和相关性得分，可直接作为大模型上下文。

## 推荐扩展方式

新增独立接口：

```text
POST /api/ai/answer
```

请求体：

```json
{
  "query_text": "灵境云 API 怎么调用？",
  "category_id": 2,
  "top_k": 5
}
```

响应体：

```json
{
  "code": 200,
  "data": {
    "answer": "根据已入库文档，调用灵境云 API 需要先准备鉴权信息...",
    "references": [
      {
        "chunk_id": 12,
        "document_title": "灵境云接口接入说明",
        "source_path": "接口调用 / 请求参数",
        "final_score": 0.91
      }
    ]
  },
  "message": "智能问答成功"
}
```

## 后端代码示例

新增 `backend/src/routes/ai.routes.js`：

```js
const express = require("express");
const { 身份认证中间件 } = require("../middlewares/auth.middleware");
const { 创建角色中间件 } = require("../middlewares/role.middleware");
const { answer } = require("../controllers/ai.controller");

const router = express.Router();

router.use(身份认证中间件);
router.post(
  "/answer",
  创建角色中间件(["admin", "maintainer", "consumer"]),
  answer,
);

module.exports = router;
```

新增 `backend/src/controllers/ai.controller.js`：

```js
const 检索服务 = require("../services/search.service");

async function 调用大模型({ queryText, contextText }) {
  // 可替换为豆包、通义千问、本地模型或其他 OpenAI 兼容接口。
  // 建议通过环境变量配置 API 地址、模型名和密钥。
  return `以下回答基于知识库检索结果生成：\n${contextText}\n\n用户问题：${queryText}`;
}

async function answer(req, res) {
  try {
    const { query_text: queryText, category_id: categoryId, top_k: topK = 5 } = req.body || {};

    if (!queryText || !String(queryText).trim()) {
      res.status(400).json({ code: 400, data: null, message: "问题不能为空" });
      return;
    }

    const 检索结果 = await 检索服务.hybridSearch({
      query_text: String(queryText).trim(),
      category_id: categoryId !== undefined ? Number(categoryId) : undefined,
      page: 1,
      page_size: Number(topK),
      user_id: req.user.id,
    });

    const 上下文文本 = 检索结果.list
      .map((片段, 索引) => {
        return `资料${索引 + 1}：${片段.document_title}\n来源：${片段.source_path || "未标注"}\n内容：${片段.chunk_text}`;
      })
      .join("\n\n");

    const answerText = await 调用大模型({
      queryText: String(queryText).trim(),
      contextText: 上下文文本,
    });

    res.json({
      code: 200,
      data: {
        answer: answerText,
        references: 检索结果.list.map((片段) => ({
          chunk_id: 片段.id,
          document_title: 片段.document_title,
          source_path: 片段.source_path,
          final_score: 片段.final_score,
        })),
      },
      message: "智能问答成功",
    });
  } catch (error) {
    res.status(500).json({
      code: 500,
      data: null,
      message: error.message || "智能问答失败",
    });
  }
}

module.exports = {
  answer,
};
```

然后在 `backend/src/index.js` 挂载：

```js
const aiRoutes = require("./routes/ai.routes");
app.use("/api/ai", aiRoutes);
```

## 提示词建议

后续接入真实大模型时，建议约束模型只基于检索片段回答：

```text
你是 AI 开放平台技术支持助手。请只根据给定资料回答用户问题。
如果资料不足，请明确说明“当前知识库未找到足够依据”。
回答中必须保留关键参数、接口名、错误码和来源文档。
```

## 配置建议

建议新增环境变量：

```text
LLM_API_BASE_URL=
LLM_API_KEY=
LLM_MODEL_NAME=
LLM_TIMEOUT_MS=30000
```

这些配置应只由新增 AI 生成模块读取，不影响现有检索、文档管理和日志功能。

## 验证步骤

1. 上传至少一份接口接入或鉴权配置文档。
2. 在智能检索页确认同一问题可以命中相关知识片段。
3. 调用 `POST /api/ai/answer`，检查回答是否引用检索片段。
4. 删除或修改知识片段后再次提问，确认回答依据随知识库更新。
5. 检查检索日志，确认 AI 问答前置检索仍被记录。
