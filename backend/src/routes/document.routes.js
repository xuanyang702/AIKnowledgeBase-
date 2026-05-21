const express = require("express");
const {
  createDocument,
  getDocumentById,
  listDocuments,
  updateDocument,
  deleteDocument,
} = require("../controllers/document.controller");
const { 身份认证中间件 } = require("../middlewares/auth.middleware");
const { 创建角色中间件 } = require("../middlewares/role.middleware");

const router = express.Router();

// 所有文档接口均需登录
router.use(身份认证中间件);

// 所有登录用户可查询文档
router.get("/", 创建角色中间件(["admin", "maintainer", "consumer"]), listDocuments);
router.get("/:id", 创建角色中间件(["admin", "maintainer", "consumer"]), getDocumentById);

// 管理员和维护人员可创建、更新文档
router.post("/", 创建角色中间件(["admin", "maintainer"]), createDocument);
router.put("/:id", 创建角色中间件(["admin", "maintainer"]), updateDocument);

// 仅管理员可删除文档
router.delete("/:id", 创建角色中间件(["admin"]), deleteDocument);

module.exports = router;
