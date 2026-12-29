const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const 临时目录 = fs.mkdtempSync(
  path.join(os.tmpdir(), "ai-knowledge-search-routes-"),
);
const 测试数据库路径 = path.join(临时目录, "search-routes.db");

process.env.DB_PATH = 测试数据库路径;
process.env.JWT_SECRET = "search-route-secret";
process.env.JWT_EXPIRES_IN = "2h";
process.env.AI_KB_ALLOW_MOCK_EMBEDDING = "true";

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const { 加载向量扩展 } = require("../../src/db/init-vec");
const userRoutes = require("../../src/routes/user.routes");
const searchRoutes = require("../../src/routes/search.routes");
const searchLogRoutes = require("../../src/routes/search-log.routes");

async function 初始化测试数据库() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);
  await 执行语句(数据库, "DELETE FROM search_logs");
  await 执行语句(数据库, "DELETE FROM knowledge_chunks");
  await 执行语句(数据库, "DELETE FROM documents");
  await 执行语句(数据库, "DELETE FROM user_roles");
  await 执行语句(数据库, "DELETE FROM roles");
  await 执行语句(数据库, "DELETE FROM categories");
  await 执行语句(数据库, "DELETE FROM users");

  const 当前时间 = new Date().toISOString();
  const 分类写入结果 = await 执行语句(
    数据库,
    `INSERT INTO categories (
      parent_id,
      category_name,
      category_code,
      sort_order,
      status,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [null, "检索接口分类", "search-route-category", 1, "active", 当前时间, 当前时间],
  );

  return {
    数据库,
    categoryId: 分类写入结果.lastID,
  };
}

async function 发送请求(server, { method, pathName, body, token }) {
  const address = server.address();
  const url = `http://127.0.0.1:${address.port}${pathName}`;
  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  return {
    status: response.status,
    body: await response.json(),
  };
}

async function 创建测试服务() {
  const app = express();
  app.use(express.json());
  app.use("/api/users", userRoutes);
  app.use("/api/search", searchRoutes);
  app.use("/api/search-logs", searchLogRoutes);

  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });
}

async function 注册并登录(server, { username, displayName, roleKey }) {
  await 发送请求(server, {
    method: "POST",
    pathName: "/api/users/register",
    body: {
      username,
      password: "12345678",
      display_name: displayName,
    },
  });

  if (roleKey && roleKey !== "consumer") {
    const 数据库 = await 获取数据库实例();
    const 用户记录 = await 查询单条(
      数据库,
      "SELECT id FROM users WHERE username = ?",
      [username],
    );
    const 当前时间 = new Date().toISOString();
    const 角色写入结果 = await 执行语句(
      数据库,
      "INSERT INTO roles (role_key, role_name, created_at) VALUES (?, ?, ?)",
      [
        roleKey,
        roleKey === "admin" ? "系统管理员" : "知识维护人员",
        当前时间,
      ],
    );
    await 执行语句(
      数据库,
      "DELETE FROM user_roles WHERE user_id = ?",
      [用户记录.id],
    );
    await 执行语句(
      数据库,
      "INSERT INTO user_roles (user_id, role_id, created_at) VALUES (?, ?, ?)",
      [用户记录.id, 角色写入结果.lastID, 当前时间],
    );
  }

  const 登录结果 = await 发送请求(server, {
    method: "POST",
    pathName: "/api/users/login",
    body: {
      username,
      password: "12345678",
    },
  });

  return 登录结果.body.data.token;
}

async function 创建测试文档({
  title,
  fileName,
  categoryId,
  userId,
}) {
  const 数据库 = await 获取数据库实例();
  const 当前时间 = new Date().toISOString();
  const 写入结果 = await 执行语句(
    数据库,
    `INSERT INTO documents (
      title,
      file_name,
      file_type,
      file_path,
      category_id,
      upload_user_id,
      raw_text,
      process_status,
      process_message,
      chunk_count,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      fileName,
      "md",
      `/uploads/${fileName}`,
      categoryId,
      userId,
      `${title} 原始正文`,
      "processed",
      null,
      0,
      当前时间,
      当前时间,
    ],
  );

  return 写入结果.lastID;
}

async function 创建测试片段({
  documentId,
  categoryId,
  chunkIndex,
  chunkTitle,
  chunkText,
  keywordHint,
  updatedAt,
}) {
  const 数据库 = await 获取数据库实例();
  const 时间 = updatedAt || new Date().toISOString();
  const 写入结果 = await 执行语句(
    数据库,
    `INSERT INTO knowledge_chunks (
      document_id,
      category_id,
      chunk_index,
      chunk_title,
      chunk_text,
      keyword_hint,
      source_path,
      vector_status,
      created_at,
      updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      documentId,
      categoryId,
      chunkIndex,
      chunkTitle,
      chunkText,
      keywordHint ?? null,
      `第${chunkIndex + 1}段`,
      "success",
      时间,
      时间,
    ],
  );

  return 写入结果.lastID;
}

