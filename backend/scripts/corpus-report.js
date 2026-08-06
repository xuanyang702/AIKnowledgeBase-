#!/usr/bin/env node

const { 初始化数据库 } = require("../src/db/init");
const {
  获取数据库实例,
  查询多条,
  关闭数据库实例,
} = require("../src/db/sqlite");
const { 汇总语料统计, 校验索引一致性 } = require("../src/utils/corpus-stats");

async function 读取向量索引(数据库) {
  try {
    return await 查询多条(数据库, "SELECT chunk_id FROM knowledge_chunk_vectors");
  } catch (error) {
    if (String(error.message).includes("no such table")) {
      return [];
    }
    throw error;
  }
}

async function 主程序() {
  await 初始化数据库();
  const 数据库 = await 获取数据库实例();
  const 文档列表 = await 查询多条(
    数据库,
    "SELECT corpus_tier, process_status FROM documents ORDER BY id",
  );
  const 片段列表 = await 查询多条(
    数据库,
    `SELECT kc.id, d.corpus_tier
     FROM knowledge_chunks kc
     INNER JOIN documents d ON d.id = kc.document_id
     ORDER BY kc.id`,
  );
  const 全文索引列表 = await 查询多条(
    数据库,
    "SELECT chunk_id FROM knowledge_chunks_fts ORDER BY chunk_id",
  );
  const 向量索引列表 = await 读取向量索引(数据库);
  const 统计 = 汇总语料统计({ documents: 文档列表, chunks: 片段列表 });
  const 索引一致性 = 校验索引一致性({
    chunkIds: 片段列表.map((片段) => 片段.id),
    ftsIds: 全文索引列表.map((片段) =>片段.chunk_id),
    vectorIds: 向量索引列表.map((片段) => 片段.chunk_id),
  });

  console.log(JSON.stringify({
    generated_at: new Date().toISOString(),
    statistics: 统计,
    indexes: {
      fts: 全文索引列表.length,
      vector: 向量索引列表.length,
    },
    index_consistency: 索引一致性,
  }, null, 2));
}

主程序()
  .catch((error) => {
    console.error(`语料统计失败：${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await 关闭数据库实例();
  });
