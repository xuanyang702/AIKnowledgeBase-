# 官方 AI API 文档采集器

## 使用方式

在仓库根目录执行：

```bash
node tools/doc-collector/src/collect.js --platform=jdcloud-lingjing --dry-run
node tools/doc-collector/src/collect.js --platform=aliyun-bailian --browser-profile=/path/to/local/profile
node tools/doc-collector/src/collect.js --all
```

采集结果位于 `output/`，页面快照位于 `snapshots/`，变更报告位于 `reports/`。

## 浏览器回退

普通 HTTP 请求失败时，采集器会尝试使用 Playwright。首次使用前在本目录安装可选依赖：

```bash
npm install
npx playwright install chromium
```

`--browser-profile` 只接受本机浏览器会话目录。不要把该目录放入仓库，也不要把 Cookie 或令牌复制到文档中。

## 导入知识库

```bash
cd backend
npm run import:collected-docs -- --platform=jdcloud-lingjing
```