test("混合检索接口应按术语命中优先并写入检索日志", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-admin",
      displayName: "检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const 文档一 = await 创建测试文档({
      title: "鉴权排障手册",
      fileName: "auth-guide.md",
      categoryId,
      userId,
    });
    const 文档二 = await 创建测试文档({
      title: "通用排障说明",
      fileName: "general-guide.md",
      categoryId,
      userId,
    });

    const 精确命中片段ID = await 创建测试片段({
      documentId: 文档一,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "错误码 AUTH_401 处理",
      chunkText: "当接口返回 AUTH_401 时，需要检查令牌是否过期并重新登录。",
      keywordHint: "AUTH_401,令牌过期,鉴权",
      updatedAt: "2026-05-21T10:00:00.000Z",
    });
    await 创建测试片段({
      documentId: 文档二,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "访问控制说明",
      chunkText: "当用户无法访问资源时，可以先核对权限配置和接口路径。",
      keywordHint: "权限,访问控制",
      updatedAt: "2026-05-21T11:00:00.000Z",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search",
      token: adminToken,
      body: {
        query_text: "AUTH_401 怎么处理",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.message, "混合检索成功");
    assert.equal(检索结果.body.data.search_mode, "hybrid");
    assert.equal(检索结果.body.data.list.length, 2);
    assert.equal(检索结果.body.data.list[0].id, 精确命中片段ID);
    assert.equal(检索结果.body.data.list[0].term_hit, true);
    assert.equal(检索结果.body.data.list[0].document_title, "鉴权排障手册");
    assert.equal(typeof 检索结果.body.data.guide, "object");
    assert.equal(检索结果.body.data.guide.platform_hint, "通用平台");
    assert.match(检索结果.body.data.guide.title, /AUTH_401 怎么处理/);
    assert.match(检索结果.body.data.guide.core_answer, /检查令牌是否过期/);
    assert.ok(Array.isArray(检索结果.body.data.guide.steps));
    assert.equal(检索结果.body.data.guide.steps.length > 0, true);
    assert.match(检索结果.body.data.guide.steps.join(" "), /令牌|重新登录|鉴权/);
    assert.ok(Array.isArray(检索结果.body.data.guide.preparation));
    assert.ok(Array.isArray(检索结果.body.data.guide.authentication));
    assert.ok(Array.isArray(检索结果.body.data.guide.call_steps));
    assert.ok(Array.isArray(检索结果.body.data.guide.result_query));
    assert.ok(Array.isArray(检索结果.body.data.guide.common_errors));
    assert.ok(Array.isArray(检索结果.body.data.guide.references?.authentication));
    assert.equal(typeof 检索结果.body.data.guide.references.authentication[0].document_title, "string");
    assert.equal(typeof 检索结果.body.data.guide.references.authentication[0].source_path, "string");
    assert.match(检索结果.body.data.guide.authentication.join(" "), /令牌|鉴权/);
    assert.match(检索结果.body.data.guide.common_errors.join(" "), /401|过期|权限|错误/);

    const 日志列表结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/search-logs?page=1&page_size=10&search_mode=hybrid",
      token: adminToken,
    });

    assert.equal(日志列表结果.status, 200);
    assert.equal(日志列表结果.body.data.total, 1);
    assert.equal(日志列表结果.body.data.list[0].query_text, "AUTH_401 怎么处理");
    assert.equal(日志列表结果.body.data.list[0].top_chunk_id, 精确命中片段ID);
  } finally {
    server.close();
  }
});

test("混合检索遇到不存在的分类 ID 时仍应返回检索结果", async () => {
  await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-invalid-category-admin",
      displayName: "无效分类检索管理员",
      roleKey: "admin",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/hybrid",
      token: adminToken,
      body: {
        query_text: "京东灵境云怎么调用",
        category_id: 999999,
        audience_mode: "beginner",
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.code, 200);
    assert.equal(检索结果.body.data.search_mode, "hybrid");
  } finally {
    server.close();
  }
});

