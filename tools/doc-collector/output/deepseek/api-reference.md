# API 参考

本文件由官方页面采集器生成，正文仅保留官方来源内容。

## Chat Completions API

### 来源元数据

- 官方地址：https://api-docs.deepseek.com/api/create-chat-completion/
- 抓取时间：2026-08-07T14:37:14.247Z
- 内容哈希：d035c5c63955ddf2cc5cac1625b4978ca92a7a69c2087305e309035ae08d0f32
- 抓取方式：http

### 官方正文

# Chat Completions API

POST

Creates a model response for the given chat conversation.

- application/json

required

messages

object[]

required

Possible values: >= 1

A list of messages comprising the conversation so far.

- Array [

oneOf

- System message

- User message

- Assistant message

- Tool message

content stringrequiredThe contents of the system message.

role stringrequiredPossible values: [system]

The role of the messages author, in this case system.

name stringAn optional name for the participant. Provides the model information to differentiate between participants of the same role.

content Text content (string)requiredThe contents of the user message.

role stringrequiredPossible values: [user]

The role of the messages author, in this case user.

name stringAn optional name for the participant. Provides the model information to differentiate between participants of the same role.

content stringnullablerequiredThe contents of the assistant message.

role stringrequiredPossible values: [assistant]

The role of the messages author, in this case assistant.

name stringAn optional name for the participant. Provides the model information to differentiate between participants of the same role.

prefix bool(Beta) Set this to true to force the model to start its answer by the content of the supplied prefix in this assistant message.
You must set base_url="https://api.deepseek.com/beta" to use this feature.

reasoning_content stringnullable(Beta) Used for the thinking mode in the Chat Prefix Completion feature as the input for the CoT in the last assistant message. When using this feature, the prefix parameter must be set to true.

role stringrequiredPossible values: [tool]

The role of the messages author, in this case tool.

content Text content (string)requiredThe contents of the tool message.

tool_call_id stringrequiredTool call that this message is responding to.

- ]

model stringrequiredPossible values: [deepseek-v4-flash, deepseek-v4-pro]

ID of the model to use.

thinking

object

nullable

Controls the switch between thinking and non-thinking mode.

type stringPossible values: [enabled, disabled]

Default value: enabled

If set to enabled, then use thinking mode. If set to disabled, then use non-thinking model.

reasoning_effort stringPossible values: [low, high, max]

Controls the reasoning effort of the model. The default effort is high. For compatibility, medium and xhigh are mapped to high. Note that currently only deepseek-v4-flash supports the three effort levels; deepseek-v4-pro temporarily supports only high and max (low is treated as high, xhigh is treated as max), and is expected to support all three levels in early August 2026.

max_tokens integernullableThe maximum number of tokens that can be generated in the chat completion.

The total length of input tokens and generated tokens is limited by the model&#x27;s context length.

For the value range and default value, please refer to the documentation.

response_format

object

nullable

An object specifying the format that the model must output.
Setting to { "type": "json_object" } enables JSON Output, which guarantees the message the model generates is valid JSON.

Important: When using JSON Output, you must also instruct the model to produce JSON yourself via a system or user message. Without this, the model may generate an unending stream of whitespace until the generation reaches the token limit, resulting in a long-running and seemingly "stuck" request. Also note that the message content may be partially cut off if finish_reason="length", which indicates the generation exceeded max_tokens or the conversation exceeded the max context length.

type stringPossible values: [text, json_object]

Default value: text

Must be one of text or json_object.

stop

object

nullable

Up to 16 sequences where the API will stop generating further tokens.

oneOf

- MOD1

- MOD2

string

- Array [

string

- ]

stream booleannullableIf set, partial message deltas will be sent. Tokens will be sent as data-only server-sent events (SSE) as they become available, with the stream terminated by a data: [DONE] message.

stream_options

object

nullable

Options for streaming response. Only set this when you set stream: true.

include_usage booleanIf set, an additional chunk will be streamed before the data: [DONE] message. The usage field on this chunk shows the token usage statistics for the entire request, and the choices field will always be an empty array. All other chunks will also include a usage field, but with a null value.

