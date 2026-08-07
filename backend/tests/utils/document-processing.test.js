const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  获取文件类型,
  解析文档文件,
  支持的文件类型集合,
} = require("../../src/utils/document-parser");
const { 按语义切分文本 } = require("../../src/utils/semantic-segmenter");
const { 校验向量结果 } = require("../../src/utils/embedding-generator");

const 临时目录 = fs.mkdtempSync(
  path.join(os.tmpdir(), "ai-knowledge-document-processing-"),
);

test("文档解析器应支持 docx 文件类型", () => {
  assert.equal(获取文件类型("接口接入说明.docx"), "docx");
  assert.equal(支持的文件类型集合.has("docx"), true);
});

test("解析 docx 文件时应提取正文纯文本", async () => {
  const docxPath = path.join(临时目录, "mock.docx");
  fs.writeFileSync(docxPath, Buffer.from("mock-docx"));

  const 原始解析器 = require("mammoth").extractRawText;
  require("mammoth").extractRawText = async () => ({
    value: "灵境云 API 调用说明\nAccessKey 鉴权配置",
  });

  try {
    const 文本 = await 解析文档文件(docxPath, "docx");
    assert.match(文本, /灵境云 API 调用说明/);
    assert.match(文本, /AccessKey 鉴权配置/);
  } finally {
    require("mammoth").extractRawText = 原始解析器;
  }
});

test("PDF 文本应按换页符保留页码来源", () => {
  const 片段列表 = 按语义切分文本("第一页接口地址说明\f第二页错误码 401 说明", {
    fileType: "pdf",
  });

  assert.equal(片段列表.length, 2);
  assert.equal(片段列表[0].source_path, "第 1 页");
  assert.equal(片段列表[1].source_path, "第 2 页");
});

test("长段落应按长度阈值拆分为多个知识片段", () => {
  const 长文本 = Array.from({ length: 12 }, (_, 索引) => {
    return `第${索引 + 1}句说明接口调用参数、鉴权配置和错误处理方式。`;
  }).join("");

  const 片段列表 = 按语义切分文本(长文本, {
    fileType: "txt",
    maxLength: 120,
  });

  assert.ok(片段列表.length > 1);
  assert.ok(片段列表.every((片段) => 片段.chunk_text.length <= 140));
});

test("Embedding 校验应只接受 1024 维数值向量", () => {
  assert.equal(校验向量结果(new Array(1024).fill(0)).length, 1024);
  assert.throws(
    () => 校验向量结果(new Array(1023).fill(0)),
    /维度无效/,
  );
});

test.after(() => {
  fs.rmSync(临时目录, { recursive: true, force: true });
});
