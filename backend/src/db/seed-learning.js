const bcrypt = require("bcryptjs");
const {
  执行语句,
  查询单条,
} = require("./sqlite");
const { 同步教程检索索引 } = require("../models/learning.model");

const 教程键 = "deepseek-macos-first-call";

const 步骤列表 = [
  {
    step_key: "prepare",
    sort_order: 1,
    title: "准备工作",
    summary: "确认你用的是自己的 Mac，可以打开浏览器和终端。这一版教程只写 macOS 上的操作，第一次调用用终端里的 curl，不要求先安装 Python。",
    detail_md: "开始前准备这三样东西：一台 macOS 电脑、可以上网、一个你自己注册的 DeepSeek 账号。费用以你在 DeepSeek 平台上看到的规则为准，这里不写死价格。进度由你自己标记，系统不会检查你的电脑有没有真的执行命令。",
    code_text: "",
    code_is_placeholder: 0,
  },
  {
    step_key: "get-api-key",
    sort_order: 2,
    title: "获取 API Key",
    summary: "在 DeepSeek 开放平台创建一把 API Key，只保存在你自己的电脑上。不要把密钥粘贴到这个网站、聊天窗口或截图里。",
    detail_md: "登录 DeepSeek 开放平台后，按你当前打开的官方页面创建密钥。本版没有把点击路径写成已经核对过的官方步骤，请以官方页面上的文字为准。如果密钥只显示一次，请立刻复制到本机安全的地方。后面的命令会用环境变量读取它，而不是把密钥写进教程。",
    code_text: "",
    code_is_placeholder: 0,
  },
  {
    step_key: "open-terminal",
    sort_order: 3,
    title: "打开终端",
    summary: "在 Mac 上打开“终端”。后面的命令都在这个窗口里输入。",
    detail_md: "可以按 Command + 空格，输入“终端”，回车打开。也可以从“应用程序 → 实用工具 → 终端”进入。打开后会看到一个可以输入文字的窗口，输入完一条命令再按回车。",
    code_text: "",
    code_is_placeholder: 0,
  },
  {
    step_key: "check-curl",
    sort_order: 4,
    title: "确认 curl 可用",
    summary: "在终端输入下面的命令，确认这台 Mac 能找到 curl。这是查看本机 curl 的命令，不是 DeepSeek 的接口参数。",
    detail_md: "macOS 通常自带 curl。如果窗口里打印出 curl 的版本信息，就可以继续下一步。如果提示 command not found，先不要发送 API 请求，可以先看本教程的常见问题。",
    code_text: "curl --version",
    code_is_placeholder: 0,
  },
  {
    step_key: "first-request",
    sort_order: 5,
    title: "发送第一次请求",
    summary: "在终端里用 curl 调用 DeepSeek 的对话接口。请先执行下面的 export 命令设置环境变量 DEEPSEEK_API_KEY，再执行 curl。不要把真实密钥写进命令。",
    detail_md: `这条命令抄自 DeepSeek 官方文档《Your First API Call》。核对日期是 2026-12-09，来源地址是 https://api-docs.deepseek.com/ 。

在执行 curl 之前，先在同一个终端窗口设置环境变量。下面这一行是 macOS 终端的设置方法，不是接口参数：
export DEEPSEEK_API_KEY="这里换成你自己的密钥"

\${DEEPSEEK_API_KEY} 不是密钥本身，而是这个环境变量的名字。curl 执行时，终端会把它换成你刚才放进去的密钥。官方示例用的就是这种写法。不要把真实密钥写进命令文本、截图或这个网站。

这次核对到的官方内容：
- 接口地址：https://api.deepseek.com/chat/completions
- 鉴权：请求头 Authorization，值为 Bearer 加上你的密钥
- 模型名：deepseek-flash。同一页还列出 deepseek-v4-pro，首次调用示例使用 deepseek-flash
- 请求 JSON 字段：model、messages、thinking、reasoning_effort、stream。示例里 thinking.type 是 enabled，reasoning_effort 是 high，stream 是 false

调用可能产生费用，以你在 DeepSeek 平台上看到的规则为准。`,
    code_text: `export DEEPSEEK_API_KEY="这里换成你自己的密钥"
curl https://api.deepseek.com/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer \${DEEPSEEK_API_KEY}" \\
  -d '{
        "model": "deepseek-flash",
        "messages": [
          {"role": "system", "content": "You are a helpful assistant."},
          {"role": "user", "content": "Hello!"}
        ],
        "thinking": {"type": "enabled"},
        "reasoning_effort": "high",
        "stream": false
      }'`,
    code_is_placeholder: 0,
  },
  {
        step_key: "read-response",
    sort_order: 6,
    title: "查看返回结果",
    summary: "命令结束后，终端里会留下一段响应。先看命令是否报错，再阅读实际打印出来的内容。",
    detail_md: "如果 curl 没有报错，并且窗口里出现了一段文本，说明你的电脑已经发出请求并收到了响应。返回里有哪些字段，以官方文档和你这次实际看到的内容为准。本教程不编造一份固定的成功返回。核对时请遮住密钥。",
    code_text: "",
    code_is_placeholder: 0,
  },
  {
    step_key: "troubleshoot",
    sort_order: 7,
    title: "常见问题排查",
    summary: "请求没有成功时，先分清是找不到 curl、密钥没有带上，还是网络没有连上。",
    detail_md: "可以按这个顺序看：终端是不是提示 command not found；环境变量 DEEPSEEK_API_KEY 有没有在同一个窗口里设置；网络是否可用。命令一直没有结束时，可以按 Control + C 停掉。不要把完整密钥发给别人帮忙看。",
    code_text: "",
    code_is_placeholder: 0,
  },
];