temperature numbernullablePossible values: <= 2

Default value: 1

What sampling temperature to use, between 0 and 2. Higher values like 0.8 will make the output more random, while lower values like 0.2 will make it more focused and deterministic.

We generally recommend altering this or top_p but not both.

top_p numbernullablePossible values: <= 1

Default value: 1

An alternative to sampling with temperature, called nucleus sampling, where the model considers the results of the tokens with top_p probability mass. So 0.1 means only the tokens comprising the top 10% probability mass are considered.

We generally recommend altering this or temperature but not both.

tools

object[]

nullable

A list of tools the model may call. Currently, only functions are supported as a tool.
Use this to provide a list of functions the model may generate JSON inputs for. A max of 128 functions are supported.

- Array [

type stringrequiredPossible values: [function]

The type of the tool. Currently, only function is supported.

function

object

required

description stringA description of what the function does, used by the model to choose when and how to call the function.

name stringrequiredThe name of the function to be called. Must be a-z, A-Z, 0-9, or contain underscores and dashes, with a maximum length of 64.

parameters

object

The parameters the functions accepts, described as a JSON Schema object. See the Tool Calls Guide for examples, and the JSON Schema reference for documentation about the format.

Omitting parameters defines a function with an empty parameter list.

property name* anyThe parameters the functions accepts, described as a JSON Schema object. See the Tool Calls Guide for examples, and the JSON Schema reference for documentation about the format.

Omitting parameters defines a function with an empty parameter list.

strict booleanDefault value: false

If set to true, the API will use strict-mode for the tool calls to ensure the output always complies with the function&#x27;s JSON schema. This is a Beta feature, for more details please refer to Tool Calls Guide

- ]

tool_choice

object

nullable

Controls which (if any) tool is called by the model.

none means the model will not call any tool and instead generates a message.

auto means the model can pick between generating a message or calling one or more tools.

required means the model must call one or more tools.

Specifying a particular tool via {"type": "function", "function": {"name": "my_function"}} forces the model to call that tool.

none is the default when no tools are present. auto is the default if tools are present.

oneOf

- ChatCompletionToolChoice

- ChatCompletionNamedToolChoice

string

Possible values: [none, auto, required]

type stringrequiredPossible values: [function]

The type of the tool. Currently, only function is supported.

function

object

required

name stringrequiredThe name of the function to call.

logprobs booleannullableWhether to return log probabilities of the output tokens or not. If true, returns the log probabilities of each output token returned in the content of message.

top_logprobs integernullablePossible values: <= 20

An integer between 0 and 20 specifying the number of most likely tokens to return at each token position, each with an associated log probability. logprobs must be set to true if this parameter is used.

user_id nullableA custom user_id. Allowed character set is [a-zA-Z0-9\-_], with a maximum length of 512. Do not include user privacy information in the user_id.

- user_id can be used to distinguish user identities on your side to help us with content safety review.

- user_id can be used for KVCache isolation for privacy management.

- user_id can be used for scheduling isolation of users on your business side.

- For more details on the user_id parameter, please refer to Rate Limit & Isolation

frequency_penalty deprecatedThis parameter is no longer supported. It will not take effect if you pass it to the API.

presence_penalty deprecatedThis parameter is no longer supported. It will not take effect if you pass it to the API.

- 200 (No streaming)

- 200 (Streaming)

OK, returns a chat completion object

- application/json

- Schema

- Example (from schema)

- Example

Schema

id stringrequiredA unique identifier for the chat completion.

choices

object[]

required

A list of chat completion choices.

