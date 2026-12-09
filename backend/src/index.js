const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const { errorHandler } = require("./middlewares/errorHandler");
const { 初始化数据库 } = require("./db/init");
const userRoutes = require("./routes/user.routes");
const categoryRoutes = require("./routes/category.routes");
const documentRoutes = require("./routes/document.routes");
const fragmentRoutes = require("./routes/fragment.routes");
const searchRoutes = require("./routes/search.routes");
const searchLogRoutes = require("./routes/search-log.routes");
const learnRoutes = require("./routes/learn.routes");
const adminContentRoutes = require("./routes/admin-content.routes");
const { 预热文本向量模型 } = require("./utils/embedding-generator");

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// 配置跨域访问，便于前后端分离联调
app.use(cors());

// 配置 JSON 请求体解析
app.use(express.json());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 提供基础健康检查接口，便于验证服务是否启动成功
app.get("/health", (req, res) => {
  res.status(200).json({
    code: 200,
    data: {
      service: "AI知识库后端服务",
      status: "running",
      port,
    },
    message: "后端服务启动成功",
  });
});

// 挂载用户业务接口
app.use("/api/users", userRoutes);

// 挂载分类业务接口
app.use("/api/categories", categoryRoutes);

// 挂载文档业务接口
app.use("/api/documents", documentRoutes);

// 挂载知识片段业务接口
app.use("/api/fragments", fragmentRoutes);

// 挂载检索业务接口
app.use("/api/search", searchRoutes);

// 挂载检索日志业务接口
app.use("/api/search-logs", searchLogRoutes);

// 学习端只读取已发布教程和常见问题
app.use("/api/learn", learnRoutes);

// 教程、步骤、常见问题和图片只允许管理员维护
app.use("/api/admin", adminContentRoutes);

// 处理未匹配路由，统一返回中文提示
app.use((req, res, next) => {
  const error = new Error("请求的接口不存在");
  error.statusCode = 404;
  next(error);
});

// 统一错误处理中间件
app.use(errorHandler);

if (require.main === module) {
  初始化数据库()
    .then(async () => {
      if (process.env.AI_KB_ENABLE_VECTOR_SEARCH === "true") {
        await 预热文本向量模型();
      }
    })
    .then(() => {
      app.listen(port, () => {
        console.log(`AI知识库后端服务已启动，监听端口：${port}`);
      });
    })
    .catch((错误) => {
      console.error(`后端启动失败：${错误.message}`);
      process.exit(1);
    });
}

module.exports = app;
