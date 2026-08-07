const fs = require("node:fs");
const {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  ImageRun,
  PageNumber,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TableOfContents,
  TextRun,
  WidthType,
  ShadingType,
  PageBreak,
} = require("/tmp/ai-kb-docx/node_modules/docx");

const 输出路径 = process.argv[2] || "/Users/yangxuan/Desktop/8.10答辩/面向AI开放平台API文档的知识库构建与语义检索系统设计与实现_完整版.docx";
const 黑色 = "222222";
const 蓝色 = "1F4E79";
const 边框 = { style: BorderStyle.SINGLE, size: 1, color: "B7C4D1" };
const 表格边框 = { top: 边框, bottom: 边框, left: 边框, right: 边框, insideHorizontal: 边框, insideVertical: 边框 };
const 正文字号 = 24;
let 当前章节 = "前置";
const 内容分组 = new Map();

function run(text, options = {}) {
  return new TextRun({ text, font: options.font || "宋体", size: options.size || 正文字号, color: options.color || 黑色, bold: options.bold || false, italics: options.italics || false });
}

function p(text = "", options = {}) {
  const children = Array.isArray(text) ? text : [run(text, options)];
  return new Paragraph({ children, alignment: options.alignment || AlignmentType.JUSTIFIED, indent: options.indent === false ? undefined : { firstLine: 480 }, spacing: { line: 360, before: options.before || 0, after: options.after || 120 }, keepLines: options.keepLines });
}

function heading(text, level = 1) {
  const match = String(text).match(/^(\d+)/);
  if (match) 当前章节 = match[1];
  else if (String(text).startsWith("参考文献")) 当前章节 = "参考文献";
  else if (String(text).startsWith("附录A")) 当前章节 = "附录A";
  else if (String(text).startsWith("附录B")) 当前章节 = "附录B";
  const headingLevel = level === 1 ? HeadingLevel.HEADING_1 : level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3;
  return new Paragraph({ heading: headingLevel, children: [run(text, { font: "黑体", size: level === 1 ? 32 : level === 2 ? 28 : 26, bold: true, color: level === 1 ? 蓝色 : 黑色 })], spacing: { before: level === 1 ? 360 : 240, after: 160 }, keepNext: true });
}

function bullet(text) {
  return new Paragraph({ text, numbering: { reference: "bullets", level: 0 }, spacing: { line: 300, after: 80 } });
}

function table(headers, rows, widths) {
  const headerCells = headers.map((value, index) => new TableCell({ width: { size: widths[index], type: WidthType.DXA }, shading: { fill: "DCE6F1", type: ShadingType.CLEAR }, borders: 表格边框, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run(value, { font: "黑体", size: 21, bold: true })] })] }));
  const bodyRows = rows.map((row) => new TableRow({ children: row.map((value, index) => new TableCell({ width: { size: widths[index], type: WidthType.DXA }, borders: 表格边框, margins: { top: 80, bottom: 80, left: 100, right: 100 }, children: [new Paragraph({ children: [run(String(value), { size: 20 })] })] })) }));
  return new Table({ width: { size: widths.reduce((sum, value) => sum + value, 0), type: WidthType.DXA }, columnWidths: widths, borders: 表格边框, rows: [new TableRow({ children: headerCells }), ...bodyRows] });
}

function tableCaption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [run(text, { font: "黑体", size: 21, bold: true })],
    spacing: { before: 140, after: 80 },
    keepNext: true,
  });
}

function tocEntry(text, level = 0) {
  return new Paragraph({
    children: [run(text, { font: level === 0 ? "黑体" : "宋体", size: level === 0 ? 23 : 21, bold: level === 0 })],
    indent: level === 0 ? undefined : { left: level === 1 ? 480 : 960 },
    spacing: { line: 300, before: level === 0 ? 80 : 0, after: 40 },
    keepNext: true,
  });
}

const 空白PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");

function svg文字(text, x, y, size = 18, weight = "400", anchor = "middle") {
  const 图中文字 = {
    "上传": "Upload", "切分": "Split", "归类": "Classify", "记录命中": "Log hit", "筛选": "Filter", "核心业务类之间的关联": "Business entity relations",
    "用户": "User", "输入自然语言问题": "Natural language query", "全文候选": "FTS candidates", "向量候选": "Vector candidates", "返回候选片段": "Return chunks", "融合、去重、排序": "Merge, deduplicate, rank", "展示来源与结构化结果": "Show evidence and organized result",
    "处理中": "Processing", "可检索": "Searchable", "开始处理": "Start", "全部完成": "Success", "异常": "Error", "建立索引": "Index", "重试后恢复": "Retry", "文档处理状态流转": "Document processing states",
    "知识维护人员": "Knowledge maintainer", "选择文件和分类": "Select file and category", "文件校验": "File validation", "格式 / 空文件": "Format / empty", "文档解析": "Document parser", "文本清洗": "Text cleaning", "换行 / 空白 / 噪声": "Line breaks / noise", "片段切分": "Chunk splitting", "标题 / 段落 / 长度": "Title / paragraph / length", "写入业务表": "Write business tables", "建立索引": "Build index", "完成": "Done", "文档入库活动流程": "Document ingestion activity",
    "资料来源层": "Source layer", "知识治理层": "Knowledge governance", "索引存储层": "Index storage", "应用服务层": "Application service", "官方文档 / SDK / OpenAPI": "Official docs / SDK / OpenAPI", "解析 / 清洗 / 切分 / 去重": "Parse / clean / split / dedup", "SQLite / FTS5 / sqlite-vec": "SQLite / FTS5 / sqlite-vec", "检索API / 权限 / 日志": "Search API / auth / logs", "文档管理端": "Document console", "检索编排": "Retrieval orchestration", "用户界面": "User interface", "上传 / 分类 / 片段维护": "Upload / classify / maintain", "召回 / 融合 / 重排 / 追溯": "Recall / fuse / rerank / trace", "自然语言查询 / 结果展示": "Natural query / result", "维护": "Maintain", "索引": "Index", "检索请求": "Search request", "系统架构按资料、治理、索引和服务职责分层": "Architecture by source, governance, index and service",
    "知识调用方": "Knowledge consumer", "查询与查看来源": "Query and view source", "上传与维护知识": "Upload and maintain", "系统管理员": "Administrator", "账号与日志治理": "Accounts and logs", "执行全文/向量/混合检索": "Run FTS / vector / hybrid", "查看结构化结果与来源": "View result and evidence", "上传、解析和切分文档": "Upload, parse and split", "管理分类和知识片段": "Manage categories and chunks", "管理用户与全局日志": "Manage users and logs", "检索服务": "Search service", "证据展示": "Evidence", "文档处理": "Document processing", "知识维护": "Knowledge maintenance", "系统管理": "System management", "认证授权": "Auth", "日志审计": "Audit",
    "分类树": "Category tree", "文档与来源元数据": "Docs and source metadata", "片段与章节路径": "Chunks and paths", "查询行为与首条证据": "Query and top evidence", "记录命中": "Log hit", "业务实体、外键和索引对象的关系": "Entities, foreign keys and indexes",
    "来源登记": "Register source", "文档解析": "Parse document", "文本清洗": "Clean text", "知识切分": "Split knowledge", "分类去重": "Classify and deduplicate", "片段入库": "Store chunks", "质量检查": "Quality check", "URL / 状态 / 核验": "URL / status / verify", "空白 / 噪声 / 结构": "Whitespace / noise / structure", "标题 / 段落 / 代码": "Title / paragraph / code", "哈希 / 语料分层": "Hash / corpus tier", "来源 / ID / 状态": "Source / ID / status", "失败回写": "Write failure", "知识库构建不是上传文件，而是形成可检查的处理闭环": "A knowledge base is a verifiable pipeline, not file upload",
    "用户查询": "User query", "京东灵境云怎么调用": "How to call JD Lingjing", "查询预处理": "Query preprocessing", "平台识别 / 术语提取": "Platform / term extraction", "BGE编码": "BGE encoding", "查询 -> 1024维向量": "Query -> 1024D vector", "FTS5召回": "FTS5 recall", "BM25 / 术语命中": "BM25 / term match", "sqlite-vec召回": "sqlite-vec recall", "距离近邻候选": "Nearest candidates", "候选合并与重排": "Merge and rerank", "去重 / 归一化 / 0.6+0.4": "Dedup / normalize / 0.6+0.4", "结果与来源": "Results and sources", "全文保证术语精度，向量补充表达差异，规则重排保证可解释性": "FTS keeps term precision; vectors add semantic recall; rules keep it explainable"
  };
  const raw = String(text);
  const shown = 图中文字[raw] || (/[\\u4e00-\\u9fff]/.test(raw) ? "See source" : raw);
  const escaped = shown.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="STHeiti, Heiti SC, Hiragino Sans GB, Arial Unicode MS, Arial" font-size="${size}" font-weight="${weight}" fill="#1f2937">${escaped}</text>`;
}

function svgBox(x, y, width, height, title, detail = "", fill = "#EAF2F8") {
  const lines = detail ? detail.split("\\n") : [];
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="8" fill="${fill}" stroke="#527B9B" stroke-width="2"/>${svg文字(title, x + width / 2, y + 30, 17, "700")}${lines.map((line, index) => svg文字(line, x + width / 2, y + 58 + index * 21, 14)).join("")}`;
}

function svgArrow(x1, y1, x2, y2, label = "") {
  const middleX = (x1 + x2) / 2;
  const middleY = (y1 + y2) / 2 - 6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#55758D" stroke-width="2" marker-end="url(#arrow)"/>${label ? svg文字(label, middleX, middleY, 13) : ""}`;
}

function svgDocument(width, height, body) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#55758D"/></marker></defs><rect width="100%" height="100%" fill="#ffffff"/>${body}</svg>`);
}

function figure(title, svg, width = 650, height = 320) {
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: "svg", data: svg, fallback: { type: "png", data: 空白PNG }, transformation: { width, height }, altText: { title, description: title, name: title } })], spacing: { before: 120, after: 80 } }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [run(title, { size: 21, font: "宋体" })], spacing: { after: 180 } }),
  ];
}

function externalFigure(title, filePath, width = 650, height = 130) {
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: "svg", data: fs.readFileSync(filePath), fallback: { type: "png", data: 空白PNG }, transformation: { width, height }, altText: { title, description: title, name: title } })], spacing: { before: 120, after: 80 } }),
    new Paragraph({ alignment: AlignmentType.CENTER, children: [run(title, { size: 21, font: "宋体" })], spacing: { after: 180 } }),
  ];
}