const 常见问题列表 = [
  {
    faq_key: "curl-not-found",
    step_key: "check-curl",
    sort_order: 1,
    title: "终端提示 command not found: curl 怎么办？",
    summary: "这表示当前这个终端窗口没有找到 curl 程序。",
    detail_md: "先在同一个终端里执行 curl --version。如果仍然找不到，先不要发送 API 请求。macOS 一般自带 curl。如果系统自己弹出安装命令行工具的提示，按系统提示处理。这里不额外给出一套安装参数。",
    code_text: "curl --version",
    code_is_placeholder: 0,
  },
  {
    faq_key: "keep-key-out-of-history",
    step_key: "get-api-key",
    sort_order: 2,
    title: "怎样避免 API Key 留在命令里？",
    summary: "不要把密钥直接写进会保存下来的命令文本。",
    detail_md: "可以先在当前终端窗口用环境变量保存密钥，再在命令里引用这个变量。关闭窗口前不要截图。本教程不把某一种清理命令历史的做法写成唯一办法。",
    code_text: "export DEEPSEEK_API_KEY=\"这里换成你自己的密钥\"",
    code_is_placeholder: 1,
  },
  {
    faq_key: "no-output",
    step_key: "first-request",
    sort_order: 3,
    title: "命令执行后没有任何输出，要先看什么？",
    summary: "先看命令是不是还在运行，以及终端有没有报错。",
    detail_md: "如果命令一直停着，可以按 Control + C 结束，再检查网络。不要把完整密钥发给别人。官方首次调用示例的地址是 https://api.deepseek.com/chat/completions 。",
    code_text: "",
    code_is_placeholder: 0,
  },
];

