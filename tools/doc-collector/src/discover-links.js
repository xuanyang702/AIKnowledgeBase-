const 跳过后缀 = /\.(?:js|css|png|jpg|jpeg|gif|svg|ico|woff2?|ttf|zip|pdf)(?:[?#].*)?$/i;

function 发现链接(baseUrl, html, allowedHosts = []) {
  const base = new URL(baseUrl);
  const hosts = new Set(allowedHosts.map((host) => String(host).toLowerCase()));
  const links = new Set();
  for (const match of String(html || "").matchAll(/(?:href|data-href)\s*=\s*["']([^"'#]+(?:#[^"']*)?)["']/gi)) {
    try {
      const url = new URL(match[1], base);
      url.hash = "";
      if (!/^https?:$/.test(url.protocol) || 跳过后缀.test(url.pathname)) continue;
      if (hosts.size && !hosts.has(url.hostname.toLowerCase())) continue;
      links.add(url.toString());
    } catch {
      // 忽略无效链接，继续处理其他页面。
    }
  }
  return [...links].sort();
}

module.exports = { 发现链接 };