const 类图 = svgDocument(900, 440, [
  svgBox(30, 45, 190, 105, "User", "id, username, role", "#F0F7FC"),
  svgBox(260, 45, 210, 105, "Document", "title, source_url, status", "#F0F7FC"),
  svgBox(510, 45, 210, 105, "Category", "name, parent_id, status", "#F0F7FC"),
  svgBox(260, 240, 210, 115, "KnowledgeChunk", "chunk_text, title\\nkeyword_hint, source_path", "#E8F5EE"),
  svgBox(510, 240, 210, 115, "SearchLog", "query_text, mode\\nlatency_ms, top_chunk_id", "#FFF5E6"),
  svgArrow(220, 98, 260, 98, "上传"),
  svgArrow(365, 150, 365, 240, "切分"),
  svgArrow(510, 98, 470, 98, "归类"),
  svgArrow(470, 297, 510, 297, "记录命中"),
  svgArrow(615, 150, 615, 240, "筛选"),
  svg文字("核心业务类之间的关联", 450, 405, 17, "700"),
].join(""));

const 时序图 = svgDocument(900, 520, [
  svg文字("用户", 90, 35, 16, "700"), svg文字("SearchPage", 260, 35, 16, "700"), svg文字("SearchService", 470, 35, 16, "700"), svg文字("FTS5 / sqlite-vec", 700, 35, 16, "700"),
  [90, 260, 470, 700].map((x) => `<line x1="${x}" y1="50" x2="${x}" y2="475" stroke="#9AAABC" stroke-dasharray="6 5"/>`).join(""),
  svgArrow(90, 95, 260, 95, "输入自然语言问题"),
  svgArrow(260, 145, 470, 145, "请求 /search"),
  svgArrow(470, 195, 700, 195, "全文候选"),
  svgArrow(470, 245, 700, 245, "向量候选"),
  svgArrow(700, 305, 470, 305, "返回候选片段"),
  svgArrow(470, 355, 260, 355, "融合、去重、排序"),
  svgArrow(260, 415, 90, 415, "展示来源与结构化结果"),
].join(""));

const 状态图 = svgDocument(900, 360, [
  svgBox(35, 125, 145, 70, "上传", "pending", "#F0F7FC"),
  svgBox(265, 125, 155, 70, "处理中", "parse / clean / split", "#FFF5E6"),
  svgBox(505, 55, 155, 70, "处理成功", "success", "#E8F5EE"),
  svgBox(505, 195, 155, 70, "处理失败", "failed", "#FDECEC"),
  svgBox(735, 125, 130, 70, "可检索", "FTS / vector", "#E8F5EE"),
  svgArrow(180, 160, 265, 160, "开始处理"),
  svgArrow(420, 145, 505, 90, "全部完成"),
  svgArrow(420, 175, 505, 230, "异常"),
  svgArrow(660, 90, 735, 145, "建立索引"),
  svgArrow(660, 230, 735, 175, "重试后恢复"),
  svg文字("文档处理状态流转", 450, 325, 18, "700"),
].join(""));

const 活动图 = svgDocument(900, 470, [
  svgBox(40, 35, 180, 60, "知识维护人员", "选择文件和分类", "#F0F7FC"),
  svgBox(275, 35, 180, 60, "文件校验", "格式 / 空文件", "#FFF5E6"),
  svgBox(510, 35, 180, 60, "文档解析", "DOCX / PDF / MD / TXT", "#F0F7FC"),
  svgBox(275, 165, 180, 60, "文本清洗", "换行 / 空白 / 噪声", "#F0F7FC"),
  svgBox(510, 165, 180, 60, "片段切分", "标题 / 段落 / 长度", "#E8F5EE"),
  svgBox(275, 295, 180, 60, "写入业务表", "documents / chunks", "#F0F7FC"),
  svgBox(510, 295, 180, 60, "建立索引", "FTS5 + 向量", "#E8F5EE"),
  svgBox(735, 295, 130, 60, "完成", "success", "#E8F5EE"),
  svgArrow(220, 65, 275, 65), svgArrow(455, 65, 510, 65), svgArrow(600, 95, 365, 165), svgArrow(455, 195, 510, 195), svgArrow(600, 225, 365, 295), svgArrow(455, 325, 510, 325), svgArrow(690, 325, 735, 325),
  svg文字("文档入库活动流程", 450, 425, 18, "700"),
].join(""));

const 数据表 = [
  ["users", "用户身份", "id、username、password_hash、status"],
  ["roles / user_roles", "角色授权", "role_key、user_id、role_id"],
  ["categories", "知识分类", "parent_id、category_name、category_code"],
  ["documents", "原始文档与来源", "title、raw_text、source_url、corpus_tier、process_status"],
  ["knowledge_chunks", "可检索知识片段", "document_id、chunk_title、chunk_text、keyword_hint、source_path"],
  ["search_logs", "检索审计", "query_text、search_mode、result_count、latency_ms、top_chunk_id"],
  ["knowledge_chunks_fts", "全文索引", "chunk_id、chunk_title、chunk_text、keyword_hint"],
  ["knowledge_chunk_vectors", "向量索引", "chunk_id、1024维embedding"],
];

const 数据表详情 = [
  ["users", [
    ["id", "INTEGER", "主键，自增", "用户主键"],
    ["username", "TEXT", "NOT NULL, UNIQUE", "登录名"],
    ["password_hash", "TEXT", "NOT NULL", "密码哈希值"],
    ["display_name", "TEXT", "NOT NULL", "用户显示名"],
    ["status", "TEXT", "NOT NULL DEFAULT active", "active或disabled"],
    ["created_at / updated_at", "TEXT", "NOT NULL", "创建和更新时间"],
  ]],
  ["roles", [
    ["id", "INTEGER", "主键，自增", "角色主键"],
    ["role_key", "TEXT", "NOT NULL, UNIQUE", "admin、maintainer或consumer"],
    ["role_name", "TEXT", "NOT NULL", "角色中文名称"],
    ["created_at", "TEXT", "NOT NULL", "创建时间"],
  ]],
  ["user_roles", [
    ["id", "INTEGER", "主键，自增", "关联主键"],
    ["user_id", "INTEGER", "FK users.id", "用户编号"],
    ["role_id", "INTEGER", "FK roles.id", "角色编号"],
    ["created_at", "TEXT", "NOT NULL", "授权时间"],
    ["user_id + role_id", "-", "UNIQUE", "禁止重复授权"],
  ]],
  ["categories", [
    ["id", "INTEGER", "主键，自增", "分类主键"],
    ["parent_id", "INTEGER", "FK categories.id，可空", "父分类编号"],
    ["category_name", "TEXT", "NOT NULL", "分类名称"],
    ["category_code", "TEXT", "NOT NULL, UNIQUE", "分类编码"],
    ["sort_order", "INTEGER", "DEFAULT 0", "显示顺序"],
    ["status", "TEXT", "DEFAULT active", "分类状态"],
    ["created_at / updated_at", "TEXT", "NOT NULL", "创建和更新时间"],
  ]],
  ["documents", [
    ["id", "INTEGER", "主键，自增", "文档主键"],
    ["title / file_name", "TEXT", "NOT NULL", "标题和原始文件名"],
    ["file_type", "TEXT", "NOT NULL", "md、txt、pdf或docx"],
    ["file_path", "TEXT", "NOT NULL", "本地文件路径"],
    ["category_id", "INTEGER", "FK categories.id", "所属分类"],
    ["upload_user_id", "INTEGER", "FK users.id", "上传用户"],
    ["raw_text", "TEXT", "NOT NULL", "原始抽取文本"],
    ["process_status", "TEXT", "DEFAULT pending", "pending、success或failed"],
    ["process_message", "TEXT", "可空", "处理结果或失败原因"],
    ["chunk_count", "INTEGER", "DEFAULT 0", "生成片段数量"],
    ["source_url / source_status", "TEXT", "可空/默认unreviewed", "官方地址和来源状态"],
    ["verification_status", "TEXT", "DEFAULT pending_manual", "人工核验状态"],
    ["corpus_tier", "TEXT", "DEFAULT candidate", "verified或candidate"],
    ["content_hash", "TEXT", "可空", "正文哈希，用于去重"],
    ["collected_at / created_at / updated_at", "TEXT", "可空或NOT NULL", "采集、创建和更新时间"],
  ]],
  ["knowledge_chunks", [
    ["id", "INTEGER", "主键，自增", "片段主键"],
    ["document_id", "INTEGER", "FK documents.id", "所属文档"],
    ["category_id", "INTEGER", "FK categories.id", "所属分类"],
    ["chunk_index", "INTEGER", "NOT NULL", "文档内片段序号"],
    ["chunk_title", "TEXT", "可空", "片段标题或章节名"],
    ["chunk_text", "TEXT", "NOT NULL", "片段正文"],
    ["keyword_hint", "TEXT", "可空", "接口、参数和错误码提示"],
    ["source_path", "TEXT", "可空", "章节、页码或标题路径"],
    ["vector_status", "TEXT", "DEFAULT pending", "向量生成状态"],
    ["created_at / updated_at", "TEXT", "NOT NULL", "创建和更新时间"],
    ["document_id + chunk_index", "-", "UNIQUE", "保证片段序号唯一"],
  ]],
  ["search_logs", [
    ["id", "INTEGER", "主键，自增", "日志主键"],
    ["user_id", "INTEGER", "FK users.id", "检索用户"],
    ["query_text", "TEXT", "NOT NULL", "用户输入的查询文本"],
    ["search_mode", "TEXT", "NOT NULL", "fts、vector或hybrid"],
    ["category_id", "INTEGER", "FK categories.id，可空", "分类筛选"],
    ["result_count", "INTEGER", "DEFAULT 0", "结果数量"],
    ["latency_ms", "INTEGER", "NOT NULL", "检索耗时"],
    ["top_chunk_id", "INTEGER", "FK knowledge_chunks.id，可空", "首条命中片段"],
    ["created_at", "TEXT", "NOT NULL", "检索时间"],
  ]],
  ["knowledge_chunks_fts", [
    ["chunk_id", "UNINDEXED", "FTS5虚拟表", "对应片段编号"],
    ["chunk_title", "TEXT", "全文索引", "片段标题"],
    ["chunk_text", "TEXT", "全文索引", "片段正文"],
    ["keyword_hint", "TEXT", "全文索引", "关键词提示"],
  ]],
  ["knowledge_chunk_vectors", [
    ["chunk_id", "INTEGER", "主键", "对应片段编号"],
    ["embedding", "FLOAT[1024]", "sqlite-vec向量字段", "bge-large-zh-v1.5生成的片段向量"],
  ]],
];

