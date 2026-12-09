const express = require("express");
const {
  获取已发布教程列表,
  获取已发布教程详情,
  记住学习位置,
  更新学习进度,
  搜索已发布内容,
  获取模拟首次返回,
  获取已发布图片,
} = require("../controllers/learn.controller");
const { 身份认证中间件 } = require("../middlewares/auth.middleware");
const { 创建角色中间件 } = require("../middlewares/role.middleware");
const { 刷新数据库角色中间件 } = require("../middlewares/fresh-role.middleware");

const router = express.Router();
const 已登录用户 = 创建角色中间件(["admin", "maintainer", "consumer"]);

router.use(身份认证中间件);
router.use(刷新数据库角色中间件);

router.get("/tutorials", 已登录用户, 获取已发布教程列表);
router.get("/tutorials/:tutorialKey", 已登录用户, 获取已发布教程详情);
router.put("/tutorials/:tutorialKey/position", 已登录用户, 记住学习位置);
router.put("/tutorials/:tutorialKey/steps/:stepKey/progress", 已登录用户, 更新学习进度);
router.post("/search", 已登录用户, 搜索已发布内容);
router.get("/mock/deepseek-first-response", 已登录用户, 获取模拟首次返回);
router.get("/assets/:id", 已登录用户, 获取已发布图片);

module.exports = router;