test("全文检索接口应返回全文模式结果并写入 fts 日志", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-fts-admin",
      displayName: "全文检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const 文档ID = await 创建测试文档({
      title: "全文命中文档",
      fileName: "fts-only.md",
      categoryId,
      userId,
    });

    const 目标片段ID = await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "AUTH_403 权限错误",
      chunkText: "当出现 AUTH_403 时，需要检查用户权限和角色配置。",
      keywordHint: "AUTH_403,权限,角色",
      updatedAt: "2026-05-21T12:00:00.000Z",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/fts",
      token: adminToken,
      body: {
        query_text: "AUTH_403",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.message, "全文检索成功");
    assert.equal(检索结果.body.data.search_mode, "fts");
    assert.equal(检索结果.body.data.list[0].id, 目标片段ID);
    assert.equal(typeof 检索结果.body.data.list[0].fts_score, "number");

    const 日志结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/search-logs?page=1&page_size=10&search_mode=fts",
      token: adminToken,
    });

    assert.equal(日志结果.status, 200);
    assert.equal(日志结果.body.data.total, 1);
    assert.equal(日志结果.body.data.list[0].search_mode, "fts");
  } finally {
    server.close();
  }
});

test("全文检索接口应支持从自然语言问句中提取关键术语后命中文档", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-fts-natural-admin",
      displayName: "全文自然语言检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const 文档ID = await 创建测试文档({
      title: "京东云灵境 API 调用说明",
      fileName: "jdcloud-api-guide.md",
      categoryId,
      userId,
    });

    const 目标片段ID = await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "API 调用信息",
      chunkText: "京东云灵境平台 API 调用时，请先准备 ApiKey，再调用 submitTask 接口提交异步任务。",
      keywordHint: "京东云,API调用,ApiKey,submitTask",
      updatedAt: "2026-05-21T12:30:00.000Z",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/fts",
      token: adminToken,
      body: {
        query_text: "京东云的api怎么调用",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.data.search_mode, "fts");
    assert.equal(检索结果.body.data.total, 1);
    assert.equal(检索结果.body.data.list[0].id, 目标片段ID);
    assert.match(检索结果.body.data.list[0].chunk_text, /ApiKey|submitTask/);
    // 管理端全文检索在初学者模式下也会带回引导，页面直接读取 guide。引导内容应来自命中的原文。
    assert.equal(typeof 检索结果.body.data.guide, "object");
    assert.match(检索结果.body.data.guide.core_answer, /ApiKey|submitTask/);
  } finally {
    server.close();
  }
});

test("混合检索接口应为 API 调用问题返回更细的步骤化引导区块", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-guide-admin",
      displayName: "引导信息管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const 文档ID = await 创建测试文档({
      title: "京东云灵境 API 调用指南",
      fileName: "lingjing-guide.md",
      categoryId,
      userId,
    });

    await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "调用前准备",
      chunkText: "调用接口前需要先申请 ApiKey，并确认账号权限和平台开通状态。",
      keywordHint: "ApiKey,权限,开通",
      updatedAt: "2026-05-21T14:00:00.000Z",
    });
    await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 1,
      chunkTitle: "API 调用信息",
      chunkText: "请求头需要包含 Authorization，调用 submitTask 接口提交异步任务。",
      keywordHint: "Authorization,submitTask,异步任务",
      updatedAt: "2026-05-21T14:01:00.000Z",
    });
    await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 2,
      chunkTitle: "结果查询说明",
      chunkText: "任务提交后可根据 genTaskId 查询任务执行结果和状态。",
      keywordHint: "genTaskId,查询结果,任务状态",
      updatedAt: "2026-05-21T14:02:00.000Z",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/hybrid",
      token: adminToken,
      body: {
        query_text: "京东的灵境 AI 怎么调用 API",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.data.guide.platform_hint, "京东云灵境");
    assert.match(检索结果.body.data.guide.preparation.join(" "), /ApiKey|权限|开通/);
    assert.match(检索结果.body.data.guide.authentication.join(" "), /Authorization|ApiKey/);
    assert.match(检索结果.body.data.guide.call_steps.join(" "), /submitTask|异步任务|接口/);
    assert.match(检索结果.body.data.guide.result_query.join(" "), /genTaskId|查询|结果/);
    assert.ok(Array.isArray(检索结果.body.data.guide.references.call_steps));
    assert.match(检索结果.body.data.guide.references.call_steps[0].chunk_title, /API 调用信息|调用前准备|结果查询说明/);
  } finally {
    server.close();
  }
});

