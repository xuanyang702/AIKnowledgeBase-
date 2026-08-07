# API 参考

本文件由官方页面采集器生成，正文仅保留官方来源内容。

## 接口概览

### 来源元数据

- 官方地址：https://platform.minimaxi.com/docs/api-reference/api-overview
- 抓取时间：2026-08-07T14:37:23.862Z
- 内容哈希：8482dfe541ba64e7ccddbf330688e5649b13f30164c20aa3d33445ff223fc979
- 抓取方式：http

### 官方正文

-
按量付费：通过 接口密钥 > 创建新的 API Key，获取 API Key
按量付费支持使用所有模态模型，包括语言、视频、语音、图像等

-
Token Plan：通过 订阅管理 > Token Plan，查看 订阅 Key
订阅 Key 用于 Token Plan 订阅套餐和已购积分，并与按量计费 API Key 相互独立。详情见 Token Plan 概要

语言模型接口使用 MiniMax M3，MiniMax M2.7，MiniMax M2.7-highspeed，MiniMax M2.5，MiniMax M2.5-highspeed，MiniMax M2.1，MiniMax M2.1-highspeed，MiniMax M2 根据输入的上下文，让模型生成对话内容、工具调用。
可通过 HTTP 请求、Anthropic SDK（推荐） 或 OpenAI SDK 接入。
支持模型
模型名称输入输出总 token模型介绍

MiniMax-M31,000,000最新 M 系列语言模型，适用于 Agent 推理、工具调用、代码和长上下文任务

MiniMax-M2.7204800开启模型的自我迭代 (输出速度约60tps)

MiniMax-M2.7-highspeed204800M2.7 极速版：效果不变，更快，更敏捷 (输出速度约100tps)

MiniMax-M2.5204800顶尖性能与极致性价比，轻松驾驭复杂任务 (输出速度约60tps)

MiniMax-M2.5-highspeed204800M2.5 极速版：效果不变，更快，更敏捷 (输出速度约100tps)

MiniMax-M2.1204800强大多语言编程能力，全面升级编程体验 (输出速度约60tps)

MiniMax-M2.1-highspeed204800M2.1 极速版：效果不变，更快，更敏捷 (输出速度约100tps)

MiniMax-M2204800专为高效编码与Agent工作流而生

如果在使用模型过程中遇到任何问题：

- 通过邮箱 Model@minimaxi.com 等官方渠道联系我们的技术支持团队

- 在我们的 Github 仓库提交Issue

通过 Anthropic SDK 调用 MiniMax 模型查看文档通过 OpenAI SDK 调用 MiniMax 模型查看文档

本接口基于 MiniMax-H3 模型，支持文本、图片、视频、音频等多模态输入进行视频生成，覆盖文生视频、图生视频、首尾帧生成视频、多模态参考生视频等场景。
支持模型
模型功能

MiniMax-H3多模态视频生成模型，支持文生 / 图生 / 首尾帧 / 多模态参考，768P / 2K 分辨率，4–15s 时长

接口说明
MiniMax-H3 任务采用异步方式，提供创建视频生成任务、创建 H3-Context-IR 任务和创建视频再生成任务三个创建入口，并共用查询、列表以及取消或删除接口。使用步骤如下：

- 根据场景创建视频生成任务，使用相同的多模态输入创建 H3-Context-IR 任务，或对符合 MiniMax-H3 768P 输出规格的源视频创建视频再生成任务；再生成请求必须且只能包含一个 role=base_video 的源视频项。成功后均返回 task_id。

- 使用查询任务接口按 task_id 获取状态与结果；视频任务成功后从 content.url 获取成片地址，H3-Context-IR 任务成功后从 content.prompt 获取增强提示词。也可以使用查询任务列表接口批量查看，并通过 task_type 区分 generation、h3_context_ir 与 regeneration。

- 对排队中的任务，可使用取消或删除任务接口取消；对成功或失败的任务，可使用同一接口删除任务记录。

基于多模态 content 输入创建视频生成任务查看文档深度理解视频生成的多模态上下文并生成结构化增强提示词查看文档将符合 MiniMax-H3 768P 输出规格的视频再生成为 2K 视频查看文档按 task_id 查询任务状态并获取成片下载地址查看文档分页查询最近 7 天内的任务并按任务类型过滤查看文档取消排队中的任务，或删除成功和失败的任务记录查看文档

本接口支持基于文本到语音的同步生成，单次可处理最长 10,000 字符 的文本。
接口本身为无状态接口，即单次调用时，模型仅处理单次传入内容，不涉及业务逻辑，同时模型也不存储您传入的数据。 该接口支持以下功能：

- 支持 300+ 系统音色、复刻音色自主选择；

- 支持音量、语调、语速、输出格式调整；

- 支持按比例混音功能；

- 支持固定间隔时间控制；

- 支持多种音频规格、格式，包括：mp3, pcm, flac, wav；

- 支持流式输出。

支持模型
以下为 MiniMax 提供的语音模型及其特性说明。
模型特性

speech-2.8-hd最新的 HD 模型，情绪渲染融合语气词，重塑自然听感

speech-2.8-turbo最新的 Turbo 模型，极致生成速度，更自然逼真的音频效果

speech-2.6-hdHD 模型，韵律表现出色，极致音质与韵律表现，生成更快更自然

speech-2.6-turboTurbo 模型，音质优异，超低时延，响应更灵敏

speech-02-hd拥有出色的韵律、稳定性和复刻相似度，音质表现突出

speech-02-turbo拥有出色的韵律和稳定性，小语种能力加强，性能表现出色

接口说明
同步语音合成功能，共包含 2 个接口，可根据需求，选择使用。

- HTTP 同步语音合成

- WebSocket 同步语音合成

MiniMax 的语音合成模型具备卓越的跨语言能力，全面支持 40 种全球广泛使用的语言。我们致力于打破语言壁垒，构建真正意义上的全球通用人工智能模型。
目前支持的语言包含：
支持语种

1. 中文（Chinese）15. 土耳其语（Turkish）28. 马来语（Malay）

2. 粤语（Cantonese）16. 荷兰语（Dutch）29. 波斯语（Persian）

3. 英语（English）17. 乌克兰语（Ukrainian）30. 斯洛伐克语（Slovak）

4. 西班牙语（Spanish）18. 泰语（Thai）31. 瑞典语（Swedish）

