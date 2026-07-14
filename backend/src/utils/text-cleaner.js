function 清洗文本(rawText) {
  const 原始文本 = String(rawText ?? "");

  return 原始文本
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\u0000/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

module.exports = {
  清洗文本,
};
