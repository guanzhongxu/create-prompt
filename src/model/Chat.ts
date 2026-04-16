import { OpenAI } from "openai";
import type { ChatCompletionMessageParam } from "openai/resources";
import readline from "../utils/readline.js";

export interface Message {
  role: "system" | "user" | "ass";
}

export interface Callback {
  (message: string): void;
}

export default class Chat {
  static #agent = new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseURL: process.env.DEEPSEEK_BASE_URL,
  });
  static #temperature = 0;

  static #messages = new Map<string, []>();
  static chat = async (
    messages: ChatCompletionMessageParam[],
    callback: Callback,
    userId?: string,
  ) => {
    let str = "";
    const result = await Chat.#agent.chat.completions.create({
      model: process.env.DEEPSEEK_MODEL as string,
      messages,
      stream: true,
      temperature: Chat.#temperature,
    });
    for await (const chunk of result) {
      callback(chunk.choices[0]?.delta?.content || "");
      str += chunk.choices[0]?.delta?.content || "";
    }
    return str;
  };

  // 提示词优化
  static promptOptimization = async (prompt: string, callback: Callback) => {
    // 审查者给出评分和优化建议
    const reviewResult = await this.#promptReview(prompt, callback);
    // 提问者根据审查者的反馈，向用户提问，获取更多的上下文信息
    const questionResult = await this.#promptQuestion(reviewResult, callback);
    const input = await readline(
      "请回答提问者提问，为完善更好的提示词(如什么都不输入，ai将为直接您生成一个提示词)：",
    );
    const generatorResult = await Chat.#promptGenerator(prompt, callback, questionResult, input);
    console.log("提示词优化生成完毕，最终的提示词为：" + generatorResult);
    return generatorResult;
  };

  // 提示词审查
  static #promptReview = async (prompt: string, callback: Callback) => {
    console.log("提示词审查开始\n");
    const systemPrompt: ChatCompletionMessageParam = {
      role: "system",
      content:
        "你是一个提示词优化专家，你的任务是对当前用户的提示词进行1-5分的评分，并给出优化建议。建议数量不超过3条。",
      name: "system",
    };
    const userPrompt: ChatCompletionMessageParam = {
      role: "user",
      content: prompt,
      name: "user",
    };
    const messages: ChatCompletionMessageParam[] = [systemPrompt, userPrompt];
    const result = await Chat.chat(messages, callback);
    console.log("\n提示词审查完成，即将开始提示词提问环节\n");
    return result;
  };

  // 提问者根据审查者的反馈，向用户提问，获取更多的上下文信息
  static #promptQuestion = async (prompt: string, callback: Callback) => {
    console.log("提问者开始提问\n");
    const systemPrompt: ChatCompletionMessageParam = {
      role: "system",
      content:
        "你是一个资深的提示词提问者，你的任务是根据审查者的反馈，向用户提问，获取更多的上下文信息。至少提出3个问题。",
      name: "system",
    };
    const userPrompt: ChatCompletionMessageParam = {
      role: "user",
      content: `审查者的反馈：${prompt}`,
      name: "user",
    };
    const messages: ChatCompletionMessageParam[] = [systemPrompt, userPrompt];
    const result = await Chat.chat(messages, callback);
    console.log("\n请回答提问者提问，为完善更好的提示词\n");
    return result;
  };

  // 提示词生成者
  static #promptGenerator = async (
    prompt: string,
    callback: Callback,
    ask: string,
    answer?: string,
  ) => {
    console.log("提示词生成者开始生成提示词\n");
    const systemPrompt: ChatCompletionMessageParam = {
      role: "system",
      content: `
            你是一个资深的提示词生成者，你的任务是根据用户的原始提示词和审查者提出的问题，生成一个提示词。提示词需要包含角色、上下文、任务。
            注意：
                用户回答审查者提出的问题，你需要根据用户回答的内容，生成新的提示词。
                用户没有回答审查者提出的问题，你需要根据用户的原始提示词结合审查者提出的优化，生成新的提示词。
            `,
      name: "system",
    };
    const userPrompt: ChatCompletionMessageParam = {
      role: "user",
      content: `用户的问题：${prompt}`,
      name: "user",
    };
    // 审查者提出的问题
    const reviewPrompt: ChatCompletionMessageParam = {
      role: "assistant",
      content: `审查者提出的问题：${ask}`,
      name: "assistant",
    };
    // 用户回答
    const userAnswerPrompt: ChatCompletionMessageParam = {
        role: "user",
        content: `用户回答：${answer || "用户没有回答审查者提出的问题"}`,
        name: "user",
      };
      const messages: ChatCompletionMessageParam[] = [systemPrompt, userPrompt ,reviewPrompt,userAnswerPrompt];

    const result = await Chat.chat(messages, callback);
    console.log("\n提示词生成者完成生成提示词\n");
    return result;
  };
}
