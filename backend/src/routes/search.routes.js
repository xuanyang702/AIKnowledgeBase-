const express = require("express");
const {
  search,
  ftsSearch,
  vectorSearch,
  hybridSearch,
} = require("../controllers/search.controller");
const { 身份认证中间件 } = require("../middlewares/auth.middleware");
const { 创建角色中间件 } = require("../middlewares/role.middleware");
const { 刷新数据库角色中间件 } = require("../middlewares/fresh-role.middleware");

const router = express.Router();
const 仅管理员 = 创建角色中间件(["admin"]);

// 现有检索查的是原始资料，普通用户和维护员都不能调用
router.use(身份认证中间件);
router.use(刷新数据库角色中间件);

router.post("/", 仅管理员, search);
router.post("/fts", 仅管理员, ftsSearch);
router.post("/vector", 仅管理员, vectorSearch);
router.post("/hybrid", 仅管理员, hybridSearch);

module.exports = router;
