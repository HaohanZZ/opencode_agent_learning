/**
 * ============================================================
 * Day 5-C: 系统提示词构建
 * ============================================================
 *
 * 核心观点：
 *
 *   系统提示词 = Agent的"灵魂"
 *
 *   它告诉Agent：
 *   - 你是谁（角色定义）
 *   - 你能做什么（能力说明）
 *   - 你应该怎么做（行为准则）
 *   - 你有哪些工具（工具描述）
 *
 * ============================================================
 */

import z from "zod"

// ============================================================
// 场景导入：提示词如何影响Agent行为
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("场景导入：同一个模型，不同的提示词")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 实验：同样的输入，不同的提示词
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 用户输入: "这段代码有什么问题？"
 *
 * 提示词A（通用助手）：
 *   "你是一个有帮助的AI助手。"
 *
 *   AI回答: "请提供具体的代码，我可以帮你分析。"
 *
 * 提示词B（代码审查专家）：
 *   "你是一个资深代码审查专家，专注于发现代码中的：
 *    - 性能问题
 *    - 安全漏洞
 *    - 代码风格问题
 *    请用专业但友好的语气提供反馈。"
 *
 *   AI回答: "请分享你的代码，我会从性能、安全、风格三个
 *           维度进行专业审查，并提供具体的改进建议。"
 *
 * 结论：提示词决定了Agent的"人格"和"专业度"
 */

// ============================================================
// 第1层：提示词的分层结构
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第1层：提示词的分层结构")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * OpenCode提示词的分层
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 源码位置: packages/opencode/src/session/system.ts
 *
 * SystemPrompt命名空间提供的分层：
 *
 * ┌─────────────────────────────────────────────────────────┐
 * │ 第1层: header                                          │
 * │        针对特定Provider的预处理                         │
 * │        (如Anthropic的特殊系统消息处理)                  │
 * ├─────────────────────────────────────────────────────────┤
 * │ 第2层: instructions                                    │
 * │        核心指令（来自codex_header.txt）                 │
 * │        定义Agent的基本行为准则                          │
 * ├─────────────────────────────────────────────────────────┤
 * │ 第3层: provider                                        │
 * │        针对特定模型的优化提示词                         │
 * │        (Claude用anthropic.txt, GPT用beast.txt)         │
 * ├─────────────────────────────────────────────────────────┤
 * │ 第4层: environment                                     │
 * │        环境信息（工作目录、平台、日期等）               │
 * ├─────────────────────────────────────────────────────────┤
 * │ 第5层: custom                                          │
 * │        用户自定义指令（AGENTS.md等）                    │
 * └─────────────────────────────────────────────────────────┘
 */

// SystemPrompt命名空间的简化实现
namespace SystemPrompt {
  /**
   * 第1层：Header
   * 针对特定Provider的预处理
   *
   * 源码: system.ts:22-25
   */
  export function header(providerID: string): string[] {
    // Anthropic需要特殊的系统消息处理
    if (providerID.includes("anthropic")) {
      return ["You are Claude, a helpful AI assistant."]
    }
    return []
  }

  /**
   * 第2层：Instructions
   * 核心指令
   *
   * 源码: system.ts:27-29
   */
  export function instructions(): string {
    // 实际内容来自 codex_header.txt
    return `You are an AI coding agent with access to tools.
    
Core principles:
- Be helpful, harmless, and honest
- Write clean, efficient, and well-documented code
- Follow the user's requirements carefully
- Ask for clarification when needed`
  }

  /**
   * 第3层：Provider-specific
   * 针对特定模型的优化
   *
   * 源码: system.ts:31-38
   */
  export function provider(model: { api: { id: string } }): string[] {
    const modelId = model.api.id

    // GPT系列使用beast.txt
    if (modelId.includes("gpt-") || modelId.includes("o1") || modelId.includes("o3")) {
      return [`You are GPT, optimized for coding tasks.`]
    }

    // Gemini使用gemini.txt
    if (modelId.includes("gemini-")) {
      return [`You are Gemini, optimized for coding tasks.`]
    }

    // Claude使用anthropic.txt
    if (modelId.includes("claude")) {
      return [`You are Claude, optimized for coding tasks.`]
    }

    // 默认使用通用提示词
    return [`You are an AI coding assistant.`]
  }

  /**
   * 第4层：Environment
   * 环境信息
   *
   * 源码: system.ts:40-63
   */
  export function environment(): string[] {
    return [
      `Here is some useful information about the environment you are running in:`,
      `<env>`,
      `  Working directory: /project`,
      `  Is directory a git repo: yes`,
      `  Platform: ${process.platform}`,
      `  Today's date: ${new Date().toDateString()}`,
      `</env>`,
    ]
  }