- Array [

finish_reason stringrequiredPossible values: [stop, length, content_filter, tool_calls, insufficient_system_resource]

The reason the model stopped generating tokens. This will be stop if the model hit a natural stop point or a provided stop sequence,
length if the maximum number of tokens specified in the request was reached,
content_filter if content was omitted due to a flag from our content filters,
tool_calls if the model called a tool,
or insufficient_system_resource if the request is interrupted due to insufficient resource of the inference system.

index integerrequiredThe index of the choice in the list of choices.

message

object

required

A chat completion message generated by the model.

content stringnullablerequiredThe contents of the message.

reasoning_content stringnullableFor thinking mode only. The reasoning contents of the assistant message, before the final answer.

tool_calls

object[]

The tool calls generated by the model.

- Array [

id stringrequiredThe ID of the tool call.

type stringrequiredPossible values: [function]

The type of the tool. Currently, only function is supported.

function

object

required

The function that the model called.

name stringrequiredThe name of the function to call.

arguments stringrequiredThe arguments to call the function with, as generated by the model in JSON format. Note that the model does not always generate valid JSON, and may hallucinate parameters not defined by your function schema. Validate the arguments in your code before calling your function.

- ]

role stringrequiredPossible values: [assistant]

The role of the author of this message.

logprobs

object

nullable

required

Log probability information for the choice.

content

object[]

nullable

required

A list of message content tokens with log probability information.

- Array [

token stringrequiredThe token.

logprob numberrequiredThe log probability of this token, if it is within the top 20 most likely tokens. Otherwise, the value -9999.0 is used to signify that the token is very unlikely.

bytes integer[]nullablerequiredA list of integers representing the UTF-8 bytes representation of the token. Useful in instances where characters are represented by multiple tokens and their byte representations must be combined to generate the correct text representation. Can be null if there is no bytes representation for the token.

top_logprobs

object[]

required

List of the most likely tokens and their log probability, at this token position. In rare cases, there may be fewer than the number of requested top_logprobs returned.

- Array [

token stringrequiredThe token.

logprob numberrequiredThe log probability of this token, if it is within the top 20 most likely tokens. Otherwise, the value -9999.0 is used to signify that the token is very unlikely.

bytes integer[]nullablerequiredA list of integers representing the UTF-8 bytes representation of the token. Useful in instances where characters are represented by multiple tokens and their byte representations must be combined to generate the correct text representation. Can be null if there is no bytes representation for the token.

- ]

- ]

reasoning_content

object[]

nullable

A list of message content tokens with log probability information.

- Array [

token stringrequiredThe token.

logprob numberrequiredThe log probability of this token, if it is within the top 20 most likely tokens. Otherwise, the value -9999.0 is used to signify that the token is very unlikely.

bytes integer[]nullablerequiredA list of integers representing the UTF-8 bytes representation of the token. Useful in instances where characters are represented by multiple tokens and their byte representations must be combined to generate the correct text representation. Can be null if there is no bytes representation for the token.

top_logprobs

object[]

required

List of the most likely tokens and their log probability, at this token position. In rare cases, there may be fewer than the number of requested top_logprobs returned.

- Array [

token stringrequiredThe token.

logprob numberrequiredThe log probability of this token, if it is within the top 20 most likely tokens. Otherwise, the value -9999.0 is used to signify that the token is very unlikely.

bytes integer[]nullablerequiredA list of integers representing the UTF-8 bytes representation of the token. Useful in instances where characters are represented by multiple tokens and their byte representations must be combined to generate the correct text representation. Can be null if there is no bytes representation for the token.

- ]

- ]

- ]

created integerrequiredThe Unix timestamp (in seconds) of when the chat completion was created.

model stringrequiredThe model used for the chat completion.

system_fingerprint stringrequiredThis fingerprint represents the backend configuration that the model runs with.

object stringrequiredPossible values: [chat.completion]

The object type, which is always chat.completion.

usage

object

Usage statistics for the completion request.

completion_tokens integerrequiredNumber of tokens in the generated completion.

prompt_tokens integerrequiredNumber of tokens in the prompt. It equals prompt_cache_hit_tokens + prompt_cache_miss_tokens.

prompt_cache_hit_tokens integerrequiredNumber of tokens in the prompt that hits the context cache.

prompt_cache_miss_tokens integerrequiredNumber of tokens in the prompt that misses the context cache.

total_tokens integerrequiredTotal number of tokens used in the request (prompt + completion).

