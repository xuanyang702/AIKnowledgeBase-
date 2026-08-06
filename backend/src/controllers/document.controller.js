const 文档模型 = require("../models/document.model");
const 文档服务 = require("../services/document.service");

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
 * 创建文档记录。
 * 参数：
 * - req.body.title：文档标题
 * - req.body.file_name：原始文件名
 * - req.body.file_type：文件类型
 * - req.body.file_path：文件路径
 * - req.body.category_id：分类 ID
 * - req.body.raw_text：原始文本
 * 返回值：
 * - 标准 JSON 响应，返回新建文档记录
 * 异常：
 * - 参数非法或创建失败时返回中文错误
 */
async function createDocument(req, res) {
  try {
    if (req.file) {
      const {
        title,
        category_id,
        source_url,
        source_status,
        verification_status,
        corpus_tier,
      } = req.body || {};

      if (category_id === undefined || !String(category_id).trim()) {
        返回失败(res, "分类不能为空");
        return;
      }

      const 新文档 = await 文档服务.处理上传文档({
        title,
        category_id,
        upload_user_id: req.user.id,
        file: req.file,
        source_url,
        source_status,
        verification_status,
        corpus_tier,
      });

      返回成功(res, 新文档, "上传并处理文档成功", 201);
      return;
    }

    const {
      title,
      file_name,
      file_type,
      file_path,
      category_id,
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
    } = req.body || {};

    if (!title || !file_name || !file_type || !file_path || category_id === undefined || raw_text === undefined) {
      返回失败(res, "文档标题、文件名、文件类型、文件路径、分类和正文不能为空");
      return;
    }

    const 新文档 = await 文档模型.createDocument({
      title,
      file_name,
      file_type,
      file_path,
      category_id,
      upload_user_id: req.user.id,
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
    });

    返回成功(res, 新文档, "创建文档成功", 201);
  } catch (error) {
    返回失败(res, error.message || "创建文档失败", 500);
  }
}

/**
 * 根据 ID 查询文档。
 * 参数：
 * - req.params.id：文档 ID
 * 返回值：
 * - 标准 JSON 响应，返回文档详情
 * 异常：
 * - 文档不存在或查询失败时返回中文错误
 */
async function getDocumentById(req, res) {
  try {
    const documentId = Number(req.params.id);
    const 文档信息 = await 文档模型.getDocumentById(documentId);

    if (!文档信息) {
      返回失败(res, "文档不存在", 404);
      return;
    }

    返回成功(res, 文档信息, "获取文档详情成功");
  } catch (error) {
    返回失败(res, error.message || "获取文档详情失败", 500);
  }
}

/**
 * 分页查询文档。
 * 参数：
 * - req.query.page：页码
 * - req.query.page_size：每页数量
 * - req.query.category_id：分类筛选，可选
 * - req.query.process_status：状态筛选，可选
 * 返回值：
 * - 标准 JSON 响应，返回分页文档数据
 * 异常：
 * - 查询失败时返回中文错误
 */
async function listDocuments(req, res) {
  try {
    const page = Number(req.query.page || 1);
    const pageSize = Number(req.query.page_size || 10);
    const categoryId = req.query.category_id !== undefined
      ? Number(req.query.category_id)
      : undefined;
    const processStatus = req.query.process_status;

    const 分页结果 = await 文档模型.listDocuments({
      page,
      pageSize,
      category_id: categoryId,
      process_status: processStatus,
    });

    返回成功(
      res,
      {
        total: 分页结果.total,
        page: 分页结果.page,
        page_size: 分页结果.pageSize,
        list: 分页结果.list,
      },
      "查询文档列表成功",
    );
  } catch (error) {
    返回失败(res, error.message || "查询文档列表失败", 500);
  }
}

/**
 * 更新文档信息。
 * 参数：
 * - req.params.id：文档 ID
 * - req.body：允许更新的文档字段
 * 返回值：
 * - 标准 JSON 响应，返回更新后的文档
 * 异常：
 * - 文档不存在、参数非法或更新失败时返回中文错误
 */
async function updateDocument(req, res) {
  try {
    const documentId = Number(req.params.id);
    const 已存在文档 = await 文档模型.getDocumentById(documentId);

    if (!已存在文档) {
      返回失败(res, "文档不存在", 404);
      return;
    }

    const 更新后文档 = await 文档模型.updateDocument(documentId, req.body || {});
    返回成功(res, 更新后文档, "更新文档成功");
  } catch (error) {
    返回失败(res, error.message || "更新文档失败", 500);
  }
}

/**
 * 删除文档。
 * 参数：
 * - req.params.id：文档 ID
 * 返回值：
 * - 标准 JSON 响应
 * 异常：
 * - 文档不存在或删除失败时返回中文错误
 */
async function deleteDocument(req, res) {
  try {
    const documentId = Number(req.params.id);
    const 删除结果 = await 文档模型.deleteDocument(documentId);

    if (!删除结果) {
      返回失败(res, "文档不存在", 404);
      return;
    }

    返回成功(res, null, "删除文档成功");
  } catch (error) {
    返回失败(res, error.message || "删除文档失败", 500);
  }
}

module.exports = {
  createDocument,
  getDocumentById,
  listDocuments,
  updateDocument,
  deleteDocument,
};