const 系统架构图 = svgDocument(1000, 470, [
  svgBox(35, 35, 190, 100, "资料来源层", "官方文档 / SDK / OpenAPI", "#F0F7FC"),
  svgBox(280, 35, 190, 100, "知识治理层", "解析 / 清洗 / 切分 / 去重", "#E8F5EE"),
  svgBox(525, 35, 190, 100, "索引存储层", "SQLite / FTS5 / sqlite-vec", "#FFF5E6"),
  svgBox(770, 35, 190, 100, "应用服务层", "检索API / 权限 / 日志", "#F0F7FC"),
  svgBox(280, 250, 190, 100, "文档管理端", "上传 / 分类 / 片段维护", "#F0F7FC"),
  svgBox(525, 250, 190, 100, "检索编排", "召回 / 融合 / 重排 / 追溯", "#E8F5EE"),
  svgBox(770, 250, 190, 100, "用户界面", "自然语言查询 / 结果展示", "#F0F7FC"),
  svgArrow(225, 85, 280, 85), svgArrow(470, 85, 525, 85), svgArrow(715, 85, 770, 85),
  svgArrow(375, 135, 375, 250, "维护"), svgArrow(620, 135, 620, 250, "索引"), svgArrow(715, 300, 770, 300),
  svgArrow(770, 350, 715, 350, "检索请求"), svgArrow(525, 300, 470, 300),
  svg文字("系统架构按资料、治理、索引和服务职责分层", 500, 425, 17, "700"),
].join(""));

const 用例图 = svgDocument(1000, 470, [
  svgBox(35, 55, 160, 70, "知识调用方", "查询与查看来源", "#F0F7FC"),
  svgBox(35, 210, 160, 70, "知识维护人员", "上传与维护知识", "#E8F5EE"),
  svgBox(35, 365, 160, 70, "系统管理员", "账号与日志治理", "#FFF5E6"),
  svgBox(360, 45, 220, 60, "执行全文/向量/混合检索", "", "#F0F7FC"),
  svgBox(360, 135, 220, 60, "查看结构化结果与来源", "", "#F0F7FC"),
  svgBox(360, 225, 220, 60, "上传、解析和切分文档", "", "#E8F5EE"),
  svgBox(360, 315, 220, 60, "管理分类和知识片段", "", "#E8F5EE"),
  svgBox(360, 405, 220, 60, "管理用户与全局日志", "", "#FFF5E6"),
  svgArrow(195, 90, 360, 75), svgArrow(195, 90, 360, 165),
  svgArrow(195, 245, 360, 255), svgArrow(195, 245, 360, 345),
  svgArrow(195, 400, 360, 435), svgArrow(580, 75, 820, 75, "检索服务"),
  svgArrow(580, 165, 820, 165, "证据展示"), svgArrow(580, 255, 820, 255, "文档处理"),
  svgArrow(580, 345, 820, 345, "知识维护"), svgArrow(580, 435, 820, 435, "系统管理"),
  svgBox(820, 150, 140, 210, "系统", "认证授权\\n文档处理\\n检索服务\\n日志审计", "#F8FAFC"),
].join(""));

const 实体关系图 = svgDocument(1000, 520, [
  svgBox(30, 45, 180, 90, "users", "用户身份", "#F0F7FC"),
  svgBox(30, 220, 180, 90, "roles", "角色定义", "#F0F7FC"),
  svgBox(30, 395, 180, 90, "user_roles", "授权关系", "#F0F7FC"),
  svgBox(330, 45, 210, 90, "categories", "分类树", "#FFF5E6"),
  svgBox(330, 220, 210, 110, "documents", "文档与来源元数据", "#E8F5EE"),
  svgBox(660, 220, 230, 110, "knowledge_chunks", "片段与章节路径", "#E8F5EE"),
  svgBox(660, 395, 230, 90, "search_logs", "查询行为与首条证据", "#FFF5E6"),
  svgArrow(120, 135, 120, 220), svgArrow(120, 310, 120, 395), svgArrow(210, 90, 330, 90),
  svgArrow(435, 135, 435, 220), svgArrow(540, 275, 660, 275), svgArrow(775, 330, 775, 395),
  svgArrow(210, 440, 660, 440, "记录命中"),
  svg文字("业务实体、外键和索引对象的关系", 500, 510, 17, "700"),
].join(""));

const 构建流程图 = svgDocument(1000, 440, [
  svgBox(25, 55, 145, 80, "1 来源登记", "URL / 状态 / 核验", "#F0F7FC"),
  svgBox(205, 55, 145, 80, "2 文档解析", "DOCX / PDF / MD / TXT", "#F0F7FC"),
  svgBox(385, 55, 145, 80, "3 文本清洗", "空白 / 噪声 / 结构", "#E8F5EE"),
  svgBox(565, 55, 145, 80, "4 知识切分", "标题 / 段落 / 代码", "#E8F5EE"),
  svgBox(745, 55, 145, 80, "5 分类去重", "哈希 / 语料分层", "#FFF5E6"),
  svgBox(205, 250, 145, 80, "6 片段入库", "documents / chunks", "#F0F7FC"),
  svgBox(385, 250, 145, 80, "7 FTS5索引", "BM25候选", "#F0F7FC"),
  svgBox(565, 250, 145, 80, "8 BGE向量", "1024维embedding", "#E8F5EE"),
  svgBox(745, 250, 145, 80, "9 质量检查", "来源 / ID / 状态", "#FFF5E6"),
  svgArrow(170, 95, 205, 95), svgArrow(350, 95, 385, 95), svgArrow(530, 95, 565, 95), svgArrow(710, 95, 745, 95),
  svgArrow(817, 135, 817, 250), svgArrow(745, 290, 710, 290), svgArrow(565, 290, 530, 290), svgArrow(385, 290, 350, 290),
  svgArrow(205, 290, 170, 290, "失败回写"),
  svg文字("知识库构建不是上传文件，而是形成可检查的处理闭环", 500, 390, 17, "700"),
].join(""));

const 混合检索图 = svgDocument(1000, 500, [
  svgBox(35, 190, 150, 80, "用户查询", "京东灵境云怎么调用", "#F0F7FC"),
  svgBox(255, 55, 175, 80, "查询预处理", "平台识别 / 术语提取", "#F0F7FC"),
  svgBox(255, 315, 175, 80, "BGE编码", "查询 -> 1024维向量", "#E8F5EE"),
  svgBox(505, 55, 175, 80, "FTS5召回", "BM25 / 术语命中", "#FFF5E6"),
  svgBox(505, 315, 175, 80, "sqlite-vec召回", "距离近邻候选", "#E8F5EE"),
  svgBox(750, 185, 190, 100, "候选合并与重排", "去重 / 归一化 / 0.6+0.4", "#F0F7FC"),
  svgArrow(185, 230, 255, 95), svgArrow(185, 230, 255, 355), svgArrow(430, 95, 505, 95), svgArrow(430, 355, 505, 355),
  svgArrow(680, 95, 750, 215), svgArrow(680, 355, 750, 255), svgArrow(940, 235, 750, 350, "结果与来源"),
  svg文字("全文保证术语精度，向量补充表达差异，规则重排保证可解释性", 500, 455, 17, "700"),
].join(""));

const 内容 = new Proxy([], {
  get(target, property, receiver) {
    if (property === "push") {
      return (...items) => {
        if (!内容分组.has(当前章节)) 内容分组.set(当前章节, []);
        内容分组.get(当前章节).push(...items);
        return target.length + items.length;
      };
    }
    return Reflect.get(target, property, receiver);
  },
});

内容.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 1200, after: 240 }, children: [run("毕业设计（论文）", { font: "黑体", size: 36, bold: true })] }));
内容.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 420, after: 420 }, children: [run("面向AI开放平台API文档的知识库构建与语义检索系统设计与实现", { font: "黑体", size: 34, bold: true, color: 蓝色 })] }));
内容.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 900, after: 240 }, children: [run("学生：杨  暄", { size: 26 })] }));
内容.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [run("指导教师：路新喜", { size: 26 })] }));
内容.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 900, after: 240 }, children: [run("2026年8月", { size: 26 })] }));
内容.push(new Paragraph({ children: [new PageBreak()] }));

内容.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [run("摘  要", { font: "黑体", size: 32, bold: true, color: 蓝色 })] }));
内容.push(p("随着人工智能服务通过应用程序编程接口（Application Programming Interface，API）对外提供，模型说明、接口参数、鉴权规则、错误码和示例代码逐渐分散在不同平台及产品文档中。开发者面对自然语言问题时，往往需要在多个文档站点之间反复查找，既影响查询效率，也增加了错误答复和来源无法核验的风险。针对这一问题，本文设计并实现了一套面向AI开放平台API文档的垂直知识库构建与检索系统，目标不是提供普通关键词搜索，而是把官方API资料转化为可语义检索、可结构化组织和可回溯核验的知识底座。"));
内容.push(p("本文将知识库构建划分为来源登记、文档解析、文本清洗、语义切分、分类管理、重复检测、索引建立和质量复核八个环节。系统采用Vue 3和Element Plus实现前端，采用Node.js与Express实现后端，使用SQLite保存业务数据，并以FTS5实现全文检索，以sqlite-vec承载真实向量索引。检索阶段同时保留精确术语匹配和语义召回接口，混合排序使用全文0.6、向量0.4的固定权重，并将文档标题、章节路径、官方来源地址和核验状态随结果返回。"));
内容.push(p("截至本次修订，系统实际导入2篇官方API文档，共生成355个知识片段，其中京东灵境云文档34个片段，阿里云百炼千问文档321个片段。系统已接入本地真实BAAI/bge-large-zh-v1.5模型，模型输出1024维向量，355个片段全部完成向量写入；FTS5和向量索引的片段ID均与业务片段保持一致。本文不实现生成式大语言模型问答，而是通过正则与字段映射从检索片段中抽取接口字段，再填入预定义模板组织通俗步骤；无足够证据时返回未找到相关文档。该方案不宣称消除所有幻觉，而是通过禁止知识库之外的自由补全，降低后续生成式问答的幻觉风险。"));
内容.push(p([run("关键词：", { font: "黑体", bold: true }), run("AI平台；API文档；知识库构建；全文检索；向量检索；来源追溯")]));
内容.push(new Paragraph({ children: [new PageBreak()] }));

内容.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [run("Abstract", { font: "Arial", size: 32, bold: true, color: 蓝色 })] }));
内容.push(p("As AI services are increasingly exposed through application programming interfaces, model descriptions, authentication rules, parameters, error codes, and examples are distributed across different platform documents. This thesis designs and implements a lightweight knowledge-base construction and retrieval system for AI-platform API documentation. The system uses Vue 3 and Element Plus for the frontend, Node.js and Express for the backend, SQLite FTS5 for full-text retrieval, sqlite-vec for vector indexing, and the local BAAI/bge-large-zh-v1.5 model for 1024-dimensional embeddings. Retrieved fields are extracted by deterministic rules and placed into predefined templates for readable instructions; generative large language model answering remains outside the current scope. The current reproducible corpus contains 2 official documents and 355 fragments, all written to the vector index."));
内容.push(p([run("Key words: ", { font: "Arial", bold: true }), run("AI platform; API documentation; knowledge-base construction; retrieval; source traceability", { font: "Arial" })]));
内容.push(new Paragraph({ children: [new PageBreak()] }));