5. 法语（French）19. 波兰语（Polish）32. 克罗地亚语（Croatian）

6. 俄语（Russian）20. 罗马尼亚语（Romanian）33. 菲律宾语（Filipino）

7. 德语（German）21. 希腊语（Greek）34. 匈牙利语（Hungarian）

8. 葡萄牙语（Portuguese）22. 捷克语（Czech）35. 挪威语（Norwegian）

9. 阿拉伯语（Arabic）23. 芬兰语（Finnish）36. 斯洛文尼亚语（Slovenian）

10. 意大利语（Italian）24. 印地语（Hindi）37. 加泰罗尼亚语（Catalan）

11. 日语（Japanese）25. 保加利亚语（Bulgarian）38. 尼诺斯克语（Nynorsk）

12. 韩语（Korean）26. 丹麦语（Danish）39. 泰米尔语（Tamil）

13. 印尼语（Indonesian）27. 希伯来语（Hebrew）40. 阿非利卡语（Afrikaans）

14. 越南语（Vietnamese）

通过 HTTP 请求进行语音合成查看文档通过 WebSocket 进行流式语音合成查看文档

该 API 支持基于文本到语音的异步生成，单次文本生成传输最大支持 100 万字符，生成的完整音频结果支持异步的方式进行检索。
该接口支持以下功能：

- 支持 100+系统音色、复刻音色自主选择；

- 支持语调、语速、音量、比特率、采样率、输出格式自主调整；

- 支持音频时长、音频大小等返回参数；

- 支持时间戳（字幕）返回，精确到句；

- 支持直接传入字符串与上传文本文件 file_id 两种方式进行待合成文本的输入；

- 支持非法字符检测：非法字符不超过 10%（包含 10%），音频会正常生成并返回非法字符占比；非法字符超过 10%，接口不返回结果（返回报错码），请检测后再次进行请求【非法字符定义：ascii 码中的控制符（不含制表符和换行符）】。

提交长文本语音合成请求后，会生成 file_id，生成任务完成后，可通过 file_id 使用文件检索接口进行下载。
⚠️ 注意：返回的 url 的有效期为：自 url 返回开始的 9 个小时（即 32400 秒），超过有效期后 url 便会失效，生成的信息便会丢失，请注意下载信息的时间。
适用场景：整本书籍等长文本的语音生成。
支持模型
以下为 MiniMax 提供的语音模型及其特性说明。
模型特性

speech-2.8-hd最新的 HD 模型，情绪渲染融合语气词，重塑自然听感

speech-2.8-turbo最新的 Turbo 模型，情绪渲染融合语气词，重塑自然听感

speech-2.6-hdHD 模型，韵律表现出色，极致音质与韵律表现，生成更快更自然

speech-2.6-turboTurbo 模型，音质优异，超低时延，响应更灵敏

speech-02-hd拥有出色的韵律、稳定性和复刻相似度，音质表现突出

speech-02-turbo拥有出色的韵律和稳定性，小语种能力加强，性能表现出色

接口说明
整体包含 2 个 API：创建语音生成任务、查询语音生成任务状态。使用步骤如下：

- 创建语音生成任务得到 task_id（如果选择以 file_id 的形式传入待合成文本，需要前置使用 File(Upload)接口进行文件上传）；

- 基于 taskid 查询语音生成任务状态；

- 如果发现任务生成成功，那么可以使用本接口返回的 file_id 通过 File API 进行结果查看和下载。

创建长文本语音生成任务查看文档查询语音生成任务状态查看文档

本接口支持基于用户上传需要复刻音频的音频，以及示例音频，进行音色的复刻。
使用本接口需要完成个人认证及企业认证用户后，方可调用。 请在 账户管理 -> 账户信息 中，完成个人用户认证或企业用户认证，以确保可以正常使用本功能。
本接口适用场景：IP 音色复刻、音色克隆等需要快速复刻某一音色的相关场景。
本接口支持单、双声道复刻声音，支持按照指定音频文件快速复刻相同音色的语音。
支持模型
以下为 MiniMax 提供的语音模型及其特性说明。
模型特性

speech-2.8-hd最新的 HD 模型，情绪渲染融合语气词，重塑自然听感

speech-2.8-turbo最新的 Turbo 模型，情绪渲染融合语气词，重塑自然听感

speech-2.6-hdHD 模型，韵律表现出色，极致音质与韵律表现，生成更快更自然

speech-2.6-turboTurbo 模型，音质优异，超低时延，响应更灵敏

speech-02-hd拥有出色的韵律、稳定性和复刻相似度，音质表现突出

speech-02-turbo拥有出色的韵律和稳定性，小语种能力加强，性能表现出色

接口说明

- 上传待克隆音频 调用 上传复刻音频 上传待克隆的音频文件并获取 file_id。

- 上传示例音频 (可选) 若需要提供示例音频以增强克隆效果，需要再次调用 上传示例音频 上传示例音频文件并获得对应的 file_id。填写在clone_prompt中的prompt_audio中。

- 调用复刻接口 基于获取的 file_id 和自定义的 voice_id 作为输入参数，调用 快速复刻 克隆音色。

- 调用本接口进行音色克隆时，不会立即收取音色复刻费用。音色的复刻费用将在首次使用此复刻音色进行语音合成时收取（不包含本接口内的试听行为）。

- 本接口产出的快速复刻音色为临时音色，若希望永久保留某复刻音色，请于 168 小时（7 天）内在任意 T2A 语音合成接口中调用该音色（不包含本接口内的试听行为）。若超过时限，该音色将被删除。

- 接口采用无状态设计：每次调用仅处理传入数据，且不存储用户上传内容，不涉及任何业务逻辑状态。

上传待克隆的音频文件查看文档执行音色克隆查看文档

该 API 支持基于用户输入的声音描述 prompt，生成个性化定制音色。
本接口支持使用生成的音色（voice_id）在同步语音合成接口和异步长文本语音合成接口中进行语音生成
支持模型

推荐使用 speech-02-hd 以获得最佳效果

模型特性

speech-2.8-hd最新的 HD 模型，情绪渲染融合语气词，重塑自然听感

speech-2.8-turbo最新的 Turbo 模型，情绪渲染融合语气词，重塑自然听感

speech-2.6-hdHD 模型，韵律表现出色，极致音质与韵律表现，生成更快更自然

