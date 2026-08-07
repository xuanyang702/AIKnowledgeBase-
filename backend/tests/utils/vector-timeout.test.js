const test = require("node:test");
const assert = require("node:assert/strict");
const { 带向量超时 } = require("../../src/services/search.service");

test("向量生成超过限制时间时应抛出中文超时错误", async () => {
  await assert.rejects(
    () => 带向量超时(() => new Promise(() => {}), 10),
    /向量模型响应超时/,
  );
});