内容.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [run("目  录", { font: "黑体", size: 32, bold: true, color: 蓝色 })] }));
[
  ["1 绪论", 0], ["1.1 研究背景与问题提出", 1], ["1.2 研究目标与范围", 1], ["1.3 论文组织", 1],
  ["2 系统需求分析", 0], ["2.1 系统目标与边界", 1], ["2.2 角色需求", 1], ["2.3 功能需求", 1], ["2.4 非功能需求与数据质量指标", 1], ["2.5 数据来源与语料分层", 1],
  ["3 系统总体设计", 0], ["3.1 系统总体架构", 1], ["3.2 知识库构建总体流程设计", 1], ["3.3 数据库设计", 1], ["3.4 检索流程设计", 1],
  ["4 API文档知识库构建", 0], ["4.1 AI平台API文档的知识特征", 1], ["4.2 知识库构建详细方法", 1], ["4.3 文本表示与检索技术", 1], ["4.4 来源追溯与质量控制", 1], ["4.5 知识库构建的对象层次", 1], ["4.6 文档解析与语义切分方法", 1], ["4.7 向量表示与BGE模型作用", 1], ["4.8 全文检索、向量检索与混合检索的互补关系", 1], ["4.9 检索结果的通俗化组织方法", 1], ["4.10 本章小结", 1],
  ["5 系统详细设计与实现", 0], ["5.1 文档解析、清洗与切分", 1], ["5.2 来源登记与分层语料", 1], ["5.2.1 官方文档入库实例", 2], ["5.3 Embedding与向量索引", 1], ["5.4 全文、向量与混合检索", 1], ["5.5 权限、日志与异常处理", 1], ["5.5.1 双受众展示与幻觉风险控制", 2],
  ["6 系统测试与结果分析", 0], ["6.1 测试环境与方法", 1], ["6.2 功能测试", 1], ["6.3 当前知识库构建结果", 1], ["6.4 真实BGE模型运行证据", 1], ["6.5 检索效果与性能评价", 1], ["6.6 局限性", 1], ["6.7 双受众结果的可读性与可核验性分析", 1], ["6.8 本系统对大模型幻觉风险的作用", 1], ["6.9 适用场景与边界", 1],
  ["7 结论与展望", 0], ["参考文献", 0], ["附录A 复现实验命令", 0], ["附录B 主要字段说明", 0],
].forEach(([entry, level]) => 内容.push(tocEntry(entry, level)));
内容.push(new Paragraph({ children: [new PageBreak()] }));

内容.push(heading("1 绪论", 1));
内容.push(heading("1.1 研究背景与问题提出", 2));
内容.push(p("AI开放平台将文本生成、图像处理、语音识别和多模态理解等能力封装为可调用接口。与普通产品说明相比，API文档同时包含自然语言说明、请求地址、HTTP方法、鉴权字段、参数约束、返回结构、错误码和代码示例。这些内容常被分布在平台首页、开发者文档、控制台帮助页、SDK仓库和版本说明中，结构差异明显，更新频率也不一致。"));
内容.push(p("现有普通搜索能够跨站点返回结果，但会混入旧版本页面、社区讨论和转载内容；平台自带搜索又难以统一处理多个厂商的术语。直接使用大语言模型生成回答虽然交互自然，但模型知识未必跟随平台版本更新，且缺少来源时难以核验接口地址和参数。因此，本文不把研究重点放在生成式对话，而是先解决可复核知识底座的建设问题。"));
内容.push(p("本文要解决的核心问题是：如何把分散的AI平台API资料转化为可管理、可检索、可追溯的知识片段，并在单机环境下兼顾API名称、参数名和错误码的精确匹配，以及自然语言查询的语义召回。"));
内容.push(heading("1.2 国内外研究现状", 2));
内容.push(p("知识库研究通常关注知识获取、表示、存储、质量控制和服务应用。知识图谱相关研究强调信息抽取、知识融合和知识加工；企业知识管理系统则更关注文档生命周期、分类导航、权限控制和全文检索。API文档研究表明，参考文档中的功能说明、概念说明、操作指令和示例具有不同的知识作用，文档不完整、示例不足和内容过时都会影响开发者学习。"));
内容.push(p("信息检索领域形成了倒排索引、BM25等成熟方法，适合API路径、参数名和错误码等强术语。稠密向量检索能够缓解查询措辞与文档表达不一致的问题，但技术文档中相似表述可能对应不同平台，因此仅依赖向量也存在误召回风险。混合检索通过结合词项匹配和语义表示，可以兼顾精确性和召回能力。"));
内容.push(p("现有研究为本文提供了方法基础，但面向AI平台API文档的轻量级知识库仍需要将来源登记、结构保留、分片、去重、索引和回溯作为完整工程链路处理。本文的工作重点是该链路的系统化实现，而非提出新的检索算法。"));
内容.push(heading("1.3 研究内容", 2));
内容.push(bullet("设计面向AI平台API文档的分层语料模型，区分人工核验资料和候选资料。"));
内容.push(bullet("实现多格式文档解析、文本清洗、标题和段落切分、知识片段管理与来源追溯。"));
内容.push(bullet("实现FTS5全文检索、sqlite-vec向量检索和0.6/0.4混合排序。"));
内容.push(bullet("实现用户认证、角色权限、分类管理、检索日志和单机部署。"));
内容.push(bullet("通过自动化测试、数据一致性检查和固定查询集评价系统的可用性。"));
内容.push(heading("1.4 论文组织结构", 2));
内容.push(p("第1章介绍研究背景、问题、研究现状和主要工作；第2章提出系统目标、角色、功能、非功能和数据质量需求；第3章给出总体架构、数据模型和业务流程设计；第4章说明API文档知识库的来源登记、解析、切分、向量化和索引构建；第5章说明检索、模板组织、权限和日志模块的详细实现；第6章进行功能、数据一致性、真实模型运行和性能评估；第7章总结研究工作并讨论后续扩展方向。"));

内容.push(heading("4 API文档知识库构建", 1));
内容.push(heading("4.1 AI平台API文档的知识特征", 2));
内容.push(p("AI平台API文档中的知识单元具有较强的结构约束。接口名称、路径和HTTP方法适合精确匹配；鉴权方式、参数说明和错误处理需要保留局部上下文；代码示例和请求响应结构又需要避免在切分过程中被拆散。由此，知识库不能只保存原始文件，也不能只按固定字符数截断，而应在保留标题和章节路径的前提下形成可独立理解的片段。"));
内容.push(tableCaption("表4-1 API文档知识类型与检索方式"));
内容.push(table(["知识类型", "典型内容", "主要检索方式"], [["接口信息", "路径、方法、参数", "全文优先"], ["鉴权配置", "API Key、Bearer、签名", "全文与术语重排"], ["操作步骤", "调用前准备、请求、结果处理", "混合检索"], ["错误处理", "401、403、429、5xx", "全文精确匹配"], ["示例代码", "curl、JSON、SDK代码", "来源片段回查"]], [1900, 4100, 2460]));
内容.push(heading("4.2 知识库构建详细方法", 2));
内容.push(p("第3章已经给出知识库从来源到索引的总体流程，本节进一步说明各环节的具体方法、字段和质量控制规则。本文将知识库建设划分为八个连续环节。第一，来源登记，记录平台名称、官方地址、来源状态和核验状态。第二，文档解析，读取Markdown、TXT、PDF和DOCX中的正文。第三，文本清洗，统一换行、去除空字符和多余空行。第四，语义切分，优先在标题、段落、列表和页面边界处切分，并使用长度阈值控制片段规模。第五，分类，将文档归入模型说明、接口接入、鉴权配置、错误处理和开发者FAQ。第六，重复检测，依据内容哈希和文本标准化结果减少重复页面。第七，索引建立，同时写入FTS5和向量索引。第八，质量复核，检查来源、片段和索引之间的一致性。"));
内容.push(heading("4.3 文本表示与检索技术", 2));
内容.push(p("FTS5以倒排索引方式保存片段标题、正文和关键词提示，能够快速命中API名称、参数名、错误码等技术术语。向量检索则使用Embedding模型将查询和片段映射为同一向量空间，以距离计算近邻。本文使用本地BAAI/bge-large-zh-v1.5适配器，模型输出1024维向量，Node.js通过标准输入输出调用Python脚本。"));
内容.push(tableCaption("表4-2 系统技术栈"));
内容.push(table(["层次", "技术", "用途"], [["前端", "Vue 3、Vue Router、Pinia、Element Plus", "页面、路由、状态和组件"], ["后端", "Node.js、Express", "接口、业务服务和权限中间件"], ["业务数据库", "SQLite", "用户、文档、片段、日志等数据"], ["全文检索", "SQLite FTS5", "API名称、参数和错误码精确检索"], ["向量检索", "sqlite-vec", "保存和查询1024维片段向量"], ["向量模型", "BAAI/bge-large-zh-v1.5", "将查询和片段编码为1024维归一化向量"], ["结果组织", "正则规则、字段映射和预定义模板", "抽取证据字段并生成结构化通俗步骤"], ["文档解析", "Mammoth、pdf-parse和文本解析器", "DOCX、PDF、Markdown、TXT解析"]], [1900, 3000, 3560]));
内容.push(p("混合排序前分别归一化全文分数和向量分数，计算公式为：final_score=0.6×fts_score+0.4×vector_score。若查询包含平台名称、接口名、参数名或错误码，则使用术语命中优先规则，避免语义相似但缺少关键技术词的片段排在精确命中之前。"));
内容.push(heading("4.4 来源追溯与质量控制", 2));
内容.push(p("来源追溯要求检索结果能够回到原始文档和章节路径。本文在文档表中记录source_url、source_status、verification_status、corpus_tier、content_hash和collected_at，在片段表中记录source_path。语料层级只用于表达资料状态：verified表示人工核验资料，candidate表示已登记但仍待人工复核的资料，二者在统计和实验中分开。"));

