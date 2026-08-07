# 未分类官方页面

本文件由官方页面采集器生成，正文仅保留官方来源内容。

## 平台介绍

### 来源元数据

- 官方地址：https://docs.bigmodel.cn/cn/guide/start/introduction
- 抓取时间：2026-08-07T14:38:18.694Z
- 内容哈希：ce55228958b25cb80cf6edca7bac884e08fa94369b4ec7a3b38fa8e2a984efc2
- 抓取方式：http

### 官方正文

智谱大模型开放平台 bigmodel.cn，提供功能丰富、灵活易用、高性价比的大模型 API 服务，支持模型精调、推理、评测等，致力于构建高效通用的“一站式模型即服务” AI 开发新范式。

通过 API 调用文本、视觉、图像、视频、音频等模型，接入业务系统或开发工具。在专属资源上部署模型实例，完成模型推理、实例管理与调用配置。使用自有数据创建微调任务，训练并部署适配特定场景的模型。基于数据集和指标评估模型效果，对比准确性、效率与稳定性。接入网页检索、问答增强或搜索智能体，为应用补充实时信息来源。上传文档、网页或结构化数据，构建可用于问答和检索增强的知识库。

平台已上架数十个模型，覆盖文本生成、语言推理、图像理解、视频生成、音视频处理等多场景。前往 模型概览，即可查看所有模型的功能定位、模型价格、上下文长度等基本信息。
您可前往智谱大模型 体验中心，极速体验模型能力。

快速开始 将引导您逐步完成 API 调用流程，涵盖注册账号、环境配置、获取 API Key、SDK 使用等关键步骤。帮助您分钟级完成模型调用服务，并集成到您的业务或应用中。

平台提供多种开发方式，满足不同开发者的需求和技术栈偏好。无论您是初学者还是经验丰富的开发者，都能找到适合的集成方案。
标准 RESTful API 接口，支持多种编程语言和平台功能完整的 Python 开发工具包，支持异步调用和类型安全企业级 Java 开发工具包，支持高并发和高可用性兼容 OpenAI SDK，快速迁移现有应用集成 LangChain 框架，构建复杂的 AI 应用和智能代理

- GLM

- Token

- 上下文窗口

GLM 是一款基于自回归填空的预训练语言模型。ChatGLM 系列模型，支持相对复杂的自然语言指令，并且能够解决困难的推理类问题。该模型配备了易于使用的 API 接口，允许开发者轻松将其融入各类应用，广泛应用于智能客服、虚拟主播、聊天机器人等诸多领域。Token 是模型用来表示自然语言文本的基本单位，可以直观的理解为“字”或“词”；通常 1 个中文词语、1 个英文单词、1 个数字或 1 个符号计为 1 个 token。GLM 系列模型中 token 和字数的换算比例约为 1:1.6 ，但因为不同模型的分词不同，所以换算比例也存在差异，每一次实际处理 token 数量以模型返回为准，您可以从返回结果的 usage 中查看。上下文窗口是指模型在一次对话中能够处理的最大长度。包括：
- 用户输入的内容

- 模型生成的回复

- 模型在生成回复过程中进行推理或调用工具时产生的中间内容

如果超出上下文窗口限制，会发生什么？请求可能无法正常处理，并返回上下文长度超限相关的错误。模型的回答质量和上下文连贯性可能会受到影响。查看模型的上下文限制，或者使用 Tokenizer 工具估算上下文长度。Was this page helpful?

YesNo⌘I

## 如何优化模型返回速度

### 来源元数据

- 官方地址：https://docs.bigmodel.cn/cn/best-practice/latency-optimization
- 抓取时间：2026-08-07T14:38:18.901Z
- 内容哈希：4765d54c9febecef1f085eebb3b2364e9aa181aea595ab3b828b77c53b3f366b
- 抓取方式：http

### 官方正文

大模型应用的整体延迟通常由多种原因造成：

不同业务场景的瓶颈并不完全相同，因此优化延迟时，不建议只关注单次模型调用速度，而应从模型选择、Prompt 设计、上下文管理、调用链路和交互体验等多个方面共同优化。
本文整理了几类常见的延迟优化方法，帮助开发者在保证回答质量的前提下，构建响应更快、体验更稳定的大模型应用。

不是所有任务都需要使用能力最强的模型。实际业务中，一次用户请求往往会拆分成多个子任务，例如意图识别、问题改写、知识库检索、结果判断、最终回答生成等。不同子任务对模型能力的要求不同，如果全部使用同一个高能力模型，可能会带来不必要的响应时间和成本开销。

对于边界清晰、输出简单的任务，可以优先选择轻量模型、高速模型或高性价比模型，例如：

- 意图识别

- 文本分类

- 关键词抽取

- 格式转换

- 简单摘要

- 检索 Query 改写

- 规则明确的结构化信息提取

对于复杂推理、长文本生成、代码生成、多轮规划、复杂 Agent 执行等任务，则可以选择能力更强的模型，以保证任务完成质量。

如果使用的模型支持思考模式相关参数，也可以根据任务复杂度进行控制。对于数学推理、复杂规划、多步骤分析等任务，可以开启更充分的思考；对于简单分类、固定格式抽取、短文本改写等任务，则可以关闭或减少不必要的深度思考，从而获得更快的响应。
建议开发者在设计链路时，先拆分任务类型，再为不同环节选择合适的模型，而不是默认将所有步骤都交给同一个模型完成。

在多数文本生成场景中，模型输出长度会显著影响整体响应时间。输出越长，模型需要生成的 Token 越多，用户等待完整结果的时间也越长。因此，减少不必要的输出，是最直接、最稳定的延迟优化方式之一。
可以从以下几个方面优化：

在多数生成场景中，输出内容越长，模型需要生成的 Token 越多，整体响应时间也会随之增加。因此，控制输出长度是降低延迟最直接的方法之一。
开发者可以从两个层面进行控制：一是在 Prompt 中明确回答长度和结构，二是在接口参数中设置合理的最大输出长度。前者用于引导模型生成更短、更聚焦的内容，后者用于避免模型输出超出业务预期。
例如，在智能客服、知识库问答、摘要生成等场景中，可以在 Prompt 中加入明确约束：
- 请用 3 条要点回答，每条不超过 30 字。
- 请直接给出结论，不需要解释推理过程。
- 请输出简洁版本，控制在 200 字以内。

相比“请详细回答”、“请完整说明”这类开放式指令，明确长度和结构的 Prompt 更容易让模型生成短而聚焦的结果。
对于输出形式比较固定的任务，还可以进一步限制模型只返回必要内容。例如：
请只输出 true 或 false。

同时，在确定业务场景不需要长文本时，可以设置合理的最大输出 Token 数，避免模型继续生成不必要的内容。例如，分类、判断、标签抽取等任务通常只需要很短的输出；长文本摘要、报告生成等任务则可以根据实际展示空间和业务需要设置更高的上限。
需要注意的是，最大输出长度并不是越大越好。如果设置过大，模型可能生成超出预期的内容；如果设置过小，则可能导致回答被截断。实际使用中，建议根据任务类型、前端展示位置和用户需求设置合适范围。

对于固定开头、固定结尾、标准说明、免责声明等内容，建议由业务系统拼接，而不是每次都让模型重新生成。
例如，客服场景中可以将固定话术放在前端或后端模板中，只让模型生成真正需要动态回答的部分。这样既能减少输出 Token，也能让内容风格更加稳定。

在一些业务场景中，模型的输出并不是直接展示给用户，而是供后端程序继续处理。
以智能客服场景为例。智能客服需要先判断用户意图，再决定是否进入退款流程、是否检索知识库、是否转人工。这类场景通常会要求模型输出 JSON，方便系统解析和执行后续动作。
此时，JSON 字段应尽量保持简洁、稳定和必要。字段过多、字段名过长，都会增加模型生成内容，也会提高后续解析和维护成本。
例如，用户输入：
我想查一下退款什么时候到账。

模型可以只输出业务系统真正需要的字段：
{
"intent": "refund_status",
"need_search": true,
"query": "退款到账时间查询"
}

其中，intent 用于识别用户意图，need_search 用于判断是否需要检索知识库或订单信息，query 用于生成后续检索关键词。相比让模型输出一大段解释，这种结构化结果更短、更稳定，也更适合程序直接读取。
如果字段只供系统内部使用，应避免加入不必要的说明性内容。例如，不建议让模型输出：
{
"user_intent_description": "用户想要查询退款什么时候可以到账",
"whether_knowledge_base_search_is_required": true,
"rewritten_search_query_for_retrieval": "退款到账时间查询"
}

这类字段虽然更容易被人理解，但对程序解析并没有额外帮助，反而会增加输出长度。实际使用中，应根据业务需要保留必要字段即可。

输入内容越长，模型需要处理的信息越多。在长对话、知识库问答、文档分析和 Agent 场景中，如果每次请求都携带大量历史内容、无关材料或重复提示词，就会增加处理成本和响应延迟。
可以从以下几个方面优化输入内容。

多轮对话中，不一定需要把全部历史消息都传给模型。可以根据当前问题，只保留与本轮任务相关的关键信息。
例如，用户连续咨询订单问题时，可以保留订单号、问题类型、已确认状态等信息，而不必完整保留所有寒暄、重复确认和无关上下文。

对于较长的历史对话或文档内容，可以先沉淀为结构化摘要，再作为后续输入。
例如：
用户背景：
- 用户已购买企业版套餐
- 当前问题是无法查看用量明细
- 已确认账号权限正常
- 需要继续排查组织空间配置

这种方式比直接传入完整对话更短，也更方便模型抓住重点。

知识库问答场景中，常见问题不是模型能力不足，而是检索结果过多、过长或相关性不足。建议在进入模型前，对检索结果进行筛选和压缩。
可以考虑：

- 控制 Top-K 数量

- 去除重复片段

