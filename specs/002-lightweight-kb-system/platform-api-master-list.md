# 全球大模型与 AI API 平台清单

## 状态口径

- 已录入：已存在于本地 SQLite 数据库，并完成文档切分与 FTS5 建索引。
- 未录入候选：已识别但尚未进入本地数据库，后续需补充官方 API 正文并复核。
- 本清单以数据库实际统计为准；平台产品拆分为独立 API 文档时，按独立产品分别记录。

## 当前统计

- 已录入平台文档：265
- 数据库知识片段：2315
- FTS5 索引：2315
- 已录入指南目录：`specs/002-lightweight-kb-system/platform-api-drafts/`
- 导入命令：`cd backend && npm run import:platform-guides -- --all`

## 已录入平台（265）

### 批次 1（65）

京东云灵境、阿里云百炼、百度千帆、火山方舟、腾讯混元、智谱 AI、DeepSeek、OpenAI Platform、Anthropic Claude、Google Gemini、Groq、Mistral、Cohere、Moonshot Kimi、百川、StepFun、xAI、Together AI、Fireworks AI、Cerebras、Hyperbolic、Cloudflare Workers AI、GitHub Models、OVHcloud AI Endpoints、Hugging Face Inference API、ElevenLabs API、AI21 Labs API、Amazon Bedrock、Azure AI Foundry / Azure OpenAI、Perplexity API、Databricks Mosaic AI / Model Serving、Snowflake Cortex REST API、AssemblyAI API、PlayHT API、Notion API、Murf API、Amazon Polly、Sourcegraph Cody、Figma REST API、Wolfram|Alpha API、Adobe Firefly API、Canva Connect API、Snyk REST API、Salesforce Models API、Diffbot API、涂鸦 Tuya Cloud API、DJI Cloud API、Figma AI Usage API、CrowdStrike Falcon API、HubSpot API、Adobe Creative Cloud Libraries API、原始京东灵境云通用信息文档、Workday REST API、Flexport Logistics API、ModelScope API-Inference、Amazon Selling Partner API、C3 AI Platform API、DJI TerraAPI、Palantir Foundry API、Jasper API、科大讯飞星火 HTTP API、Ideogram AI API、有道翻译开放平台、阿里翻译开放平台、Leonardo AI API。

### 批次 2（50）

华为云 ModelArts、MiniMax、商汤 SenseNova、零一万物 Yi、出门问问、面壁智能 ModelBest、元象 XVERSE、智源悟道、百度翻译、腾讯云机器翻译、百度 OCR、阿里云 OCR、腾讯云 OCR、华为云 OCR、Amazon Textract、Google Cloud Vision、Azure AI Vision、IBM watsonx.ai、Google Vertex AI、Amazon SageMaker Runtime、NVIDIA NIM、SambaNova Cloud、DeepInfra、Replicate、Voyage AI、Jina AI、Nomic AI、Baseten、Anyscale Endpoints、Modal、Stability AI、Runway、Replit AI、OpenRouter、Pinecone、Weaviate、Qdrant、Zilliz Cloud、LangSmith、LlamaCloud、Dify、Flowise、n8n、ServiceNow AI、SAP AI Core、Oracle OCI Generative AI、Oracle Digital Assistant、Shopify Admin API、Zendesk API、Meta Llama API。

### 批次 3（50）

Deepgram、Speechmatics、Soniox、Gladia、Resemble AI、HeyGen、Tavus、Luma AI、fal.ai、Black Forest Labs、DeepL、Google Cloud Natural Language、Google Cloud Speech-to-Text、Google Cloud Text-to-Speech、Google Cloud Translation、Amazon Comprehend、Amazon Transcribe、Amazon Rekognition、IBM Watson Speech to Text、IBM Watson Text to Speech、IBM Watson Natural Language Understanding、Azure AI Language、Azure AI Speech、Azure AI Document Intelligence、Oracle OCI Speech、Oracle OCI Vision、Alibaba Cloud PAI、Alibaba Cloud Intelligent Speech Interaction、Tencent Cloud ASR、Tencent Cloud NLP、Baidu Speech、Baidu NLP、Unstructured、Firecrawl、Tavily、Exa、Chroma Cloud、Milvus、MongoDB Atlas Vector Search、Elasticsearch AI Search、Neo4j Aura、Weights & Biases、Comet ML、Evidently AI、Arize Phoenix、Humanloop、Braintrust、Helicone、Portkey、LiteLLM Proxy。

### 批次 4（50）