completion_tokens_details

object

Breakdown of tokens used in a completion.

reasoning_tokens integerTokens generated by the model for reasoning.

{
"id": "string",
"choices": [
{
"finish_reason": "stop",
"index": 0,
"message": {
"content": "string",
"reasoning_content": "string",
"tool_calls": [
{
"id": "string",
"type": "function",
"function": {
"name": "string",
"arguments": "string"
}
}
],
"role": "assistant"
},
"logprobs": {
"content": [
{
"token": "string",
"logprob": 0,
"bytes": [
0
],
"top_logprobs": [
{
"token": "string",
"logprob": 0,
"bytes": [
0
]
}
]
}
],
"reasoning_content": [
{
"token": "string",
"logprob": 0,
"bytes": [
0
],
"top_logprobs": [
{
"token": "string",
"logprob": 0,
"bytes": [
0
]
}
]
}
]
}
}
],
"created": 0,
"model": "string",
"system_fingerprint": "string",
"object": "chat.completion",
"usage": {
"completion_tokens": 0,
"prompt_tokens": 0,
"prompt_cache_hit_tokens": 0,
"prompt_cache_miss_tokens": 0,
"total_tokens": 0,
"completion_tokens_details": {
"reasoning_tokens": 0
}
}
}

{
"id": "930c60df-bf64-41c9-a88e-3ec75f81e00e",
"choices": [
{
"finish_reason": "stop",
"index": 0,
"message": {
"content": "Hello! How can I help you today?",
"role": "assistant"
}
}
],
"created": 1705651092,
"model": "deepseek-v4-pro",
"object": "chat.completion",
"usage": {
"completion_tokens": 10,
"prompt_tokens": 16,
"total_tokens": 26
}
}

OK, returns a streamed sequence of chat completion chunk objects

- text/event-stream

- Schema

- Example (from schema)

- Example

Schema

- Array [

id stringrequiredA unique identifier for the chat completion. Each chunk has the same ID.

choices

object[]

required

A list of chat completion choices.

- Array [

delta

object

required

A chat completion delta generated by streamed model responses.

content stringnullableThe contents of the chunk message.

reasoning_content stringnullableFor thinking mode only. The reasoning contents of the assistant message, before the final answer.

role stringPossible values: [assistant]

The role of the author of this message.

logprobs

object

nullable

Log probability information for the choice.

content

object[]

nullable

required

A list of message content tokens with log probability information.

- Array [

token stringrequiredThe token.

logprob numberrequiredThe log probability of this token, if it is within the top 20 most likely tokens. Otherwise, the value -9999.0 is used to signify that the token is very unlikely.

bytes integer[]nullablerequiredA list of integers representing the UTF-8 bytes representation of the token. Useful in instances where characters are represented by multiple tokens and their byte representations must be combined to generate the correct text representation. Can be null if there is no bytes representation for the token.

top_logprobs

object[]

required

List of the most likely tokens and their log probability, at this token position. In rare cases, there may be fewer than the number of requested top_logprobs returned.

- Array [

token stringrequiredThe token.

logprob numberrequiredThe log probability of this token, if it is within the top 20 most likely tokens. Otherwise, the value -9999.0 is used to signify that the token is very unlikely.

bytes integer[]nullablerequiredA list of integers representing the UTF-8 bytes representation of the token. Useful in instances where characters are represented by multiple tokens and their byte representations must be combined to generate the correct text representation. Can be null if there is no bytes representation for the token.

- ]

- ]

reasoning_content

object[]

nullable

A list of message content tokens with log probability information.

- Array [

token stringrequiredThe token.

logprob numberrequiredThe log probability of this token, if it is within the top 20 most likely tokens. Otherwise, the value -9999.0 is used to signify that the token is very unlikely.

bytes integer[]nullablerequiredA list of integers representing the UTF-8 bytes representation of the token. Useful in instances where characters are represented by multiple tokens and their byte representations must be combined to generate the correct text representation. Can be null if there is no bytes representation for the token.

top_logprobs

object[]

required

List of the most likely tokens and their log probability, at this token position. In rare cases, there may be fewer than the number of requested top_logprobs returned.

- Array [

token stringrequiredThe token.

logprob numberrequiredThe log probability of this token, if it is within the top 20 most likely tokens. Otherwise, the value -9999.0 is used to signify that the token is very unlikely.

bytes integer[]nullablerequiredA list of integers representing the UTF-8 bytes representation of the token. Useful in instances where characters are represented by multiple tokens and their byte representations must be combined to generate the correct text representation. Can be null if there is no bytes representation for the token.

- ]

- ]

finish_reason stringnullablerequiredPossible values: [stop, length, content_filter, tool_calls, insufficient_system_resource]

The reason the model stopped generating tokens. This will be stop if the model hit a natural stop point or a provided stop sequence,
length if the maximum number of tokens specified in the request was reached,
content_filter if content was omitted due to a flag from our content filters,
tool_calls if the model called a tool,
or insufficient_system_resource if the request is interrupted due to insufficient resource of the inference system.

index integerrequiredThe index of the choice in the list of choices.

- ]

created integerrequiredThe Unix timestamp (in seconds) of when the chat completion was created. Each chunk has the same timestamp.

model stringrequiredThe model to generate the completion.

system_fingerprint stringrequiredThis fingerprint represents the backend configuration that the model runs with.

object stringrequiredPossible values: [chat.completion.chunk]

The object type, which is always chat.completion.chunk.

- ]