- 优先保留与问题最相关的段落

- 删除网页导航、页脚、版权说明等无关内容

- 对长文档片段做摘要后再输入模型

RAG 场景中，输入内容的质量往往比长度更重要。少量高相关内容，通常优于大量低相关内容。

如果业务中存在大量重复上下文，例如固定系统提示词、长期不变的工具说明、知识库说明、角色设定或历史对话片段，可以结合上下文缓存能力，减少重复内容带来的处理成本。
适合使用上下文缓存的场景包括：

- 多轮对话中反复使用相同系统提示词

- 知识库问答中反复使用相同背景材料

- 批量处理任务中反复使用同一套分析规则

- 长文档问答中围绕同一份文档连续提问

为了提高缓存命中效果，开发者可以从以下几个方面优化：

在组织 Prompt 时，建议将长期不变、可复用的内容放在前部，例如系统角色、回答规范、工具说明、业务规则等；将每次请求都会变化的内容放在后部，例如用户本轮问题、检索结果、时间、订单状态等。
例如，知识库问答场景可以按以下顺序组织：
固定部分：
- 你是一个企业知识库问答助手
- 回答要求：准确、简洁，不编造
- 如果资料不足，请说明无法确认
- 输出格式：先给结论，再补充依据

动态部分：
- 用户本轮问题
- 本次检索到的知识库片段

这样做的好处是，前半部分在多次请求中保持稳定，更容易被缓存复用；后半部分虽然每次变化，但不会影响前面固定内容的复用效果。

如果希望系统提示词被反复缓存，就不要在每次请求中频繁改写它。即使只是增加时间戳、随机编号、临时说明，或者调整段落顺序，也可能降低缓存命中效果。
不建议这样写：
你是一个客服助手。当前时间是 2026-06-08 14:32:10。
请根据用户问题回答。

如果时间不是模型判断所必需的信息，可以不要放入系统提示词；如果确实需要时间信息，可以放到用户问题或动态上下文中：
系统提示词：
你是一个客服助手。请根据业务规则准确回答用户问题。

动态上下文：
当前日期：2026-06-08
用户问题：我的套餐什么时候到期？

这样可以让系统提示词保持稳定，同时保留必要的动态信息。

在 Agent、文档问答、代码审查等场景中，工具说明、任务规则、评分标准、输出格式往往很长。如果这些内容每次都需要传入，建议整理成稳定模板，避免每次请求临时拼接不同版本。
例如，代码审查场景中，不要每次都让系统随机生成审查标准，而是固定为一套稳定规则：
你是一个代码审查助手，请从以下方面进行检查：
1. 代码可读性
2. 潜在 Bug
3. 性能问题
4. 安全风险
5. 可维护性建议

请按“问题 - 原因 - 修改建议”的格式输出。

后续每次只替换待审查代码即可
请审查以下代码：
{{code_snippet}}

这样可以让审查规则被反复复用，而真正变化的部分只保留在后面。

如果同一个业务场景下有多个入口，例如 Web 端、控制台、客服后台都在调用同一个模型能力，建议共用同一套 Prompt 模板，而不是每个入口各写一份类似但不完全相同的提示词。
例如，企业知识库问答可以统一成：
系统提示词：
你是一个企业知识库助手。请严格依据提供的资料回答问题。
如果资料中没有相关信息，请回答“当前资料中未找到明确说明”。

动态输入：
用户问题：{{user_question}}
检索资料：{{retrieved_context}}

这样不仅有利于缓存复用，也方便后续统一维护和评估效果。

上下文缓存可以减少重复上下文的处理成本，但并不意味着所有固定内容都要交给模型生成。对于高度固定的回复，建议直接由业务系统返回。
例如：
- “已收到您的反馈”
- “请先登录后再操作”
- “当前账号暂无权限”
- “请补充订单号”
- “系统繁忙，请稍后重试”

这些内容可以在程序中硬编码，或提前配置为模板。只有当用户问题需要自然语言理解、上下文判断或个性化生成时，再调用模型。这样可以直接减少模型请求次数，比单纯依赖缓存更有效。

接入上下文缓存后，建议不要只凭感觉判断效果，而是观察接口返回中的缓存命中信息，例如缓存命中的 Token 数、总输入 Token 数、响应时间变化等。

很多大模型应用的延迟并不来自单次模型调用，而是来自多个模型调用串行执行。比如一个请求需要先调用模型判断意图，再调用模型改写 Query，再调用模型判断是否检索，最后再调用模型生成回答。如果这些步骤全部串行执行，整体等待时间会被不断放大。
优化思路是：能合并的步骤尽量合并，能并行的步骤尽量并行，能用程序逻辑完成的步骤不要交给模型。

在知识库问答、智能客服等场景中，用户的表达方式往往是不固定的。例如，下面几种问法本质上可能都在询问同一个问题：
- 企业版在哪里看每个人的用量明细？
- 团队成员各自用了多少 token，在哪里查？
- 管理员能不能看到每个成员的调用量？

如果系统要处理这类问题，通常需要先完成几件事：判断用户意图、判断是否需要检索知识库、把用户问题改写成更适合检索的关键词。
一种比较低效的方式是把这几个步骤拆成多次模型调用：

- 第一次模型调用：判断用户意图

- 第二次模型调用：判断是否需要检索知识库

- 第三次模型调用：改写检索 Query

但这三个任务都依赖同一句用户输入，而且输出结果都比较简单，因此可以合并到一次模型调用中完成。
开发者可以提前定义好输出字段和可选意图类型，例如：
请根据用户问题输出 JSON：
- intent：用户意图，只能从 usage_detail_query、billing_query、technical_issue、other 中选择
- need_search：是否需要检索知识库
- search_query：如果需要检索，请生成适合知识库检索的关键词；如果不需要，则为空字符串

当用户输入：
企业版在哪里看每个人的用量明细？

模型可以一次性输出：
{
"intent": "usage_detail_query",
"need_search": true,
"search_query": "企业版 成员 用量明细 查看方式"
}

其中，intent 是模型从开发者预设的意图类型中选择出来的结果；need_search 是模型根据规则判断是否需要检索知识库；search_query 是模型对用户问题进行改写后生成的检索关键词。
这样，系统只需要调用一次模型，就能同时获得后续流程所需的信息。后端程序拿到这段 JSON 后，可以根据 need_search 决定是否检索知识库，再用 search_query 去查找相关文档，最后将检索结果交给模型生成回答。
这里的“一次模型调用”指的是：开发者在同一个 Prompt 中要求模型同时完成意图识别、检索判断和 Query 改写，并以同一个 JSON 返回结果。这样原本需要多次请求模型完成的轻量判断，可以合并为一次请求，从而减少串行调用带来的延迟。
优化后的链路可以变为：
用户输入
↓
一次模型调用完成：意图识别 + 是否检索 + Query 改写
↓
必要时检索知识库
↓
生成最终回答

这种方式适合意图识别、检索判断、Query 改写、简单分类等轻量任务。对于复杂推理、长文本生成或需要多步判断的任务，则不建议强行合并，以免影响结果质量。

如果多个任务之间没有强依赖关系，可以并行执行。
例如，在内容生成场景中，可以同时进行：

- 敏感词检测

- 用户画像读取

- 知识库检索

- 历史摘要生成

等这些结果都准备好后，再进入最终回答生成环节。这样可以减少用户等待完整链路执行的时间。

有些任务并不需要模型完成，例如：

- 判断字段是否为空

- 判断用户是否登录

- 判断订单状态是否存在

- 判断金额是否超过阈值

- 固定按钮文案生成

- 标准错误提示返回

这类任务应优先使用规则、函数、数据库查询或缓存完成。模型更适合处理自然语言理解、生成、推理和复杂判断，不应承担所有业务逻辑。

在交互式场景中，用户感受到的延迟不只是“完整回答生成完毕的时间”，还包括“多久能看到第一段内容”。即使整体生成时间不变，如果用户能更早看到输出开始出现，等待体验也会明显改善。
因此，对于聊天对话、智能客服、长文本生成、代码生成、Agent 执行等场景，建议优先使用流式输出。
非流式输出会在模型完成全部生成后一次性返回结果，适合短文本、批处理、后台任务等场景。流式输出则可以在模型生成过程中持续返回内容，让前端实时展示生成结果，更适合实时交互。
例如：
{
"model": "glm-5.1",
"messages": [
{
"role": "user",
"content": "请帮我总结这篇文章的核心观点"
}
],
"stream": true
}

在前端体验上，也可以结合以下方式进一步降低等待感：

- 显示“正在生成”

- 实时展示已生成内容

- 对长任务展示阶段性状态

- 工具调用时展示“正在检索”“正在分析”“正在生成”

- 对 Agent 多步骤任务展示执行进度

对于复杂任务，用户不一定要求每一步都立即完成，但需要知道任务正在推进。合理的流式输出和状态反馈，可以显著改善应用体验。

大模型适合处理开放式、复杂性高、规则难以穷举的问题，但并不是所有问题都应该交给大模型。为了降低延迟和成本，开发者应优先判断任务是否真的需要模型参与。
以下任务通常可以不用模型完成：

- 固定文案返回

- 表单字段校验

- 状态码解释

- 简单规则判断

- 数据库精确查询

- 用户权限判断

- 固定流程引导

- 常见问题的标准答案匹配

例如，用户问“如何修改密码”，如果系统已有标准帮助文档或固定流程，可以直接返回模板答案；只有当用户问题表达复杂、上下文不清晰或需要结合多条信息综合判断时，再交给模型处理。
这种方式不仅可以降低延迟，也能提升系统稳定性，避免模型在简单问题上产生不必要的不确定性。

上线前，可以用以下问题检查应用是否还有优化空间：

- 是否所有任务都使用了同一个模型？

- 简单分类、改写、抽取任务是否可以使用更轻量的模型？

