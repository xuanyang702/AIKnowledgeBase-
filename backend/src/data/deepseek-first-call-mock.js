/**
 * DeepSeek 首次调用的教学用模拟返回。
 * 不是真实调用结果，文件里也没有密钥。
 *
 * 响应字段照抄 2026-12-09 核对的官方 Chat Completions 非流式示例：
 * https://api-docs.deepseek.com/api/create-chat-completion
 * 示例原文是该页 “200 (No streaming)” 下的 JSON。
 * 教程请求打开了 thinking；这一则官方示例没有写出 reasoning_content。
 */
const 模拟首次调用返回 = {
  标注: "模拟数据 / 示例返回，不是真实调用结果",
  来源: "https://api-docs.deepseek.com/api/create-chat-completion",
  核对日期: "2026-12-09",
  说明: "下面的 JSON 照抄官方文档给出的非流式响应示例，用来演示“查看返回结果”这一步大概会看到哪一类结构。本站没有用真实密钥请求过 DeepSeek。教程里的 curl 打开了 thinking；官方这一则示例没有写出 reasoning_content。你自己调用时如果多出字段，以官方文档和终端里实际打印的内容为准。",
  响应: {
    id: "88beaa90-17fd-45fc-939c-2ef75e2d913c",
    object: "chat.completion",
    created: 1793084842,
    model: "deepseek-flash",
    choices: [
      {
        index: 0,
        message: {
          role: "assistant",
          content: "Hello! 👋 How can I help you today?",
        },
        logprobs: null,
        finish_reason: "stop",
      },
    ],
    usage: {
      prompt_tokens: 7,
      completion_tokens: 11,
      total_tokens: 18,
      prompt_tokens_details: {
        cached_tokens: 0,
      },
      prompt_cache_hit_tokens: 0,
      prompt_cache_miss_tokens: 7,
    },
    system_fingerprint: "e72d3c7f663d3e1383b00b3884cb4501",
  },
};

module.exports = {
  模拟首次调用返回,
};
