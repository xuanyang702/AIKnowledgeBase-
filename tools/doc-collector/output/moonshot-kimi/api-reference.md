# API 参考

本文件由官方页面采集器生成，正文仅保留官方来源内容。

## API 概述

### 来源元数据

- 官方地址：https://platform.kimi.com/docs/api/overview
- 抓取时间：2026-08-07T14:37:30.403Z
- 内容哈希：d7e1ed93f58f9978a3e0f12acee83b6544810efb6b49a6c9d53bca6ee8b567fb
- 抓取方式：http

### 官方正文

https://api.moonshot.cn

Kimi 开放平台提供兼容 OpenAI 协议的 HTTP API，您可以直接使用 OpenAI SDK 接入。
使用 SDK 时，base_url 设置为 https://api.moonshot.cn/v1；直接调用 HTTP 端点时，完整路径如 https://api.moonshot.cn/v1/chat/completions。

我们的 API 在请求/响应格式上兼容 OpenAI Chat Completions API。这意味着：

- 可以直接使用 OpenAI 官方 SDK（Python / Node.js）

- 支持大多数兼容 OpenAI 的第三方工具和框架（LangChain、Dify、Coze 等）

- 只需将 base_url 指向 https://api.moonshot.cn/v1 即可切换

部分参数为 Kimi 专有扩展：thinking 参数需要通过 SDK 的 extra_body 传递；partial 是写在 messages 中 assistant 消息上的字段（"partial": true），不是顶层请求参数。详见工具调用和 Partial Mode。

所有 API 请求需要在 HTTP 头中携带 API Key：
Authorization: Bearer $MOONSHOT_API_KEY

API Key 可在 Kimi 开放平台控制台 创建和管理。
API Key 是敏感信息，请妥善保管。不要在客户端代码、公开仓库或日志中暴露。建议通过环境变量管理。

PythonNode.jspip install --upgrade &#x27;openai>=1.0&#x27;

npm install openai

初始化客户端：
PythonNode.jsimport os

from openai import OpenAI

client = OpenAI(
api_key=os.environ["MOONSHOT_API_KEY"],
base_url="https://api.moonshot.cn/v1",
)

const OpenAI = require("openai");

const client = new OpenAI({
apiKey: process.env.MOONSHOT_API_KEY,
baseURL: "https://api.moonshot.cn/v1",
});

Python 版本需 ≥ 3.7.1，Node.js 版本需 ≥ 18，OpenAI SDK 版本需 ≥ 1.0.0。python -c &#x27;import openai; print("version =", openai.__version__)&#x27;

请求头值说明

Content-Typeapplication/json请求体格式

AuthorizationBearer $MOONSHOT_API_KEY认证令牌

请求失败时返回 JSON 格式的错误响应，包含 error.type 和 error.message 字段。常见的 HTTP 状态码包括 400（请求错误）、401（认证失败）、429（速率限制）、500（服务端错误）等。
完整的错误类型、错误消息和排障建议，请参阅错误说明。

端点方法说明

/v1/chat/completionsPOST创建对话补全

/v1/modelsGET列出模型

/v1/tokenizers/estimate-token-countPOST计算 Token

/v1/users/me/balanceGET查询余额

/v1/filesPOST上传文件

/v1/filesGET列出文件

/v1/files/{file_id}GET获取文件信息

/v1/files/{file_id}DELETE删除文件

/v1/files/{file_id}/contentGET获取文件内容

发送第一个 API 请求了解各模型的能力和参数差异让模型调用外部函数完整的端点参数参考此页面对您有帮助吗？

是否⌘I

## 查询余额

### 来源元数据

- 官方地址：https://platform.kimi.com/docs/api/balance
- 抓取时间：2026-08-07T14:37:31.840Z
- 内容哈希：07304c08fc754d66d02b2aa29549a3f283bcbba10f649256bf5ec7073c79e1ca
- 抓取方式：http

### 官方正文

cURL

curl --request GET \
--url https://api.moonshot.cn/v1/users/me/balance \
--header 'Authorization: Bearer &#x3C;token>'

import requests

url = "https://api.moonshot.cn/v1/users/me/balance"

headers = {"Authorization": "Bearer <token>"}

response = requests.get(url, headers=headers)

print(response.text)

