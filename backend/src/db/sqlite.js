const fs = require("node:fs");
const path = require("node:path");
const sqlite3 = require("sqlite3");

const 默认数据库目录 = path.resolve(__dirname, "../../data");
const 默认数据库文件 = path.join(默认数据库目录, "ai-knowledge.db");

let 数据库实例 = null;

function 获取数据库路径() {
  return process.env.DB_PATH
    ? path.resolve(process.env.DB_PATH)
    : 默认数据库文件;
}

function 确保数据库目录存在(数据库路径) {
  const 目录路径 = path.dirname(数据库路径);
  fs.mkdirSync(目录路径, { recursive: true });
}

function 创建数据库连接(数据库路径 = 获取数据库路径()) {
  确保数据库目录存在(数据库路径);

  return new Promise((resolve, reject) => {
    const 实例 = new sqlite3.Database(数据库路径, (错误) => {
      if (错误) {
        reject(new Error(`连接 SQLite 数据库失败：${错误.message}`));
        return;
      }

      实例.serialize(() => {
        实例.run("PRAGMA foreign_keys = ON", (外键错误) => {
          if (外键错误) {
            reject(new Error(`启用外键约束失败：${外键错误.message}`));
            return;
          }

          实例.run("PRAGMA journal_mode = WAL", (日志模式错误) => {
            if (日志模式错误) {
              reject(new Error(`启用 WAL 日志模式失败：${日志模式错误.message}`));
              return;
            }

            resolve(实例);
          });
        });
      });
    });
  });
}

async function 获取数据库实例() {
  if (!数据库实例) {
    数据库实例 = await 创建数据库连接();
  }

  return 数据库实例;
}

async function 关闭数据库实例() {
  if (!数据库实例) {
    return;
  }

  const 待关闭实例 = 数据库实例;
  数据库实例 = null;

  await new Promise((resolve, reject) => {
    待关闭实例.close((错误) => {
      if (错误) {
        reject(new Error(`关闭 SQLite 数据库失败：${错误.message}`));
        return;
      }

      resolve();
    });
  });
}

function 执行语句(数据库, SQL, 参数 = []) {
  return new Promise((resolve, reject) => {
    数据库.run(SQL, 参数, function 执行完成(错误) {
      if (错误) {
        reject(new Error(`执行 SQL 失败：${错误.message}`));
        return;
      }

      resolve({
        lastID: this.lastID,
        changes: this.changes,
      });
    });
  });
}

function 查询单条(数据库, SQL, 参数 = []) {
  return new Promise((resolve, reject) => {
    数据库.get(SQL, 参数, (错误, 结果) => {
      if (错误) {
        reject(new Error(`查询单条数据失败：${错误.message}`));
        return;
      }

      resolve(结果);
    });
  });
}

function 查询多条(数据库, SQL, 参数 = []) {
  return new Promise((resolve, reject) => {
    数据库.all(SQL, 参数, (错误, 结果) => {
      if (错误) {
        reject(new Error(`查询多条数据失败：${错误.message}`));
        return;
      }

      resolve(结果);
    });
  });
}

function 批量执行(数据库, SQL) {
  return new Promise((resolve, reject) => {
    数据库.exec(SQL, (错误) => {
      if (错误) {
        reject(new Error(`批量执行 SQL 失败：${错误.message}`));
        return;
      }

      resolve();
    });
  });
}

async function 执行事务(数据库, 执行器) {
  await 执行语句(数据库, "BEGIN");

  try {
    const 结果 = await 执行器();
    await 执行语句(数据库, "COMMIT");
    return 结果;
  } catch (错误) {
    await 执行语句(数据库, "ROLLBACK");
    throw 错误;
  }
}

module.exports = {
  获取数据库路径,
  创建数据库连接,
  获取数据库实例,
  关闭数据库实例,
  执行语句,
  查询单条,
  查询多条,
  批量执行,
  执行事务,
};
