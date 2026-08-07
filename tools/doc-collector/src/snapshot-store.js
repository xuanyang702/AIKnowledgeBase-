const crypto = require("node:crypto");

function 计算内容哈希(content) {
  return crypto.createHash("sha256").update(String(content || ""), "utf8").digest("hex");
}

function 比较页面快照(previous, current) {
  if (!previous) return { status: "added" };
  if (previous.content_hash === current.content_hash) return { status: "unchanged" };
  return { status: "changed" };
}

function 读取快照索引(fs, filePath) {
  return fs.readFile(filePath, "utf8").then((content) => JSON.parse(content)).catch((error) => {
    if (error.code === "ENOENT") return {};
    throw error;
  });
}

async function 写入快照索引(fs, filePath, snapshots) {
  await fs.mkdir(require("node:path").dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, `${JSON.stringify(snapshots, null, 2)}\n`, "utf8");
}

module.exports = { 计算内容哈希, 比较页面快照, 读取快照索引, 写入快照索引 };