- 复杂推理任务是否需要开启更强的思考能力？

- 简单任务是否可以关闭不必要的深度思考？

- 是否限制了回答长度？

- 是否设置了合理的最大输出 Token 数？

- 是否避免模型生成固定模板内容？

- JSON 字段是否足够简洁？

- 是否传入了无关历史对话？

- RAG 检索结果是否过多？

- 是否去除了重复、低相关或无效内容？

- 重复上下文是否可以使用缓存？

- 是否存在多个串行模型调用？

- 是否可以合并相近任务？

- 是否可以并行执行互不依赖的步骤？

- 是否有简单规则本可以用程序逻辑完成？

- 是否开启流式输出？

- 前端是否展示生成状态？

- 长任务是否展示阶段性进度？

- 工具调用或检索过程是否有反馈？

大模型应用的延迟优化，本质上是在模型能力、响应速度、调用成本和用户体验之间取得平衡。开发者可以结合具体业务链路，优先优化最影响等待体验的环节，让应用响应更快、交互更自然。Was this page helpful?

YesNo⌘I

## 套餐概览

### 来源元数据

- 官方地址：https://docs.bigmodel.cn/cn/coding-plan/overview
- 抓取时间：2026-08-07T14:38:18.998Z
- 内容哈希：5e85fa4336704deace76e552637a927307bd1aaf1f9cfdabac4e2afa33692dea
- 抓取方式：http

### 官方正文

GLM Coding Plan 是专为 AI 编码打造的订阅套餐，仅需少量投入，即可覆盖需求理解、代码生成、调试修复、代码库问答与自动化任务处理等开发全流程，为您带来智能、高速、稳定的编码体验。

- 所有套餐均支持 GLM-5.2、GLM-5-Turbo、GLM-4.7。

- 调用历史模型 GLM-5.1/GLM-5 都将自动切换至 GLM-5.2。

- 套餐仅限在官方支持的 指定工具与产品环境 中使用。在除规定工具外调用 API，不可享用 Coding 套餐的额度。

- 套餐支持 OpenClaw 使用，但采用次级调度与尽力交付策略，Coding Agent 任务享有资源抢占优先权，高负载下 OpenClaw 任务将自动触发包括动态排队、限流等公平使用策略。

- 订阅套餐后，在上述编程工具中调用 GLM 模型，按接入指南配置即可使用套餐额度。当套餐额度耗尽后，需要等待下一个 5 小时周期恢复额度，系统不会继续消耗您的其他资源包/账户余额。

团队版用量说明，请前往 团队版权益 查看。

套餐同时设有每 5 小时和每周额度上限，您可以在 用量统计 中查看您的额度消耗进展：
套餐类型5 小时积分每周积分

Lite 套餐2,00010,000

Pro 套餐12,00060,000

Max 套餐28,000140,000

积分刷新规则

- 5 小时积分：采用动态刷新机制，积分额度在请求消耗 5 小时后刷新重置。

- 周积分：自套餐下单时起，以 7 天为一个周期刷新。

- 模型消耗积分数=（输入 Token × Input 抵扣系数 + 缓存命中 Token × Cached Input 抵扣系数 + 输出 Token × Output 抵扣系数） / 10000

- MCP 消耗积分数=调用次数 × Output 抵扣系数

您可在 财务-费用明细 查询具体消耗的不同价格类型的 Token 数/ 工具调用次数。
产品类型产品名称Input 抵扣系数Cached Input 抵扣系数Output 抵扣系数

模型GLM-5.26.91.724

GLM-5-Turbo5.71.521

GLM-4.74.61.216

GLM-4.6V（视觉理解 MCP）1.20.32.7

MCP 工具联网搜索——1.2

网页读取——1.2

开源仓库——1.2

非高峰时段内，模型调用按基础积分消耗的 50% 抵扣。

高峰时段：每周一至周五的 14:00～18:00 （UTC+8）。

以全部使用 GLM-5.2 模型为例，当缓存命中率在 90.9% （编程场景平均水平）时，不同档位套餐每周可用 Token 额度区间大约如下：

- Lite：0.43～0.87 亿 Tokens/周

- Pro：2.63～5.26 亿 Tokens/周

- Max：6.13～12.26 亿 Tokens/周

区间说明

- 最多 Tokens：全部在非高峰时段，按 0.5 倍积分消耗

- 最少 Tokens：全部在高峰时段，按 1 倍积分消耗

当充分利用非高峰时段优惠时，相较于按量调用 GLM-5.2 标准 API，最高可节省 92% 成本

- 畅用智谱高智能模型：GLM 模型上线时在推理、代码、智能体能力全面达到开源模型 SOTA，工具调用、复杂任务执行表现出色。

- 兼容多款编码工具：支持 Claude Code、Kilo Code、OpenClaw、OpenCode、TRAE、CodeBuddy 等主流编码工具，灵活适配多种开发场景。

- 高额用量，普惠价格：远超常规方案的调用额度，升级至 Pro、Max，即可轻松满足高频复杂项目需求。

- 扩展覆盖更多能力：套餐包含专属图像视频理解、联网搜索、网页读取、开源仓库 MCP，上线 GLM in Excel (Beta) 权益，助力完成更广泛开发任务。

- 快速开始：帮助您快速上手，从订阅套餐到在编码工具中使用，只需几分钟

- 使用须知：快速了解账号使用规范、并发限制、退款政策等注意事项

- 常见问题：覆盖套餐相关的订阅、活动及使用过程中的常见问题

官方知识库
- 入门指南

- 实战教程

- 应用案例

飞书扫码入群Was this page helpful?

YesNo⌘I

## 上下文缓存

### 来源元数据

- 官方地址：https://docs.bigmodel.cn/cn/guide/capabilities/cache
- 抓取时间：2026-08-07T14:38:19.293Z
- 内容哈希：0ed736e51f4f5e097dfd03008f509a3e33f0e5a00f636ac3fcb4ad2bec2bcfc8
- 抓取方式：http

### 官方正文

上下文缓存功能通过缓存重复的上下文内容来显著降低 Token 消耗和响应延迟。当您在对话中重复使用相同的系统提示词或历史对话时，缓存机制会自动识别并复用这些内容，从而提升性能并降低成本。

- 自动缓存识别：隐式缓存，智能识别重复的上下文内容，无需手动配置

- 显著降低成本：缓存命中的 Token 按更低价格计费，大幅节省成本

- 提升响应速度：减少重复内容的处理时间，加快模型响应

- 透明化计费：详细显示缓存命中的 Token 数量，响应字段 usage.prompt_tokens_details.cached_tokens

- 广泛兼容性：支持所有主流模型，包括 GLM-5.2、GLM-5.1、GLM-5 系列等

上下文缓存通过对输入的消息内容进行计算并识别出与之前请求中相同或高度相似的内容。当检测到重复内容时，系统会复用之前的计算结果，从而避免重复计算这些内容所需的 Token。

这种机制特别适用于以下场景：

- 系统提示词复用：在多轮对话中，系统提示词通常保持不变，缓存可以显著降低这部分的 Token 消耗。

- 重复任务：对于一致的指令进行多次处理相似内容的任务，缓存可以提高效率。

- 多轮对话历史：在复杂的对话中，历史消息往往包含大量重复信息，缓存可以有效降低这部分的 Token 使用。

- cURL

- Python SDK

基础缓存示例# 第一次请求 - 建立缓存
curl --location &#x27;https://open.bigmodel.cn/api/paas/v4/chat/completions&#x27; \
--header &#x27;Authorization: Bearer YOUR_API_KEY&#x27; \
--header &#x27;Content-Type: application/json&#x27; \
--data &#x27;{
"model": "glm-5.2",
"messages": [
{
"role": "system",
"content": "你是一个专业的数据分析师，擅长解释数据趋势和提供业务洞察。"
},
{
"role": "user",
"content": "如何分析用户留存率？"
}
]
}&#x27;

复用缓存示例# 第二次请求 - 复用系统提示词缓存
curl --location &#x27;https://open.bigmodel.cn/api/paas/v4/chat/completions&#x27; \
--header &#x27;Authorization: Bearer YOUR_API_KEY&#x27; \
--header &#x27;Content-Type: application/json&#x27; \
--data &#x27;{
"model": "glm-5.2",
"messages": [
{
"role": "system",
"content": "你是一个专业的数据分析师，擅长解释数据趋势和提供业务洞察。"
},
{
"role": "user",
"content": "什么是漏斗分析？"
}
]
}&#x27;

安装 SDK# 安装最新版本
pip install zai-sdk

# 或指定版本
pip install zai-sdk==0.2.3

验证安装import zai
print(zai.__version__)

基础对话示例from zai import ZhipuAiClient

# 初始化客户端
client = ZhipuAiClient(api_key=&#x27;YOUR_API_KEY&#x27;)

# 第一次请求 - 建立缓存
response1 = client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": "你是一个专业的技术文档助手，擅长解释复杂的技术概念。请用简洁明了的语言回答用户问题，并提供实用的代码示例。"
},
{
"role": "user",
"content": "什么是 RESTful API？"
}
]
)

print("第一次请求结果:")
print(f"回复: {response1.choices[0].message.content}")
print(f"总 Token: {response1.usage.total_tokens}")
print(f"缓存 Token: {response1.usage.prompt_tokens_details.cached_tokens if hasattr(response1.usage, &#x27;prompt_tokens_details&#x27;) else 0}")

# 第二次请求 - 复用系统提示词缓存
response2 = client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": "你是一个专业的技术文档助手，擅长解释复杂的技术概念。请用简洁明了的语言回答用户问题，并提供实用的代码示例。" # 相同的系统提示词
},
{
"role": "user",
"content": "GraphQL 和 RESTful API 有什么区别？"
}
]
)