test("混合检索接口应支持技术人员模式并保留原始片段", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-audience-admin",
      displayName: "受众模式管理员",
      roleKey: "admin",
    });
    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const 文档ID = await 创建测试文档({
      title: "官方API技术参考",
      fileName: "official-api.md",
      categoryId,
      userId: 当前用户结果.body.data.id,
    });
    await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "请求参数",
      chunkText: "Authorization 请求头必须使用 Bearer Token。",
      keywordHint: "Authorization,Bearer",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/hybrid",
      token: adminToken,
      body: {
        query_text: "Authorization怎么配置",
        audience_mode: "technical",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.data.audience_mode, "technical");
    assert.equal(检索结果.body.data.guide, undefined);
    assert.match(检索结果.body.data.list[0].chunk_text, /Bearer Token/);
  } finally {
    server.close();
  }
});

test("混合检索接口应识别阿里云百炼并提取 OpenAI 兼容调用要点", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-bailian-admin",
      displayName: "百炼检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const 文档ID = await 创建测试文档({
      title: "阿里云百炼 OpenAI 兼容调用说明",
      fileName: "bailian-openai.md",
      categoryId,
      userId,
    });

    await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "调用前准备",
      chunkText: "使用百炼前需要先开通服务，并获取 DASHSCOPE_API_KEY。",
      keywordHint: "百炼,DASHSCOPE_API_KEY,开通",
    });
    await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 1,
      chunkTitle: "OpenAI 兼容调用",
      chunkText: "将 base_url 指向百炼兼容地址后，可使用 OpenAI SDK 发起 chat completions 请求。",
      keywordHint: "OpenAI兼容,base_url,chat completions",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/hybrid",
      token: adminToken,
      body: {
        query_text: "阿里云百炼怎么用 OpenAI 兼容方式调用",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.data.guide.platform_hint, "阿里云百炼");
    assert.match(检索结果.body.data.guide.preparation.join(" "), /DASHSCOPE_API_KEY|开通/);
    assert.match(检索结果.body.data.guide.call_steps.join(" "), /base_url|OpenAI SDK|chat completions/);
  } finally {
    server.close();
  }
});

test("混合检索接口应识别腾讯混元并提取 Bearer 鉴权要点", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-hunyuan-admin",
      displayName: "混元检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const 文档ID = await 创建测试文档({
      title: "腾讯混元 API 调用指南",
      fileName: "hunyuan-guide.md",
      categoryId,
      userId,
    });

    await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "鉴权说明",
      chunkText: "调用腾讯混元接口时，请在 Authorization 请求头中使用 Bearer Token。",
      keywordHint: "腾讯混元,Authorization,Bearer Token",
    });
    await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 1,
      chunkTitle: "接口地址",
      chunkText: "混元兼容接口的 base_url 为 https://api.hunyuan.cloud.tencent.com/v1。",
      keywordHint: "base_url,/v1,chat/completions",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/hybrid",
      token: adminToken,
      body: {
        query_text: "腾讯混元 API 怎么鉴权",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.data.guide.platform_hint, "腾讯混元");
    assert.match(检索结果.body.data.guide.authentication.join(" "), /Authorization|Bearer Token/);
    assert.match(检索结果.body.data.guide.call_steps.join(" "), /base_url|\/v1/);
  } finally {
    server.close();
  }
});

test("混合检索接口应识别百度千帆并提取 Bearer 与统一接口要点", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-qianfan-admin",
      displayName: "千帆检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const 文档ID = await 创建测试文档({
      title: "百度千帆文本生成调用说明",
      fileName: "qianfan-guide.md",
      categoryId,
      userId,
    });

    await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "鉴权方式",
      chunkText: "百度千帆接口通过 Authorization: Bearer <API Key> 进行鉴权。",
      keywordHint: "百度千帆,Authorization,Bearer,API Key",
    });
    await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 1,
      chunkTitle: "统一接口地址",
      chunkText: "文本生成接口可使用 /v2/chat/completions 统一风格地址发起请求。",
      keywordHint: "/v2/chat/completions,文本生成",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/hybrid",
      token: adminToken,
      body: {
        query_text: "百度千帆怎么调用文本生成接口",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.data.guide.platform_hint, "百度千帆");
    assert.match(检索结果.body.data.guide.authentication.join(" "), /Authorization|Bearer|API Key/);
    assert.match(检索结果.body.data.guide.call_steps.join(" "), /\/v2\/chat\/completions|文本生成/);
  } finally {
    server.close();
  }
});

