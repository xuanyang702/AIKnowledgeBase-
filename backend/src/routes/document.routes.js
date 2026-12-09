const express = require("express");
const multer = require("multer");
const {
  createDocument,
  getDocumentById,
  listDocuments,
  updateDocument,
  deleteDocument,
} = require("../controllers/document.controller");
const { 身份认证中间件 } = require("../middlewares/auth.middleware");
const { 创建角色中间件 } = require("../middlewares/role.middleware");
const { 刷新数据库角色中间件 } = require("../middlewares/fresh-role.middleware");
const {
  默认上传目录,
  确保上传目录存在,
  生成存储文件名,
} = require("../services/document.service");

const router = express.Router();
确保上传目录存在();

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 默认上传目录);
  },
  filename(req, file, cb) {
    cb(null, 生成存储文件名(file.originalname));
  },
});

const upload = multer({
  storage,
});

// 原始资料只允许管理员访问，并且每次都从数据库重新确认角色和账号状态
router.use(身份认证中间件);
router.use(刷新数据库角色中间件);

router.get("/", 创建角色中间件(["admin"]), listDocuments);
router.get("/:id", 创建角色中间件(["admin"]), getDocumentById);
router.post("/", 创建角色中间件(["admin"]), upload.single("file"), createDocument);
router.put("/:id", 创建角色中间件(["admin"]), updateDocument);
router.delete("/:id", 创建角色中间件(["admin"]), deleteDocument);

module.exports = router;
