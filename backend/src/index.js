const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");
const { errorHandler } = require("./middlewares/errorHandler");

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

// 处理未匹配路由，统一返回中文提示
app.use((req, res, next) => {
  const error = new Error("请求的接口不存在");
  error.statusCode = 404;
  next(error);
});

// 统一错误处理中间件
app.use(errorHandler);

app.listen(port, () => {
  console.log(`AI知识库后端服务已启动，监听端口：${port}`);
});
