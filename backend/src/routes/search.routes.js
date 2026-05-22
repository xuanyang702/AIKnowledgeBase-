const express = require("express");
const { search, hybridSearch } = require("../controllers/search.controller");
const { 身份认证中间件 } = require("../middlewares/auth.middleware");
const { 创建角色中间件 } = require("../middlewares/role.middleware");

const router = express.Router();

router.use(身份认证中间件);

router.post(
  "/",
  创建角色中间件(["admin", "maintainer", "consumer"]),
  search,
);

router.post(
  "/hybrid",
  创建角色中间件(["admin", "maintainer", "consumer"]),
  hybridSearch,
);

module.exports = router;
