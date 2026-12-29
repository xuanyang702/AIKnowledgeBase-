const express = require("express");
const {
  registerUser,
  adminCreateUser,
  loginUser,
  getCurrentUser,
  changeOwnPassword,
  listUsers,
  updateUser,
  deleteUser,
} = require("../controllers/user.controller");
const { 身份认证中间件 } = require("../middlewares/auth.middleware");
const { 创建角色中间件 } = require("../middlewares/role.middleware");
const { 刷新数据库角色中间件 } = require("../middlewares/fresh-role.middleware");

const router = express.Router();
const 已登录 = [身份认证中间件, 刷新数据库角色中间件];
const 仅管理员 = [...已登录, 创建角色中间件(["admin"])];

// 用户注册与登录
router.post("/register", registerUser);
router.post("/login", loginUser);

// 当前用户信息。每次都从数据库重读状态和角色，禁用后旧令牌立刻失效。
router.get("/me", ...已登录, getCurrentUser);
router.put("/me/password", ...已登录, changeOwnPassword);

// 管理员用户管理接口
router.get("/", ...仅管理员, listUsers);
router.post("/", ...仅管理员, adminCreateUser);
router.put("/:id", ...仅管理员, updateUser);
router.delete("/:id", ...仅管理员, deleteUser);

module.exports = router;
