const test = require("node:test");
const assert = require("node:assert/strict");

const { 发现链接 } = require("../src/discover-links");
const { 加载平台配置, 校验平台配置 } = require("../src/platform-config");
const { 生成主题文档 } = require("../src/markdown-output");

test("链接发现只保留白名单域名的 HTML 页面并解析相对链接", () => {
  const html = `
    <a href="/docs/auth">鉴权</a>
    <a href="https://docs.example.com/api?a=1#top">接口</a>
    <a href="https://other.example.com/out">外部</a>
    <a href="/assets/app.js">脚本</a>
  `;
  assert.deepEqual(
    发现链接("https://docs.example.com/start", html, ["docs.example.com"]),
    ["https://docs.example.com/api?a=1", "https://docs.example.com/docs/auth"],
  );
});

test("平台配置能够加载并拒绝缺少入口或域名白名单的配置", () => {
  const config = 加载平台配置("aliyun-bailian");
  assert.equal(config.id, "aliyun-bailian");
  assert.doesNotThrow(() => 校验平台配置(config));
  assert.throws(() => 校验平台配置({ id: "bad", name: "错误平台" }), /入口 URL/);
});

test("主题文档保留来源元数据和官方正文", () => {
  const markdown = 生成主题文档("authentication", [
    {
      title: "创建 API Key",
      url: "https://docs.example.com/auth",
      fetched_at: "2026-08-07T00:00:00.000Z",
      content_hash: "abc",
      content: "# 创建 API Key\n\n官方正文",
    },
  ]);
  assert.match(markdown, /官方地址/);
  assert.match(markdown, /https:\/\/docs\.example\.com\/auth/);
  assert.match(markdown, /官方正文/);
});
