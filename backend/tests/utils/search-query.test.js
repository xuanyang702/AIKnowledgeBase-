const test = require("node:test");
const assert = require("node:assert/strict");
const { 构建全文检索候选查询 } = require("../../src/services/search.service");

test("京东灵境云连续中文平台名应扩展为可命中的平台别名", () => {
  const 结果 = 构建全文检索候选查询("京东灵境云");

  assert.match(结果.MATCH查询, /京东/);
  assert.match(结果.MATCH查询, /灵境/);
  assert.match(结果.MATCH查询, /灵境云/);
});