test("混合检索接口应在 Claude 查询时优先返回 Anthropic 平台文档", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-claude-priority-admin",
      displayName: "Claude 平台检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const Anthropic文档ID = await 创建测试文档({
      title: "Anthropic Claude API 调用说明",
      fileName: "anthropic-claude-guide.md",
      categoryId,
      userId,
    });
    const 通用文档ID = await 创建测试文档({
      title: "通用 API 调用说明",
      fileName: "general-api-guide.md",
      categoryId,
      userId,
    });

    const Anthropic片段ID = await 创建测试片段({
      documentId: Anthropic文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "Claude Messages API",
      chunkText: "Claude API 通过 /v1/messages 调用，并使用 x-api-key 与 anthropic-version 请求头。",
      keywordHint: "Claude,Anthropic,/v1/messages,x-api-key",
      updatedAt: "2026-05-21T10:00:00.000Z",
    });
    await 创建测试片段({
      documentId: 通用文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "通用调用步骤",
      chunkText: "API 调用通常需要准备请求头、鉴权信息和请求体参数。",
      keywordHint: "API,调用,鉴权,请求头",
      updatedAt: "2026-05-21T11:00:00.000Z",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/hybrid",
      token: adminToken,
      body: {
        query_text: "Claude API 怎么调用",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.data.list[0].id, Anthropic片段ID);
    assert.equal(检索结果.body.data.list[0].document_title, "Anthropic Claude API 调用说明");
    assert.equal(检索结果.body.data.guide.platform_hint, "Anthropic Claude");
  } finally {
    server.close();
  }
});

test("混合检索接口应在 Gemini 查询时优先返回 Google Gemini 平台文档", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-gemini-priority-admin",
      displayName: "Gemini 平台检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const Gemini文档ID = await 创建测试文档({
      title: "Google Gemini API 调用说明",
      fileName: "google-gemini-guide.md",
      categoryId,
      userId,
    });
    const 通用文档ID = await 创建测试文档({
      title: "SDK 调用指引",
      fileName: "sdk-guide.md",
      categoryId,
      userId,
    });

    const Gemini片段ID = await 创建测试片段({
      documentId: Gemini文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "Gemini 调用方式",
      chunkText: "Gemini API 通过 x-goog-api-key 鉴权，并调用 Google Gemini 的 REST 接口。",
      keywordHint: "Gemini,Google Gemini,x-goog-api-key",
      updatedAt: "2026-05-21T10:00:00.000Z",
    });
    await 创建测试片段({
      documentId: 通用文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "通用 SDK 请求",
      chunkText: "调用 API 时应先准备模型名、请求头和输入参数。",
      keywordHint: "API,调用,模型名,请求头",
      updatedAt: "2026-05-21T11:00:00.000Z",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/hybrid",
      token: adminToken,
      body: {
        query_text: "Gemini API 怎么调用",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.data.list[0].id, Gemini片段ID);
    assert.equal(检索结果.body.data.list[0].document_title, "Google Gemini API 调用说明");
    assert.equal(检索结果.body.data.guide.platform_hint, "Google Gemini");
  } finally {
    server.close();
  }
});

test("混合检索接口应在 Kimi 查询时优先返回 Moonshot Kimi 平台文档", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-kimi-priority-admin",
      displayName: "Kimi 平台检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const Kimi文档ID = await 创建测试文档({
      title: "Moonshot Kimi API 调用说明",
      fileName: "moonshot-kimi-guide.md",
      categoryId,
      userId,
    });
    const 通用文档ID = await 创建测试文档({
      title: "兼容接口通用说明",
      fileName: "compatible-guide.md",
      categoryId,
      userId,
    });

    const Kimi片段ID = await 创建测试片段({
      documentId: Kimi文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "Kimi OpenAI 兼容调用",
      chunkText: "Kimi API 兼容 OpenAI 协议，需使用 Moonshot Kimi 的 base_url 与模型名。",
      keywordHint: "Kimi,Moonshot,OpenAI兼容,base_url",
      updatedAt: "2026-05-21T10:00:00.000Z",
    });
    await 创建测试片段({
      documentId: 通用文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "兼容协议说明",
      chunkText: "OpenAI 兼容接口通常需要替换 base_url、模型名和 API Key。",
      keywordHint: "OpenAI兼容,base_url,API Key",
      updatedAt: "2026-05-21T11:00:00.000Z",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/hybrid",
      token: adminToken,
      body: {
        query_text: "Kimi API 怎么调用",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.data.list[0].id, Kimi片段ID);
    assert.equal(检索结果.body.data.list[0].document_title, "Moonshot Kimi API 调用说明");
    assert.equal(检索结果.body.data.guide.platform_hint, "Moonshot Kimi");
  } finally {
    server.close();
  }
});

