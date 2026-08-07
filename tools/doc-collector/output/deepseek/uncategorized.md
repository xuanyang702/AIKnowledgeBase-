# 未分类官方页面

本文件由官方页面采集器生成，正文仅保留官方来源内容。

## Your First API Call

### 来源元数据

- 官方地址：https://api-docs.deepseek.com/
- 抓取时间：2026-08-07T14:37:13.778Z
- 内容哈希：59b417c081f4b075d95e9f240f1509f146022f048d68025ebc6b8d30ffcc5db9
- 抓取方式：http

### 官方正文

# Your First API Call

On this page
The DeepSeek API uses an API format compatible with OpenAI/Anthropic. By modifying the configuration, you can use the OpenAI/Anthropic SDK or softwares compatible with the OpenAI/Anthropic API to access the DeepSeek API.

PARAMVALUE

base_url (OpenAI)https://api.deepseek.com

base_url (Anthropic)https://api.deepseek.com/anthropic

api_keyapply for an API key

model(1)deepseek-v4-flash
deepseek-v4-pro

(1) The deepseek-v4-flash model has been updated to DeepSeek-V4-Flash-0731. The calling method remains unchanged — simply use deepseek-v4-flash to access the latest version.

The DeepSeek API is supported by many popular AI agent and coding assistant tools. If you use tools like Claude Code, GitHub Copilot, or OpenCode, you can use DeepSeek as the backend model directly — no code required.

See the Agent Integrations Guide for details.

Once you have obtained an API key, you can access the DeepSeek model using the following example scripts in the OpenAI API format. This is a non-stream example, you can set the stream parameter to true to get stream response.

For examples using the Anthropic API format, please refer to Anthropic API.

- curl

- python

- nodejs

curl https://api.deepseek.com/chat/completions \
-H "Content-Type: application/json" \
-H "Authorization: Bearer ${DEEPSEEK_API_KEY}" \
-d &#x27;{
"model": "deepseek-v4-pro",
"messages": [
{"role": "system", "content": "You are a helpful assistant."},
{"role": "user", "content": "Hello!"}
],
"thinking": {"type": "enabled"},
"reasoning_effort": "high",
"stream": false
}&#x27;

# Please install OpenAI SDK first: `pip3 install openai`
import os
from openai import OpenAI

