const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const {
  获取数据库实例,
  执行语句,
  查询单条,
  查询多条,
  执行事务,
} = require("../db/sqlite");

const 图片目录 = path.resolve(__dirname, "../../uploads/tutorial-assets");
const 状态集合 = new Set(["draft", "published", "withdrawn"]);
const 进度状态集合 = new Set(["not_started", "completed", "skipped"]);
const 状态表名 = {
  tutorial: "tutorials",
  step: "tutorial_steps",
  faq: "faqs",
};

function 业务错误(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function 当前时间() {
  return new Date().toISOString();
}

function 必填文本(值, 名称, 最大长度 = 200) {
  const 文本 = String(值 ?? "").trim();

  if (!文本) {
    throw 业务错误(`${名称}不能为空`);
  }

  if (文本.length > 最大长度) {
    throw 业务错误(`${名称}不能超过 ${最大长度} 个字`);
  }

  return 文本;
}

function 可选文本(值, 最大长度) {
  const 文本 = String(值 ?? "").trim();

  if (文本.length > 最大长度) {
    throw 业务错误(`内容不能超过 ${最大长度} 个字`);
  }

  return 文本;
}

function 可选整数(值) {
  if (值 === undefined || 值 === null || 值 === "") {
    return null;
  }

  const 数字 = Number(值);

  if (!Number.isInteger(数字) || 数字 <= 0) {
    throw 业务错误("编号格式不正确");
  }

  return 数字;
}

function 规范占位标记(值) {
  return 值 === true || 值 === 1 || 值 === "1" ? 1 : 0;
}

function 规范核对时间(值) {
  if (值 === undefined || 值 === null || String(值).trim() === "") {
    return null;
  }

  const 文本 = String(值).trim();

  if (文本.length > 40) {
    throw 业务错误("核对时间格式不正确");
  }

  return 文本;
}

function 计算下一状态(当前状态, 动作) {
  if (!状态集合.has(当前状态)) {
    throw 业务错误("内容状态无效");
  }

  if (动作 === "publish") {
    if (当前状态 !== "draft" && 当前状态 !== "withdrawn") {
      throw 业务错误("只有草稿或已撤回的内容可以发布");
    }

    return "published";
  }

  if (动作 === "withdraw") {
    if (当前状态 !== "published") {
      throw 业务错误("只有已发布的内容可以撤回");
    }

    return "withdrawn";
  }

  if (动作 === "to_draft") {
    if (当前状态 === "published") {
      throw 业务错误("已发布内容不能直接改为草稿，请先撤回");
    }

    if (当前状态 !== "withdrawn") {
      throw 业务错误("只有已撤回的内容可以改为草稿");
    }

    return "draft";
  }

  throw 业务错误("不支持的状态操作");
}

function 断言草稿可编辑(状态, 名称 = "内容") {
  if (状态 === "published") {
    throw 业务错误(`已发布的${名称}不能直接修改，请先撤回为草稿`);
  }

  if (状态 !== "draft") {
    throw 业务错误(`已撤回的${名称}需要先改为草稿后才能修改`);
  }
}

/**
 * 上次位置如果落在已撤回步骤上，改到后面最近的已发布步骤；没有则改到前面最近的。
 */
function 解析继续步骤(全部步骤, 上次编号) {
  const 已发布步骤 = 全部步骤
    .filter((步骤) => 步骤.status === "published")
    .sort((左, 右) => 左.sort_order - 右.sort_order || 左.id - 右.id);

  if (已发布步骤.length === 0) {
    return null;
  }

  if (!上次编号) {
    return 已发布步骤[0];
  }

  const 上次步骤 = 全部步骤.find((步骤) => 步骤.step_key === 上次编号);

  if (上次步骤 && 上次步骤.status === "published") {
    return 上次步骤;
  }

  const 上次顺序 = 上次步骤 ? 上次步骤.sort_order : Number.NEGATIVE_INFINITY;
  const 后面的步骤 = 已发布步骤.find((步骤) => 步骤.sort_order > 上次顺序);

  if (后面的步骤) {
    return 后面的步骤;
  }

  const 前面的步骤 = [...已发布步骤].reverse().find((步骤) => 步骤.sort_order < 上次顺序);

  return 前面的步骤 || 已发布步骤[0];
}

async function 写入操作记录(数据库, 记录) {
  await 执行语句(
    数据库,
    `INSERT INTO content_operation_logs (
      operator_id, target_type, target_id, action, from_status, to_status, note, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      记录.operatorId,
      记录.targetType,
      记录.targetId,
      记录.action,
      记录.fromStatus ?? null,
      记录.toStatus ?? null,
      记录.note ?? null,
      当前时间(),
    ],
  );
}

async function 确认原始资料存在(数据库, 资料编号) {
  if (!资料编号) {
    return null;
  }

  const 资料 = await 查询单条(
    数据库,
    "SELECT id FROM documents WHERE id = ?",
    [资料编号],
  );

  if (!资料) {
    throw 业务错误("依据的原始资料不存在");
  }

  return 资料编号;
}

async function 按编号查询(数据库, 种类, id) {
  const 表名 = 状态表名[种类];

  if (!表名) {
    throw 业务错误("内容类型无效");
  }

  return 查询单条(数据库, `SELECT * FROM ${表名} WHERE id = ?`, [id]);
}

async function 删除全文项(数据库, 内容类型, 内容编号) {
  const 行列表 = await 查询多条(
    数据库,
    "SELECT rowid AS rowid FROM learning_content_fts WHERE content_type = ? AND content_id = ?",
    [内容类型, 内容编号],
  );

  for (const 行 of 行列表) {
    await 执行语句(
      数据库,
      "DELETE FROM learning_content_fts WHERE rowid = ?",
      [行.rowid],
    );
  }
}

async function 写入全文项(数据库, 内容类型, 内容编号, 标题, 正文) {
  await 删除全文项(数据库, 内容类型, 内容编号);
  await 执行语句(
    数据库,
    `INSERT INTO learning_content_fts (content_type, content_id, title, body)
     VALUES (?, ?, ?, ?)`,
    [内容类型, 内容编号, 标题, 正文],
  );
}

function 拼接检索正文(记录) {
  return [记录.summary, 记录.detail_md, 记录.code_text].filter(Boolean).join("\n");
}

async function 刷新步骤索引(数据库, 步骤编号) {
  const 步骤 = await 查询单条(
    数据库,
    `SELECT tutorial_steps.*, tutorials.status AS tutorial_status
     FROM tutorial_steps
     INNER JOIN tutorials ON tutorials.id = tutorial_steps.tutorial_id
     WHERE tutorial_steps.id = ?`,
    [步骤编号],
  );

  if (!步骤) {
    return;
  }

  if (步骤.status === "published" && 步骤.tutorial_status === "published") {
    await 写入全文项(数据库, "tutorial_step", 步骤.id, 步骤.title, 拼接检索正文(步骤));
    return;
  }

  await 删除全文项(数据库, "tutorial_step", 步骤.id);
}

async function 刷新问题索引(数据库, 问题编号) {
  const 问题 = await 查询单条(
    数据库,
    `SELECT faqs.*, tutorials.status AS tutorial_status
     FROM faqs
     LEFT JOIN tutorials ON tutorials.id = faqs.tutorial_id
     WHERE faqs.id = ?`,
    [问题编号],
  );

  if (!问题) {
    return;
  }

  const 教程已发布 = !问题.tutorial_id || 问题.tutorial_status === "published";

  if (问题.status === "published" && 教程已发布) {
    await 写入全文项(数据库, "faq", 问题.id, 问题.title, 拼接检索正文(问题));
    return;
  }

  await 删除全文项(数据库, "faq", 问题.id);
}

async function 同步教程检索索引(教程编号) {
  const 数据库 = await 获取数据库实例();
  const 步骤列表 = await 查询多条(
    数据库,
    "SELECT id FROM tutorial_steps WHERE tutorial_id = ?",
    [教程编号],
  );
  const 问题列表 = await 查询多条(
    数据库,
    "SELECT id FROM faqs WHERE tutorial_id = ?",
    [教程编号],
  );

  for (const 步骤 of 步骤列表) {
    await 刷新步骤索引(数据库, 步骤.id);
  }

  for (const 问题 of 问题列表) {
    await 刷新问题索引(数据库, 问题.id);
  }
}

async function 创建教程(数据, 操作人) {
  const 数据库 = await 获取数据库实例();
  const 时间 = 当前时间();
  const 编号 = 数据.tutorial_key
    ? 必填文本(数据.tutorial_key, "教程编号", 80)
    : `tutorial-${Date.now().toString(36)}`;
  const 标题 = 必填文本(数据.title, "标题", 80);
  const 简介 = 可选文本(数据.summary, 500);

  try {
    const 写入结果 = await 执行语句(
      数据库,
      `INSERT INTO tutorials (
        tutorial_key, title, summary, platform, target_os, status, created_by, updated_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?)`,
      [
        编号,
        标题,
        简介,
        可选文本(数据.platform || "deepseek", 40) || "deepseek",
        可选文本(数据.target_os || "macos", 40) || "macos",
        操作人,
        操作人,
        时间,
        时间,
      ],
    );

    await 写入操作记录(数据库, {
      operatorId: 操作人,
      targetType: "tutorial",
      targetId: 写入结果.lastID,
      action: "create",
      toStatus: "draft",
      note: "新建教程",
    });

    return 按编号查询(数据库, "tutorial", 写入结果.lastID);
  } catch (error) {
    if (String(error.message).includes("UNIQUE")) {
      throw 业务错误("教程编号已存在");
    }

    throw error;
  }
}

async function 更新教程(教程编号, 数据, 操作人) {
  const 数据库 = await 获取数据库实例();
  const 教程 = await 按编号查询(数据库, "tutorial", 教程编号);

  if (!教程) {
    throw 业务错误("教程不存在", 404);
  }

  断言草稿可编辑(教程.status, "教程");

  const 时间 = 当前时间();

  await 执行语句(
    数据库,
    `UPDATE tutorials
     SET title = ?, summary = ?, platform = ?, target_os = ?, updated_by = ?, updated_at = ?
     WHERE id = ?`,
    [
      必填文本(数据.title, "标题", 80),
      可选文本(数据.summary, 500),
      可选文本(数据.platform || 教程.platform, 40) || 教程.platform,
      可选文本(数据.target_os || 教程.target_os, 40) || 教程.target_os,
      操作人,
      时间,
      教程编号,
    ],
  );

  await 写入操作记录(数据库, {
    operatorId: 操作人,
    targetType: "tutorial",
    targetId: 教程编号,
    action: "update",
    fromStatus: 教程.status,
    toStatus: 教程.status,
    note: "修改教程信息",
  });

  return 按编号查询(数据库, "tutorial", 教程编号);
}

async function 变更内容状态(种类, 编号, 动作, 操作人, 备注) {
  const 数据库 = await 获取数据库实例();

  const 结果 = await 执行事务(数据库, async () => {
    const 当前 = await 按编号查询(数据库, 种类, 编号);

    if (!当前) {
      throw 业务错误("内容不存在", 404);
    }

    const 新状态 = 计算下一状态(当前.status, 动作);
    const 时间 = 当前时间();

    if (种类 === "tutorial" && 新状态 === "published") {
      const 已发布步骤 = await 查询单条(
        数据库,
        `SELECT COUNT(*) AS total
         FROM tutorial_steps
         WHERE tutorial_id = ? AND status = 'published'`,
        [编号],
      );

      if (!已发布步骤 || Number(已发布步骤.total) === 0) {
        throw 业务错误("发布教程前至少需要一个已发布步骤");
      }
    }

    if (种类 === "step") {
      await 执行语句(
        数据库,
        "UPDATE tutorial_steps SET status = ?, updated_at = ? WHERE id = ?",
        [新状态, 时间, 编号],
      );
    } else if (种类 === "tutorial") {
      await 执行语句(
        数据库,
        `UPDATE tutorials
         SET status = ?, updated_by = ?, published_at = ?, withdrawn_at = ?, updated_at = ?
         WHERE id = ?`,
        [
          新状态,
          操作人,
          新状态 === "published" ? 时间 : 当前.published_at,
          新状态 === "withdrawn" ? 时间 : 当前.withdrawn_at,
          时间,
          编号,
        ],
      );
    } else {
      await 执行语句(
        数据库,
        `UPDATE faqs
         SET status = ?, updated_by = ?, published_at = ?, withdrawn_at = ?, updated_at = ?
         WHERE id = ?`,
        [
          新状态,
          操作人,
          新状态 === "published" ? 时间 : 当前.published_at,
          新状态 === "withdrawn" ? 时间 : 当前.withdrawn_at,
          时间,
          编号,
        ],
      );
    }

    const 动作名 = 动作 === "publish" ? "publish" : 动作 === "withdraw" ? "withdraw" : "update";

    await 写入操作记录(数据库, {
      operatorId: 操作人,
      targetType: 种类,
      targetId: 编号,
      action: 动作名,
      fromStatus: 当前.status,
      toStatus: 新状态,
      note: 备注 || (动作 === "to_draft" ? "改为草稿" : null),
    });

    return 按编号查询(数据库, 种类, 编号);
  });

  if (种类 === "tutorial") {
    await 同步教程检索索引(编号);
  } else if (种类 === "step") {
    await 刷新步骤索引(数据库, 编号);
  } else {
    await 刷新问题索引(数据库, 编号);
  }

  return 结果;
}

async function 创建步骤(教程编号, 数据, 操作人) {
  const 数据库 = await 获取数据库实例();
  const 教程 = await 按编号查询(数据库, "tutorial", 教程编号);

  if (!教程) {
    throw 业务错误("教程不存在", 404);
  }

  const 时间 = 当前时间();
  const 步骤编号 = 数据.step_key
    ? 必填文本(数据.step_key, "步骤编号", 80)
    : `step-${Date.now().toString(36)}-${crypto.randomBytes(2).toString("hex")}`;
  const 资料编号 = await 确认原始资料存在(数据库, 可选整数(数据.source_document_id));
  const 顺序值 = Number(数据.sort_order ?? 0);

  if (!Number.isInteger(顺序值)) {
    throw 业务错误("顺序必须是整数");
  }

  try {
    const 写入结果 = await 执行语句(
      数据库,
      `INSERT INTO tutorial_steps (
        tutorial_id, step_key, sort_order, title, summary, detail_md, code_text,
        code_is_placeholder, source_document_id, verified_at, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?)`,
      [
        教程编号,
        步骤编号,
        顺序值,
        必填文本(数据.title, "标题", 80),
        可选文本(数据.summary, 1000),
        可选文本(数据.detail_md, 8000),
        可选文本(数据.code_text, 8000),
        规范占位标记(数据.code_is_placeholder),
        资料编号,
        规范核对时间(数据.verified_at),
        时间,
        时间,
      ],
    );

    await 写入操作记录(数据库, {
      operatorId: 操作人,
      targetType: "step",
      targetId: 写入结果.lastID,
      action: "create",
      toStatus: "draft",
      note: "新建步骤",
    });

    return 按编号查询(数据库, "step", 写入结果.lastID);
  } catch (error) {
    if (String(error.message).includes("UNIQUE")) {
      throw 业务错误("步骤编号已存在");
    }

    throw error;
  }
}

async function 更新步骤(步骤编号, 数据, 操作人) {
  const 数据库 = await 获取数据库实例();
  const 步骤 = await 按编号查询(数据库, "step", 步骤编号);

  if (!步骤) {
    throw 业务错误("步骤不存在", 404);
  }

  断言草稿可编辑(步骤.status, "步骤");

  const 资料编号 = await 确认原始资料存在(数据库, 可选整数(数据.source_document_id));
  const 顺序值 = Number(数据.sort_order ?? 步骤.sort_order);

  if (!Number.isInteger(顺序值)) {
    throw 业务错误("顺序必须是整数");
  }

  const 时间 = 当前时间();

  await 执行语句(
    数据库,
    `UPDATE tutorial_steps
     SET sort_order = ?, title = ?, summary = ?, detail_md = ?, code_text = ?,
         code_is_placeholder = ?, source_document_id = ?, verified_at = ?, updated_at = ?
     WHERE id = ?`,
    [
      顺序值,
      必填文本(数据.title, "标题", 80),
      可选文本(数据.summary, 1000),
      可选文本(数据.detail_md, 8000),
      可选文本(数据.code_text, 8000),
      规范占位标记(数据.code_is_placeholder),
      资料编号,
      规范核对时间(数据.verified_at),
      时间,
      步骤编号,
    ],
  );

  await 写入操作记录(数据库, {
    operatorId: 操作人,
    targetType: "step",
    targetId: 步骤编号,
    action: "update",
    fromStatus: 步骤.status,
    toStatus: 步骤.status,
    note: "修改步骤",
  });

  return 按编号查询(数据库, "step", 步骤编号);
}

async function 调整步骤顺序(教程编号, 步骤编号列表, 操作人) {
  const 数据库 = await 获取数据库实例();
  const 教程 = await 按编号查询(数据库, "tutorial", 教程编号);

  if (!教程) {
    throw 业务错误("教程不存在", 404);
  }

  断言草稿可编辑(教程.status, "教程");

  if (!Array.isArray(步骤编号列表) || 步骤编号列表.length === 0) {
    throw 业务错误("请提供步骤顺序");
  }

  const 现有步骤 = await 查询多条(
    数据库,
    "SELECT id FROM tutorial_steps WHERE tutorial_id = ? ORDER BY sort_order ASC, id ASC",
    [教程编号],
  );
  const 现有编号 = 现有步骤.map((步骤) => 步骤.id);
  const 传入编号 = 步骤编号列表.map((编号) => Number(编号));

  if (
    传入编号.length !== 现有编号.length
    || 传入编号.some((编号) => !现有编号.includes(编号))
  ) {
    throw 业务错误("步骤顺序和当前教程不一致");
  }

  await 执行事务(数据库, async () => {
    for (let 索引 = 0; 索引 < 传入编号.length; 索引 += 1) {
      await 执行语句(
        数据库,
        "UPDATE tutorial_steps SET sort_order = ?, updated_at = ? WHERE id = ? AND tutorial_id = ?",
        [索引 + 1, 当前时间(), 传入编号[索引], 教程编号],
      );
    }

    await 写入操作记录(数据库, {
      operatorId: 操作人,
      targetType: "tutorial",
      targetId: 教程编号,
      action: "reorder",
      fromStatus: 教程.status,
      toStatus: 教程.status,
      note: "调整步骤顺序",
    });
  });

  return 查询多条(
    数据库,
    "SELECT * FROM tutorial_steps WHERE tutorial_id = ? ORDER BY sort_order ASC, id ASC",
    [教程编号],
  );
}

async function 删除或撤回步骤(步骤编号, 操作人) {
  const 数据库 = await 获取数据库实例();
  const 步骤 = await 按编号查询(数据库, "step", 步骤编号);

  if (!步骤) {
    throw 业务错误("步骤不存在", 404);
  }

  const 进度 = await 查询单条(
    数据库,
    "SELECT COUNT(*) AS total FROM learning_progress WHERE tutorial_id = ? AND step_key = ?",
    [步骤.tutorial_id, 步骤.step_key],
  );

  if (进度.total > 0) {
    if (步骤.status !== "withdrawn") {
      await 执行语句(
        数据库,
        "UPDATE tutorial_steps SET status = 'withdrawn', updated_at = ? WHERE id = ?",
        [当前时间(), 步骤编号],
      );
      await 写入操作记录(数据库, {
        operatorId: 操作人,
        targetType: "step",
        targetId: 步骤编号,
        action: "withdraw",
        fromStatus: 步骤.status,
        toStatus: "withdrawn",
        note: "已有学习记录，改为撤回，不物理删除",
      });
      await 刷新步骤索引(数据库, 步骤编号);
    }

    return {
      removed: false,
      step: await 按编号查询(数据库, "step", 步骤编号),
    };
  }

  if (步骤.status !== "draft") {
    throw 业务错误("没有学习记录的步骤请先改为草稿后再删除");
  }

  const 图片列表 = await 查询多条(
    数据库,
    "SELECT * FROM tutorial_assets WHERE step_id = ?",
    [步骤编号],
  );

  await 执行事务(数据库, async () => {
    await 执行语句(数据库, "DELETE FROM tutorial_assets WHERE step_id = ?", [步骤编号]);
    await 执行语句(数据库, "DELETE FROM tutorial_steps WHERE id = ?", [步骤编号]);
    await 删除全文项(数据库, "tutorial_step", 步骤编号);
    await 写入操作记录(数据库, {
      operatorId: 操作人,
      targetType: "step",
      targetId: 步骤编号,
      action: "delete",
      fromStatus: 步骤.status,
      toStatus: null,
      note: "删除草稿步骤",
    });
  });

  for (const 图片 of 图片列表) {
    删除图片文件(图片.stored_name);
  }

  return { removed: true, step: null };
}

async function 创建常见问题(数据, 操作人) {
  const 数据库 = await 获取数据库实例();
  const 时间 = 当前时间();
  const 教程编号 = 可选整数(数据.tutorial_id);
  const 步骤编号 = 可选整数(数据.step_id);

  if (教程编号) {
    const 教程 = await 按编号查询(数据库, "tutorial", 教程编号);

    if (!教程) {
      throw 业务错误("教程不存在", 404);
    }
  }

  if (步骤编号) {
    const 步骤 = await 按编号查询(数据库, "step", 步骤编号);

    if (!步骤 || (教程编号 && 步骤.tutorial_id !== 教程编号)) {
      throw 业务错误("关联步骤不存在", 404);
    }
  }

  const 资料编号 = await 确认原始资料存在(数据库, 可选整数(数据.source_document_id));
  const 问题编号 = 数据.faq_key
    ? 必填文本(数据.faq_key, "问题编号", 80)
    : `faq-${Date.now().toString(36)}-${crypto.randomBytes(2).toString("hex")}`;

  try {
    const 写入结果 = await 执行语句(
      数据库,
      `INSERT INTO faqs (
        faq_key, tutorial_id, step_id, title, sort_order, summary, detail_md, code_text,
        code_is_placeholder, source_document_id, verified_at, status, created_by, updated_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?)`,
      [
        问题编号,
        教程编号,
        步骤编号,
        必填文本(数据.title, "标题", 120),
        Number.isInteger(Number(数据.sort_order)) ? Number(数据.sort_order) : 0,
        可选文本(数据.summary, 1000),
        可选文本(数据.detail_md, 8000),
        可选文本(数据.code_text, 8000),
        规范占位标记(数据.code_is_placeholder),
        资料编号,
        规范核对时间(数据.verified_at),
        操作人,
        操作人,
        时间,
        时间,
      ],
    );

    await 写入操作记录(数据库, {
      operatorId: 操作人,
      targetType: "faq",
      targetId: 写入结果.lastID,
      action: "create",
      toStatus: "draft",
      note: "新建常见问题",
    });

    return 按编号查询(数据库, "faq", 写入结果.lastID);
  } catch (error) {
    if (String(error.message).includes("UNIQUE")) {
      throw 业务错误("问题编号已存在");
    }

    throw error;
  }
}

async function 更新常见问题(问题编号, 数据, 操作人) {
  const 数据库 = await 获取数据库实例();
  const 问题 = await 按编号查询(数据库, "faq", 问题编号);

  if (!问题) {
    throw 业务错误("常见问题不存在", 404);
  }

  断言草稿可编辑(问题.status, "常见问题");

  const 教程编号 = 数据.tutorial_id === undefined ? 问题.tutorial_id : 可选整数(数据.tutorial_id);
  const 步骤编号 = 数据.step_id === undefined ? 问题.step_id : 可选整数(数据.step_id);
  const 资料编号 = await 确认原始资料存在(
    数据库,
    数据.source_document_id === undefined ? 问题.source_document_id : 可选整数(数据.source_document_id),
  );

  await 执行语句(
    数据库,
    `UPDATE faqs
     SET tutorial_id = ?, step_id = ?, title = ?, sort_order = ?, summary = ?, detail_md = ?,
         code_text = ?, code_is_placeholder = ?, source_document_id = ?, verified_at = ?, updated_by = ?, updated_at = ?
     WHERE id = ?`,
    [
      教程编号,
      步骤编号,
      必填文本(数据.title, "标题", 120),
      Number.isInteger(Number(数据.sort_order)) ? Number(数据.sort_order) : 问题.sort_order,
      可选文本(数据.summary, 1000),
      可选文本(数据.detail_md, 8000),
      可选文本(数据.code_text, 8000),
      规范占位标记(数据.code_is_placeholder),
      资料编号,
      数据.verified_at === undefined ? 问题.verified_at : 规范核对时间(数据.verified_at),
      操作人,
      当前时间(),
      问题编号,
    ],
  );

  await 写入操作记录(数据库, {
    operatorId: 操作人,
    targetType: "faq",
    targetId: 问题编号,
    action: "update",
    fromStatus: 问题.status,
    toStatus: 问题.status,
    note: "修改常见问题",
  });

  return 按编号查询(数据库, "faq", 问题编号);
}

function 确保图片目录() {
  fs.mkdirSync(图片目录, { recursive: true });
}

function 识别图片类型(缓冲) {
  if (
    缓冲.length >= 8
    && 缓冲[0] === 0x89
    && 缓冲[1] === 0x50
    && 缓冲[2] === 0x4e
    && 缓冲[3] === 0x47
  ) {
    return { mime: "image/png", ext: ".png" };
  }

  if (缓冲.length >= 3 && 缓冲[0] === 0xff && 缓冲[1] === 0xd8 && 缓冲[2] === 0xff) {
    return { mime: "image/jpeg", ext: ".jpg" };
  }

  if (
    缓冲.length >= 12
    && 缓冲.toString("ascii", 0, 4) === "RIFF"
    && 缓冲.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { mime: "image/webp", ext: ".webp" };
  }

  return null;
}

function 删除图片文件(存储名) {
  const 文件路径 = path.resolve(图片目录, 存储名);

  if (!文件路径.startsWith(`${图片目录}${path.sep}`)) {
    return;
  }

  fs.rmSync(文件路径, { force: true });
}

async function 保存教程图片({ 文件, 教程编号, 步骤编号, 问题编号, 说明, 操作人 }) {
  if (!文件?.buffer) {
    throw 业务错误("请选择图片");
  }

  const 类型 = 识别图片类型(文件.buffer);

  if (!类型) {
    throw 业务错误("只支持 png、jpg 和 webp 图片");
  }

  const 数据库 = await 获取数据库实例();
  const 步骤 = 步骤编号 ? await 按编号查询(数据库, "step", 步骤编号) : null;
  const 问题 = 问题编号 ? await 按编号查询(数据库, "faq", 问题编号) : null;

  if (步骤编号 && !步骤) {
    throw 业务错误("步骤不存在", 404);
  }

  if (问题编号 && !问题) {
    throw 业务错误("常见问题不存在", 404);
  }

  if (!步骤 && !问题) {
    throw 业务错误("请指定要配图的步骤或常见问题");
  }

  if (步骤) {
    断言草稿可编辑(步骤.status, "步骤");
  }

  if (问题) {
    断言草稿可编辑(问题.status, "常见问题");
  }

  确保图片目录();
  const 存储名 = `${crypto.randomBytes(16).toString("hex")}${类型.ext}`;
  fs.writeFileSync(path.join(图片目录, 存储名), 文件.buffer);

  const 写入结果 = await 执行语句(
    数据库,
    `INSERT INTO tutorial_assets (
      tutorial_id, step_id, faq_id, file_name, stored_name, mime_type, file_size, alt_text, uploaded_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      教程编号 || 步骤?.tutorial_id || 问题?.tutorial_id || null,
      步骤?.id || null,
      问题?.id || null,
      path.basename(String(文件.originalname || "图片")),
      存储名,
      类型.mime,
      文件.buffer.length,
      可选文本(说明, 80) || null,
      操作人,
      当前时间(),
    ],
  );

  await 写入操作记录(数据库, {
    operatorId: 操作人,
    targetType: "asset",
    targetId: 写入结果.lastID,
    action: "upload",
    note: 问题 && !步骤 ? "上传常见问题图片" : "上传教程图片",
  });

  return 按图片编号查询(写入结果.lastID);
}

async function 按图片编号查询(图片编号) {
  const 数据库 = await 获取数据库实例();

  return 查询单条(
    数据库,
    `SELECT
      tutorial_assets.*,
      tutorial_steps.status AS step_status,
      tutorial_steps.tutorial_id AS step_tutorial_id,
      faqs.status AS faq_status,
      faqs.tutorial_id AS faq_tutorial_id,
      faqs.step_id AS faq_step_id,
      faq_steps.status AS faq_step_status,
      tutorials.status AS tutorial_status
    FROM tutorial_assets
    LEFT JOIN tutorial_steps ON tutorial_steps.id = tutorial_assets.step_id
    LEFT JOIN faqs ON faqs.id = tutorial_assets.faq_id
    LEFT JOIN tutorial_steps AS faq_steps ON faq_steps.id = faqs.step_id
    LEFT JOIN tutorials ON tutorials.id = COALESCE(tutorial_assets.tutorial_id, tutorial_steps.tutorial_id, faqs.tutorial_id)
    WHERE tutorial_assets.id = ?`,
    [图片编号],
  );
}

function 图片是否对学员可见(图片) {
  if (!图片) {
    return false;
  }

  // 只挂在常见问题上的图片：问题本身必须已发布；若挂了教程或步骤，那些也必须已发布。
  if (图片.faq_id && !图片.step_id) {
    if (图片.faq_status !== "published") {
      return false;
    }

    const 所属教程编号 = 图片.tutorial_id || 图片.faq_tutorial_id;

    if (所属教程编号 && 图片.tutorial_status !== "published") {
      return false;
    }

    if (图片.faq_step_id && 图片.faq_step_status !== "published") {
      return false;
    }

    return true;
  }

  if (图片.tutorial_status !== "published") {
    return false;
  }

  if (图片.step_id && 图片.step_status !== "published") {
    return false;
  }

  if (图片.faq_id && 图片.faq_status !== "published") {
    return false;
  }

  return true;
}

function 读取图片文件(图片) {
  const 文件路径 = path.resolve(图片目录, 图片.stored_name);

  if (!文件路径.startsWith(`${图片目录}${path.sep}`) || !fs.existsSync(文件路径)) {
    throw 业务错误("图片文件不存在", 404);
  }

  return 文件路径;
}

async function 删除教程图片(图片编号, 操作人) {
  const 图片 = await 按图片编号查询(图片编号);

  if (!图片) {
    throw 业务错误("图片不存在", 404);
  }

  const 数据库 = await 获取数据库实例();

  if (图片.step_id) {
    const 步骤 = await 按编号查询(数据库, "step", 图片.step_id);
    断言草稿可编辑(步骤.status, "步骤");
  }

  if (图片.faq_id) {
    const 问题 = await 按编号查询(数据库, "faq", 图片.faq_id);
    断言草稿可编辑(问题.status, "常见问题");
  }

  await 执行语句(数据库, "DELETE FROM tutorial_assets WHERE id = ?", [图片编号]);
  删除图片文件(图片.stored_name);
  await 写入操作记录(数据库, {
    operatorId: 操作人,
    targetType: "asset",
    targetId: 图片编号,
    action: "delete",
    note: 图片.faq_id && !图片.step_id ? "删除常见问题图片" : "删除教程图片",
  });

  return true;
}

async function 查询管理教程列表() {
  const 数据库 = await 获取数据库实例();

  return 查询多条(
    数据库,
    `SELECT id, tutorial_key, title, summary, platform, target_os, status, published_at, withdrawn_at, updated_at
     FROM tutorials
     ORDER BY id DESC`,
  );
}

async function 查询管理教程详情(教程编号) {
  const 数据库 = await 获取数据库实例();
  const 教程 = await 按编号查询(数据库, "tutorial", 教程编号);

  if (!教程) {
    throw 业务错误("教程不存在", 404);
  }

  const 步骤列表 = await 查询多条(
    数据库,
    "SELECT * FROM tutorial_steps WHERE tutorial_id = ? ORDER BY sort_order ASC, id ASC",
    [教程编号],
  );
  const 问题列表 = await 查询多条(
    数据库,
    "SELECT * FROM faqs WHERE tutorial_id = ? ORDER BY sort_order ASC, id ASC",
    [教程编号],
  );
  const 图片列表 = await 查询多条(
    数据库,
    `SELECT id, tutorial_id, step_id, faq_id, alt_text, mime_type, file_size, created_at
     FROM tutorial_assets
     WHERE tutorial_id = ?
        OR step_id IN (SELECT id FROM tutorial_steps WHERE tutorial_id = ?)
        OR faq_id IN (SELECT id FROM faqs WHERE tutorial_id = ?)
     ORDER BY id ASC`,
    [教程编号, 教程编号, 教程编号],
  );
  const 日志 = await 查询教程操作记录(教程编号);

  return {
    tutorial: 教程,
    steps: 步骤列表,
    faqs: 问题列表,
    assets: 图片列表,
    logs: 日志,
  };
}

async function 查询教程操作记录(教程编号) {
  const 数据库 = await 获取数据库实例();
  const 步骤列表 = await 查询多条(
    数据库,
    "SELECT id FROM tutorial_steps WHERE tutorial_id = ?",
    [教程编号],
  );
  const 问题列表 = await 查询多条(
    数据库,
    "SELECT id FROM faqs WHERE tutorial_id = ?",
    [教程编号],
  );
  const 条件 = ["(target_type = 'tutorial' AND target_id = ?)"];
  const 参数 = [教程编号];

  if (步骤列表.length > 0) {
    条件.push(`(target_type = 'step' AND target_id IN (${步骤列表.map(() => "?").join(", ")}))`);
    参数.push(...步骤列表.map((步骤) => 步骤.id));
  }

  if (问题列表.length > 0) {
    条件.push(`(target_type = 'faq' AND target_id IN (${问题列表.map(() => "?").join(", ")}))`);
    参数.push(...问题列表.map((问题) => 问题.id));
  }

  return 查询多条(
    数据库,
    `SELECT
      content_operation_logs.id,
      content_operation_logs.target_type,
      content_operation_logs.target_id,
      content_operation_logs.action,
      content_operation_logs.from_status,
      content_operation_logs.to_status,
      content_operation_logs.note,
      content_operation_logs.created_at,
      users.username AS operator_name
    FROM content_operation_logs
    LEFT JOIN users ON users.id = content_operation_logs.operator_id
    WHERE ${条件.join(" OR ")}
    ORDER BY content_operation_logs.id DESC
    LIMIT 50`,
    参数,
  );
}

async function 查询原始资料对照(关键词) {
  const 数据库 = await 获取数据库实例();
  const 条件 = [];
  const 参数 = [];

  if (关键词) {
    条件.push("title LIKE ? ESCAPE '\\'");
    参数.push(`%${String(关键词).replace(/[\\%_]/g, (字符) => `\\${字符}`)}%`);
  }

  const 语句 = `
    SELECT id, title, source_url, collected_at, verification_status, substr(raw_text, 1, 8000) AS raw_text
    FROM documents
    ${条件.length ? `WHERE ${条件.join(" AND ")}` : ""}
    ORDER BY id DESC
    LIMIT 30
  `;

  return 查询多条(数据库, 语句, 参数);
}

async function 汇总学习进度(数据库, 用户编号, 教程编号, 全部步骤) {
  const 进度列表 = await 查询多条(
    数据库,
    "SELECT step_key, status FROM learning_progress WHERE user_id = ? AND tutorial_id = ?",
    [用户编号, 教程编号],
  );
  const 位置 = await 查询单条(
    数据库,
    "SELECT last_step_key FROM learning_positions WHERE user_id = ? AND tutorial_id = ?",
    [用户编号, 教程编号],
  );
  const 状态表 = new Map(进度列表.map((记录) => [记录.step_key, 记录.status]));
  const 已发布步骤 = 全部步骤.filter((步骤) => 步骤.status === "published");
  let 已完成 = 0;
  let 已跳过 = 0;

  for (const 步骤 of 已发布步骤) {
    const 状态 = 状态表.get(步骤.step_key) || "not_started";

    if (状态 === "completed") {
      已完成 += 1;
    }

    if (状态 === "skipped") {
      已跳过 += 1;
    }
  }

  const 总数 = 已发布步骤.length;
  const 继续步骤 = 解析继续步骤(全部步骤, 位置?.last_step_key || null);
  // 完成比例 = 已完成的已发布步骤数 ÷ 当前已发布步骤数。已跳过不计入分子；分母为 0 时比例为 0。
  const 完成比例 = 总数 === 0 ? 0 : Math.round((已完成 / 总数) * 100);

  return {
    completed_count: 已完成,
    skipped_count: 已跳过,
    total_count: 总数,
    percent: 完成比例,
    last_step_key: 位置?.last_step_key || null,
    continue_step_key: 继续步骤?.step_key || null,
    continue_title: 继续步骤?.title || null,
    状态表,
  };
}

async function 查询已发布教程列表(用户编号) {
  const 数据库 = await 获取数据库实例();
  const 教程列表 = await 查询多条(
    数据库,
    `SELECT id, tutorial_key, title, summary, platform, target_os
     FROM tutorials
     WHERE status = 'published'
     ORDER BY id ASC`,
  );
  const 结果 = [];

  for (const 教程 of 教程列表) {
    const 步骤列表 = await 查询多条(
      数据库,
      "SELECT id, step_key, sort_order, title, status FROM tutorial_steps WHERE tutorial_id = ?",
      [教程.id],
    );
    const 进度 = await 汇总学习进度(数据库, 用户编号, 教程.id, 步骤列表);

    结果.push({
      tutorial_key: 教程.tutorial_key,
      title: 教程.title,
      summary: 教程.summary,
      platform: 教程.platform,
      target_os: 教程.target_os,
      progress: {
        completed_count: 进度.completed_count,
        skipped_count: 进度.skipped_count,
        total_count: 进度.total_count,
        percent: 进度.percent,
        continue_step_key: 进度.continue_step_key,
        continue_title: 进度.continue_title,
      },
    });
  }

  return 结果;
}

async function 查询已发布步骤图片(数据库, 步骤编号列表) {
  if (步骤编号列表.length === 0) {
    return [];
  }

  return 查询多条(
    数据库,
    `SELECT id, step_id, faq_id, alt_text
     FROM tutorial_assets
     WHERE step_id IN (${步骤编号列表.map(() => "?").join(", ")})
     ORDER BY id ASC`,
    步骤编号列表,
  );
}

async function 查询已发布问题图片(数据库, 问题编号列表) {
  if (问题编号列表.length === 0) {
    return [];
  }

  return 查询多条(
    数据库,
    `SELECT id, faq_id, alt_text
     FROM tutorial_assets
     WHERE faq_id IN (${问题编号列表.map(() => "?").join(", ")})
     ORDER BY id ASC`,
    问题编号列表,
  );
}

async function 查询已发布教程详情(教程键, 用户编号) {
  const 数据库 = await 获取数据库实例();
  const 教程 = await 查询单条(
    数据库,
    `SELECT id, tutorial_key, title, summary, platform, target_os, status
     FROM tutorials
     WHERE tutorial_key = ?`,
    [教程键],
  );

  if (!教程 || 教程.status !== "published") {
    throw 业务错误("教程不存在", 404);
  }

  const 全部步骤 = await 查询多条(
    数据库,
    "SELECT * FROM tutorial_steps WHERE tutorial_id = ? ORDER BY sort_order ASC, id ASC",
    [教程.id],
  );
  const 已发布步骤 = 全部步骤.filter((步骤) => 步骤.status === "published");
  const 进度 = await 汇总学习进度(数据库, 用户编号, 教程.id, 全部步骤);
  const 图片列表 = await 查询已发布步骤图片(数据库, 已发布步骤.map((步骤) => 步骤.id));
  const 问题列表 = await 查询多条(
    数据库,
    `SELECT faqs.id, faqs.faq_key, faqs.title, faqs.summary, faqs.detail_md, faqs.code_text,
            faqs.code_is_placeholder, faqs.verified_at, tutorial_steps.step_key
     FROM faqs
     LEFT JOIN tutorial_steps ON tutorial_steps.id = faqs.step_id
     WHERE faqs.tutorial_id = ? AND faqs.status = 'published'
       AND (faqs.step_id IS NULL OR tutorial_steps.status = 'published')
     ORDER BY faqs.sort_order ASC, faqs.id ASC`,
    [教程.id],
  );
  const 问题图片列表 = await 查询已发布问题图片(数据库, 问题列表.map((问题) => 问题.id));

  return {
    tutorial_key: 教程.tutorial_key,
    title: 教程.title,
    summary: 教程.summary,
    platform: 教程.platform,
    target_os: 教程.target_os,
    steps: 已发布步骤.map((步骤) => ({
      step_key: 步骤.step_key,
      sort_order: 步骤.sort_order,
      title: 步骤.title,
      summary: 步骤.summary,
      detail_md: 步骤.detail_md,
      code_text: 步骤.code_text,
      code_is_placeholder: 步骤.code_is_placeholder === 1,
      verified_at: 步骤.verified_at,
      source_url: 步骤.source_url || null,
      progress_status: 进度.状态表.get(步骤.step_key) || "not_started",
      assets: 图片列表
        .filter((图片) => 图片.step_id === 步骤.id)
        .map((图片) => ({ id: 图片.id, alt_text: 图片.alt_text || "" })),
    })),
    faqs: 问题列表.map((问题) => ({
      faq_key: 问题.faq_key,
      title: 问题.title,
      summary: 问题.summary,
      detail_md: 问题.detail_md,
      code_text: 问题.code_text,
      code_is_placeholder: 问题.code_is_placeholder === 1,
      verified_at: 问题.verified_at,
      step_key: 问题.step_key || null,
      assets: 问题图片列表
        .filter((图片) => 图片.faq_id === 问题.id)
        .map((图片) => ({ id: 图片.id, alt_text: 图片.alt_text || "" })),
    })),
    progress: {
      completed_count: 进度.completed_count,
      skipped_count: 进度.skipped_count,
      total_count: 进度.total_count,
      percent: 进度.percent,
      last_step_key: 进度.last_step_key,
      continue_step_key: 进度.continue_step_key,
      continue_title: 进度.continue_title,
    },
  };
}

async function 找到已发布教程和步骤(数据库, 教程键, 步骤键) {
  const 教程 = await 查询单条(
    数据库,
    "SELECT * FROM tutorials WHERE tutorial_key = ? AND status = 'published'",
    [教程键],
  );

  if (!教程) {
    throw 业务错误("教程不存在", 404);
  }

  const 步骤 = await 查询单条(
    数据库,
    "SELECT * FROM tutorial_steps WHERE tutorial_id = ? AND step_key = ? AND status = 'published'",
    [教程.id, 步骤键],
  );

  if (!步骤) {
    throw 业务错误("步骤不存在", 404);
  }

  return { 教程, 步骤 };
}

async function 记住学习位置(教程键, 步骤键, 用户编号) {
  const 数据库 = await 获取数据库实例();
  const { 教程, 步骤 } = await 找到已发布教程和步骤(数据库, 教程键, 步骤键);

  await 执行语句(
    数据库,
    `INSERT INTO learning_positions (user_id, tutorial_id, last_step_key, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, tutorial_id)
     DO UPDATE SET last_step_key = excluded.last_step_key, updated_at = excluded.updated_at`,
    [用户编号, 教程.id, 步骤.step_key, 当前时间()],
  );

  return 查询已发布教程详情(教程键, 用户编号);
}

async function 更新学习进度(教程键, 步骤键, 状态, 用户编号) {
  if (!进度状态集合.has(状态)) {
    throw 业务错误("进度状态只支持未开始、已完成、已跳过");
  }

  const 数据库 = await 获取数据库实例();
  const { 教程, 步骤 } = await 找到已发布教程和步骤(数据库, 教程键, 步骤键);
  const 时间 = 当前时间();

  await 执行语句(
    数据库,
    `INSERT INTO learning_progress (user_id, tutorial_id, step_key, status, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id, tutorial_id, step_key)
     DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at`,
    [用户编号, 教程.id, 步骤.step_key, 状态, 时间],
  );
  await 执行语句(
    数据库,
    `INSERT INTO learning_positions (user_id, tutorial_id, last_step_key, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, tutorial_id)
     DO UPDATE SET last_step_key = excluded.last_step_key, updated_at = excluded.updated_at`,
    [用户编号, 教程.id, 步骤.step_key, 时间],
  );

  const 详情 = await 查询已发布教程详情(教程键, 用户编号);

  return {
    step_key: 步骤.step_key,
    status: 状态,
    progress: 详情.progress,
  };
}

function 转义模糊匹配(关键词) {
  return `%${关键词.replace(/[\\%_]/g, (字符) => `\\${字符}`)}%`;
}

function 制作摘要(文本) {
  return String(文本 || "").replace(/\s+/g, " ").trim().slice(0, 120);
}

async function 补齐搜索结果(数据库, 命中列表) {
  const 结果 = [];

  for (const 命中 of 命中列表) {
    if (结果.length >= 20) {
      break;
    }

    if (命中.content_type === "tutorial_step") {
      const 步骤 = await 查询单条(
        数据库,
        `SELECT tutorial_steps.*, tutorials.tutorial_key, tutorials.title AS tutorial_title, tutorials.status AS tutorial_status
         FROM tutorial_steps
         INNER JOIN tutorials ON tutorials.id = tutorial_steps.tutorial_id
         WHERE tutorial_steps.id = ?`,
        [命中.content_id],
      );

      if (!步骤 || 步骤.status !== "published" || 步骤.tutorial_status !== "published") {
        continue;
      }

      结果.push({
        content_type: "tutorial_step",
        title: 步骤.title,
        excerpt: 制作摘要(步骤.summary || 步骤.detail_md),
        tutorial_key: 步骤.tutorial_key,
        tutorial_title: 步骤.tutorial_title,
        step_key: 步骤.step_key,
        faq_key: null,
      });
      continue;
    }

    if (命中.content_type === "faq") {
      const 问题 = await 查询单条(
        数据库,
        `SELECT faqs.*, tutorials.tutorial_key, tutorials.title AS tutorial_title, tutorials.status AS tutorial_status,
                tutorial_steps.step_key, tutorial_steps.status AS step_status
         FROM faqs
         LEFT JOIN tutorials ON tutorials.id = faqs.tutorial_id
         LEFT JOIN tutorial_steps ON tutorial_steps.id = faqs.step_id
         WHERE faqs.id = ?`,
        [命中.content_id],
      );

      if (!问题 || 问题.status !== "published") {
        continue;
      }

      if (问题.tutorial_id && 问题.tutorial_status !== "published") {
        continue;
      }

      if (问题.step_id && 问题.step_status !== "published") {
        continue;
      }

      结果.push({
        content_type: "faq",
        title: 问题.title,
        excerpt: 制作摘要(问题.summary || 问题.detail_md),
        tutorial_key: 问题.tutorial_key || null,
        tutorial_title: 问题.tutorial_title || null,
        step_key: 问题.step_key || null,
        faq_key: 问题.faq_key,
      });
    }
  }

  return 结果;
}

async function 用关键词检索(数据库, 关键词) {
  const 模糊 = 转义模糊匹配(关键词);

  const 步骤列表 = await 查询多条(
    数据库,
    `SELECT tutorial_steps.id AS content_id, 'tutorial_step' AS content_type
     FROM tutorial_steps
     INNER JOIN tutorials ON tutorials.id = tutorial_steps.tutorial_id
     WHERE tutorials.status = 'published' AND tutorial_steps.status = 'published'
       AND (
         tutorial_steps.title LIKE ? ESCAPE '\\'
         OR tutorial_steps.summary LIKE ? ESCAPE '\\'
         OR tutorial_steps.detail_md LIKE ? ESCAPE '\\'
         OR tutorial_steps.code_text LIKE ? ESCAPE '\\'
       )
     ORDER BY tutorial_steps.sort_order ASC
     LIMIT 20`,
    [模糊, 模糊, 模糊, 模糊],
  );
  const 问题列表 = await 查询多条(
    数据库,
    `SELECT faqs.id AS content_id, 'faq' AS content_type
     FROM faqs
     LEFT JOIN tutorials ON tutorials.id = faqs.tutorial_id
     WHERE faqs.status = 'published'
       AND (faqs.tutorial_id IS NULL OR tutorials.status = 'published')
       AND (
         faqs.title LIKE ? ESCAPE '\\'
         OR faqs.summary LIKE ? ESCAPE '\\'
         OR faqs.detail_md LIKE ? ESCAPE '\\'
         OR faqs.code_text LIKE ? ESCAPE '\\'
       )
     ORDER BY faqs.sort_order ASC
     LIMIT 20`,
    [模糊, 模糊, 模糊, 模糊],
  );

  return [...步骤列表, ...问题列表];
}

async function 搜索已发布内容(关键词) {
  const 文本 = String(关键词 ?? "").trim();

  if (!文本) {
    throw 业务错误("请输入要搜索的内容");
  }

  if (文本.length > 80) {
    throw 业务错误("搜索内容不能超过 80 个字");
  }

  const 数据库 = await 获取数据库实例();
  let 命中列表 = [];

  try {
    const 全文查询 = `"${文本.replace(/"/g, "\"\"")}"`;
    命中列表 = await 查询多条(
      数据库,
      `SELECT content_type, content_id
       FROM learning_content_fts
       WHERE learning_content_fts MATCH ?
       ORDER BY rank
       LIMIT 20`,
      [全文查询],
    );
  } catch (error) {
    命中列表 = [];
  }

  let 结果 = await 补齐搜索结果(数据库, 命中列表);

  // 默认分词器切不开中文。全文索引没有命中时，再用已发布内容的关键词匹配补一次。
  if (结果.length === 0) {
    结果 = await 补齐搜索结果(数据库, await 用关键词检索(数据库, 文本));
  }

  return 结果;
}

module.exports = {
  图片目录,
  确保图片目录,
  业务错误,
  解析继续步骤,
  创建教程,
  更新教程,
  变更内容状态,
  创建步骤,
  更新步骤,
  调整步骤顺序,
  删除或撤回步骤,
  创建常见问题,
  更新常见问题,
  保存教程图片,
  按图片编号查询,
  图片是否对学员可见,
  读取图片文件,
  删除教程图片,
  查询管理教程列表,
  查询管理教程详情,
  查询原始资料对照,
  查询已发布教程列表,
  查询已发布教程详情,
  记住学习位置,
  更新学习进度,
  搜索已发布内容,
  同步教程检索索引,
};
