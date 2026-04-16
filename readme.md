# create-prompt

基于 **DeepSeek**（OpenAI 兼容接口）的终端工具：对你输入的提示词做 **多角色协作式优化**，输出更符合「角色 + 上下文 + 任务」结构的新提示词。

## 功能概览

- **流式输出**：审查、提问、生成阶段在终端逐字打印模型回复。
- **三阶段流水线**（与 `src/model/Chat.ts` 中逻辑一致）：
  1. **审查者**：对当前提示词打 1–5 分，并给出不超过 3 条优化建议。
  2. **提问者**：根据审查结果至少提出 3 个问题，向用户收集更多上下文。
  3. **提示词生成者**：结合原始提示词、审查环节产生的内容，以及你在终端中的回答，生成新提示词；若直接回车不答，则按「无额外回答」路径仅用原始提示词与审查信息生成。

入口程序为 `src/index.ts`：循环读取「请输入您的提示词」，每次调用 `Chat.promptOptimization`，最后打印「提示词优化结果」。

## 技术栈

- **运行时**：Node.js，**ES Module**（`package.json` 中 `"type": "module"`）。
- **语言**：TypeScript；本地开发用 `tsx` 直接执行 `src/index.ts`。
- **API**：`openai` 官方 SDK，通过环境变量指向 DeepSeek 的 base URL 与模型名。

## 目录结构

| 路径 | 说明 |
|------|------|
| `src/index.ts` | 程序入口：循环读入提示词并触发优化。 |
| `src/model/Chat.ts` | 核心：`OpenAI` 客户端、流式 `chat`、三阶段 `promptOptimization` 及私有方法。 |
| `src/utils/readline.ts` | 基于 `readline/promises` 的终端提问封装。 |
| `src/model/Embedding.ts` | 百炼（阿里云）Embedding 封装；**当前未被入口引用**，供后续扩展使用。 |

## 环境变量

在项目根目录创建 `.env`（已加入 `.gitignore`），至少配置 DeepSeek 相关项：

| 变量 | 用途 |
|------|------|
| `DEEPSEEK_API_KEY` | DeepSeek API 密钥。 |
| `DEEPSEEK_BASE_URL` | 兼容 OpenAI 的 API 根地址。 |
| `DEEPSEEK_MODEL` | 使用的聊天模型名称。 |

若使用 `Embedding.ts`，还需配置（示例名与代码一致）：

| 变量 | 用途 |
|------|------|
| `BAILIAN_MODEL_KEY` | 百炼 API Key。 |
| `BAILIAN_MODEL_BASE_URL` | 百炼 OpenAI 兼容 Base URL。 |
| `BAILIAN_MODEL_ENDPOINT` | Embedding 模型 endpoint / 模型名。 |

## 安装与运行

```bash
pnpm install
pnpm start
```

`pnpm start` 等价于 `tsx ./src/index.ts`，会加载 `dotenv/config` 读取 `.env`。

## 使用说明

1. 启动后按提示输入一段待优化的提示词。
2. 等待审查与提问环节在终端流式输出结束。
3. 在「请回答提问者提问…」处输入补充信息；若希望模型仅根据原始提示词与审查内容生成，可直接回车。
4. 终端会输出最终「提示词优化结果」，随后可继续输入下一轮提示词。

---

*本项目包名为 `create-prompt`，侧重「从用户提示词到可执行、结构更清晰的新提示词」的交互式生成流程。*