speech-2.6-turboTurbo 模型，音质优异，超低时延，响应更灵敏

speech-02-hd拥有出色的韵律、稳定性和复刻相似度，音质表现突出

speech-02-turbo拥有出色的韵律和稳定性，小语种能力加强，性能表现出色

- 调用本接口获得音色时，不会立即收取生成音色的费用，生成音色的费用将在首次使用此音色进行语音合成时收取（不包含本接口内的试听行为）。

- 本接口产出的音色为临时音色，如您希望永久保留某音色，请于 168 小时（7 天）内在任意语音合成接口中调用该音色（不包含本接口内的试听行为），超过有效期未被使用的音色将自动删除。

基于描述生成个性化音色查看文档

本接口支持基于用户提供的文本或参考图片，进行创意图像生成。支持设置不同图片比例和长宽像素设置，满足不同场景下图像需求。
接口说明
通过创建图片生成任务接口，使用文本描述和参考图片，进行图像生成。
模型列表
模型名称简介

image-01图像生成模型，画面表现细腻，支持文生图、图生图（人物主体参考）

image-01-live图像生成模型，在 image-01 基础上额外支持多种画风设置

基于文本描述生成图像查看文档基于参考图片生成图像查看文档

本接口根据歌曲描述（prompt）和歌词（lyrics），生成一首人声的歌曲。
支持模型
模型名称使用方法

music-3.0最新音乐生成模型，支持用户输入音乐灵感和歌词，生成 AI 音乐

根据描述和歌词生成音乐查看文档

本接口是作为文件管理接口，配合 MiniMax 开放平台的其他接口使用。
接口说明
本接口是作为文件管理接口，配合其他接口使用。共包含 5 个接口：上传、列出、检索、下载、删除。
文件的支持格式、容量及大小限制以上传文件接口文档为准，详见 上传文件。
上传文件到平台查看文档获取已上传的文件列表查看文档

MiniMax 提供官方的 Python 版本 和 JavaScript 版本 模型上下文协议（MCP）服务器实现代码，支持语音合成、音色克隆、视频生成、音乐生成等功能，详细说明请参考 MiniMax MCP 使用指南

立即体验语音合成能力立即体验音色快速复刻能力此页面对您有帮助吗？

是否⌘I

## api-overview.md

### 来源元数据

- 官方地址：https://platform.minimaxi.com/docs/api-reference/api-overview.md
- 抓取时间：2026-08-07T14:37:25.633Z
- 内容哈希：aa2f99661d639d7f0aae1d94c94ab31ab824bf421dd635785215c791dcb3b6e7
- 抓取方式：http

### 官方正文

> ## Documentation Index
> Fetch the complete documentation index at: https://platform.minimaxi.com/docs/llms.txt
> Use this file to discover all available pages before exploring further.

# 接口概览

> MiniMax 开放平台 API 接口能力概览，包括语言、视频、语音、图像、音乐和文件管理等多模态能力。

## 获取 API Key

