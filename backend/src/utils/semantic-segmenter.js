function 提取关键词提示(text) {
  const 匹配结果 = String(text || "")
    .match(/[A-Za-z0-9_.:/-]{2,}|[\u4e00-\u9fa5]{2,12}/g) || [];

  return [...new Set(匹配结果)].slice(0, 8).join("、") || null;
}

function 标准化切分选项(options = {}) {
  return {
    fileType: String(options.fileType || "").toLowerCase(),
    minLength: Number(options.minLength || 100),
    maxLength: Number(options.maxLength || 500),
  };
}

function 按句子拆分(text) {
  const 文本 = String(text || "").trim();
  if (!文本) {
    return [];
  }

  return 文本
    .split(/(?<=[。！？!?；;])\s*/)
    .map((句子) => 句子.trim())
    .filter(Boolean);
}

function 按长度拆分正文(text, maxLength) {
  const 文本 = String(text || "").trim();
  if (!文本 || 文本.length <= maxLength) {
    return 文本 ? [文本] : [];
  }

  const 句子列表 = 按句子拆分(文本);
  const 片段列表 = [];
  let 当前片段 = "";

  function 推入当前片段() {
    if (当前片段.trim()) {
      片段列表.push(当前片段.trim());
    }
    当前片段 = "";
  }

  if (句子列表.length <= 1) {
    for (let 索引 = 0; 索引 < 文本.length; 索引 += maxLength) {
      片段列表.push(文本.slice(索引, 索引 + maxLength).trim());
    }
    return 片段列表.filter(Boolean);
  }

  for (const 句子 of 句子列表) {
    if (!当前片段) {
      当前片段 = 句子;
      continue;
    }

    if ((当前片段 + 句子).length > maxLength) {
      推入当前片段();
      当前片段 = 句子;
      continue;
    }

    当前片段 += 句子;
  }

  推入当前片段();
  return 片段列表;
}

function 创建片段({ title, text, sourcePath, maxLength }) {
  return 按长度拆分正文(text, maxLength).map((片段正文) => ({
    chunk_title: title || null,
    chunk_text: 片段正文,
    keyword_hint: 提取关键词提示(`${title || ""}\n${片段正文}`),
    source_path: sourcePath || title || null,
  }));
}

function 切分单页文本(pageText, options, pageNumber) {
  const 文本 = String(pageText || "").trim();

  if (!文本) {
    return [];
  }

  const 行列表 = 文本.split("\n");
  const 片段列表 = [];
  let 当前标题 = "";
  let 当前来源 = pageNumber ? `第 ${pageNumber} 页` : "";
  let 当前正文行 = [];

  function 推入当前片段() {
    const 片段正文 = 当前正文行.join("\n").trim();

    if (!片段正文) {
      当前正文行 = [];
      return;
    }

    片段列表.push(...创建片段({
      title: 当前标题,
      text: 片段正文,
      sourcePath: 当前来源,
      maxLength: options.maxLength,
    }));
    当前正文行 = [];
  }

  for (const 原始行 of 行列表) {
    const 行内容 = 原始行.trim();

    if (!行内容 || /^\d+$/.test(行内容)) {
      if (当前正文行.length > 0) {
        推入当前片段();
      }
      continue;
    }

    if (行内容.startsWith("#")) {
      if (当前正文行.length > 0) {
        推入当前片段();
      }

      当前标题 = 行内容.replace(/^#+\s*/, "").trim();
      当前来源 = pageNumber ? `第 ${pageNumber} 页 / ${当前标题}` : 当前标题;
      continue;
    }

    当前正文行.push(行内容);
  }

  if (当前正文行.length > 0) {
    推入当前片段();
  }

  if (片段列表.length > 0) {
    return 片段列表;
  }

  return 创建片段({
    title: null,
    text: 文本,
    sourcePath: pageNumber ? `第 ${pageNumber} 页` : null,
    maxLength: options.maxLength,
  });
}

function 按语义切分文本(rawText, options = {}) {
  const 切分选项 = 标准化切分选项(options);
  const 文本 = String(rawText || "").trim();

  if (!文本) {
    return [];
  }

  if (切分选项.fileType === "pdf") {
    return 文本
      .split(/\f+/)
      .flatMap((页面文本, 页面索引) => 切分单页文本(
        页面文本,
        切分选项,
        页面索引 + 1,
      ));
  }

  return 切分单页文本(文本, 切分选项);
}

module.exports = {
  按语义切分文本,
};
