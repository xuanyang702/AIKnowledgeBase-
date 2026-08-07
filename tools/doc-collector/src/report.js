const 状态名称 = {
  added: "新增页面",
  changed: "内容变化",
  removed: "页面失效",
  failed: "抓取失败",
  unchanged: "未变化页面",
};

function 生成变更报告(platform, { startedAt, finishedAt, results = [] }) {
  const counts = results.reduce((all, item) => {
    all[item.status] = (all[item.status] || 0) + 1;
    return all;
  }, {});
  const lines = [
    `# ${platform} 文档采集报告`,
    "",
    `- 开始时间：${startedAt}`,
    `- 结束时间：${finishedAt}`,
    "",
    "## 统计",
    "",
    ...Object.entries(状态名称).map(([status, label]) => `- ${label}：${counts[status] || 0}`),
    "",
    "## 页面明细",
    "",
  ];
  for (const item of results) {
    lines.push(`### ${状态名称[item.status] || item.status}`);
    lines.push(`- URL：${item.url}`);
    if (item.error) lines.push(`- 原因：${item.error}`);
    lines.push("");
  }
  return `${lines.join("\n").trim()}\n`;
}

module.exports = { 生成变更报告 };

if (require.main === module) {
  const fs = require("node:fs");
  const path = require("node:path");
  const platformArg = process.argv.slice(2).find((value) => value.startsWith("--platform="));
  const directory = path.resolve(__dirname, "../reports");
  const names = fs.existsSync(directory)
    ? fs.readdirSync(directory).filter((name) => !platformArg || name.endsWith(`-${platformArg.slice("--platform=".length)}.md`)).sort()
    : [];
  if (names.length === 0) {
    console.log("暂无采集报告");
  } else {
    console.log(path.join(directory, names[names.length - 1]));
  }
}
