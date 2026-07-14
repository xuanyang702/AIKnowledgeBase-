const fs = require("node:fs/promises");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");

const 支持的文件类型集合 = new Set(["md", "txt", "pdf", "docx"]);

function 获取文件类型(fileName = "") {
  const 匹配结果 = String(fileName).toLowerCase().match(/\.([a-z0-9]+)$/);
  return 匹配结果 ? 匹配结果[1] : "";
}

async function 解析文档文件(filePath, fileType) {
  const 标准文件类型 = String(fileType || "").toLowerCase();

  if (!支持的文件类型集合.has(标准文件类型)) {
    throw new Error("仅支持上传 md、txt、pdf、docx 格式文档");
  }

  if (标准文件类型 === "md" || 标准文件类型 === "txt") {
    return fs.readFile(filePath, "utf8");
  }

  if (标准文件类型 === "docx") {
    const 解析结果 = await mammoth.extractRawText({ path: filePath });
    return String(解析结果.value || "");
  }

  const 文件Buffer = await fs.readFile(filePath);
  const 解析结果 = await pdfParse(文件Buffer);
  return String(解析结果.text || "");
}

module.exports = {
  获取文件类型,
  解析文档文件,
  支持的文件类型集合,
};
