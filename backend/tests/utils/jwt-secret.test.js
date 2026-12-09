const crypto = require("node:crypto");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { 校验服务启动密钥 } = require("../../src/utils/jwt-secret");

const 后端目录 = path.resolve(__dirname, "../..");

test("空密钥、过短密钥和示例占位符不能用来启动服务", () => {
  assert.throws(
    () => 校验服务启动密钥(""),
    /JWT_SECRET 未配置/,
  );
  assert.throws(
    () => 校验服务启动密钥("   "),
    /JWT_SECRET 未配置/,
  );
  assert.throws(
    () => 校验服务启动密钥("short-secret"),
    /JWT_SECRET 太短/,
  );
  assert.throws(
    () => 校验服务启动密钥("a".repeat(40)),
    /JWT_SECRET 太短/,
  );
  assert.throws(
    () => 校验服务启动密钥("replace-with-a-long-local-secret"),
    /占位符/,
  );
  assert.throws(
    () => 校验服务启动密钥("Replace-With-A-Long-Local-Secret"),
    /占位符/,
  );
});

test("足够长且不是占位符的随机值可以通过启动检查", () => {
  const 随机密钥 = crypto.randomBytes(32).toString("hex");

  assert.equal(校验服务启动密钥(随机密钥), 随机密钥);
});

test("用占位符执行 node src/index.js 时应在监听前退出", () => {
  const 结果 = spawnSync(process.execPath, ["src/index.js"], {
    cwd: 后端目录,
    env: {
      ...process.env,
      JWT_SECRET: "replace-with-a-long-local-secret",
      AI_KB_ENABLE_VECTOR_SEARCH: "false",
    },
    encoding: "utf8",
    timeout: 15000,
  });

  assert.notEqual(结果.status, 0);
  assert.match(`${结果.stderr}`, /占位符/);
  assert.doesNotMatch(`${结果.stdout}`, /后端服务已启动/);
});
