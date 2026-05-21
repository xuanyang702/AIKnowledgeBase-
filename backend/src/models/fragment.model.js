const {
  获取数据库实例,
  执行语句,
  查询多条,
  执行事务,
} = require("../db/sqlite");

/**
 * 新增单条知识片段。
 * 参数：
 * - fragmentData.document_id：所属文档 ID
 * - fragmentData.category_id：所属分类 ID
 * - fragmentData.chunk_index：片段排序序号
 * - fragmentData.chunk_title：片段标题，可选
 * - fragmentData.chunk_text：片段正文
 * - fragmentData.keyword_hint：术语提示，可选
 * - fragmentData.source_path：来源路径或章节标识，可选
 * - fragmentData.vector_status：向量状态，可选，默认 pending
 * 返回值：
 * - Promise<object>：返回新创建的片段对象
 * 异常：
 * - 当必填参数缺失或数据库写入失败时抛出错误
 */
async function createFragment(fragmentData) {
  if (
    fragmentData?.document_id === undefined ||
    fragmentData?.category_id === undefined ||
    fragmentData?.chunk_index === undefined ||
    !fragmentData?.chunk_text
  ) {
    throw new Error("创建知识片段失败：文档、分类、序号和正文不能为空");
  }

  const 数据库 = await 获取数据库实例();
  const 当前时间 = new Date().toISOString();
  const 写入结果 = await 执行语句(
    数据库,
    `INSERT INTO knowledge_chunks (
      document_id,
      category_id,
      chunk_index,
      chunk_title,
      chunk_text,
      keyword_hint,
      source_path,
      vector_status,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      fragmentData.document_id,
      fragmentData.category_id,
      fragmentData.chunk_index,
      fragmentData.chunk_title ?? null,
      fragmentData.chunk_text,
      fragmentData.keyword_hint ?? null,
      fragmentData.source_path ?? null,
      fragmentData.vector_status ?? "pending",
      当前时间,
      当前时间,
    ],
  );

  const 片段列表 = await getFragmentsByDocumentId(fragmentData.document_id);
  return 片段列表.find((片段) => 片段.id === 写入结果.lastID);
}

/**
 * 批量插入知识片段。
 * 参数：
 * - fragments：片段数据数组
 * 返回值：
 * - Promise<Array<object>>：返回批量创建后的片段列表
 * 异常：
 * - 当数组为空、片段数据非法或事务写入失败时抛出错误
 */
async function batchCreateFragments(fragments) {
  if (!Array.isArray(fragments) || fragments.length === 0) {
    throw new Error("批量新增知识片段失败：片段数组不能为空");
  }

  const 数据库 = await 获取数据库实例();
  const 当前时间 = new Date().toISOString();

  return 执行事务(数据库, async () => {
    const 创建结果列表 = [];

    for (const 片段 of fragments) {
      if (
        片段?.document_id === undefined ||
        片段?.category_id === undefined ||
        片段?.chunk_index === undefined ||
        !片段?.chunk_text
      ) {
        throw new Error("批量新增知识片段失败：存在缺少必填字段的片段");
      }

      const 写入结果 = await 执行语句(
        数据库,
        `INSERT INTO knowledge_chunks (
          document_id,
          category_id,
          chunk_index,
          chunk_title,
          chunk_text,
          keyword_hint,
          source_path,
          vector_status,
          created_at,
          updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          片段.document_id,
          片段.category_id,
          片段.chunk_index,
          片段.chunk_title ?? null,
          片段.chunk_text,
          片段.keyword_hint ?? null,
          片段.source_path ?? null,
          片段.vector_status ?? "pending",
          当前时间,
          当前时间,
        ],
      );

      创建结果列表.push({
        id: 写入结果.lastID,
        document_id: 片段.document_id,
        category_id: 片段.category_id,
        chunk_index: 片段.chunk_index,
        chunk_title: 片段.chunk_title ?? null,
        chunk_text: 片段.chunk_text,
        keyword_hint: 片段.keyword_hint ?? null,
        source_path: 片段.source_path ?? null,
        vector_status: 片段.vector_status ?? "pending",
        created_at: 当前时间,
        updated_at: 当前时间,
      });
    }

    return 创建结果列表;
  });
}

/**
 * 根据文档 ID 查询所属全部知识片段。
 * 参数：
 * - documentId：文档 ID
 * 返回值：
 * - Promise<Array<object>>：返回按片段序号升序排列的片段数组
 * 异常：
 * - 当数据库查询失败时抛出错误
 */
async function getFragmentsByDocumentId(documentId) {
  const 数据库 = await 获取数据库实例();

  return 查询多条(
    数据库,
    `SELECT
      id,
      document_id,
      category_id,
      chunk_index,
      chunk_title,
      chunk_text,
      keyword_hint,
      source_path,
      vector_status,
      created_at,
      updated_at
    FROM knowledge_chunks
    WHERE document_id = ?
    ORDER BY chunk_index ASC, id ASC`,
    [documentId],
  );
}

/**
 * 删除指定文档关联的全部知识片段。
 * 参数：
 * - documentId：文档 ID
 * 返回值：
 * - Promise<number>：返回删除的片段数量
 * 异常：
 * - 当数据库删除失败时抛出错误
 */
async function deleteFragmentsByDocumentId(documentId) {
  const 数据库 = await 获取数据库实例();
  const 删除结果 = await 执行语句(
    数据库,
    "DELETE FROM knowledge_chunks WHERE document_id = ?",
    [documentId],
  );

  return 删除结果.changes;
}

/**
 * 分页检索片段数据。
 * 参数：
 * - options.page：页码，从 1 开始
 * - options.pageSize：每页数量
 * - options.document_id：文档筛选，可选
 * - options.category_id：分类筛选，可选
 * 返回值：
 * - Promise<object>：返回 total、page、pageSize 和 list
 * 异常：
 * - 当分页参数非法或数据库查询失败时抛出错误
 */
async function listFragments(options = {}) {
  const page = Number(options.page || 1);
  const pageSize = Number(options.pageSize || 10);

  if (page < 1 || pageSize < 1) {
    throw new Error("查询知识片段列表失败：分页参数必须大于 0");
  }

  const 条件列表 = [];
  const 参数列表 = [];

  if (options.document_id !== undefined) {
    条件列表.push("document_id = ?");
    参数列表.push(options.document_id);
  }

  if (options.category_id !== undefined) {
    条件列表.push("category_id = ?");
    参数列表.push(options.category_id);
  }

  const whereSQL = 条件列表.length > 0
    ? `WHERE ${条件列表.join(" AND ")}`
    : "";
  const offset = (page - 1) * pageSize;
  const 数据库 = await 获取数据库实例();
  const 总数结果 = await 查询多条(
    数据库,
    `SELECT COUNT(*) AS total
     FROM knowledge_chunks
     ${whereSQL}`,
    参数列表,
  );
  const 片段列表 = await 查询多条(
    数据库,
    `SELECT
      id,
      document_id,
      category_id,
      chunk_index,
      chunk_title,
      chunk_text,
      keyword_hint,
      source_path,
      vector_status,
      created_at,
      updated_at
    FROM knowledge_chunks
    ${whereSQL}
    ORDER BY document_id ASC, chunk_index ASC, id ASC
    LIMIT ? OFFSET ?`,
    [...参数列表, pageSize, offset],
  );

  return {
    total: 总数结果[0].total,
    page,
    pageSize,
    list: 片段列表,
  };
}

module.exports = {
  createFragment,
  batchCreateFragments,
  getFragmentsByDocumentId,
  deleteFragmentsByDocumentId,
  listFragments,
};