test("混合检索接口应在百炼查询时优先返回阿里云百炼平台文档", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-bailian-priority-admin",
      displayName: "百炼平台检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const 百炼文档ID = await 创建测试文档({
      title: "阿里云百炼 API 调用说明",
      fileName: "aliyun-bailian-guide.md",
      categoryId,
      userId,
    });
    const 通用文档ID = await 创建测试文档({
      title: "通用模型平台说明",
      fileName: "model-platform-guide.md",
      categoryId,
      userId,
    });

    const 百炼片段ID = await 创建测试片段({
      documentId: 百炼文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "百炼兼容调用",
      chunkText: "阿里云百炼支持 DashScope 与 Model Studio 兼容方式调用，可使用 chat completions。",
      keywordHint: "百炼,阿里云百炼,DashScope,Model Studio",
      updatedAt: "2026-05-21T10:00:00.000Z",
    });
    await 创建测试片段({
      documentId: 通用文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "模型平台通用调用",
      chunkText: "模型平台 API 调用通常需要准备请求头、模型名和输入参数。",
      keywordHint: "API,调用,模型平台,请求头",
      updatedAt: "2026-05-21T11:00:00.000Z",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/hybrid",
      token: adminToken,
      body: {
        query_text: "百炼 API 怎么调用",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.data.list[0].id, 百炼片段ID);
    assert.equal(检索结果.body.data.list[0].document_title, "阿里云百炼 API 调用说明");
    assert.equal(检索结果.body.data.guide.platform_hint, "阿里云百炼");
  } finally {
    server.close();
  }
});

test("混合检索接口应在 OpenAI 查询时优先返回 OpenAI 官方平台文档而非兼容文档", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-openai-priority-admin",
      displayName: "OpenAI 平台检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const OpenAI文档ID = await 创建测试文档({
      title: "OpenAI Platform API 调用说明",
      fileName: "openai-platform-guide.md",
      categoryId,
      userId,
    });
    const 兼容文档ID = await 创建测试文档({
      title: "某平台 OpenAI 兼容调用说明",
      fileName: "compatible-openai-guide.md",
      categoryId,
      userId,
    });

    const OpenAI片段ID = await 创建测试片段({
      documentId: OpenAI文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "OpenAI Responses API",
      chunkText: "OpenAI Platform 可通过 https://api.openai.com/v1/responses 发起请求。",
      keywordHint: "OpenAI Platform,api.openai.com,/v1/responses",
      updatedAt: "2026-05-21T10:00:00.000Z",
    });
    await 创建测试片段({
      documentId: 兼容文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "OpenAI 兼容调用",
      chunkText: "该平台支持 OpenAI 兼容方式调用，需要替换 base_url 和模型名。",
      keywordHint: "OpenAI兼容,base_url,模型名",
      updatedAt: "2026-05-21T11:00:00.000Z",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/hybrid",
      token: adminToken,
      body: {
        query_text: "OpenAI API 怎么调用",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.data.list[0].id, OpenAI片段ID);
    assert.equal(检索结果.body.data.list[0].document_title, "OpenAI Platform API 调用说明");
    assert.equal(检索结果.body.data.guide.platform_hint, "OpenAI");
  } finally {
    server.close();
  }
});