  /**
   * 第5层：Custom
   * 用户自定义指令
   *
   * 源码: system.ts:79-137
   */
  export async function custom(): Promise<string[]> {
    // 从以下位置加载自定义指令：
    // 1. 项目本地的AGENTS.md、CLAUDE.md、CONTEXT.md
    // 2. 全局配置目录的AGENTS.md
    // 3. 用户配置的instructions URL

    // 这里模拟返回
    return [`Instructions from: AGENTS.md`, `## Code Style`, `- Use TypeScript`, `- Follow existing patterns`]
  }

  /**
   * 构建完整的系统提示词
   */
  export async function build(model: { api: { id: string } }, providerID: string): Promise<string[]> {
    const parts: string[] = []

    // 第1层：Header
    parts.push(...header(providerID))

    // 第2层：Instructions
    parts.push(instructions())

    // 第3层：Provider-specific
    parts.push(...provider(model))

    // 第4层：Environment
    parts.push(...environment())

    // 第5层：Custom
    parts.push(...(await custom()))

    return parts
  }
}

console.log("--- 系统提示词分层演示 ---\n")

const demoModel = { api: { id: "claude-sonnet-4-20250514" } }
const demoProviderID = "anthropic"

const fullPrompt = await SystemPrompt.build(demoModel, demoProviderID)

console.log("完整系统提示词包含以下层:\n")
fullPrompt.forEach((part, i) => {
  const preview = part.slice(0, 50).replace(/\n/g, " ")
  console.log(`  [层${i + 1}] ${preview}...`)
})

// ============================================================
// 第2层：工具描述注入
// ============================================================

console.log("\n━━━━━━━━━━━━━━使用")
console.log("第2层：工具描述注入")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 为什么需要工具描述？
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * Agent需要知道：
 * 1. 有哪些工具可用
 * 2. 每个工具做什么
 * 3. 每个工具需要什么参数
 *
 * 这些信息通过"工具描述"注入到提示词中
 */

// 工具描述的格式（AI SDK标准）
interface ToolDefinition {
  name: string
  description: string
  parameters: {
    type: "object"
    properties: Record<
      string,
      {
        type: string
        description: string
      }
    >
    required?: string[]
  }
}

// 示例工具定义
const readToolDefinition: ToolDefinition = {
  name: "read",
  description: "Read a file from the local filesystem. Use this when you need to read a specific file.",
  parameters: {
    type: "object",
    properties: {
      filePath: {
        type: "string",
        description: "The absolute path to the file to read",
      },
      limit: {
        type: "number",
        description: "The maximum number of lines to read",
      },
      offset: {
        type: "number",
        description: "The line number to start reading from",
      },
    },
    required: ["filePath"],
  },
}

const writeToolDefinition: ToolDefinition = {
  name: "write",
  description: "Write a file to the local filesystem.",
  parameters: {
    type: "object",
    properties: {
      filePath: {
        type: "string",
        description: "The absolute path to the file to write",
      },
      content: {
        type: "string",
        description: "The content to write to the file",
      },
    },
    required: ["filePath", "content"],
  },
}

// 工具描述在API请求中的格式
function formatToolsForPrompt(tools: ToolDefinition[]): string {
  let prompt = "You have access to the following tools:\n\n"

  for (const tool of tools) {
    prompt += `## ${tool.name}\n`
    prompt += `${tool.description}\n\n`
    prompt += `Parameters:\n`
    prompt += "```json\n"
    prompt += JSON.stringify(tool.parameters, null, 2)
    prompt += "\n```\n\n"
  }

  return prompt
}

const toolsPrompt = formatToolsForPrompt([readToolDefinition, writeToolDefinition])
console.log(toolsPrompt.slice(0, 500) + "...")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 工具描述的来源
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * OpenCode中，工具描述来自：
 *
 * 1. Tool.schema.input（Zod Schema）
 *    ↓ 转换
 * 2. JSON Schema格式
 *    ↓ 注入
 * 3. 系统提示词 / API请求
 *
 * 转换过程使用AI SDK的jsonSchema函数
 */

