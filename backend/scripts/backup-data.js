#!/usr/bin/env node

/**
 * 把 SQLite 数据库和教程图片复制到备份目录。
 * 这是给部署后手动或由系统定时任务调用的脚本，仓库里没有配置定时任务。
 * 备份目录默认是 backend/backups，已在 .gitignore 中忽略，不要提交备份文件。
 */

const fs = require("node:fs");
const path = require("node:path");
const sqlite3 = require("sqlite3");

const 默认数据库路径 = path.resolve(__dirname, "../data/ai-knowledge.db");
const 默认图片目录 = path.resolve(__dirname, "../uploads/tutorial-assets");
const 默认备份根目录 = path.resolve(__dirname, "../backups");
const 上传根目录 = path.resolve(__dirname, "../uploads");

function 位于目录内(候选, 目录) {
  const 相对路径 = path.relative(path.resolve(目录), path.resolve(候选));

  return 相对路径 === ""
    || (相对路径 !== ".." && !相对路径.startsWith(`..${path.sep}`) && !path.isAbsolute(相对路径));
}

function 确认备份位置安全(备份目录, 图片目录, 数据库路径) {
  const 危险目录 = [图片目录, 上传根目录, path.dirname(数据库路径)];

  if (危险目录.some((目录) => 位于目录内(备份目录, 目录))) {
    throw new Error("备份目录不能放在上传目录或数据库目录里");
  }
}

function 统计文件数量(目录) {
  if (!fs.existsSync(目录)) {
    return 0;
  }

  let 数量 = 0;

  for (const 条目 of fs.readdirSync(目录, { withFileTypes: true })) {
    if (条目.isSymbolicLink()) {
      continue;
    }

    const 完整路径 = path.join(目录, 条目.name);

    if (条目.isDirectory()) {
      数量 += 统计文件数量(完整路径);
    } else if (条目.isFile()) {
      数量 += 1;
    }
  }

  return 数量;
}

function 真空复制数据库(源路径, 目标路径) {
  return new Promise((resolve, reject) => {
    if (String(目标路径).includes("'")) {
      reject(new Error("备份文件路径不能包含单引号"));
      return;
    }

    const 数据库 = new sqlite3.Database(源路径, sqlite3.OPEN_READWRITE, (打开错误) => {
      if (打开错误) {
        reject(new Error(`打开数据库失败：${打开错误.message}`));
        return;
      }

      数据库.exec(`VACUUM INTO '${目标路径}'`, (执行错误) => {
        数据库.close(() => {
          if (执行错误) {
            reject(new Error(`备份数据库失败：${执行错误.message}`));
            return;
          }

          resolve();
        });
      });
    });
  });
}

function 复制教程图片(图片目录, 图片副本) {
  if (!fs.existsSync(图片目录)) {
    fs.mkdirSync(图片副本, { recursive: true });
    return 0;
  }

  fs.cpSync(图片目录, 图片副本, {
    recursive: true,
    filter(源) {
      return !fs.lstatSync(源).isSymbolicLink();
    },
  });

  return 统计文件数量(图片副本);
}

async function 执行备份(选项 = {}) {
  const 数据库路径 = path.resolve(
    选项.数据库路径
      || process.env.DB_PATH
      || 默认数据库路径,
  );
  const 图片目录 = path.resolve(
    选项.图片目录
      || process.env.TUTORIAL_ASSETS_DIR
      || 默认图片目录,
  );
  const 备份根目录 = path.resolve(
    选项.备份根目录
      || process.env.BACKUP_DIR
      || 默认备份根目录,
  );

  if (!fs.existsSync(数据库路径)) {
    throw new Error(`找不到要备份的数据库：${数据库路径}`);
  }

  const 备份目录 = path.join(
    备份根目录,
    new Date().toISOString().replace(/[:.]/g, "-"),
  );

  确认备份位置安全(备份目录, 图片目录, 数据库路径);
  fs.mkdirSync(备份目录, { recursive: true });

  const 数据库副本 = path.join(备份目录, "ai-knowledge.db");
  await 真空复制数据库(数据库路径, 数据库副本);

  const 图片副本 = path.join(备份目录, "tutorial-assets");
  const 图片数量 = 复制教程图片(图片目录, 图片副本);

  return {
    备份目录,
    数据库副本,
    图片副本,
    图片数量,
  };
}

async function 主程序() {
  try {
    const 结果 = await 执行备份();
    console.log("数据库和教程图片已备份");
    console.log(`备份目录：${结果.备份目录}`);
    console.log(`数据库副本：${结果.数据库副本}`);
    console.log(`教程图片：${结果.图片数量} 个`);
  } catch (错误) {
    console.error(错误.message);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  主程序();
}

module.exports = {
  执行备份,
};
