const {
  获取数据库实例,
  执行语句,
  查询单条,
  查询多条,
} = require("../db/sqlite");

const 支持的检索模式 = new Set(["fts", "vector", "hybrid"]);

function 校验检索模式(searchMode) {
  if (
    searchMode !== undefined &&
    !支持的检索模式.has(searchMode)
  ) {
    throw new Error("检索模式无效：仅支持 fts、vector、hybrid");
  }
}

function 构建检索日志筛选条件(filters = {}) {
  const 条件列表 = [];
  const 参数列表 = [];

  if (filters.user_id !== undefined) {
    条件列表.push("user_id = ?");
    参数列表.push(filters.user_id);
  }

  if (filters.search_mode !== undefined) {
    条件列表.push("search_mode = ?");
    参数列表.push(filters.search_mode);
  }

  if (filters.category_id !== undefined) {
    条件列表.push("category_id = ?");
    参数列表.push(filters.category_id);
  }

  if (filters.start_time !== undefined) {
    条件列表.push("created_at >= ?");
    参数列表.push(filters.start_time);
  }

  if (filters.end_time !== undefined) {
    条件列表.push("created_at <= ?");
    参数列表.push(filters.end_time);
  }

  return {
    whereSQL: 条件列表.length > 0 ? `WHERE ${条件列表.join(" AND ")}` : "",
    参数列表,
  };
}

/**
 * 创建检索日志。
 * 参数：
 * - logData.user_id：执行用户 ID
 * - logData.query_text：检索关键词
 * - logData.search_mode：检索模式，支持 fts、vector、hybrid
 * - logData.category_id：分类筛选 ID，可选
 * - logData.result_count：命中结果数量
 * - logData.latency_ms：检索耗时，单位毫秒
 * - logData.top_chunk_id：首条命中片段 ID，可选
 * 返回值：
 * - Promise<object>：返回新创建的检索日志对象
 * 异常：
 * - 当必填参数缺失、模式非法或数据库写入失败时抛出错误
 */
async function createSearchLog(logData) {
  if (
    logData?.user_id === undefined ||
    !logData?.query_text ||
    logData?.result_count === undefined ||
    logData?.latency_ms === undefined
  ) {
    throw new Error("创建检索日志失败：关键词、用户、耗时和结果数不能为空");
  }

  校验检索模式(logData.search_mode);

  const 数据库 = await 获取数据库实例();
  const 当前时间 = new Date().toISOString();
  const 写入结果 = await 执行语句(
    数据库,
    `INSERT INTO search_logs (
      user_id,
      query_text,
      search_mode,
      category_id,
      result_count,
      latency_ms,
      top_chunk_id,
      created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      logData.user_id,
      logData.query_text,
      logData.search_mode,
      logData.category_id ?? null,
      logData.result_count,
      logData.latency_ms,
      logData.top_chunk_id ?? null,
      当前时间,
    ],
  );

  return getSearchLogById(写入结果.lastID);
}

/**
 * 根据日志 ID 查询检索日志。
 * 参数：
 * - logId：日志主键 ID
 * 返回值：
 * - Promise<object | undefined>：存在时返回日志对象，不存在时返回 undefined
 * 异常：
 * - 当数据库查询失败时抛出错误
 */
async function getSearchLogById(logId) {
  const 数据库 = await 获取数据库实例();

  return 查询单条(
    数据库,
    `SELECT
      id,
      user_id,
      query_text,
      search_mode,
      category_id,
      result_count,
      latency_ms,
      top_chunk_id,
      created_at
    FROM search_logs
    WHERE id = ?`,
    [logId],
  );
}

/**
 * 分页查询检索日志，支持用户和时间范围筛选。
 * 参数：
 * - options.page：页码，从 1 开始
 * - options.pageSize：每页数量
 * - options.user_id：用户筛选，可选
 * - options.search_mode：检索模式筛选，可选
 * - options.start_time：开始时间，可选
 * - options.end_time：结束时间，可选
 * 返回值：
 * - Promise<object>：返回 total、page、pageSize 和 list
 * 异常：
 * - 当分页参数非法、模式非法或数据库查询失败时抛出错误
 */
async function listSearchLogs(options = {}) {
  const page = Number(options.page || 1);
  const pageSize = Number(options.pageSize || 10);

  if (page < 1 || pageSize < 1) {
    throw new Error("查询检索日志失败：分页参数必须大于 0");
  }

  校验检索模式(options.search_mode);

  const 数据库 = await 获取数据库实例();
  const { whereSQL, 参数列表 } = 构建检索日志筛选条件(options);
  const total = await countSearchLogs(options);
  const offset = (page - 1) * pageSize;
  const 日志列表 = await 查询多条(
    数据库,
    `SELECT
      id,
      user_id,
      query_text,
      search_mode,
      category_id,
      result_count,
      latency_ms,
      top_chunk_id,
      created_at
    FROM search_logs
    ${whereSQL}
    ORDER BY created_at DESC, id DESC
    LIMIT ? OFFSET ?`,
    [...参数列表, pageSize, offset],
  );

  return {
    total,
    page,
    pageSize,
    list: 日志列表,
  };
}

/**
 * 统计检索日志数量。
 * 参数：
 * - filters.user_id：用户筛选，可选
 * - filters.search_mode：检索模式筛选，可选
 * - filters.start_time：开始时间，可选
 * - filters.end_time：结束时间，可选
 * 返回值：
 * - Promise<number>：返回符合条件的检索日志数量
 * 异常：
 * - 当模式非法或数据库查询失败时抛出错误
 */
async function countSearchLogs(filters = {}) {
  校验检索模式(filters.search_mode);

  const 数据库 = await 获取数据库实例();
  const { whereSQL, 参数列表 } = 构建检索日志筛选条件(filters);
  const 统计结果 = await 查询单条(
    数据库,
    `SELECT COUNT(*) AS total
     FROM search_logs
     ${whereSQL}`,
    参数列表,
  );

  return 统计结果.total;
}

/**
 * 删除单条检索日志。
 * 参数：
 * - logId：待删除日志 ID
 * 返回值：
 * - Promise<boolean>：删除成功返回 true；未删除任何记录返回 false
 * 异常：
 * - 当数据库删除失败时抛出错误
 */
async function deleteSearchLog(logId) {
  const 数据库 = await 获取数据库实例();
  const 删除结果 = await 执行语句(
    数据库,
    "DELETE FROM search_logs WHERE id = ?",
    [logId],
  );

  return 删除结果.changes > 0;
}

module.exports = {
  createSearchLog,
  getSearchLogById,
  listSearchLogs,
  countSearchLogs,
  deleteSearchLog,
};
