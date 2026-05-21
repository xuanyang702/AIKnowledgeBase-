const { 执行语句 } = require("./sqlite");

async function 初始化全文检索表(数据库) {
  await 执行语句(
    数据库,
    `CREATE VIRTUAL TABLE IF NOT EXISTS knowledge_chunks_fts
     USING fts5(
       chunk_id UNINDEXED,
       chunk_title,
       chunk_text,
       keyword_hint
     )`,
  );
}

module.exports = {
  初始化全文检索表,
};
