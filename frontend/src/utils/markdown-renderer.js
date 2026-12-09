function 转义HTML(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function 安全链接(url) {
  return /^https?:\/\//i.test(url) ? url : "#";
}

function 是本站图片地址(地址) {
  return /^\/api\/(?:learn|admin)\/assets\/[1-9]\d*$/.test(地址);
}

function 渲染图片标记(说明, 地址) {
  if (!是本站图片地址(地址)) {
    return `<p>${转义HTML(`![${说明}](${地址})`)}</p>`;
  }

  const 安全说明 = 转义HTML(说明 || "图片");
  return `<figure class="markdown-image"><img src="${地址}" alt="${安全说明}"></figure>`;
}

function 渲染已转义图片(说明, 地址, 原文) {
  const 还原地址 = 地址
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'");

  if (!是本站图片地址(还原地址)) {
    return 原文;
  }

  return `<img src="${还原地址}" alt="${说明 || "图片"}">`;
}

function 渲染行内内容(value) {
  let html = 转义HTML(value);

  html = html.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (原文, 说明, 地址) => {
    return 渲染已转义图片(说明, 地址, 原文);
  });
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/gi, (_, label, url) => {
    return `<a href="${转义HTML(安全链接(url))}" target="_blank" rel="noreferrer">${label}</a>`;
  });
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  return html;
}

function 拆分表格行(line) {
  const value = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return value.split("|").map((cell) => cell.trim());
}

function 是表格分隔行(line) {
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line.trim());
}

function 是表格开始(lines, index) {
  return lines[index]?.includes("|") && 是表格分隔行(lines[index + 1] || "");
}

function 渲染表格(lines, startIndex) {
  const headers = 拆分表格行(lines[startIndex]);
  const rows = [];
  let index = startIndex + 2;

  while (index < lines.length && lines[index].trim() && lines[index].includes("|")) {
    rows.push(拆分表格行(lines[index]));
    index += 1;
  }

  const headerHtml = headers.map((cell) => `<th>${渲染行内内容(cell)}</th>`).join("");
  const bodyHtml = rows.map((row) => {
    const cells = headers.map((_, cellIndex) => `<td>${渲染行内内容(row[cellIndex] || "")}</td>`).join("");
    return `<tr>${cells}</tr>`;
  }).join("");

  return {
    html: `<div class="markdown-table-wrap"><table><thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`,
    nextIndex: index,
  };
}

export function 渲染Markdown(markdown = "") {
  const lines = String(markdown).replace(/\r/g, "").split("\n");
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (!line.trim()) {
      index += 1;
      continue;
    }

    const codeMatch = line.match(/^\s*```\s*([\w-]*)\s*$/);
    if (codeMatch) {
      const language = codeMatch[1];
      const codeLines = [];
      index += 1;
      while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      const className = language ? ` class="language-${转义HTML(language)}"` : "";
      blocks.push(`<pre><code${className}>${转义HTML(codeLines.join("\n"))}</code></pre>`);
      continue;
    }

    if (是表格开始(lines, index)) {
      const table = 渲染表格(lines, index);
      blocks.push(table.html);
      index = table.nextIndex;
      continue;
    }

    const 图片行 = line.match(/^\s*!\[([^\]]*)\]\(([^)\s]+)\)\s*$/);
    if (图片行) {
      blocks.push(渲染图片标记(图片行[1], 图片行[2]));
      index += 1;
      continue;
    }

    const headingMatch = line.match(/^\s*(#{1,3})\s+(.+?)\s*#*\s*$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      blocks.push(`<h${level}>${渲染行内内容(headingMatch[2])}</h${level}>`);
      index += 1;
      continue;
    }

    if (/^\s*[-*+]\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*[-*+]\s+/.test(lines[index])) {
        items.push(`<li>${渲染行内内容(lines[index].replace(/^\s*[-*+]\s+/, ""))}</li>`);
        index += 1;
      }
      blocks.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
        items.push(`<li>${渲染行内内容(lines[index].replace(/^\s*\d+[.)]\s+/, ""))}</li>`);
        index += 1;
      }
      blocks.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    const paragraphLines = [line];
    index += 1;
    while (
      index < lines.length &&
      lines[index].trim() &&
      !/^\s*```/.test(lines[index]) &&
      !/^\s*(#{1,3})\s+/.test(lines[index]) &&
      !/^\s*[-*+]\s+/.test(lines[index]) &&
      !/^\s*\d+[.)]\s+/.test(lines[index]) &&
      !是表格开始(lines, index)
    ) {
      paragraphLines.push(lines[index]);
      index += 1;
    }
    blocks.push(`<p>${渲染行内内容(paragraphLines.join("\n")).replace(/\n/g, "<br>")}</p>`);
  }

  return blocks.join("");
}
