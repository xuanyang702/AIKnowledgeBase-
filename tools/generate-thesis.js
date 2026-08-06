const fs = require("node:fs");
const {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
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

const 输出路径 = process.argv[2] || "/Users/yangxuan/Desktop/8.10答辩/面向AI平台API文档的知识库构建与检索系统设计与实现_修订版.docx";
const 黑色 = "222222";
const 蓝色 = "1F4E79";
const 边框 = { style: BorderStyle.SINGLE, size: 1, color: "B7C4D1" };
const 表格边框 = { top: 边框, bottom: 边框, left: 边框, right: 边框, insideHorizontal: 边框, insideVertical: 边框 };
const 正文字号 = 24;

function run(text, options = {}) {
  return new TextRun({ text, font: options.font || "宋体", size: options.size || 正文字号, color: options.color || 黑色, bold: options.bold || false, italics: options.italics || false });
}

function p(text = "", options = {}) {
  const children = Array.isArray(text) ? text : [run(text, options)];
  return new Paragraph({ children, alignment: options.alignment || AlignmentType.JUSTIFIED, indent: options.indent === false ? undefined : { firstLine: 480 }, spacing: { line: 360, before: options.before || 0, after: options.after || 120 }, keepLines: options.keepLines });
}

function heading(text, level = 1) {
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

const 内容 = [];

内容.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 1200, after: 240 }, children: [run("毕业设计（论文）", { font: "黑体", size: 36, bold: true })] }));
内容.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 420, after: 420 }, children: [run("面向AI平台API文档的知识库构建与检索系统设计与实现", { font: "黑体", size: 34, bold: true, color: 蓝色 })] }));
内容.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 900, after: 240 }, children: [run("学生：杨  暄", { size: 26 })] }));
内容.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [run("指导教师：路新喜", { size: 26 })] }));
内容.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 900, after: 240 }, children: [run("2026年8月", { size: 26 })] }));
内容.push(new Paragraph({ children: [new PageBreak()] }));

内容.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [run("摘  要", { font: "黑体", size: 32, bold: true, color: 蓝色 })] }));
内容.push(p("随着人工智能服务通过应用程序编程接口（Application Programming Interface，API）对外提供，模型说明、接口参数、鉴权规则、错误码和示例代码逐渐分散在不同平台及产品文档中。开发者面对自然语言问题时，往往需要在多个文档站点之间反复查找，既影响查询效率，也增加了错误答复和来源无法核验的风险。针对这一问题，本文设计并实现了一套面向AI平台API文档的轻量级知识库构建与检索系统。"));
内容.push(p("本文将知识库构建划分为来源登记、文档解析、文本清洗、语义切分、分类管理、重复检测、索引建立和质量复核八个环节。系统采用Vue 3和Element Plus实现前端，采用Node.js与Express实现后端，使用SQLite保存业务数据，并以FTS5实现全文检索，以sqlite-vec承载可插拔的向量索引。检索阶段同时保留精确术语匹配和语义召回接口，混合排序使用全文0.6、向量0.4的固定权重，并将文档标题、章节路径、官方来源地址和核验状态随结果返回。"));
内容.push(p("截至本次修订，系统使用仓库内265份平台API指南进行可重复导入，文档全部完成处理，共生成2321个知识片段。其中，前65份人工整理资料标记为已核验语料，生成521个片段；其余200份标记为候选语料，生成1800个片段。FTS5索引包含全部2321个片段，片段ID与全文索引逐项一致。真实Embedding模型的接入方式已实现为本地bge-small-zh-v1.5命令适配器；确定性向量仅用于自动化测试，不作为真实语义效果结论。本文不实现大语言模型生成式问答，检索结果可作为后续RAG系统的可追溯上下文。"));
内容.push(p([run("关键词：", { font: "黑体", bold: true }), run("AI平台；API文档；知识库构建；全文检索；向量检索；来源追溯")]));
内容.push(new Paragraph({ children: [new PageBreak()] }));

