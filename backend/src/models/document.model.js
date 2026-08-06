const {
  获取数据库实例,
  执行语句,
  查询单条,
  查询多条,
} = require("../db/sqlite");
const crypto = require("node:crypto");

const 支持的文档状态 = new Set(["pending", "processed", "failed"]);
const 支持的语料层级 = new Set(["verified", "candidate"]);
const 支持的核验状态 = new Set(["verified", "pending_manual", "rejected"]);
const 支持的来源状态 = new Set(["active", "unreviewed", "unavailable"]);

function 构建文档筛选条件(filters = {}) {
  const 条件列表 = [];
  const 参数列表 = [];

  if (filters.category_id !== undefined) {
    条件列表.push("category_id = ?");
    参数列表.push(filters.category_id);
  }

  if (filters.process_status !== undefined) {
    条件列表.push("process_status = ?");
    参数列表.push(filters.process_status);
  }

  return {
    whereSQL: 条件列表.length > 0 ? `WHERE ${条件列表.join(" AND ")}` : "",
    参数列表,
  };
}

function 校验文档状态(processStatus) {
  if (
    processStatus !== undefined &&
    !支持的文档状态.has(processStatus)
  ) {
    throw new Error("文档状态无效：仅支持 pending、processed、failed");
  }
}

function 校验来源字段(documentData = {}) {
  if (documentData.corpus_tier !== undefined && !支持的语料层级.has(documentData.corpus_tier)) {
    throw new Error("语料层级无效：仅支持 verified、candidate");
  }
  if (documentData.verification_status !== undefined && !支持的核验状态.has(documentData.verification_status)) {
    throw new Error("来源核验状态无效：仅支持 verified、pending_manual、rejected");
  }
  if (documentData.source_status !== undefined && !支持的来源状态.has(documentData.source_status)) {
    throw new Error("来源状态无效：仅支持 active、unreviewed、unavailable");
  }
}

/**
 * 创建文档记录。
 * 参数：
 * - documentData.title：文档标题
 * - documentData.file_name：原始文件名
 * - documentData.file_type：文件类型
 * - documentData.file_path：本地存储路径
 * - documentData.category_id：所属分类 ID
 * - documentData.upload_user_id：上传用户 ID
 * - documentData.raw_text：原始文本内容
 * - documentData.process_status：处理状态，可选，默认 pending
 * - documentData.process_message：处理结果说明，可选
 * - documentData.chunk_count：片段数量，可选，默认 0
 * 返回值：
 * - Promise<object>：返回新创建的文档对象
 * 异常：
 * - 当必填参数缺失、状态非法或数据库写入失败时抛出错误
 */
