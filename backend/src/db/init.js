const {
  获取数据库实例,
  关闭数据库实例,
  查询单条,
  查询多条,
} = require("./sqlite");
const { 初始化数据库结构, 初始化默认分类 } = require("./init-schema");
const { 初始化全文检索表 } = require("./init-fts");
const { 初始化向量索引表, 检查向量扩展是否可用 } = require("./init-vec");

async function 初始化数据库() {
  const 数据库 = await 获取数据库实例();

  await 初始化数据库结构(数据库);
  await 初始化默认分类(数据库);
  await 初始化全文检索表(数据库);
  await 初始化向量索引表(数据库);

  const 分类统计 = await 查询单条(
    数据库,
    "SELECT COUNT(*) AS total FROM categories",
  );
  const 表列表 = await 查询多条(
    数据库,
    `SELECT name
     FROM sqlite_master
     WHERE type IN ('table', 'view')
     ORDER BY name`,
  );
  const 向量扩展版本 = await 检查向量扩展是否可用(数据库);

  return {
    分类数量: 分类统计.total,
    已初始化对象: 表列表.map((项目) => 项目.name),
    向量扩展版本,
  };
}

async function 执行初始化() {
  try {
    const 结果 = await 初始化数据库();
    console.log("数据库初始化完成");
    console.log(`默认分类数量：${结果.分类数量}`);
    console.log(`向量扩展版本：${结果.向量扩展版本}`);
  } catch (错误) {
    console.error(`数据库初始化失败：${错误.message}`);
    process.exitCode = 1;
  } finally {
    await 关闭数据库实例();
  }
}

if (require.main === module) {
  执行初始化();
}

module.exports = {
  初始化数据库,
};
