#!/usr/bin/env node

/**
 * 第 15.5 节的本机耗时测量。
 * 学习端搜索打在种子教程上。1000 条片段检索使用临时库，向量用模拟向量，不是真实模型。
 * 密钥在进程里临时生成，不写进仓库。
 */

const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const 临时目录 = fs.mkdtempSync(path.join(os.tmpdir(), "ai-kb-chapter15-perf-"));
process.env.DB_PATH = path.join(临时目录, "perf.db");
process.env.JWT_SECRET = crypto.randomBytes(32).toString("hex");
process.env.JWT_EXPIRES_IN = "2h";
process.env.AI_KB_ALLOW_MOCK_EMBEDDING = "true";
process.env.AI_KB_ENABLE_VECTOR_SEARCH = "false";

const { 初始化数据库 } = require("../src/db/init");
const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
} = require("../src/db/sqlite");
const 文档模型 = require("../src/models/document.model");
const 片段模型 = require("../src/models/fragment.model");
const 检索服务 = require("../src/services/search.service");
const app = require("../src/index");

const 正式次数 = 10;

function 汇总(样本) {
  const 总和 = 样本.reduce((累计, 值) => 累计 + 值, 0);

  return {
    次数: 样本.length,
    平均毫秒: Math.round((总和 / 样本.length) * 10) / 10,
    最小毫秒: Math.round(Math.min(...样本) * 10) / 10,
    最大毫秒: Math.round(Math.max(...样本) * 10) / 10,
    样本毫秒: 样本.map((值) => Math.round(值 * 10) / 10),
  };
}

async function 测多次(执行) {
  const 样本 = [];

  for (let 序号 = 0; 序号 < 正式次数 + 1; 序号 += 1) {
    const 开始 = performance.now();
    const 结果 = await 执行();

    if (序号 > 0) {
      样本.push(performance.now() - 开始);
    } else {
      结果.预热 = true;
    }
  }

  return 汇总(样本);
}

function 启动服务() {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => resolve(server));
  });
}

function 关闭服务(server) {
  return new Promise((resolve, reject) => {
    server.close((错误) => (错误 ? reject(错误) : resolve()));
  });
}

