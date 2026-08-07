async function 抓取页面(url, { timeoutMs = 15000, fetchImpl = globalThis.fetch } = {}) {
  if (typeof fetchImpl !== "function") throw new Error("当前 Node.js 不支持 fetch");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, { signal: controller.signal, redirect: "follow", headers: { "user-agent": "AI-API-Doc-Collector/1.0" } });
    const html = await response.text();
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { html, status: response.status, finalUrl: response.url || url, fetch_method: "http" };
  } catch (error) {
    if (error.name === "AbortError") throw new Error(`请求超时：${timeoutMs}ms`);
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

module.exports = { 抓取页面 };
