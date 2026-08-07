# API 参考

本文件由官方页面采集器生成，正文仅保留官方来源内容。

## 创建对话请求（OpenAI）

### 来源元数据

- 官方地址：https://docs.siliconflow.cn/cn/api-reference/chat-completions/chat-completions
- 抓取时间：2026-08-07T14:37:45.273Z
- 内容哈希：6a2d0ed7b5bc68ec899d7c9e93dfae4ec436e6994e18a1dab23ef7483fc887dc
- 抓取方式：http

### 官方正文

cURL

Default

curl --request POST \
--url https://api.siliconflow.cn/v1/chat/completions \
-H "Content-Type: application/json" \
-H "Authorization: Bearer YOUR_API_KEY" \
-d '{
"model": "Pro/zai-org/GLM-4.7",
"messages": [
{"role": "system", "content": "你是一个有用的助手"},
{"role": "user", "content": "你好，请介绍一下你自己"}
]
}'

200

Default

{
"id": "019bdaa55225ef854b320e9b838f77ce",
"object": "chat.completion",
"created": 1768899826,
"model": "Pro/zai-org/GLM-4.7",
"choices": [
{
"index": 0,
"message": {
"role": "assistant",
"content": "你好！...",
"reasoning_content": "..."
},
"finish_reason": "stop"
}
],
"usage": {
"prompt_tokens": 15,
"completion_tokens": 1540,
"total_tokens": 1555,
"completion_tokens_details": {
"reasoning_tokens": 1190
},
"prompt_tokens_details": {
"cached_tokens": 0
},
"prompt_cache_hit_tokens": 0,
"prompt_cache_miss_tokens": 15
},
"system_fingerprint": ""
}

POST/chat/completionscURL

Default

curl --request POST \
--url https://api.siliconflow.cn/v1/chat/completions \
-H "Content-Type: application/json" \
-H "Authorization: Bearer YOUR_API_KEY" \
-d '{
"model": "Pro/zai-org/GLM-4.7",
"messages": [
{"role": "system", "content": "你是一个有用的助手"},
{"role": "user", "content": "你好，请介绍一下你自己"}
]
}'

200

Default

{
"id": "019bdaa55225ef854b320e9b838f77ce",
"object": "chat.completion",
"created": 1768899826,
"model": "Pro/zai-org/GLM-4.7",
"choices": [
{
"index": 0,
"message": {
"role": "assistant",
"content": "你好！...",
"reasoning_content": "..."
},
"finish_reason": "stop"
}
],
"usage": {
"prompt_tokens": 15,
"completion_tokens": 1540,
"total_tokens": 1555,
"completion_tokens_details": {
"reasoning_tokens": 1190
},
"prompt_tokens_details": {
"cached_tokens": 0
},
"prompt_cache_hit_tokens": 0,
"prompt_cache_miss_tokens": 15
},
"system_fingerprint": ""
}

​AuthorizationstringheaderrequiredUse the following format for authentication: Bearer

application/json- LLM

- VLM

​modelstringrequiredCorresponding Model Name. We periodically update our models to enhance service quality. Changes may include model on/offlining or capability adjustments. We will strive to notify you via announcements or push messages. For a complete list of available models, please check the Models.

Example:"Pro/zai-org/GLM-4.7"

​messagesobject[]requiredA list of messages comprising the conversation so far.

Required array length: 1 - 10 elementsShow child attributes

​streambooleanIf set, tokens are returned as Server-Sent Events as they are made available. Stream terminates with data: [DONE]

Example:false

​max_tokensintegerThe maximum number of tokens to generate. Ensure that input tokens + max_tokens do not exceed the model’s context window. As some services are still being updated, avoid setting max_tokens to the window’s upper bound; reserve ~10k tokens as buffer for input and system overhead. See Models(https://cloud.siliconflow.cn/models) for details.

Example:4096

​enable_thinkingbooleanSwitches between thinking and non-thinking modes. This field supports the following models:

- Pro/zai-org/GLM-5
- Pro/zai-org/GLM-4.7
- deepseek-ai/DeepSeek-V3.2
- Pro/deepseek-ai/DeepSeek-V3.2
- zai-org/GLM-4.6
- Qwen/Qwen3-8B
- Qwen/Qwen3-14B
- Qwen/Qwen3-32B
- Qwen/Qwen3-30B-A3B
- tencent/Hunyuan-A13B-Instruct
- zai-org/GLM-4.5V
- deepseek-ai/DeepSeek-V3.1-Terminus
- Pro/deepseek-ai/DeepSeek-V3.1-Terminus
- Qwen/Qwen3.5-397B-A17B
- Qwen/Qwen3.5-122B-A10B
- Qwen/Qwen3.5-35B-A3B
- Qwen/Qwen3.5-27B
- Qwen/Qwen3.5-9B
- Qwen/Qwen3.5-4B

Example:false

​thinking_budgetintegerMaximum number of tokens for chain-of-thought output. This field applies to most Reasoning models.

Required range: 128 <= x <= 32768Example:4096

​reasoning_effortenum<string>This field only applies to deepseek-ai/DeepSeek-V4-Flash.
In thinking mode, the default effort for regular requests is high; for certain complex agent-type requests (such as Claude Code, OpenCode), the effort is automatically set to max.
In thinking mode, for compatibility reasons, low and medium are mapped to high, and xhigh is mapped to max.

Available options: high, max Example:"high"

​min_pnumber<float>Dynamic filtering threshold that adapts based on token probabilities.This field only applies to Qwen3.

Required range: 0 <= x <= 1Example:0.05

​stopstringstring[]stringstring[]Up to 4 sequences where the API will stop generating further tokens. The returned text will not contain the stop sequence.

Example:null

​temperaturenumber<float>Determines the degree of randomness in the response.

Example:0.7

​top_pnumber<float>default:0.7The top_p (nucleus) parameter is used to dynamically adjust the number of choices for each predicted token based on the cumulative probabilities.

Example:0.7

​top_knumber<float>Example:50

​frequency_penaltynumber<float>Example:0.5

​nintegerNumber of generations to return

Example:1

​response_formatobjectAn object specifying the format that the model must output.

Show child attributes

​toolsobject[]A list of tools the model may call. Currently, only functions are supported as a tool. Use this to provide a list of functions the model may generate JSON inputs for. A max of 128 functions are supported.

Show child attributes

200application/jsonThe response from the model. The response header contains the x-siliconcloud-trace-id field, which serves as a unique identifier for tracing requests, facilitating log queries and issue troubleshooting.

​idstring​choicesobject[]Show child attributes

​usageobjectShow child attributes

​createdinteger​modelstring​objectenum<string>Available options: chat.completion ⌘I