test("向量检索接口应返回向量模式结果并写入 vector 日志", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-vector-admin",
      displayName: "向量检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const 文档ID = await 创建测试文档({
      title: "向量命中文档",
      fileName: "vector-only.md",
      categoryId,
      userId,
    });

    const 目标片段ID = await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "令牌失效处理",
      chunkText: "访问令牌失效时，需要重新登录并刷新鉴权配置。",
      keywordHint: "令牌,重新登录,鉴权配置",
      updatedAt: "2026-05-21T13:00:00.000Z",
    });

    const 检索结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/vector",
      token: adminToken,
      body: {
        query_text: "登录失效后怎么办",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(检索结果.status, 200);
    assert.equal(检索结果.body.message, "向量检索成功");
    assert.equal(检索结果.body.data.search_mode, "vector");
    assert.equal(检索结果.body.data.list[0].id, 目标片段ID);
    assert.equal(typeof 检索结果.body.data.list[0].vector_score, "number");

    const 日志结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/search-logs?page=1&page_size=10&search_mode=vector",
      token: adminToken,
    });

    assert.equal(日志结果.status, 200);
    assert.equal(日志结果.body.data.total, 1);
    assert.equal(日志结果.body.data.list[0].search_mode, "vector");
  } finally {
    server.close();
  }
});

test("默认搜索接口应继续等同于混合检索接口", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-default-admin",
      displayName: "默认检索管理员",
      roleKey: "admin",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;

    const 文档ID = await 创建测试文档({
      title: "默认检索文档",
      fileName: "default-hybrid.md",
      categoryId,
      userId,
    });

    const 目标片段ID = await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "接口签名失败处理",
      chunkText: "接口签名失败时，需要检查时间戳和密钥配置。",
      keywordHint: "签名失败,时间戳,密钥",
      updatedAt: "2026-05-21T14:00:00.000Z",
    });

    const 默认结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search",
      token: adminToken,
      body: {
        query_text: "签名失败",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });
    const 混合结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search/hybrid",
      token: adminToken,
      body: {
        query_text: "签名失败",
        category_id: categoryId,
        page: 1,
        page_size: 10,
      },
    });

    assert.equal(默认结果.status, 200);
    assert.equal(默认结果.body.data.search_mode, "hybrid");
    assert.equal(默认结果.body.data.list[0].id, 目标片段ID);
    assert.deepEqual(默认结果.body.data.list, 混合结果.body.data.list);
  } finally {
    server.close();
  }
});

test("consumer 应可查询自己的检索日志，maintainer 无权限删除，admin 应可删除检索日志", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "search-log-admin",
      displayName: "检索日志管理员",
      roleKey: "admin",
    });
    const consumerToken = await 注册并登录(server, {
      username: "search-log-consumer",
      displayName: "检索日志普通用户",
      roleKey: "consumer",
    });
    const maintainerToken = await 注册并登录(server, {
      username: "search-log-maintainer",
      displayName: "检索日志维护人员",
      roleKey: "maintainer",
    });

    const 当前用户结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/users/me",
      token: adminToken,
    });
    const userId = 当前用户结果.body.data.id;
    const 文档ID = await 创建测试文档({
      title: "日志来源文档",
      fileName: "log-source.md",
      categoryId,
      userId,
    });
    const 片段ID = await 创建测试片段({
      documentId: 文档ID,
      categoryId,
      chunkIndex: 0,
      chunkTitle: "日志来源片段",
      chunkText: "日志接口测试正文",
      keywordHint: "日志",
    });

    const 拒绝检索 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search",
      token: consumerToken,
      body: {
        query_text: "日志接口测试",
        category_id: categoryId,
      },
    });
    assert.equal(拒绝检索.status, 403);

    const 记录结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/search-logs",
      token: consumerToken,
      body: {
        query_text: "日志接口测试",
        search_mode: "fts",
        category_id: categoryId,
        result_count: 1,
        latency_ms: 12,
        top_chunk_id: 片段ID,
      },
    });
    assert.equal(记录结果.status, 201);

    const 列表结果 = await 发送请求(server, {
      method: "GET",
      pathName: "/api/search-logs/mine?page=1&page_size=10",
      token: consumerToken,
    });

    assert.equal(列表结果.status, 200);
    assert.equal(列表结果.body.data.total, 1);
    assert.equal(列表结果.body.data.list[0].top_chunk_id, 片段ID);

    const 日志ID = 列表结果.body.data.list[0].id;

    const 无权限删除结果 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/search-logs/${日志ID}`,
      token: maintainerToken,
    });
    const 管理员删除结果 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/search-logs/${日志ID}`,
      token: adminToken,
    });

    assert.equal(无权限删除结果.status, 403);
    assert.equal(管理员删除结果.status, 200);
    assert.equal(管理员删除结果.body.message, "删除检索日志成功");
  } finally {
    server.close();
  }
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