async function 确保示例学员(数据库, 当前时间) {
  const 已存在 = await 查询单条(
    数据库,
    "SELECT id FROM users WHERE username = ?",
    ["learner"],
  );

  if (已存在) {
    return 已存在.id;
  }

  const 角色 = await 查询单条(
    数据库,
    "SELECT id FROM roles WHERE role_key = ?",
    ["consumer"],
  );

  if (!角色) {
    return null;
  }

  const 密码哈希 = await bcrypt.hash("learner123", 10);
  const 写入结果 = await 执行语句(
    数据库,
    `INSERT INTO users (username, password_hash, display_name, status, created_at, updated_at)
     VALUES (?, ?, ?, 'active', ?, ?)`,
    ["learner", 密码哈希, "示例学员", 当前时间, 当前时间],
  );

  await 执行语句(
    数据库,
    "INSERT INTO user_roles (user_id, role_id, created_at) VALUES (?, ?, ?)",
    [写入结果.lastID, 角色.id, 当前时间],
  );

  return 写入结果.lastID;
}

const 官方来源地址 = "https://api-docs.deepseek.com/";
const 官方核对日期 = "2026-12-09";
const 官方采集时间 = "2026-12-09T08:50:00.000Z";
const 官方资料标题 = "DeepSeek 官方文档：Your First API Call";
const 本地备忘标题 = "DeepSeek macOS 首次调用编写备忘（未核对）";

const 官方资料正文 = `# Your First API Call

官方地址：${官方来源地址}
核对日期：${官方核对日期}

The DeepSeek API uses an API format compatible with OpenAI/Anthropic.

base_url (OpenAI): https://api.deepseek.com
model: deepseek-flash
model: deepseek-v4-pro

Use deepseek-flash as the model name. It is now served by DeepSeek-V4.1-Flash-1017, and the calling method remains unchanged. The legacy names deepseek-v4-flash and deepseek-v4-flash-vision-exp are still accepted, but the corresponding models have been retired.

Before running these examples, set the DEEPSEEK_API_KEY environment variable in your terminal to your API key.

curl https://api.deepseek.com/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer \${DEEPSEEK_API_KEY}" \\
  -d '{
        "model": "deepseek-flash",
        "messages": [
          {"role": "system", "content": "You are a helpful assistant."},
          {"role": "user", "content": "Hello!"}
        ],
        "thinking": {"type": "enabled"},
        "reasoning_effort": "high",
        "stream": false
      }'
`;

async function 确保官方首次调用资料(数据库, 管理员编号) {
  const 分类 = await 查询单条(
    数据库,
    "SELECT id FROM categories WHERE category_code = ?",
    ["api-integration"],
  );

  if (!分类) {
    return null;
  }

  const 已存在 = await 查询单条(
    数据库,
    "SELECT id FROM documents WHERE title = ?",
    [官方资料标题],
  );
  const 更新时间 = new Date().toISOString();

  if (已存在) {
    await 执行语句(
      数据库,
      `UPDATE documents
       SET raw_text = ?, source_url = ?, source_status = 'active', verification_status = 'verified',
           corpus_tier = 'verified', collected_at = ?, updated_at = ?
       WHERE id = ?`,
      [官方资料正文, 官方来源地址, 官方采集时间, 更新时间, 已存在.id],
    );
    return 已存在.id;
  }

  const 写入结果 = await 执行语句(
    数据库,
    `INSERT INTO documents (
      title, file_name, file_type, file_path, category_id, upload_user_id, raw_text,
      process_status, chunk_count, source_url, source_status, verification_status, corpus_tier,
      collected_at, created_at, updated_at
    ) VALUES (?, ?, 'md', ?, ?, ?, ?, 'processed', 0, ?, 'active', 'verified', 'verified', ?, ?, ?)`,
    [
      官方资料标题,
      "deepseek-your-first-api-call.md",
      "official/deepseek-your-first-api-call.md",
      分类.id,
      管理员编号,
      官方资料正文,
      官方来源地址,
      官方采集时间,
      更新时间,
      更新时间,
    ],
  );

  return 写入结果.lastID;
}

