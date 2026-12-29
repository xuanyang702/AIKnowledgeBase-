const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");

const 临时目录 = fs.mkdtempSync(
  path.join(os.tmpdir(), "ai-knowledge-document-routes-"),
);
const 测试数据库路径 = path.join(临时目录, "document-routes.db");

process.env.DB_PATH = 测试数据库路径;
process.env.JWT_SECRET = "document-route-secret";
process.env.JWT_EXPIRES_IN = "2h";

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
  查询多条,
} = require("../../src/db/sqlite");
const { 初始化数据库结构 } = require("../../src/db/init-schema");
const userRoutes = require("../../src/routes/user.routes");
const documentRoutes = require("../../src/routes/document.routes");

async function 初始化测试数据库() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);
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
    [null, "文档接口分类", "document-route-category", 1, "active", 当前时间, 当前时间],
  );

  return {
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

async function 发送表单请求(server, { pathName, formData, token }) {
  const address = server.address();
  const url = `http://127.0.0.1:${address.port}${pathName}`;
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: formData,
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
  app.use("/api/documents", documentRoutes);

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

test("仅 admin 可创建文档记录，maintainer 应被拒绝", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "document-admin-create",
      displayName: "文档管理员",
      roleKey: "admin",
    });
    const maintainerToken = await 注册并登录(server, {
      username: "document-maintainer",
      displayName: "文档维护人员",
      roleKey: "maintainer",
    });
    const 拒绝结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/documents",
      token: maintainerToken,
      body: {
        title: "维护员文档",
        file_name: "deny.md",
        file_type: "md",
        file_path: "/uploads/deny.md",
        category_id: categoryId,
        raw_text: "不应写入",
      },
    });

    assert.equal(拒绝结果.status, 403);

    const 创建结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/documents",
      token: adminToken,
      body: {
        title: "接口文档",
        file_name: "api.md",
        file_type: "md",
        file_path: "/uploads/api.md",
        category_id: categoryId,
        raw_text: "文档正文内容",
      },
    });

    assert.equal(创建结果.status, 201);
    assert.equal(创建结果.body.data.title, "接口文档");
    assert.equal(创建结果.body.data.process_status, "pending");
  } finally {
    server.close();
  }
});

test("仅 admin 可查询文档，普通用户应被拒绝", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "document-admin",
      displayName: "文档管理员",
      roleKey: "admin",
    });
    const consumerToken = await 注册并登录(server, {
      username: "document-consumer",
      displayName: "文档普通用户",
      roleKey: "consumer",
    });

    const 创建结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/documents",
      token: adminToken,
      body: {
        title: "查询文档",
        file_name: "query.md",
        file_type: "md",
        file_path: "/uploads/query.md",
        category_id: categoryId,
        raw_text: "查询正文",
        process_status: "processed",
      },
    });

    const 拒绝详情 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/documents/${创建结果.body.data.id}`,
      token: consumerToken,
    });
    const 拒绝列表 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/documents?page=1&page_size=10&category_id=${categoryId}&process_status=processed`,
      token: consumerToken,
    });
    const 详情结果 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/documents/${创建结果.body.data.id}`,
      token: adminToken,
    });
    const 列表结果 = await 发送请求(server, {
      method: "GET",
      pathName: `/api/documents?page=1&page_size=10&category_id=${categoryId}&process_status=processed`,
      token: adminToken,
    });

    assert.equal(拒绝详情.status, 403);
    assert.equal(拒绝列表.status, 403);
    assert.equal(详情结果.status, 200);
    assert.equal(详情结果.body.data.title, "查询文档");
    assert.equal(列表结果.status, 200);
    assert.equal(列表结果.body.data.total, 1);
  } finally {
    server.close();
  }
});

test("仅 admin 可更新文档，maintainer 与 consumer 无权限", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "document-admin-update",
      displayName: "文档管理员更新",
      roleKey: "admin",
    });
    const maintainerToken = await 注册并登录(server, {
      username: "document-maintainer-update",
      displayName: "文档维护更新",
      roleKey: "maintainer",
    });
    const consumerToken = await 注册并登录(server, {
      username: "document-consumer-update",
      displayName: "文档普通更新",
      roleKey: "consumer",
    });

    const 创建结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/documents",
      token: adminToken,
      body: {
        title: "待更新文档",
        file_name: "update.md",
        file_type: "md",
        file_path: "/uploads/update.md",
        category_id: categoryId,
        raw_text: "更新前正文",
      },
    });

    const 维护员更新 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/documents/${创建结果.body.data.id}`,
      token: maintainerToken,
      body: {
        title: "维护员尝试更新",
        process_status: "processed",
      },
    });
    const 更新结果 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/documents/${创建结果.body.data.id}`,
      token: adminToken,
      body: {
        title: "已更新文档",
        process_status: "processed",
      },
    });
    const 无权限结果 = await 发送请求(server, {
      method: "PUT",
      pathName: `/api/documents/${创建结果.body.data.id}`,
      token: consumerToken,
      body: {
        title: "普通用户尝试更新",
      },
    });

    assert.equal(维护员更新.status, 403);
    assert.equal(更新结果.status, 200);
    assert.equal(更新结果.body.data.title, "已更新文档");
    assert.equal(无权限结果.status, 403);
    assert.deepEqual(无权限结果.body, {
      code: 403,
      message: "暂无权限访问该接口",
      data: null,
    });
  } finally {
    server.close();
  }
});

test("仅 admin 可删除文档", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "document-admin-delete",
      displayName: "文档管理员删除",
      roleKey: "admin",
    });
    const maintainerToken = await 注册并登录(server, {
      username: "document-maintainer-delete",
      displayName: "文档维护删除",
      roleKey: "maintainer",
    });

    const 创建结果 = await 发送请求(server, {
      method: "POST",
      pathName: "/api/documents",
      token: adminToken,
      body: {
        title: "待删除文档",
        file_name: "delete.md",
        file_type: "md",
        file_path: "/uploads/delete.md",
        category_id: categoryId,
        raw_text: "删除正文",
      },
    });

    const 无权限删除 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/documents/${创建结果.body.data.id}`,
      token: maintainerToken,
    });
    const 管理员删除 = await 发送请求(server, {
      method: "DELETE",
      pathName: `/api/documents/${创建结果.body.data.id}`,
      token: adminToken,
    });

    assert.equal(无权限删除.status, 403);
    assert.equal(管理员删除.status, 200);
    assert.equal(管理员删除.body.message, "删除文档成功");
  } finally {
    server.close();
  }
});

