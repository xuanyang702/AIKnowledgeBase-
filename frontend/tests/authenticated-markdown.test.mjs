import test from "node:test";
import assert from "node:assert/strict";
import { 收集本站图片编号, 替换正文图片地址 } from "../src/utils/authenticated-markdown.js";
import { 渲染Markdown } from "../src/utils/markdown-renderer.js";

test("正文里的本站图片会改成带令牌读取后的本地地址", async () => {
  const html = 渲染Markdown("![终端示意](/api/learn/assets/12)");
  assert.deepEqual(收集本站图片编号(html), [12]);

  const 结果 = await 替换正文图片地址(html, async (编号) => `blob:local-${编号}`);
  assert.match(结果.html, /src="blob:local-12"/);
  assert.equal(结果.html.includes("/api/learn/assets/12"), false);
});

test("读取失败时不保留需要登录的图片地址", async () => {
  const html = 渲染Markdown("![后台图](/api/admin/assets/3)");
  const 结果 = await 替换正文图片地址(html, async () => {
    throw new Error("未登录");
  });

  assert.match(结果.html, /src=""/);
  assert.equal(结果.html.includes("/api/admin/assets/3"), false);
});
