const express = require("express");
const {
  createSearchLog,
  listSearchLogs,
  listMySearchLogs,
  deleteSearchLog,
} = require("../controllers/search-log.controller");
const { 身份认证中间件 } = require("../middlewares/auth.middleware");
const { 创建角色中间件 } = require("../middlewares/role.middleware");
const { 刷新数据库角色中间件 } = require("../middlewares/fresh-role.middleware");

const router = express.Router();

router.use(身份认证中间件);
router.use(刷新数据库角色中间件);

router.post(
  "/",
  创建角色中间件(["admin", "maintainer", "consumer"]),
  createSearchLog,
);

router.get(
  "/",
  创建角色中间件(["admin"]),
  listSearchLogs,
);

router.get(
  "/mine",
  创建角色中间件(["admin", "maintainer", "consumer"]),
  listMySearchLogs,
);

router.delete(
  "/:id",
  创建角色中间件(["admin"]),
  deleteSearchLog,
);

module.exports = router;
