const 学习模型 = require("../models/learning.model");
const { 模拟首次调用返回 } = require("../data/deepseek-first-call-mock");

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

async function 获取已发布教程列表(req, res) {
  try {
    const 列表 = await 学习模型.查询已发布教程列表(req.user.id);
    返回成功(res, 列表, "获取教程列表成功");
  } catch (error) {
    处理错误(res, error, "获取教程列表失败");
  }
}

async function 获取已发布教程详情(req, res) {
  try {
    const 详情 = await 学习模型.查询已发布教程详情(req.params.tutorialKey, req.user.id);
    返回成功(res, 详情, "获取教程成功");
  } catch (error) {
    处理错误(res, error, "获取教程失败");
  }
}

async function 记住学习位置(req, res) {
  try {
    const 详情 = await 学习模型.记住学习位置(
      req.params.tutorialKey,
      req.body?.step_key,
      req.user.id,
    );
    返回成功(res, 详情.progress, "已记住学习位置");
  } catch (error) {
    处理错误(res, error, "保存学习位置失败");
  }
}

async function 更新学习进度(req, res) {
  try {
    const 结果 = await 学习模型.更新学习进度(
      req.params.tutorialKey,
      req.params.stepKey,
      req.body?.status,
      req.user.id,
    );
    返回成功(res, 结果, "已更新学习进度");
  } catch (error) {
    处理错误(res, error, "更新学习进度失败");
  }
}

async function 搜索已发布内容(req, res) {
  try {
    const 列表 = await 学习模型.搜索已发布内容(req.body?.keyword);
    返回成功(
      res,
      { list: 列表, total: 列表.length },
      列表.length > 0 ? "搜索完成" : "未找到相关内容",
    );
  } catch (error) {
    处理错误(res, error, "搜索失败");
  }
}

function 获取模拟首次返回(req, res) {
  返回成功(res, 模拟首次调用返回, "这是模拟数据，不是真实调用结果");
}

async function 获取已发布图片(req, res) {
  try {
    const 图片 = await 学习模型.按图片编号查询(Number(req.params.id));

    if (!学习模型.图片是否对学员可见(图片)) {
      返回失败(res, "图片不存在", 404);
      return;
    }

    res.setHeader("Content-Type", 图片.mime_type);
    res.setHeader("Cache-Control", "private, max-age=3600");
    res.sendFile(学习模型.读取图片文件(图片));
  } catch (error) {
    处理错误(res, error, "读取图片失败");
  }
}

module.exports = {
  获取已发布教程列表,
  获取已发布教程详情,
  记住学习位置,
  更新学习进度,
  搜索已发布内容,
  获取模拟首次返回,
  获取已发布图片,
};