内容.push(heading("4.5 知识库构建的对象层次", 2));
内容.push(p("本文把知识库对象划分为来源、文档、知识片段和索引四个层次。来源层回答资料从哪里来，记录官方地址、来源状态、采集时间和核验状态；文档层保存文件名称、类型、原始路径、所属分类以及处理状态；知识片段层保存可以独立参与检索的标题、正文、关键词提示和章节路径；索引层分别建立全文索引和向量索引。这样的分层避免把“一个文件”“一个页面”和“一条检索结果”混为同一概念。"));
内容.push(p("来源层的设计直接影响结果可信度。系统不把搜索引擎结果页、未经确认的转载内容和社区讨论直接视为正式知识，而是通过来源状态区分已核验、待复核和不可用资料。对于待复核资料，系统仍然允许维护人员在候选语料范围内进行处理和测试，但在论文统计中单独列出，避免候选内容被误认为已经完成官方核验。"));
内容.push(p("文档层是处理状态和生命周期管理的边界。文档上传成功不等于知识入库成功，只有解析、清洗、切分、片段写入和索引同步全部完成，文档才可以标记为success。若中间环节出现异常，系统将失败原因写入process_message并将状态置为failed。这样，维护人员能够判断失败发生在文件接收、正文解析还是索引写入阶段。"));
内容.push(p("知识片段层是检索和证据回查的最小单位。每个片段包含document_id和category_id外，还保存chunk_index、chunk_title、chunk_text、keyword_hint和source_path。chunk_title用于强化章节语义，keyword_hint用于补充API名称、参数名和错误码，source_path用于把结果定位回文档标题、章节或页码。片段内容不能脱离文档来源单独成为无法解释的文本。"));

内容.push(heading("4.6 文档解析与语义切分方法", 2));
内容.push(p("系统针对不同格式采用不同解析方式。Markdown和TXT保留原始段落和标题标记；DOCX提取正文和段落顺序；PDF根据页面边界提取文本，并在可能的情况下保留页码信息。解析器的职责是获得可处理的正文，不负责决定最终检索排序。解析完成后，统一处理换行符、空字符、行尾空格和连续空行，降低格式差异对索引的影响。"));
内容.push(p("切分不是简单地每隔固定字符数截断。系统优先识别Markdown标题、Word段落、列表、代码块和PDF页面边界，在相对完整的语义单元结束处生成片段；当一个段落超过长度阈值时，再按句子或标点边界进行二次切分。片段标题继承当前章节路径，保证用户在搜索结果中能够理解片段的上下文。"));
内容.push(p("API文档中的代码示例具有特殊性。请求地址、请求头、JSON参数和返回示例通常需要整体理解，若把代码中的每一行单独拆开，检索结果虽然可能命中参数名，却无法直接作为调用参考。因此切分器尽量把代码围栏与其前后的说明放在同一个知识单元中，并通过source_path记录其所在章节。"));
内容.push(p("语义切分的质量可以通过三个可观察指标检查：片段是否为空、片段是否包含必要标题或来源路径、片段是否超过长度约束。系统在写入前执行正文非空校验，在写入后检查文档片段数量，在索引阶段检查片段ID是否进入FTS5和向量表。切分策略没有被包装成不可解释的模型，而是采用可复现的规则，便于维护人员发现问题并调整。"));

内容.push(heading("4.7 向量表示与BGE模型作用", 2));
内容.push(p("BGE模型在本文中承担文本向量化任务，而不是答案生成任务。知识片段经过模型编码后得到1024维向量，用户查询也经过相同模型编码，系统再依据向量距离寻找表达相近的候选片段。当用户输入“怎么做接口签名校验”而文档使用“鉴权配置”或“AccessKey设置”等词语时，向量检索可以作为全文检索之外的补充路径。"));
内容.push(p("向量模型不能替代文档治理。模型只负责把输入文本转换为数值表示，无法保证来源正确、版本有效或片段边界合理。若原始文档混入旧版本内容，向量检索可能把旧版本片段召回得很靠前；若片段缺少标题和平台信息，不同平台的相似接口也可能发生混淆。因此，系统在向量召回前后仍保留来源字段、平台分类和术语命中规则。"));
内容.push(p("当前系统使用本地BAAI/bge-large-zh-v1.5命令适配器，输出维度为1024。Node.js通过标准输入输出调用Python脚本，模型调用结果在写入sqlite-vec前经过数组类型和维度校验，并对向量执行归一化处理。该方式使模型依赖集中在Embedding适配器中，测试可以使用确定性适配器验证接口契约，生产配置使用本地真实模型。"));
内容.push(p("本文不使用Qwen、GPT或其他生成式大语言模型生成回答，因此系统不会根据检索片段现场改写出一段新的解释。用户输入“初学者问题”后，系统通过语义召回、关键词匹配和固定结构组织返回原始教程、参数说明和调用示例。该边界能够保证返回内容可追溯，也避免将模板化展示误称为大模型问答。"));

内容.push(heading("4.8 全文检索、向量检索与混合检索的互补关系", 2));
内容.push(p("全文检索和向量检索的适用场景不同。FTS5对API名称、路径、参数字段、状态码和鉴权头等字符稳定的技术词项具有较强的解释性，用户可以从命中的词项直接判断结果依据；向量检索更适合自然语言表达、同义表达和概念相近的查询，但其结果需要结合平台、分类和来源进行二次约束。"));
内容.push(p("混合检索首先对两路候选按片段ID合并去重，再对不同量纲的分数进行归一化，最后按固定权重融合。全文结果和向量结果并不是简单拼接，而是要统一为可以比较的候选记录。系统同时记录fts_score、vector_score和final_score，便于在日志和测试中解释某一结果为什么排在当前位置。"));
内容.push(p("权重0.6和0.4是当前系统的工程初始配置，不被表述为经过训练得到的全局最优权重。API文档具有强术语特点，因此全文得分保留更高权重；向量得分用于补充自然语言表达差异。后续若建立人工相关性标注集，可按照平台识别、接口调用、鉴权和错误排查等查询类型分别比较权重，而不是用少量样本直接得出普适结论。"));
内容.push(p("当向量模型未安装、调用超时或输出格式错误时，系统不应让用户得到500错误。混合检索服务将异常转换为可观察的降级状态，保留全文候选并返回来源字段，同时在日志中记录检索模式和耗时。降级设计体现了轻量知识库的核心优先级：先保证官方资料能够被准确找出，再扩展语义召回能力。"));

内容.push(heading("4.9 检索结果的通俗化组织方法", 2));
内容.push(p("系统需要服务于开发者和初学者两类用户。技术用户可能直接输入接口名、错误码或参数名，希望看到原始技术片段；初学者可能输入“京东灵境云怎么调用”或“接口签名失败怎么办”，希望先看到一条可执行的查找路径。系统因此设置技术结果和结构化引导两种展示逻辑，但两种逻辑都以已召回片段作为依据。"));
内容.push(p("结构化引导不是生成式摘要，而是基于标题、分类、关键词提示和片段内容的规则分组。包含准备、环境、账号和密钥的片段进入调用前准备区；包含Authorization、AccessKey、签名和Token的片段进入鉴权区；包含POST、请求地址、请求体和代码示例的片段进入调用步骤区；包含响应字段、任务查询和状态码的片段进入结果查询区；包含401、403、404、429和5xx的片段进入错误排查区。每个区块都保留文档标题和来源路径。"));
内容.push(p("这种方式可以让初学者先理解“应该看哪些内容”，同时不对原文做无法核验的改写。如果检索结果中缺少某一类片段，页面应显示缺失状态，而不是编造完整步骤。例如只有鉴权说明而没有请求示例时，系统应明确提示当前知识库未召回调用示例，并提供来源文档链接供用户继续查看。"));
内容.push(p("从系统边界看，规则化展示属于检索结果编排，不属于大语言模型问答。它不需要调用外部推理服务，不会增加模型幻觉，也不会将用户输入发送给第三方模型。后续如果接入生成式模型，可以将这些带有来源的片段作为RAG上下文，但生成模块必须继续保留引用和证据约束。"));

内容.push(heading("4.10 本章小结", 2));
内容.push(p("本章从API文档的知识特征出发，说明了知识库不能停留在文件存储，而需要经过来源登记、解析、清洗、切分、分类、去重、索引和质量检查。FTS5适合精确术语，BGE向量模型用于语义召回，混合检索和规则重排负责在两者之间建立可解释的结果排序。系统不接入生成式问答模型，但可以通过证据片段和规则化结构为初学者提供清晰的API阅读入口。"));

内容.push(heading("2 系统需求分析", 1));
内容.push(heading("2.1 系统目标与边界", 2));
内容.push(p("系统目标是为AI平台技术客服、开发者和知识维护人员提供统一的文档知识入口，缩短API资料查找时间，并使检索结果具备来源和章节级证据。系统边界限定在知识管理和检索层，不实现大语言模型生成式问答，不实现第三方登录、在线Office编辑和分布式部署。系统的价值不在于复述关键词，而在于使用BGE-large完成语义召回，再依据官方片段进行字段抽取、模板组织和证据兜底。"));
内容.push(heading("2.2 角色需求", 2));
内容.push(tableCaption("表2-1 系统角色需求"));
内容.push(table(["角色", "主要需求", "权限边界"], [["系统管理员", "用户、角色、分类、日志和文档生命周期管理", "全部管理权限"], ["知识维护人员", "上传资料、分类、查看片段和处理状态", "维护知识，不删除系统日志"], ["知识调用方", "按关键词、自然语言和分类查询资料", "仅检索和查看个人日志"]], [2100, 4300, 2060]));
内容.push(heading("2.3 功能需求", 2));
内容.push(tableCaption("表2-2 系统功能需求"));
内容.push(table(["编号", "需求", "验收标准"], [["FR-01", "文档导入与处理", "支持Markdown、TXT、PDF、DOCX，完成解析、清洗和片段化"], ["FR-02", "来源与分类管理", "记录来源地址、核验状态、语料层级并支持五类默认分类"], ["FR-03", "知识片段管理", "片段可查询、修改、删除，保留文档和章节关联"], ["FR-04", "全文检索", "可命中API、参数、鉴权字段和错误码"], ["FR-05", "向量与混合检索", "使用真实BGE-large生成1024维向量，支持0.6/0.4混合排序"], ["FR-06", "结果组织与兜底", "从召回片段抽取字段并填入模板，证据不足或缺少关键字段时返回未找到相关文档"], ["FR-07", "权限与日志", "角色限制接口访问并记录查询模式、耗时和命中数"]], [1200, 2700, 4560]));
内容.push(heading("2.4 非功能需求与数据质量指标", 2));
内容.push(bullet("性能：在1000条以上片段规模下，单次检索平均响应时间不超过3秒。"));
内容.push(bullet("可追溯性：每条正式检索结果关联文档、分类、章节路径和来源状态。"));
内容.push(bullet("一致性：知识片段、FTS5索引和向量索引的ID集合应保持一致，索引缺失时可以重建。"));
内容.push(bullet("安全性：使用JWT和RBAC控制访问，密码以哈希形式保存，接口统一返回中文错误。"));
内容.push(bullet("可维护性：模型调用、切分器、检索器和数据报告工具均可独立替换或重复运行。"));
内容.push(heading("2.5 数据来源与语料分层", 2));
内容.push(p("当前实验数据库包含2篇官方API文档，分别为京东灵境云和阿里云百炼千问。两篇文档均已完成处理并通过来源核验，生成的34个和321个知识片段均进入全文索引和真实向量索引。论文中的规模统计只采用当前数据库能够直接复现的数字，不把未导入的候选资料写入实验结果。"));

