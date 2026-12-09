const express = require("express");
const {
  getCategoryTree,
  createCategory,
  updateCategory,
  deleteCategory,
  listCategories,
} = require("../controllers/category.controller");
const { 身份认证中间件 } = require("../middlewares/auth.middleware");
const { 创建角色中间件 } = require("../middlewares/role.middleware");
const { 刷新数据库角色中间件 } = require("../middlewares/fresh-role.middleware");

const router = express.Router();
const 仅管理员 = 创建角色中间件(["admin"]);

// 分类服务于原始资料，分类树也改为登录后仅管理员可访问
router.use(身份认证中间件);
router.use(刷新数据库角色中间件);

router.get("/tree", 仅管理员, getCategoryTree);
router.get("/", 仅管理员, listCategories);
router.post("/", 仅管理员, createCategory);
router.put("/:id", 仅管理员, updateCategory);
router.delete("/:id", 仅管理员, deleteCategory);

module.exports = router;
