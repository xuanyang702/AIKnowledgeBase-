const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const { 路径试图直接读取敏感文件 } = require("../../src/middlewares/sensitive-path.middleware");

const 临时目录 = fs.mkdtempSync(path.join(os.tmpdir(), "ai-knowledge-sensitive-path-"));
const 标记 = `DIRECT-DOWNLOAD-MARKER-${Date.now()}-不应出现在响应里`;
const 上传文件名 = `direct-download-${Date.now()}.txt`;
const 图片文件名 = `direct-download-${Date.now()}.png`;
const 数据库文件名 = `direct-download-${Date.now()}.db`;
const 上传目录 = path.resolve(__dirname, "../../uploads");
const 图片目录 = path.resolve(上传目录, "tutorial-assets");
const 数据目录 = path.resolve(__dirname, "../../data");
const 上传文件 = path.join(上传目录, 上传文件名);
const 图片文件 = path.join(图片目录, 图片文件名);
const 数据库文件 = path.join(数据目录, 数据库文件名);

process.env.DB_PATH = path.join(临时目录, "sensitive-path.db");
process.env.JWT_SECRET = "sensitive-path-secret";
process.env.JWT_EXPIRES_IN = "2h";
process.env.AI_KB_ALLOW_MOCK_EMBEDDING = "true";

const app = require("../../src/index");
const { 读取图片文件 } = require("../../src/models/learning.model");

function 写入标记(文件路径) {
  fs.mkdirSync(path.dirname(文件路径), { recursive: true });
  fs.writeFileSync(文件路径, 标记);
}

async function 启动测试服务() {
  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });
}

async function 读取响应(server, pathName) {
  const address = server.address();
  const response = await fetch(`http://127.0.0.1:${address.port}${pathName}`);
  const 文本 = await response.text();

  return {
    status: response.status,
    文本,
  };
}

test("敏感路径判断应拦住上传目录、数据库文件和环境变量文件", () => {
  assert.equal(路径试图直接读取敏感文件("/uploads/guide.md"), true);
  assert.equal(路径试图直接读取敏感文件("/uploads/tutorial-assets/a.png"), true);
  assert.equal(路径试图直接读取敏感文件("/data/ai-knowledge.db"), true);
  assert.equal(路径试图直接读取敏感文件("/backend/data/ai-knowledge.db"), true);
  assert.equal(路径试图直接读取敏感文件("/.env"), true);
  assert.equal(路径试图直接读取敏感文件("/api/../uploads/guide.md"), true);
  assert.equal(路径试图直接读取敏感文件("/api/documents"), false);
  assert.equal(路径试图直接读取敏感文件("/api/learn/assets/1"), false);
  assert.equal(路径试图直接读取敏感文件("/health"), false);
});

test("直接请求上传目录和数据库文件时不应返回文件内容", async () => {
  写入标记(上传文件);
  写入标记(图片文件);
  写入标记(数据库文件);

  const server = await 启动测试服务();

  try {
    const 路径列表 = [
      `/uploads/${上传文件名}`,
      `/uploads/tutorial-assets/${图片文件名}`,
      `/data/${数据库文件名}`,
      `/backend/uploads/${上传文件名}`,
      `/backend/data/${数据库文件名}`,
      `/${数据库文件名}`,
      "/.env",
      "/backend/.env",
      `/api/../uploads/${上传文件名}`,
    ];

    for (const 路径 of 路径列表) {
      const 响应 = await 读取响应(server, 路径);
      const 响应体 = JSON.parse(响应.文本);

      assert.equal(响应.status, 404, 路径);
      assert.equal(响应体.code, 404, 路径);
      assert.equal(响应.文本.includes(标记), false, 路径);
      assert.match(响应.文本, /请求的接口不存在/);
    }

    // 普通未匹配路由同样应让 JSON code 等于 HTTP 404，而不是固定 500。
    const 不存在的接口 = await 读取响应(server, "/api/does-not-exist");
    const 不存在的响应体 = JSON.parse(不存在的接口.文本);
    assert.equal(不存在的接口.status, 404);
    assert.equal(不存在的响应体.code, 404);
    assert.equal(不存在的响应体.message, "请求的接口不存在");

    const 健康检查 = await 读取响应(server, "/health");
    assert.equal(健康检查.status, 200);
    assert.equal(健康检查.文本.includes(标记), false);

    const 原始资料 = await 读取响应(server, "/api/documents");
    assert.equal(原始资料.status, 401);
    assert.match(原始资料.文本, /未提供访问令牌/);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((错误) => {
        if (错误) {
          reject(错误);
          return;
        }

        resolve();
      });
    });
  }
});

test("图片读取不能通过存储名跳出教程图片目录", () => {
  const 外部文件 = path.resolve(图片目录, "../outside-secret.txt");
  写入标记(外部文件);

  try {
    assert.throws(
      () => 读取图片文件({ stored_name: "../outside-secret.txt" }),
      /图片文件不存在/,
    );
    assert.throws(
      () => 读取图片文件({ stored_name: "..\\outside-secret.txt" }),
      /图片文件不存在/,
    );
  } finally {
    fs.rmSync(外部文件, { force: true });
  }
});

test.after(() => {
  fs.rmSync(上传文件, { force: true });
  fs.rmSync(图片文件, { force: true });
  fs.rmSync(数据库文件, { force: true });
  fs.rmSync(临时目录, { recursive: true, force: true });
});
