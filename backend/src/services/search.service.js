const {
  获取数据库实例,
  查询多条,
  查询单条,
  执行语句,
} = require("../db/sqlite");
const { 加载向量扩展 } = require("../db/init-vec");
const { 初始化全文检索表 } = require("../db/init-fts");
const 检索日志模型 = require("../models/search-log.model");
const { 生成文本向量 } = require("../utils/embedding-generator");

const 全文检索权重 = 0.6;
const 向量检索权重 = 0.4;
const 默认候选数量 = 50;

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
       embedding FLOAT[512]
     )`,
  );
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

async function 确保检索向量索引已就绪() {
  const 数据库 = await 获取数据库实例();
  await 确保片段向量表存在(数据库);
  const 缺失向量片段列表 = await 查询缺失向量片段(数据库);

  for (const 片段 of 缺失向量片段列表) {
    const embedding = await 生成文本向量(
      `${片段.chunk_title || ""}\n${片段.chunk_text || ""}\n${片段.keyword_hint || ""}`.trim(),
    );
    await 写入片段向量(数据库, 片段.id, embedding);
  }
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
      bm25(knowledge_chunks_fts, 5.0, 1.0, 2.0) AS bm25_score
    FROM knowledge_chunks_fts
    INNER JOIN knowledge_chunks kc ON kc.id = knowledge_chunks_fts.chunk_id
    INNER JOIN documents d ON d.id = kc.document_id
    WHERE knowledge_chunks_fts MATCH ?
    ${SQL片段}
    ORDER BY bm25_score ASC, kc.updated_at DESC, kc.id DESC
    LIMIT ?`,
    [queryText, ...参数列表, 候选数量],
  );

  return 结果列表.map((结果项) => ({
    ...结果项,
    fts_raw_score: Number((1 / (1 + Math.max(结果项.bm25_score || 0, 0))).toFixed(6)),
  }));
}

async function 执行向量检索(queryText, categoryId, 候选数量 = 默认候选数量) {
  const 数据库 = await 获取数据库实例();
  await 确保检索向量索引已就绪();
  const queryEmbedding = await 生成文本向量(queryText);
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

      return {
        id: 结果项.id,
        document_id: 结果项.document_id,
        document_title: 结果项.document_title,
        category_id: 结果项.category_id,
        chunk_index: 结果项.chunk_index,
        chunk_title: 结果项.chunk_title,
        chunk_text: 结果项.chunk_text,
        keyword_hint: 结果项.keyword_hint,
        source_path: 结果项.source_path,
        vector_status: 结果项.vector_status,
        created_at: 结果项.created_at,
        updated_at: 结果项.updated_at,
        term_hit: termHit,
        fts_score: ftsScore,
        vector_score: vectorScore,
        final_score: finalScore,
      };
    })
    .sort((前项, 后项) => {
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

async function hybridSearch({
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

  await 保障检索基础设施();

  const 标准化关键词 = String(queryText).trim();
  const 开始时间 = Date.now();
  const 全文结果列表 = await 执行全文检索(标准化关键词, categoryId);
  const 向量结果列表 = await 执行向量检索(标准化关键词, categoryId);
  const 排序结果列表 = 合并候选结果(全文结果列表, 向量结果列表, 标准化关键词);
  const total = 排序结果列表.length;
  const offset = (当前页码 - 1) * 每页数量;
  const list = 排序结果列表.slice(offset, offset + 每页数量);
  const latencyMs = Date.now() - 开始时间;

  if (userId !== undefined) {
    await 检索日志模型.createSearchLog({
      user_id: userId,
      query_text: 标准化关键词,
      search_mode: "hybrid",
      category_id: categoryId ?? null,
      result_count: total,
      latency_ms: latencyMs,
      top_chunk_id: list[0]?.id ?? null,
    });
  }

  return {
    total,
    page: 当前页码,
    page_size: 每页数量,
    latency_ms: latencyMs,
    search_mode: "hybrid",
    list,
  };
}

module.exports = {
  hybridSearch,
  执行全文检索,
  执行向量检索,
  确保全文检索索引已就绪,
  确保检索向量索引已就绪,
};
