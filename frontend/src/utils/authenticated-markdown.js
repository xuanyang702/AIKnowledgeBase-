const 本站图片匹配 = /\/api\/(?:learn|admin)\/assets\/([1-9]\d*)/g;

/**
 * 从已经渲染的 Markdown HTML 里收集本站图片编号。
 * 只识别学习端和管理端的图片接口地址。
 */
export function 收集本站图片编号(html) {
  const 编号集合 = new Set();
  const 文本 = String(html || "");

  for (const 匹配 of 文本.matchAll(本站图片匹配)) {
    编号集合.add(Number(匹配[1]));
  }

  return [...编号集合];
}

/**
 * 把正文里指向本站图片接口的 img 换成带登录令牌读取后的本地地址。
 * 读取失败时把 src 留空，避免浏览器直接请求需要登录的接口。
 */
export async function 替换正文图片地址(html, 读取图片) {
  const 原文 = String(html || "");
  const 编号列表 = 收集本站图片编号(原文);

  if (!编号列表.length) {
    return { html: 原文, 本地地址: [] };
  }

  const 地址表 = {};
  const 本地地址 = [];

  for (const 编号 of 编号列表) {
    try {
      const 地址 = await 读取图片(编号);
      地址表[编号] = 地址 || "";
      if (地址) {
        本地地址.push(地址);
      }
    } catch (error) {
      地址表[编号] = "";
    }
  }

  const 替换后 = 原文.replace(
    /src="\/api\/(?:learn|admin)\/assets\/([1-9]\d*)"/g,
    (_, 编号) => `src="${地址表[编号] || ""}"`,
  );

  return { html: 替换后, 本地地址 };
}

export function 释放本地图片地址(地址列表 = []) {
  地址列表.forEach((地址) => {
    if (地址) {
      URL.revokeObjectURL(地址);
    }
  });
}
