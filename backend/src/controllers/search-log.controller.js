const 检索日志模型 = require("../models/search-log.model");

function 返回成功(res, data, message = "操作成功", statusCode = 200) {
  res.status(statusCode).json({
    code: statusCode,
    data,
    message,
  });
}

function 返回失败(res, message, statusCode = 400) {
  res.status(statusCode).json({
    code: statusCode,
    data: null,
    message,
  });
}

async function listSearchLogs(req, res) {
  try {
    const page = Number(req.query.page || 1);
    const pageSize = Number(req.query.page_size || 10);
    const userId = req.query.user_id !== undefined ? Number(req.query.user_id) : undefined;
    const categoryId = req.query.category_id !== undefined ? Number(req.query.category_id) : undefined;
    const searchMode = req.query.search_mode;
    const startTime = req.query.start_time;
    const endTime = req.query.end_time;

    const 分页结果 = await 检索日志模型.listSearchLogs({
      page,
      pageSize,
      user_id: userId,
      category_id: categoryId,
      search_mode: searchMode,
      start_time: startTime,
      end_time: endTime,
    });

    返回成功(
      res,
      {
        total: 分页结果.total,
        page: 分页结果.page,
        page_size: 分页结果.pageSize,
        list: 分页结果.list,
      },
      "查询检索日志成功",
    );
  } catch (error) {
    返回失败(res, error.message || "查询检索日志失败", 500);
  }
}

async function createSearchLog(req, res) {
  try {
    const {
      query_text: queryText,
      search_mode: searchMode,
      category_id: categoryId,
      result_count: resultCount,
      latency_ms: latencyMs,
      top_chunk_id: topChunkId,
    } = req.body || {};

    if (!queryText || !searchMode || resultCount === undefined || latencyMs === undefined) {
      返回失败(res, "检索关键词、检索模式、结果数量和耗时不能为空");
      return;
    }

    const 新日志 = await 检索日志模型.createSearchLog({
      user_id: req.user.id,
      query_text: queryText,
      search_mode: searchMode,
      category_id: categoryId ?? null,
      result_count: resultCount,
      latency_ms: latencyMs,
      top_chunk_id: topChunkId ?? null,
    });

    返回成功(res, 新日志, "记录检索日志成功", 201);
  } catch (error) {
    返回失败(res, error.message || "记录检索日志失败", 500);
  }
}

async function listMySearchLogs(req, res) {
  try {
    const page = Number(req.query.page || 1);
    const pageSize = Number(req.query.page_size || 10);
    const categoryId = req.query.category_id !== undefined ? Number(req.query.category_id) : undefined;
    const searchMode = req.query.search_mode;
    const startTime = req.query.start_time;
    const endTime = req.query.end_time;

    const 分页结果 = await 检索日志模型.listSearchLogs({
      page,
      pageSize,
      user_id: req.user.id,
      category_id: categoryId,
      search_mode: searchMode,
      start_time: startTime,
      end_time: endTime,
    });

    返回成功(
      res,
      {
        total: 分页结果.total,
        page: 分页结果.page,
        page_size: 分页结果.pageSize,
        list: 分页结果.list,
      },
      "查询个人检索日志成功",
    );
  } catch (error) {
    返回失败(res, error.message || "查询个人检索日志失败", 500);
  }
}

async function deleteSearchLog(req, res) {
  try {
    const logId = Number(req.params.id);

    if (!Number.isInteger(logId) || logId < 1) {
      返回失败(res, "检索日志 ID 不合法");
      return;
    }

    const 删除结果 = await 检索日志模型.deleteSearchLog(logId);

    if (!删除结果) {
      返回失败(res, "检索日志不存在", 404);
      return;
    }

    返回成功(res, null, "删除检索日志成功");
  } catch (error) {
    返回失败(res, error.message || "删除检索日志失败", 500);
  }
}

module.exports = {
  createSearchLog,
  listSearchLogs,
  listMySearchLogs,
  deleteSearchLog,
};
