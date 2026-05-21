const 分类模型 = require("../models/category.model");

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
 * 获取全部分类树形结构。
 * 参数：
 * - 无
 * 返回值：
 * - 标准 JSON 响应，返回完整分类树
 * 异常：
 * - 查询失败时返回中文错误
 */
async function getCategoryTree(req, res) {
  try {
    const 分类树 = await 分类模型.getCategoryTree();
    返回成功(res, 分类树, "获取分类树成功");
  } catch (error) {
    返回失败(res, error.message || "获取分类树失败", 500);
  }
}

/**
 * 创建分类。
 * 参数：
 * - req.body.parent_id：父分类 ID，可选
 * - req.body.category_name：分类名称
 * - req.body.category_code：分类编码
 * - req.body.sort_order：排序值，可选
 * - req.body.status：分类状态，可选
 * 返回值：
 * - 标准 JSON 响应，返回新建分类
 * 异常：
 * - 参数非法或创建失败时返回中文错误
 */
async function createCategory(req, res) {
  try {
    const { parent_id, category_name, category_code, sort_order, status } = req.body || {};

    if (!category_name || !category_code) {
      返回失败(res, "分类名称和分类编码不能为空");
      return;
    }

    const 新分类 = await 分类模型.createCategory({
      parent_id,
      category_name,
      category_code,
      sort_order,
      status,
    });

    返回成功(res, 新分类, "创建分类成功", 201);
  } catch (error) {
    返回失败(res, error.message || "创建分类失败", 500);
  }
}

/**
 * 更新分类。
 * 参数：
 * - req.params.id：分类 ID
 * - req.body：允许更新的分类字段
 * 返回值：
 * - 标准 JSON 响应，返回更新后的分类
 * 异常：
 * - 分类不存在、参数非法或更新失败时返回中文错误
 */
async function updateCategory(req, res) {
  try {
    const categoryId = Number(req.params.id);
    const 已存在分类 = await 分类模型.getCategoryById(categoryId);

    if (!已存在分类) {
      返回失败(res, "分类不存在", 404);
      return;
    }

    const 更新后分类 = await 分类模型.updateCategory(categoryId, req.body || {});
    返回成功(res, 更新后分类, "更新分类成功");
  } catch (error) {
    返回失败(res, error.message || "更新分类失败", 500);
  }
}

/**
 * 删除分类。
 * 参数：
 * - req.params.id：分类 ID
 * 返回值：
 * - 标准 JSON 响应
 * 异常：
 * - 分类不存在或删除失败时返回中文错误
 */
async function deleteCategory(req, res) {
  try {
    const categoryId = Number(req.params.id);
    const 删除结果 = await 分类模型.deleteCategory(categoryId);

    if (!删除结果) {
      返回失败(res, "分类不存在", 404);
      return;
    }

    返回成功(res, null, "删除分类成功");
  } catch (error) {
    返回失败(res, error.message || "删除分类失败", 500);
  }
}

/**
 * 分页查询分类列表。
 * 参数：
 * - req.query.page：页码
 * - req.query.page_size：每页数量
 * 返回值：
 * - 标准 JSON 响应，返回分页分类数据
 * 异常：
 * - 查询失败时返回中文错误
 */
async function listCategories(req, res) {
  try {
    const page = Number(req.query.page || 1);
    const pageSize = Number(req.query.page_size || 10);
    const 分页结果 = await 分类模型.listCategories({ page, pageSize });

    返回成功(
      res,
      {
        total: 分页结果.total,
        page: 分页结果.page,
        page_size: 分页结果.pageSize,
        list: 分页结果.list,
      },
      "查询分类列表成功",
    );
  } catch (error) {
    返回失败(res, error.message || "查询分类列表失败", 500);
  }
}

module.exports = {
  getCategoryTree,
  createCategory,
  updateCategory,
  deleteCategory,
  listCategories,
};