const options = {method: &#x27;GET&#x27;, headers: {Authorization: &#x27;Bearer <token>&#x27;}};

fetch(&#x27;https://api.moonshot.cn/v1/users/me/balance&#x27;, options)
.then(res => res.json())
.then(res => console.log(res))
.catch(err => console.error(err));

<?php

$curl = curl_init();

curl_setopt_array($curl, [
CURLOPT_URL => "https://api.moonshot.cn/v1/users/me/balance",
CURLOPT_RETURNTRANSFER => true,
CURLOPT_ENCODING => "",
CURLOPT_MAXREDIRS => 10,
CURLOPT_TIMEOUT => 30,
CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
CURLOPT_CUSTOMREQUEST => "GET",
CURLOPT_HTTPHEADER => [
"Authorization: Bearer <token>"
],
]);

$response = curl_exec($curl);
$err = curl_error($curl);

curl_close($curl);

if ($err) {
echo "cURL Error #:" . $err;
} else {
echo $response;
}

package main

import (
"fmt"
"net/http"
"io"
)

func main() {

url := "https://api.moonshot.cn/v1/users/me/balance"

req, _ := http.NewRequest("GET", url, nil)

req.Header.Add("Authorization", "Bearer <token>")

res, _ := http.DefaultClient.Do(req)

defer res.Body.Close()
body, _ := io.ReadAll(res.Body)

fmt.Println(string(body))

}

HttpResponse<String> response = Unirest.get("https://api.moonshot.cn/v1/users/me/balance")
.header("Authorization", "Bearer <token>")
.asString();

require &#x27;uri&#x27;
require &#x27;net/http&#x27;

url = URI("https://api.moonshot.cn/v1/users/me/balance")

http = Net::HTTP.new(url.host, url.port)
http.use_ssl = true

request = Net::HTTP::Get.new(url)
request["Authorization"] = &#x27;Bearer <token>&#x27;

response = http.request(request)
puts response.read_body

200401500{
"code": 123,
"data": {
"available_balance": 49.58894,
"voucher_balance": 46.58893,
"cash_balance": 3.00001
},
"scode": "0x0",
"status": true
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

GET/v1/users/me/balance试一试查询余额cURL

curl --request GET \
--url https://api.moonshot.cn/v1/users/me/balance \
--header 'Authorization: Bearer &#x3C;token>'

import requests

url = "https://api.moonshot.cn/v1/users/me/balance"

headers = {"Authorization": "Bearer <token>"}

response = requests.get(url, headers=headers)

print(response.text)

const options = {method: &#x27;GET&#x27;, headers: {Authorization: &#x27;Bearer <token>&#x27;}};

fetch(&#x27;https://api.moonshot.cn/v1/users/me/balance&#x27;, options)
.then(res => res.json())
.then(res => console.log(res))
.catch(err => console.error(err));

<?php

$curl = curl_init();

curl_setopt_array($curl, [
CURLOPT_URL => "https://api.moonshot.cn/v1/users/me/balance",
CURLOPT_RETURNTRANSFER => true,
CURLOPT_ENCODING => "",
CURLOPT_MAXREDIRS => 10,
CURLOPT_TIMEOUT => 30,
CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
CURLOPT_CUSTOMREQUEST => "GET",
CURLOPT_HTTPHEADER => [
"Authorization: Bearer <token>"
],
]);

$response = curl_exec($curl);
$err = curl_error($curl);

curl_close($curl);

if ($err) {
echo "cURL Error #:" . $err;
} else {
echo $response;
}

package main

import (
"fmt"
"net/http"
"io"
)

func main() {

url := "https://api.moonshot.cn/v1/users/me/balance"

req, _ := http.NewRequest("GET", url, nil)

req.Header.Add("Authorization", "Bearer <token>")

res, _ := http.DefaultClient.Do(req)

defer res.Body.Close()
body, _ := io.ReadAll(res.Body)

fmt.Println(string(body))

}

HttpResponse<String> response = Unirest.get("https://api.moonshot.cn/v1/users/me/balance")
.header("Authorization", "Bearer <token>")
.asString();

require &#x27;uri&#x27;
require &#x27;net/http&#x27;

url = URI("https://api.moonshot.cn/v1/users/me/balance")

http = Net::HTTP.new(url.host, url.port)
http.use_ssl = true

request = Net::HTTP::Get.new(url)
request["Authorization"] = &#x27;Bearer <token>&#x27;

response = http.request(request)
puts response.read_body

200401500{
"code": 123,
"data": {
"available_balance": 49.58894,
"voucher_balance": 46.58893,
"cash_balance": 3.00001
},
"scode": "0x0",
"status": true
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

查询您在 Kimi 开放平台上的可用余额、代金券余额和现金余额。当可用余额小于等于 0 时，用户无法调用推理 API。
调用示例

pythoncurlnode.jsimport os
import requests

api_key = os.environ.get("MOONSHOT_API_KEY")
url = "https://api.moonshot.cn/v1/users/me/balance"

response = requests.get(
url,
headers={"Authorization": f"Bearer {api_key}"},
)
print(response.json())

See all 11 linescurl https://api.moonshot.cn/v1/users/me/balance \
-H "Authorization: Bearer $MOONSHOT_API_KEY"

const apiKey = process.env.MOONSHOT_API_KEY;

async function main() {
const response = await fetch("https://api.moonshot.cn/v1/users/me/balance", {
method: "GET",
headers: {
Authorization: `Bearer ${apiKey}`,
},
});
const data = await response.json();
console.log(data);
}

main();

响应字段说明

字段类型说明

codeinteger响应码。0 表示成功。

dataobject余额数据对象

data.available_balancenumber可用余额（单位：人民币元），包含现金余额和代金券余额。当小于等于 0 时，用户无法调用推理 API

data.voucher_balancenumber代金券余额（单位：人民币元），不可为负

data.cash_balancenumber现金余额（单位：人民币元），可为负值表示欠费。当为负值时，available_balance 等于 voucher_balance 的值

scodestring状态码

statusboolean请求状态

响应示例{
"code": 0,
"data": {
"available_balance": 49.58894,
"voucher_balance": 46.58893,
"cash_balance": 3.00001
},
"scode": "0x0",
"status": true
}

当 available_balance 小于等于 0 时，调用推理 API 将返回 exceeded_current_quota_error 错误。请及时充值或检查代金券有效期。
platform.kimi.com（国内站）与 platform.kimi.ai（国际站）申请的 API Key 完全独立，混用会返回 401 错误。请确认调用端点与 Key 所属平台一致。​Authorizationstringheader必填Authorization 请求头需要一个 Bearer 令牌。使用 MOONSHOT_API_KEY 作为令牌。这是一个服务端密钥，请在 API 密钥页面 生成。

200application/json余额信息

​codeinteger必填响应码。0 表示成功。

​dataobject必填Show child attributes

​scodestring必填状态码

示例:"0x0"

​statusboolean必填请求状态

示例:true

此页面对您有帮助吗？

是否⌘I

## 取消批处理任务

### 来源元数据

- 官方地址：https://platform.kimi.com/docs/api/batch-cancel
- 抓取时间：2026-08-07T14:37:38.705Z
- 内容哈希：69b4685418f08eabed86fae481514db51ce78db380407eb17f9fd84dadd0c19f
- 抓取方式：http

### 官方正文

cURL

curl --request POST \
--url https://api.moonshot.cn/v1/batches/{batch_id}/cancel \
--header 'Authorization: Bearer &#x3C;token>'

import requests

url = "https://api.moonshot.cn/v1/batches/{batch_id}/cancel"

headers = {"Authorization": "Bearer <token>"}

response = requests.post(url, headers=headers)

print(response.text)

const options = {method: &#x27;POST&#x27;, headers: {Authorization: &#x27;Bearer <token>&#x27;}};

fetch(&#x27;https://api.moonshot.cn/v1/batches/{batch_id}/cancel&#x27;, options)
.then(res => res.json())
.then(res => console.log(res))
.catch(err => console.error(err));

<?php

$curl = curl_init();

curl_setopt_array($curl, [
CURLOPT_URL => "https://api.moonshot.cn/v1/batches/{batch_id}/cancel",
CURLOPT_RETURNTRANSFER => true,
CURLOPT_ENCODING => "",
CURLOPT_MAXREDIRS => 10,
CURLOPT_TIMEOUT => 30,
CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
CURLOPT_CUSTOMREQUEST => "POST",
CURLOPT_HTTPHEADER => [
"Authorization: Bearer <token>"
],
]);

$response = curl_exec($curl);
$err = curl_error($curl);

curl_close($curl);

if ($err) {
echo "cURL Error #:" . $err;
} else {
echo $response;
}

package main

import (
"fmt"
"net/http"
"io"
)

func main() {

url := "https://api.moonshot.cn/v1/batches/{batch_id}/cancel"

req, _ := http.NewRequest("POST", url, nil)

req.Header.Add("Authorization", "Bearer <token>")

res, _ := http.DefaultClient.Do(req)

defer res.Body.Close()
body, _ := io.ReadAll(res.Body)

fmt.Println(string(body))

}

HttpResponse<String> response = Unirest.post("https://api.moonshot.cn/v1/batches/{batch_id}/cancel")
.header("Authorization", "Bearer <token>")
.asString();

require &#x27;uri&#x27;
require &#x27;net/http&#x27;

url = URI("https://api.moonshot.cn/v1/batches/{batch_id}/cancel")

http = Net::HTTP.new(url.host, url.port)
http.use_ssl = true

request = Net::HTTP::Post.new(url)
request["Authorization"] = &#x27;Bearer <token>&#x27;

response = http.request(request)
puts response.read_body

200400401404500{
"id": "&#x3C;string>",
"object": "batch",
"endpoint": "&#x3C;string>",
"input_file_id": "&#x3C;string>",
"completion_window": "&#x3C;string>",
"created_at": 123,
"request_counts": {
"completed": 123,
"failed": 123,
"total": 123
},
"output_file_id": "&#x3C;string>",
"error_file_id": "&#x3C;string>",
"in_progress_at": 123,
"expires_at": 123,
"finalizing_at": 123,
"completed_at": 123,
"failed_at": 123,
"cancelling_at": 123,
"cancelled_at": 123,
"metadata": {}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

POST/v1/batches/{batch_id}/cancel试一试取消批处理任务cURL

curl --request POST \
--url https://api.moonshot.cn/v1/batches/{batch_id}/cancel \
--header 'Authorization: Bearer &#x3C;token>'

import requests

url = "https://api.moonshot.cn/v1/batches/{batch_id}/cancel"

headers = {"Authorization": "Bearer <token>"}

response = requests.post(url, headers=headers)

print(response.text)

const options = {method: &#x27;POST&#x27;, headers: {Authorization: &#x27;Bearer <token>&#x27;}};

fetch(&#x27;https://api.moonshot.cn/v1/batches/{batch_id}/cancel&#x27;, options)
.then(res => res.json())
.then(res => console.log(res))
.catch(err => console.error(err));

<?php

$curl = curl_init();

curl_setopt_array($curl, [
CURLOPT_URL => "https://api.moonshot.cn/v1/batches/{batch_id}/cancel",
CURLOPT_RETURNTRANSFER => true,
CURLOPT_ENCODING => "",
CURLOPT_MAXREDIRS => 10,
CURLOPT_TIMEOUT => 30,
CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
CURLOPT_CUSTOMREQUEST => "POST",
CURLOPT_HTTPHEADER => [
"Authorization: Bearer <token>"
],
]);

$response = curl_exec($curl);
$err = curl_error($curl);

curl_close($curl);

if ($err) {
echo "cURL Error #:" . $err;
} else {
echo $response;
}

package main

import (
"fmt"
"net/http"
"io"
)

func main() {

url := "https://api.moonshot.cn/v1/batches/{batch_id}/cancel"

req, _ := http.NewRequest("POST", url, nil)

req.Header.Add("Authorization", "Bearer <token>")

res, _ := http.DefaultClient.Do(req)

defer res.Body.Close()
body, _ := io.ReadAll(res.Body)

fmt.Println(string(body))

}

HttpResponse<String> response = Unirest.post("https://api.moonshot.cn/v1/batches/{batch_id}/cancel")
.header("Authorization", "Bearer <token>")
.asString();

require &#x27;uri&#x27;
require &#x27;net/http&#x27;

url = URI("https://api.moonshot.cn/v1/batches/{batch_id}/cancel")

http = Net::HTTP.new(url.host, url.port)
http.use_ssl = true

request = Net::HTTP::Post.new(url)
request["Authorization"] = &#x27;Bearer <token>&#x27;

response = http.request(request)
puts response.read_body

200400401404500{
"id": "&#x3C;string>",
"object": "batch",
"endpoint": "&#x3C;string>",
"input_file_id": "&#x3C;string>",
"completion_window": "&#x3C;string>",
"created_at": 123,
"request_counts": {
"completed": 123,
"failed": 123,
"total": 123
},
"output_file_id": "&#x3C;string>",
"error_file_id": "&#x3C;string>",
"in_progress_at": 123,
"expires_at": 123,
"finalizing_at": 123,
"completed_at": 123,
"failed_at": 123,
"cancelling_at": 123,
"cancelled_at": 123,
"metadata": {}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

取消一个正在进行的批处理任务。取消后，任务状态将先变为 cancelling，最终变为 cancelled。仅 validating、in_progress、finalizing 状态的任务可以取消。
调用示例

PythoncURLNode.jsimport os
from openai import OpenAI
from openai.types import Batch

client = OpenAI(
api_key=os.environ.get("MOONSHOT_API_KEY"),
base_url=os.environ.get("MOONSHOT_BASE_URL", "https://api.moonshot.cn/v1"),
)

batch: Batch = client.batches.cancel("your_batch_id")
print(f"状态: {batch.status}") # cancelling

curl -X POST ${MOONSHOT_BASE_URL:-https://api.moonshot.cn/v1}/batches/your_batch_id/cancel \
-H "Authorization: Bearer $MOONSHOT_API_KEY"

const OpenAI = require("openai");

const client = new OpenAI({
apiKey: process.env.MOONSHOT_API_KEY,
baseURL: process.env.MOONSHOT_BASE_URL || "https://api.moonshot.cn/v1",
});

async function main() {
const batch = await client.batches.cancel("your_batch_id");
console.log(`状态: ${batch.status}`); // cancelling
}

main();

响应字段说明

调用成功后，接口返回一个 BatchObject 对象，包含以下字段：字段类型说明

idstring批处理任务的唯一标识符

objectstring对象类型，固定为 batch

endpointstring请求端点

input_file_idstring输入文件 ID

completion_windowstring任务处理时间窗口

statusstring当前状态。取消请求成功后通常为 cancelling，最终变为 cancelled

output_file_idstring | null处理成功的结果文件 ID

error_file_idstring | null处理失败的错误文件 ID

created_atinteger创建时间（Unix 时间戳）

in_progress_atinteger | null开始执行时间（Unix 时间戳）

expires_atinteger | null过期时间（Unix 时间戳）

finalizing_atinteger | null开始准备结果的时间（Unix 时间戳）

completed_atinteger | null完成时间（Unix 时间戳）

failed_atinteger | null校验失败时间（Unix 时间戳）

cancelling_atinteger | null发起取消时间（Unix 时间戳）

cancelled_atinteger | null取消完成时间（Unix 时间戳）

request_countsobject请求计数，包含 completed（已完成）、failed（失败）、total（总数）

metadataobject | null自定义元数据

仅 validating、in_progress、finalizing 状态的任务可以取消。若任务已处于 completed、failed、expired 或 cancelled 状态，调用此接口将返回 400 错误。
常见错误说明
- 400 请求错误：任务状态不允许取消，或请求参数无效。请确认任务状态后再发起取消。

- 401 未授权：API Key 无效或缺失。请检查 Authorization: Bearer <key> 是否正确。

- 404 未找到：指定的 batch_id 不存在。请确认 ID 拼写正确且该任务属于当前组织。

- 500 服务器错误：服务端内部错误，请稍后重试；若持续出现，请附带 request_id 联系支持团队。

详见 常见错误码说明。
完整的调用示例和状态流转说明，请参考 Batch API 指南。​Authorizationstringheader必填Authorization 请求头需要一个 Bearer 令牌。使用 MOONSHOT_API_KEY 作为令牌。这是一个服务端密钥，请在 API 密钥页面 生成。

​batch_idstring必填批处理任务的 ID

200application/json已取消的批处理任务

​idstring必填批处理任务的唯一标识符

​objectstring必填对象类型，固定为 batch

示例:"batch"

​endpointstring必填请求端点

​input_file_idstring必填输入文件 ID

​completion_windowstring必填任务处理时间窗口

​statusenum<string>必填当前状态：validating（校验中）、failed（校验失败）、in_progress（执行中）、finalizing（准备结果中）、completed（已完成）、expired（已过期）、cancelling（取消中）、cancelled（已取消）

可用选项: validating, failed, in_progress, finalizing, completed, expired, cancelling, cancelled ​created_atinteger必填创建时间（Unix 时间戳）

​request_countsobject必填Show child attributes

​output_file_idstring | null处理成功的结果文件 ID

​error_file_idstring | null处理失败的错误文件 ID

​in_progress_atinteger | null开始执行时间（Unix 时间戳）

​expires_atinteger | null过期时间（Unix 时间戳）

​finalizing_atinteger | null开始准备结果的时间（Unix 时间戳）

​completed_atinteger | null完成时间（Unix 时间戳）

​failed_atinteger | null校验失败时间（Unix 时间戳）

​cancelling_atinteger | null发起取消时间（Unix 时间戳）

​cancelled_atinteger | null取消完成时间（Unix 时间戳）

​metadataobject | null自定义元数据

Show child attributes

此页面对您有帮助吗？

是否⌘I

## 创建批处理任务

### 来源元数据

- 官方地址：https://platform.kimi.com/docs/api/batch-create
- 抓取时间：2026-08-07T14:37:41.920Z
- 内容哈希：eb311f089f73c9c7fc6a7aac96f1a8ab4617345fa2748090fb001b7e8d30dc20
- 抓取方式：http

### 官方正文

cURL

curl --request POST \
--url https://api.moonshot.cn/v1/batches \
--header &#x27;Authorization: Bearer <token>&#x27; \
--header &#x27;Content-Type: application/json&#x27; \
--data &#x27;
{
"input_file_id": "<string>",
"endpoint": "/v1/chat/completions",
"completion_window": "<string>"
}
&#x27;

import requests

url = "https://api.moonshot.cn/v1/batches"

payload = {
"input_file_id": "<string>",
"endpoint": "/v1/chat/completions",
"completion_window": "<string>"
}
headers = {
"Authorization": "Bearer <token>",
"Content-Type": "application/json"
}

response = requests.post(url, json=payload, headers=headers)

print(response.text)

const options = {
method: &#x27;POST&#x27;,
headers: {Authorization: &#x27;Bearer <token>&#x27;, &#x27;Content-Type&#x27;: &#x27;application/json&#x27;},
body: JSON.stringify({
input_file_id: &#x27;<string>&#x27;,
endpoint: &#x27;/v1/chat/completions&#x27;,
completion_window: &#x27;<string>&#x27;
})
};

fetch(&#x27;https://api.moonshot.cn/v1/batches&#x27;, options)
.then(res => res.json())
.then(res => console.log(res))
.catch(err => console.error(err));

<?php

$curl = curl_init();

curl_setopt_array($curl, [
CURLOPT_URL => "https://api.moonshot.cn/v1/batches",
CURLOPT_RETURNTRANSFER => true,
CURLOPT_ENCODING => "",
CURLOPT_MAXREDIRS => 10,
CURLOPT_TIMEOUT => 30,
CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
CURLOPT_CUSTOMREQUEST => "POST",
CURLOPT_POSTFIELDS => json_encode([
&#x27;input_file_id&#x27; => &#x27;<string>&#x27;,
&#x27;endpoint&#x27; => &#x27;/v1/chat/completions&#x27;,
&#x27;completion_window&#x27; => &#x27;<string>&#x27;
]),
CURLOPT_HTTPHEADER => [
"Authorization: Bearer <token>",
"Content-Type: application/json"
],
]);

$response = curl_exec($curl);
$err = curl_error($curl);

curl_close($curl);

if ($err) {
echo "cURL Error #:" . $err;
} else {
echo $response;
}

package main

import (
"fmt"
"strings"
"net/http"
"io"
)

func main() {

url := "https://api.moonshot.cn/v1/batches"

payload := strings.NewReader("{\n \"input_file_id\": \"<string>\",\n \"endpoint\": \"/v1/chat/completions\",\n \"completion_window\": \"<string>\"\n}")

req, _ := http.NewRequest("POST", url, payload)

req.Header.Add("Authorization", "Bearer <token>")
req.Header.Add("Content-Type", "application/json")

res, _ := http.DefaultClient.Do(req)

defer res.Body.Close()
body, _ := io.ReadAll(res.Body)

fmt.Println(string(body))

}

HttpResponse<String> response = Unirest.post("https://api.moonshot.cn/v1/batches")
.header("Authorization", "Bearer <token>")
.header("Content-Type", "application/json")
.body("{\n \"input_file_id\": \"<string>\",\n \"endpoint\": \"/v1/chat/completions\",\n \"completion_window\": \"<string>\"\n}")
.asString();

require &#x27;uri&#x27;
require &#x27;net/http&#x27;

url = URI("https://api.moonshot.cn/v1/batches")

http = Net::HTTP.new(url.host, url.port)
http.use_ssl = true

request = Net::HTTP::Post.new(url)
request["Authorization"] = &#x27;Bearer <token>&#x27;
request["Content-Type"] = &#x27;application/json&#x27;
request.body = "{\n \"input_file_id\": \"<string>\",\n \"endpoint\": \"/v1/chat/completions\",\n \"completion_window\": \"<string>\"\n}"

response = http.request(request)
puts response.read_body

200400401500{
"id": "<string>",
"object": "batch",
"endpoint": "<string>",
"input_file_id": "<string>",
"completion_window": "<string>",
"created_at": 123,
"request_counts": {
"completed": 123,
"failed": 123,
"total": 123
},
"output_file_id": "<string>",
"error_file_id": "<string>",
"in_progress_at": 123,
"expires_at": 123,
"finalizing_at": 123,
"completed_at": 123,
"failed_at": 123,
"cancelling_at": 123,
"cancelled_at": 123,
"metadata": {}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

POST/v1/batches试一试创建批处理任务cURL

curl --request POST \
--url https://api.moonshot.cn/v1/batches \
--header &#x27;Authorization: Bearer <token>&#x27; \
--header &#x27;Content-Type: application/json&#x27; \
--data &#x27;
{
"input_file_id": "<string>",
"endpoint": "/v1/chat/completions",
"completion_window": "<string>"
}
&#x27;

import requests

url = "https://api.moonshot.cn/v1/batches"

payload = {
"input_file_id": "<string>",
"endpoint": "/v1/chat/completions",
"completion_window": "<string>"
}
headers = {
"Authorization": "Bearer <token>",
"Content-Type": "application/json"
}

response = requests.post(url, json=payload, headers=headers)

print(response.text)

const options = {
method: &#x27;POST&#x27;,
headers: {Authorization: &#x27;Bearer <token>&#x27;, &#x27;Content-Type&#x27;: &#x27;application/json&#x27;},
body: JSON.stringify({
input_file_id: &#x27;<string>&#x27;,
endpoint: &#x27;/v1/chat/completions&#x27;,
completion_window: &#x27;<string>&#x27;
})
};

fetch(&#x27;https://api.moonshot.cn/v1/batches&#x27;, options)
.then(res => res.json())
.then(res => console.log(res))
.catch(err => console.error(err));

<?php

$curl = curl_init();

curl_setopt_array($curl, [
CURLOPT_URL => "https://api.moonshot.cn/v1/batches",
CURLOPT_RETURNTRANSFER => true,
CURLOPT_ENCODING => "",
CURLOPT_MAXREDIRS => 10,
CURLOPT_TIMEOUT => 30,
CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
CURLOPT_CUSTOMREQUEST => "POST",
CURLOPT_POSTFIELDS => json_encode([
&#x27;input_file_id&#x27; => &#x27;<string>&#x27;,
&#x27;endpoint&#x27; => &#x27;/v1/chat/completions&#x27;,
&#x27;completion_window&#x27; => &#x27;<string>&#x27;
]),
CURLOPT_HTTPHEADER => [
"Authorization: Bearer <token>",
"Content-Type: application/json"
],
]);

$response = curl_exec($curl);
$err = curl_error($curl);

curl_close($curl);

if ($err) {
echo "cURL Error #:" . $err;
} else {
echo $response;
}

package main

import (
"fmt"
"strings"
"net/http"
"io"
)

func main() {

url := "https://api.moonshot.cn/v1/batches"

payload := strings.NewReader("{\n \"input_file_id\": \"<string>\",\n \"endpoint\": \"/v1/chat/completions\",\n \"completion_window\": \"<string>\"\n}")

req, _ := http.NewRequest("POST", url, payload)

req.Header.Add("Authorization", "Bearer <token>")
req.Header.Add("Content-Type", "application/json")

res, _ := http.DefaultClient.Do(req)

defer res.Body.Close()
body, _ := io.ReadAll(res.Body)

fmt.Println(string(body))

}

HttpResponse<String> response = Unirest.post("https://api.moonshot.cn/v1/batches")
.header("Authorization", "Bearer <token>")
.header("Content-Type", "application/json")
.body("{\n \"input_file_id\": \"<string>\",\n \"endpoint\": \"/v1/chat/completions\",\n \"completion_window\": \"<string>\"\n}")
.asString();

require &#x27;uri&#x27;
require &#x27;net/http&#x27;

url = URI("https://api.moonshot.cn/v1/batches")

http = Net::HTTP.new(url.host, url.port)
http.use_ssl = true

request = Net::HTTP::Post.new(url)
request["Authorization"] = &#x27;Bearer <token>&#x27;
request["Content-Type"] = &#x27;application/json&#x27;
request.body = "{\n \"input_file_id\": \"<string>\",\n \"endpoint\": \"/v1/chat/completions\",\n \"completion_window\": \"<string>\"\n}"

response = http.request(request)
puts response.read_body

200400401500{
"id": "<string>",
"object": "batch",
"endpoint": "<string>",
"input_file_id": "<string>",
"completion_window": "<string>",
"created_at": 123,
"request_counts": {
"completed": 123,
"failed": 123,
"total": 123
},
"output_file_id": "<string>",
"error_file_id": "<string>",
"in_progress_at": 123,
"expires_at": 123,
"finalizing_at": 123,
"completed_at": 123,
"failed_at": 123,
"cancelling_at": 123,
"cancelled_at": 123,
"metadata": {}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

{
"error": {
"message": "<string>",
"type": "<string>",
"code": "<string>"
}
}

限制：限制项说明

文件格式必须为 .jsonl 扩展名

文件大小不能为空，最大 100MB

组织文件配额每个组织最多 1000 个 batch 类型文件

模型一致性同一批次内所有请求必须使用相同模型

custom_id文件内必须唯一

模型权限指定的模型必须存在且用户有访问权限

完整的调用示例请参考 Batch API 指南。​Authorizationstringheader必填Authorization 请求头需要一个 Bearer 令牌。使用 MOONSHOT_API_KEY 作为令牌。这是一个服务端密钥，请在 API 密钥页面 生成。

application/json​input_file_idstring必填输入文件的 ID，必须是通过 purpose="batch" 上传的 .jsonl 文件

​endpointenum<string>必填请求端点，目前仅支持 /v1/chat/completions

可用选项: /v1/chat/completions ​completion_windowstring必填任务处理的时间窗口，支持语义化格式如 12h、1d、3d，最小 12h，最大 7d

​metadataobject自定义元数据，最多 16 个键值对，key 最长 64 字符，value 最长 512 字符

Show child attributes

200application/json已创建的批处理任务

​idstring必填批处理任务的唯一标识符

​objectstring必填对象类型，固定为 batch

示例:"batch"

​endpointstring必填请求端点

​input_file_idstring必填输入文件 ID

​completion_windowstring必填任务处理时间窗口

​statusenum<string>必填当前状态：validating（校验中）、failed（校验失败）、in_progress（执行中）、finalizing（准备结果中）、completed（已完成）、expired（已过期）、cancelling（取消中）、cancelled（已取消）

可用选项: validating, failed, in_progress, finalizing, completed, expired, cancelling, cancelled ​created_atinteger必填创建时间（Unix 时间戳）

​request_countsobject必填Show child attributes

​output_file_idstring | null处理成功的结果文件 ID

​error_file_idstring | null处理失败的错误文件 ID

​in_progress_atinteger | null开始执行时间（Unix 时间戳）

​expires_atinteger | null过期时间（Unix 时间戳）

​finalizing_atinteger | null开始准备结果的时间（Unix 时间戳）

​completed_atinteger | null完成时间（Unix 时间戳）

​failed_atinteger | null校验失败时间（Unix 时间戳）

​cancelling_atinteger | null发起取消时间（Unix 时间戳）

​cancelled_atinteger | null取消完成时间（Unix 时间戳）

​metadataobject | null自定义元数据

Show child attributes

此页面对您有帮助吗？

是否⌘I
