const path = require("node:path");
const { platform, arch } = require("node:process");
const { 执行语句, 查询单条 } = require("./sqlite");

function 获取向量维度() {
  return Number(
    process.env.AI_KB_ALLOW_MOCK_EMBEDDING === "true"
      ? 512
      : process.env.BGE_EMBEDDING_DIMENSION || 1024,
  );
}

function 获取向量扩展路径() {
  const 平台映射 = {
    darwin: "darwin",
    linux: "linux",
    win32: "windows",
  };
  const 架构映射 = {
    arm64: "arm64",
    x64: "x64",
  };
  const 扩展名映射 = {
    darwin: "dylib",
    linux: "so",
    win32: "dll",
  };

  const 平台名称 = 平台映射[platform];
  const 架构名称 = 架构映射[arch];
  const 扩展名 = 扩展名映射[platform];

  if (!平台名称 || !架构名称 || !扩展名) {
    throw new Error(`当前平台不受 sqlite-vec 0.1.1 支持：${platform}-${arch}`);
  }

  return path.join(
    __dirname,
    "../../node_modules",
    `sqlite-vec-${平台名称}-${架构名称}`,
    `vec0.${扩展名}`,
  );
}

async function 加载向量扩展(数据库) {
  const 扩展路径 = 获取向量扩展路径();

  await new Promise((resolve, reject) => {
    数据库.loadExtension(扩展路径, (错误) => {
      if (错误) {
        reject(new Error(`加载 sqlite-vec 扩展失败：${错误.message}`));
        return;
      }

      resolve();
    });
  });
}

async function 初始化向量索引表(数据库) {
  await 加载向量扩展(数据库);

  await 执行语句(
    数据库,
    `CREATE VIRTUAL TABLE IF NOT EXISTS knowledge_chunk_vectors
     USING vec0(
       chunk_id INTEGER PRIMARY KEY,
       embedding FLOAT[${获取向量维度()}]
     )`,
  );
}

async function 检查向量扩展是否可用(数据库) {
  await 加载向量扩展(数据库);
  const 结果 = await 查询单条(数据库, "SELECT vec_version() AS 版本");
  return 结果?.版本 || null;
}

module.exports = {
  加载向量扩展,
  初始化向量索引表,
  检查向量扩展是否可用,
  获取向量维度,
};