async function 移除本地备忘(数据库) {
  const 备忘 = await 查询单条(
    数据库,
    "SELECT id FROM documents WHERE title = ?",
    [本地备忘标题],
  );

  if (!备忘) {
    return;
  }

  await 执行语句(
    数据库,
    "UPDATE tutorial_steps SET source_document_id = NULL WHERE source_document_id = ?",
    [备忘.id],
  );
  await 执行语句(
    数据库,
    "UPDATE faqs SET source_document_id = NULL WHERE source_document_id = ?",
    [备忘.id],
  );
  await 执行语句(
    数据库,
    "DELETE FROM knowledge_chunks WHERE document_id = ?",
    [备忘.id],
  );
  await 执行语句(
    数据库,
    "DELETE FROM documents WHERE id = ?",
    [备忘.id],
  );
}

const 旧占位首次请求 = {
  summary: "在终端里用 curl 把问题发给 DeepSeek。下面的命令是占位示例，地址、模型名和 JSON 字段都还没有对照当前官方文档核对，不能当成官方参数使用。",
  detail_md: "先把你的 API Key 放进当前终端的环境变量，再执行命令。请打开 DeepSeek 官方 API 文档，用文档里的接口地址、模型名和请求字段替换占位内容，然后在你自己的 Mac 上执行。调用可能产生费用。不要把真实密钥发到这个网站。",
  code_text: `# 占位示例：不是已核对的官方命令。
# 请用 DeepSeek 官方文档中的地址、模型名和请求字段替换后再执行。
export DEEPSEEK_API_KEY="这里换成你自己的密钥"
curl "https://请替换为官方文档中的接口地址" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer \${DEEPSEEK_API_KEY}" \\
  -d '{"请替换":"为官方文档中的请求字段"}'`,
};

const 仅含curl的官方首次请求 = {
  summary: "在终端里用 curl 调用 DeepSeek 的对话接口。下面的命令来自官方首次调用示例，执行前要先设置环境变量 DEEPSEEK_API_KEY。",
  detail_md: `这条命令抄自 DeepSeek 官方文档《Your First API Call》。核对日期是 2026-12-09，来源地址是 https://api-docs.deepseek.com/ 。

在执行 curl 之前，先在同一个终端窗口设置环境变量。下面这一行是 macOS 终端的设置方法，不是接口参数：
export DEEPSEEK_API_KEY="这里换成你自己的密钥"

\${DEEPSEEK_API_KEY} 不是密钥本身，而是这个环境变量的名字。curl 执行时，终端会把它换成你刚才放进去的密钥。官方示例用的就是这种写法。不要把真实密钥写进命令文本、截图或这个网站。

这次核对到的官方内容：
- 接口地址：https://api.deepseek.com/chat/completions
- 鉴权：请求头 Authorization，值为 Bearer 加上你的密钥
- 模型名：deepseek-flash。同一页还列出 deepseek-v4-pro，首次调用示例使用 deepseek-flash
- 请求 JSON 字段：model、messages、thinking、reasoning_effort、stream。示例里 thinking.type 是 enabled，reasoning_effort 是 high，stream 是 false

调用可能产生费用，以你在 DeepSeek 平台上看到的规则为准。`,
  code_text: `curl https://api.deepseek.com/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer \${DEEPSEEK_API_KEY}" \\
  -d '{
        "model": "deepseek-flash",
        "messages": [
          {"role": "system", "content": "You are a helpful assistant."},
          {"role": "user", "content": "Hello!"}
        ],
        "thinking": {"type": "enabled"},
        "reasoning_effort": "high",
        "stream": false
      }'`,
};

const 种子教程简介 = "跟着步骤在 Mac 的终端里用 curl 发出第一次请求。首次请求命令已对照 DeepSeek 官方文档核对。";

function 步骤仍是已知种子(当前步骤, 最新步骤) {
  const 候选 = [旧占位首次请求, 仅含curl的官方首次请求, 最新步骤];

  return 候选.some((种子) => {
    return 当前步骤.summary === 种子.summary
      && 当前步骤.detail_md === 种子.detail_md
      && 当前步骤.code_text === 种子.code_text;
  });
}