[
{
"id": "string",
"choices": [
{
"delta": {
"content": "string",
"reasoning_content": "string",
"role": "assistant"
},
"logprobs": {
"content": [
{
"token": "string",
"logprob": 0,
"bytes": [
0
],
"top_logprobs": [
{
"token": "string",
"logprob": 0,
"bytes": [
0
]
}
]
}
],
"reasoning_content": [
{
"token": "string",
"logprob": 0,
"bytes": [
0
],
"top_logprobs": [
{
"token": "string",
"logprob": 0,
"bytes": [
0
]
}
]
}
]
},
"finish_reason": "stop",
"index": 0
}
],
"created": 0,
"model": "string",
"system_fingerprint": "string",
"object": "chat.completion.chunk"
}
]

data: {"id": "1f633d8bfc032625086f14113c411638", "choices": [{"index": 0, "delta": {"content": "", "role": "assistant"}, "finish_reason": null, "logprobs": null}], "created": 1718345013, "model": "deepseek-v4-pro", "system_fingerprint": "fp_a49d71b8a1", "object": "chat.completion.chunk", "usage": null}

data: {"choices": [{"delta": {"content": "Hello", "role": "assistant"}, "finish_reason": null, "index": 0, "logprobs": null}], "created": 1718345013, "id": "1f633d8bfc032625086f14113c411638", "model": "deepseek-v4-pro", "object": "chat.completion.chunk", "system_fingerprint": "fp_a49d71b8a1"}

data: {"choices": [{"delta": {"content": "!", "role": "assistant"}, "finish_reason": null, "index": 0, "logprobs": null}], "created": 1718345013, "id": "1f633d8bfc032625086f14113c411638", "model": "deepseek-v4-pro", "object": "chat.completion.chunk", "system_fingerprint": "fp_a49d71b8a1"}

data: {"choices": [{"delta": {"content": " How", "role": "assistant"}, "finish_reason": null, "index": 0, "logprobs": null}], "created": 1718345013, "id": "1f633d8bfc032625086f14113c411638", "model": "deepseek-v4-pro", "object": "chat.completion.chunk", "system_fingerprint": "fp_a49d71b8a1"}

data: {"choices": [{"delta": {"content": " can", "role": "assistant"}, "finish_reason": null, "index": 0, "logprobs": null}], "created": 1718345013, "id": "1f633d8bfc032625086f14113c411638", "model": "deepseek-v4-pro", "object": "chat.completion.chunk", "system_fingerprint": "fp_a49d71b8a1"}

