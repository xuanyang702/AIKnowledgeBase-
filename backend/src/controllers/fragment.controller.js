const 片段模型 = require("../models/fragment.model");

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

/**
 * 批量创建知识片段。
 * 参数：
 * - req.body.fragments：片段数组，数组元素需包含文档 ID、分类 ID、片段序号和正文
 * 返回值：
 * - 标准 JSON 响应，返回批量创建后的片段列表
 * 异常：
 * - 当参数缺失或创建失败时返回中文错误
 */
async function batchCreateFragments(req, res) {
  try {
    const { fragments } = req.body || {};

    if (!Array.isArray(fragments) || fragments.length === 0) {
      返回失败(res, "知识片段数组不能为空");
      return;
    }

    const 创建结果 = await 片段模型.batchCreateFragments(fragments);
    返回成功(res, 创建结果, "批量创建知识片段成功", 201);
  } catch (error) {
    返回失败(res, error.message || "批量创建知识片段失败", 500);
  }
}

/**
 * 根据文档 ID 查询所属全部知识片段。
 * 参数：
 * - req.params.documentId：文档 ID
 * 返回值：
 * - 标准 JSON 响应，返回该文档下的全部片段
 * 异常：
 * - 当查询失败时返回中文错误
 */
async function getFragmentsByDocumentId(req, res) {
  try {
    const documentId = Number(req.params.documentId);

    if (!Number.isInteger(documentId) || documentId < 1) {
      返回失败(res, "文档 ID 不合法");
      return;
    }

    const 片段列表 = await 片段模型.getFragmentsByDocumentId(documentId);
    返回成功(res, 片段列表, "获取知识片段成功");
  } catch (error) {
    返回失败(res, error.message || "获取知识片段失败", 500);
  }
}

/**
 * 分页查询知识片段。
 * 参数：
 * - req.query.page：页码
 * - req.query.page_size：每页数量
 * - req.query.document_id：文档筛选，可选
 * - req.query.category_id：分类筛选，可选
 * 返回值：
 * - 标准 JSON 响应，返回分页片段数据
 * 异常：
 * - 当查询失败时返回中文错误
 */
async function listFragments(req, res) {
  try {
    const page = Number(req.query.page || 1);
    const pageSize = Number(req.query.page_size || 10);
    const documentId = req.query.document_id !== undefined
      ? Number(req.query.document_id)
      : undefined;
    const categoryId = req.query.category_id !== undefined
      ? Number(req.query.category_id)
      : undefined;

    const 分页结果 = await 片段模型.listFragments({
      page,
      pageSize,
      document_id: documentId,
      category_id: categoryId,
    });

    返回成功(
      res,
      {
        total: 分页结果.total,
        page: 分页结果.page,
        page_size: 分页结果.pageSize,
        list: 分页结果.list,
      },
      "查询知识片段列表成功",
    );
  } catch (error) {
    返回失败(res, error.message || "查询知识片段列表失败", 500);
  }
}

/**
 * 更新单条知识片段。
 * 参数：
 * - req.params.id：片段 ID
 * - req.body：允许更新的片段字段
 * 返回值：
 * - 标准 JSON 响应，返回更新后的片段
 * 异常：
 * - 当片段不存在或更新失败时返回中文错误
 */
async function updateFragment(req, res) {
  try {
    const fragmentId = Number(req.params.id);

    if (!Number.isInteger(fragmentId) || fragmentId < 1) {
      返回失败(res, "知识片段 ID 不合法");
      return;
    }

    const 已存在片段 = await 片段模型.getFragmentById(fragmentId);

    if (!已存在片段) {
      返回失败(res, "知识片段不存在", 404);
      return;
    }

    const 更新后片段 = await 片段模型.updateFragment(fragmentId, req.body || {});
    返回成功(res, 更新后片段, "更新知识片段成功");
  } catch (error) {
    返回失败(res, error.message || "更新知识片段失败", 500);
  }
}

/**
 * 删除指定文档关联的全部知识片段。
 * 参数：
 * - req.params.documentId：文档 ID
 * 返回值：
 * - 标准 JSON 响应，返回删除结果
 * 异常：
 * - 当文档 ID 非法或删除失败时返回中文错误
 */
async function deleteFragmentsByDocumentId(req, res) {
  try {
    const documentId = Number(req.params.documentId);

    if (!Number.isInteger(documentId) || documentId < 1) {
      返回失败(res, "文档 ID 不合法");
      return;
    }

    const 删除数量 = await 片段模型.deleteFragmentsByDocumentId(documentId);
    返回成功(
      res,
      {
        deleted_count: 删除数量,
      },
      "删除知识片段成功",
    );
  } catch (error) {
    返回失败(res, error.message || "删除知识片段失败", 500);
  }
}

/**
 * 删除单条知识片段。
 * 参数：
 * - req.params.id：片段 ID
 * 返回值：
 * - 标准 JSON 响应
 * 异常：
 * - 当片段不存在或删除失败时返回中文错误
 */
async function deleteFragment(req, res) {
  try {
    const fragmentId = Number(req.params.id);

    if (!Number.isInteger(fragmentId) || fragmentId < 1) {
      返回失败(res, "知识片段 ID 不合法");
      return;
    }

    const 删除结果 = await 片段模型.deleteFragmentById(fragmentId);

    if (!删除结果) {
      返回失败(res, "知识片段不存在", 404);
      return;
    }

    返回成功(res, null, "删除知识片段成功");
  } catch (error) {
    返回失败(res, error.message || "删除知识片段失败", 500);
  }
}

module.exports = {
  batchCreateFragments,
  getFragmentsByDocumentId,
  listFragments,
  updateFragment,
  deleteFragment,
  deleteFragmentsByDocumentId,
};