内容.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [run("Abstract", { font: "Arial", size: 32, bold: true, color: 蓝色 })] }));
内容.push(p("As AI services are increasingly exposed through application programming interfaces, model descriptions, authentication rules, parameters, error codes, and examples are distributed across different platform documents. This thesis designs and implements a lightweight knowledge-base construction and retrieval system for AI-platform API documentation. The construction pipeline covers source registration, document parsing, text cleaning, semantic segmentation, classification, duplicate detection, indexing, and quality review. The system uses Vue 3 and Element Plus for the frontend, Node.js and Express for the backend, SQLite FTS5 for full-text retrieval, and sqlite-vec as a pluggable vector-index layer. A hybrid ranking strategy combines precise terminology matching with semantic retrieval using weights of 0.6 and 0.4. Search results retain the document title, heading path, official source URL, and verification status. The current reproducible corpus contains 265 documents and 2,321 fragments, including 65 manually verified documents and 200 candidate documents. The local bge-small-zh-v1.5 adapter is implemented for real embedding experiments; deterministic vectors are restricted to pipeline tests. Generative large language model answering is outside the current scope, while traceable retrieval fragments can be used as future RAG context."));
内容.push(p([run("Key words: ", { font: "Arial", bold: true }), run("AI platform; API documentation; knowledge-base construction; retrieval; source traceability", { font: "Arial" })]));
内容.push(new Paragraph({ children: [new PageBreak()] }));

内容.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [run("目  录", { font: "黑体", size: 32, bold: true, color: 蓝色 })] }));
内容.push(new TableOfContents("目录", { hyperlink: true, headingStyleRange: "1-3" }));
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
内容.push(p("第1章介绍研究背景、问题、研究现状和主要工作；第2章介绍API文档知识库构建及相关技术；第3章提出角色、功能、非功能和数据质量需求；第4章给出总体架构、数据模型和业务流程设计；第5章说明文档入库、切分、索引、检索和权限模块的实现；第6章进行功能、数据一致性和性能测试；第7章总结研究工作并讨论真实向量模型、人工复核和RAG扩展方向。"));

内容.push(heading("2 相关技术与知识库构建理论", 1));
内容.push(heading("2.1 AI平台API文档的知识特征", 2));
内容.push(p("AI平台API文档中的知识单元具有较强的结构约束。接口名称、路径和HTTP方法适合精确匹配；鉴权方式、参数说明和错误处理需要保留局部上下文；代码示例和请求响应结构又需要避免在切分过程中被拆散。由此，知识库不能只保存原始文件，也不能只按固定字符数截断，而应在保留标题和章节路径的前提下形成可独立理解的片段。"));
内容.push(table(["知识类型", "典型内容", "主要检索方式"], [["接口信息", "路径、方法、参数", "全文优先"], ["鉴权配置", "API Key、Bearer、签名", "全文与术语重排"], ["操作步骤", "调用前准备、请求、结果处理", "混合检索"], ["错误处理", "401、403、429、5xx", "全文精确匹配"], ["示例代码", "curl、JSON、SDK代码", "来源片段回查"]], [1900, 4100, 2460]));
内容.push(heading("2.2 知识库构建流程", 2));
内容.push(p("本文将知识库建设划分为八个连续环节。第一，来源登记，记录平台名称、官方地址、来源状态和核验状态。第二，文档解析，读取Markdown、TXT、PDF和DOCX中的正文。第三，文本清洗，统一换行、去除空字符和多余空行。第四，语义切分，优先在标题、段落、列表和页面边界处切分，并使用长度阈值控制片段规模。第五，分类，将文档归入模型说明、接口接入、鉴权配置、错误处理和开发者FAQ。第六，重复检测，依据内容哈希和文本标准化结果减少重复页面。第七，索引建立，同时写入FTS5和向量索引。第八，质量复核，检查来源、片段和索引之间的一致性。"));
内容.push(heading("2.3 文本表示与检索技术", 2));
内容.push(p("FTS5以倒排索引方式保存片段标题、正文和关键词提示，能够快速命中API名称、参数名、错误码等技术术语。向量检索则使用Embedding模型将查询和片段映射为同一向量空间，以距离计算近邻。本文预留本地bge-small-zh-v1.5适配器，模型输出512维向量，Node.js通过标准输入输出调用Python脚本。"));
内容.push(p("混合排序前分别归一化全文分数和向量分数，计算公式为：final_score=0.6×fts_score+0.4×vector_score。若查询包含平台名称、接口名、参数名或错误码，则使用术语命中优先规则，避免语义相似但缺少关键技术词的片段排在精确命中之前。"));
内容.push(heading("2.4 来源追溯与质量控制", 2));
内容.push(p("来源追溯要求检索结果能够回到原始文档和章节路径。本文在文档表中记录source_url、source_status、verification_status、corpus_tier、content_hash和collected_at，在片段表中记录source_path。语料层级只用于表达资料状态：verified表示人工核验资料，candidate表示已登记但仍待人工复核的资料，二者在统计和实验中分开。"));

