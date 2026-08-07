const 检索服务 = require("../services/search.service");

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

async function hybridSearch(req, res) {
  try {
    const {
      query_text: queryText,
      category_id: categoryId,
      audience_mode: audienceMode,
      page,
      page_size: pageSize,
    } = req.body || {};

    if (!queryText || !String(queryText).trim()) {
      返回失败(res, "检索关键词不能为空");
      return;
    }

    const 检索结果 = await 检索服务.hybridSearch({
      query_text: String(queryText).trim(),
      category_id: categoryId !== undefined ? Number(categoryId) : undefined,
      audience_mode: audienceMode,
      page: page !== undefined ? Number(page) : 1,
      page_size: pageSize !== undefined ? Number(pageSize) : 10,
      user_id: req.user.id,
    });

    返回成功(res, 检索结果, "混合检索成功");
  } catch (error) {
    返回失败(res, error.message || "混合检索失败", 500);
  }
}

async function ftsSearch(req, res) {
  try {
    const {
      query_text: queryText,
      category_id: categoryId,
      audience_mode: audienceMode,
      page,
      page_size: pageSize,
    } = req.body || {};

    if (!queryText || !String(queryText).trim()) {
      返回失败(res, "检索关键词不能为空");
      return;
    }

    const 检索结果 = await 检索服务.ftsSearch({
      query_text: String(queryText).trim(),
      category_id: categoryId !== undefined ? Number(categoryId) : undefined,
      audience_mode: audienceMode,
      page: page !== undefined ? Number(page) : 1,
      page_size: pageSize !== undefined ? Number(pageSize) : 10,
      user_id: req.user.id,
    });

    返回成功(res, 检索结果, "全文检索成功");
  } catch (error) {
    返回失败(res, error.message || "全文检索失败", 500);
  }
}

async function vectorSearch(req, res) {
  try {
    const {
      query_text: queryText,
      category_id: categoryId,
      page,
      page_size: pageSize,
    } = req.body || {};

    if (!queryText || !String(queryText).trim()) {
      返回失败(res, "检索关键词不能为空");
      return;
    }

    const 检索结果 = await 检索服务.vectorSearch({
      query_text: String(queryText).trim(),
      category_id: categoryId !== undefined ? Number(categoryId) : undefined,
      page: page !== undefined ? Number(page) : 1,
      page_size: pageSize !== undefined ? Number(pageSize) : 10,
      user_id: req.user.id,
    });

    返回成功(res, 检索结果, "向量检索成功");
  } catch (error) {
    返回失败(res, error.message || "向量检索失败", 500);
  }
}

async function search(req, res) {
  return hybridSearch(req, res);
}

module.exports = {
  search,
  ftsSearch,
  vectorSearch,
  hybridSearch,
};
