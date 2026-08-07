const fs = require("node:fs");
const path = require("node:path");
const { 获取数据库实例, 执行事务 } = require("../db/sqlite");
const 文档模型 = require("../models/document.model");
const 片段模型 = require("../models/fragment.model");
const { 初始化全文检索表 } = require("../db/init-fts");
const { 清洗文本 } = require("../utils/text-cleaner");
const { 按语义切分文本 } = require("../utils/semantic-segmenter");
const { 获取文件类型, 解析文档文件 } = require("../utils/document-parser");

const 默认上传目录 = path.resolve(__dirname, "../../uploads");

function 确保上传目录存在() {
  fs.mkdirSync(默认上传目录, { recursive: true });
}

function 生成存储文件名(originalName = "") {
  const 时间戳 = Date.now();
  const 安全文件名 = String(originalName || "document.txt")
    .replace(/[^\w.\u4e00-\u9fa5-]+/g, "-")
    .replace(/-+/g, "-");

  return `${时间戳}-${安全文件名}`;
}

function 构造上传文件路径(fileName) {
  return path.join(默认上传目录, fileName);
}

async function 重建全文索引(documentId, fragments) {
  const 数据库 = await 获取数据库实例();
  await 初始化全文检索表(数据库);

  await 执行事务(数据库, async () => {
    await 文档模型.updateDocument(documentId, {
      chunk_count: fragments.length,
    });

    for (const 片段 of fragments) {
      await require("../db/sqlite").执行语句(
        数据库,
        `INSERT OR REPLACE INTO knowledge_chunks_fts (
          rowid,
          chunk_id,
          chunk_title,
          chunk_text,
          keyword_hint
        ) VALUES (?, ?, ?, ?, ?)`,
        [
          片段.id,
          片段.id,
          片段.chunk_title ?? null,
          片段.chunk_text,
          片段.keyword_hint ?? null,
        ],
      );
    }
  });
}

async function 处理上传文档({
  title,
  category_id,
  upload_user_id,
  file,
  source_url,
  source_status,
  verification_status,
  corpus_tier,
}) {
  if (!file) {
    throw new Error("请上传文档文件");
  }

  const 文件类型 = 获取文件类型(file.originalname);

  if (!文件类型) {
    throw new Error("无法识别上传文件类型");
  }

  const 原始文本 = await 解析文档文件(file.path, 文件类型);
  const 清洗后文本 = 清洗文本(原始文本);

  if (!清洗后文本) {
    throw new Error("上传文档解析后内容为空");
  }

  const 文档记录 = await 文档模型.createDocument({
    title: title || file.originalname,
    file_name: file.originalname,
    file_type: 文件类型,
    file_path: file.path,
    category_id: Number(category_id),
    upload_user_id,
    raw_text: 清洗后文本,
    process_status: "pending",
    process_message: "文档已上传，正在处理",
    chunk_count: 0,
    source_url: source_url || null,
    source_status: source_status || "unreviewed",
    verification_status: verification_status || "pending_manual",
    corpus_tier: corpus_tier || "candidate",
    collected_at: new Date().toISOString(),
  });

  try {
    const 片段草稿列表 = 按语义切分文本(清洗后文本, {
      fileType: 文件类型,
    });
    const 已创建片段列表 = await 片段模型.batchCreateFragments(
      片段草稿列表.map((片段, 索引) => ({
        document_id: 文档记录.id,
        category_id: Number(category_id),
        chunk_index: 索引 + 1,
        chunk_title: 片段.chunk_title,
        chunk_text: 片段.chunk_text,
        keyword_hint: 片段.keyword_hint,
        source_path: 片段.source_path,
        vector_status: "pending",
      })),
    );

    await 重建全文索引(文档记录.id, 已创建片段列表);
    return 文档模型.updateDocument(文档记录.id, {
      process_status: "processed",
      process_message: `文档处理完成，已生成 ${已创建片段列表.length} 个知识片段`,
      chunk_count: 已创建片段列表.length,
    });
  } catch (error) {
    await 文档模型.updateDocument(文档记录.id, {
      process_status: "failed",
      process_message: error.message || "文档处理失败",
      chunk_count: 0,
    });
    throw error;
  }
}

async function 替换文档内容(documentId, {
  title,
  category_id,
  file_name,
  file_type,
  file_path,
  raw_text,
  source_url,
  source_status,
  verification_status,
  corpus_tier,
  content_hash,
  collected_at,
}) {
  if (!documentId || !raw_text) {
    throw new Error("替换文档失败：文档 ID 和正文不能为空");
  }

  const 数据库 = await 获取数据库实例();
  const 旧片段列表 = await 片段模型.getFragmentsByDocumentId(documentId);
  await 执行事务(数据库, async () => {
    for (const 片段 of 旧片段列表) {
      await require("../db/sqlite").执行语句(
        数据库,
        "DELETE FROM knowledge_chunks_fts WHERE rowid = ?",
        [片段.id],
      );
    }
    await require("../db/sqlite").执行语句(
      数据库,
      "DELETE FROM knowledge_chunks WHERE document_id = ?",
      [documentId],
    );
  });

  await 文档模型.updateDocument(documentId, {
    title,
    category_id,
    file_name,
    file_type,
    file_path,
    raw_text,
    process_status: "pending",
    process_message: "文档内容已更新，正在处理",
    chunk_count: 0,
    source_url,
    source_status,
    verification_status,
    corpus_tier,
    content_hash,
    collected_at,
  });

  try {
    const 片段草稿列表 = 按语义切分文本(raw_text, { fileType: file_type });
    const 已创建片段列表 = await 片段模型.batchCreateFragments(
      片段草稿列表.map((片段, 索引) => ({
        document_id: documentId,
        category_id: Number(category_id),
        chunk_index: 索引 + 1,
        chunk_title: 片段.chunk_title,
        chunk_text: 片段.chunk_text,
        keyword_hint: 片段.keyword_hint,
        source_path: 片段.source_path,
        vector_status: "pending",
      })),
    );
    await 重建全文索引(documentId, 已创建片段列表);
    return 文档模型.updateDocument(documentId, {
      process_status: "processed",
      process_message: `文档更新完成，已生成 ${已创建片段列表.length} 个知识片段`,
      chunk_count: 已创建片段列表.length,
    });
  } catch (error) {
    await 文档模型.updateDocument(documentId, {
      process_status: "failed",
      process_message: error.message || "文档更新失败",
      chunk_count: 0,
    });
    throw error;
  }
}

module.exports = {
  默认上传目录,
  确保上传目录存在,
  生成存储文件名,
  构造上传文件路径,
  处理上传文档,
  替换文档内容,
};
