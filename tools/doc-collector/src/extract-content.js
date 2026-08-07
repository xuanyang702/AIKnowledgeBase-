const 无关节点规则 = /<(script|style|nav|footer|header|noscript|iframe)[^>]*>[\s\S]*?<\/\1>|<(div|section|aside)[^>]*(?:cookie|banner|advert|广告|登录)[^>]*>[\s\S]*?<\/\2>/gi;

function 解码实体(text) {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

function 清理文本(text) {
  return 解码实体(text)
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function 提取正文(html) {
  const 原始 = String(html || "").replace(/<!--([\s\S]*?)-->/g, "").replace(无关节点规则, "");
  const 容器 = 原始.match(/<(main|article)[^>]*>([\s\S]*?)<\/\1>/i)?.[2]
    || 原始.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]
    || 原始;
  const 标题 = 容器.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
  const 正文 = 容器
    .replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, "")
    .replace(/<br\s*\/?\s*>/gi, "\n")
    .replace(/<\/p\s*>|<\/li\s*>|<\/tr\s*>|<\/pre\s*>/gi, "\n\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<[^>]+>/g, "");
  const 标题文本 = 标题 ? `# ${清理文本(标题.replace(/<[^>]+>/g, ""))}` : "";
  const 正文文本 = 清理文本(正文);
  return [标题文本, 正文文本].filter(Boolean).join("\n\n");
}

module.exports = { 提取正文 };