RunPod、Lambda Cloud、OctoAI、Predibase、Beam Cloud、Inference.net、Clarifai、LandingAI、Vectara、Marqo、Redis Vector Search、Supabase pgvector、Neon、Langfuse、PromptLayer、Promptfoo、Patronus AI、Galileo AI、TruLens、Giskard、DeepEval、Ragas、Guardrails AI、Lakera Guard、NVIDIA NeMo Guardrails、Pangea、deepset Cloud、Papago、Yandex Cloud Foundation Models、Aleph Alpha、Lepton AI、vLLM OpenAI Server、Ollama、LM Studio、Jan AI、LocalAI、AnythingLLM、Open WebUI、Khoj、Mem0、Zep Cloud、Letta、Langflow、Gradio、AI Horde、Hugging Face Hub、Hugging Face Dataset Viewer、Vercel AI Gateway、Cloudflare AI Gateway、BentoML。

### 批次 5（50）

SiliconFlow、PPIO 派欧云、Novita AI、Tencent Cloud TI Platform、Baidu AppBuilder、Google Vertex AI Agent Builder、Amazon Q Business、Amazon Bedrock Agents、Azure AI Search、Azure AI Foundry Agent Service、Oracle OCI Generative AI Agents、Databricks Mosaic AI Agent Framework、NVIDIA AI Enterprise、Hugging Face Text Generation Inference、SGLang、LMDeploy、KServe、NVIDIA Triton、Ray Serve、Xinference、Recraft AI、PixVerse、Freepik AI、getimg.ai、Scenario、Meshy、Tripo AI、Rev AI、Symbl.ai、Mindee、Nanonets、Docsumo、Klippa、Roboflow、V7 Darwin、Labelbox、Supervisely、Typesense Vector Search、Vespa AI Search、LanceDB Cloud、Astra DB Vector、Turbopuffer、MyScale、SingleStore AI、AlloyDB AI、Naver CLOVA Studio、IBM watsonx Orchestrate、Salesforce Agentforce、Amazon Bedrock Knowledge Bases、Google Vertex AI Agent Engine。

## 未录入候选平台

> 以下条目尚未进入数据库。`[ ]` 表示待整理；`[!]` 表示目前缺少稳定、公开且可核验的官方 API 正文。

### 国内综合与通用模型

- [ ] 移动 MoMA 大模型平台
- [ ] 天翼智脑
- [ ] 联通智汇 AI 开放平台
- [ ] 浪潮智算源
- [ ] 曙光智算 AI 开放平台
- [ ] 天工 AI 开放平台
- [ ] vivo 蓝心大模型开发者平台
- [ ] 幻方萤火大模型开放平台
- [ ] 云从从容大模型 API
- [ ] 依图言图大模型开放平台
- [ ] 燧原云燧智星
- [ ] 智元机器人工业大模型 API
- [ ] 360 智脑开放平台
- [ ] OPPO AndesGPT 开发者平台
- [ ] 小米小爱大模型开放平台
- [ ] 荣耀 Magic 大模型开放平台
- [ ] 紫东太初开放平台
- [ ] 联想问天大模型开放平台

### 国内金融、法律、医疗与工业

- [ ] 恒生电子恒脑大模型 API
- [ ] 同花顺问财大模型开放平台
- [ ] 蚂蚁天枢金融大模型平台
- [ ] 微众银行微脑大模型
- [ ] 招商银行天玺大模型开放平台
- [ ] 平安银行平安 AskBot 金融 API
- [ ] 建信金科建信智脑
- [ ] 工银科技工银大模型开放平台
- [ ] 度小满小满金融大模型
- [ ] 百融云创百融智脑风控 API
- [ ] 澜舟科技金融大模型平台
- [ ] 幂律智能法大模型开放平台
- [ ] 元典智库元典法律大模型
- [ ] 北大法宝法宝大模型 API
- [ ] 无讼法律大模型开放平台
- [ ] 法研万法大模型
- [ ] 法信平台法信大模型
- [ ] 律呗律智开放平台
- [ ] 第零智能法律大模型集群
- [ ] 汇法集团汇法智脑
- [ ] 科大讯飞医疗星火大模型
- [ ] 医渡科技 YiduCore 医疗大模型
- [ ] 推想医疗推想智诊 API
- [ ] 零氪科技零氪医脑
- [ ] 平安好医生平安医智大模型
- [ ] 卫宁健康卫宁医脑
- [ ] 森亿智能临床大模型 API
- [ ] 腾讯觅影医疗影像 API
- [ ] 北交大中医药 TCMLLM 开放平台
- [ ] 固生堂中医大模型平台
- [ ] 树根互联根云工业大模型
- [ ] 卡奥斯 COSMO 工业大模型
- [ ] 徐工汉云工业大模型 API
- [ ] 国家电网国网智脑平台
- [ ] 中控技术中控工业大模型
- [ ] 宝信软件宝信工业大模型
- [ ] 海康工业 AI 大模型开放平台