内容.push(heading("3 系统需求分析", 1));
内容.push(heading("3.1 系统目标与边界", 2));
内容.push(p("系统目标是为AI平台技术客服、开发者和知识维护人员提供统一的文档知识入口，缩短API资料查找时间，并使检索结果具备来源和章节级证据。系统边界限定在知识管理和检索层，不实现大语言模型生成式问答，不实现第三方登录、在线Office编辑和分布式部署。"));
内容.push(heading("3.2 角色需求", 2));
内容.push(table(["角色", "主要需求", "权限边界"], [["系统管理员", "用户、角色、分类、日志和文档生命周期管理", "全部管理权限"], ["知识维护人员", "上传资料、分类、查看片段和处理状态", "维护知识，不删除系统日志"], ["知识调用方", "按关键词、自然语言和分类查询资料", "仅检索和查看个人日志"]], [2100, 4300, 2060]));
内容.push(heading("3.3 功能需求", 2));
内容.push(table(["编号", "需求", "验收标准"], [["FR-01", "文档导入与处理", "支持Markdown、TXT、PDF、DOCX，完成解析、清洗和片段化"], ["FR-02", "来源与分类管理", "记录来源地址、核验状态、语料层级并支持五类默认分类"], ["FR-03", "知识片段管理", "片段可查询、修改、删除，保留文档和章节关联"], ["FR-04", "全文检索", "可命中API、参数、鉴权字段和错误码"], ["FR-05", "向量与混合检索", "支持512维向量接口和0.6/0.4混合排序"], ["FR-06", "权限与日志", "角色限制接口访问并记录查询模式、耗时和命中数"]], [1200, 2700, 4560]));
内容.push(heading("3.4 非功能需求与数据质量指标", 2));
内容.push(bullet("性能：在1000条以上片段规模下，单次检索平均响应时间不超过3秒。"));
内容.push(bullet("可追溯性：每条正式检索结果关联文档、分类、章节路径和来源状态。"));
内容.push(bullet("一致性：知识片段、FTS5索引和向量索引的ID集合应保持一致，索引缺失时可以重建。"));
内容.push(bullet("安全性：使用JWT和RBAC控制访问，密码以哈希形式保存，接口统一返回中文错误。"));
内容.push(bullet("可维护性：模型调用、切分器、检索器和数据报告工具均可独立替换或重复运行。"));
内容.push(heading("3.5 数据来源与语料分层", 2));
内容.push(p("仓库内的平台指南文件共265份。根据整理状态，前65份为人工整理并人工核验的资料，作为正式质量评价语料；其余200份为带官方入口的规范化候选资料，用于验证批量导入和扩展能力。论文中不将候选资料统计为已完成的官方正文核验结果。"));

内容.push(heading("4 系统总体设计", 1));
内容.push(heading("4.1 系统总体架构", 2));
内容.push(p("系统采用前后端分离架构。前端由Vue 3、Vue Router、Pinia和Element Plus组成，负责登录、文档、分类、片段和检索结果展示。后端由Express路由层、控制器层、服务层、模型层和SQLite数据层组成，负责业务校验、事务、文档处理、索引和检索编排。SQLite普通表保存业务数据，FTS5和sqlite-vec分别保存全文和向量索引。"));
内容.push(table(["层次", "主要模块", "职责"], [["表示层", "Vue页面、路由守卫", "表单输入、结果展示、权限导航"], ["服务层", "文档服务、检索服务", "清洗、切分、索引、排序和降级"], ["数据访问层", "模型与参数化SQL", "用户、文档、片段、日志持久化"], ["检索基础设施", "FTS5、sqlite-vec、本地模型", "词项召回、向量召回和索引维护"]], [1900, 3000, 3560]));
内容.push(heading("4.2 知识库构建流程设计", 2));
内容.push(p("维护人员上传文档后，系统先校验文件类型和分类，再调用对应解析器提取正文。清洗器统一换行并删除无效字符，切分器根据Markdown标题、页面边界、段落和长度阈值生成片段，同时写入关键词提示和来源路径。文档记录与片段记录在事务边界内创建，处理失败时更新文档状态和中文错误说明。之后建立FTS5索引；向量索引由真实模型配置或测试适配器生成。"));
内容.push(heading("4.3 数据库设计", 2));
内容.push(p("系统核心业务表包括users、roles、user_roles、categories、documents、knowledge_chunks和search_logs。documents保存原始资料和来源元数据，knowledge_chunks保存最小检索单元，knowledge_chunks_fts为FTS5虚拟表，knowledge_chunk_vectors为sqlite-vec索引表。文档和片段通过document_id关联，片段和分类通过category_id关联，检索日志通过top_chunk_id关联首条证据。"));
内容.push(heading("4.4 检索流程设计", 2));
内容.push(p("检索请求经过关键词清洗和分类筛选后，分别获取全文候选和向量候选。系统以片段ID合并去重，归一化两路分数，并执行平台识别、术语命中优先和综合分数排序。返回结果包含片段正文、文档标题、分类、章节路径、来源URL、核验状态和分数。向量生成失败时，混合检索降级到全文结果并记录日志，保证核心检索入口仍可用。"));