data: {"choices": [{"delta": {"content": " I", "role": "assistant"}, "finish_reason": null, "index": 0, "logprobs": null}], "created": 1718345013, "id": "1f633d8bfc032625086f14113c411638", "model": "deepseek-v4-pro", "object": "chat.completion.chunk", "system_fingerprint": "fp_a49d71b8a1"}

data: {"choices": [{"delta": {"content": " assist", "role": "assistant"}, "finish_reason": null, "index": 0, "logprobs": null}], "created": 1718345013, "id": "1f633d8bfc032625086f14113c411638", "model": "deepseek-v4-pro", "object": "chat.completion.chunk", "system_fingerprint": "fp_a49d71b8a1"}

data: {"choices": [{"delta": {"content": " you", "role": "assistant"}, "finish_reason": null, "index": 0, "logprobs": null}], "created": 1718345013, "id": "1f633d8bfc032625086f14113c411638", "model": "deepseek-v4-pro", "object": "chat.completion.chunk", "system_fingerprint": "fp_a49d71b8a1"}

data: {"choices": [{"delta": {"content": " today", "role": "assistant"}, "finish_reason": null, "index": 0, "logprobs": null}], "created": 1718345013, "id": "1f633d8bfc032625086f14113c411638", "model": "deepseek-v4-pro", "object": "chat.completion.chunk", "system_fingerprint": "fp_a49d71b8a1"}

data: {"choices": [{"delta": {"content": "?", "role": "assistant"}, "finish_reason": null, "index": 0, "logprobs": null}], "created": 1718345013, "id": "1f633d8bfc032625086f14113c411638", "model": "deepseek-v4-pro", "object": "chat.completion.chunk", "system_fingerprint": "fp_a49d71b8a1"}

data: {"choices": [{"delta": {"content": "", "role": null}, "finish_reason": "stop", "index": 0, "logprobs": null}], "created": 1718345013, "id": "1f633d8bfc032625086f14113c411638", "model": "deepseek-v4-pro", "object": "chat.completion.chunk", "system_fingerprint": "fp_a49d71b8a1", "usage": {"completion_tokens": 9, "prompt_tokens": 17, "total_tokens": 26}}

data: [DONE]

Loading...

## Using the Anthropic API

### 来源元数据

- 官方地址：https://api-docs.deepseek.com/guides/anthropic_api/
- 抓取时间：2026-08-07T14:37:14.956Z
- 内容哈希：c413450d763c7ac42962ac265d148078c1cfd9de1a27d073a29d0e48685968ff
- 抓取方式：http

### 官方正文

# Using the Anthropic API

On this page
To meet the demand for using the Anthropic API ecosystem, our API has added support for the Anthropic API format, with the base_url being https://api.deepseek.com/anthropic.

With simple configuration, you can integrate the capabilities of DeepSeek into the Anthropic API ecosystem.

Please refer to Integrate with Claude Code.

- Install Anthropic SDK

pip install anthropic

- Config Environment Variables

export ANTHROPIC_BASE_URL=https://api.deepseek.com/anthropic
export ANTHROPIC_API_KEY=${YOUR_API_KEY}

- Invoke the API

import anthropic

client = anthropic.Anthropic()

message = client.messages.create(
model="deepseek-v4-pro",
max_tokens=1000,
system="You are a helpful assistant.",
messages=[
{
"role": "user",
"content": [
{
"type": "text",
"text": "Hi, how are you?"
}
]
}
]
)
print(message.content)

Note: When you pass an unsupported model name to DeepSeek&#x27;s Anthropic API, the API backend will automatically map it to the deepseek-v4-flash model.

When you use the Anthropic API, we map the Claude model names you pass in:

- Models starting with claude-opus are mapped to deepseek-v4-pro

- Models starting with claude-haiku or claude-sonnet are mapped to deepseek-v4-flash

With this mapping, when using the developer mode of the new Claude Desktop APP, you can bypass the APP&#x27;s model name restrictions by simply changing the base_url and api_key to connect to DeepSeek models.

