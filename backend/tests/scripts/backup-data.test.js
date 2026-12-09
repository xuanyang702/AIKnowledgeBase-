const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const sqlite3 = require("sqlite3");
const { 执行备份 } = require("../../scripts/backup-data");

const 临时目录 = fs.mkdtempSync(path.join(os.tmpdir(), "ai-knowledge-backup-"));

function 打开数据库(文件路径) {
  return new Promise((resolve, reject) => {
    const 数据库 = new sqlite3.Database(文件路径, (错误) => {
      if (错误) {
        reject(错误);
        return;
      }

      resolve(数据库);
    });
  });
}

function 执行(数据库, 语句, 参数 = []) {
  return new Promise((resolve, reject) => {
    数据库.run(语句, 参数, function onRun(错误) {
      if (错误) {
        reject(错误);
        return;
      }

      resolve(this);
    });
  });
}

function 查询(数据库, 语句) {
  return new Promise((resolve, reject) => {
    数据库.get(语句, (错误, 行) => {
      if (错误) {
        reject(错误);
        return;
      }

      resolve(行);
    });
  });
}

function 关闭(数据库) {
  return new Promise((resolve, reject) => {
    数据库.close((错误) => {
      if (错误) {
        reject(错误);
        return;
      }

      resolve();
    });
  });
}

test("备份应复制数据库内容和教程图片，并且不跟随指向目录外的链接", async () => {
  const 数据库目录 = path.join(临时目录, "db");
  const 数据库路径 = path.join(数据库目录, "source.db");
  const 图片目录 = path.join(临时目录, "tutorial-assets");
  const 备份根目录 = path.join(临时目录, "backups");
  fs.mkdirSync(数据库目录, { recursive: true });
  const 外部文件 = path.join(临时目录, "outside-secret.txt");
  fs.mkdirSync(图片目录, { recursive: true });
  fs.writeFileSync(path.join(图片目录, "step.png"), "png-bytes");
  fs.writeFileSync(外部文件, "OUTSIDE-SECRET");
  fs.symlinkSync(外部文件, path.join(图片目录, "linked-secret.txt"));

  const 数据库 = await 打开数据库(数据库路径);
  await 执行(数据库, "CREATE TABLE notes (body TEXT)");
  await 执行(数据库, "INSERT INTO notes (body) VALUES (?)", ["备份标记-只应出现在副本中"]);
  await 关闭(数据库);

  const 结果 = await 执行备份({
    数据库路径,
    图片目录,
    备份根目录,
  });

  assert.equal(fs.existsSync(结果.数据库副本), true);
  assert.equal(fs.existsSync(path.join(结果.图片副本, "step.png")), true);
  assert.equal(fs.existsSync(path.join(结果.图片副本, "linked-secret.txt")), false);
  assert.equal(结果.图片数量, 1);

  const 副本 = await 打开数据库(结果.数据库副本);
  const 记录 = await 查询(副本, "SELECT body FROM notes");
  await 关闭(副本);
  assert.equal(记录.body, "备份标记-只应出现在副本中");
});

test("备份目录落在上传目录或数据库目录时应拒绝", async () => {
  const 数据库目录 = path.join(临时目录, "reject-db");
  const 数据库路径 = path.join(数据库目录, "nested.db");
  const 图片目录 = path.join(临时目录, "reject-images");
  fs.mkdirSync(数据库目录, { recursive: true });
  fs.mkdirSync(图片目录, { recursive: true });
  fs.writeFileSync(数据库路径, "");

  await assert.rejects(
    () => 执行备份({
      数据库路径,
      图片目录,
      备份根目录: 图片目录,
    }),
    /备份目录不能放在上传目录或数据库目录里/,
  );
});

test("找不到数据库时应给出中文错误", async () => {
  await assert.rejects(
    () => 执行备份({
      数据库路径: path.join(临时目录, "missing.db"),
      图片目录: path.join(临时目录, "empty-images"),
      备份根目录: path.join(临时目录, "missing-backups"),
    }),
    /找不到要备份的数据库/,
  );
});

test.after(() => {
  fs.rmSync(临时目录, { recursive: true, force: true });
});