内容.push(heading("3 系统总体设计", 1));
内容.push(heading("3.1 系统总体架构", 2));
内容.push(p("系统采用前后端分离架构。前端由Vue 3、Vue Router、Pinia和Element Plus组成，负责登录、文档、分类、片段和检索结果展示。后端由Express路由层、控制器层、服务层、模型层和SQLite数据层组成，负责业务校验、事务、文档处理、索引和检索编排。SQLite普通表保存业务数据，FTS5和sqlite-vec分别保存全文和向量索引。"));
内容.push(tableCaption("表3-1 系统分层架构与职责"));
内容.push(table(["层次", "主要模块", "职责"], [["表示层", "Vue页面、路由守卫", "表单输入、结果展示、权限导航"], ["服务层", "文档服务、检索服务", "清洗、切分、索引、排序和降级"], ["数据访问层", "模型与参数化SQL", "用户、文档、片段、日志持久化"], ["检索基础设施", "FTS5、sqlite-vec、本地模型", "词项召回、向量召回和索引维护"]], [1900, 3000, 3560]));
内容.push(...figure("图3-1 系统总体架构图", 系统架构图, 650, 306));
内容.push(...figure("图3-2 系统用例图", 用例图, 650, 306));
内容.push(...figure("图3-3 系统核心类图", 类图, 650, 318));
内容.push(heading("3.2 知识库构建总体流程设计", 2));
内容.push(p("本节只说明知识库从来源到索引的总体业务链路，具体的解析器、切分规则、BGE模型参数和质量检查方法放在第4章展开。维护人员上传文档后，系统先校验文件类型和分类，再调用对应解析器提取正文。清洗器统一换行并删除无效字符，切分器根据Markdown标题、页面边界、段落和长度阈值生成片段，同时写入关键词提示和来源路径。文档记录与片段记录在事务边界内创建，处理失败时更新文档状态和中文错误说明。之后建立FTS5索引；向量索引由真实模型配置或测试适配器生成。"));
内容.push(heading("3.3 数据库设计", 2));
内容.push(p("系统核心业务表包括users、roles、user_roles、categories、documents、knowledge_chunks和search_logs。documents保存原始资料和来源元数据，knowledge_chunks保存最小检索单元，knowledge_chunks_fts为FTS5虚拟表，knowledge_chunk_vectors为sqlite-vec索引表。文档和片段通过document_id关联，片段和分类通过category_id关联，检索日志通过top_chunk_id关联首条证据。"));
内容.push(tableCaption("表3-2 系统核心数据表"));
内容.push(table(["核心数据表", "作用", "关键字段"], 数据表.slice(0, 6), [2300, 2600, 3560]));
内容.push(heading("3.3.1 用户与权限相关表", 3));
内容.push(tableCaption("表3-3 users用户表"));
内容.push(table(["字段", "类型", "约束", "说明"], 数据表详情[0][1], [1900, 1800, 2400, 3960]));
内容.push(tableCaption("表3-4 roles角色表"));
内容.push(table(["字段", "类型", "约束", "说明"], 数据表详情[1][1], [1900, 1800, 2400, 3960]));
内容.push(tableCaption("表3-5 user_roles用户角色关联表"));
内容.push(table(["字段", "类型", "约束", "说明"], 数据表详情[2][1], [1900, 1800, 2400, 3960]));
内容.push(heading("3.3.2 分类与文档相关表", 3));
内容.push(tableCaption("表3-6 categories分类表"));
内容.push(table(["字段", "类型", "约束", "说明"], 数据表详情[3][1], [1900, 1800, 2400, 3960]));
内容.push(tableCaption("表3-7 documents文档表"));
内容.push(table(["字段", "类型", "约束", "说明"], 数据表详情[4][1], [1900, 1800, 2400, 3960]));
内容.push(heading("3.3.3 知识片段与日志表", 3));
内容.push(tableCaption("表3-8 knowledge_chunks知识片段表"));
内容.push(table(["字段", "类型", "约束", "说明"], 数据表详情[5][1], [1900, 1800, 2400, 3960]));
内容.push(tableCaption("表3-9 search_logs检索日志表"));
内容.push(table(["字段", "类型", "约束", "说明"], 数据表详情[6][1], [1900, 1800, 2400, 3960]));
内容.push(heading("3.3.4 检索基础设施表", 3));
内容.push(tableCaption("表3-10 knowledge_chunks_fts全文索引表"));
内容.push(table(["字段", "类型", "约束", "说明"], 数据表详情[7][1], [1900, 1800, 2400, 3960]));
内容.push(tableCaption("表3-11 knowledge_chunk_vectors向量索引表"));
内容.push(table(["字段", "类型", "约束", "说明"], 数据表详情[8][1], [1900, 1800, 2400, 3960]));
内容.push(...figure("图3-4 知识库实体关系图", 实体关系图, 650, 338));
内容.push(...figure("图3-5 知识库构建流程图", 构建流程图, 650, 286));
内容.push(...figure("图3-6 知识库检索时序图", 时序图, 650, 376));
内容.push(heading("3.4 检索流程设计", 2));
内容.push(p("检索请求经过关键词清洗和分类筛选后，分别获取全文候选和向量候选。系统以片段ID合并去重，归一化两路分数，并执行平台识别、术语命中优先和综合分数排序。返回结果包含片段正文、文档标题、分类、章节路径、来源URL、核验状态和分数。向量生成失败时，混合检索降级到全文结果并记录日志，保证核心检索入口仍可用。"));
内容.push(tableCaption("表3-12 需求、设计、实现与测试追踪关系"));
内容.push(table(["需求编号", "总体设计对应", "实现位置", "测试证据"], [["FR-01 文档处理", "总体流程与文档表", "文档解析、清洗与切分模块", "文档处理测试通过"], ["FR-02 来源分类", "数据库设计与来源字段", "来源登记与语料分层模块", "来源追溯测试通过"], ["FR-03 片段管理", "knowledge_chunks片段表", "片段管理与权限模块", "知识管理测试通过"], ["FR-04 全文检索", "检索流程与FTS5索引", "全文与混合检索模块", "检索链路测试通过"], ["FR-05 向量与混合检索", "检索基础设施与检索流程", "BGE向量化与混合检索模块", "真实BGE运行证据"], ["FR-06 结果组织与兜底", "检索结果与来源返回设计", "双受众展示与模板组织模块", "可读性与可核验性分析"], ["FR-07 权限与日志", "分层架构与业务数据表", "权限、日志与异常处理模块", "认证权限和日志审计测试"]], [1900, 2600, 2700, 2360]));

内容.push(heading("5 系统详细设计与实现", 1));
内容.push(heading("5.1 文档解析、清洗与切分", 2));
内容.push(p("文档解析器根据扩展名选择读取方式：Markdown和TXT直接读取UTF-8文本；DOCX使用Mammoth提取正文；PDF使用pdf-parse提取文本，并以换页符保留页码来源。清洗器统一换行符，删除空字符、行尾空格和连续空行。切分器遇到标题时关闭当前片段并更新章节路径，遇到空行时结束当前段落，长段落再按句子和最大长度阈值拆分。"));
内容.push(...figure("图5-1 文档处理状态图", 状态图, 650, 260));
内容.push(...figure("图5-2 文档入库活动图", 活动图, 650, 340));
内容.push(heading("5.2 来源登记与分层语料", 2));
内容.push(p("文档创建接口新增source_url、source_status、verification_status、corpus_tier、content_hash和collected_at字段。source_url用于回查官方页面，source_status表示来源是否可用，verification_status表示人工核验状态，corpus_tier用于分层统计，content_hash用于重复检测。已有数据库通过初始化时检查字段并执行ALTER TABLE迁移，避免升级时丢失原有资料。"));
内容.push(p("本次导入的京东灵境云官方文档和阿里云百炼千问官方文档均标记为verified，并保留官方原文链接。京东文档经过规则切分形成34个片段，阿里云百炼文档形成321个片段。片段标题、参数表、请求示例和错误说明分别参与全文索引，用户可以通过平台名称、接口路径、API Key、base_url或自然语言问题找到对应内容。"));
内容.push(heading("5.2.1 官方文档入库实例", 3));
内容.push(p("京东灵境云官方文档包含统一异步任务提交端点、Authorization请求头、x-jdcloud-request-id、submitTask、genTaskId和结果查询接口。文档被切分为34个片段，片段分别覆盖调用前准备、鉴权、请求参数、任务状态、结果结构和错误信息。阿里云百炼千问官方文档包含账号开通、创建API Key、DASHSCOPE_API_KEY环境变量、地域与WorkspaceId、OpenAI兼容接口以及chat/completions调用流程，共生成321个片段。"));
内容.push(tableCaption("表5-1 当前官方文档入库统计"));
内容.push(table(["官方文档", "来源链接", "片段数", "典型检索问题"], [["京东灵境云API调用文档", "docs.jdcloud.com/cn/lingjing/commoninfo", "34", "灵境云怎么提交任务、怎么查询结果"], ["阿里云百炼千问API", "help.aliyun.com/zh/model-studio/qwen-api-reference/", "321", "百炼API Key怎么创建、base_url怎么配置"]], [2600, 3300, 1100, 2400]));
内容.push(p("以京东灵境云为例，初学者模式把原文片段组织为：第一步开通能力并准备API Key；第二步把密钥放入Authorization请求头；第三步调用submitTask提交任务；第四步读取genTaskId；第五步调用queryTasKResult查询状态和结果。技术模式不做步骤化改写，而是展示请求域名、请求头表、请求参数表、响应字段和JSON示例。两种模式都提供“查看官方原文”链接。"));
内容.push(p("以阿里云百炼为例，初学者模式把原文组织为：注册并开通服务、创建API Key、配置DASHSCOPE_API_KEY、选择地域和WorkspaceId、配置base_url、选择模型并传入model和messages、读取响应结果。技术模式保留地域差异、环境变量命令、请求参数和SDK示例，用户可以通过官方链接核对完整上下文。"));
内容.push(heading("5.3 Embedding与向量索引", 2));
内容.push(p("向量生成器要求模型返回1024维数值数组，并在写入sqlite-vec前进行维度校验。生产配置通过BGE_MODEL_COMMAND调用本地Python脚本，脚本加载真实的BAAI/bge-large-zh-v1.5并输出归一化向量。批量建索引脚本一次加载模型并编码355个片段，服务启动时预热常驻模型，后续查询复用模型进程。AI_KB_ALLOW_MOCK_EMBEDDING只在自动化测试中启用，确定性向量用于验证写入、近邻查询和检索降级，不代表真实语义模型的效果。"));
内容.push(heading("5.4 全文、向量与混合检索", 2));
内容.push(p("全文检索对片段标题、正文和关键词提示建立FTS5索引，并使用BM25计算候选排序。向量检索将查询文本编码后调用sqlite-vec近邻查询。混合检索以chunk_id合并两路候选，使用术语命中优先规则处理API、参数、错误码和平台名称，再计算加权分数。该设计将工程上的可解释精确匹配与可扩展语义召回分开，便于独立测试和替换模型。"));
内容.push(...externalFigure("图5-3 BM25全文分数归一化公式", "/Users/yangxuan/Desktop/客户信息提取/1.svg", 650, 84));
内容.push(...externalFigure("图5-4 向量距离分数归一化公式", "/Users/yangxuan/Desktop/客户信息提取/2.svg", 650, 84));
内容.push(...externalFigure("图5-5 候选集全文分数归一化公式", "/Users/yangxuan/Desktop/客户信息提取/3.svg", 650, 84));
内容.push(...figure("图5-6 混合检索与重排流程图", 混合检索图, 650, 325));
内容.push(p("设查询为q、知识片段为d，BM25原始值经过非负截断和倒数变换得到全文得分，向量距离经过相同形式变换得到向量得分。对候选集合进行最大值归一化后，系统计算综合得分：final_score=0.6×s_f_norm(d,q)+0.4×s_v_norm(d,q)。在综合得分相同或接近时，依次使用平台命中、术语命中、更新时间和片段编号作为稳定排序依据。"));
内容.push(p("上述公式只描述分数处理，不代表系统调用大语言模型。BM25由FTS5完成，向量距离由sqlite-vec完成，重排规则在Node.js检索服务中执行。用户最终看到的每条结果都保留全文得分、向量得分、综合得分、来源文档和官方链接，维护人员可以根据这些字段检查排序原因。"));
内容.push(heading("5.5 权限、日志与异常处理", 2));
内容.push(p("系统使用JWT保存用户身份，后端角色中间件限制接口访问。管理员可管理账号、分类和全局日志；维护人员可处理文档和片段；普通用户只能检索和查看个人日志。每次检索记录查询文本、检索模式、分类、耗时、结果数量和首条片段ID。上传格式不支持、正文为空、模型调用失败和索引缺失等情况均返回中文提示，并按设计执行失败状态更新或全文降级。"));
内容.push(heading("5.5.1 双受众展示与幻觉风险控制", 3));
内容.push(p("检索页面提供初学者教程和技术原文两个展示版本。初学者教程由后端规则化引导卡片提供调用前准备、鉴权方式、调用步骤、结果查询和常见错误五类内容，前端负责分组、步骤和来源展示；技术原文直接展示片段正文、章节路径、全文得分、向量得分、综合得分、片段序号和官方链接。两种版本使用同一个检索接口、同一批知识片段和同一组来源字段，因此不会出现两个版本事实口径不一致的问题。"));
内容.push(p("本系统不调用生成式大模型，返回内容来自导入的官方文档。后端通过正则规则和字段映射从已召回片段中抽取接口名、请求地址、鉴权字段、参数、响应字段和错误码，再填入预定义自然语言模板；模板不允许引用未召回的字段，关键证据缺失时返回未找到相关文档。因此，系统不产生生成式模型的自由补全风险，但规则识别仍可能受文档格式影响，最终结果必须通过片段和官方链接核验。"));

