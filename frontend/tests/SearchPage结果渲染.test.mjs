import assert from "node:assert/strict";
import test from "node:test";
import { 渲染Markdown } from "../src/utils/markdown-renderer.js";

test("Markdown表格渲染为结构化表格", () => {
  const html = 渲染Markdown("| 字段 | 内容 |\n|---|---|\n| method | POST |");

  assert.match(html, /<table/);
  assert.match(html, /<th>字段<\/th>/);
  assert.match(html, /<td>POST<\/td>/);
  assert.doesNotMatch(html, /\|---\|/);
});

test("代码块和行内代码保留技术格式", () => {
  const html = 渲染Markdown("调用 `POST /submitTask`：\n\n```json\n{\"method\":\"POST\"}\n```");

  assert.match(html, /<code>POST \/submitTask<\/code>/);
  assert.match(html, /<pre><code class=\"language-json\">/);
  assert.match(html, /&quot;method&quot;:&quot;POST&quot;/);
});

test("只允许安全链接并过滤原始HTML", () => {
  const html = 渲染Markdown("<script>alert(1)</script> [官方文档](https://example.com/docs)");

  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /<a href="https:\/\/example.com\/docs" target="_blank" rel="noreferrer">官方文档<\/a>/);
});
