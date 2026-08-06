function 统计语料层级(records = []) {
  return records.reduce((结果, 记录) => {
    const 层级 = 记录.corpus_tier === "verified" ? "verified" : "candidate";
    结果.total += 1;
    结果[层级] += 1;
    return 结果;
  }, { total: 0, verified: 0, candidate: 0 });
}

function 汇总语料统计({ documents = [], chunks = [] } = {}) {
  const 文档统计 = 统计语料层级(documents);
  return {
    documents: {
      total: 文档统计.total,
      processed: documents.filter((文档) => 文档.process_status === "processed").length,
      verified: 文档统计.verified,
      candidate: 文档统计.candidate,
    },
    chunks: 统计语料层级(chunks),
  };
}

function 差集(左侧 = [], 右侧 = []) {
  const 右侧集合 = new Set(右侧);
  return [...new Set(左侧)].filter((值) => !右侧集合.has(值)).sort((前项, 后项) => 前项 - 后项);
}

function 校验索引一致性({ chunkIds = [], ftsIds = [], vectorIds = [] } = {}) {
  const 片段集合 = [...new Set(chunkIds)];
  const 结果 = {
    fts: { missing: 差集(片段集合, ftsIds), extra: 差集(ftsIds, 片段集合) },
    vector: { missing: 差集(片段集合, vectorIds), extra: 差集(vectorIds, 片段集合) },
  };
  结果.consistent = [结果.fts, 结果.vector].every(({ missing, extra }) => missing.length === 0 && extra.length === 0);
  return 结果;
}

module.exports = {
  汇总语料统计,
  校验索引一致性,
};