async function createDocument(documentData) {
  if (
    !documentData?.title ||
    !documentData?.file_name ||
    !documentData?.file_type ||
    !documentData?.file_path ||
    documentData?.category_id === undefined ||
    documentData?.upload_user_id === undefined ||
    documentData?.raw_text === undefined
  ) {
    throw new Error("创建文档失败：文档关键信息不能为空");
  }

  校验文档状态(documentData.process_status);
  校验来源字段(documentData);

  const 数据库 = await 获取数据库实例();
  const 当前时间 = new Date().toISOString();
  const 写入结果 = await 执行语句(
    数据库,
    `INSERT INTO documents (
      title,
      file_name,
      file_type,
      file_path,
      category_id,
      upload_user_id,
      raw_text,
      process_status,
      process_message,
      chunk_count,
      source_url,
      source_status,
      verification_status,
      corpus_tier,
      content_hash,
      collected_at,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      documentData.title,
      documentData.file_name,
      documentData.file_type,
      documentData.file_path,
      documentData.category_id,
      documentData.upload_user_id,
      documentData.raw_text,
      documentData.process_status ?? "pending",
      documentData.process_message ?? null,
      documentData.chunk_count ?? 0,
      documentData.source_url ?? null,
      documentData.source_status ?? "unreviewed",
      documentData.verification_status ?? "pending_manual",
      documentData.corpus_tier ?? "candidate",
      documentData.content_hash ?? crypto.createHash("sha256").update(String(documentData.raw_text)).digest("hex"),
      documentData.collected_at ?? null,
      当前时间,
      当前时间,
    ],
  );

  return getDocumentById(写入结果.lastID);
}

/**
 * 根据文档 ID 查询文档。
 * 参数：
 * - documentId：文档主键 ID
 * 返回值：
 * - Promise<object | undefined>：存在时返回文档对象，不存在时返回 undefined
 * 异常：
 * - 当数据库查询失败时抛出错误
 */
async function getDocumentById(documentId) {
  const 数据库 = await 获取数据库实例();

  return 查询单条(
    数据库,
    `SELECT
      id,
      title,
      file_name,
      file_type,
      file_path,
      category_id,
      upload_user_id,
      raw_text,
      process_status,
      process_message,
      chunk_count,
      source_url,
      source_status,
      verification_status,
      corpus_tier,
      content_hash,
      collected_at,
      created_at,
      updated_at
    FROM documents
    WHERE id = ?`,
    [documentId],
  );
}

/**
 * 更新文档信息、处理状态和处理进度。
 * 参数：
 * - documentId：待更新文档 ID
 * - updateData：允许更新 title、file_name、file_type、file_path、category_id、
 *   raw_text、process_status、process_message、chunk_count
 * 返回值：
 * - Promise<object>：返回更新后的文档对象
 * 异常：
 * - 当未提供可更新字段、状态非法或数据库更新失败时抛出错误
 */
async function updateDocument(documentId, updateData) {
  校验文档状态(updateData.process_status);
  校验来源字段(updateData);

  const 可更新字段 = [];
  const 参数列表 = [];

  if (updateData.title !== undefined) {
    可更新字段.push("title = ?");
    参数列表.push(updateData.title);
  }

  if (updateData.file_name !== undefined) {
    可更新字段.push("file_name = ?");
    参数列表.push(updateData.file_name);
  }

  if (updateData.file_type !== undefined) {
    可更新字段.push("file_type = ?");
    参数列表.push(updateData.file_type);
  }

  if (updateData.file_path !== undefined) {
    可更新字段.push("file_path = ?");
    参数列表.push(updateData.file_path);
  }

  if (updateData.category_id !== undefined) {
    可更新字段.push("category_id = ?");
    参数列表.push(updateData.category_id);
  }

  if (updateData.raw_text !== undefined) {
    可更新字段.push("raw_text = ?");
    参数列表.push(updateData.raw_text);
  }

  if (updateData.process_status !== undefined) {
    可更新字段.push("process_status = ?");
    参数列表.push(updateData.process_status);
  }

  if (Object.hasOwn(updateData, "process_message")) {
    可更新字段.push("process_message = ?");
    参数列表.push(updateData.process_message ?? null);
  }

  if (updateData.chunk_count !== undefined) {
    可更新字段.push("chunk_count = ?");
    参数列表.push(updateData.chunk_count);
  }

  for (const 字段名 of ["source_url", "source_status", "verification_status", "corpus_tier", "content_hash", "collected_at"]) {
    if (Object.hasOwn(updateData, 字段名)) {
      可更新字段.push(`${字段名} = ?`);
      参数列表.push(updateData[字段名] ?? null);
    }
  }

  if (可更新字段.length === 0) {
    throw new Error("更新文档失败：未提供可更新字段");
  }

  参数列表.push(new Date().toISOString(), documentId);

  const 数据库 = await 获取数据库实例();
  await 执行语句(
    数据库,
    `UPDATE documents
     SET ${可更新字段.join(", ")}, updated_at = ?
     WHERE id = ?`,
    参数列表,
  );

  return getDocumentById(documentId);
}

/**
 * 删除文档记录。
 * 参数：
 * - documentId：待删除文档 ID
 * 返回值：
 * - Promise<boolean>：删除成功返回 true；未删除任何记录返回 false
 * 异常：
 * - 当数据库删除失败时抛出错误
 */
async function deleteDocument(documentId) {
  const 数据库 = await 获取数据库实例();
  const 删除结果 = await 执行语句(
    数据库,
    "DELETE FROM documents WHERE id = ?",
    [documentId],
  );

  return 删除结果.changes > 0;
}

/**
 * 分页查询文档列表，支持按分类和状态筛选。
 * 参数：
 * - options.page：页码，从 1 开始
 * - options.pageSize：每页数量
 * - options.category_id：分类筛选，可选
 * - options.process_status：状态筛选，可选
 * 返回值：
 * - Promise<object>：返回 total、page、pageSize 和 list
 * 异常：
 * - 当分页参数非法、状态非法或数据库查询失败时抛出错误
 */
async function listDocuments(options = {}) {
  const page = Number(options.page || 1);
  const pageSize = Number(options.pageSize || 10);

  if (page < 1 || pageSize < 1) {
    throw new Error("查询文档列表失败：分页参数必须大于 0");
  }

  校验文档状态(options.process_status);

  const offset = (page - 1) * pageSize;
  const 数据库 = await 获取数据库实例();
  const { whereSQL, 参数列表 } = 构建文档筛选条件(options);
  const 总数结果 = await countDocuments(options);
  const 文档列表 = await 查询多条(
    数据库,
    `SELECT
      id,
      title,
      file_name,
      file_type,
      file_path,
      category_id,
      upload_user_id,
      raw_text,
      process_status,
      process_message,
      chunk_count,
      source_url,
      source_status,
      verification_status,
      corpus_tier,
      content_hash,
      collected_at,
      created_at,
      updated_at
    FROM documents
    ${whereSQL}
    ORDER BY id ASC
    LIMIT ? OFFSET ?`,
    [...参数列表, pageSize, offset],
  );

  return {
    total: 总数结果,
    page,
    pageSize,
    list: 文档列表,
  };
}

/**
 * 按条件统计文档数量。
 * 参数：
 * - filters.category_id：分类筛选，可选
 * - filters.process_status：状态筛选，可选
 * 返回值：
 * - Promise<number>：返回符合条件的文档数量
 * 异常：
 * - 当状态非法或数据库查询失败时抛出错误
 */
async function countDocuments(filters = {}) {
  校验文档状态(filters.process_status);

  const 数据库 = await 获取数据库实例();
  const { whereSQL, 参数列表 } = 构建文档筛选条件(filters);
  const 统计结果 = await 查询单条(
    数据库,
    `SELECT COUNT(*) AS total
     FROM documents
     ${whereSQL}`,
    参数列表,
  );

  return 统计结果.total;
}

module.exports = {
  createDocument,
  getDocumentById,
  updateDocument,
  deleteDocument,
  listDocuments,
  countDocuments,
};