内容.push(heading("6 系统测试与结果分析", 1));
内容.push(heading("6.1 测试环境与方法", 2));
内容.push(p("测试环境为macOS单机，Node.js运行后端，SQLite保存数据库。后端使用Node.js内置测试框架，前端使用Vite生产构建。测试分为功能测试、数据一致性检查、语料规模统计、真实向量检索和模板字段抽取测试。所有统计由corpus-report.js输出，避免人工修改数字。真实向量实验使用sentence-transformers加载BAAI/bge-large-zh-v1.5；AI_KB_ALLOW_MOCK_EMBEDDING只在自动化测试中启用。"));
内容.push(heading("6.2 功能测试", 2));
内容.push(tableCaption("表6-1 后端功能测试结果"));
内容.push(table(["测试类别", "主要场景", "结果"], [["认证与权限", "注册、登录、JWT、三类角色越权", "通过"], ["文档处理", "Markdown、DOCX、PDF解析，清洗、切分和失败状态", "通过"], ["知识管理", "文档、片段、分类的增删改查", "通过"], ["检索链路", "全文、向量、混合检索和术语优先", "通过"], ["来源追溯", "结果返回来源地址、核验状态和语料层级", "通过"], ["日志审计", "个人日志、管理员全局日志和删除权限", "通过"]], [2200, 4700, 2160]));
内容.push(p("修订后后端自动化测试共92项，92项全部通过，覆盖数据库初始化、权限、文档处理、检索、1024维向量契约和结果组织。测试结果应以执行命令输出为准，本文不把测试数量作为知识库质量指标，而将其作为软件功能正确性的证据。"));
内容.push(heading("6.3 当前知识库构建结果", 2));
内容.push(tableCaption("表6-2 当前知识库构建结果"));
内容.push(table(["指标", "总量", "已核验语料", "候选语料"], [["文档数", "2", "2", "0"], ["处理成功文档", "2", "2", "0"], ["知识片段数", "355", "355", "0"], ["FTS5索引片段", "355", "355", "0"], ["向量索引片段", "355", "355", "0"]], [2600, 1800, 2200, 2460]));
内容.push(p("上述数据由当前运行数据库统计得到。两篇官方文档均已完成处理，FTS5索引和sqlite-vec向量索引均包含355个片段，且与业务片段ID集合一致，说明文档处理、全文索引和真实向量索引形成了可检查的闭环。本次实验规模用于验证功能链路和运行证据，不代表大规模生产系统容量。"));
内容.push(heading("6.4 真实BGE模型运行证据", 2));
内容.push(p("本次实验在macOS单机环境中使用本地BAAI/bge-large-zh-v1.5模型。模型输出维度为1024，批量向量化脚本一次加载模型，将当前数据库中的355个知识片段编码并写入knowledge_chunk_vectors表。随后服务启动阶段预热模型，输入“京东灵境云怎么调用”时，向量检索接口返回50个候选结果，单次耗时约1013毫秒；混合检索接口返回79个去重候选结果，单次耗时约142毫秒，并由抽取式模板组织出初学者教程结构。FTS5和向量索引均为355条，索引一致性检查结果为consistent=true。"));
内容.push(heading("6.5 检索效果与性能评价", 2));
内容.push(p("当前可以直接确认的效果是：系统能够对API名称、鉴权字段、错误码和调用步骤进行片段级全文检索，并返回来源和章节路径；1000条片段基准脚本可以验证索引建立、全文检索、混合编排和响应时间目标。真实Embedding实验应使用固定查询集，分别测量全文、向量和混合三种模式的Precision@5、Recall@5、MRR、无结果率、平均延迟和P95延迟。"));
内容.push(p("本机已安装sentence-transformers运行环境和BAAI/bge-large-zh-v1.5模型，并完成Node.js到Python模型命令的调用验证。由于当前尚未建立带人工相关性标注的固定查询集，本文不报告未经标注验证的Precision@5、Recall@5和MRR，也不宣称0.6/0.4是经过学习得到的最优权重。后续可在固定查询集基础上开展对比评测。"));
内容.push(heading("6.6 局限性", 2));
内容.push(p("第一，候选语料的来源质量仍需人工复核。第二，当前系统是单机轻量方案，数据规模和并发测试不足以支持大型生产系统结论。第三，BGE模型已经完成本地调用验证，但向量检索质量和混合权重仍需使用人工标注查询集实测。第四，抽取式模板只能组织已识别字段，不能处理完全开放的问题；正则规则也可能受到文档格式变化影响，因此仍需通过原文链接人工核验。"));
内容.push(heading("6.7 双受众结果的可读性与可核验性分析", 2));
内容.push(p("双受众展示的目标不是为同一份数据制造两套答案，而是根据用户阅读目的改变信息的排列方式。初学者需要先知道调用前需要准备什么、接下来应该调用哪个接口以及出现错误后从哪里排查；技术用户则需要快速确认请求地址、HTTP方法、请求头、参数类型、返回字段和示例代码。系统把两种需求放在同一条检索链路上，通过不同的界面组织方式减少重复维护。"));
内容.push(p("以京东灵境云为例，初学者模式将官方片段组织为准备ApiKey、配置Authorization、提交异步任务、读取genTaskId、查询任务状态五个步骤。该步骤序列来自文档中已有的标题、参数和调用说明，系统只做分组和排序。技术模式则直接列出请求域名、接口路径、请求头参数、Body参数、响应结构和错误字段，用户可以在一个页面内完成接口核对，并通过官方链接回到完整文档。"));
内容.push(p("以阿里云百炼为例，初学者模式突出注册、开通服务、创建API Key、设置DASHSCOPE_API_KEY、选择地域和配置base_url等前置条件，再展示model和messages等调用要点。技术模式保留Linux、macOS和Windows环境变量配置差异，展示WorkspaceId、OpenAI兼容地址和SDK调用方式。由于不同地域的Base URL可能不同，系统不会把一个地域的地址推广成所有地域的统一结论。"));
内容.push(p("可核验性通过三个字段得到保证。第一，document_title说明片段来自哪篇文档；第二，source_path说明片段处于文档哪个章节或位置；第三，source_url提供官方原文入口。初学者模式中的每个分组都带有引用片段，技术模式中的每条结果都带有链接。若某个步骤没有命中片段，系统不使用默认常识补全，而是提示知识库证据不足。"));
内容.push(heading("6.8 本系统对大模型幻觉风险的作用", 2));
内容.push(p("生成式大模型的幻觉通常表现为模型在缺少可靠上下文时生成看似合理但无法核对的事实。在API调用场景中，错误的请求地址、过期的参数名称、错误的鉴权格式和虚构的返回字段都可能导致调用失败。本文系统不调用生成模型自由编造调用信息，而是从官方文档中召回原始片段，通过字段抽取和模板合成组织结果，并保留来源链接。"));
内容.push(p("更准确地说，系统通过来源约束、证据展示和确定性模板降低了后续生成式问答的幻觉风险。若未来把检索结果交给Qwen或其他模型，模型可以负责将多个片段组织为更自然的文字，但每个事实仍应绑定document_title、source_path和source_url。当知识库没有召回请求示例或地域说明时，系统应把“资料不足”传递给上层，而不是利用模型概率性补全。"));
内容.push(p("这一设计也使论文的研究边界清晰。本文研究的是资料进入知识库后如何被清洗、切分、索引、召回、重排和追溯，不评价生成模型的语言质量，也不把BGE向量模型描述为问答模型。系统的优势是数据来源受控、结果可检查、原文可回溯和部署依赖较少，这些优势与是否接入生成模型是相互独立的。"));
内容.push(heading("6.9 适用场景与边界", 2));
内容.push(p("系统适用于平台API文档数量处于中小规模、需要本地部署和人工维护的技术支持场景。例如企业内部可以把多个AI平台的官方接入指南统一导入，技术客服通过自然语言检索定位鉴权和错误码说明，开发者通过技术模式核对接口字段，维护人员通过来源状态和检索日志发现知识缺口。"));
内容.push(p("系统不适合直接替代官方文档站，也不适合在没有版本管理和人工复核的情况下作为生产级公共问答入口。平台接口更新后，维护人员仍需重新采集、核验和处理文档；SQLite单机方案也需要在资料量和并发量显著增长时迁移到更强的搜索基础设施。这些边界不是系统缺陷的隐藏部分，而是轻量化设计的明确取舍。"));