async function 请求(server, { method, pathName, body, token }) {
  const 端口 = server.address().port;
  const 开始 = performance.now();
  const 响应 = await fetch(`http://127.0.0.1:${端口}${pathName}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const 响应体 = await 响应.json();

  return {
    status: 响应.status,
    body: 响应体,
    耗时毫秒: performance.now() - 开始,
  };
}

async function 测量学习端搜索() {
  await 初始化数据库();
  const server = await 启动服务();

  try {
    const 登录 = await 请求(server, {
      method: "POST",
      pathName: "/api/users/login",
      body: { username: "learner", password: "learner123" },
    });

    if (登录.status !== 200) {
      throw new Error(`学员登录失败：${登录.status}`);
    }

    const token = 登录.body.data.token;

    async function 搜索(关键词) {
      return 请求(server, {
        method: "POST",
        pathName: "/api/learn/search",
        token,
        body: { keyword: 关键词 },
      });
    }

    await 搜索("curl");
    const 命中样本 = [];

    for (let 序号 = 0; 序号 < 正式次数; 序号 += 1) {
      const 结果 = await 搜索("curl");
      命中样本.push(结果.耗时毫秒);

      if (序号 === 0) {
        if (结果.status !== 200 || !Array.isArray(结果.body.data.list) || 结果.body.data.list.length === 0) {
          throw new Error(`学习端搜索 curl 没有命中：${JSON.stringify(结果.body)}`);
        }
      }
    }

    await 搜索("完全不存在的性能测试词");
    const 未找到样本 = [];
    let 未找到提示 = "";

    for (let 序号 = 0; 序号 < 正式次数; 序号 += 1) {
      const 结果 = await 搜索("完全不存在的性能测试词");
      未找到样本.push(结果.耗时毫秒);
      未找到提示 = 结果.body.message;
    }

    const 内容量 = await 查询单条(
      await 获取数据库实例(),
      `SELECT
        (SELECT COUNT(*) FROM tutorial_steps WHERE status = 'published') AS 步骤数,
        (SELECT COUNT(*) FROM faqs WHERE status = 'published') AS 问题数`,
    );

    return {
      已发布步骤数: 内容量.步骤数,
      已发布问题数: 内容量.问题数,
      命中curl: 汇总(命中样本),
      未找到: 汇总(未找到样本),
      未找到提示,
    };
  } finally {
    await 关闭服务(server);
  }
}

async function 准备一千条片段() {
  const 数据库 = await 获取数据库实例();
  const 用户 = await 查询单条(数据库, "SELECT id FROM users WHERE username = ?", ["admin"]);
  const 分类 = await 查询单条(
    数据库,
    "SELECT id FROM categories WHERE category_code = ?",
    ["api-integration"],
  );
  const 文档 = await 文档模型.createDocument({
    title: "1000 条片段性能测试文档",
    file_name: "benchmark.md",
    file_type: "md",
    file_path: "/benchmark/benchmark.md",
    category_id: 分类.id,
    upload_user_id: 用户.id,
    raw_text: "性能测试数据",
    process_status: "processed",
    chunk_count: 1000,
  });
  const 片段草稿列表 = Array.from({ length: 1000 }, (_, 索引) => ({
    document_id: 文档.id,
    category_id: 分类.id,
    chunk_index: 索引 + 1,
    chunk_title: `接口接入测试片段 ${索引 + 1}`,
    chunk_text: `灵境云 API 调用测试内容 ${索引 + 1}。包含 AccessKey 鉴权、请求参数、错误码 AUTH_401 和 submitTask 接口说明。`,
    keyword_hint: "灵境云,API,AccessKey,AUTH_401,submitTask",
    source_path: `性能测试 / 第 ${索引 + 1} 段`,
    vector_status: "pending",
  }));

  await 片段模型.batchCreateFragments(片段草稿列表);

  const 建全文开始 = performance.now();
  await 检索服务.确保全文检索索引已就绪();
  const 建全文毫秒 = performance.now() - 建全文开始;
  const 建向量开始 = performance.now();
  await 检索服务.确保检索向量索引已就绪();
  const 建向量毫秒 = performance.now() - 建向量开始;
  const 数量 = await 查询单条(数据库, "SELECT COUNT(*) AS total FROM knowledge_chunks");

  return {
    categoryId: 分类.id,
    userId: 用户.id,
    片段总数: 数量.total,
    本次插入: 1000,
    建全文索引毫秒: Math.round(建全文毫秒 * 10) / 10,
    建向量索引毫秒: Math.round(建向量毫秒 * 10) / 10,
    当前时间,
  };
}

async function 测量片段检索(准备结果) {
  const 全文 = await 测多次(() => 检索服务.ftsSearch({
    query_text: "AUTH_401 接口鉴权失败怎么办",
    category_id: 准备结果.categoryId,
    page: 1,
    page_size: 10,
    user_id: 准备结果.userId,
  }));
  const 混合 = await 测多次(() => 检索服务.hybridSearch({
    query_text: "灵境云 api 怎么调用",
    category_id: 准备结果.categoryId,
    page: 1,
    page_size: 10,
    user_id: 准备结果.userId,
  }));
  const 一次全文 = await 检索服务.ftsSearch({
    query_text: "AUTH_401 接口鉴权失败怎么办",
    category_id: 准备结果.categoryId,
    page: 1,
    page_size: 10,
    user_id: 准备结果.userId,
  });
  const 一次混合 = await 检索服务.hybridSearch({
    query_text: "灵境云 api 怎么调用",
    category_id: 准备结果.categoryId,
    page: 1,
    page_size: 10,
    user_id: 准备结果.userId,
  });

  return {
    全文,
    混合,
    全文命中: 一次全文.total,
    混合命中: 一次混合.total,
  };
}

async function main() {
  const 学习端 = await 测量学习端搜索();
  const 准备结果 = await 准备一千条片段();
  const 片段检索 = await 测量片段检索(准备结果);
  const 中央处理器 = os.cpus()[0]?.model || "未知";

  console.log(JSON.stringify({
    测量时间: new Date().toISOString(),
    node: process.version,
    中央处理器,
    方法: {
      学习端: "临时库初始化种子教程后，本机 127.0.0.1 随机端口登录 learner，对 POST /api/learn/search 各先预热 1 次，再计 10 次。耗时从发出 fetch 到读完 JSON。",
      片段检索: "同一临时库再插入 1000 条知识片段。索引建完之后，全文检索和混合检索各预热 1 次，再计 10 次服务函数耗时。混合检索的向量使用 AI_KB_ALLOW_MOCK_EMBEDDING 模拟向量，不是真实 BGE 模型，也不是外部 embedding API。",
    },
    学习端,
    片段规模: {
      片段总数: 准备结果.片段总数,
      本次插入: 准备结果.本次插入,
      建全文索引毫秒: 准备结果.建全文索引毫秒,
      建向量索引毫秒: 准备结果.建向量索引毫秒,
    },
    片段检索,
    目标毫秒: 3000,
  }, null, 2));
}

main()
  .catch((错误) => {
    console.error(`性能测量失败：${错误.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await 关闭数据库实例();
    fs.rmSync(临时目录, { recursive: true, force: true });
  });
