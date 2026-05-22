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

const router = express.Router();

// 所有片段接口均需登录
router.use(身份认证中间件);

// 所有登录用户可查询片段
router.get("/", 创建角色中间件(["admin", "maintainer", "consumer"]), listFragments);
router.get("/document/:documentId", 创建角色中间件(["admin", "maintainer", "consumer"]), getFragmentsByDocumentId);

// 管理员和维护人员可批量创建片段
router.post("/", 创建角色中间件(["admin", "maintainer"]), batchCreateFragments);
router.put("/:id", 创建角色中间件(["admin", "maintainer"]), updateFragment);

// 仅管理员可删除片段
router.delete("/:id", 创建角色中间件(["admin"]), deleteFragment);
router.delete("/document/:documentId", 创建角色中间件(["admin"]), deleteFragmentsByDocumentId);

module.exports = router;
