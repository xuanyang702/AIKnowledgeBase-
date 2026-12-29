import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("用户可见品牌名称统一为 AI API 入门平台", async () => {
  const 文件列表 = [
    "../index.html",
    "../src/layouts/BasicLayout.vue",
    "../src/pages/LoginPage.vue",
    "../src/pages/RegisterPage.vue",
    "../src/router/index.js",
  ];

  for (const 相对路径 of 文件列表) {
    const 内容 = await readFile(new URL(相对路径, import.meta.url), "utf8");
    assert.equal(内容.includes("AI知识库"), false, `${相对路径} 仍有旧品牌`);
    assert.equal(内容.includes("知识管理平台"), false, `${相对路径} 仍有旧品牌`);
    assert.match(内容, /AI API 入门平台/);
  }
});

test("普通用户看不到个人日志入口，检索日志只留给管理员", async () => {
  const 布局 = await readFile(new URL("../src/layouts/BasicLayout.vue", import.meta.url), "utf8");
  const 路由 = await readFile(new URL("../src/router/index.js", import.meta.url), "utf8");

  assert.match(布局, /title: "个人日志"[\s\S]*roles: \["admin"\]/);
  assert.match(路由, /path: "\/search-logs"[\s\S]*roles: \["admin"\]/);
  assert.match(布局, /修改密码/);
});

test("学习搜索的常见问题结果可以打开所在步骤，常见问题会显示代码", async () => {
  const 搜索页 = await readFile(new URL("../src/pages/LearnSearchPage.vue", import.meta.url), "utf8");
  const 阅读页 = await readFile(new URL("../src/pages/LearnTutorialPage.vue", import.meta.url), "utf8");

  assert.match(搜索页, /打开所在步骤/);
  assert.match(搜索页, /结果\.tutorial_key/);
  assert.match(阅读页, /问题\.code_text/);
  assert.match(阅读页, /export DEEPSEEK_API_KEY/);
});
