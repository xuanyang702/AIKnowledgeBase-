#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const outputDirectory = path.resolve(
  __dirname,
  "../../specs/002-lightweight-kb-system/platform-api-drafts",
);

const platforms = [
  ["华为云 ModelArts", "Huawei Cloud ModelArts", "https://support.huaweicloud.com/modelarts/index.html", "API Key、AK/SK 或 IAM token，按区域和项目配置", "ModelArts 提供模型训练、部署和推理服务，具体 endpoint 由区域、项目和服务类型确定"],
  ["MiniMax 开放平台", "MiniMax Open Platform", "https://platform.minimaxi.com/document", "Bearer API Key", "文本、语音和视频接口通常使用平台分配的 API endpoint"],
  ["商汤 SenseNova", "SenseNova Open Platform", "https://platform.sensenova.cn/", "Bearer token 或平台 API Key，以官方控制台为准", "调用地址、模型 ID 和请求体以 SenseNova 当前开发者文档为准"],
  ["零一万物 Yi 开放平台", "Yi Open Platform", "https://platform.lingyiwanwu.com/docs", "Bearer API Key", "使用平台控制台创建的模型访问凭证调用 Yi 模型接口"],
  ["出门问问序列大模型", "Mobvoi Sequence AI", "https://open.mobvoi.com/", "平台 API Key 或 access token", "平台文档按产品列出文本、语音和多模态 API 的 endpoint"],
  ["面壁智能 ModelBest", "ModelBest Open Platform", "https://open.modelbest.cn/", "平台 access token", "模型列表、推理地址和请求参数以开放平台文档为准"],
  ["元象 XVERSE", "XVERSE Open Platform", "https://open.xverse.cn/", "Bearer API Key", "通过开放平台创建应用后使用模型 endpoint 发送 JSON 请求"],
  ["智源悟道", "BAAI Model API", "https://open.baai.ac.cn/", "平台 token 或应用凭证", "官方平台提供模型服务和调用示例，部署区域可能影响 endpoint"],
  ["百度翻译开放平台", "Baidu Translate API", "https://fanyi-api.baidu.com/doc/21", "App ID + Secret Key 签名", "文本翻译接口按官方文档拼接 query、salt 和 sign 参数"],
  ["腾讯云机器翻译", "Tencent Cloud TMT API", "https://cloud.tencent.com/document/product/551", "腾讯云 TC3-HMAC-SHA256 签名", "通过地域 endpoint 和 Action 调用翻译服务，签名字段以官方文档为准"],
  ["百度智能云 OCR", "Baidu Cloud OCR API", "https://cloud.baidu.com/doc/OCR/index.html", "access_token 或 AK/SK", "先获取 access_token，再向对应 OCR endpoint 提交图片或文件"],
  ["阿里云 OCR", "Alibaba Cloud OCR API", "https://help.aliyun.com/zh/ocr/", "AccessKey + RPC/ROA 签名", "选择 OCR 产品接口后按地域和版本配置 endpoint 与请求参数"],
  ["腾讯云 OCR", "Tencent Cloud OCR API", "https://cloud.tencent.com/document/product/866", "TC3-HMAC-SHA256 签名", "通过 OCR 服务 Action、Region 和请求体完成图片识别调用"],
  ["华为云 OCR", "Huawei Cloud OCR API", "https://support.huaweicloud.com/ocr/index.html", "AK/SK 签名或 IAM token", "按区域获取 endpoint，提交图片 URL、Base64 或对象存储地址"],
  ["Amazon Textract", "Amazon Textract API", "https://docs.aws.amazon.com/textract/", "AWS Signature Version 4", "使用 SDK 或签名 HTTP 请求调用 DetectDocumentText、AnalyzeDocument 等操作"],
  ["Google Cloud Vision", "Google Cloud Vision API", "https://cloud.google.com/vision/docs", "OAuth 2.0 service account", "启用 Vision API 后通过 REST endpoint 或官方 SDK 提交图像内容"],
  ["Azure AI Vision", "Azure AI Vision API", "https://learn.microsoft.com/azure/ai-services/computer-vision/", "Azure API Key 或 Entra ID", "配置资源 endpoint 和 API version，再调用图像分析接口"],
  ["IBM watsonx.ai", "IBM watsonx.ai API", "https://dataplatform.cloud.ibm.com/docs/content/wsj/analyze-data/fm-models.html", "IAM bearer token", "通过 IBM Cloud IAM 获取 token，并按 project、space 和 model 配置请求"],
  ["Google Vertex AI", "Google Vertex AI API", "https://cloud.google.com/vertex-ai/docs", "OAuth 2.0 service account", "按 project、location 和 publisher model 构造 Vertex AI endpoint"],
  ["Amazon SageMaker Runtime", "Amazon SageMaker Runtime API", "https://docs.aws.amazon.com/sagemaker/latest/dg/realtime-endpoints.html", "AWS Signature Version 4", "创建推理 endpoint 后使用 InvokeEndpoint 操作提交模型输入"],
  ["NVIDIA NIM", "NVIDIA NIM API", "https://docs.nvidia.com/nim/", "NVIDIA API Key 或本地容器配置", "NIM 服务通常暴露 OpenAI 兼容接口，具体模型和端口由部署配置决定"],
  ["SambaNova Cloud", "SambaNova Cloud API", "https://docs.sambanova.ai/", "Bearer API Key", "创建 API Key 后按模型名和消息格式调用 SambaNova Cloud endpoint"],
  ["DeepInfra", "DeepInfra API", "https://deepinfra.com/docs", "Bearer API Key", "使用模型 endpoint 和 JSON 请求体调用推理、嵌入或图像接口"],
  ["Replicate", "Replicate API", "https://replicate.com/docs/reference/http", "Bearer API Token", "创建 prediction 时提交 version 或 model 标识与 input 对象"],
  ["Voyage AI", "Voyage AI API", "https://docs.voyageai.com/", "Bearer API Key", "文本嵌入和 rerank 接口使用 model、input 等 JSON 字段"],
  ["Jina AI", "Jina AI API", "https://jina.ai/embeddings/", "Bearer API Key", "按 embeddings 或 reranker 文档提交 model 和文本列表"],
  ["Nomic AI", "Nomic AI API", "https://docs.nomic.ai/", "Bearer API Key", "Nomic API 覆盖嵌入、数据集和 Atlas 相关能力，先确认产品 endpoint"],
  ["Baseten", "Baseten Inference API", "https://docs.baseten.co/", "Bearer API Key", "部署模型后使用 deployment URL 和 JSON 输入调用推理服务"],
  ["Anyscale Endpoints", "Anyscale Endpoints API", "https://docs.anyscale.com/endpoints/", "Bearer API Key", "使用 endpoint URL、model 和 OpenAI 兼容 messages 请求进行推理"],
  ["Modal", "Modal Serverless API", "https://modal.com/docs/guide", "Modal token 或 Web endpoint token", "将函数部署为 web endpoint 后通过 HTTPS 请求调用，部署配置决定路径"],
  ["Stability AI", "Stability AI API", "https://platform.stability.ai/docs", "Bearer API Key", "图像生成接口通过 model、prompt 和输出格式字段提交请求"],
  ["Runway", "Runway API", "https://docs.dev.runwayml.com/", "Bearer API Key", "按 task API 创建生成任务，再轮询任务状态和结果 URL"],
  ["Replit AI", "Replit AI API", "https://docs.replit.com/replitai/", "Replit access token 或 workspace 凭证", "AI 功能和 workspace API 的访问方式以当前 Replit 开发者文档为准"],
  ["OpenRouter", "OpenRouter API", "https://openrouter.ai/docs", "Bearer API Key", "OpenRouter 提供 OpenAI 兼容 chat completions endpoint 和 model 路由字段"],
  ["Pinecone", "Pinecone API", "https://docs.pinecone.io/", "API Key + Index host", "创建 index 后使用 host 调用 upsert、query、fetch 等向量数据库操作"],
  ["Weaviate", "Weaviate API", "https://weaviate.io/developers/weaviate", "API Key 或部署凭证", "通过 REST、GraphQL 或客户端 SDK 访问 collection 和向量检索接口"],
  ["Qdrant", "Qdrant API", "https://qdrant.tech/documentation/", "API Key 或自托管凭证", "先创建 collection，再调用 points upsert、search 和 retrieve 接口"],
  ["Zilliz Cloud", "Zilliz Cloud API", "https://docs.zilliz.com/", "API Key 或 cloud token", "连接集群 endpoint 后调用 collection、insert、search 等 Milvus 兼容接口"],
  ["LangSmith", "LangSmith API", "https://docs.smith.langchain.com/", "LANGSMITH_API_KEY", "配置 workspace 和 project 后通过 API 或 SDK 记录 traces、runs 和 datasets"],
  ["LlamaCloud", "LlamaCloud API", "https://docs.cloud.llamaindex.ai/", "Bearer API Key", "使用解析、索引和检索服务的 project API endpoint，字段以官方版本为准"],
  ["Dify", "Dify API", "https://docs.dify.ai/", "Bearer App API Key", "在 Dify 应用中创建 API Key，调用 workflow、chat 或 completion endpoint"],
  ["Flowise", "Flowise API", "https://docs.flowiseai.com/", "Bearer token 或自托管认证", "创建 chatflow 后使用 chatflows endpoint 提交 question 和 history"],
  ["n8n", "n8n Public API", "https://docs.n8n.io/api/", "API Key", "创建 API Key 后调用 workflow、execution 和 credential 管理接口"],
  ["ServiceNow AI", "ServiceNow AI and REST API", "https://developer.servicenow.com/dev.do#!/reference", "OAuth 2.0 或 Basic Auth", "通过 ServiceNow 实例 API endpoint 调用表、知识和 AI 相关资源"],
  ["SAP AI Core", "SAP AI Core API", "https://help.sap.com/docs/sap-ai-core", "OAuth 2.0 client credentials", "获取 token 后按 orchestration、deployment 和 execution API 管理 AI 工作负载"],
  ["Oracle OCI Generative AI", "Oracle OCI Generative AI API", "https://docs.oracle.com/en-us/iaas/Content/generative-ai/home.htm", "OCI API signing 或 resource principal", "按 compartment、region 和 endpoint 调用生成式 AI 模型服务"],
  ["Oracle Digital Assistant", "Oracle Digital Assistant API", "https://docs.oracle.com/en/cloud/paas/digital-assistant/", "OAuth 2.0 或 instance token", "通过 skill、conversation 和 runtime endpoint 接入数字助手能力"],
  ["Shopify Admin API", "Shopify Admin GraphQL API", "https://shopify.dev/docs/api/admin-graphql", "OAuth access token", "创建 app 后使用 shop domain 和 GraphQL endpoint 查询或修改商店资源"],
  ["Zendesk API", "Zendesk API", "https://developer.zendesk.com/api-reference/", "OAuth 2.0 或 API token", "按 subdomain 构造 Zendesk REST endpoint，调用工单、用户和 AI 扩展资源"],
  ["Meta Llama API", "Meta Llama API", "https://llama.meta.com/docs/llama-api", "Bearer API Key", "按官方模型和 messages schema 调用 Llama API endpoint"],
  ["Deepgram", "Deepgram API", "https://developers.deepgram.com/docs", "Bearer API Key", "通过 listen、speak 或 intelligence endpoint 调用语音识别、合成和分析能力"],
  ["Speechmatics", "Speechmatics API", "https://docs.speechmatics.com/", "Bearer API token", "创建 transcription job 并上传音频或提供媒体 URL，按官方接口获取异步结果"],
  ["Soniox", "Soniox API", "https://soniox.com/docs", "Bearer API Key", "使用 transcription endpoint 提交音频或实时流，按 model 和 language 参数返回文本"],
  ["Gladia", "Gladia API", "https://docs.gladia.io/", "Bearer API Key", "先创建 transcription 任务，再轮询任务状态并下载带时间戳的转写结果"],
  ["Resemble AI", "Resemble AI API", "https://docs.resemble.ai/", "Bearer API Key", "使用项目、语音和 clip 资源调用文本转语音及音频生成接口"],
  ["HeyGen", "HeyGen API", "https://docs.heygen.com/", "X-Api-Key", "创建 avatar video 任务后轮询状态，完成后读取视频 URL 和错误信息"],
  ["Tavus", "Tavus API", "https://docs.tavus.io/", "Bearer API Key", "按 replica、script 和 callback 配置创建视频生成任务并查询结果"],
  ["Luma AI", "Luma Dream Machine API", "https://docs.lumalabs.ai/", "Bearer API Key", "提交 image 或 text generation 请求，保存 generation ID 并轮询生成状态"],
  ["fal.ai", "fal.ai API", "https://fal.ai/docs", "Bearer API Key", "按模型队列或同步 endpoint 提交输入，使用 request ID 获取推理结果"],
  ["Black Forest Labs", "Black Forest Labs FLUX API", "https://docs.bfl.ai/", "Bearer API Key", "调用 FLUX 图像生成任务接口，提交 prompt、宽高等参数后轮询结果"],
  ["DeepL", "DeepL API", "https://developers.deepl.com/docs", "Authorization API key", "调用 translate、document 或 glossary endpoint，按目标语言和文本数组处理响应"],
  ["Google Cloud Natural Language", "Google Cloud Natural Language API", "https://cloud.google.com/natural-language/docs", "OAuth 2.0 service account", "启用 Natural Language API 后提交 analyzeSentiment、entities 或 syntax 请求"],
  ["Google Cloud Speech-to-Text", "Google Cloud Speech-to-Text API", "https://cloud.google.com/speech-to-text/docs", "OAuth 2.0 service account", "按语言、编码和采样率配置 recognitionConfig，再调用同步或异步识别接口"],
  ["Google Cloud Text-to-Speech", "Google Cloud Text-to-Speech API", "https://cloud.google.com/text-to-speech/docs", "OAuth 2.0 service account", "设置 input、voice 和 audioConfig 后调用 synthesize 接口获取音频内容"],
  ["Google Cloud Translation", "Google Cloud Translation API", "https://cloud.google.com/translate/docs", "OAuth 2.0 service account 或 API key", "选择 Translation API 版本、区域和目标语言后提交文本翻译请求"],
  ["Amazon Comprehend", "Amazon Comprehend API", "https://docs.aws.amazon.com/comprehend/", "AWS Signature Version 4", "使用 DetectSentiment、DetectEntities 或异步分析操作提交文本和语言参数"],
  ["Amazon Transcribe", "Amazon Transcribe API", "https://docs.aws.amazon.com/transcribe/", "AWS Signature Version 4", "创建 transcription job，指定 S3 媒体位置、语言和输出位置后轮询任务"],
  ["Amazon Rekognition", "Amazon Rekognition API", "https://docs.aws.amazon.com/rekognition/", "AWS Signature Version 4", "调用 DetectLabels、DetectText 或视频分析操作处理 S3 对象或字节流"],
  ["IBM Watson Speech to Text", "IBM Watson Speech to Text API", "https://cloud.ibm.com/apidocs/speech-to-text", "IAM bearer token 或 API key", "创建 IAM token 后向识别 endpoint 上传音频，并根据 model 参数读取转写结果"],
  ["IBM Watson Text to Speech", "IBM Watson Text to Speech API", "https://cloud.ibm.com/apidocs/text-to-speech", "IAM bearer token 或 API key", "设置 voice、accept 和文本内容后调用 synthesize 接口返回音频流"],
  ["IBM Watson Natural Language Understanding", "IBM Watson Natural Language Understanding API", "https://cloud.ibm.com/apidocs/natural-language-understanding", "IAM bearer token 或 API key", "提交 text 或 url 及 features 配置，读取情感、实体、关键词等分析结果"],
  ["Azure AI Language", "Azure AI Language API", "https://learn.microsoft.com/azure/ai-services/language-service/", "Azure API Key 或 Entra ID", "按资源 endpoint 和 api-version 调用分析文本、翻译或对话理解接口"],
  ["Azure AI Speech", "Azure AI Speech API", "https://learn.microsoft.com/azure/ai-services/speech-service/", "Speech resource key 或 Entra ID", "配置区域、语音模型和音频格式后调用 speech-to-text、text-to-speech 等接口"],
  ["Azure AI Document Intelligence", "Azure AI Document Intelligence API", "https://learn.microsoft.com/azure/ai-services/document-intelligence/", "Azure API Key 或 Entra ID", "提交文档 URL 或二进制内容创建 analyze 操作，再轮询 operation-location 获取结构化结果"],
  ["Oracle OCI Speech", "Oracle Cloud Infrastructure Speech API", "https://docs.oracle.com/en-us/iaas/Content/speech/home.htm", "OCI API signing 或 resource principal", "按 region、compartment 和 model 配置语音转写任务并查询结果"],
  ["Oracle OCI Vision", "Oracle Cloud Infrastructure Vision API", "https://docs.oracle.com/en-us/iaas/Content/vision/using/home.htm", "OCI API signing 或 resource principal", "提交对象存储图像或字节内容调用图像分析、OCR 和分类接口"],
  ["Alibaba Cloud PAI", "Alibaba Cloud Platform for AI API", "https://help.aliyun.com/zh/pai/", "AccessKey 或 RAM role", "按地域和工作空间调用 PAI-EAS、模型部署与推理服务 API"],
  ["Alibaba Cloud Intelligent Speech Interaction", "Alibaba Cloud Intelligent Speech Interaction API", "https://help.aliyun.com/zh/isi/", "AccessKey、Token 或应用凭证", "创建语音识别、合成或实时流式任务，按 AppKey 和地域配置请求"],
  ["Tencent Cloud ASR", "Tencent Cloud Automatic Speech Recognition API", "https://cloud.tencent.com/document/product/1093", "TC3-HMAC-SHA256 签名", "通过地域 endpoint 和 Action 提交录音文件或实时语音识别请求"],
  ["Tencent Cloud NLP", "Tencent Cloud NLP API", "https://cloud.tencent.com/document/product/1108", "TC3-HMAC-SHA256 签名", "选择 NLP 服务 Action、Region 和文本参数后读取情感、分词或分类结果"],
  ["Baidu Speech", "Baidu Speech API", "https://cloud.baidu.com/product/speech", "API Key、Secret Key 与 access_token", "先获取 access_token，再向语音识别或合成 endpoint 提交音频和配置"],
  ["Baidu NLP", "Baidu NLP API", "https://cloud.baidu.com/product/nlp", "API Key、Secret Key 与 access_token", "按自然语言处理产品接口获取 access_token，提交文本并解析业务结果"],
  ["Unstructured", "Unstructured API", "https://docs.unstructured.io/", "Bearer API Key", "上传文件或提供 URL 调用 partition、chunking 和 workflow 接口，获取结构化元素"],
  ["Firecrawl", "Firecrawl API", "https://docs.firecrawl.dev/", "Bearer API Key", "调用 scrape、crawl 或 map endpoint 抓取网页，按 formats 参数获取 markdown 或 HTML"],
  ["Tavily", "Tavily Search API", "https://docs.tavily.com/", "Bearer API Key", "提交 query、topic 和深度参数调用搜索 endpoint，读取结果来源与摘要"],
  ["Exa", "Exa Search API", "https://docs.exa.ai/", "Bearer API Key", "调用 search、contents 或 findSimilar 接口检索网页，并按内容选项返回正文"],
  ["Chroma Cloud", "Chroma Cloud API", "https://docs.trychroma.com/cloud", "API Key 与 tenant/database 标识", "创建 collection 后使用 add、query、get 等向量检索接口管理知识片段"],
  ["Milvus", "Milvus API", "https://milvus.io/docs", "API Key、用户名密码或部署凭证", "连接 Milvus 服务后创建 collection、插入向量并执行 search 或 query"],
  ["MongoDB Atlas Vector Search", "MongoDB Atlas Vector Search API", "https://www.mongodb.com/docs/atlas/atlas-vector-search/", "Atlas API key 或数据库用户凭证", "创建向量索引后通过 MongoDB 驱动执行 $vectorSearch 聚合查询"],
  ["Elasticsearch AI Search", "Elasticsearch API", "https://www.elastic.co/guide/en/elasticsearch/reference/current/dense-vector.html", "API key、OAuth 或 Basic Auth", "创建 dense_vector 字段和索引后调用 search、inference 或 ingest pipeline 接口"],
  ["Neo4j Aura", "Neo4j Aura API", "https://neo4j.com/docs/aura/", "Bearer token 或数据库用户名密码", "创建 Aura 实例后使用 Bolt/HTTPS endpoint 和 Cypher 查询图数据及向量索引"],
  ["Weights & Biases", "Weights & Biases API", "https://docs.wandb.ai/", "WANDB_API_KEY", "配置 entity、project 和 run 后使用 SDK 或 Public API 记录实验、模型和 artifacts"],
  ["Comet ML", "Comet ML API", "https://www.comet.com/docs/v2/api-and-sdk/", "Comet API Key", "创建 workspace 和 project 后记录实验指标、参数、模型版本与资产"],
  ["Evidently AI", "Evidently AI API", "https://docs.evidentlyai.com/", "自托管部署凭证或 workspace token", "构建 report 或 test suite 并将数据、指标和监控结果写入工作空间"],
  ["Arize Phoenix", "Arize Phoenix API", "https://arize.com/docs/phoenix", "Bearer token 或自托管认证", "配置 project 后通过 OTLP 或 REST 接口上报 traces、spans 和评估结果"],
  ["Humanloop", "Humanloop API", "https://humanloop.com/docs", "Bearer API Key", "创建 prompt、dataset 或 evaluation 资源，记录模型调用并读取评估结果"],
  ["Braintrust", "Braintrust API", "https://www.braintrust.dev/docs", "Bearer API Key", "创建 project 和 experiment 后记录 traces、scores、datasets 及回归评测结果"],
  ["Helicone", "Helicone API", "https://docs.helicone.ai/", "Helicone API Key 或 provider key", "将 provider 请求通过代理 endpoint 转发，并使用 headers 记录成本、延迟和用户标识"],
  ["Portkey", "Portkey AI Gateway API", "https://portkey.ai/docs", "Portkey API Key 与 provider key", "通过 gateway endpoint 选择模型、路由和重试策略，读取统一响应与观测字段"],
  ["LiteLLM Proxy", "LiteLLM Proxy API", "https://docs.litellm.ai/docs/", "Proxy master key 或 virtual key", "启动代理后使用 OpenAI 兼容 chat、embedding 和 completion endpoint 调用已配置模型"],
];

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function guideMarkdown(index, [name, englishName, officialUrl, auth, endpoint]) {
  const number = String(index).padStart(2, "0");
  const title = `${name}：API 调用步骤指南`;
  return `# ${title}\n\n- 平台名称：${name}\n- 英文名称：${englishName}\n- 文档定位：统一整理官方 API 的鉴权、请求地址、核心调用和结果处理步骤\n- 官方来源：\n  - ${officialUrl}\n\n## 1. 调用前准备\n\n- 注册或登录 ${name} 开发者控制台。\n- 阅读官方来源中的快速开始、API Reference 和认证章节。\n- 确认账号已开通对应产品、项目、区域或模型权限。\n- 准备调用所需的模型名、资源 ID、项目 ID 或 workspace 参数。\n\n## 2. 鉴权方式\n\n- ${auth}。\n- 密钥应通过环境变量或密钥管理服务注入，不要写入源码、日志或知识库正文中的真实凭证。\n- 请求前确认 token 的作用域、地域和有效期；出现 401 或 403 时优先检查权限和 endpoint 配置。\n\n## 3. 基础调用信息\n\n- ${endpoint}。\n- 通常使用 HTTPS 与 JSON 请求；HTTP 方法、版本号、请求头和响应结构以官方来源的当前版本为准。\n- 对异步任务应保存任务 ID，并按官方规定轮询状态，不要重复提交造成重复计费。\n\n## 4. 最小调用流程\n\n1. 在官方控制台创建应用、项目或服务凭证。\n2. 根据官方文档选择区域、模型、资源和 API 版本。\n3. 设置认证请求头、Content-Type 与必要的版本字段。\n4. 提交 JSON 请求或使用官方 SDK 发起调用。\n5. 校验 HTTP 状态码和业务错误字段，记录请求 ID 或 trace ID。\n6. 对返回内容进行结构化解析，并保存来源文档和版本信息。\n\n## 5. 请求示例骨架\n\n\`\`\`bash\ncurl -X POST "<official-endpoint>" \\\n  -H "Authorization: Bearer $API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model":"<model>","input":"<input>"}'\n\`\`\`\n\n示例中的 endpoint、model 和 input 仅表示字段位置，实际值必须替换为官方文档当前版本给出的内容。\n\n## 6. 结果处理与错误排查\n\n- 先检查 HTTP 状态码，再解析响应中的 request ID、error code、message 和业务结果字段。\n- 429 或配额错误通常需要降低并发、退避重试或申请配额；5xx 错误应记录请求 ID 后按官方建议重试。\n- 不同区域、模型版本和账号套餐可能返回不同字段，生产代码应保留兼容性校验。\n\n## 7. 适合入库的检索问法\n\n- ${name} 的 API Key 如何配置？\n- ${name} 的 endpoint、模型名和请求体如何填写？\n- ${name} 返回 401、403、429 或 5xx 时如何排查？\n- ${name} 的异步任务如何查询状态和获取结果？\n`;
}

fs.mkdirSync(outputDirectory, { recursive: true });
platforms.forEach((platform, offset) => {
  const index = 66 + offset;
  const fileName = `${String(index).padStart(2, "0")}-${slugify(platform[1])}-api-call-guide.md`;
  fs.writeFileSync(path.join(outputDirectory, fileName), guideMarkdown(index, platform), "utf8");
});

console.log(`generated ${platforms.length} platform guides (${66}-${65 + platforms.length})`);