* **按量付费**：通过 [接口密钥 > 创建新的 API Key](https://platform.minimaxi.com/user-center/basic-information/interface-key)，获取 **API Key**
按量付费支持使用所有模态模型，包括语言、视频、语音、图像等

* **Token Plan**：通过 [订阅管理 > Token Plan](https://platform.minimaxi.com/user-center/payment/token-plan)，查看 **订阅 Key**
订阅 Key 用于 Token Plan 订阅套餐和已购积分，并与按量计费 API Key 相互独立。详情见 [Token Plan 概要](https://platform.minimaxi.com/docs/token-plan/intro)

***

## 语言模型

语言模型接口使用 **MiniMax M3**，**MiniMax M2.7**，**MiniMax M2.7-highspeed**，**MiniMax M2.5**，**MiniMax M2.5-highspeed**，**MiniMax M2.1**，**MiniMax M2.1-highspeed**，**MiniMax M2** 根据输入的上下文，让模型生成对话内容、工具调用。

可通过 **HTTP** 请求、**Anthropic SDK**（推荐） 或 **OpenAI SDK** 接入。

**支持模型**

| 模型名称 | 输入输出总 token | 模型介绍 |
| :--------------------- | :---------: | :------------------------------------------ |
| MiniMax-M3 | 1,000,000 | **最新 M 系列语言模型，适用于 Agent 推理、工具调用、代码和长上下文任务** |
| MiniMax-M2.7 | 204800 | **开启模型的自我迭代 (输出速度约60tps)** |
| MiniMax-M2.7-highspeed | 204800 | **M2.7 极速版：效果不变，更快，更敏捷 (输出速度约100tps)** |
| MiniMax-M2.5 | 204800 | **顶尖性能与极致性价比，轻松驾驭复杂任务 (输出速度约60tps)** |
| MiniMax-M2.5-highspeed | 204800 | **M2.5 极速版：效果不变，更快，更敏捷 (输出速度约100tps)** |
| MiniMax-M2.1 | 204800 | **强大多语言编程能力，全面升级编程体验 (输出速度约60tps)** |
| MiniMax-M2.1-highspeed | 204800 | **M2.1 极速版：效果不变，更快，更敏捷 (输出速度约100tps)** |
| MiniMax-M2 | 204800 | **专为高效编码与Agent工作流而生** |

如果在使用模型过程中遇到任何问题：

* 通过邮箱 [Model@minimaxi.com](mailto:Model@minimaxi.com) 等官方渠道联系我们的技术支持团队
* 在我们的 [Github](https://github.com/MiniMax-AI/MiniMax-M2/issues) 仓库提交Issue

通过 Anthropic SDK 调用 MiniMax 模型

通过 OpenAI SDK 调用 MiniMax 模型

***

## MiniMax-H3 \

本接口基于 MiniMax-H3 模型，支持文本、图片、视频、音频等多模态输入进行视频生成，覆盖文生视频、图生视频、首尾帧生成视频、多模态参考生视频等场景。

**支持模型**

| 模型 | 功能 |
| :--------- | :------------------------------------------------------- |
| MiniMax-H3 | 多模态视频生成模型，支持文生 / 图生 / 首尾帧 / 多模态参考，768P / 2K 分辨率，4–15s 时长 |

**接口说明**

MiniMax-H3 任务采用异步方式，提供**创建视频生成任务**、**创建 H3-Context-IR 任务**和**创建视频再生成任务**三个创建入口，并共用查询、列表以及取消或删除接口。使用步骤如下：

1. 根据场景创建视频生成任务，使用相同的多模态输入创建 H3-Context-IR 任务，或对符合 MiniMax-H3 768P 输出规格的源视频创建视频再生成任务；再生成请求必须且只能包含一个 `role=base_video` 的源视频项。成功后均返回 `task_id`。
2. 使用**查询任务**接口按 `task_id` 获取状态与结果；视频任务成功后从 `content.url` 获取成片地址，H3-Context-IR 任务成功后从 `content.prompt` 获取增强提示词。也可以使用**查询任务列表**接口批量查看，并通过 `task_type` 区分 `generation`、`h3_context_ir` 与 `regeneration`。
3. 对排队中的任务，可使用**取消或删除任务**接口取消；对成功或失败的任务，可使用同一接口删除任务记录。

基于多模态 content 输入创建视频生成任务

深度理解视频生成的多模态上下文并生成结构化增强提示词

将符合 MiniMax-H3 768P 输出规格的视频再生成为 2K 视频

按 task\_id 查询任务状态并获取成片下载地址

分页查询最近 7 天内的任务并按任务类型过滤

取消排队中的任务，或删除成功和失败的任务记录

***

## 同步语音合成

本接口支持基于文本到语音的同步生成，单次可处理最长 **10,000 字符** 的文本。

接口本身为无状态接口，即单次调用时，模型仅处理单次传入内容，不涉及业务逻辑，同时模型也不存储您传入的数据。 该接口支持以下功能：

1. 支持 300+ 系统音色、复刻音色自主选择；
2. 支持音量、语调、语速、输出格式调整；
3. 支持按比例混音功能；
4. 支持固定间隔时间控制；
5. 支持多种音频规格、格式，包括：mp3, pcm, flac, wav；
6. 支持流式输出。

**支持模型**

以下为 MiniMax 提供的语音模型及其特性说明。

| 模型 | 特性 |
| :--------------- | :----------------------------- |
| speech-2.8-hd | 最新的 HD 模型，情绪渲染融合语气词，重塑自然听感 |
| speech-2.8-turbo | 最新的 Turbo 模型，极致生成速度，更自然逼真的音频效果 |
| speech-2.6-hd | HD 模型，韵律表现出色，极致音质与韵律表现，生成更快更自然 |
| speech-2.6-turbo | Turbo 模型，音质优异，超低时延，响应更灵敏 |
| speech-02-hd | 拥有出色的韵律、稳定性和复刻相似度，音质表现突出 |
| speech-02-turbo | 拥有出色的韵律和稳定性，小语种能力加强，性能表现出色 |

**接口说明**

同步语音合成功能，共包含 2 个接口，可根据需求，选择使用。

* HTTP 同步语音合成
* WebSocket 同步语音合成

### 支持语言

MiniMax 的语音合成模型具备卓越的跨语言能力，全面支持 40 种全球广泛使用的语言。我们致力于打破语言壁垒，构建真正意义上的全球通用人工智能模型。

目前支持的语言包含：

| 支持语种 | | |
| :------------------ | :------------------- | :-------------------- |
| 1. 中文（Chinese） | 15. 土耳其语（Turkish） | 28. 马来语（Malay） |
| 2. 粤语（Cantonese） | 16. 荷兰语（Dutch） | 29. 波斯语（Persian） |
| 3. 英语（English） | 17. 乌克兰语（Ukrainian） | 30. 斯洛伐克语（Slovak） |
| 4. 西班牙语（Spanish） | 18. 泰语（Thai） | 31. 瑞典语（Swedish） |
| 5. 法语（French） | 19. 波兰语（Polish） | 32. 克罗地亚语（Croatian） |
| 6. 俄语（Russian） | 20. 罗马尼亚语（Romanian） | 33. 菲律宾语（Filipino） |
| 7. 德语（German） | 21. 希腊语（Greek） | 34. 匈牙利语（Hungarian） |
| 8. 葡萄牙语（Portuguese） | 22. 捷克语（Czech） | 35. 挪威语（Norwegian） |
| 9. 阿拉伯语（Arabic） | 23. 芬兰语（Finnish） | 36. 斯洛文尼亚语（Slovenian） |
| 10. 意大利语（Italian） | 24. 印地语（Hindi） | 37. 加泰罗尼亚语（Catalan） |
| 11. 日语（Japanese） | 25. 保加利亚语（Bulgarian） | 38. 尼诺斯克语（Nynorsk） |
| 12. 韩语（Korean） | 26. 丹麦语（Danish） | 39. 泰米尔语（Tamil） |
| 13. 印尼语（Indonesian） | 27. 希伯来语（Hebrew） | 40. 阿非利卡语（Afrikaans） |
| 14. 越南语（Vietnamese） | | |

通过 HTTP 请求进行语音合成

通过 WebSocket 进行流式语音合成

***

## 异步长文本语音生成

该 API 支持基于文本到语音的异步生成，单次文本生成传输最大支持 **100 万字符**，生成的完整音频结果支持异步的方式进行检索。

该接口支持以下功能：

1. 支持 100+系统音色、复刻音色自主选择；
2. 支持语调、语速、音量、比特率、采样率、输出格式自主调整；
3. 支持音频时长、音频大小等返回参数；
4. 支持时间戳（字幕）返回，精确到句；
5. 支持直接传入字符串与上传文本文件 file\_id 两种方式进行待合成文本的输入；
6. 支持非法字符检测：非法字符不超过 10%（包含 10%），音频会正常生成并返回非法字符占比；非法字符超过 10%，接口不返回结果（返回报错码），请检测后再次进行请求【非法字符定义：ascii 码中的控制符（不含制表符和换行符）】。

提交长文本语音合成请求后，会生成 file\_id，生成任务完成后，可通过 file\_id 使用文件检索接口进行下载。

⚠️ 注意：返回的 url 的有效期为：自 url 返回开始的 **9 个小时**（即 32400 秒），超过有效期后 url 便会失效，生成的信息便会丢失，请注意下载信息的时间。

**适用场景：整本书籍等长文本的语音生成。**

**支持模型**

以下为 MiniMax 提供的语音模型及其特性说明。

| 模型 | 特性 |
| :--------------- | :----------------------------- |
| speech-2.8-hd | 最新的 HD 模型，情绪渲染融合语气词，重塑自然听感 |
| speech-2.8-turbo | 最新的 Turbo 模型，情绪渲染融合语气词，重塑自然听感 |
| speech-2.6-hd | HD 模型，韵律表现出色，极致音质与韵律表现，生成更快更自然 |
| speech-2.6-turbo | Turbo 模型，音质优异，超低时延，响应更灵敏 |
| speech-02-hd | 拥有出色的韵律、稳定性和复刻相似度，音质表现突出 |
| speech-02-turbo | 拥有出色的韵律和稳定性，小语种能力加强，性能表现出色 |

**接口说明**

整体包含 2 个 API：创建**语音生成任务**、**查询语音生成任务状态**。使用步骤如下：

1. 创建语音生成任务得到 task\_id（如果选择以 file\_id 的形式传入待合成文本，需要前置使用 File(Upload)接口进行文件上传）；
2. 基于 taskid 查询语音生成任务状态；
3. 如果发现任务生成成功，那么可以使用本接口返回的 file\_id 通过 File API 进行结果查看和下载。

创建长文本语音生成任务

查询语音生成任务状态

***

## 音色快速复刻

本接口支持基于用户上传需要复刻音频的音频，以及示例音频，进行音色的复刻。

使用本接口需要完成个人认证及企业认证用户后，方可调用。 请在 [账户管理 -> 账户信息](https://platform.minimaxi.com/user-center/basic-information) 中，完成个人用户认证或企业用户认证，以确保可以正常使用本功能。

本接口适用场景：IP 音色复刻、音色克隆等需要快速复刻某一音色的相关场景。

本接口支持单、双声道复刻声音，支持按照指定音频文件快速复刻相同音色的语音。

**支持模型**

以下为 MiniMax 提供的语音模型及其特性说明。

| 模型 | 特性 |
| :--------------- | :----------------------------- |
| speech-2.8-hd | 最新的 HD 模型，情绪渲染融合语气词，重塑自然听感 |
| speech-2.8-turbo | 最新的 Turbo 模型，情绪渲染融合语气词，重塑自然听感 |
| speech-2.6-hd | HD 模型，韵律表现出色，极致音质与韵律表现，生成更快更自然 |
| speech-2.6-turbo | Turbo 模型，音质优异，超低时延，响应更灵敏 |
| speech-02-hd | 拥有出色的韵律、稳定性和复刻相似度，音质表现突出 |
| speech-02-turbo | 拥有出色的韵律和稳定性，小语种能力加强，性能表现出色 |

**接口说明**

1. **上传待克隆音频** 调用 [上传复刻音频](/docs/api-reference/voice-cloning-uploadcloneaudio) 上传待克隆的音频文件并获取 `file_id`。
2. **上传示例音频 (可选)** 若需要提供示例音频以增强克隆效果，需要再次调用 [上传示例音频](/docs/api-reference/voice-cloning-uploadprompt) 上传示例音频文件并获得对应的 `file_id`。填写在`clone_prompt`中的`prompt_audio`中。
3. **调用复刻接口** 基于获取的 `file_id` 和自定义的 `voice_id` 作为输入参数，调用 [快速复刻](/docs/api-reference/voice-cloning-clone) 克隆音色。

### 注意事项

* 调用本接口进行音色克隆时，不会立即收取音色复刻费用。音色的复刻费用将在首次使用此复刻音色进行语音合成时收取（不包含本接口内的试听行为）。
* 本接口产出的快速复刻音色为临时音色，若希望永久保留某复刻音色，请于 168 小时（7 天）内在任意 T2A 语音合成接口中调用该音色（不包含本接口内的试听行为）。若超过时限，该音色将被删除。
* 接口采用无状态设计：每次调用仅处理传入数据，且不存储用户上传内容，不涉及任何业务逻辑状态。

上传待克隆的音频文件

执行音色克隆

***

## 音色设计

该 API 支持基于用户输入的声音描述 prompt，生成个性化定制音色。

本接口支持使用生成的音色（voice\_id）在[同步语音合成接口](/docs/api-reference/speech-t2a-intro)和[异步长文本语音合成接口](/docs/api-reference/speech-t2a-async-intro)中进行语音生成

**支持模型**

> 推荐使用 speech-02-hd 以获得最佳效果

| 模型 | 特性 |
| :--------------- | :----------------------------- |
| speech-2.8-hd | 最新的 HD 模型，情绪渲染融合语气词，重塑自然听感 |
| speech-2.8-turbo | 最新的 Turbo 模型，情绪渲染融合语气词，重塑自然听感 |
| speech-2.6-hd | HD 模型，韵律表现出色，极致音质与韵律表现，生成更快更自然 |
| speech-2.6-turbo | Turbo 模型，音质优异，超低时延，响应更灵敏 |
| speech-02-hd | 拥有出色的韵律、稳定性和复刻相似度，音质表现突出 |
| speech-02-turbo | 拥有出色的韵律和稳定性，小语种能力加强，性能表现出色 |

### 注意事项

> * 调用本接口获得音色时，不会立即收取生成音色的费用，生成音色的费用将在首次使用此音色进行语音合成时收取（不包含本接口内的试听行为）。
> * 本接口产出的音色为临时音色，如您希望永久保留某音色，请于 168 小时（7 天）内在任意语音合成接口中调用该音色（不包含本接口内的试听行为），超过有效期未被使用的音色将自动删除。

基于描述生成个性化音色

***

## 图像生成

本接口支持基于用户提供的文本或参考图片，进行创意图像生成。支持设置不同图片比例和长宽像素设置，满足不同场景下图像需求。

**接口说明**

通过创建图片生成任务接口，使用文本描述和参考图片，进行图像生成。

**模型列表**

| 模型名称 | 简介 |
| :------------ | :------------------------------ |
| image-01 | 图像生成模型，画面表现细腻，支持文生图、图生图（人物主体参考） |
| image-01-live | 图像生成模型，在 image-01 基础上额外支持多种画风设置 |

基于文本描述生成图像

基于参考图片生成图像

***

## 音乐生成

本接口根据歌曲描述（prompt）和歌词（lyrics），生成一首人声的歌曲。

**支持模型**

| 模型名称 | 使用方法 |
| :-------- | :------------------------------ |
| music-3.0 | 最新音乐生成模型，支持用户输入音乐灵感和歌词，生成 AI 音乐 |

根据描述和歌词生成音乐

***

## 文件管理

本接口是作为文件管理接口，配合 MiniMax 开放平台的其他接口使用。

**接口说明**

本接口是作为文件管理接口，配合其他接口使用。共包含 5 个接口：**上传**、**列出**、**检索**、**下载**、**删除**。

文件的支持格式、容量及大小限制以**上传文件**接口文档为准，详见 [上传文件](/docs/api-reference/file-management-upload)。

上传文件到平台

获取已上传的文件列表

***

## 官方 MCP

MiniMax 提供官方的 [Python 版本](https://github.com/MiniMax-AI/MiniMax-MCP) 和 [JavaScript 版本](https://github.com/MiniMax-AI/MiniMax-MCP-JS) 模型上下文协议（MCP）服务器实现代码，支持语音合成、音色克隆、视频生成、音乐生成等功能，详细说明请参考 [MiniMax MCP 使用指南](/docs/guides/mcp-guide)

## 语音调试台

## 错误码查询

### 来源元数据

- 官方地址：https://platform.minimaxi.com/docs/api-reference/errorcode
- 抓取时间：2026-08-07T14:37:26.866Z
- 内容哈希：3e5a26a4d178202a4867a032bb0b0be05d642898b526240a9fdeabede427e10c
- 抓取方式：http

### 官方正文

如需反馈问题，请提供 Header 中的 trace_id，以便我们为您排查。
错误码含义解决方法

1000未知错误/系统默认错误请稍后再试

1001请求超时请稍后再试

1002请求频率超限请稍后再试

1004未授权/Token 不匹配/Cookie 缺失请检查 API Key

1008余额不足请检查您的账户余额

1024内部错误请稍后再试

1026输入内容涉敏请调整输入内容

1027输出内容涉敏请调整输入内容

1033系统错误/下游服务错误请稍后再试

1039Token 限制请调整 max_tokens

1041连接数限制请联系我们

1042不可见字符比例超限/非法字符超过 10%请检查输入内容，是否包含不可见字符或非法字符

1043ASR 相似度检查失败请检查 file_id 与 text_validation 匹配度

1044克隆提示词相似度检查失败请检查克隆提示音频和提示词

2013参数错误请检查请求参数

20132语音克隆样本或 voice_id 参数错误请检查 Voice Cloning 接口下的 file_id 和 T2A v2，T2A Large v2 接口下的 voice_id 参数

2037语音时长不符合要求(太长或太短)请检查 voice_clone file_id 文件时长，最少应不低于 10 秒，最长应不超过 5 分钟

2038用户语音克隆功能被禁用使用语音克隆功能需要完成账户身份认证，请根据您的使用需求在账户系管理》账户信息中进行个人或企业认证

2039语音克隆 voice_id 重复请修改 voice_id，确保未和已有 voice_id 重复

2042无权访问该 voice_id请确认是否为该 voice_id 创建者

2045请求频率增长超限请避免请求骤增骤减情况

2048语音克隆提示音频太长请调整 prompt_audio 音频文件时长（＜ 8s）

2049无效的 API Key请检查 API Key

2056超出Token Plan资源限制请等待下一个时间段资源释放后，再次尝试

如有其他疑问，请联系我们 api@minimaxi.com。此页面对您有帮助吗？

是否⌘I

## 文件上传

### 来源元数据

- 官方地址：https://platform.minimaxi.com/docs/api-reference/file-management-upload
- 抓取时间：2026-08-07T14:37:27.281Z
- 内容哈希：e43a8a9cfa652cb46b7470e70d4c2d8c09be07d8f2dbac9f735be454f64a0a23
- 抓取方式：http

### 官方正文

cURL

curl --request POST \
--url https://api.minimaxi.com/v1/files/upload \
--header 'Authorization: Bearer &#x3C;token>' \
--header 'Content-Type: multipart/form-data' \
--form purpose=t2a_async_input \
--form file='@example-file'

import requests

url = "https://api.minimaxi.com/v1/files/upload"

files = { "file": ("example-file", open("example-file", "rb")) }
payload = { "purpose": "t2a_async_input" }
headers = {"Authorization": "Bearer <token>"}

response = requests.post(url, data=payload, files=files, headers=headers)

print(response.text)

const form = new FormData();
form.append(&#x27;purpose&#x27;, &#x27;t2a_async_input&#x27;);
form.append(&#x27;file&#x27;, &#x27;<string>&#x27;);

const options = {method: &#x27;POST&#x27;, headers: {Authorization: &#x27;Bearer <token>&#x27;}};

options.body = form;

fetch(&#x27;https://api.minimaxi.com/v1/files/upload&#x27;, options)
.then(res => res.json())
.then(res => console.log(res))
.catch(err => console.error(err));

<?php

$curl = curl_init();

curl_setopt_array($curl, [
CURLOPT_URL => "https://api.minimaxi.com/v1/files/upload",
CURLOPT_RETURNTRANSFER => true,
CURLOPT_ENCODING => "",
CURLOPT_MAXREDIRS => 10,
CURLOPT_TIMEOUT => 30,
CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
CURLOPT_CUSTOMREQUEST => "POST",
CURLOPT_POSTFIELDS => "-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"purpose\"\r\n\r\nt2a_async_input\r\n-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"file\"; filename=\"example-file\"\r\nContent-Type: application/octet-stream\r\n\r\n<string>\r\n-----011000010111000001101001--",
CURLOPT_HTTPHEADER => [
"Authorization: Bearer <token>",
"Content-Type: multipart/form-data"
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

url := "https://api.minimaxi.com/v1/files/upload"

payload := strings.NewReader("-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"purpose\"\r\n\r\nt2a_async_input\r\n-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"file\"; filename=\"example-file\"\r\nContent-Type: application/octet-stream\r\n\r\n<string>\r\n-----011000010111000001101001--")

req, _ := http.NewRequest("POST", url, payload)

req.Header.Add("Authorization", "Bearer <token>")

res, _ := http.DefaultClient.Do(req)

defer res.Body.Close()
body, _ := io.ReadAll(res.Body)

fmt.Println(string(body))

}

HttpResponse<String> response = Unirest.post("https://api.minimaxi.com/v1/files/upload")
.header("Authorization", "Bearer <token>")
.body("-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"purpose\"\r\n\r\nt2a_async_input\r\n-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"file\"; filename=\"example-file\"\r\nContent-Type: application/octet-stream\r\n\r\n<string>\r\n-----011000010111000001101001--")
.asString();

require &#x27;uri&#x27;
require &#x27;net/http&#x27;

url = URI("https://api.minimaxi.com/v1/files/upload")

http = Net::HTTP.new(url.host, url.port)
http.use_ssl = true

request = Net::HTTP::Post.new(url)
request["Authorization"] = &#x27;Bearer <token>&#x27;
request.body = "-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"purpose\"\r\n\r\nt2a_async_input\r\n-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"file\"; filename=\"example-file\"\r\nContent-Type: application/octet-stream\r\n\r\n<string>\r\n-----011000010111000001101001--"

response = http.request(request)
puts response.read_body

200{
"file": {
"file_id": "${file_id}",
"bytes": 5896337,
"created_at": 1700469398,
"filename": "MiniMax Open Platform-Test bot.docx",
"purpose": "t2a_async_input"
},
"base_resp": {
"status_code": 0,
"status_msg": "success"
}
}

POST/v1/files/upload试一试Upload FilecURL

curl --request POST \
--url https://api.minimaxi.com/v1/files/upload \
--header 'Authorization: Bearer &#x3C;token>' \
--header 'Content-Type: multipart/form-data' \
--form purpose=t2a_async_input \
--form file='@example-file'

import requests

url = "https://api.minimaxi.com/v1/files/upload"

files = { "file": ("example-file", open("example-file", "rb")) }
payload = { "purpose": "t2a_async_input" }
headers = {"Authorization": "Bearer <token>"}

response = requests.post(url, data=payload, files=files, headers=headers)

print(response.text)

const form = new FormData();
form.append(&#x27;purpose&#x27;, &#x27;t2a_async_input&#x27;);
form.append(&#x27;file&#x27;, &#x27;<string>&#x27;);

const options = {method: &#x27;POST&#x27;, headers: {Authorization: &#x27;Bearer <token>&#x27;}};

options.body = form;

fetch(&#x27;https://api.minimaxi.com/v1/files/upload&#x27;, options)
.then(res => res.json())
.then(res => console.log(res))
.catch(err => console.error(err));

<?php

$curl = curl_init();

curl_setopt_array($curl, [
CURLOPT_URL => "https://api.minimaxi.com/v1/files/upload",
CURLOPT_RETURNTRANSFER => true,
CURLOPT_ENCODING => "",
CURLOPT_MAXREDIRS => 10,
CURLOPT_TIMEOUT => 30,
CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
CURLOPT_CUSTOMREQUEST => "POST",
CURLOPT_POSTFIELDS => "-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"purpose\"\r\n\r\nt2a_async_input\r\n-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"file\"; filename=\"example-file\"\r\nContent-Type: application/octet-stream\r\n\r\n<string>\r\n-----011000010111000001101001--",
CURLOPT_HTTPHEADER => [
"Authorization: Bearer <token>",
"Content-Type: multipart/form-data"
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

url := "https://api.minimaxi.com/v1/files/upload"

payload := strings.NewReader("-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"purpose\"\r\n\r\nt2a_async_input\r\n-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"file\"; filename=\"example-file\"\r\nContent-Type: application/octet-stream\r\n\r\n<string>\r\n-----011000010111000001101001--")

req, _ := http.NewRequest("POST", url, payload)

req.Header.Add("Authorization", "Bearer <token>")

res, _ := http.DefaultClient.Do(req)

defer res.Body.Close()
body, _ := io.ReadAll(res.Body)

fmt.Println(string(body))

}

HttpResponse<String> response = Unirest.post("https://api.minimaxi.com/v1/files/upload")
.header("Authorization", "Bearer <token>")
.body("-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"purpose\"\r\n\r\nt2a_async_input\r\n-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"file\"; filename=\"example-file\"\r\nContent-Type: application/octet-stream\r\n\r\n<string>\r\n-----011000010111000001101001--")
.asString();

require &#x27;uri&#x27;
require &#x27;net/http&#x27;

url = URI("https://api.minimaxi.com/v1/files/upload")

http = Net::HTTP.new(url.host, url.port)
http.use_ssl = true

request = Net::HTTP::Post.new(url)
request["Authorization"] = &#x27;Bearer <token>&#x27;
request.body = "-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"purpose\"\r\n\r\nt2a_async_input\r\n-----011000010111000001101001\r\nContent-Disposition: form-data; name=\"file\"; filename=\"example-file\"\r\nContent-Type: application/octet-stream\r\n\r\n<string>\r\n-----011000010111000001101001--"

response = http.request(request)
puts response.read_body

200{
"file": {
"file_id": "${file_id}",
"bytes": 5896337,
"created_at": 1700469398,
"filename": "MiniMax Open Platform-Test bot.docx",
"purpose": "t2a_async_input"
},
"base_resp": {
"status_code": 0,
"status_msg": "success"
}
}

​Authorizationstringheader必填HTTP: Bearer Auth

- Security Scheme Type: http

- HTTP Authorization Scheme: Bearer API_key，用于验证账户信息，可在 账户管理>接口密钥 中查看。

​Content-Typeenum<string>默认值:multipart/form-datan必填请求体的媒介类型 multipart/form-data

可用选项: multipart/form-data multipart/form-data​purposeenum<string>必填文件使用目的。取值及支持格式如下：

- voice_clone: 快速复刻原始文件，（支持mp3、m4a、wav格式）

- prompt_audio: 音色复刻的示例音频，（支持mp3、m4a、wav格式）

- t2a_async_input: 异步长文本语音生成合成中，请求体中的文本文件（支持text、zip格式）

- video_understanding: 多模态理解使用的视频文件，在对话请求中以 mm_file://{file_id} 形式引用，最长保存时间为 7 天（支持 MP4、AVI、MOV、MKV 格式）

- video_generation_input: 视频生成的输入素材（首帧图 / 参考图 / 参考视频 / 参考音频），在生成请求 content 的 url 字段以 mm_file://{file_id} 形式引用，有效期 7 天（过期后发起生成返回 file expired，需重新上传）；上传即校验规格，不合格返回 400 且不留存，heic/heif 宽高由服务端解析、无需客户端转码。

video_generation_input 支持格式与单文件大小上限：

类型扩展名单文件上限

图片jpg / jpeg / png / webp / heic / heif30 MB

参考视频mp4 / mov50 MB

参考音频wav / mp315 MB

可用选项: voice_clone, prompt_audio, t2a_async_input, video_understanding, video_generation_input 示例:"t2a_async_input"

​filefile必填需要上传的文件。填写文件的路径地址

200 - application/json​fileobjectShow child attributes

​base_respobjectShow child attributes

此页面对您有帮助吗？

是否⌘I

## AI SDK

### 来源元数据

- 官方地址：https://platform.minimaxi.com/docs/api-reference/text-ai-sdk
- 抓取时间：2026-08-07T14:37:28.722Z
- 内容哈希：7714734beb3fb80434881bb39d998da3fd2bb6ee6dc1291ec516fc4221178aa0
- 抓取方式：http

### 官方正文

为了满足开发者对 AI SDK 生态的使用需求，MiniMax 提供了官方社区 Provider。通过简单的配置，即可将 MiniMax 的能力接入到 AI SDK 生态中。

npmpnpmnpm install ai vercel-minimax-ai-provider

pnpm add ai vercel-minimax-ai-provider

export MINIMAX_API_KEY=${YOUR_API_KEY}

TypeScriptimport { minimax } from &#x27;vercel-minimax-ai-provider&#x27;;
import { generateText } from &#x27;ai&#x27;;

const { text, reasoning } = await generateText({
model: minimax(&#x27;MiniMax-M3&#x27;),
system: &#x27;You are a helpful assistant.&#x27;,
prompt: &#x27;Hi, how are you?&#x27;,
});

if (reasoning) {
console.log(`Thinking:\n${reasoning}\n`);
}
console.log(`Text:\n${text}\n`);

在多轮 Function Call 对话中，必须将完整的模型返回（即 assistant 消息）添加到对话历史，以保持思维链的连续性：

- 将完整的 result.response.messages 添加到消息历史（包含所有 assistant 和 tool 消息）

使用 AI SDK 时，支持 MiniMax-M3 MiniMax-M2.7 MiniMax-M2.7-highspeed MiniMax-M2.5 MiniMax-M2.5-highspeed MiniMax-M2.1 MiniMax-M2.1-highspeed MiniMax-M2 模型：
模型名称上下文窗口模型介绍

MiniMax-M31,000,000最新 M 系列语言模型，适用于 Agent 推理、工具调用、代码和长上下文任务

MiniMax-M2.7204,800开启模型的自我迭代（输出速度约 60 TPS）

MiniMax-M2.7-highspeed204,800M2.7 极速版：效果不变，更快，更敏捷（输出速度约 100 TPS）

MiniMax-M2.5204,800顶尖性能与极致性价比，轻松驾驭复杂任务（输出速度约 60 TPS）

MiniMax-M2.5-highspeed204,800M2.5 极速版：效果不变，更快，更敏捷（输出速度约 100 TPS）

MiniMax-M2.1204,800强大多语言编程能力，全面升级编程体验（输出速度约 60 TPS）

MiniMax-M2.1-highspeed204,800M2.1 极速版：效果不变，更快，更敏捷（输出速度约 100 TPS）

MiniMax-M2204,800专为高效编码与 Agent 工作流而生

TPS（Tokens Per Second）的计算方式详见常见问题 > 接口相关。
AI SDK 兼容接口支持 MiniMax-M3 MiniMax-M2.7 MiniMax-M2.7-highspeed MiniMax-M2.5 MiniMax-M2.5-highspeed MiniMax-M2.1 MiniMax-M2.1-highspeed MiniMax-M2
模型。如需使用其他模型，请使用标准的 MiniMax API 接口。

在使用 AI SDK 接入时，我们支持以下输入参数：
参数支持状态说明

model完全支持支持 MiniMax-M3 MiniMax-M2.7 MiniMax-M2.7-highspeed MiniMax-M2.5 MiniMax-M2.5-highspeed MiniMax-M2.1 MiniMax-M2.1-highspeed MiniMax-M2 模型

messages部分支持支持文本和工具调用，不支持图像和文档输入

maxTokens完全支持最大生成 token 数

system完全支持系统提示词

temperature完全支持取值范围 [0, 2]，控制输出随机性，建议取值 1

toolChoice完全支持工具选择策略

tools完全支持工具定义

topP完全支持核采样参数，取值范围 [0, 1]，MiniMax-M3 默认值 0.95，MiniMax-M2.x 系列默认值 0.9

字段类型支持状态说明

role="user"完全支持用户文本消息

role="assistant"完全支持助手响应

role="tool"完全支持工具调用结果

type="text"完全支持文本内容

type="tool-call"完全支持工具调用

type="tool-result"完全支持工具调用结果

type="image"不支持暂不支持图像输入

type="file"不支持暂不支持文件输入

TypeScriptimport { minimax } from &#x27;vercel-minimax-ai-provider&#x27;;
import { streamText } from &#x27;ai&#x27;;

console.log("Starting stream response...\n");
console.log("=".repeat(60));
console.log("Thinking Process:");
console.log("=".repeat(60));

const result = streamText({
model: minimax(&#x27;MiniMax-M3&#x27;),
system: &#x27;You are a helpful assistant.&#x27;,
prompt: &#x27;Hi, how are you?&#x27;,
onError({ error }) {
console.error(error);
},
});

let inText = false;

for await (const part of result.fullStream) {
if (part.type === &#x27;reasoning&#x27;) {
// 流式输出思考过程
process.stdout.write(part.text);
} else if (part.type === &#x27;text&#x27;) {
if (!inText) {
inText = true;
console.log("\n" + "=".repeat(60));
console.log("Response Content:");
console.log("=".repeat(60));
}
// 流式输出文本内容
process.stdout.write(part.text);
}
}

console.log("\n");

-
AI SDK 兼容接口目前支持 MiniMax-M3 MiniMax-M2.7 MiniMax-M2.7-highspeed MiniMax-M2.5 MiniMax-M2.5-highspeed MiniMax-M2.1 MiniMax-M2.1-highspeed MiniMax-M2 模型

-
temperature 参数取值范围为 [0, 2]，超出范围会返回错误

-
当前不支持图像和文档类型的输入

-
默认的 minimax Provider 实例使用 Anthropic 兼容 API 格式。如需使用 OpenAI 兼容格式，请使用 minimaxOpenAI。

-
更多信息请参阅 MiniMax AI Provider on AI SDK 和 GitHub 仓库

此页面对您有帮助吗？

是否⌘I
