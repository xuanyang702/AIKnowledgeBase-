const crypto = require("node:crypto");
const { spawn } = require("node:child_process");
const path = require("node:path");

const 默认向量维度 = Number(
  process.env.AI_KB_ALLOW_MOCK_EMBEDDING === "true"
    ? 512
    : process.env.BGE_EMBEDDING_DIMENSION || 1024,
);
let 模型工作进程 = null;
let 下一个请求编号 = 1;
const 待处理请求 = new Map();

function 生成模拟向量(text, 维度 = 默认向量维度) {
  const 向量 = new Array(维度).fill(0);
  const 文本 = String(text || "").trim();

  if (!文本) {
    return 向量;
  }

  for (let 索引 = 0; 索引 < 文本.length; 索引 += 1) {
    const 字符 = 文本[索引];
    const 哈希值 = crypto
      .createHash("sha256")
      .update(`${字符}-${索引}`)
      .digest();

    for (let 偏移 = 0; 偏移 < 哈希值.length; 偏移 += 1) {
      const 目标索引 = (索引 * 哈希值.length + 偏移) % 维度;
      向量[目标索引] += (哈希值[偏移] - 127.5) / 127.5;
    }
  }

  const 模长 = Math.sqrt(向量.reduce((和, 值) => 和 + 值 * 值, 0));

  if (模长 === 0) {
    return 向量;
  }

  return 向量.map((值) => Number((值 / 模长).toFixed(8)));
}

function 解析命令(commandText) {
  const 结果 = [];
  const 匹配结果 = String(commandText || "").match(/(?:[^\s"]+|"[^"]*")+/g) || [];

  for (const 片段 of 匹配结果) {
    结果.push(片段.replace(/^"|"$/g, ""));
  }

  return 结果;
}

function 校验向量结果(embedding) {
  if (!Array.isArray(embedding) || embedding.length !== 默认向量维度) {
    throw new Error(`本地向量模型输出维度无效，应为 ${默认向量维度} 维`);
  }

  return embedding.map((值) => Number(值));
}

function 解析命令(commandText) {
  return String(commandText || "").match(/(?:[^\s"]+|"[^"]*")+/g)?.map(
    (片段) => 片段.replace(/^"|"$/g, ""),
  ) || [];
}

function 启动模型工作进程() {
  if (模型工作进程) {
    return 模型工作进程;
  }

  const 配置命令 = 解析命令(process.env.BGE_MODEL_COMMAND);
  const Python命令 = 配置命令[0] || "python3";
  const 脚本路径 = path.resolve(__dirname, "../../scripts/embed-bge-batch.py");
  模型工作进程 = spawn(Python命令, [脚本路径, "--server"], {
    cwd: path.resolve(__dirname, "../.."),
    stdio: ["pipe", "pipe", "pipe"],
    env: process.env,
  });

  let 标准输出缓存 = "";
  模型工作进程.stdout.on("data", (数据) => {
    标准输出缓存 += 数据.toString();
    const 行列表 = 标准输出缓存.split("\n");
    标准输出缓存 = 行列表.pop() || "";
    for (const 行 of 行列表) {
      if (!行.trim()) {
        continue;
      }
      try {
        const 响应 = JSON.parse(行);
        const 待处理 = 待处理请求.get(响应.id);
        if (!待处理) {
          continue;
        }
        待处理请求.delete(响应.id);
        if (响应.error) {
          待处理.reject(new Error(响应.error));
        } else {
          待处理.resolve(校验向量结果(响应.vector));
        }
      } catch (错误) {
        for (const 待处理 of 待处理请求.values()) {
          待处理.reject(new Error(`解析常驻向量模型输出失败：${错误.message}`));
        }
        待处理请求.clear();
      }
    }
  });

  模型工作进程.on("error", (错误) => {
    for (const 待处理 of 待处理请求.values()) {
      待处理.reject(new Error(`调用常驻向量模型失败：${错误.message}`));
    }
    待处理请求.clear();
    模型工作进程 = null;
  });

  模型工作进程.on("close", (退出码) => {
    for (const 待处理 of 待处理请求.values()) {
      待处理.reject(new Error(`常驻向量模型已退出：${退出码}`));
    }
    待处理请求.clear();
    模型工作进程 = null;
  });

  return 模型工作进程;
}

function 调用常驻模型(text) {
  const 工作进程 = 启动模型工作进程();
  const id = 下一个请求编号;
  下一个请求编号 += 1;

  return new Promise((resolve, reject) => {
    待处理请求.set(id, { resolve, reject });
    工作进程.stdin.write(`${JSON.stringify({ id, text: String(text || "") })}\n`);
  });
}

async function 调用本地模型命令(text) {
  if (process.env.BGE_USE_PERSISTENT_WORKER !== "false") {
    return 调用常驻模型(text);
  }

  const commandText = process.env.BGE_MODEL_COMMAND;

  if (!commandText) {
    if (process.env.AI_KB_ALLOW_MOCK_EMBEDDING === "true") {
      return 生成模拟向量(text);
    }

    throw new Error("未配置本地向量模型命令，请设置环境变量 BGE_MODEL_COMMAND");
  }

  const [命令, ...参数] = 解析命令(commandText);

  if (!命令) {
    throw new Error("本地向量模型命令配置无效");
  }

  return new Promise((resolve, reject) => {
    const 子进程 = spawn(命令, 参数, {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let 标准输出 = "";
    let 标准错误 = "";

    子进程.stdout.on("data", (数据) => {
      标准输出 += 数据.toString();
    });

    子进程.stderr.on("data", (数据) => {
      标准错误 += 数据.toString();
    });

    子进程.on("error", (错误) => {
      reject(new Error(`调用本地向量模型失败：${错误.message}`));
    });

    子进程.on("close", (退出码) => {
      if (退出码 !== 0) {
        reject(new Error(`本地向量模型执行失败：${标准错误 || `退出码 ${退出码}`}`));
        return;
      }

      try {
        const 解析结果 = JSON.parse(标准输出.trim());
        resolve(校验向量结果(解析结果));
      } catch (错误) {
        reject(new Error(`解析本地向量模型输出失败：${错误.message}`));
      }
    });

    子进程.stdin.write(String(text || ""));
    子进程.stdin.end();
  });
}

async function 生成文本向量(text) {
  return 调用本地模型命令(text);
}

async function 预热文本向量模型() {
  if (process.env.AI_KB_ENABLE_VECTOR_SEARCH !== "true") {
    return false;
  }

  await 生成文本向量("系统启动预热");
  return true;
}

module.exports = {
  默认向量维度,
  生成模拟向量,
  校验向量结果,
  生成文本向量,
  预热文本向量模型,
  启动模型工作进程,
};
