import test from "node:test";
import assert from "node:assert/strict";
import { 渲染Markdown } from "../src/utils/markdown-renderer.js";

test("本站图片地址可以渲染，外链和脚本不能变成图片", () => {
  const 本站 = 渲染Markdown("![终端示意](/api/learn/assets/12)");
  assert.match(本站, /<img src="\/api\/learn\/assets\/12" alt="终端示意">/);

  const 管理端 = 渲染Markdown("说明 ![后台图](/api/admin/assets/3) 结束");
  assert.match(管理端, /<img src="\/api\/admin\/assets\/3" alt="后台图">/);

  const 外链 = 渲染Markdown("![外链](https://evil.example/a.png)");
  assert.equal(外链.includes("<img"), false);
  assert.match(外链, /https:\/\/evil\.example\/a\.png/);

  const 脚本 = 渲染Markdown('![x](javascript:alert(1))<script>alert(1)</script>');
  assert.equal(脚本.includes("<script"), false);
  assert.equal(脚本.includes("<img"), false);
  assert.match(脚本, /&lt;script&gt;/);
});