async function 同步核对后的首次请求(数据库, 教程编号, 资料编号, 操作人) {
  const 步骤 = 步骤列表.find((项目) => 项目.step_key === "first-request");
  const 问题 = 常见问题列表.find((项目) => 项目.faq_key === "no-output");
  const 当前步骤 = await 查询单条(
    数据库,
    `SELECT id, summary, detail_md, code_text, source_document_id, source_url, verified_at
     FROM tutorial_steps
     WHERE tutorial_id = ? AND step_key = ?`,
    [教程编号, "first-request"],
  );

  if (!当前步骤 || !步骤) {
    return;
  }

  const 已是最新种子 = 当前步骤.summary === 步骤.summary
    && 当前步骤.detail_md === 步骤.detail_md
    && 当前步骤.code_text === 步骤.code_text
    && 当前步骤.source_document_id === 资料编号
    && 当前步骤.source_url === 官方来源地址
    && 当前步骤.verified_at === 官方核对日期;

  if (已是最新种子) {
    return;
  }

  // 管理员改过简述、详细说明或命令后，再次初始化不能覆盖回去。
  if (!步骤仍是已知种子(当前步骤, 步骤)) {
    return;
  }

  const 时间 = new Date().toISOString();

  await 执行语句(
    数据库,
    `UPDATE tutorial_steps
     SET summary = ?, detail_md = ?, code_text = ?, code_is_placeholder = 0,
         source_document_id = ?, source_url = ?, verified_at = ?, updated_at = ?
     WHERE id = ?`,
    [
      步骤.summary,
      步骤.detail_md,
      步骤.code_text,
      资料编号,
      官方来源地址,
      官方核对日期,
      时间,
      当前步骤.id,
    ],
  );

  const 当前教程 = await 查询单条(
    数据库,
    "SELECT summary FROM tutorials WHERE id = ?",
    [教程编号],
  );

  if (当前教程?.summary === 种子教程简介 || 当前教程?.summary === "跟着步骤在 Mac 的终端里用 curl 发出第一次请求。") {
    await 执行语句(
      数据库,
      "UPDATE tutorials SET summary = ?, updated_at = ? WHERE id = ?",
      [种子教程简介, 时间, 教程编号],
    );
  }

  if (问题) {
    const 当前问题 = await 查询单条(
      数据库,
      "SELECT summary, detail_md FROM faqs WHERE faq_key = ?",
      [问题.faq_key],
    );

    if (
      当前问题
      && 当前问题.summary === 问题.summary
      && 当前问题.detail_md === 问题.detail_md
    ) {
      await 执行语句(
        数据库,
        `UPDATE faqs
         SET summary = ?, detail_md = ?, code_is_placeholder = 0, source_document_id = ?, verified_at = ?, updated_at = ?
         WHERE faq_key = ?`,
        [问题.summary, 问题.detail_md, 资料编号, 官方核对日期, 时间, 问题.faq_key],
      );
    }
  }

  await 执行语句(
    数据库,
    `INSERT INTO content_operation_logs (
      operator_id, target_type, target_id, action, from_status, to_status, note, created_at
    ) VALUES (?, 'step', ?, 'update', 'published', 'published', ?, ?)`,
    [操作人, 当前步骤.id, "对照 https://api-docs.deepseek.com/ 更新首次请求命令", 时间],
  );
  await 同步教程检索索引(教程编号);
}

async function 写入种子日志(数据库, 操作人, 目标类型, 目标编号, 当前时间) {
  await 执行语句(
    数据库,
    `INSERT INTO content_operation_logs (
      operator_id, target_type, target_id, action, from_status, to_status, note, created_at
    ) VALUES (?, ?, ?, 'publish', 'draft', 'published', ?, ?)`,
    [操作人, 目标类型, 目标编号, "初始化已发布的入门内容", 当前时间],
  );
}

