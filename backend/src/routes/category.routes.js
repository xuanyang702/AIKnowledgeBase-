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

const router = express.Router();

// 公开分类树接口
router.get("/tree", getCategoryTree);

// 所有登录用户可分页查询分类列表
router.get("/", 身份认证中间件, 创建角色中间件(["admin", "maintainer", "consumer"]), listCategories);

// 管理与维护角色可新增、修改分类
router.post("/", 身份认证中间件, 创建角色中间件(["admin", "maintainer"]), createCategory);
router.put("/:id", 身份认证中间件, 创建角色中间件(["admin", "maintainer"]), updateCategory);

// 仅管理员可删除分类
router.delete("/:id", 身份认证中间件, 创建角色中间件(["admin"]), deleteCategory);

module.exports = router;
