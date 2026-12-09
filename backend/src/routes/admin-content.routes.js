const express = require("express");
const multer = require("multer");
const {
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
} = require("../controllers/admin-content.controller");
const { 身份认证中间件 } = require("../middlewares/auth.middleware");
const { 创建角色中间件 } = require("../middlewares/role.middleware");
const { 刷新数据库角色中间件 } = require("../middlewares/fresh-role.middleware");
const { 确保图片目录 } = require("../models/learning.model");

const router = express.Router();
const 仅管理员 = 创建角色中间件(["admin"]);

确保图片目录();

const 上传图片中间件 = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
}).single("file");

function 接收图片(req, res, next) {
  上传图片中间件(req, res, (错误) => {
    if (!错误) {
      next();
      return;
    }

    res.status(400).json({
      code: 400,
      data: null,
      message: 错误.code === "LIMIT_FILE_SIZE" ? "图片不能超过 5 MB" : "图片上传失败",
    });
  });
}

router.use(身份认证中间件);
router.use(刷新数据库角色中间件);

router.get("/source-documents", 仅管理员, 获取原始资料对照);
router.get("/tutorials", 仅管理员, 获取教程列表);
router.post("/tutorials", 仅管理员, 新建教程);
router.get("/tutorials/:id", 仅管理员, 获取教程详情);
router.put("/tutorials/:id", 仅管理员, 修改教程);
router.post("/tutorials/:id/publish", 仅管理员, (req, res) => 变更教程状态(req, res, "publish"));
router.post("/tutorials/:id/withdraw", 仅管理员, (req, res) => 变更教程状态(req, res, "withdraw"));
router.post("/tutorials/:id/to-draft", 仅管理员, (req, res) => 变更教程状态(req, res, "to_draft"));
router.post("/tutorials/:id/steps", 仅管理员, 新建步骤);
router.put("/tutorials/:id/steps/order", 仅管理员, 调整步骤顺序);
router.put("/steps/:id", 仅管理员, 修改步骤);
router.post("/steps/:id/publish", 仅管理员, (req, res) => 变更步骤状态(req, res, "publish"));
router.post("/steps/:id/withdraw", 仅管理员, (req, res) => 变更步骤状态(req, res, "withdraw"));
router.post("/steps/:id/to-draft", 仅管理员, (req, res) => 变更步骤状态(req, res, "to_draft"));
router.delete("/steps/:id", 仅管理员, 删除步骤);
router.post("/faqs", 仅管理员, 新建常见问题);
router.put("/faqs/:id", 仅管理员, 修改常见问题);
router.post("/faqs/:id/publish", 仅管理员, (req, res) => 变更常见问题状态(req, res, "publish"));
router.post("/faqs/:id/withdraw", 仅管理员, (req, res) => 变更常见问题状态(req, res, "withdraw"));
router.post("/faqs/:id/to-draft", 仅管理员, (req, res) => 变更常见问题状态(req, res, "to_draft"));
router.post("/assets", 仅管理员, 接收图片, 上传图片);
router.get("/assets/:id", 仅管理员, 获取管理图片);
router.delete("/assets/:id", 仅管理员, 删除图片);

module.exports = router;