/**
 * 写入一篇已发布的 DeepSeek macOS 入门教程。
 * 已有教程时也会把「发送第一次请求」更新成已核对的官方命令，并改挂官方原文。
 */
async function 初始化入门内容种子(数据库) {
  const 当前时间 = new Date().toISOString();
  const 管理员 = await 查询单条(
    数据库,
    "SELECT id FROM users WHERE username = ?",
    ["admin"],
  );

  if (!管理员) {
    return;
  }

  await 确保示例学员(数据库, 当前时间);
  const 资料编号 = await 确保官方首次调用资料(数据库, 管理员.id);
  await 移除本地备忘(数据库);

  const 已有教程 = await 查询单条(
    数据库,
    "SELECT id FROM tutorials WHERE tutorial_key = ?",
    [教程键],
  );

  if (已有教程) {
    await 同步核对后的首次请求(数据库, 已有教程.id, 资料编号, 管理员.id);
    return;
  }
  const 教程写入 = await 执行语句(
    数据库,
    `INSERT INTO tutorials (
      tutorial_key, title, summary, platform, target_os, status, created_by, updated_by,
      published_at, created_at, updated_at
    ) VALUES (?, ?, ?, 'deepseek', 'macos', 'published', ?, ?, ?, ?, ?)`,
    [
      教程键,
      "在 macOS 上完成 DeepSeek API 的第一次调用",
      "跟着步骤在 Mac 的终端里用 curl 发出第一次请求。首次请求命令已对照 DeepSeek 官方文档核对。",
      管理员.id,
      管理员.id,
      当前时间,
      当前时间,
      当前时间,
    ],
  );
  const 教程编号 = 教程写入.lastID;
  const 步骤编号表 = new Map();

  for (const 步骤 of 步骤列表) {
    const 写入结果 = await 执行语句(
      数据库,
      `INSERT INTO tutorial_steps (
        tutorial_id, step_key, sort_order, title, summary, detail_md, code_text,
        code_is_placeholder, source_document_id, verified_at, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 'published', ?, ?)`,
      [
        教程编号,
        步骤.step_key,
        步骤.sort_order,
        步骤.title,
        步骤.summary,
        步骤.detail_md,
        步骤.code_text,
        步骤.        code_is_placeholder,
        步骤.step_key === "first-request" ? 资料编号 : null,
        当前时间,
        当前时间,
      ],
    );

    步骤编号表.set(步骤.step_key, 写入结果.lastID);
    await 写入种子日志(数据库, 管理员.id, "step", 写入结果.lastID, 当前时间);
  }

  for (const 问题 of 常见问题列表) {
    const 写入结果 = await 执行语句(
      数据库,
      `INSERT INTO faqs (
        faq_key, tutorial_id, step_id, title, sort_order, summary, detail_md, code_text,
        code_is_placeholder, source_document_id, verified_at, status, created_by, updated_by,
        published_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 'published', ?, ?, ?, ?, ?)`,
      [
        问题.faq_key,
        教程编号,
        步骤编号表.get(问题.step_key) || null,
        问题.title,
        问题.sort_order,
        问题.summary,
        问题.detail_md,
        问题.code_text,
        问题.        code_is_placeholder,
        问题.faq_key === "no-output" ? 资料编号 : null,
        管理员.id,
        管理员.id,
        当前时间,
        当前时间,
        当前时间,
      ],
    );

    await 写入种子日志(数据库, 管理员.id, "faq", 写入结果.lastID, 当前时间);
  }

  await 写入种子日志(数据库, 管理员.id, "tutorial", 教程编号, 当前时间);
  await 同步核对后的首次请求(数据库, 教程编号, 资料编号, 管理员.id);
  await 同步教程检索索引(教程编号);
}

module.exports = {
  初始化入门内容种子,
};