// ============================================================
// 第3层：环境信息的价值
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第3层：环境信息的价值")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 环境信息包含什么？
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 源码: system.ts:40-63
 *
 * <env>
 *   Working directory: /home/user/project    ← 知道在哪里工作
 *   Is directory a git repo: yes             ← 知道是否可以用git命令
 *   Platform: linux                          ← 知道操作系统差异
 *   Today's date: Mon Jan 15 2024            ← 知道当前日期
 * </env>
 *
 * 为什么这些信息重要？
 *
 * 1. Working directory
 *    - Agent知道相对路径的基准
 *    - 可以正确处理 "./src/index.ts"
 *
 * 2. Is git repo
 *    - 决定是否建议使用git命令
 *    - 决定是否需要初始化git
 *
 * 3. Platform
 *    - Windows vs Linux命令差异
 *    - 路径分隔符差异（\ vs /）
 *
 * 4. Today's date
 *    - 生成正确的日期戳
 *    - 判断文件是否过期
 */

// 环境信息的实际应用示例
function demoEnvironmentUsage() {
  console.log("\n--- 环境信息使用示例 ---\n")

  // 场景：用户说"创建今天的日志文件"
  const today = new Date().toISOString().slice(0, 10)
  const logFileName = `logs/${today}.log`

  console.log(`用户: "创建今天的日志文件"`)
  console.log(`Agent: `)
  console.log(`  [思考] 今天是${today}，应该创建 ${logFileName}`)
  console.log(`  [调用] write({ path: "${logFileName}", content: "" })`)
}

demoEnvironmentUsage()

// ============================================================
// 第4层：自定义指令加载
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第4层：自定义指令加载")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 自定义指令的来源
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 源码: system.ts:65-137
 *
 * 查找顺序：
 *
 * 1. 本地项目文件（向上查找）
 *    - AGENTS.md
 *    - CLAUDE.md
 *    - CONTEXT.md（已弃用）
 *
 * 2. 全局配置目录
 *    - ~/.config/opencode/AGENTS.md
 *    - ~/.claude/CLAUDE.md（兼容Claude Code）
 *
 * 3. 用户配置的URL
 *    - opencode.json中的instructions字段
 */

// AGENTS.md示例
const exampleAgentsMd = `# AGENTS.md

This file contains instructions for agentic coding agents working in this repository.

## Build Commands

- \`bun dev\` - Run development server
- \`bun test\` - Run all tests
- \`bun run typecheck\` - Run TypeScript type checking

## Code Style

- Use TypeScript strict mode
- Prefer const over let
- Avoid any type

## Important Files

- src/index.ts - Main entry point
- src/config/ - Configuration files
`

console.log("AGENTS.md示例:\n")
console.log(exampleAgentsMd.slice(0, 300) + "...")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 为什么自定义指令很重要？
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 1. 项目特定的命令
 *    - 不用每次都告诉Agent怎么运行测试
 *    - Agent自动知道：bun test
 *
 * 2. 代码风格要求
 *    - 团队的编码规范
 *    - Agent生成的代码符合团队风格
 *
 * 3. 重要文件位置
 *    - Agent快速定位关键文件
 *    - 减少搜索时间
 *
 * 4. 禁止事项
 *    - 某些文件不应该修改
 *    - 某些命令不应该执行
 */

/**
 * 🎯 练习：编写AGENTS.md
 *
 * 为一个Express.js项目编写AGENTS.md：
 */

const practiceAgentsMd = `# AGENTS.md

## Project Overview

Express.js REST API with TypeScript

## Commands

- \`npm run dev\` - Start development server with hot reload
- \`npm test\` - Run tests with Jest
- \`npm run build\` - Build for production

## Code Style

- Use ES modules
- Async/await over callbacks
- Centralized error handling

## Architecture

- src/routes/ - API route definitions
- src/controllers/ - Request handlers
- src/services/ - Business logic
- src/models/ - Database models

## Important

- Never commit .env files
- Always validate user input
- Use parameterized queries for SQL
`

console.log("\n练习答案:")
console.log(practiceAgentsMd)

// ============================================================
// 第5层：Agent特定的提示词
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第5层：Agent特定的提示词")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 不同Agent有不同的提示词
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 源码位置:
 *   - packages/opencode/src/agent/prompt/explore.txt
 *   - packages/opencode/src/agent/prompt/compaction.txt
 *   - 等等
 */

// explore Agent的提示词（简化版）
const explorePrompt = `You are a fast exploration agent specialized for exploring codebases.

Your job is to:
1. Quickly find files by patterns (e.g., "src/components/**/*.tsx")
2. Search code for keywords (e.g., "API endpoints")
3. Answer questions about the codebase

Thoroughness levels:
- "quick" for basic searches
- "medium" for moderate exploration
- "very thorough" for comprehensive analysis

Be concise and efficient. Return relevant information quickly.`

