const 学习模型 = require("../models/learning.model");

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

function 处理错误(res, error, 默认消息) {
  返回失败(res, error.message || 默认消息, error.statusCode || 500);
}

function 读取正整数(值) {
  const 编号 = Number(值);

  if (!Number.isInteger(编号) || 编号 <= 0) {
    const error = new Error("编号不正确");
    error.statusCode = 400;
    throw error;
  }

  return 编号;
}

async function 获取教程列表(req, res) {
  try {
    const 列表 = await 学习模型.查询管理教程列表();
    返回成功(res, 列表, "获取教程列表成功");
  } catch (error) {
    处理错误(res, error, "获取教程列表失败");
  }
}

async function 新建教程(req, res) {
  try {
    const 教程 = await 学习模型.创建教程(req.body || {}, req.user.id);
    返回成功(res, 教程, "已保存为草稿", 201);
  } catch (error) {
    处理错误(res, error, "新建教程失败");
  }
}

async function 获取教程详情(req, res) {
  try {
    const 详情 = await 学习模型.查询管理教程详情(读取正整数(req.params.id));
    返回成功(res, 详情, "获取教程详情成功");
  } catch (error) {
    处理错误(res, error, "获取教程详情失败");
  }
}

async function 修改教程(req, res) {
  try {
    const 教程 = await 学习模型.更新教程(读取正整数(req.params.id), req.body || {}, req.user.id);
    返回成功(res, 教程, "教程已保存");
  } catch (error) {
    处理错误(res, error, "保存教程失败");
  }
}

async function 变更教程状态(req, res, 动作) {
  try {
    const 教程 = await 学习模型.变更内容状态(
      "tutorial",
      读取正整数(req.params.id),
      动作,
      req.user.id,
      req.body?.note,
    );
    await 学习模型.同步教程检索索引(教程.id);
    返回成功(res, 教程, "教程状态已更新");
  } catch (error) {
    处理错误(res, error, "更新教程状态失败");
  }
}

async function 新建步骤(req, res) {
  try {
    const 步骤 = await 学习模型.创建步骤(读取正整数(req.params.id), req.body || {}, req.user.id);
    返回成功(res, 步骤, "步骤已保存为草稿", 201);
  } catch (error) {
    处理错误(res, error, "新建步骤失败");
  }
}

async function 修改步骤(req, res) {
  try {
    const 步骤 = await 学习模型.更新步骤(读取正整数(req.params.id), req.body || {}, req.user.id);
    返回成功(res, 步骤, "步骤已保存");
  } catch (error) {
    处理错误(res, error, "保存步骤失败");
  }
}

async function 调整步骤顺序(req, res) {
  try {
    const 步骤列表 = await 学习模型.调整步骤顺序(
      读取正整数(req.params.id),
      req.body?.step_ids,
      req.user.id,
    );
    返回成功(res, 步骤列表, "步骤顺序已更新");
  } catch (error) {
    处理错误(res, error, "调整顺序失败");
  }
}

async function 变更步骤状态(req, res, 动作) {
  try {
    const 步骤 = await 学习模型.变更内容状态(
      "step",
      读取正整数(req.params.id),
      动作,
      req.user.id,
      req.body?.note,
    );
    返回成功(res, 步骤, "步骤状态已更新");
  } catch (error) {
    处理错误(res, error, "更新步骤状态失败");
  }
}

async function 删除步骤(req, res) {
  try {
    const 结果 = await 学习模型.删除或撤回步骤(读取正整数(req.params.id), req.user.id);
    返回成功(
      res,
      结果,
      结果.removed ? "步骤已删除" : "该步骤已有学习记录，已改为撤回",
    );
  } catch (error) {
    处理错误(res, error, "删除步骤失败");
  }
}

async function 新建常见问题(req, res) {
  try {
    const 问题 = await 学习模型.创建常见问题(req.body || {}, req.user.id);
    返回成功(res, 问题, "常见问题已保存为草稿", 201);
  } catch (error) {
    处理错误(res, error, "新建常见问题失败");
  }
}

async function 修改常见问题(req, res) {
  try {
    const 问题 = await 学习模型.更新常见问题(读取正整数(req.params.id), req.body || {}, req.user.id);
    返回成功(res, 问题, "常见问题已保存");
  } catch (error) {
    处理错误(res, error, "保存常见问题失败");
  }
}

async function 变更常见问题状态(req, res, 动作) {
  try {
    const 问题 = await 学习模型.变更内容状态(
      "faq",
      读取正整数(req.params.id),
      动作,
      req.user.id,
      req.body?.note,
    );
    返回成功(res, 问题, "常见问题状态已更新");
  } catch (error) {
    处理错误(res, error, "更新常见问题状态失败");
  }
}

async function 上传图片(req, res) {
  try {
    const 图片 = await 学习模型.保存教程图片({
      文件: req.file,
      教程编号: req.body?.tutorial_id,
      步骤编号: req.body?.step_id,
      问题编号: req.body?.faq_id,
      说明: req.body?.alt_text,
      操作人: req.user.id,
    });
    返回成功(res, {
      id: 图片.id,
      step_id: 图片.step_id,
      faq_id: 图片.faq_id,
      alt_text: 图片.alt_text,
      mime_type: 图片.mime_type,
    }, "图片已上传", 201);
  } catch (error) {
    处理错误(res, error, "上传图片失败");
  }
}

async function 获取管理图片(req, res) {
  try {
    const 图片 = await 学习模型.按图片编号查询(读取正整数(req.params.id));

    if (!图片) {
      返回失败(res, "图片不存在", 404);
      return;
    }

    res.setHeader("Content-Type", 图片.mime_type);
    res.sendFile(学习模型.读取图片文件(图片));
  } catch (error) {
    处理错误(res, error, "读取图片失败");
  }
}

async function 删除图片(req, res) {
  try {
    await 学习模型.删除教程图片(读取正整数(req.params.id), req.user.id);
    返回成功(res, null, "图片已删除");
  } catch (error) {
    处理错误(res, error, "删除图片失败");
  }
}

async function 获取原始资料对照(req, res) {
  try {
    const 列表 = await 学习模型.查询原始资料对照(req.query.keyword);
    返回成功(res, { list: 列表 }, "获取原始资料成功");
  } catch (error) {
    处理错误(res, error, "获取原始资料失败");
  }
}

module.exports = {
  获取教程列表,
  新建教程,
  获取教程详情,
  修改教程,
  变更教程状态,
  新建步骤,
  修改步骤,
  调整步骤顺序,
  变更步骤状态,
  删除步骤,
  新建常见问题,
  修改常见问题,
  变更常见问题状态,
  上传图片,
  获取管理图片,
  删除图片,
  获取原始资料对照,
};