print("\n第二次请求结果:")
print(f"回复: {response2.choices[0].message.content}")
print(f"总 Token: {response2.usage.total_tokens}")
print(f"缓存 Token: {response2.usage.prompt_tokens_details.cached_tokens if hasattr(response2.usage, &#x27;prompt_tokens_details&#x27;) else 0}")

长文档分析示例from zai import ZhipuAiClient

# 初始化客户端
client = ZhipuAiClient(api_key=&#x27;YOUR_API_KEY&#x27;)

# 长文档内容（模拟）
long_document = """
这是一份详细的技术规范文档，包含了系统架构、API 设计、数据库结构等多个方面的内容。
文档内容非常长，包含了大量的技术细节和实现说明...
[此处省略大量文档内容]
"""

# 第一次分析 - 建立文档缓存
response1 = client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": f"请基于以下技术文档回答用户问题：\n\n{long_document}"
},
{
"role": "user",
"content": "这个系统的主要架构是什么？"
}
]
)

print("第一次分析:")
print(f"总 Token: {response1.usage.total_tokens}")
print(f"缓存 Token: {response1.usage.prompt_tokens_details.cached_tokens if hasattr(response1.usage, &#x27;prompt_tokens_details&#x27;) else 0}")

# 第二次分析 - 复用文档缓存
response2 = client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": f"请基于以下技术文档回答用户问题：\n\n{long_document}" # 相同的文档内容
},
{
"role": "user",
"content": "API 设计有哪些特点？"
}
]
)

print("\n第二次分析:")
print(f"总 Token: {response2.usage.total_tokens}")
print(f"缓存 Token: {response2.usage.prompt_tokens_details.cached_tokens if hasattr(response2.usage, &#x27;prompt_tokens_details&#x27;) else 0}")
print(f"缓存节省: {response2.usage.prompt_tokens_details.cached_tokens / response2.usage.total_tokens * 100:.1f}%")

多轮对话缓存示例from zai import ZhipuAiClient