This section lists the compatibility details of the DeepSeek API with the Anthropic API. For the full Anthropic API format definition, please refer to the official Anthropic API reference.

FieldSupport Status

anthropic-betaIgnored

anthropic-versionIgnored

x-api-keyFully Supported

FieldSupport Status

modelUse DeepSeek Model Instead

max_tokensFully Supported

containerIgnored

mcp_serversIgnored

metadatauser_id is supported, others are ignored
Please refer to Rate Limit & Isolation for more information about user_id parameter.

service_tierIgnored

stop_sequencesFully Supported

streamFully Supported

systemFully Supported

temperatureFully Supported (range [0.0 ~ 2.0])

thinkingSupported (budget_tokens is ignored)

output_configOnly effort is supported

top_kIgnored

top_pFully Supported

FieldSupport Status

nameFully Supported

input_schemaFully Supported

descriptionFully Supported

cache_controlIgnored

ValueSupport Status

noneFully Supported

autoSupported (disable_parallel_tool_use is ignored)

anySupported (disable_parallel_tool_use is ignored)

toolSupported (disable_parallel_tool_use is ignored)

FieldVariantSub-FieldSupport Status

content string Fully Supported

array, type="text" text Fully Supported

cache_control Ignored

citations Ignored

array, type="image" Not Supported

array, type = "document" Not Supported

array, type = "search_result" Not Supported

array, type = "thinking" Supported

array, type="redacted_thinking" Not Supported

array, type = "tool_use" id Fully Supported

input Fully Supported

name Fully Supported

cache_control Ignored

array, type = "tool_result" tool_use_id Fully Supported

content Fully Supported

cache_control Ignored

is_error Ignored

array, type = "server_tool_use" Supported

array, type = "web_search_tool_result" Supported

array, type = "code_execution_tool_result" Not Supported

array, type = "mcp_tool_use" Not Supported

array, type = "mcp_tool_result" Not Supported

array, type = "container_upload" Not Supported

- Use DeepSeek in Claude Code

- Invoke DeepSeek Model via Anthropic API

- Anthropic Model Mapping

- Anthropic API Compatibility Details- HTTP Header

- Simple Fields

- Tool Fields

- Message Fields

## Using the Responses API

### 来源元数据

- 官方地址：https://api-docs.deepseek.com/guides/responses_api/
- 抓取时间：2026-08-07T14:37:17.456Z
- 内容哈希：ff02ada1bdc0cdc612330819e8d0e1d0a7535b8e57ad28ab1256d8a9a68508e5
- 抓取方式：http

### 官方正文

# Using the Responses API

On this page
Supported ModelsThe Responses API currently only supports the deepseek-v4-flash model, and does not yet support the deepseek-v4-pro model. We will add support for the deepseek-v4-pro model in early August 2026.

To meet the demand for Codex, our API now supports the Responses API format, with the base_url https://api.deepseek.com.

With a simple configuration, you can use DeepSeek models in Codex.

Please refer to Integrate with Codex.

# Please install OpenAI SDK first: `pip3 install openai`
from openai import OpenAI

client = OpenAI(api_key="<your DeepSeek API Key>", base_url="https://api.deepseek.com")

response = client.responses.create(
model="deepseek-v4-flash",
instructions="You are a helpful assistant.",
input="Hi, how are you?",
)

print(response.output_text)

Set stream: true to receive the response as a sequence of semantic server-sent events (SSE). Each event carries an event field indicating the event type, and a monotonically increasing sequence_number. The stream ends with a response.completed / response.incomplete / response.failed event — there is no data: [DONE] message.

stream = client.responses.create(
model="deepseek-v4-flash",
instructions="You are a helpful assistant.",
input="Hi, how are you?",
stream=True,
)

for event in stream:
if event.type == "response.output_text.delta":
print(event.delta, end="")

The full list of events:

EventDescription

response.createdThe first event; the response has been created with status in_progress

response.in_progressThe response is being generated

response.output_item.added / response.output_item.doneAn output item (reasoning / message / function_call / custom_tool_call / web_search_call) starts / completes

