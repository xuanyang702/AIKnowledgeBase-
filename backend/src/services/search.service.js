const {
  获取数据库实例,
  查询多条,
  查询单条,
  执行语句,
} = require("../db/sqlite");
const { 加载向量扩展 } = require("../db/init-vec");
const { 初始化全文检索表 } = require("../db/init-fts");
const 检索日志模型 = require("../models/search-log.model");
const {
  生成文本向量,
  生成模拟向量,
  默认向量维度,
} = require("../utils/embedding-generator");

const 全文检索权重 = 0.6;
const 向量检索权重 = 0.4;
const 默认候选数量 = 50;
const 向量请求超时毫秒 = 3000;

function 带向量超时(执行函数, timeoutMs = 向量请求超时毫秒) {
  let 定时器;
  const 超时承诺 = new Promise((resolve, reject) => {
    定时器 = setTimeout(() => reject(new Error("向量模型响应超时，已自动使用全文检索")), timeoutMs);
  });

  return Promise.race([
    Promise.resolve().then(执行函数),
    超时承诺,
  ]).finally(() => clearTimeout(定时器));
}

function 生成检索向量(text) {
  if (process.env.AI_KB_ALLOW_MOCK_EMBEDDING === "true") {
    return Promise.resolve(生成模拟向量(text));
  }

  return 带向量超时(() => 生成文本向量(text));
}
const 平台定义列表 = [
  { key: "jdcloud-lingjing", label: "京东云灵境", aliases: ["京东灵境云", "京东云灵境", "灵境云", "灵境", "jdcloud", "lingjing"] },
  { key: "aliyun-bailian", label: "阿里云百炼", aliases: ["阿里云百炼", "百炼", "dashscope", "model studio", "bailian"] },
  { key: "baidu-qianfan", label: "百度千帆", aliases: ["百度千帆", "千帆", "qianfan"] },
  { key: "volcengine-ark", label: "火山方舟", aliases: ["火山方舟", "火山引擎方舟", "方舟", "ark", "volcengine ark"] },
  { key: "tencent-hunyuan", label: "腾讯混元", aliases: ["腾讯混元", "混元", "hunyuan"] },
  { key: "zhipu", label: "智谱 AI", aliases: ["智谱 ai", "智谱", "glm", "bigmodel"] },
  { key: "deepseek", label: "DeepSeek", aliases: ["deepseek"] },
  { key: "openai", label: "OpenAI", aliases: ["openai"], matchAliases: ["openai platform", "api.openai.com", "openai responses api"] },
  { key: "anthropic-claude", label: "Anthropic Claude", aliases: ["anthropic claude", "anthropic", "claude"] },
  { key: "google-gemini", label: "Google Gemini", aliases: ["google gemini", "gemini", "google ai studio"] },
  { key: "groq", label: "Groq", aliases: ["groq"] },
  { key: "mistral", label: "Mistral", aliases: ["mistral"] },
  { key: "cohere", label: "Cohere", aliases: ["cohere"] },
  { key: "moonshot-kimi", label: "Moonshot Kimi", aliases: ["moonshot kimi", "moonshot", "kimi"] },
  { key: "baichuan", label: "百川", aliases: ["百川", "baichuan"] },
  { key: "stepfun", label: "StepFun", aliases: ["stepfun", "阶跃星辰", "step"] },
];

function 校验分页参数(page, pageSize) {
  if (!Number.isInteger(page) || !Number.isInteger(pageSize) || page < 1 || pageSize < 1) {
    throw new Error("分页参数必须为大于 0 的整数");
  }
}

