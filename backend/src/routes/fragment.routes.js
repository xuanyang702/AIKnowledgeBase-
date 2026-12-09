const express = require("express");
const {
  batchCreateFragments,
  getFragmentsByDocumentId,
  listFragments,
  updateFragment,
  deleteFragment,
  deleteFragmentsByDocumentId,
} = require("../controllers/fragment.controller");
const { 身份认证中间件 } = require("../middlewares/auth.middleware");
const { 创建角色中间件 } = require("../middlewares/role.middleware");
const { 刷新数据库角色中间件 } = require("../middlewares/fresh-role.middleware");

const router = express.Router();

// 知识片段属于原始资料，只允许管理员访问
router.use(身份认证中间件);
router.use(刷新数据库角色中间件);

router.get("/", 创建角色中间件(["admin"]), listFragments);
router.get("/document/:documentId", 创建角色中间件(["admin"]), getFragmentsByDocumentId);
router.post("/", 创建角色中间件(["admin"]), batchCreateFragments);
router.put("/:id", 创建角色中间件(["admin"]), updateFragment);
router.delete("/:id", 创建角色中间件(["admin"]), deleteFragment);
router.delete("/document/:documentId", 创建角色中间件(["admin"]), deleteFragmentsByDocumentId);

module.exports = router;