test("admin 上传 Markdown 文档后应自动生成文档与知识片段", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "document-admin-upload",
      displayName: "文档管理员上传",
      roleKey: "admin",
    });

    const formData = new FormData();
    formData.set("category_id", String(categoryId));
    formData.set("title", "上传知识文档");
    formData.set(
      "file",
      new Blob(
        [
          "# 接口接入\n\n第一段内容。\n\n## 鉴权说明\n\n第二段内容。",
        ],
        { type: "text/markdown" },
      ),
      "upload-guide.md",
    );

    const 上传结果 = await 发送表单请求(server, {
      pathName: "/api/documents",
      token: adminToken,
      formData,
    });

    assert.equal(上传结果.status, 201);
    assert.equal(上传结果.body.data.title, "上传知识文档");
    assert.equal(上传结果.body.data.file_name, "upload-guide.md");
    assert.equal(上传结果.body.data.file_type, "md");
    assert.equal(上传结果.body.data.process_status, "processed");
    assert.ok(上传结果.body.data.chunk_count >= 2);

    const 数据库 = await 获取数据库实例();
    const 片段列表 = await 查询多条(
      数据库,
      `SELECT chunk_index, chunk_title, chunk_text
       FROM knowledge_chunks
       WHERE document_id = ?
       ORDER BY chunk_index ASC`,
      [上传结果.body.data.id],
    );

    assert.ok(片段列表.length >= 2);
    assert.match(片段列表[0].chunk_text, /第一段内容|接口接入/);
  } finally {
    server.close();
  }
});

test("admin 上传 docx 文档后应自动生成文档与知识片段", async () => {
  const { categoryId } = await 初始化测试数据库();
  const server = await 创建测试服务();

  try {
    const adminToken = await 注册并登录(server, {
      username: "document-docx-admin",
      displayName: "Word 文档管理员",
      roleKey: "admin",
    });

    const 原始解析器 = require("mammoth").extractRawText;
    require("mammoth").extractRawText = async () => ({
      value: "# Word 接口说明\n灵境云 API 调用需要配置 AccessKey。",
    });

    const 表单数据 = new FormData();
    表单数据.set("title", "Word 接口说明");
    表单数据.set("category_id", String(categoryId));
    表单数据.set(
      "file",
      new Blob([Buffer.from("mock-docx")], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }),
      "word-guide.docx",
    );

    try {
      const 上传结果 = await 发送表单请求(server, {
        pathName: "/api/documents",
        token: adminToken,
        formData: 表单数据,
      });

      const 数据库 = await 获取数据库实例();
      const 片段列表 = await 查询多条(
        数据库,
        "SELECT chunk_title, chunk_text FROM knowledge_chunks WHERE document_id = ?",
        [上传结果.body.data.id],
      );

      assert.equal(上传结果.status, 201);
      assert.equal(上传结果.body.data.file_type, "docx");
      assert.equal(上传结果.body.data.process_status, "processed");
      assert.equal(片段列表.length, 1);
      assert.equal(片段列表[0].chunk_title, "Word 接口说明");
    } finally {
      require("mammoth").extractRawText = 原始解析器;
    }
  } finally {
    server.close();
  }
});

test.after(async () => {
  await 关闭数据库实例();
  fs.rmSync(临时目录, { recursive: true, force: true });
});
