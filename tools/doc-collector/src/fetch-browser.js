async function 浏览器抓取页面(url, { profilePath, timeoutMs = 30000 } = {}) {
  let playwright;
  try {
    playwright = require("playwright");
  } catch {
    throw new Error("浏览器回退需要安装 playwright，并通过 --browser-profile 指定会话目录");
  }
  const fs = require("node:fs/promises");
  const os = require("node:os");
  const temporaryProfile = profilePath || await fs.mkdtemp(`${os.tmpdir()}/ai-api-doc-collector-`);
  const browser = await playwright.chromium.launchPersistentContext(temporaryProfile, { headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: timeoutMs });
    return { html: await page.content(), status: 200, finalUrl: page.url(), fetch_method: "browser" };
  } finally {
    await browser.close();
  }
}

module.exports = { 浏览器抓取页面 };