### 国内电商、教育、政企与垂直行业

- [ ] 拼多多多多智脑开放平台
- [ ] 有赞零售大模型 API
- [ ] 微盟微盟智脑开放平台
- [ ] 抖音火山电商大模型 API
- [ ] 好未来学而思智脑 API
- [ ] 网易有道有道智教大模型
- [ ] 新东方教育大模型开放平台
- [ ] 高途高途智教平台
- [ ] 作业帮大模型开放平台
- [ ] 云起无垠 SecGPT 安全大模型
- [ ] 奇安信奇安智脑安全 API
- [ ] 360 天枢安全大模型平台
- [ ] 深信服安全大模型开放平台
- [ ] 高德交通大模型 API
- [ ] 滴滴智行大模型开放平台
- [ ] 顺丰丰智物流大模型
- [ ] 思必驰 AI 开放平台
- [ ] 云知声开放平台
- [ ] 标贝科技开放平台
- [ ] 捷通华生灵云开放平台
- [ ] 爱奇艺智影开放平台
- [ ] 百度智能云音视频 AI
- [ ] 腾讯翻译君开放平台
- [ ] 紫光云紫光智脑
- [ ] 太极股份太极智脑
- [ ] 中国系统数字政务大模型
- [ ] 神州数码神州智脑
- [ ] 广联达建筑大模型开放平台
- [ ] 品茗科技 AI 开放平台
- [ ] 极飞科技农业大模型 API
- [ ] 佳格天地农业 AI 开放平台
- [ ] 新华社新华智云媒体大模型
- [ ] 芒果超媒芒果大模型
- [ ] 美图影像 AI 开放平台
- [ ] 稿定设计 AI 开放平台
- [ ] 人民日报人民智云
- [ ] 天眼查开放平台
- [ ] 企查查开放 API
- [ ] 万方数据知识大模型 API
- [ ] 同盾科技风控大模型
- [ ] 优必选机器人大模型 API
- [ ] 贝壳找房居住大模型
- [ ] 美团外卖 AI 开放平台

### 海外模型、图像与音频

- [!] Character.AI Developer Platform
- [ ] Pika Labs API
- [!] Midjourney Official API
- [ ] Canva Magic Media API

### 海外法律、医疗、金融与研发

- [ ] Harvey AI
- [ ] LawGeex 合同 AI 开放平台
- [ ] LexisNexis LexisAI 平台
- [ ] Ironclad 合同智能 API
- [ ] Hippocratic AI 临床大模型 API
- [ ] Abridge 医疗文档 LLM
- [ ] Med-PaLM 2 Google 医疗 API
- [ ] Nuance Dragon 医疗语音 API
- [ ] AlphaFold 3 蛋白结构 API
- [ ] Insilico 医药研发 AI 平台
- [ ] Bloomberg BloombergGPT 开放平台
- [ ] AlphaSense 投研 AI API
- [ ] Kensho 金融分析大模型
- [ ] Ocrolus 票据识别金融 API

### 海外代码、办公、营销与工业

- [ ] GitHub Copilot Enterprise API
- [ ] CodeLlama Meta 官方 API
- [!] Tabnine 代码大模型平台
- [ ] JetBrains AI Assistant 平台
- [!] Clearbit API
- [ ] Darktrace AI API
- [!] Shopify Magic 电商 AI 平台
- [ ] Khan Academy Khanmigo API
- [!] Quizlet AI API
- [ ] Siemens Industrial Copilot API
- [ ] GE Vernova 能源 AI API
- [ ] Waymo 自动驾驶 AI 开发者平台

## 维护规则

1. 新平台先放入“未录入候选平台”，确认官方文档、鉴权和调用正文后再生成指南。
2. 导入数据库后，将平台从候选区移到“已录入平台”对应批次，并更新当前统计。
3. 同一公司的不同产品 API 可以分别入库；只有标准化名称完全相同或明确历史别名时才去重。
4. API endpoint、模型版本和鉴权方式以官方当前文档为准，指南中的通用请求骨架不能替代官方 API Reference。

旧版混合状态清单已保留在 `platform-api-master-list-legacy.md`，仅用于追溯历史分类。
