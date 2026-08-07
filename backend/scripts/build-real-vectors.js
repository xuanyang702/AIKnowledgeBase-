const path = require("node:path");
const { spawn } = require("node:child_process");
const dotenv = require("dotenv");

dotenv.config({ quiet: true });

const {
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询多条,
} = require("../src/db/sqlite");
const { 初始化数据库结构 } = require("../src/db/init-schema");
const { 加载向量扩展 } = require("../src/db/init-vec");

const 向量维度 = Number(process.env.BGE_EMBEDDING_DIMENSION || 1024);
const 默认模型 = process.env.BGE_MODEL || "BAAI/bge-large-zh-v1.5";

function 解析命令(commandText) {
  return String(commandText || "")
    .match(/(?:[^\s"]+|"[^"]*")+/g)
    ?.map((片段) => 片段.replace(/^"|"$/g, "")) || [];
}

function 调用批量模型(texts) {
  const 已配置命令 = 解析命令(process.env.BGE_MODEL_COMMAND);
  const 默认Python = 已配置命令[0] || "python3";
  const 参数 = [path.resolve(__dirname, "embed-bge-batch.py")];

  return new Promise((resolve, reject) => {
    const 子进程 = spawn(默认Python, 参数, { stdio: ["pipe", "pipe", "pipe"] });
    let 输出 = "";
    let 错误输出 = "";
    子进程.stdout.on("data", (数据) => { 输出 += 数据.toString(); });
    子进程.stderr.on("data", (数据) => { 错误输出 += 数据.toString(); });
    子进程.on("error", (错误) => reject(错误));
    子进程.on("close", (退出码) => {
      if (退出码 !== 0) {
        reject(new Error(错误输出 || `批量向量模型退出码：${退出码}`));
        return;
      }
      try {
        resolve(JSON.parse(输出.trim() || "[]"));
      } catch (错误) {
        reject(new Error(`解析批量向量输出失败：${错误.message}`));
      }
    });
    子进程.stdin.end(JSON.stringify(texts));
  });
}

async function 主程序() {
  const 数据库 = await 获取数据库实例();
  await 初始化数据库结构(数据库);

  const 片段列表 = await 查询多条(
    数据库,
    `SELECT id, chunk_title, chunk_text, keyword_hint
     FROM knowledge_chunks ORDER BY id ASC`,
  );

  if (process.argv.includes("--dry-run")) {
    console.log(JSON.stringify({
      mode: "dry-run",
      model: 默认模型,
      dimension: 向量维度,
      chunk_count: 片段列表.length,
    }));
    return;
  }

  const 开始时间 = Date.now();
  await 加载向量扩展(数据库);
  await 执行语句(数据库, "DROP TABLE IF EXISTS knowledge_chunk_vectors");
  await 执行语句(
    数据库,
    `CREATE VIRTUAL TABLE IF NOT EXISTS knowledge_chunk_vectors
     USING vec0(chunk_id INTEGER PRIMARY KEY, embedding FLOAT[${向量维度}])`,
  );

  const 文本列表 = 片段列表.map((片段) =>
    `${片段.chunk_title || ""}\n${片段.chunk_text || ""}\n${片段.keyword_hint || ""}`.trim(),
  );
  const 向量列表 = await 调用批量模型(文本列表);
  if (向量列表.length !== 片段列表.length) {
    throw new Error(`向量数量不一致：${向量列表.length} != ${片段列表.length}`);
  }

  await 执行语句(数据库, "DELETE FROM knowledge_chunk_vectors");
  for (let 索引 = 0; 索引 < 片段列表.length; 索引 += 1) {
    const 向量 = 向量列表[索引];
    if (!Array.isArray(向量) || 向量.length !== 向量维度) {
      throw new Error(`片段 ${片段列表[索引].id} 的向量维度无效`);
    }
    await 执行语句(
      数据库,
      "INSERT INTO knowledge_chunk_vectors (chunk_id, embedding) VALUES (?, vec_f32(?))",
      [片段列表[索引].id, JSON.stringify(向量)],
    );
    await 执行语句(
      数据库,
      "UPDATE knowledge_chunks SET vector_status = ? WHERE id = ?",
      ["success", 片段列表[索引].id],
    );
  }

  console.log(JSON.stringify({
    mode: "real-model",
    model: 默认模型,
    dimension: 向量维度,
    chunk_count: 片段列表.length,
    vector_count: 向量列表.length,
    elapsed_ms: Date.now() - 开始时间,
  }));
}

主程序()
  .catch((错误) => {
    console.error(`真实向量索引构建失败：${错误.message}`);
    process.exitCode = 1;
  })
  .finally(() => 关闭数据库实例().catch(() => {}));
