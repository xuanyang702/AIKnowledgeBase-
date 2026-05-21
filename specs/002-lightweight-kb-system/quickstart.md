# 快速开始：轻量级知识库系统

## 1. 环境要求

- Node.js 20.x
- 支持 FTS5 的 SQLite 3
- 已安装 sqlite-vec 0.1.1
- 本地可运行 `bge-small-zh-v1.5`

## 2. 初始化步骤

### 2.1 安装依赖

前端：

```bash
cd frontend
npm install
```

后端：

```bash
cd backend
npm install
```

### 2.2 初始化数据库

```bash
cd backend
npm run db:init
```

说明：
- 创建 7 张核心业务表
- 初始化默认五大分类
- 初始化 FTS5 与 sqlite-vec 索引结构
- 初始化默认管理员账号

### 2.3 配置本地模型

```bash
cd backend
npm run model:check
```

说明：
- 校验 `bge-small-zh-v1.5` 是否可本地调用
- 输出向量维度与模型可用性检查结果

## 3. 启动方式

### 3.1 启动后端

```bash
cd backend
npm run dev
```

### 3.2 启动前端

```bash
cd frontend
npm run dev
```

## 4. 最小验证流程

1. 使用管理员账号登录
2. 检查默认五大分类是否已生成
3. 上传一份 `.md`、`.txt` 或 `.pdf` 文档
4. 查看处理结果与片段数量
5. 执行一次全文检索
6. 执行一次向量检索
7. 执行一次混合检索
8. 查看检索日志是否已记录

## 5. 性能验证

### 5.1 构造基线数据

```bash
cd backend
npm run seed:benchmark
```

### 5.2 运行检索性能测试

```bash
cd backend
npm run test:search-performance
```

目标：
- 1000 条知识片段下，平均检索响应时间不超过 3 秒

### 5.3 运行文档处理性能测试

```bash
cd backend
npm run test:document-performance
```

目标：
- 单文档处理时间不超过 5 秒

## 6. 单机部署方案说明

- 前端构建产物部署为静态资源
- 后端通过 `node` 直接运行
- SQLite 数据文件、本地上传目录、模型目录都放在同一台机器
- 不依赖 Docker、外部数据库、外部缓存或外部向量服务

## 7. 交付验收清单

- 前后端均可正常启动
- 管理员可登录
- 默认分类存在
- 文档上传、清洗、切分正常
- 全文检索、向量检索、混合检索正常
- 日志写入正常
- 性能指标达标