client = OpenAI(
api_key=os.environ.get(&#x27;DEEPSEEK_API_KEY&#x27;),
base_url="https://api.deepseek.com")

response = client.chat.completions.create(
model="deepseek-v4-pro",
messages=[
{"role": "system", "content": "You are a helpful assistant"},
{"role": "user", "content": "Hello"},
],
stream=False,
reasoning_effort="high",
extra_body={"thinking": {"type": "enabled"}}
)

print(response.choices[0].message.content)

// Please install OpenAI SDK first: `npm install openai`

import OpenAI from "openai";

const openai = new OpenAI({
baseURL: &#x27;https://api.deepseek.com&#x27;,
apiKey: process.env.DEEPSEEK_API_KEY,
});

async function main() {
const completion = await openai.chat.completions.create({
messages: [{ role: "system", content: "You are a helpful assistant." }],
model: "deepseek-v4-pro",
thinking: {"type": "enabled"},
reasoning_effort: "high",
stream: false,
});

console.log(completion.choices[0].message.content);
}

main();

- Integrate with Agent Tools

- Invoke The Chat API

## Chat Prefix Completion (Beta)

### 来源元数据

- 官方地址：https://api-docs.deepseek.com/guides/chat_prefix_completion/
- 抓取时间：2026-08-07T14:37:15.412Z
- 内容哈希：84fa08fb9fa5249af73727305ef2c9f36d18db717408f5e37ff62773992b5d4e
- 抓取方式：http

### 官方正文

# Chat Prefix Completion (Beta)

On this page
The chat prefix completion follows the Chat Completion API, where users provide an assistant&#x27;s prefix message for the model to complete the rest of the message.

- When using chat prefix completion, users must ensure that the role of the last message in the messages list is assistant and set the prefix parameter of the last message to True.

- The user needs to set base_url="https://api.deepseek.com/beta" to enable the Beta feature.

Below is a complete Python code example for chat prefix completion. In this example, we set the prefix message of the assistant to "```python\n" to force the model to output Python code, and set the stop parameter to [&#x27;```&#x27;] to prevent additional explanations from the model.

from openai import OpenAI

client = OpenAI(
api_key="<your api key>",
base_url="https://api.deepseek.com/beta",
)

messages = [
{"role": "user", "content": "Please write quick sort code"},
{"role": "assistant", "content": "```python\n", "prefix": True}
]
response = client.chat.completions.create(
model="deepseek-v4-pro",
messages=messages,
stop=["```"],
)
print(response.choices[0].message.content)

- Notice

- Sample Code

## FIM Completion (Beta)

### 来源元数据

- 官方地址：https://api-docs.deepseek.com/guides/fim_completion/
- 抓取时间：2026-08-07T14:37:15.694Z
- 内容哈希：b75b34b51692091f7e838d48c31ef3272d42208103562c6797319807cb526344
- 抓取方式：http

### 官方正文

# FIM Completion (Beta)

On this page
In FIM (Fill In the Middle) completion, users can provide a prefix and a suffix (optional), and the model will complete the content in between. FIM is commonly used for content completion、code completion.

- The max tokens of FIM completion is 4K.

- The user needs to set base_url=https://api.deepseek.com/beta to enable the Beta feature.

Below is a complete Python code example for FIM completion. In this example, we provide the beginning and the end of a function to calculate the Fibonacci sequence, allowing the model to complete the content in the middle.

from openai import OpenAI

client = OpenAI(
api_key="<your api key>",
base_url="https://api.deepseek.com/beta",
)

response = client.completions.create(
model="deepseek-v4-pro",
prompt="def fib(a):",
suffix=" return fib(a-1) + fib(a-2)",
max_tokens=128
)
print(response.choices[0].text)

Continue is a VSCode plugin that supports code completion. You can refer to this document to configure Continue for using the code completion feature.

- Notice

- Sample Code

- Integration With Continue

## JSON Output

### 来源元数据

- 官方地址：https://api-docs.deepseek.com/guides/json_mode/
- 抓取时间：2026-08-07T14:37:16.292Z
- 内容哈希：b62cc73ab585e67c80459d5b728ec58eecd0365b9f57ffb515dd7e177c03eea0
- 抓取方式：http

### 官方正文

# JSON Output

On this page
In many scenarios, users need the model to output in strict JSON format to achieve structured output, facilitating subsequent parsing.

DeepSeek provides JSON Output to ensure the model outputs valid JSON strings.

To enable JSON Output, users should:

- Set the response_format parameter to {&#x27;type&#x27;: &#x27;json_object&#x27;}.

- Include the word "json" in the system or user prompt, and provide an example of the desired JSON format to guide the model in outputting valid JSON.

- Set the max_tokens parameter reasonably to prevent the JSON string from being truncated midway.

- When using the JSON Output feature, the API may occasionally return empty content. We are actively working on optimizing this issue. You can try modifying the prompt to mitigate such problems.

Here is the complete Python code demonstrating the use of JSON Output:

import json
from openai import OpenAI

client = OpenAI(
api_key="<your api key>",
base_url="https://api.deepseek.com",
)

system_prompt = """
The user will provide some exam text. Please parse the "question" and "answer" and output them in JSON format.

EXAMPLE INPUT:
Which is the highest mountain in the world? Mount Everest.

EXAMPLE JSON OUTPUT:
{
"question": "Which is the highest mountain in the world?",
"answer": "Mount Everest"
}
"""

user_prompt = "Which is the longest river in the world? The Nile River."

messages = [{"role": "system", "content": system_prompt},
{"role": "user", "content": user_prompt}]

response = client.chat.completions.create(
model="deepseek-v4-pro",
messages=messages,
response_format={
&#x27;type&#x27;: &#x27;json_object&#x27;
}
)

print(json.loads(response.choices[0].message.content))

The model will output:

{
"question": "Which is the longest river in the world?",
"answer": "The Nile River"
}

- Notice

- Sample Code

## Context Caching

### 来源元数据

- 官方地址：https://api-docs.deepseek.com/guides/kv_cache/
- 抓取时间：2026-08-07T14:37:16.862Z
- 内容哈希：02ede3c823d43f0b921c1d4a2361cbceb165dcf619d5d90ffd02f32ca64dfc74
- 抓取方式：http

### 官方正文

# Context Caching

On this page
The DeepSeek API Context Caching on Disk Technology is enabled by default for all users, allowing them to benefit without needing to modify their code.

Each user request will trigger the construction of a hard disk cache. If subsequent requests have overlapping prefixes with previous requests, the overlapping part will only be fetched from the cache, which counts as a "cache hit."

A cache hit requires that the corresponding prefix has already been "persisted" (written to the disk cache). Due to the Sliding Window Attention mechanism, the storage and matching of cached prefixes differs from before. Each cached prefix is an independent, complete unit. A subsequent request can only hit the cache if it fully matches a cache prefix unit.

-
Persistence at request boundaries: Each request will produce two cache prefix units at the end position of the user input and the end position of the model output. A subsequent request can hit the cache if it fully matches them.

-
Common prefix detection persistence: When the system detects a common prefix across multiple requests, it will persist that common prefix as an independent cache prefix unit. A subsequent request can hit the cache if it fully reuses that cache prefix unit.

-
Persistence at fixed token intervals: For long inputs or long outputs, the system will carve out cache prefix units at fixed token intervals, to avoid long prefixes from being completely uncacheable due to never reaching an end position.

Example 1: A user&#x27;s first-round request is A + B, and the second-round request is A + B + C. The second request can fully match the cache prefix unit A + B, hitting the cache for A + B. See Example 1 below.

Example 2: A user&#x27;s first-round request is A + B, and the second-round request is A + C. The second request cannot hit the cache, because A + C does not fully match the first round&#x27;s cache prefix unit (A + B). However, at this point the system will detect that the two requests share a common prefix A, and persist A as a cache prefix unit. When a third-round request A + D arrives, it can fully match the cache prefix unit A, hitting the cache for A. See Example 2 below.

First Request

messages: [
{"role": "system", "content": "You are a helpful assistant"},
{"role": "user", "content": "What is the capital of China?"}
]

Second Request

messages: [
{"role": "system", "content": "You are a helpful assistant"},
{"role": "user", "content": "What is the capital of China?"},
{"role": "assistant", "content": "The capital of China is Beijing."},
{"role": "user", "content": "What is the capital of the United States?"}
]

In this example, the second request can fully reuse the cache prefix unit from the first request, which will count as a "cache hit."

First Request

messages: [
{"role": "system", "content": "You are an experienced financial report analyst..."}
{"role": "user", "content": "<financial report content>\n\nPlease summarize the key information of this financial report."}
]

Second Request

messages: [
{"role": "system", "content": "You are an experienced financial report analyst..."}
{"role": "user", "content": "<financial report content>\n\nPlease analyze the profitability of this financial report."}
]

Third Request

messages: [
{"role": "system", "content": "You are an experienced financial report analyst..."}
{"role": "user", "content": "<financial report content>\n\nPlease analyze the ratio of the company&#x27;s revenue to expenses."}
]

In the above example, the first two requests will not hit the cache. After the first two requests are completed, the system will identify the system message + <financial report content> in the user message as a cache prefix unit and persist it. In the third request, since it fully matches the previously persisted cache prefix unit, it can hit the cache.

In the response from the DeepSeek API, we have added two fields in the usage section to reflect the cache hit status of the request:

-
prompt_cache_hit_tokens: The number of tokens in the input of this request that resulted in a cache hit.

-
prompt_cache_miss_tokens: The number of tokens in the input of this request that did not result in a cache hit.

The hard disk cache only matches the prefix part of the user&#x27;s input. The output is still generated through computation and inference, and it is influenced by parameters such as temperature, introducing randomness.

-
The cache system works on a "best-effort" basis and does not guarantee a 100% cache hit rate.

-
Cache construction takes seconds. Once the cache is no longer in use, it will be automatically cleared, usually within a few hours to a few days.

- Cache Persistence and Hit Rules- When cache prefixes are persisted:

- Example 1: Multi-round Conversation

- Example 2: Long Text Q&A

- Checking Cache Hit Status

- Hard Disk Cache and Output Randomness

- Additional Notes

## Multi-round Conversation

### 来源元数据

- 官方地址：https://api-docs.deepseek.com/guides/multi_round_chat/
- 抓取时间：2026-08-07T14:37:17.128Z
- 内容哈希：c23536e6506a20d141cb0ca9ad40ff331d624655d0975b4c87a892b22a1f2f22
- 抓取方式：http

### 官方正文

# Multi-round Conversation

This guide will introduce how to use the DeepSeek /chat/completions API for multi-turn conversations.

The DeepSeek /chat/completions API is a "stateless" API, meaning the server does not record the context of the user&#x27;s requests. Therefore, the user must concatenate all previous conversation history and pass it to the chat API with each request.

The following code in Python demonstrates how to concatenate context to achieve multi-turn conversations.

from openai import OpenAI
client = OpenAI(api_key="<DeepSeek API Key>", base_url="https://api.deepseek.com")

# Round 1
messages = [{"role": "user", "content": "What&#x27;s the highest mountain in the world?"}]
response = client.chat.completions.create(
model="deepseek-v4-pro",
messages=messages
)

messages.append(response.choices[0].message)
print(f"Messages Round 1: {messages}")

# Round 2
messages.append({"role": "user", "content": "What is the second?"})
response = client.chat.completions.create(
model="deepseek-v4-pro",
messages=messages
)

messages.append(response.choices[0].message)
print(f"Messages Round 2: {messages}")

In the first round of the request, the messages passed to the API are:

[
{"role": "user", "content": "What&#x27;s the highest mountain in the world?"}
]

In the second round of the request:

- Add the model&#x27;s output from the first round to the end of the messages.

- Add the new question to the end of the messages.

The messages ultimately passed to the API are:

[
{"role": "user", "content": "What&#x27;s the highest mountain in the world?"},
{"role": "assistant", "content": "The highest mountain in the world is Mount Everest."},
{"role": "user", "content": "What is the second?"}
]

## Thinking Mode

### 来源元数据

- 官方地址：https://api-docs.deepseek.com/guides/thinking_mode/
- 抓取时间：2026-08-07T14:37:17.683Z
- 内容哈希：fe6231ed5073565c26adec1253a31e07be5dcd3ccd901afbca99c26ca8f77161
- 抓取方式：http

### 官方正文

# Thinking Mode

On this page
The DeepSeek model supports the thinking mode: before outputting the final answer, the model will first output a chain-of-thought reasoning to improve the accuracy of the final response.

Control Parameter (OpenAI Format)Control Parameter (Anthropic Format)Control Parameter (Responses API Format)

Thinking Mode Toggle(1){"thinking": {"type": "enabled/disabled"}}{"reasoning": {"effort": "none/low/high/max"}}
(none disables thinking mode)

Thinking Effort Control(2){"reasoning_effort": "low/high/max"}{"output_config": {"effort": "low/high/max"}}

(1) Thinking mode is enabled by default, with the default effort being high

(2) The mapping between the effort set by the user and the model&#x27;s actual reasoning effort is as follows:

Requested effortdeepseek-v4-flash
actual mapped effortdeepseek-v4-pro
actual mapped effort(3)

lowlowhigh

highhighhigh

xhighhighmax

maxmaxmax

(3) We will update the actual mapped effort of deepseek-v4-pro in early August 2026

When using Chat Completion with the OpenAI SDK to set the thinking parameter, you need to pass the thinking parameter within extra_body:

response = client.chat.completions.create(
model="deepseek-v4-pro",
# ...
reasoning_effort="high",
extra_body={"thinking": {"type": "enabled"}}
)

Thinking mode does not support the temperature, top_p, presence_penalty, or frequency_penalty parameters. Please note that, for compatibility with existing software, setting these parameters will not trigger an error but will also have no effect.

In thinking mode, the chain-of-thought content is returned via the reasoning_content parameter, at the same level as content. When concatenating subsequent turns, you can selectively return reasoning_content to the API:

- Between two user messages, if the model did not perform a tool call, the intermediate assistant&#x27;s reasoning_content does not need to participate in the context concatenation. If passed to the API in subsequent turns, it will be ignored. See Multi-turn Conversation for details.

- Between two user messages, if the model performed a tool call, the intermediate assistant&#x27;s reasoning_content must participate in the context concatenation and must be passed back to the API in all subsequent user interaction turns. See Tool Calls for details.

In each turn of the conversation, the model outputs the CoT (reasoning_content) and the final answer (content). If there is no tool call, the CoT content from previous turns will not be concatenated into the context in the next turn, as illustrated in the following diagram:

The following code, using Python as an example, demonstrates how to access the CoT and the final answer, as well as how to concatenate context in multi-turn conversations.

- NoStreaming

- Streaming

from openai import OpenAI
client = OpenAI(api_key="<DeepSeek API Key>", base_url="https://api.deepseek.com")

# Turn 1
messages = [{"role": "user", "content": "9.11 and 9.8, which is greater?"}]
response = client.chat.completions.create(
model="deepseek-v4-pro",
messages=messages,
reasoning_effort="high"
extra_body={"thinking": {"type": "enabled"}},
)

reasoning_content = response.choices[0].message.reasoning_content
content = response.choices[0].message.content

# Turn 2
# The reasoning_content will be ignored by the API
messages.append(response.choices[0].message)
messages.append({&#x27;role&#x27;: &#x27;user&#x27;, &#x27;content&#x27;: "How many Rs are there in the word &#x27;strawberry&#x27;?"})
response = client.chat.completions.create(
model="deepseek-v4-pro",
messages=messages,
reasoning_effort="high"
extra_body={"thinking": {"type": "enabled"}},
)
# ...

from openai import OpenAI
client = OpenAI(api_key="<DeepSeek API Key>", base_url="https://api.deepseek.com")

# Turn 1
messages = [{"role": "user", "content": "9.11 and 9.8, which is greater?"}]
response = client.chat.completions.create(
model="deepseek-v4-pro",
messages=messages,
stream=True,
reasoning_effort="high"
extra_body={"thinking": {"type": "enabled"}},
)

reasoning_content = ""
content = ""

for chunk in response:
if chunk.choices[0].delta.reasoning_content:
reasoning_content += chunk.choices[0].delta.reasoning_content
else:
content += chunk.choices[0].delta.content

# Turn 2
# The reasoning_content will be ignored by the API
messages.append({"role": "assistant", "reasoning_content": reasoning_content, "content": content})
messages.append({&#x27;role&#x27;: &#x27;user&#x27;, &#x27;content&#x27;: "How many Rs are there in the word &#x27;strawberry&#x27;?"})
response = client.chat.completions.create(
model="deepseek-v4-pro",
messages=messages,
stream=True,
reasoning_effort="high"
extra_body={"thinking": {"type": "enabled"}},
)
# ...

The DeepSeek model&#x27;s thinking mode supports tool calls. Before outputting the final answer, the model can perform multiple turns of reasoning and tool calls to improve the quality of the response. The calling pattern is illustrated below:

Please note that for requests carrying the tools parameter, the reasoning_content must be fully passed back to the API in all subsequent requests. If your code does not correctly pass back reasoning_content, the API will return a 400 error. Please refer to the sample code below for the correct approach.

Below is a simple sample code for tool calls in thinking mode:

import os
import json
from openai import OpenAI
from datetime import datetime

# The definition of the tools
tools = [
{
"type": "function",
"function": {
"name": "get_date",
"description": "Get the current date",
"parameters": { "type": "object", "properties": {} },
}
},
{
"type": "function",
"function": {
"name": "get_weather",
"description": "Get weather of a location, the user should supply the location and date.",
"parameters": {
"type": "object",
"properties": {
"location": { "type": "string", "description": "The city name" },
"date": { "type": "string", "description": "The date in format YYYY-mm-dd" },
},
"required": ["location", "date"]
},
}
},
]

# The mocked version of the tool calls
def get_date_mock():
return datetime.now().strftime("%Y-%m-%d")

def get_weather_mock(location, date):
return "Cloudy 7~13°C"

TOOL_CALL_MAP = {
"get_date": get_date_mock,
"get_weather": get_weather_mock
}

def run_turn(turn, messages):
sub_turn = 1
while True:
response = client.chat.completions.create(
model=&#x27;deepseek-v4-pro&#x27;,
messages=messages,
tools=tools,
reasoning_effort="high",
extra_body={ "thinking": { "type": "enabled" } },
)
messages.append(response.choices[0].message)
reasoning_content = response.choices[0].message.reasoning_content
content = response.choices[0].message.content
tool_calls = response.choices[0].message.tool_calls
print(f"Turn {turn}.{sub_turn}\n{reasoning_content=}\n{content=}\n{tool_calls=}")
# If there is no tool calls, then the model should get a final answer and we need to stop the loop
if tool_calls is None:
break
for tool in tool_calls:
tool_function = TOOL_CALL_MAP[tool.function.name]
tool_result = tool_function(**json.loads(tool.function.arguments))
print(f"tool result for {tool.function.name}: {tool_result}\n")
messages.append({
"role": "tool",
"tool_call_id": tool.id,
"content": tool_result,
})
sub_turn += 1
print()

client = OpenAI(
api_key=os.environ.get(&#x27;DEEPSEEK_API_KEY&#x27;),
base_url=os.environ.get(&#x27;DEEPSEEK_BASE_URL&#x27;),
)

# The user starts a question
turn = 1
messages = [{
"role": "user",
"content": "How&#x27;s the weather in Hangzhou Tomorrow"
}]
run_turn(turn, messages)

# The user starts a new question
turn = 2
messages.append({
"role": "user",
"content": "How&#x27;s the weather in Guangzhou Tomorrow"
})
run_turn(turn, messages)

In each sub-request of Turn 1, the reasoning_content generated during that turn is sent to the API, allowing the model to continue its previous reasoning. response.choices[0].message contains all necessary fields for the assistant message, including content, reasoning_content, and tool_calls. For simplicity, you can directly append the message to the end of the messages list using the following code:

messages.append(response.choices[0].message)

This line of code is equivalent to:

messages.append({
&#x27;role&#x27;: &#x27;assistant&#x27;,
&#x27;content&#x27;: response.choices[0].message.content,
&#x27;reasoning_content&#x27;: response.choices[0].message.reasoning_content,
&#x27;tool_calls&#x27;: response.choices[0].message.tool_calls,
})

Additionally, in the Turn 2 request, we still pass the reasoning_content generated in Turn 1 to the API.

The sample output of this code is as follows:

Turn 1.1
reasoning_content="The user is asking about the weather in Hangzhou tomorrow. I need to get tomorrow&#x27;s date first, then call the weather function."
content="Let me check tomorrow&#x27;s weather in Hangzhou for you. First, let me get tomorrow&#x27;s date."
tool_calls=[ChatCompletionMessageFunctionToolCall(id=&#x27;call_00_kw66qNnNto11bSfJVIdlV5Oo&#x27;, function=Function(arguments=&#x27;{}&#x27;, name=&#x27;get_date&#x27;), type=&#x27;function&#x27;, index=0)]
tool result for get_date: 2026-04-19

Turn 1.2
reasoning_content="Today is 2026-04-19, so tomorrow is 2026-04-20. Now I&#x27;ll call the weather function for Hangzhou."
content=&#x27;&#x27;
tool_calls=[ChatCompletionMessageFunctionToolCall(id=&#x27;call_00_H2SCW6136vWJGq9SQlBuhVt4&#x27;, function=Function(arguments=&#x27;{"location": "Hangzhou", "date": "2026-04-20"}&#x27;, name=&#x27;get_weather&#x27;), type=&#x27;function&#x27;, index=0)]
tool result for get_weather: Cloudy 7~13°C

Turn 1.3
reasoning_content=&#x27;The weather result is in. Let me share this with the user.&#x27;
content="Here&#x27;s the weather forecast for **Hangzhou tomorrow (April 20, 2026)**:\n\n- 🌤 **Condition:** Cloudy \n- 🌡 **Temperature:** 7°C ~ 13°C (45°F ~ 55°F)\n\nIt&#x27;ll be on the cooler side, so you might want to bring a light jacket if you&#x27;re heading out! Let me know if you need anything else."
tool_calls=None

Turn 2.1
reasoning_content=&#x27;The user is asking about the weather in Guangzhou tomorrow. Today is 2026-04-19, so tomorrow is 2026-04-20. I can directly call the weather function.&#x27;
content=&#x27;&#x27;
tool_calls=[ChatCompletionMessageFunctionToolCall(id=&#x27;call_00_8URkLt5NjmNkVKhDmMcNq9Mo&#x27;, function=Function(arguments=&#x27;{"location": "Guangzhou", "date": "2026-04-20"}&#x27;, name=&#x27;get_weather&#x27;), type=&#x27;function&#x27;, index=0)]
tool result for get_weather: Cloudy 7~13°C

Turn 2.2
reasoning_content=&#x27;The weather result for Guangzhou is the same as Hangzhou. Let me share this with the user.&#x27;
content="Here&#x27;s the weather forecast for **Guangzhou tomorrow (April 20, 2026)**:\n\n- 🌤 **Condition:** Cloudy \n- 🌡 **Temperature:** 7°C ~ 13°C (45°F ~ 55°F)\n\nIt&#x27;ll be cool and cloudy, so a light jacket would be a good idea if you&#x27;re going out. Let me know if there&#x27;s anything else you&#x27;d like to know!"
tool_calls=None

- Thinking Mode Toggle and Effort Control

- Input and Output Parameters

- Multi-turn Conversation- Sample Code

- Tool Calls- Sample Code