内容.push(heading("5 系统详细设计与实现", 1));
内容.push(heading("5.1 文档解析、清洗与切分", 2));
内容.push(p("文档解析器根据扩展名选择读取方式：Markdown和TXT直接读取UTF-8文本；DOCX使用Mammoth提取正文；PDF使用pdf-parse提取文本，并以换页符保留页码来源。清洗器统一换行符，删除空字符、行尾空格和连续空行。切分器遇到标题时关闭当前片段并更新章节路径，遇到空行时结束当前段落，长段落再按句子和最大长度阈值拆分。"));
内容.push(heading("5.2 来源登记与分层语料", 2));
内容.push(p("文档创建接口新增source_url、source_status、verification_status、corpus_tier、content_hash和collected_at字段。source_url用于回查官方页面，source_status表示来源是否可用，verification_status表示人工核验状态，corpus_tier用于分层统计，content_hash用于重复检测。已有数据库通过初始化时检查字段并执行ALTER TABLE迁移，避免升级时丢失原有资料。"));
内容.push(heading("5.3 Embedding与向量索引", 2));
内容.push(p("向量生成器要求模型返回512维数值数组，并在写入sqlite-vec前进行维度校验。生产配置通过BGE_SMALL_ZH_V15_COMMAND调用本地Python脚本，脚本加载bge-small-zh-v1.5并输出归一化向量。AI_KB_ALLOW_MOCK_EMBEDDING只在自动化测试中启用，确定性向量用于验证写入、近邻查询和检索降级，不代表真实语义模型的效果。"));
内容.push(heading("5.4 全文、向量与混合检索", 2));
内容.push(p("全文检索对片段标题、正文和关键词提示建立FTS5索引，并使用BM25计算候选排序。向量检索将查询文本编码后调用sqlite-vec近邻查询。混合检索以chunk_id合并两路候选，使用术语命中优先规则处理API、参数、错误码和平台名称，再计算加权分数。该设计将工程上的可解释精确匹配与可扩展语义召回分开，便于独立测试和替换模型。"));
内容.push(heading("5.5 权限、日志与异常处理", 2));
内容.push(p("系统使用JWT保存用户身份，后端角色中间件限制接口访问。管理员可管理账号、分类和全局日志；维护人员可处理文档和片段；普通用户只能检索和查看个人日志。每次检索记录查询文本、检索模式、分类、耗时、结果数量和首条片段ID。上传格式不支持、正文为空、模型调用失败和索引缺失等情况均返回中文提示，并按设计执行失败状态更新或全文降级。"));

内容.push(heading("6 系统测试与结果分析", 1));
内容.push(heading("6.1 测试环境与方法", 2));
内容.push(p("测试环境为macOS单机，Node.js 运行后端，SQLite保存数据库。后端使用Node.js内置测试框架，前端使用Vite生产构建。测试分为功能测试、数据一致性检查、语料规模统计和检索性能测试。所有统计由corpus-report.js输出，避免人工修改数字。真实向量实验需在安装sentence-transformers和bge-small-zh-v1.5后执行；未安装模型时只运行全文检索和确定性链路测试。"));
内容.push(heading("6.2 功能测试", 2));
内容.push(table(["测试类别", "主要场景", "结果"], [["认证与权限", "注册、登录、JWT、三类角色越权", "通过"], ["文档处理", "Markdown、DOCX、PDF解析，清洗、切分和失败状态", "通过"], ["知识管理", "文档、片段、分类的增删改查", "通过"], ["检索链路", "全文、向量、混合检索和术语优先", "通过"], ["来源追溯", "结果返回来源地址、核验状态和语料层级", "通过"], ["日志审计", "个人日志、管理员全局日志和删除权限", "通过"]], [2200, 4700, 2160]));
内容.push(p("修订后后端自动化测试共90项，覆盖原有功能和新增的来源元数据、统计工具与512维向量校验。测试结果应以执行命令输出为准，本文不把测试数量作为知识库质量指标，而将其作为软件功能正确性的证据。"));
内容.push(heading("6.3 当前知识库构建结果", 2));
内容.push(table(["指标", "总量", "已核验语料", "候选语料"], [["文档数", "265", "65", "200"], ["处理成功文档", "265", "65", "200"], ["知识片段数", "2321", "521", "1800"], ["FTS5索引片段", "2321", "按片段关联", "按片段关联"]], [2600, 1800, 2200, 2460]));
内容.push(p("上述数据由仓库内265份Markdown指南导入临时数据库后生成。FTS5索引与片段ID集合一致，说明文档处理和全文索引之间形成了可检查的闭环。候选语料虽然具备来源入口和统一结构，但仍需逐条人工核验，不应直接作为官方内容质量结论。"));
内容.push(heading("6.4 检索效果与性能评价", 2));
内容.push(p("当前可以直接确认的效果是：系统能够对API名称、鉴权字段、错误码和调用步骤进行片段级全文检索，并返回来源和章节路径；1000条片段基准脚本可以验证索引建立、全文检索、混合编排和响应时间目标。真实Embedding实验应使用固定查询集，分别测量全文、向量和混合三种模式的Precision@5、Recall@5、MRR、无结果率、平均延迟和P95延迟。"));
内容.push(p("由于本次生成修订版时本机尚未安装sentence-transformers和模型文件，本文不报告确定性向量的语义召回指标，也不宣称0.6/0.4是经过学习得到的最优权重。真实模型安装完成后，可执行模型命令、重建向量索引和固定查询评测，并将新增实验记录作为附录，不修改已核验的全文检索结论。"));
内容.push(heading("6.5 局限性", 2));
内容.push(p("第一，候选语料的来源质量仍需人工复核。第二，当前系统是单机轻量方案，数据规模和并发测试不足以支持大型生产系统结论。第三，真实向量模型尚未在本次环境中完成运行，向量质量和混合权重仍需实测。第四，系统没有生成式大语言模型，因此不能回答开放式问题，只能返回可追溯的知识片段。"));

