const test = require("node:test");
const assert = require("node:assert/strict");

const { 汇总语料统计, 校验索引一致性 } = require("../../src/utils/corpus-stats");

test("汇总语料统计应按语料层级分别统计文档和片段", () => {
  const 统计 = 汇总语料统计({
    documents: [
      { corpus_tier: "verified", process_status: "processed" },
      { corpus_tier: "candidate", process_status: "processed" },
      { corpus_tier: "verified", process_status: "failed" },
    ],
    chunks: [
      { corpus_tier: "verified", document_id: 1 },
      { corpus_tier: "candidate", document_id: 2 },
      { corpus_tier: "verified", document_id: 1 },
    ],
  });

  assert.deepEqual(统计.documents, { total: 3, processed: 2, verified: 2, candidate: 1 });
  assert.deepEqual(统计.chunks, { total: 3, verified: 2, candidate: 1 });
});

test("校验索引一致性应返回缺失和多余的片段 ID", () => {
  const 结果 = 校验索引一致性({
    chunkIds: [1, 2, 3],
    ftsIds: [1, 2, 4],
    vectorIds: [1, 3],
  });

  assert.deepEqual(结果.fts.missing, [3]);
  assert.deepEqual(结果.fts.extra, [4]);
  assert.deepEqual(结果.vector.missing, [2]);
  assert.deepEqual(结果.vector.extra, []);
  assert.equal(结果.consistent, false);
});
