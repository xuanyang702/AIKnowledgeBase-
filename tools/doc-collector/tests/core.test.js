const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

const { 提取正文 } = require("../src/extract-content");
const { 分类页面 } = require("../src/classify-page");
const { 计算内容哈希, 比较页面快照 } = require("../src/snapshot-store");
const { 生成变更报告 } = require("../src/report");

test("提取正文会移除脚本、导航和 Cookie 提示并保留标题与正文", () => {
  const html = `
    <html><head><title>API Key 创建</title><style>.ad{}</style></head>
    <body>
      <nav>首页 | 产品 | 登录</nav>
      <main><h1>创建 API Key</h1><p>进入控制台创建密钥。</p></main>
      <div class="cookie-banner">接受 Cookie</div>
      <script>alert('ignore')</script>
    </body></html>`;

  assert.equal(提取正文(html), "# 创建 API Key\n\n进入控制台创建密钥。");
});

test("页面分类优先使用显式规则，否则使用标题和 URL 关键词", () => {
  const 规则 = {
    authentication: { urls: ["/custom-auth"], titles: [] },
    errors: { urls: ["/error"], titles: ["错误码"] },
  };

  assert.equal(分类页面({ url: "https://docs.example.com/custom-auth", title: "任意页面", 规则 }), "authentication");
  assert.equal(分类页面({ url: "https://docs.example.com/error-codes", title: "错误码说明", 规则 }), "errors");
  assert.equal(分类页面({ url: "https://docs.example.com/other", title: "未知页面", 规则 }), "uncategorized");
});

test("页面快照按 URL 和正文哈希区分新增、未变化和修改", () => {
  const 当前 = { url: "https://docs.example.com/a", title: "A", content: "正文" };
  const hash = 计算内容哈希(当前.content);
  assert.equal(hash, crypto.createHash("sha256").update("正文").digest("hex"));
  assert.equal(比较页面快照(undefined, { ...当前, content_hash: hash }).status, "added");
  assert.equal(比较页面快照({ url: 当前.url, content_hash: hash }, { ...当前, content_hash: hash }).status, "unchanged");
  assert.equal(比较页面快照({ url: 当前.url, content_hash: "old" }, { ...当前, content_hash: hash }).status, "changed");
});

test("变更报告包含各类页面统计和失败原因", () => {
  const report = 生成变更报告("测试平台", {
    startedAt: "2026-08-07T00:00:00.000Z",
    finishedAt: "2026-08-07T00:01:00.000Z",
    results: [
      { status: "added", url: "https://example.com/new" },
      { status: "changed", url: "https://example.com/changed" },
      { status: "failed", url: "https://example.com/fail", error: "超时" },
    ],
  });

  assert.match(report, /测试平台/);
  assert.match(report, /新增页面.*1/);
  assert.match(report, /内容变化.*1/);
  assert.match(report, /超时/);
});