function 提取检索词(queryText) {
  return String(queryText || "")
    .trim()
    .toLowerCase()
    .split(/[\s,，。！？；：、/\\|()[\]{}"'`~!@#$%^&*+=<>?-]+/)
    .map((词项) => 词项.trim())
    .filter((词项) => 词项.length > 0);
}

function 构建全文检索候选查询(queryText) {
  const 原始文本 = String(queryText || "").trim();
  const 检索词列表 = 提取检索词(原始文本);
  const 去重词列表 = [...new Set(检索词列表)];
  const 高价值词列表 = 去重词列表.filter((词项) => {
    if (/[a-z0-9_-]{2,}/i.test(词项)) {
      return true;
    }

    return 词项.length >= 2;
  });

  const 扩展词列表 = [];
  for (const 词项 of 高价值词列表) {
    扩展词列表.push(词项);

    if (词项.includes("api")) {
      扩展词列表.push("接口");
      扩展词列表.push("调用");
    }

    if (词项.includes("调用")) {
      扩展词列表.push("api");
      扩展词列表.push("接口");
    }

    if (词项.includes("京东云")) {
      扩展词列表.push("京东");
      扩展词列表.push("云");
    }
  }

  // 中文平台名常常没有空格，按连续双字词扩展，避免“京东灵境云”无法命中“京东云灵境”。
  const 无空格查询 = 原始文本.toLowerCase().replace(/\s+/g, "");
  for (const 平台定义 of 平台定义列表) {
    const 别名列表 = [平台定义.label, ...(平台定义.aliases || [])];
    if (!别名列表.some((别名) => 无空格查询.includes(String(别名).toLowerCase().replace(/\s+/g, "")))) {
      continue;
    }

    for (const 别名 of 别名列表) {
      const 连续中文 = String(别名).replace(/[^\u4e00-\u9fa5]/g, "");
      if (连续中文.length < 2) continue;
      扩展词列表.push(连续中文);
      for (let 索引 = 0; 索引 < 连续中文.length - 1; 索引 += 1) {
        扩展词列表.push(连续中文.slice(索引, 索引 + 2));
      }
    }
  }

  const 最终词列表 = [...new Set(扩展词列表)].filter(Boolean);
  const MATCH查询 = 最终词列表.length > 0
    ? 最终词列表.map((词项) => `"${词项}"`).join(" OR ")
    : 原始文本;

  return {
    原始查询: 原始文本,
    MATCH查询,
  };
}

function 计算术语命中(queryText, 候选文本) {
  const 检索词列表 = 提取检索词(queryText).filter((词项) => 词项.length >= 2);
  const 标准化候选文本 = String(候选文本 || "").toLowerCase();
  return 检索词列表.some((词项) => 标准化候选文本.includes(词项));
}

function 归一化分数(score, maxScore) {
  if (!maxScore || maxScore <= 0) {
    return 0;
  }

  return Number((score / maxScore).toFixed(6));
}

function 识别查询平台(queryText) {
  const 标准化查询 = String(queryText || "").toLowerCase();
  if (!标准化查询) {
    return null;
  }

  const 命中列表 = [];

  for (const 平台定义 of 平台定义列表) {
    for (const 别名 of 平台定义.aliases) {
      const 标准化别名 = String(别名 || "").toLowerCase();
      if (!标准化别名) {
        continue;
      }

      const 位置 = 标准化查询.indexOf(标准化别名);
      if (位置 === -1) {
        continue;
      }

      命中列表.push({
        ...平台定义,
        matched_alias: 别名,
        matched_index: 位置,
        matched_length: 标准化别名.length,
      });
    }
  }

  if (命中列表.length === 0) {
    return null;
  }

  命中列表.sort((前项, 后项) => {
    if (前项.matched_index !== 后项.matched_index) {
      return 前项.matched_index - 后项.matched_index;
    }

    if (前项.matched_length !== 后项.matched_length) {
      return 后项.matched_length - 前项.matched_length;
    }

    return 0;
  });

  const 最佳命中 = 命中列表[0];
  return {
    key: 最佳命中.key,
    label: 最佳命中.label,
    matched_alias: 最佳命中.matched_alias,
    aliases: 最佳命中.aliases,
    matchAliases: 最佳命中.matchAliases || 最佳命中.aliases,
  };
}

function 判断候选平台命中(平台定义, 结果项) {
  if (!平台定义) {
    return false;
  }

  const 候选文本 = [
    结果项.document_title,
    结果项.chunk_title,
    结果项.chunk_text,
    结果项.keyword_hint,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (!候选文本) {
    return false;
  }

  const 匹配别名列表 = 平台定义.matchAliases || 平台定义.aliases || [];
  return 匹配别名列表.some((别名) => 候选文本.includes(String(别名).toLowerCase()));
}

function 判断标题平台命中(queryText, 结果项) {
  const 标题 = String(结果项.document_title || "")
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "");
  if (!标题) {
    return false;
  }

  const 停用词 = new Set(["api", "open", "platform", "cloud", "ai", "rest", "http"]);
  return 提取检索词(queryText)
    .map((词项) => 词项.replace(/[^a-z0-9\u4e00-\u9fa5]+/g, ""))
    .filter((词项) => 词项.length >= 3 && !停用词.has(词项))
    .some((词项) => 标题.includes(词项));
}

function 构建分类筛选SQL(categoryId, 表别名 = "kc") {
  if (categoryId === undefined) {
    return {
      SQL片段: "",
      参数列表: [],
    };
  }

  return {
    SQL片段: `AND ${表别名}.category_id = ?`,
    参数列表: [categoryId],
  };
}

async function 确保向量扩展已加载(数据库) {
  if (!数据库.__向量扩展已加载) {
    await 加载向量扩展(数据库);
    数据库.__向量扩展已加载 = true;
  }
}

async function 确保片段向量表存在(数据库) {
  await 确保向量扩展已加载(数据库);
  await 执行语句(
    数据库,
    `CREATE VIRTUAL TABLE IF NOT EXISTS knowledge_chunk_vectors
     USING vec0(
       chunk_id INTEGER PRIMARY KEY,
       embedding FLOAT[${默认向量维度}]
     )`,
  );
}

async function 删除片段向量表(数据库) {
  await 执行语句(数据库, "DROP TABLE IF EXISTS knowledge_chunk_vectors");
}

async function 确保全文检索表存在(数据库) {
  await 初始化全文检索表(数据库);
}

async function 查询缺失全文索引片段(数据库) {
  return 查询多条(
    数据库,
    `SELECT
      kc.id,
      kc.chunk_title,
      kc.chunk_text,
      kc.keyword_hint
    FROM knowledge_chunks kc
    LEFT JOIN knowledge_chunks_fts fts ON fts.chunk_id = kc.id
    WHERE fts.chunk_id IS NULL
    ORDER BY kc.id ASC`,
  );
}

async function 写入全文索引(数据库, 片段) {
  await 执行语句(
    数据库,
    `INSERT INTO knowledge_chunks_fts (
      rowid,
      chunk_id,
      chunk_title,
      chunk_text,
      keyword_hint
    ) VALUES (?, ?, ?, ?, ?)`,
    [
      片段.id,
      片段.id,
      片段.chunk_title ?? null,
      片段.chunk_text,
      片段.keyword_hint ?? null,
    ],
  );
}

async function 查询缺失向量片段(数据库) {
  return 查询多条(
    数据库,
    `SELECT
      kc.id,
      kc.chunk_title,
      kc.chunk_text,
      kc.keyword_hint
    FROM knowledge_chunks kc
    LEFT JOIN knowledge_chunk_vectors kv ON kv.chunk_id = kc.id
    WHERE kv.chunk_id IS NULL
    ORDER BY kc.id ASC`,
  );
}

async function 写入片段向量(数据库, chunkId, embedding) {
  await 执行语句(
    数据库,
    "INSERT OR REPLACE INTO knowledge_chunk_vectors (chunk_id, embedding) VALUES (?, vec_f32(?))",
    [chunkId, JSON.stringify(embedding)],
  );
}

async function 重建全部片段向量索引(数据库) {
  await 删除片段向量表(数据库);
  await 确保片段向量表存在(数据库);

  const 全部片段列表 = await 查询多条(
    数据库,
    `SELECT
      id,
      chunk_title,
      chunk_text,
      keyword_hint
    FROM knowledge_chunks
    ORDER BY id ASC`,
  );

  for (const 片段 of 全部片段列表) {
    const embedding = await 生成检索向量(
      `${片段.chunk_title || ""}\n${片段.chunk_text || ""}\n${片段.keyword_hint || ""}`.trim(),
    );
    await 写入片段向量(数据库, 片段.id, embedding);
  }
}

async function 确保检索向量索引已就绪() {
  const 使用模拟向量 = process.env.AI_KB_ALLOW_MOCK_EMBEDDING === "true";

  if (process.env.AI_KB_ENABLE_VECTOR_SEARCH === "false" && !使用模拟向量) {
    return false;
  }

  const 数据库 = await 获取数据库实例();
  await 确保片段向量表存在(数据库);
  const 缺失向量片段列表 = await 查询缺失向量片段(数据库);

  // 不在用户检索请求中同步生成整库向量，避免首次检索被数百次模型启动阻塞。
  // 向量索引可通过离线导入或显式开启在线构建后补齐。
  const 允许在线构建 = process.env.AI_KB_BUILD_VECTORS_ON_SEARCH === "true"
    || 使用模拟向量;

  if (缺失向量片段列表.length > 0 && !允许在线构建) {
    return false;
  }

  for (const 片段 of 缺失向量片段列表) {
    const embedding = await 生成检索向量(
      `${片段.chunk_title || ""}\n${片段.chunk_text || ""}\n${片段.keyword_hint || ""}`.trim(),
    );
    await 写入片段向量(数据库, 片段.id, embedding);
  }

  return true;
}

async function 确保全文检索索引已就绪() {
  const 数据库 = await 获取数据库实例();
  await 确保全文检索表存在(数据库);
  const 缺失全文索引片段列表 = await 查询缺失全文索引片段(数据库);

  for (const 片段 of 缺失全文索引片段列表) {
    await 写入全文索引(数据库, 片段);
  }
}

async function 执行全文检索(queryText, categoryId, 候选数量 = 默认候选数量) {
  const 数据库 = await 获取数据库实例();
  const { SQL片段, 参数列表 } = 构建分类筛选SQL(categoryId, "kc");
  const { 原始查询, MATCH查询 } = 构建全文检索候选查询(queryText);
  const 文档标题匹配 = `%${原始查询}%`;

  const 结果列表 = await 查询多条(
    数据库,
    `SELECT
      kc.id,
      kc.document_id,
      kc.category_id,
      kc.chunk_index,
      kc.chunk_title,
      kc.chunk_text,
      kc.keyword_hint,
      kc.source_path,
      kc.vector_status,
      kc.created_at,
      kc.updated_at,
      d.title AS document_title,
      d.source_url,
      d.source_status,
      d.verification_status,
      d.corpus_tier,
      bm25(knowledge_chunks_fts, 5.0, 1.0, 2.0) AS bm25_score
    FROM knowledge_chunks_fts
    INNER JOIN knowledge_chunks kc ON kc.id = knowledge_chunks_fts.chunk_id
    INNER JOIN documents d ON d.id = kc.document_id
    WHERE (
      kc.id IN (
        SELECT chunk_id
        FROM knowledge_chunks_fts
        WHERE knowledge_chunks_fts MATCH ?
      )
      OR d.title LIKE ?
      OR d.source_url LIKE ?
    )
    ${SQL片段}
    ORDER BY bm25_score ASC, kc.updated_at DESC, kc.id DESC
    LIMIT ?`,
    [MATCH查询, 文档标题匹配, 文档标题匹配, ...参数列表, 候选数量],
  );

  return 结果列表.map((结果项) => ({
    ...结果项,
    fts_raw_score: Number((1 / (1 + Math.max(结果项.bm25_score || 0, 0))).toFixed(6)),
  }));
}

async function 执行向量检索(queryText, categoryId, 候选数量 = 默认候选数量) {
  const 数据库 = await 获取数据库实例();
  const 向量索引已就绪 = await 确保检索向量索引已就绪();

  if (!向量索引已就绪) {
    return [];
  }

  const queryEmbedding = await 生成检索向量(queryText);
  const { SQL片段, 参数列表 } = 构建分类筛选SQL(categoryId, "kc");

  const 结果列表 = await 查询多条(
    数据库,
    `SELECT
      kc.id,
      kc.document_id,
      kc.category_id,
      kc.chunk_index,
      kc.chunk_title,
      kc.chunk_text,
      kc.keyword_hint,
      kc.source_path,
      kc.vector_status,
      kc.created_at,
      kc.updated_at,
      d.title AS document_title,
      d.source_url,
      d.source_status,
      d.verification_status,
      d.corpus_tier,
      kv.distance
    FROM knowledge_chunk_vectors kv
    INNER JOIN knowledge_chunks kc ON kc.id = kv.chunk_id
    INNER JOIN documents d ON d.id = kc.document_id
    WHERE kv.embedding MATCH ?
      AND k = ?
      ${SQL片段}
    ORDER BY kv.distance ASC`,
    [JSON.stringify(queryEmbedding), 候选数量, ...参数列表],
  );

  return 结果列表.map((结果项) => ({
    ...结果项,
    vector_raw_score: Number((1 / (1 + Math.max(结果项.distance || 0, 0))).toFixed(6)),
  }));
}

function 合并候选结果(fts结果列表, 向量结果列表, queryText) {
  const 合并映射 = new Map();
  const 查询平台 = 识别查询平台(queryText);

  for (const 结果项 of fts结果列表) {
    合并映射.set(结果项.id, {
      ...结果项,
      fts_raw_score: 结果项.fts_raw_score || 0,
      vector_raw_score: 0,
    });
  }

  for (const 结果项 of 向量结果列表) {
    if (合并映射.has(结果项.id)) {
      合并映射.set(结果项.id, {
        ...合并映射.get(结果项.id),
        vector_raw_score: 结果项.vector_raw_score || 0,
      });
      continue;
    }

    合并映射.set(结果项.id, {
      ...结果项,
      fts_raw_score: 0,
      vector_raw_score: 结果项.vector_raw_score || 0,
    });
  }

  const 候选列表 = [...合并映射.values()];
  const 最大全文分数 = Math.max(...候选列表.map((结果项) => 结果项.fts_raw_score), 0);
  const 最大向量分数 = Math.max(...候选列表.map((结果项) => 结果项.vector_raw_score), 0);

  return 候选列表
    .map((结果项) => {
      const termHit = 计算术语命中(
        queryText,
        `${结果项.chunk_title || ""} ${结果项.chunk_text || ""} ${结果项.keyword_hint || ""}`,
      );
      const ftsScore = 归一化分数(结果项.fts_raw_score, 最大全文分数);
      const vectorScore = 归一化分数(结果项.vector_raw_score, 最大向量分数);
      const finalScore = Number(
        (ftsScore * 全文检索权重 + vectorScore * 向量检索权重).toFixed(6),
      );
      const platformMatch =
        判断候选平台命中(查询平台, 结果项) ||
        (!查询平台 && 判断标题平台命中(queryText, 结果项));

      return {
        id: 结果项.id,
        document_id: 结果项.document_id,
        document_title: 结果项.document_title,
        source_url: 结果项.source_url,
        source_status: 结果项.source_status,
        verification_status: 结果项.verification_status,
        corpus_tier: 结果项.corpus_tier,
        category_id: 结果项.category_id,
        chunk_index: 结果项.chunk_index,
        chunk_title: 结果项.chunk_title,
        chunk_text: 结果项.chunk_text,
        keyword_hint: 结果项.keyword_hint,
        source_path: 结果项.source_path,
        vector_status: 结果项.vector_status,
        created_at: 结果项.created_at,
        updated_at: 结果项.updated_at,
        platform_match: platformMatch,
        matched_platform_key: platformMatch ? 查询平台?.key || "document-title" : null,
        term_hit: termHit,
        fts_score: ftsScore,
        vector_score: vectorScore,
        final_score: finalScore,
      };
    })
    .sort((前项, 后项) => {
      if (前项.platform_match !== 后项.platform_match) {
        return 前项.platform_match ? -1 : 1;
      }

      if (前项.term_hit !== 后项.term_hit) {
        return 前项.term_hit ? -1 : 1;
      }

      if (前项.final_score !== 后项.final_score) {
        return 后项.final_score - 前项.final_score;
      }

      return new Date(后项.updated_at).getTime() - new Date(前项.updated_at).getTime();
    });
}

async function 保障检索基础设施() {
  const 数据库 = await 获取数据库实例();
  await 确保全文检索索引已就绪();
  await 确保检索向量索引已就绪();
}

async function 记录检索日志({
  userId,
  queryText,
  searchMode,
  categoryId,
  total,
  latencyMs,
  topChunkId,
}) {
  if (userId === undefined) {
    return null;
  }

  const 数据库 = await 获取数据库实例();
  const 用户 = await 查询单条(
    数据库,
    "SELECT id FROM users WHERE id = ?",
    [userId],
  );

  if (!用户) {
    return null;
  }

  const 分类 = categoryId === undefined || categoryId === null
    ? null
    : await 查询单条(
        数据库,
        "SELECT id FROM categories WHERE id = ?",
        [categoryId],
      );
  const 片段 = topChunkId === undefined || topChunkId === null
    ? null
    : await 查询单条(
        数据库,
        "SELECT id FROM knowledge_chunks WHERE id = ?",
        [topChunkId],
      );

  try {
    return await 检索日志模型.createSearchLog({
      user_id: 用户.id,
      query_text: queryText,
      search_mode: searchMode,
      category_id: 分类?.id ?? null,
      result_count: total,
      latency_ms: latencyMs,
      top_chunk_id: 片段?.id ?? null,
    });
  } catch (error) {
    console.warn(`检索日志写入失败，不影响检索结果：${error.message}`);
    return null;
  }
}

function 截取说明文本(text, maxLength = 88) {
  const 标准化文本 = String(text || "").replace(/\s+/g, " ").trim();
  if (!标准化文本) {
    return "";
  }

  if (标准化文本.length <= maxLength) {
    return 标准化文本;
  }

  return `${标准化文本.slice(0, maxLength)}...`;
}

function 推断平台提示(queryText, list) {
  const 查询平台 = 识别查询平台(queryText);
  if (查询平台) {
    return 查询平台.label;
  }

  const 合并文本 = [
    queryText,
    ...list.flatMap((结果项) => [
      结果项.document_title,
      结果项.chunk_title,
      结果项.chunk_text,
      结果项.keyword_hint,
    ]),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (合并文本.includes("京东") || 合并文本.includes("灵境") || 合并文本.includes("jdcloud")) {
    return "京东云灵境";
  }

  if (合并文本.includes("阿里") || 合并文本.includes("百炼") || 合并文本.includes("dashscope")) {
    return "阿里云百炼";
  }

  if (合并文本.includes("百度") || 合并文本.includes("千帆")) {
    return "百度千帆";
  }

  if (合并文本.includes("腾讯") || 合并文本.includes("混元")) {
    return "腾讯混元";
  }

  if (合并文本.includes("火山") || 合并文本.includes("方舟") || 合并文本.includes("豆包")) {
    return "火山方舟";
  }

  return "通用平台";
}

function 是原始响应示例(文本) {
  return /```(?:json)?|"(?:requestId|appId|taskResults|finishedTime|errorParamName)"\s*:|\b(?:taskResults|finishedTime)\s*:/i.test(
    String(文本 || ""),
  );
}

function 是代码或结构化示例(文本) {
  const 内容 = String(文本 || "");
  return 是原始响应示例(内容)
    || /```|\b(?:public\s+class|class\s+\w+|curl\s+-|import\s+\w+|const\s+\w+|function\s+\w+)\b|\.builder\s*\(|\b(?:GET|POST)\s+https?:\/\/|;\s*(?:\/\/|\w)/i.test(内容);
}

function 是Markdown表格(文本) {
  return /(^|\n)\s*\|?.+\|.+\|?\s*\n\s*\|?\s*:?-{3,}:?\s*\|\s*:?-{3,}:?/m.test(String(文本 || ""));
}

function 清理引导文字(文本) {
  return String(文本 || "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[*_`~]/g, "")
    .replace(/\|/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function 生成初学者说明(结果项, 分组) {
  const 文本 = String(结果项.chunk_text || "").trim();
  const 标题 = 清理引导文字(结果项.chunk_title);

  if (是Markdown表格(文本)) {
    const 重点说明 = {
      preparation: "账号、服务权限和可用模型",
      authentication: "API Key、Token、Authorization 请求头和密钥有效期",
      call_steps: "请求地址、请求头、请求参数和必填字段",
      result_query: "任务 ID、任务状态、结果内容和错误信息",
      common_errors: "错误码、错误原因、处理建议和重试条件",
    };
    return `请阅读“${标题 || "字段说明"}”表格，重点查看${重点说明[分组] || "字段名称、类型和使用说明"}。表格中的“类型”表示数据格式，“说明”表示这个字段什么时候使用。`;
  }

  if (文本 && !是代码或结构化示例(`${标题} ${文本}`)) {
    return 清理引导文字(截取说明文本(文本));
  }

  const 重点说明 = {
    preparation: "账号、服务权限和可用模型",
    authentication: "API Key、Token 或 Authorization 请求头",
    call_steps: "请求地址、请求头、请求参数和调用方式",
    result_query: "返回的任务 ID、查询接口和任务状态",
    common_errors: "错误码、错误信息、权限和密钥有效期",
  };
  const 重点 = 重点说明[分组] || "请求参数和返回结果";
  return `请阅读“${标题 || "相关接口说明"}”章节，重点查看${重点}。`;
}

function 选择引导首条结果(list) {
  return [...list].sort((left, right) => {
    const 评分 = (item) => {
      const title = String(item.chunk_title || "");
      const text = String(item.chunk_text || "");
      let score = 0;
      if (/准备|开通|鉴权|认证|调用|接口|流程|快速开始|请求/i.test(title)) score += 8;
      if (/apikey|authorization|bearer|endpoint|curl|请求头|请求地址/i.test(text)) score += 4;
      if (是代码或结构化示例(`${title} ${text}`)) score -= 10;
      return score;
    };
    return 评分(right) - 评分(left);
  })[0] || list[0];
}

function 去重追加(列表, 文本, 结果项, 分组) {
  const 内容 = 清理引导文字(结果项 ? 生成初学者说明(结果项, 分组) : 截取说明文本(文本));
  if (!内容) {
    return;
  }

  if (!列表.includes(内容)) {
    列表.push(内容);
  }
}

function 创建来源项(结果项) {
  return {
    id: 结果项.id,
    document_title: 清理引导文字(结果项.document_title || "未知文档"),
    chunk_title: 清理引导文字(结果项.chunk_title || "未命名片段"),
    source_path: 清理引导文字(结果项.source_path || "未知位置"),
    source_url: 结果项.source_url || null,
  };
}

function 去重追加来源(列表, 结果项) {
  const 来源项 = 创建来源项(结果项);
  const 来源键 = [来源项.document_title, 来源项.chunk_title, 来源项.source_path, 来源项.source_url || ""].join("|");
  if (!列表.some((已有项) => [已有项.document_title, 已有项.chunk_title, 已有项.source_path, 已有项.source_url || ""].join("|") === 来源键)) {
    列表.push(来源项);
  }
}

const 默认核心说明 = "这组文档建议按“准备账号和权限 → 配置密钥 → 提交调用请求 → 查询结果 → 排查错误”的顺序阅读。代码和 JSON 示例只用于最后核对，不需要一开始逐字段理解。";

function 生成核心说明(结果项) {
  const 原文 = 清理引导文字(截取说明文本(结果项?.chunk_text));

  if (!原文) {
    return 默认核心说明;
  }

  const 说明 = 生成初学者说明(结果项, "common_errors");

  // 命中的是可读说明时，核心回答直接用这段原文，不用和文档无关的兜底句。
  if (说明 === 原文) {
    return 说明;
  }

  return 默认核心说明;
}

function 构建步骤化引导(queryText, list) {
  if (!Array.isArray(list) || list.length === 0) {
    return undefined;
  }

  const 首条结果 = 选择引导首条结果(list);
  const 合并正文 = list
    .map((结果项) => [结果项.chunk_title, 结果项.chunk_text, 结果项.keyword_hint].filter(Boolean).join(" "))
    .join(" ");
  const 步骤列表 = [];
  const 准备事项 = [];
  const 鉴权说明 = [];
  const 调用步骤 = [];
  const 结果查询 = [];
  const 常见错误 = [];
  const 引用来源 = {
    preparation: [],
    authentication: [],
    call_steps: [],
    result_query: [],
    common_errors: [],
  };

  for (const 结果项 of list) {
    const 文本 = [结果项.chunk_title, 结果项.chunk_text, 结果项.keyword_hint]
      .filter(Boolean)
      .join(" ");

    if (/准备|开通|申请|权限|前提|账号/i.test(文本)) {
      去重追加(准备事项, null, 结果项, "preparation");
      去重追加来源(引用来源.preparation, 结果项);
    }

    if (/apikey|api key|appkey|token|authorization|bearer|鉴权|令牌/i.test(文本)) {
      去重追加(鉴权说明, null, 结果项, "authentication");
      去重追加来源(引用来源.authentication, 结果项);
    }

    if (/调用|接口|submit|request|header|参数|请求头|异步任务|task/i.test(文本)) {
      去重追加(调用步骤, null, 结果项, "call_steps");
      去重追加来源(引用来源.call_steps, 结果项);
    }

    if (/查询|结果|状态|gentaskid|轮询/i.test(文本)) {
      去重追加(结果查询, null, 结果项, "result_query");
      去重追加来源(引用来源.result_query, 结果项);
    }

    if (/错误|失败|401|403|404|过期|无权限|权限不足/i.test(文本)) {
      去重追加(常见错误, null, 结果项, "common_errors");
      去重追加来源(引用来源.common_errors, 结果项);
    }
  }

  if (/apikey|api key|appkey|token|authorization|鉴权|令牌/i.test(合并正文)) {
    步骤列表.push("先确认平台密钥、令牌或鉴权配置是否已正确准备。");
  }

  if (/submit|task|接口|调用|请求头|header|bearer/i.test(合并正文)) {
    步骤列表.push("根据命中文档核对请求地址、请求头和调用接口名称。");
  }

  if (/查询|结果|异步|轮询|任务/i.test(合并正文)) {
    步骤列表.push("若接口为异步任务模式，需要在提交后继续查询任务状态或结果。");
  }

  if (/错误|失败|401|403|过期|权限/i.test(合并正文)) {
    步骤列表.push("若仍然报错，应优先检查错误码、权限配置以及令牌是否过期。");
  }

  if (步骤列表.length === 0) {
    步骤列表.push("请优先阅读命中的文档片段，并按其中给出的调用说明逐步执行。");
  }

  if (准备事项.length === 0) {
    准备事项.push("先确认平台账号、访问权限以及相关接口能力是否已开通。");
  }

  if (鉴权说明.length === 0) {
    鉴权说明.push("优先核对密钥、令牌或 Authorization 请求头是否配置正确。");
  }

  if (调用步骤.length === 0) {
    调用步骤.push("根据命中的文档片段核对请求地址、调用接口和必要参数。");
  }

  if (结果查询.length === 0) {
    结果查询.push("若文档未明确说明同步返回结果，通常应进一步核对是否需要查询任务状态。");
  }

  if (常见错误.length === 0) {
    常见错误.push("若调用失败，应优先检查错误码、权限配置和鉴权信息。");
  }

  return {
    title: `问题引导：${queryText}`,
    platform_hint: 推断平台提示(queryText, list),
    core_answer: 生成核心说明(首条结果),
    reference_document: 首条结果.document_title || "未知文档",
    preparation: 准备事项,
    authentication: 鉴权说明,
    call_steps: 调用步骤,
    result_query: 结果查询,
    common_errors: 常见错误,
    references: 引用来源,
    steps: 步骤列表,
  };
}

function 排序全文结果(queryText, results) {
  const 查询 = String(queryText || "").toLowerCase();
  const 是否错误查询 = /错误|失败|响应|状态码|error|401|403|404/i.test(查询);
  return [...results].sort((left, right) => {
    const 评分 = (item) => {
      const title = String(item.chunk_title || "").toLowerCase();
      const text = String(item.chunk_text || "").toLowerCase();
      let score = Number(item.fts_raw_score || 0);
      if (/准备|开通|鉴权|认证|调用|接口|流程|请求|参数|快速开始|quickstart/i.test(title)) score += 10;
      if (/apikey|authorization|bearer|endpoint|curl|请求头|请求地址|submit|gentaskid/i.test(text)) score += 5;
      if (!是否错误查询 && /成功响应|失败响应|taskresults|finishedtime|errmsg|result:/i.test(title + text)) score -= 8;
      return score;
    };
    return 评分(right) - 评分(left);
  });
}

function 规范化受众模式(audienceMode) {
  return audienceMode === "technical" ? "technical" : "beginner";
}

async function ftsSearch({
  query_text: queryText,
  category_id: categoryId,
  audience_mode: audienceMode = "beginner",
  page = 1,
  page_size: pageSize = 10,
  user_id: userId,
}) {
  if (!queryText || !String(queryText).trim()) {
    throw new Error("检索关键词不能为空");
  }

  const 当前页码 = Number(page);
  const 每页数量 = Number(pageSize);
  校验分页参数(当前页码, 每页数量);

  await 确保全文检索索引已就绪();

  const 标准化关键词 = String(queryText).trim();
  const 开始时间 = Date.now();
  const 全文结果列表 = 排序全文结果(标准化关键词, await 执行全文检索(标准化关键词, categoryId));
  const total = 全文结果列表.length;
  const offset = (当前页码 - 1) * 每页数量;
  const list = 全文结果列表
    .map((结果项) => ({
      id: 结果项.id,
      document_id: 结果项.document_id,
      document_title: 结果项.document_title,
      source_url: 结果项.source_url,
      source_status: 结果项.source_status,
      verification_status: 结果项.verification_status,
      corpus_tier: 结果项.corpus_tier,
      category_id: 结果项.category_id,
      chunk_index: 结果项.chunk_index,
      chunk_title: 结果项.chunk_title,
      chunk_text: 结果项.chunk_text,
      keyword_hint: 结果项.keyword_hint,
      source_path: 结果项.source_path,
      vector_status: 结果项.vector_status,
      created_at: 结果项.created_at,
      updated_at: 结果项.updated_at,
      term_hit: 计算术语命中(
        标准化关键词,
        `${结果项.chunk_title || ""} ${结果项.chunk_text || ""} ${结果项.keyword_hint || ""}`,
      ),
      fts_score: 结果项.fts_raw_score,
      vector_score: 0,
      final_score: 结果项.fts_raw_score,
    }))
    .slice(offset, offset + 每页数量);
  const latencyMs = Date.now() - 开始时间;

  await 记录检索日志({
    userId,
    queryText: 标准化关键词,
    searchMode: "fts",
    categoryId,
    total,
    latencyMs,
    topChunkId: list[0]?.id,
  });

  return {
    total,
    page: 当前页码,
    page_size: 每页数量,
    latency_ms: latencyMs,
    search_mode: "fts",
    audience_mode: 规范化受众模式(audienceMode),
    guide: 规范化受众模式(audienceMode) === "beginner"
      ? 构建步骤化引导(标准化关键词, list)
      : undefined,
    list,
  };
}

async function vectorSearch({
  query_text: queryText,
  category_id: categoryId,
  page = 1,
  page_size: pageSize = 10,
  user_id: userId,
}) {
  if (!queryText || !String(queryText).trim()) {
    throw new Error("检索关键词不能为空");
  }

  const 当前页码 = Number(page);
  const 每页数量 = Number(pageSize);
  校验分页参数(当前页码, 每页数量);

  const 标准化关键词 = String(queryText).trim();
  const 开始时间 = Date.now();
  let 向量结果列表;

  try {
    await 确保检索向量索引已就绪();
    向量结果列表 = await 执行向量检索(标准化关键词, categoryId);
  } catch (error) {
    const 数据库 = await 获取数据库实例();
    await 重建全部片段向量索引(数据库);
    向量结果列表 = await 执行向量检索(标准化关键词, categoryId);
  }

  const total = 向量结果列表.length;
  const offset = (当前页码 - 1) * 每页数量;
  const list = 向量结果列表
    .map((结果项) => ({
      id: 结果项.id,
      document_id: 结果项.document_id,
      document_title: 结果项.document_title,
      source_url: 结果项.source_url,
      source_status: 结果项.source_status,
      verification_status: 结果项.verification_status,
      corpus_tier: 结果项.corpus_tier,
      category_id: 结果项.category_id,
      chunk_index: 结果项.chunk_index,
      chunk_title: 结果项.chunk_title,
      chunk_text: 结果项.chunk_text,
      keyword_hint: 结果项.keyword_hint,
      source_path: 结果项.source_path,
      vector_status: 结果项.vector_status,
      created_at: 结果项.created_at,
      updated_at: 结果项.updated_at,
      term_hit: 计算术语命中(
        标准化关键词,
        `${结果项.chunk_title || ""} ${结果项.chunk_text || ""} ${结果项.keyword_hint || ""}`,
      ),
      fts_score: 0,
      vector_score: 结果项.vector_raw_score,
      final_score: 结果项.vector_raw_score,
    }))
    .slice(offset, offset + 每页数量);
  const latencyMs = Date.now() - 开始时间;

  await 记录检索日志({
    userId,
    queryText: 标准化关键词,
    searchMode: "vector",
    categoryId,
    total,
    latencyMs,
    topChunkId: list[0]?.id,
  });

  return {
    total,
    page: 当前页码,
    page_size: 每页数量,
    latency_ms: latencyMs,
    search_mode: "vector",
    list,
  };
}

async function hybridSearch({
  query_text: queryText,
  category_id: categoryId,
  audience_mode: audienceMode = "beginner",
  page = 1,
  page_size: pageSize = 10,
  user_id: userId,
}) {
  if (!queryText || !String(queryText).trim()) {
    throw new Error("检索关键词不能为空");
  }

  const 当前页码 = Number(page);
  const 每页数量 = Number(pageSize);
  校验分页参数(当前页码, 每页数量);

  await 确保全文检索索引已就绪();

  const 标准化关键词 = String(queryText).trim();
  const 开始时间 = Date.now();
  const 全文结果列表 = await 执行全文检索(标准化关键词, categoryId);
  let 向量结果列表 = [];

  try {
    await 确保检索向量索引已就绪();
    向量结果列表 = await 执行向量检索(标准化关键词, categoryId);
  } catch (error) {
    向量结果列表 = [];
  }

  const 排序结果列表 = 合并候选结果(全文结果列表, 向量结果列表, 标准化关键词);
  const total = 排序结果列表.length;
  const offset = (当前页码 - 1) * 每页数量;
  const list = 排序结果列表.slice(offset, offset + 每页数量);
  const latencyMs = Date.now() - 开始时间;

  await 记录检索日志({
    userId,
    queryText: 标准化关键词,
    searchMode: "hybrid",
    categoryId,
    total,
    latencyMs,
    topChunkId: list[0]?.id,
  });

  return {
    total,
    page: 当前页码,
    page_size: 每页数量,
    latency_ms: latencyMs,
    search_mode: "hybrid",
    audience_mode: 规范化受众模式(audienceMode),
    guide: 规范化受众模式(audienceMode) === "beginner"
      ? 构建步骤化引导(标准化关键词, list)
      : undefined,
    list,
  };
}

module.exports = {
  ftsSearch,
  vectorSearch,
  hybridSearch,
  执行全文检索,
  执行向量检索,
  确保全文检索索引已就绪,
  确保检索向量索引已就绪,
  构建步骤化引导,
  生成初学者说明,
  选择引导首条结果,
  规范化受众模式,
  构建全文检索候选查询,
  带向量超时,
};