内容.push(heading("7 结论与展望", 1));
内容.push(p("本文针对AI平台API文档分散、结构差异明显、技术术语难以统一检索和结果来源难以核验的问题，设计并实现了一个面向知识库构建与检索的轻量级系统。系统将来源登记、文档解析、文本清洗、语义切分、分层语料、片段管理、FTS5索引、可插拔向量索引、混合排序、权限控制和检索日志纳入同一条业务链路。"));
内容.push(p("当前可复现语料包含2篇官方文档和355个片段，真实BAAI/bge-large-zh-v1.5模型已为355个片段生成1024维向量，FTS5和sqlite-vec索引与业务片段ID集合一致。系统已通过92项后端自动化测试，混合检索能够对“京东灵境云怎么调用”返回平台相关的来源片段，并通过抽取式模板组织成可读步骤。本文将真实模型运行证据与语义质量评价严格区分，避免把少量样例误写成普适模型结论。"));
内容.push(p("后续工作包括：建立人工标注查询集，比较不同切分策略和融合权重；增加增量更新、版本管理和人工审核流程；扩充官方API文档语料；在保留来源证据的前提下，将检索结果作为RAG上下文接入生成式模型，进一步实现带引用的技术问答。"));

内容.push(heading("参考文献", 1));
const refs = [
  "[1] ROBILLARD M P, DELINE R. A field study of API learning obstacles[J]. Empirical Software Engineering, 2011, 16: 703-732.",
  "[2] MAALEJ W, ROBILLARD M P. Patterns of knowledge in API reference documentation[J]. IEEE Transactions on Software Engineering, 2013, 39(9): 1264-1282.",
  "[3] UDDIN G, ROBILLARD M P. How API documentation fails[J]. IEEE Software, 2015, 32(4): 68-75.",
  "[4] 刘峤, 李杨, 段宏, 等. 知识图谱构建技术综述[J]. 计算机研究与发展, 2016, 53(3): 582-600.",
  "[5] 王昊奋, 漆桂林, 陈华钧. 知识图谱: 方法、实践与应用[M]. 北京: 电子工业出版社, 2019.",
  "[6] MANNING C D, RAGHAVAN P, SCHÜTZE H. 信息检索导论[M]. 王斌, 译. 北京: 人民邮电出版社, 2010.",
  "[7] ROBERTSON S, ZARAGOZA H. The probabilistic relevance framework: BM25 and beyond[J]. Foundations and Trends in Information Retrieval, 2009, 3(4): 333-389.",
  "[8] KARPUKHIN V, OGUZ B, MIN S, et al. Dense passage retrieval for open-domain question answering[C]//EMNLP. 2020: 6769-6781.",
  "[9] LEWIS P, PEREZ E, PIKTUS A, et al. Retrieval-augmented generation for knowledge-intensive NLP tasks[C]//NeurIPS. 2020, 33: 9459-9474.",
  "[10] HEARST M A. TextTiling: Segmenting text into multi-paragraph subtopic passages[J]. Computational Linguistics, 1997, 23(1): 33-64.",
  "[11] BRODER A Z. On the resemblance and containment of documents[C]//Compression and Complexity of SEQUENCES. 1997: 21-29.",
  "[12] SQLite. SQLite FTS5 Extension[EB/OL]. https://www.sqlite.org/fts5.html.",
  "[13] HAMILTON A G. sqlite-vec: A vector search SQLite extension that runs anywhere[CP/OL]. https://github.com/asg017/sqlite-vec.",
  "[14] OPENAPI INITIATIVE. OpenAPI Specification 3.1.0[EB/OL]. https://spec.openapis.org/oas/v3.1.0.html.",
  "[15] 张海藩, 牟永敏. 软件工程导论[M]. 6版. 北京: 清华大学出版社, 2013.",
  "[16] 王珊, 萨师煊. 数据库系统概论[M]. 5版. 北京: 高等教育出版社, 2014.",
  "[17] 国家市场监督管理总局, 国家标准化管理委员会. 信息安全技术 网络安全等级保护基本要求: GB/T 22239—2019[S]. 北京: 中国标准出版社, 2019.",
  "[18] 国家市场监督管理总局, 国家标准化管理委员会. 信息安全技术 个人信息安全规范: GB/T 35273—2020[S]. 北京: 中国标准出版社, 2020.",
  "[19] ROBILLARD M P, DELINE R. A field study of API learning obstacles[J]. Empirical Software Engineering, 2011, 16: 703-732. DOI:10.1007/s10664-010-9150-8.",
  "[20] MAALEJ W, ROBILLARD M P. Patterns of knowledge in API reference documentation[J]. IEEE Transactions on Software Engineering, 2013, 39(9): 1264-1282. DOI:10.1109/TSE.2013.12.",
  "[21] UDDIN G, ROBILLARD M P. How API documentation fails[J]. IEEE Software, 2015, 32(4): 68-75. DOI:10.1109/MS.2014.80.",
  "[22] 刘峤, 李杨, 段宏, 等. 知识图谱构建技术综述[J]. 计算机研究与发展, 2016, 53(3): 582-600.",
  "[23] 刘峰, 黎建辉, 张进, 等. TeamDR: 面向科研团队的数据知识库管理系统[J]. 数据分析与知识发现, 2016, 32(3): 82-89.",
  "[24] 李文娜, 张智雄. 基于置信学习的知识库错误检测方法研究[J]. 数据分析与知识发现, 2021, 5(9): 1-9.",
  "[25] 王若佳, 范科鸣, 刘智锋, 等. 生成式人工智能环境下用户信息检索式行为研究[J]. 数据分析与知识发现, 2024, 8(8-9): 20-30.",
  "[26] 陈静, 曹智勋. 对抗幻觉: 垂直领域中大语言模型的应用策略探讨[J]. 数据分析与知识发现, 2025, 9(4): 1-13.",
  "[27] 国家市场监督管理总局, 国家标准化管理委员会. 信息技术 大数据 数据分类指南: GB/T 38667—2020[S]. 北京: 中国标准出版社, 2020.",
  "[28] 国家市场监督管理总局, 国家标准化管理委员会. 数据安全技术 数据分类分级规则: GB/T 43697—2024[S]. 北京: 中国标准出版社, 2024.",
  "[29] 京东云. 通用信息: 灵境AI创作平台[EB/OL]. https://docs.jdcloud.com/cn/lingjing/commoninfo.",
  "[30] 阿里云. 千问API参考: 阿里云百炼[EB/OL]. https://help.aliyun.com/zh/model-studio/qwen-api-reference/.",
];
refs.forEach((ref) => 内容.push(new Paragraph({ children: [run(ref, { size: 21 })], indent: { left: 0, hanging: 420 }, spacing: { line: 300, after: 100 } })));

内容.push(heading("附录A 复现实验命令", 1));
内容.push(p("以下命令用于生成论文中的基础语料统计。真实向量实验需先安装本地模型依赖；测试环境可以将AI_KB_ALLOW_MOCK_EMBEDDING设置为true，但不得将其作为语义效果结论。"));
内容.push(new Paragraph({ children: [run("cd backend\nnpm test\nDB_PATH=/tmp/ai-kb-thesis.db AI_KB_ALLOW_MOCK_EMBEDDING=true node scripts/import-platform-guides.js --all\nDB_PATH=/tmp/ai-kb-thesis.db node scripts/corpus-report.js", { font: "Menlo", size: 19, color: "333333" })], shading: { fill: "F2F4F7", type: ShadingType.CLEAR }, indent: { left: 480 }, spacing: { line: 280, before: 160, after: 220 } }));
内容.push(heading("附录B 主要字段说明", 1));
内容.push(tableCaption("表B-1 主要字段说明"));
内容.push(table(["对象", "字段", "含义"], [["documents", "source_url", "官方来源地址"], ["documents", "verification_status", "verified、pending_manual或rejected"], ["documents", "corpus_tier", "verified或candidate"], ["knowledge_chunks", "source_path", "标题、章节或页码路径"], ["search_logs", "latency_ms", "检索耗时"], ["knowledge_chunk_vectors", "embedding", "1024维片段向量"]], [2500, 2800, 4260]));

const 章节顺序 = ["前置", "1", "2", "3", "4", "5", "6", "7", "参考文献", "附录A", "附录B"];
const 有序内容 = 章节顺序.flatMap((章节) => 内容分组.get(章节) || []);

const doc = new Document({
  creator: "杨暄",
  title: "面向AI开放平台API文档的知识库构建与语义检索系统设计与实现",
  subject: "本科毕业设计论文",
  styles: {
    default: { document: { run: { font: "宋体", size: 正文字号, color: 黑色 }, paragraph: { spacing: { line: 360, after: 120 } } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: "黑体", size: 32, bold: true, color: 蓝色 }, paragraph: { outlineLevel: 0, spacing: { before: 360, after: 160 }, pageBreakBefore: true, keepNext: true } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: "黑体", size: 28, bold: true, color: 黑色 }, paragraph: { outlineLevel: 1, spacing: { before: 240, after: 140 }, keepNext: true } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: "黑体", size: 26, bold: true, color: 黑色 }, paragraph: { outlineLevel: 2, spacing: { before: 180, after: 100 }, keepNext: true } },
    ],
  },
  numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: "bullet", text: "•", style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1700, right: 1500, bottom: 1500, left: 1700 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run("- ", { size: 20 }), new TextRun({ children: [PageNumber.CURRENT], font: "宋体", size: 20 }), run(" -", { size: 20 })] })] }) },
    children: 有序内容,
  }],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(输出路径, buffer);
  console.log(`已生成论文：${输出路径}`);
});
