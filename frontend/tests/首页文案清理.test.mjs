import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const 需要检查的文件 = [
  "src/layouts/BasicLayout.vue",
  "src/pages/HomePage.vue",
];

const 禁止出现的文案 = [
  "办公首页",
  "办公门户式布局",
  "公文办理",
  "报表数据分析",
  "组织架构",
  "消息中心",
  "外呼总数",
  "任务办理占比",
];

test("首页与布局不应保留办公门户残留文案", async () => {
  for (const 文件路径 of 需要检查的文件) {
    const 文件内容 = await readFile(new URL(`../${文件路径}`, import.meta.url), "utf8");

    for (const 文案 of 禁止出现的文案) {
      assert.equal(
        文件内容.includes(文案),
        false,
        `${文件路径} 仍包含无关文案：${文案}`,
      );
    }
  }
});
