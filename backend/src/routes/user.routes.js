const express = require("express");
const {
  registerUser,
  adminCreateUser,
  loginUser,
  getCurrentUser,
  listUsers,
  updateUser,
  deleteUser,
} = require("../controllers/user.controller");
const { 身份认证中间件 } = require("../middlewares/auth.middleware");
const { 创建角色中间件 } = require("../middlewares/role.middleware");

const router = express.Router();

// 用户注册与登录
router.post("/register", registerUser);
router.post("/login", loginUser);

// 当前用户信息
router.get("/me", 身份认证中间件, getCurrentUser);

// 管理员用户管理接口
router.get("/", 身份认证中间件, 创建角色中间件(["admin"]), listUsers);
router.post("/", 身份认证中间件, 创建角色中间件(["admin"]), adminCreateUser);
router.put("/:id", 身份认证中间件, 创建角色中间件(["admin"]), updateUser);
router.delete("/:id", 身份认证中间件, 创建角色中间件(["admin"]), deleteUser);

module.exports = router;
