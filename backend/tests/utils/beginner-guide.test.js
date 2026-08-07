const test = require("node:test");
const assert = require("node:assert/strict");
const {
  生成初学者说明,
  选择引导首条结果,
} = require("../../src/services/search.service");

test("初学者引导不直接展示原始响应 JSON", () => {
  const 结果项 = {
    chunk_title: "成功响应示例",
    chunk_text: '```json { "requestId": "demo", "taskResults": [] } ```',
  };

  const 说明 = 生成初学者说明(结果项, "result_query");

  assert.match(说明, /请阅读/);
  assert.doesNotMatch(说明, /requestId|taskResults/);
});

test("初学者引导不直接展示 Java 或调用代码片段", () => {
  const 结果项 = {
    chunk_title: "调用示例",
    chunk_text: "public class Main { MultiModalConversationParam.builder(); }",
  };

  const 说明 = 生成初学者说明(结果项, "call_steps");

  assert.match(说明, /请阅读/);
  assert.doesNotMatch(说明, /public class|builder/);
});

test("结果查询表格应转换为字段使用说明", () => {
  const 结果项 = {
    chunk_title: "任务结果字段",
    chunk_text: "| 字段 | 中文名 | 类型 | 说明 |\n| :--- | :--- | :--- | :--- |\n| status | 状态 | Integer | 任务状态 |",
  };

  const 说明 = 生成初学者说明(结果项, "result_query");

  assert.match(说明, /任务 ID、任务状态、结果内容和错误信息/);
  assert.doesNotMatch(说明, /\| 字段 \|/);
});

test("初学者说明清理 Markdown 符号", () => {
  const 结果项 = {
    chunk_title: "**其它语言**",
    chunk_text: "请使用 **API Key** 进行鉴权。",
  };

  const 说明 = 生成初学者说明(结果项, "authentication");

  assert.equal(说明, "请使用 API Key 进行鉴权。");
  assert.doesNotMatch(说明, /[*_|]/);
});

test("引导首条结果优先选择鉴权或调用说明", () => {
  const 结果 = 选择引导首条结果([
    { chunk_title: "成功响应", chunk_text: '{ "requestId": "demo" }' },
    { chunk_title: "接口鉴权与调用", chunk_text: "Authorization: Bearer API_KEY" },
  ]);

  assert.equal(结果.chunk_title, "接口鉴权与调用");
});