# 初始化客户端
client = ZhipuAiClient(api_key=&#x27;YOUR_API_KEY&#x27;)

# 构建对话历史
conversation_history = [
{"role": "system", "content": "你是一个 Python 编程助手，帮助用户解决编程问题。"},
{"role": "user", "content": "如何创建一个简单的 Flask 应用？"},
{"role": "assistant", "content": "创建 Flask 应用很简单，首先安装 Flask..."},
{"role": "user", "content": "如何添加路由？"},
{"role": "assistant", "content": "在 Flask 中添加路由使用 @app.route 装饰器..."},
]

# 继续对话 - 复用历史对话缓存
response = client.chat.completions.create(
model="glm-5.2",
messages=conversation_history + [
{"role": "user", "content": "如何处理 POST 请求？"}
]
)

print("对话回复:")
print(f"内容: {response.choices[0].message.content}")
print(f"总 Token: {response.usage.total_tokens}")
print(f"缓存 Token: {response.usage.prompt_tokens_details.cached_tokens if hasattr(response.usage, &#x27;prompt_tokens_details&#x27;) else 0}")

# 计算缓存效率
if hasattr(response.usage, &#x27;prompt_tokens_details&#x27;) and response.usage.prompt_tokens_details.cached_tokens:
cache_ratio = response.usage.prompt_tokens_details.cached_tokens / response.usage.prompt_tokens * 100
print(f"缓存命中率: {cache_ratio:.1f}%")

批量处理优化示例from zai import ZhipuAiClient
import time

# 初始化客户端
client = ZhipuAiClient(api_key=&#x27;YOUR_API_KEY&#x27;)

# 共同的系统提示词
system_prompt = """
你是一个专业的代码审查助手。请分析提供的代码，从以下几个方面给出评价：
1. 代码质量和可读性
2. 性能优化建议
3. 安全性考虑
4. 最佳实践建议
请提供具体的改进建议。
"""

# 要审查的代码片段列表
code_snippets = [
"def calculate_sum(numbers): return sum(numbers)",
"class User: def __init__(self, name): self.name = name",
"for i in range(len(items)): print(items[i])",
"if user_input == &#x27;yes&#x27; or user_input == &#x27;y&#x27;: return True"
]

results = []
total_cached_tokens = 0

for i, code in enumerate(code_snippets):
start_time = time.time()

response = client.chat.completions.create(
model="glm-5.2",
messages=[
{"role": "system", "content": system_prompt},
{"role": "user", "content": f"请审查以下代码：\n```python\n{code}\n```"}
]
)

end_time = time.time()

# 统计缓存效果
cached_tokens = 0
if hasattr(response.usage, &#x27;prompt_tokens_details&#x27;) and response.usage.prompt_tokens_details.cached_tokens:
cached_tokens = response.usage.prompt_tokens_details.cached_tokens
total_cached_tokens += cached_tokens

results.append({
&#x27;code&#x27;: code,
&#x27;review&#x27;: response.choices[0].message.content,
&#x27;total_tokens&#x27;: response.usage.total_tokens,
&#x27;cached_tokens&#x27;: cached_tokens,
&#x27;response_time&#x27;: end_time - start_time
})

print(f"代码片段 {i+1} 审查完成:")
print(f" 响应时间: {end_time - start_time:.2f}s")
print(f" 缓存 Token: {cached_tokens}")
print(f" 总 Token: {response.usage.total_tokens}")
print()

print(f"批量处理完成，总缓存 Token: {total_cached_tokens}")

响应包含上下文缓存的 Token 使用信息：
{
"usage": {
"prompt_tokens": 1200,
"completion_tokens": 300,
"total_tokens": 1500,
"prompt_tokens_details": {
"cached_tokens": 800
}
}
}

- 系统提示词优化

- 文档内容复用

- 对话历史管理

使用稳定的系统提示词# 推荐：使用稳定的系统提示词
system_prompt = """
你是一个专业的技术顾问，具有以下特点：
- 深厚的技术背景和丰富的项目经验
- 能够提供准确、实用的技术建议
- 善于用简洁明了的语言解释复杂概念
请根据用户问题提供专业的技术指导。
"""

将长文档作为系统消息# 推荐：将长文档作为系统消息
def create_document_based_chat(document_content, user_question):
return client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": f"请基于以下文档内容回答用户问题：\n\n{document_content}"
},
{
"role": "user",
"content": user_question
}
]
)

# 多次调用相同文档，系统提示词会被缓存
questions = ["文档的主要内容是什么？", "有哪些关键要点？", "如何实施这些建议？"]
for question in questions:
response = create_document_based_chat(document_content, question)
# 第二次及以后的调用会命中缓存

管理对话历史以提高缓存效率class ConversationManager:
def __init__(self, client, system_prompt):
self.client = client
self.system_prompt = system_prompt
self.history = [{"role": "system", "content": system_prompt}]

def add_message(self, role, content):
self.history.append({"role": role, "content": content})

def get_response(self, user_message):
# 添加用户消息
self.add_message("user", user_message)

# 获取回复（历史对话会被缓存）
response = self.client.chat.completions.create(
model="glm-5.2",
messages=self.history
)

# 添加助手回复到历史
assistant_message = response.choices[0].message.content
self.add_message("assistant", assistant_message)

return response

def get_cache_stats(self, response):
"""获取缓存统计"""
if hasattr(response.usage, &#x27;prompt_tokens_details&#x27;):
cached = response.usage.prompt_tokens_details.cached_tokens or 0
total = response.usage.prompt_tokens
return f"缓存命中: {cached}/{total} ({cached/total*100:.1f}%)"
return "无缓存信息"

# 使用示例
manager = ConversationManager(client, "你是一个编程助手...")
response1 = manager.get_response("如何学习 Python？")
response2 = manager.get_response("推荐一些学习资源") # 会复用之前的对话缓存

- 智能客服系统

- 个人助理服务

- 代码审查批处理

- 内容批量分析

- 报告生成模板

- 标准化流程处理

- 作业批改辅助

- 学习资料解析

- 缓存机制理解

- 成本优化建议

- 性能考虑

- 最佳实践

- 缓存基于内容相似度自动触发，无需手动配置

- 完全相同的内容缓存命中率最高

- 轻微的格式差异可能影响缓存效果

- 缓存有合理的时效性，过期后会重新计算

- 缓存命中的 Token 按更低价格计费

- 长文档和重复内容的缓存效果最显著

- 合理设计系统提示词，提高复用率

- 监控缓存命中率，优化使用模式

- 缓存可以显著提升响应速度

- 首次请求建立缓存可能稍慢

- 合理管理对话历史长度

- 避免过于频繁的内容变化

- 使用稳定的系统提示词模板

- 将长文档作为系统消息处理

- 合理组织对话历史结构

- 定期分析缓存效果并优化

仅适用于标准 API 计费，不包括资源包和 GLM Coding Plan 套餐。
上下文缓存采用差异化计费策略：

- 新内容 Token：按标准价格计费

- 缓存命中 Token：按优惠价格计费（通常为标准价格的 50%）

- 输出 Token：按标准价格计费

计费示例：
假设标准价格为 0.01 元/1K Token：

请求详情：
- 总输入 Token：2000
- 缓存命中 Token：1200
- 新内容 Token：800
- 输出 Token：500

计费计算：
- 新内容费用：800 × 0.01/1000 = 0.008 元
- 缓存费用：1200 × 0.005/1000 = 0.006 元
- 输出费用：500 × 0.01/1000 = 0.005 元
- 总费用：0.019 元

相比无缓存（2500 × 0.01/1000 = 0.025 元），节省 24%

Was this page helpful?

YesNo⌘I

## 工具调用

### 来源元数据

- 官方地址：https://docs.bigmodel.cn/cn/guide/capabilities/function-calling
- 抓取时间：2026-08-07T14:38:19.414Z
- 内容哈希：8bda72fbb05429c19aa4e92e157cb6f2eada991439d20d438cf76675f7d3af0a
- 抓取方式：http

### 官方正文

工具调用（Function Calling）允许 AI 模型调用外部函数和 API，极大扩展了智能体的能力边界，使其能够执行具体操作和获取实时数据。

函数调用功能为 AI 模型提供了与外部系统交互的能力，支持多种复杂的应用场景和集成需求。

- tools: 定义可调用的函数列表，包含函数名、描述和参数规范

- tool_choice: 控制函数调用策略， 默认且仅支持 auto

- model: 使用支持函数调用的模型，如 glm-5.2、glm-5.1、glm-5、glm-4.7 等

函数调用响应中的关键字段：

- tool_calls: 包含模型决定调用的函数信息

- function.name: 被调用的函数名称

- function.arguments: 函数调用参数（JSON 格式字符串）

- id: 工具调用的唯一标识符

通过定义函数工具和处理函数调用，可以让 AI 模型执行各种外部操作：
- Python SDK

安装 SDK# 安装最新版本
pip install zai-sdk

# 或指定版本
pip install zai-sdk==0.2.3

验证安装import zai
print(zai.__version__)

完整示例import json
from zai import ZhipuAiClient

# 初始化客户端
client = ZhipuAiClient(api_key=&#x27;YOUR_API_KEY&#x27;)

# 定义天气查询函数
def get_weather(city: str) -> dict:
"""获取指定城市的天气信息"""
# 这里应该调用真实的天气 API
weather_data = {
"city": city,
"temperature": "22°C",
"condition": "晴天",
"humidity": "65%",
"wind_speed": "5 km/h"
}
return weather_data

# 定义函数工具
tools = [
{
"type": "function",
"function": {
"name": "get_weather",
"description": "获取指定城市的当前天气信息",
"parameters": {
"type": "object",
"properties": {
"city": {
"type": "string",
"description": "城市名称，例如：北京、上海"
}
},
"required": ["city"]
}
}
}
]

# 发起对话请求
response = client.chat.completions.create(
model="glm-5.2", # 使用支持函数调用的模型
messages=[
{"role": "user", "content": "北京今天天气怎么样？"}
],
tools=tools, # 传入函数工具
tool_choice="auto" # 自动选择是否调用函数
)

# 处理函数调用
message = response.choices[0].message
messages = [{"role": "user", "content": "北京今天天气怎么样？"}]
messages.append(message.model_dump())

if message.tool_calls:
for tool_call in message.tool_calls:
if tool_call.function.name == "get_weather":
# 解析参数并调用函数
args = json.loads(tool_call.function.arguments)
weather_result = get_weather(args.get("city"))

# 将函数结果返回给模型
messages.append({
"role": "tool",
"content": json.dumps(weather_result, ensure_ascii=False),
"tool_call_id": tool_call.id
})

# 获取最终回答
final_response = client.chat.completions.create(
model="glm-5.2",
messages=messages,
tools=tools
)

print(final_response.choices[0].message.content)
else:
print(message.content)

在使用函数调用时，请确保对外部 API 和数据库操作进行适当的安全验证和权限控制。
多功能助手

import json
import requests
from datetime import datetime
from zai import ZhipuAiClient

class FunctionAgent:
def __init__(self, api_key):
self.client = ZhipuAiClient(api_key=api_key)
self.tools = self._define_tools()

def _define_tools(self):
return [
{
"type": "function",
"function": {
"name": "get_current_time",
"description": "获取当前时间",
"parameters": {
"type": "object",
"properties": {},
"required": []
}
}
},
{
"type": "function",
"function": {
"name": "calculate",
"description": "执行数学计算",
"parameters": {
"type": "object",
"properties": {
"expression": {
"type": "string",
"description": "数学表达式，如：2+3*4"
}
},
"required": ["expression"]
}
}
},
{
"type": "function",
"function": {
"name": "search_web",
"description": "搜索网络信息",
"parameters": {
"type": "object",
"properties": {
"query": {
"type": "string",
"description": "搜索关键词"
}
},
"required": ["query"]
}
}
}
]

def get_current_time(self):
"""获取当前时间"""
return {
"current_time": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
"timezone": "Asia/Shanghai"
}

def calculate(self, expression: str):
"""安全的数学计算"""
try:
# 简单的安全检查
allowed_chars = set(&#x27;0123456789+-*/().&#x27;)
if not all(c in allowed_chars or c.isspace() for c in expression):
return {"error": "表达式包含不允许的字符"}

result = eval(expression)
return {
"expression": expression,
"result": result
}
except Exception as e:
return {"error": f"计算错误: {str(e)}"}

def search_web(self, query: str):
"""模拟网络搜索"""
# 这里应该调用真实的搜索 API
return {
"query": query,
"results": [
{"title": f"关于{query}的搜索结果1", "url": "https://example1.com"},
{"title": f"关于{query}的搜索结果2", "url": "https://example2.com"}
]
}

def execute_function(self, function_name: str, arguments: dict):
"""执行函数调用"""
if function_name == "get_current_time":
return self.get_current_time()
elif function_name == "calculate":
return self.calculate(arguments.get("expression", ""))
elif function_name == "search_web":
return self.search_web(arguments.get("query", ""))
else:
return {"error": f"未知函数: {function_name}"}

def chat(self, user_message: str):
"""处理用户消息"""
messages = [{"role": "user", "content": user_message}]

response = self.client.chat.completions.create(
model="glm-5.2",
messages=messages,
tools=self.tools,
tool_choice="auto"
)

message = response.choices[0].message
messages.append(message.model_dump())

# 处理函数调用
if message.tool_calls:
for tool_call in message.tool_calls:
function_name = tool_call.function.name
arguments = json.loads(tool_call.function.arguments)

# 执行函数
result = self.execute_function(function_name, arguments)

# 添加函数结果
messages.append({
"role": "tool",
"content": json.dumps(result, ensure_ascii=False),
"tool_call_id": tool_call.id
})

# 获取最终回答
final_response = self.client.chat.completions.create(
model="glm-5.2",
messages=messages,
tools=self.tools
)

return final_response.choices[0].message.content
else:
return message.content

# 使用示例
agent = FunctionAgent("YOUR_API_KEY")

# 测试不同类型的请求
print(agent.chat("现在几点了？"))
print(agent.chat("帮我计算 15 * 23 + 7"))
print(agent.chat("搜索一下人工智能的最新发展"))

数据库查询

import sqlite3

def query_database(sql: str) -> dict:
"""执行数据库查询"""
try:
conn = sqlite3.connect(&#x27;example.db&#x27;)
cursor = conn.cursor()
cursor.execute(sql)
results = cursor.fetchall()
conn.close()

return {
"success": True,
"data": results,
"row_count": len(results)
}
except Exception as e:
return {
"success": False,
"error": str(e)
}

# 函数定义
db_tool = {
"type": "function",
"function": {
"name": "query_database",
"description": "执行SQL查询",
"parameters": {
"type": "object",
"properties": {
"sql": {
"type": "string",
"description": "SQL查询语句"
}
},
"required": ["sql"]
}
}
}

文件操作

import os
import json

def file_operations(operation: str, file_path: str, content: str = None) -> dict:
"""文件操作函数"""
try:
if operation == "read":
with open(file_path, &#x27;r&#x27;, encoding=&#x27;utf-8&#x27;) as f:
content = f.read()
return {"success": True, "content": content}

elif operation == "write":
with open(file_path, &#x27;w&#x27;, encoding=&#x27;utf-8&#x27;) as f:
f.write(content)
return {"success": True, "message": "文件写入成功"}

elif operation == "list":
files = os.listdir(file_path)
return {"success": True, "files": files}

else:
return {"success": False, "error": "不支持的操作"}

except Exception as e:
return {"success": False, "error": str(e)}

# 函数定义
file_tool = {
"type": "function",
"function": {
"name": "file_operations",
"description": "执行文件操作",
"parameters": {
"type": "object",
"properties": {
"operation": {
"type": "string",
"enum": ["read", "write", "list"],
"description": "操作类型"
},
"file_path": {
"type": "string",
"description": "文件路径"
},
"content": {
"type": "string",
"description": "写入的内容（仅写入操作需要）"
}
},
"required": ["operation", "file_path"]
}
}
}

API集成

import requests

def call_external_api(url: str, method: str = "GET", headers: dict = None, data: dict = None) -> dict:
"""调用外部 API"""
try:
if method.upper() == "GET":
response = requests.get(url, headers=headers, params=data)
elif method.upper() == "POST":
response = requests.post(url, headers=headers, json=data)
else:
return {"success": False, "error": "不支持的HTTP方法"}

return {
"success": True,
"status_code": response.status_code,
"data": response.json() if response.headers.get(&#x27;content-type&#x27;, &#x27;&#x27;).startswith(&#x27;application/json&#x27;) else response.text
}

except Exception as e:
return {"success": False, "error": str(e)}

# 函数定义
api_tool = {
"type": "function",
"function": {
"name": "call_external_api",
"description": "调用外部 API",
"parameters": {
"type": "object",
"properties": {
"url": {
"type": "string",
"description": "API 端点 URL"
},
"method": {
"type": "string",
"enum": ["GET", "POST"],
"description": "HTTP 方法"
},
"headers": {
"type": "object",
"description": "请求头"
},
"data": {
"type": "object",
"description": "请求数据"
}
},
"required": ["url"]
}
}
}

- 单一职责：每个函数只做一件事

- 清晰命名：函数名和参数名要有意义

- 完整描述：提供详细的函数和参数描述

- 输入验证：严格验证所有输入参数

- 权限控制：限制函数的访问权限

- 日志记录：记录函数调用日志

# 好的参数设计
{
"type": "object",
"properties": {
"city": {
"type": "string",
"description": "城市名称，支持中英文，如：北京、Beijing",
"examples": ["北京", "上海", "New York"]
},
"unit": {
"type": "string",
"enum": ["celsius", "fahrenheit"],
"description": "温度单位",
"default": "celsius"
}
},
"required": ["city"]
}

def robust_function(param: str) -> dict:
"""健壮的函数实现"""
try:
# 参数验证
if not param or not isinstance(param, str):
return {
"success": False,
"error": "参数无效",
"error_code": "INVALID_PARAM"
}

# 业务逻辑
result = process_data(param)

return {
"success": True,
"data": result,
"timestamp": datetime.now().isoformat()
}

except ValueError as e:
return {
"success": False,
"error": f"数据错误: {str(e)}",
"error_code": "DATA_ERROR"
}
except Exception as e:
return {
"success": False,
"error": f"系统错误: {str(e)}",
"error_code": "SYSTEM_ERROR"
}

def secure_function(user_input: str) -> dict:
"""安全的函数实现"""
# 输入长度限制
if len(user_input) > 1000:
return {"error": "输入过长"}

# 危险字符过滤
dangerous_chars = [&#x27;<&#x27;, &#x27;>&#x27;, &#x27;&&#x27;, &#x27;"&#x27;, "&#x27;"]
if any(char in user_input for char in dangerous_chars):
return {"error": "输入包含危险字符"}

# SQL 注入防护
sql_keywords = [&#x27;DROP&#x27;, &#x27;DELETE&#x27;, &#x27;UPDATE&#x27;, &#x27;INSERT&#x27;]
if any(keyword in user_input.upper() for keyword in sql_keywords):
return {"error": "输入包含危险关键词"}

return {"success": True, "processed_input": user_input}

def check_permissions(user_id: str, operation: str) -> bool:
"""检查用户权限"""
user_permissions = get_user_permissions(user_id)
return operation in user_permissions

def protected_function(user_id: str, operation: str, data: dict) -> dict:
"""需要权限验证的函数"""
if not check_permissions(user_id, operation):
return {
"success": False,
"error": "权限不足",
"error_code": "PERMISSION_DENIED"
}

# 执行操作
return perform_operation(operation, data)

建议为每个函数提供详细的文档和示例，帮助模型更好地理解函数的用途和使用方法。
函数调用涉及代码执行，请确保实现适当的安全措施，包括输入验证、权限控制和错误处理。Was this page helpful?

YesNo⌘I

## 工具流式输出

### 来源元数据

- 官方地址：https://docs.bigmodel.cn/cn/guide/capabilities/stream-tool
- 抓取时间：2026-08-07T14:38:19.512Z
- 内容哈希：6082e2b3cb751c05ce40b4bc28279389d3ef1f1f3972751535f728897ff91106
- 抓取方式：http

### 官方正文

流式工具调用（Stream Tool Call）是智谱最新模型的特性，允许在工具调用过程中实时获取推理过程、回答内容和工具调用信息，提供更好的用户体验和实时反馈。

工具调用在最新 GLM-5.2、GLM-5.1、GLM-5、GLM-4.7 模型中现在支持开启响应的流式输出。这允许开发者在调用 chat.completions 时，在不进行缓冲或JSON验证的情况下流式传输工具使用参数，从而减少调用延迟，提供更好的用户体验。

- stream=True: 启用流式输出，必须设置为 True

- tool_stream=True: 启用工具调用流式输出

- model: 使用支持工具调用的模型

流式响应中的 delta 对象包含以下字段：

- reasoning_content: 模型推理过程的文本内容

- content: 模型回答的文本内容

- tool_calls: 工具调用信息，包含函数名和参数

通过设置 tool_stream=True 参数，可以启用流式工具调用功能：
- Python SDK

安装 SDK# 安装最新版本
pip install zai-sdk

# 或指定版本
pip install zai-sdk==0.2.3

验证安装import zai
print(zai.__version__)

完整示例from zai import ZhipuAiClient

# 初始化客户端
client = ZhipuAiClient(api_key=&#x27;YOUR_API_KEY&#x27;)

# 创建流式工具调用请求
response = client.chat.completions.create(
model="glm-5.2", # 使用支持工具调用的模型
messages=[
{"role": "user", "content": "北京天气怎么样"},
],
tools=[
{
"type": "function",
"function": {
"name": "get_weather",
"description": "获取指定地点当前的天气情况",
"parameters": {
"type": "object",
"properties": {
"location": {"type": "string", "description": "城市，例如：北京、上海"},
"unit": {"type": "string", "enum": ["celsius", "fahrenheit"]}
},
"required": ["location"]
}
}
}
],
stream=True, # 启用流式输出
tool_stream=True # 启用工具调用流式输出
)

# 初始化变量用于收集流式数据
reasoning_content = "" # 推理过程内容
content = "" # 回答内容
final_tool_calls = {} # 工具调用信息
reasoning_started = False # 推理过程开始标志
content_started = False # 内容输出开始标志

# 处理流式响应
for chunk in response:
if not chunk.choices:
continue

delta = chunk.choices[0].delta

# 处理流式推理过程输出
if hasattr(delta, &#x27;reasoning_content&#x27;) and delta.reasoning_content:
if not reasoning_started and delta.reasoning_content.strip():
print("\n🧠 思考过程：")
reasoning_started = True
reasoning_content += delta.reasoning_content
print(delta.reasoning_content, end="", flush=True)

# 处理流式回答内容输出
if hasattr(delta, &#x27;content&#x27;) and delta.content:
if not content_started and delta.content.strip():
print("\n\n💬 回答内容：")
content_started = True
content += delta.content
print(delta.content, end="", flush=True)

# 处理流式工具调用信息
if delta.tool_calls:
for tool_call in delta.tool_calls:
index = tool_call.index
if index not in final_tool_calls:
# 新的工具调用
final_tool_calls[index] = tool_call
final_tool_calls[index].function.arguments = tool_call.function.arguments
else:
# 追加工具调用参数（流式构建）
final_tool_calls[index].function.arguments += tool_call.function.arguments

# 输出最终的工具调用信息
if final_tool_calls:
print("\n📋 命中 Function Calls :")
for index, tool_call in final_tool_calls.items():
print(f" {index}: 函数名: {tool_call.function.name}, 参数: {tool_call.function.arguments}")

- 实时显示查询进度

- 改善等待体验

- 实时代码分析过程

- 显示工具调用链

Was this page helpful?

YesNo⌘I

## 流式消息

### 来源元数据

- 官方地址：https://docs.bigmodel.cn/cn/guide/capabilities/streaming
- 抓取时间：2026-08-07T14:38:19.657Z
- 内容哈希：621f8cb43ac815fb6a51386c3be54427b0ec3448ee240defbbbede4af026aee3
- 抓取方式：http

### 官方正文

流式消息（Streaming）允许在模型生成响应时实时获取内容，而不需要等待完整响应生成完毕。这种方式可以显著改善用户体验，特别是在生成长文本内容时，用户可以立即看到输出开始出现。

流式消息采用增量生成机制，在生成过程中将内容分块实时传输，而非等待完整响应生成后一次性返回。这种机制使得开发者可以：

- 实时响应：无需等待完整响应，内容逐步显示

- 改善体验：减少用户等待时间，提供即时反馈

- 降低延迟：内容生成即传输，减少感知延迟

- 灵活处理：可以在接收过程中进行实时处理和展示

- stream=True: 启用流式输出，必须设置为 True

- model: 支持流式输出的模型

流式响应采用服务器发送事件（Server-Sent Events, SSE）格式，每个事件包含：

- choices[0].delta.content: 增量文本内容

- choices[0].delta.reasoning_content: 增量思考内容

- choices[0].finish_reason: 完成原因（仅在最后一个chunk中出现）

- usage: 令牌使用统计（仅在最后一个chunk中出现）

- cURL

- Python

curl --location &#x27;https://open.bigmodel.cn/api/paas/v4/chat/completions&#x27; \
--header &#x27;Authorization: Bearer YOUR_API_KEY&#x27; \
--header &#x27;Content-Type: application/json&#x27; \
--data &#x27;{
"model": "glm-5.2",
"messages": [
{
"role": "user",
"content": "写一首关于春天的诗"
}
],
"stream": true
}&#x27;

安装 SDK# 安装最新版本
pip install zai-sdk

# 或指定版本
pip install zai-sdk==0.2.3

验证安装import zai
print(zai.__version__)

完整示例from zai import ZhipuAiClient

# 初始化客户端
client = ZhipuAiClient(api_key=&#x27;YOUR_API_KEY&#x27;)

# 创建流式消息请求
response = client.chat.completions.create(
model="glm-5.2",
messages=[
{"role": "user", "content": "写一首关于春天的诗"}
],
stream=True # 启用流式输出
)

# 处理流式响应
full_content = ""
for chunk in response:
if not chunk.choices:
continue

delta = chunk.choices[0].delta

# 处理增量内容
if hasattr(delta, &#x27;content&#x27;) and delta.content:
full_content += delta.content
print(delta.content, end="", flush=True)

# 检查是否完成
if chunk.choices[0].finish_reason:
print(f"\n\n完成原因: {chunk.choices[0].finish_reason}")
if hasattr(chunk, &#x27;usage&#x27;) and chunk.usage:
print(f"令牌使用: 输入 {chunk.usage.prompt_tokens}, 输出 {chunk.usage.completion_tokens}")

print(f"\n\n完整内容:\n{full_content}")

流式响应的格式如下：
data: {"id":"1","created":1677652288,"model":"glm-5.2","choices":[{"index":0,"delta":{"content":"春"},"finish_reason":null}]}

data: {"id":"1","created":1677652288,"model":"glm-5.2","choices":[{"index":0,"delta":{"content":"天"},"finish_reason":null}]}

data: {"id":"1","created":1677652288,"model":"glm-5.2","choices":[{"index":0,"delta":{"content":"来"},"finish_reason":null}]}

...

data: {"id":"1","created":1677652288,"model":"glm-5.2","choices":[{"index":0,"finish_reason":"stop","delta":{"role":"assistant","content":""}}],"usage":{"prompt_tokens":8,"completion_tokens":262,"total_tokens":270,"prompt_tokens_details":{"cached_tokens":0}}}

data: [DONE]

- 实时对话体验

- 逐字显示回复

- 减少等待时间

- 文章写作助手

- 代码生成工具

- 创意内容创作

- 在线答疑系统

- 学习辅导工具

- 知识问答平台

- 智能客服机器人

- 实时问题解答

- 用户支持系统

Was this page helpful?

YesNo⌘I

## 结构化输出

### 来源元数据

- 官方地址：https://docs.bigmodel.cn/cn/guide/capabilities/struct-output
- 抓取时间：2026-08-07T14:38:19.794Z
- 内容哈希：16282fd42726f45dc90098a6638982b0efbf236473c4ff452f3c427447562989
- 抓取方式：http

### 官方正文

结构化输出（JSON 模式）可以确保 AI 返回符合预定义格式的 JSON 数据，为程序化处理 AI 输出提供可靠保障。

结构化输出功能为 AI 模型提供了严格的数据格式控制能力，支持多种复杂的数据结构和验证需求。

- response_format: 指定响应格式，设置为 {"type": "json_object"} 启用 JSON 模式

- model: 使用支持结构化输出的模型

- messages: 在系统消息中定义期望的 JSON 结构和字段要求

安装 SDK
# 安装最新版本
pip install zai-sdk

# 或指定版本
pip install zai-sdk==0.2.3

验证安装
import zai
print(zai.__version__)

完整示例
以下是一个完整的结构化输出示例，演示如何进行情感分析并返回结构化的 JSON 结果：
from zai import ZhipuAiClient
import json

# 初始化客户端
client = ZhipuAiClient(api_key="YOUR_API_KEY")

# 基础 JSON 模式
response = client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": """
你是一个情感分析专家。请按照以下 JSON 格式返回分析结果：
{
"sentiment": "positive/negative/neutral",
"confidence": 0.95,
"emotions": ["joy", "excitement"],
"keywords": ["天气", "心情"],
"analysis": "详细分析说明"
}
"""
},
{
"role": "user",
"content": "请分析这句话的情感：&#x27;今天天气真好，心情很愉快！&#x27;"
}
],
response_format={
"type": "json_object"
}
)

# 解析结果
result = json.loads(response.choices[0].message.content)
print(f"情感: {result[&#x27;sentiment&#x27;]}")
print(f"置信度: {result[&#x27;confidence&#x27;]}")
print(f"情绪: {result[&#x27;emotions&#x27;]}")

- 简单JSON输出

- 指定JSON结构

- Schema验证

简单 JSON 输出from zai import ZhipuAiClient

client = ZhipuAiClient(api_key="YOUR_API_KEY")

# 基础 JSON 模式
response = client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "user",
"content": "请分析这句话的情感：&#x27;今天天气真好，心情很愉快！&#x27;"
}
],
response_format={
"type": "json_object"
}
)

import json
result = json.loads(response.choices[0].message.content)
print(result)

# 指定具体的 JSON 结构
response = client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": """
你是一个情感分析专家。请按照以下 JSON 格式返回分析结果：
{
"sentiment": "positive/negative/neutral",
"confidence": 0.95,
"emotions": ["joy", "excitement"],
"keywords": ["天气", "心情"],
"analysis": "详细分析说明"
}
"""
},
{
"role": "user",
"content": "请分析这句话的情感：&#x27;今天天气真好，心情很愉快！&#x27;"
}
],
response_format={
"type": "json_object"
}
)

result = json.loads(response.choices[0].message.content)
print(f"情感: {result[&#x27;sentiment&#x27;]}")
print(f"置信度: {result[&#x27;confidence&#x27;]}")
print(f"情绪: {result[&#x27;emotions&#x27;]}")

import jsonschema
from jsonschema import validate

# 定义 JSON Schema
schema = {
"type": "object",
"properties": {
"sentiment": {
"type": "string",
"enum": ["positive", "negative", "neutral"]
},
"confidence": {
"type": "number",
"minimum": 0,
"maximum": 1
},
"emotions": {
"type": "array",
"items": {"type": "string"}
},
"keywords": {
"type": "array",
"items": {"type": "string"}
},
"analysis": {
"type": "string"
}
},
"required": ["sentiment", "confidence", "analysis"]
}

def analyze_sentiment_with_validation(text):
"""带验证的情感分析"""
response = client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": f"""
请按照以下 JSON Schema 格式返回情感分析结果：
{json.dumps(schema, indent=2, ensure_ascii=False)}
"""
},
{
"role": "user",
"content": f"请分析这句话的情感：&#x27;{text}&#x27;"
}
],
response_format={"type": "json_object"}
)

try:
result = json.loads(response.choices[0].message.content)
# 验证 JSON 结构
validate(instance=result, schema=schema)
return result
except jsonschema.exceptions.ValidationError as e:
print(f"JSON 验证失败: {e}")
return None
except json.JSONDecodeError as e:
print(f"JSON 解析失败: {e}")
return None

# 使用示例
result = analyze_sentiment_with_validation("今天天气真好，心情很愉快！")
if result:
print("分析结果:", result)

在使用 JSON 模式进行数据提取时，请确保输入数据的质量和格式，以获得最佳的提取效果。
数据提取和结构化完整实现

class DataExtractor:
def __init__(self, api_key):
self.client = ZhipuAiClient(api_key=api_key)

def extract_contact_info(self, text):
"""提取联系信息"""
schema = {
"type": "object",
"properties": {
"contacts": {
"type": "array",
"items": {
"type": "object",
"properties": {
"name": {"type": "string"},
"phone": {"type": "string"},
"email": {"type": "string"},
"company": {"type": "string"},
"position": {"type": "string"},
"address": {"type": "string"}
},
"required": ["name"]
}
},
"total_count": {"type": "integer"},
"extraction_confidence": {"type": "number"}
},
"required": ["contacts", "total_count"]
}

response = self.client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": f"""
你是一个信息提取专家。请从文本中提取所有联系信息，
按照以下JSON格式返回：
{json.dumps(schema, indent=2, ensure_ascii=False)}

注意：
- 如果某个字段没有信息，不要包含该字段
- phone字段应该是标准化的电话号码格式
- email字段应该是有效的邮箱地址
- extraction_confidence表示提取的整体置信度(0-1)
"""
},
{
"role": "user",
"content": f"请从以下文本中提取联系信息：\n\n{text}"
}
],
response_format={"type": "json_object"}
)

try:
result = json.loads(response.choices[0].message.content)["properties"]
validate(instance=result, schema=schema)
return result
except Exception as e:
print(f"提取失败: {e}")
return None

def extract_product_info(self, product_description):
"""提取产品信息"""
schema = {
"type": "object",
"properties": {
"product_name": {"type": "string"},
"brand": {"type": "string"},
"category": {"type": "string"},
"price": {
"type": "object",
"properties": {
"amount": {"type": "number"},
"currency": {"type": "string"},
"original_price": {"type": "number"},
"discount": {"type": "number"}
}
},
"specifications": {
"type": "object",
"additionalProperties": True
},
"features": {
"type": "array",
"items": {"type": "string"}
},
"availability": {
"type": "object",
"properties": {
"in_stock": {"type": "boolean"},
"quantity": {"type": "integer"},
"shipping_time": {"type": "string"}
}
},
"ratings": {
"type": "object",
"properties": {
"average_rating": {"type": "number"},
"total_reviews": {"type": "integer"}
}
}
},
"required": ["product_name"]
}

response = self.client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": f"""
请从产品描述中提取结构化信息，按照以下格式返回：
{json.dumps(schema, indent=2, ensure_ascii=False)}

注意：
- 价格信息要准确提取数值和货币单位
- specifications中包含所有技术规格
- features列出主要功能特点
- 如果信息不明确，不要猜测
"""
},
{
"role": "user",
"content": f"产品描述：\n{product_description}"
}
],
response_format={"type": "json_object"}
)

try:
result = json.loads(response.choices[0].message.content)
validate(instance=result, schema=schema)
return result
except Exception as e:
print(f"产品信息提取失败: {e}")
return None

def extract_event_info(self, event_text):
"""提取事件信息"""
schema = {
"type": "object",
"properties": {
"events": {
"type": "array",
"items": {
"type": "object",
"properties": {
"title": {"type": "string"},
"description": {"type": "string"},
"start_time": {"type": "string"},
"end_time": {"type": "string"},
"location": {"type": "string"},
"organizer": {"type": "string"},
"participants": {
"type": "array",
"items": {"type": "string"}
},
"category": {"type": "string"},
"priority": {
"type": "string",
"enum": ["high", "medium", "low"]
},
"status": {
"type": "string",
"enum": ["scheduled", "ongoing", "completed", "cancelled"]
}
},
"required": ["title", "start_time"]
}
}
},
"required": ["events"]
}

response = self.client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": f"""
请从文本中提取所有事件信息，按照以下格式返回：
{json.dumps(schema, indent=2, ensure_ascii=False)}

时间格式要求：
- 使用ISO 8601格式：YYYY-MM-DDTHH:MM:SS
- 如果只有日期，使用：YYYY-MM-DD
- 如果时间不明确，尽量推断合理的时间
"""
},
{
"role": "user",
"content": f"请提取以下文本中的事件信息：\n\n{event_text}"
}
],
response_format={"type": "json_object"}
)

try:
result = json.loads(response.choices[0].message.content)
validate(instance=result, schema=schema)
return result
except Exception as e:
print(f"事件信息提取失败: {e}")
return None

# 使用示例
extractor = DataExtractor("YOUR_API_KEY")

# 提取联系信息
contact_text = """
张三，手机：13800138000，邮箱：zhangsan@example.com，
在北京科技有限公司担任技术总监。
公司地址：北京市朝阳区科技园区123号。

李四，电话：010-12345678，工作邮箱：lisi@company.com，
是上海创新公司的产品经理。
"""

contacts = extractor.extract_contact_info(contact_text)
if contacts:
print(f"提取到 {contacts[&#x27;total_count&#x27;]} 个联系人")
for contact in contacts[&#x27;contacts&#x27;]:
print(f"姓名: {contact[&#x27;name&#x27;]}")
if &#x27;phone&#x27; in contact:
print(f"电话: {contact[&#x27;phone&#x27;]}")

API响应格式化完整实现

class APIResponseFormatter:
def __init__(self, api_key):
self.client = ZhipuAiClient(api_key=api_key)

def format_search_results(self, query, raw_results):
"""格式化搜索结果"""
schema = {
"type": "object",
"properties": {
"query": {"type": "string"},
"total_results": {"type": "integer"},
"results": {
"type": "array",
"items": {
"type": "object",
"properties": {
"title": {"type": "string"},
"url": {"type": "string"},
"snippet": {"type": "string"},
"relevance_score": {"type": "number"},
"source_type": {"type": "string"},
"publish_date": {"type": "string"},
"tags": {
"type": "array",
"items": {"type": "string"}
}
},
"required": ["title", "url", "snippet"]
}
},
"suggestions": {
"type": "array",
"items": {"type": "string"}
},
"filters": {
"type": "object",
"properties": {
"date_range": {"type": "string"},
"source_types": {
"type": "array",
"items": {"type": "string"}
},
"languages": {
"type": "array",
"items": {"type": "string"}
}
}
}
},
"required": ["query", "total_results", "results"]
}

response = self.client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": f"""
请将搜索结果格式化为标准的JSON格式：
{json.dumps(schema, indent=2, ensure_ascii=False)}

要求：
- 计算每个结果的相关性评分(0-1)
- 识别内容类型(article, video, image, document等)
- 提取发布日期(如果有)
- 生成相关标签
- 提供搜索建议
"""
},
{
"role": "user",
"content": f"查询: {query}\n\n原始结果:\n{raw_results}"
}
],
response_format={"type": "json_object"}
)

try:
result = json.loads(response.choices[0].message.content)
validate(instance=result, schema=schema)
return result
except Exception as e:
print(f"格式化失败: {e}")
return None

def format_analytics_data(self, raw_data, metrics):
"""格式化分析数据"""
schema = {
"type": "object",
"properties": {
"summary": {
"type": "object",
"properties": {
"total_records": {"type": "integer"},
"date_range": {
"type": "object",
"properties": {
"start_date": {"type": "string"},
"end_date": {"type": "string"}
}
},
"key_insights": {
"type": "array",
"items": {"type": "string"}
}
}
},
"metrics": {
"type": "object",
"additionalProperties": {
"type": "object",
"properties": {
"current_value": {"type": "number"},
"previous_value": {"type": "number"},
"change_percentage": {"type": "number"},
"trend": {
"type": "string",
"enum": ["up", "down", "stable"]
},
"unit": {"type": "string"}
}
}
},
"time_series": {
"type": "array",
"items": {
"type": "object",
"properties": {
"timestamp": {"type": "string"},
"values": {
"type": "object",
"additionalProperties": {"type": "number"}
}
}
}
},
"segments": {
"type": "array",
"items": {
"type": "object",
"properties": {
"name": {"type": "string"},
"value": {"type": "number"},
"percentage": {"type": "number"},
"color": {"type": "string"}
}
}
}
},
"required": ["summary", "metrics"]
}

response = self.client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": f"""
请将分析数据格式化为标准格式：
{json.dumps(schema, indent=2, ensure_ascii=False)}

关注指标：{&#x27;, &#x27;.join(metrics)}

要求：
- 计算变化百分比和趋势
- 提供关键洞察
- 时间序列数据按时间排序
- 分段数据包含百分比
"""
},
{
"role": "user",
"content": f"原始数据：\n{raw_data}"
}
],
response_format={"type": "json_object"}
)

try:
result = json.loads(response.choices[0].message.content)
validate(instance=result, schema=schema)
return result
except Exception as e:
print(f"分析数据格式化失败: {e}")
return None

# 使用示例
formatter = APIResponseFormatter("YOUR_API_KEY")

# 格式化搜索结果
raw_search = """
1. Python编程入门教程 - https://example.com/python-tutorial
详细介绍Python基础语法和编程概念...

2. Python数据分析实战 - https://example.com/python-data
使用pandas和numpy进行数据处理...
"""

formatted_results = formatter.format_search_results("Python教程", raw_search)
if formatted_results:
print(f"找到 {formatted_results[&#x27;total_results&#x27;]} 个结果")
for result in formatted_results[&#x27;results&#x27;]:
print(f"标题: {result[&#x27;title&#x27;]}")
print(f"相关性: {result[&#x27;relevance_score&#x27;]}")

配置管理和验证完整实现

class ConfigurationManager:
def __init__(self, api_key):
self.client = ZhipuAiClient(api_key=api_key)

def parse_config_file(self, config_text, config_type="general"):
"""解析配置文件"""
schemas = {
"database": {
"type": "object",
"properties": {
"connections": {
"type": "array",
"items": {
"type": "object",
"properties": {
"name": {"type": "string"},
"host": {"type": "string"},
"port": {"type": "integer"},
"database": {"type": "string"},
"username": {"type": "string"},
"ssl": {"type": "boolean"},
"pool_size": {"type": "integer"}
},
"required": ["name", "host", "database"]
}
},
"settings": {
"type": "object",
"properties": {
"timeout": {"type": "integer"},
"retry_attempts": {"type": "integer"},
"log_level": {
"type": "string",
"enum": ["DEBUG", "INFO", "WARNING", "ERROR"]
}
}
}
},
"required": ["connections"]
},
"api": {
"type": "object",
"properties": {
"endpoints": {
"type": "array",
"items": {
"type": "object",
"properties": {
"name": {"type": "string"},
"url": {"type": "string"},
"method": {
"type": "string",
"enum": ["GET", "POST", "PUT", "DELETE"]
},
"headers": {"type": "object"},
"timeout": {"type": "integer"},
"rate_limit": {"type": "integer"}
},
"required": ["name", "url", "method"]
}
},
"authentication": {
"type": "object",
"properties": {
"type": {
"type": "string",
"enum": ["bearer", "basic", "api_key"]
},
"credentials": {"type": "object"}
}
}
},
"required": ["endpoints"]
}
}

schema = schemas.get(config_type, {
"type": "object",
"additionalProperties": True
})

response = self.client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": f"""
请解析配置文件并转换为JSON格式：
{json.dumps(schema, indent=2, ensure_ascii=False)}

配置类型：{config_type}

要求：
- 识别配置项和值
- 转换数据类型（字符串、数字、布尔值）
- 处理数组和嵌套对象
- 验证必需字段
- 提供默认值（如适用）
"""
},
{
"role": "user",
"content": f"配置文件内容：\n{config_text}"
}
],
response_format={"type": "json_object"}
)

try:
result = json.loads(response.choices[0].message.content)
validate(instance=result, schema=schema)
return result
except Exception as e:
print(f"配置解析失败: {e}")
return None

def validate_configuration(self, config_data, validation_rules):
"""验证配置"""
response = self.client.chat.completions.create(
model="glm-5.2",
messages=[
{
"role": "system",
"content": f"""
请验证配置数据并返回验证结果：

返回格式：
{{
"is_valid": true/false,
"errors": [
{{
"field": "字段名",
"error": "错误描述",
"severity": "error/warning/info"
}}
],
"warnings": [
{{
"field": "字段名",
"message": "警告信息"
}}
],
"suggestions": [
"改进建议1",
"改进建议2"
]
}}

验证规则：{validation_rules}
"""
},
{
"role": "user",
"content": f"配置数据：\n{json.dumps(config_data, indent=2, ensure_ascii=False)}"
}
],
response_format={"type": "json_object"}
)

try:
result = json.loads(response.choices[0].message.content)
return result
except Exception as e:
print(f"配置验证失败: {e}")
return None

# 使用示例
config_manager = ConfigurationManager("YOUR_API_KEY")

# 解析数据库配置
db_config_text = """
[database]
host = localhost
port = 5432
database = myapp
username = admin
ssl = true
pool_size = 10

[settings]
timeout = 30
retry_attempts = 3
log_level = INFO
"""

config = config_manager.parse_config_file(db_config_text, "database")
if config:
print("解析的配置:", json.dumps(config, indent=2, ensure_ascii=False))

# 验证配置
validation_rules = [
"端口号必须在1-65535范围内",
"数据库名不能为空",
"连接池大小应该大于0",
"超时时间应该合理（1-300秒）"
]

validation_result = config_manager.validate_configuration(config, validation_rules)
if validation_result:
print(f"配置有效性: {validation_result[&#x27;is_valid&#x27;]}")
if validation_result[&#x27;errors&#x27;]:
print("错误:", validation_result[&#x27;errors&#x27;])
if validation_result[&#x27;warnings&#x27;]:
print("警告:", validation_result[&#x27;warnings&#x27;])

- 明确性：字段名称和类型要清晰明确

- 完整性：包含所有必要的验证规则

- 灵活性：考虑未来的扩展需求

- 多层验证：Schema验证 + 业务逻辑验证

- 降级方案：准备简化的备用Schema

- 日志记录：详细记录错误信息

JSON模式要求AI严格按照指定格式输出，但在某些复杂场景下可能影响回答的自然性。建议在功能性和用户体验之间找到平衡点。
设计JSON Schema时，建议从简单结构开始，逐步增加复杂性。同时，为关键字段提供详细的描述和示例，有助于AI更好地理解和生成符合要求的JSON数据。Was this page helpful?

YesNo⌘I