response.content_part.added / response.content_part.doneA content part within an output item starts / completes

response.reasoning_text.delta / response.reasoning_text.doneIncremental chain-of-thought text / the full chain-of-thought text

response.output_text.delta / response.output_text.doneIncremental output text / the full output text

response.function_call_arguments.delta / response.function_call_arguments.doneIncremental function call arguments / the full arguments

response.custom_tool_call_input.delta / response.custom_tool_call_input.doneIncremental custom tool call (apply_patch) input / the full input

response.web_search_call.in_progress / response.web_search_call.searching / response.web_search_call.completedStatus updates of a server-side web search tool call

response.completedThe final event when the response completes normally, carrying the full response object including usage

response.incompleteThe final event when the response is truncated (e.g. reaching max_output_tokens), carrying the full response object

response.failedThe final event when the response fails, carrying the full response object with error details

This section lists the compatibility details of the DeepSeek API with the Responses API. For the full Responses API format definition, please refer to the official OpenAI API reference.

ParameterSupport Status

modelSupported. Currently only deepseek-v4-flash (deepseek-v4-pro is not supported yet), see Models & Pricing

inputSupported. String or input item list; at least one of input and instructions is required

instructionsSupported. Inserted as the first system message

streamSupported

temperatureSupported (range [0.0, 2.0]; no effect in thinking mode)

top_pSupported (no effect in thinking mode)

max_output_tokensSupported

top_logprobsSupported (range [0, 20])

toolsPartially supported. function / web_search supported; other types ignored, see the Tools table below

tool_choiceSupported. none / auto / required / a specific tool ({"type": "function", "name": ...} or {"type": "web_search"} / {"type": "web_search_2025_08_26"})

reasoningPartially supported. effort supported; summary accepted but no summary is generated

textPartially supported. format fully supported; verbosity accepted but has no effect

userSupported. See Rate Limit & Isolation

parallel_tool_callsIgnored (parallel tool calling is always enabled)

max_tool_callsIgnored

previous_response_idNot supported (stateless API)

conversationNot supported (stateless API)

storeNot supported. The response always carries store: false

backgroundNot supported

metadataNot supported

includeNot supported

promptNot supported

truncationNot supported. Requests exceeding the context window return a 400 error

service_tierNot supported

safety_identifierNot supported

prompt_cache_key / prompt_cache_retentionNot supported. Context caching is managed automatically, see Context Caching

context_managementNot supported

stream_optionsNot supported

Unsupported parameters are silently ignored and do not cause errors, so existing Responses API clients can connect without modification.

TypeSupport Status

messageSupported. Roles user / assistant / system / developer (developer is treated as system); content supports strings and input_text / output_text content parts. Image and file inputs are not supported (input_image parts do not cause an error, but are replaced with a placeholder text)

function_callSupported. Merged into the adjacent assistant message

function_call_outputSupported

reasoningSupported. Plain-text content is merged into the adjacent assistant message; summary and encrypted_content are not supported

web_search_callSupported. Pass back as-is; the server automatically restores the search results

Other typesIgnored

TypeSupport Status

functionSupported

web_search / web_search_2025_08_26Supported, executed on the server side. search_context_size and user_location are ignored

customOnly {"type": "custom", "name": "apply_patch"} is supported (for Codex compatibility); other names return a 400 error

file_search / code_interpreter / computer_use / mcp / other built-in toolsIgnored

The response object is compatible with the OpenAI Responses API response structure. Fields that depend on unsupported capabilities always take fixed values (e.g. store: false, previous_response_id: null, parallel_tool_calls: true).

Token usage is returned in usage:

- input_tokens: number of input tokens, where input_tokens_details.cached_tokens is the number of tokens hitting the context cache

- output_tokens: number of output tokens, where output_tokens_details.reasoning_tokens is the number of chain-of-thought tokens

- Integrating DeepSeek Models into Codex

- Calling DeepSeek Models via the Responses API

- Streaming

- Compatibility Details- Top-level Request Parameters

- Input Items

- Tools

- Response Fields