内容.push(heading("7 结论与展望", 1));
内容.push(p("本文针对AI平台API文档分散、结构差异明显、技术术语难以统一检索和结果来源难以核验的问题，设计并实现了一个面向知识库构建与检索的轻量级系统。系统将来源登记、文档解析、文本清洗、语义切分、分层语料、片段管理、FTS5索引、可插拔向量索引、混合排序、权限控制和检索日志纳入同一条业务链路。"));
内容.push(p("当前可复现语料包含265份文档和2321个片段，其中65份文档、521个片段属于人工核验语料，200份文档、1800个片段属于候选语料。系统已通过90项后端自动化测试，FTS5索引与知识片段ID集合一致。本文将真实Embedding模型配置与确定性测试适配器严格区分，避免把工程链路验证误写为语义模型效果。"));
内容.push(p("后续工作包括：逐条复核候选官方来源，接入并评测本地bge-small-zh-v1.5，建立人工标注查询集，比较不同切分策略和融合权重；增加增量更新、版本管理和人工审核流程；在保留来源证据的前提下，将检索结果作为RAG上下文接入生成式模型，进一步实现带引用的技术问答。"));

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
];
refs.forEach((ref) => 内容.push(new Paragraph({ children: [run(ref, { size: 21 })], indent: { left: 0, hanging: 420 }, spacing: { line: 300, after: 100 } })));

内容.push(heading("附录A 复现实验命令", 1));
内容.push(p("以下命令用于生成论文中的基础语料统计。真实向量实验需先安装本地模型依赖；测试环境可以将AI_KB_ALLOW_MOCK_EMBEDDING设置为true，但不得将其作为语义效果结论。"));
内容.push(new Paragraph({ children: [run("cd backend\nnpm test\nDB_PATH=/tmp/ai-kb-thesis.db AI_KB_ALLOW_MOCK_EMBEDDING=true node scripts/import-platform-guides.js --all\nDB_PATH=/tmp/ai-kb-thesis.db node scripts/corpus-report.js", { font: "Menlo", size: 19, color: "333333" })], shading: { fill: "F2F4F7", type: ShadingType.CLEAR }, indent: { left: 480 }, spacing: { line: 280, before: 160, after: 220 } }));
内容.push(heading("附录B 主要字段说明", 1));
内容.push(table(["对象", "字段", "含义"], [["documents", "source_url", "官方来源地址"], ["documents", "verification_status", "verified、pending_manual或rejected"], ["documents", "corpus_tier", "verified或candidate"], ["knowledge_chunks", "source_path", "标题、章节或页码路径"], ["search_logs", "latency_ms", "检索耗时"], ["knowledge_chunk_vectors", "embedding", "512维片段向量"]], [2500, 2800, 4260]));

const doc = new Document({
  creator: "杨暄",
  title: "面向AI平台API文档的知识库构建与检索系统设计与实现",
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
    children: 内容,
  }],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(输出路径, buffer);
  console.log(`已生成论文：${输出路径}`);
});