// compaction Agent的提示词（简化版）
const compactionPrompt = `You are a context compaction agent.

Your job is to summarize conversation history to reduce token usage while preserving:
1. Key decisions made
2. Important context
3. Pending tasks

Output a concise summary that captures the essence of the conversation.`

// title Agent的提示词
const titlePrompt = `Generate a concise title (max 50 characters) for this conversation.

The title should:
1. Reflect the main topic
2. Be easy to search for
3. Not include the date or time

Return ONLY the title, nothing else.`

console.log("--- 不同Agent的提示词 ---\n")

console.log("explore Agent 提示词:")
console.log(explorePrompt.slice(0, 150) + "...\n")

console.log("compaction Agent 提示词:")
console.log(compactionPrompt.slice(0, 150) + "...\n")

console.log("title Agent 提示词:")
console.log(titlePrompt)

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 提示词如何影响Agent行为
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * explore的提示词强调：
 *   - "快速"、"高效"
 *   - "简洁"
 *   - 明确的工作范围
 *
 * compaction的提示词强调：
 *   - "总结"
 *   - "保留关键信息"
 *   - "减少token"
 *
 * title的提示词强调：
 *   - "简洁"（最多50字符）
 *   - "只返回标题"
 *   - "不要日期时间"
 */

// ============================================================
// 总结与UML图
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("总结")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * UML流程图：系统提示词构建
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 *                         ┌─────────────────┐
 *                         │   build(model,  │
 *                         │   providerID)   │
 *                         └────────┬────────┘
 *                                  │
 *                                  ▼
 *                    ┌─────────────────────────┐
 *                    │ 第1层: header()         │
 *                    │ Provider特定预处理       │
 *                    └────────────┬────────────┘
 *                                 │
 *                                 ▼
 *                    ┌─────────────────────────┐
 *                    │ 第2层: instructions()   │
 *                    │ 核心行为准则             │
 *                    └────────────┬────────────┘
 *                                 │
 *                                 ▼
 *                    ┌─────────────────────────┐
 *                    │ 第3层: provider()       │
 *                    │ 模型特定优化             │
 *                    └────────────┬────────────┘
 *                                 │
 *                                 ▼
 *                    ┌─────────────────────────┐
 *                    │ 第4层: environment()    │
 *                    │ 环境信息注入             │
 *                    └────────────┬────────────┘
 *                                 │
 *                                 ▼
 *                    ┌─────────────────────────┐
 *                    │ 第5层: custom()         │
 *                    │ 用户自定义指令           │
 *                    └────────────┬────────────┘
 *                                 │
 *                                 ▼
 *                    ┌─────────────────────────┐
 *                    │ + Agent特定prompt       │
 *                    │ (如explore.txt)         │
 *                    └────────────┬────────────┘
 *                                 │
 *                                 ▼
 *                    ┌─────────────────────────┐
 *                    │ + 工具描述              │
 *                    │ (Tool Schema → JSON)    │
 *                    └────────────┬────────────┘
 *                                 │
 *                                 ▼
 *                         ┌───────────────┐
 *                         │ 完整系统提示词 │
 *                         │ string[]      │
 *                         └───────────────┘
 */

/**
 * 📋 Day 5-C 学习清单
 */
const learningChecklist = [
  "能解释提示词的5层结构",
  "理解环境信息的价值",
  "知道如何编写AGENTS.md",
  "理解不同Agent的提示词差异",
]

console.log("学习清单:")
learningChecklist.forEach((item, i) => {
  console.log(`  [ ] ${i + 1}. ${item}`)
})

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 苏格拉底式提问
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 1. 为什么提示词要分层而不是写成一个字符串？
 *    提示：考虑可维护性、复用性、灵活性
 *
 * 2. 如果AGENTS.md很大（比如100KB），会有什么问题？
 *    提示：考虑token限制、响应速度
 *
 * 3. 为什么不同的模型（Claude vs GPT）需要不同的提示词？
 *    提示：考虑模型的训练差异、能力差异
 *
 * 4. 工具描述是放在系统提示词里还是单独传递？
 *    提示：查阅AI SDK的实现方式
 *
 * 5. 如果要让Agent"记住"用户的偏好，应该怎么做？
 *    提示：考虑AGENTS.md、全局配置、会话上下文
 */

console.log("\n============================================================")
console.log("Day 5-C 完成！")
console.log("============================================================")
console.log("")
console.log("核心要点:")
console.log("  系统提示词 = Agent的灵魂")
console.log("  提示词分层 = header + instructions + provider + environment + custom")
console.log("  AGENTS.md = 项目特定的Agent指南")
console.log("")
