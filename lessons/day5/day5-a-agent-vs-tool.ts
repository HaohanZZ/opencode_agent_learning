/**
 * ============================================================
 * Day 5-A: Agent vs Tool - 本质区别与第一性原理
 * ============================================================
 *
 * 核心观点（读完这句话就懂了80%）：
 *
 *   Tool = 单一能力的封装（做什么）
 *   Agent = 多能力的编排者（做什么 + 怎么做 + 何时做）
 *
 *   Tool是"手"，Agent是"大脑+手"
 *
 * ============================================================
 */

import z from "zod"

// ============================================================
// 场景导入：从现实世界理解Agent
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("场景导入：装修房子的比喻")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 比喻：装修房子
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * Tool = 装修工人
 *   - 水电工：只会接水管、拉电线
 *   - 木工：只会做柜子、安门
 *   - 油漆工：只会刷墙
 *   - 每个人只会一种技能，你叫他做什么他就做什么
 *
 * Agent = 装修项目经理
 *   - 知道整个装修流程
 *   - 知道什么时候该叫水电工，什么时候该叫木工
 *   - 能根据情况调整计划（发现墙面不平？先找泥工）
 *   - 能做决策（预算不够？换个便宜的地板）
 *
 * 这就是本质区别：
 *   Tool是被动的执行者
 *   Agent是主动的决策者
 */

// ============================================================
// 第1层：Tool的本质
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第1层：Tool的本质")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * Tool的定义（回顾Day 2）
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * Tool的核心特征：
 *
 * 1. 单一职责：每个Tool只做一件事
 *    - read.ts → 读取文件
 *    - write.ts → 写入文件
 *    - bash.ts → 执行命令
 *
 * 2. 被动执行：Tool不会自己决定何时运行
 *    - 用户调用 → Tool执行
 *    - Tool不会说"我觉得应该先读取文件"
 *
 * 3. 无状态：Tool不记住之前的调用
 *    - 调用read("a.txt")后，调用read("b.txt")
 *    - 第二次调用不知道第一次读的是什么
 */

// 简化的Tool定义
namespace Tool {
  // Tool的Schema定义
  export const Schema = z.object({
    name: z.string(), // 工具名称
    description: z.string(), // 工具描述
    input: z.any(), // 输入Schema
    output: z.any(), // 输出Schema
  })

  // Tool的执行函数签名
  type Execute<I, O> = (input: I, context: Context) => Promise<O>

  // 执行上下文
  interface Context {
    sessionID: string
    // 其他上下文信息...
  }

  // 完整的Tool定义
  export interface Definition<I, O> {
    name: string
    description: string
    schema: { input: z.ZodType<I>; output: z.ZodType<O> }
    execute: Execute<I, O>
  }
}

// 示例：一个简单的read工具
const readTool: Tool.Definition<{ path: string }, { content: string }> = {
  name: "read",
  description: "读取文件内容",
  schema: {
    input: z.object({ path: z.string() }),
    output: z.object({ content: z.string() }),
  },
  execute: async (input, context) => {
    // 模拟文件读取
    return { content: `模拟读取文件: ${input.path}` }
  },
}

console.log("Tool示例:")
console.log(`  名称: ${readTool.name}`)
console.log(`  描述: ${readTool.description}`)
console.log(`  特点: 单一职责、被动执行、无状态`)

/**
 * 🎯 练习1：判断Tool的特征（2分钟）
 *
 * 问：以下哪个是Tool的核心特征？
 *
 * A. 能自主决定执行顺序        → 不是！这是Agent
 * B. 能记住之前的调用结果      → 不是！Tool是无状态的
 * C. 只做一件事，被调用才执行  → 是！
 * D. 能处理复杂的多步骤任务    → 不是！这是Agent的能力
 */

// ============================================================
// 第2层：Agent的本质
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第2层：Agent的本质")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * Agent的核心能力
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * Agent能做Tool做不到的事：
 *
 * 1. 决策：知道什么时候用什么Tool
 *
 * 2. 编排：能把多个Tool组合起来完成复杂任务
 *
 * 3. 反思：能根据结果调整策略
 *    - Tool调用失败 → 换一个Tool或换个参数
 *
 * 4. 循环：能持续工作直到任务完成
 *    - 不是调用一次就结束
 *    - 而是"调用→思考→再调用"的循环
 */

// 简化的Agent定义
namespace AgentSimple {
  // Agent的配置
  export interface Config {
    name: string
    description?: string
    systemPrompt: string // 系统提示词（告诉Agent怎么思考）
    tools: string[] // 可用的Tool列表
    maxSteps?: number // 最大步数（防止无限循环）
  }

  // Agent的状态
  export interface State {
    step: number // 当前步数
    messages: Message[] // 对话历史
    toolResults: ToolResult[] // 工具调用结果
  }

  interface Message {
    role: "user" | "assistant" | "system"
    content: string
  }

  interface ToolResult {
    toolName: string
    input: any
    output: any
    success: boolean
  }
}

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 关键区别：Tool vs Agent
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * ┌─────────────────────────────────────────────────────────┐
 * │                     对比表格                            │
 * ├─────────────┬───────────────────┬───────────────────────┤
 * │    特征     │       Tool        │        Agent          │
 * ├─────────────┼───────────────────┼───────────────────────┤
 * │ 决策能力    │ 无（被动执行）     │ 有（主动决策）         │
 * │ 执行模式    │ 单次调用          │ 循环调用               │
 * │ 记忆        │ 无状态            │ 有状态（消息历史）      │
 * │ 工具使用    │ 就是一个工具       │ 可以调用多个工具        │
 * │ 目标        │ 完成单一任务       │ 达成复杂目标           │
 * │ 提示词      │ 无                │ 有（系统提示词）        │
 * └─────────────┴───────────────────┴───────────────────────┘
 */

console.log("\n对比表格:")
console.log("  Tool:  被动执行、单次调用、无状态")
console.log("  Agent: 主动决策、循环调用、有状态")

// ============================================================
// 第3层：为什么需要Agent？
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第3层：为什么需要Agent？")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 第一性原理分析
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 问：为什么Tool不够，还需要Agent？
 *
 * 回答链：
 *
 * 1. Tool只能做"原子操作"
 *    → 读取文件、写入文件、执行命令
 *    → 这些都是单一的动作
 *
 * 2. 但用户的任务是"复合操作"
 *    → "帮我修复这个bug"
 *    → 这需要：读取代码 → 理解代码 → 修改代码 → 测试
 *
 * 3. 谁来决定"先做什么后做什么"？
 *    → 这就是Agent的价值：编排Tool的执行顺序
 *
 * 4. 如果执行失败了怎么办？
 *    → Tool不知道，Agent可以重试或换策略
 *
 * 5. 结论：
 *    Tool提供能力，Agent提供智能
 *    没有Tool，Agent没有能力
 *    没有Agent，Tool没有智能
 */

// 场景演示：用户说"帮我修复bug"
function demoAgentWorkflow() {
  console.log("\n--- 用户请求: '帮我修复这个bug' ---\n")

  // 如果只有Tool，用户必须精确地告诉系统做什么
  console.log("【没有Agent】用户必须这样操作:")
  console.log("  1. 调用 read({ path: 'src/error.ts' })")
  console.log("  2. 自己阅读代码，找到bug")
  console.log("  3. 调用 edit({ path: 'src/error.ts', oldText: '...', newText: '...' })")
  console.log("  4. 调用 bash({ command: 'bun test' })")
  console.log("  → 用户必须知道每一步该做什么！")

  // 有Agent的话
  console.log("\n【有Agent】用户只需说:")
  console.log("  用户: '帮我修复这个bug'")
  console.log("  Agent: ")
  console.log("    [思考] 先读取错误相关的文件")
  console.log("    [调用] read({ path: 'src/error.ts' })")
  console.log("    [思考] 我看到了问题，变量名拼写错误")
  console.log("    [调用] edit({ path: 'src/error.ts', ... })")
  console.log("    [思考] 修改完成，运行测试验证")
  console.log("    [调用] bash({ command: 'bun test' })")
  console.log("    [思考] 测试通过，修复完成")
  console.log("  Agent: '已经修复了bug，测试通过'")
  console.log("  → 用户只说了一句话！")
}

demoAgentWorkflow()

// ============================================================
// 第4层：Agent的循环机制
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第4层：Agent的循环机制")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * Agent的核心：ReAct循环
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * ReAct = Reasoning + Acting
 *
 * 循环流程：
 *
 * ┌─────────────────────────────────────────────────────────┐
 * │                                                         │
 * │    ┌─────────┐    ┌─────────┐    ┌─────────┐          │
 * │    │  Think  │───>│   Act   │───>│ Observe │          │
 * │    │  思考   │    │  行动   │    │  观察   │           │
 * │    └─────────┘    └─────────┘    └─────────┘          │
 * │         ▲                               │              │
 * │         └───────────────────────────────┘              │
 * │                   循环继续                              │
 * │                                                         │
 * └─────────────────────────────────────────────────────────┘
 *
 * 1. Think（思考）：
 *    - 分析当前状态
 *    - 决定下一步做什么
 *    - "我应该先读取文件了解情况"
 *
 * 2. Act（行动）：
 *    - 调用一个Tool
 *    - read({ path: 'src/app.ts' })
 *
 * 3. Observe（观察）：
 *    - 获取Tool的返回结果
 *    - "文件内容是..."
 *    - 根据结果决定是否继续循环
 */

// 模拟Agent的循环
function simulateAgentLoop() {
  console.log("\n--- 模拟Agent循环: 用户说'查看package.json' ---\n")

  // 模拟的步骤
  const steps = [
    {
      think: "用户想查看package.json，我需要调用read工具",
      act: { tool: "read", input: { path: "package.json" } },
      observe: "返回了文件内容，包含name、version等字段",
    },
    {
      think: "已经获取到内容，任务完成，可以回复用户了",
      act: { tool: "none", input: {} },
      observe: "循环结束",
    },
  ]

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i]
    if (!step) continue
    console.log(`\n[步骤 ${i + 1}]`)
    console.log(`  Think:  ${step.think}`)
    console.log(`  Act:    ${step.act.tool}(${JSON.stringify(step.act.input)})`)
    console.log(`  Observe: ${step.observe}`)

    if (step.act.tool === "none") {
      console.log(`  → 循环结束，返回结果给用户`)
      break
    }
  }
}

simulateAgentLoop()

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 循环终止条件
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * Agent不会无限循环，有这些终止条件：
 *
 * 1. 任务完成：Agent认为已经回答了用户的问题
 * 2. 达到最大步数：防止无限循环（如maxSteps = 100）
 * 3. 遇到错误：无法继续执行
 * 4. 用户中断：用户取消操作
 */

// ============================================================
// 第5层：OpenCode中的Agent
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第5层：OpenCode中的Agent实现")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * OpenCode Agent.Info Schema（简化版）
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 源码位置: packages/opencode/src/agent/agent.ts
 */

// OpenCode Agent.Info的简化定义
namespace Agent {
  // Agent的模式
  export type Mode = "subagent" | "primary" | "all"

  // Agent的完整配置
  export const Info = z.object({
    name: z.string(), // Agent标识符
    description: z.string().optional(), // 描述（用于展示）
    mode: z.enum(["subagent", "primary", "all"]), // 运行模式

    // 核心配置
    prompt: z.string().optional(), // 系统提示词
    permission: z.any(), // 权限配置
    model: z
      .object({
        // 使用的模型
        modelID: z.string(),
        providerID: z.string(),
      })
      .optional(),

    // 行为控制
    temperature: z.number().optional(), // 温度参数
    topP: z.number().optional(), // Top-P参数
    steps: z.number().int().positive().optional(), // 最大步数

    // 元数据
    native: z.boolean().optional(), // 是否内置Agent
    hidden: z.boolean().optional(), // 是否隐藏
    color: z.string().optional(), // 显示颜色
    options: z.record(z.string(), z.any()), // 其他选项
  })

  export type Info = z.infer<typeof Info>
}

// OpenCode内置的Agent类型
const builtInAgents = {
  // build Agent：主要开发者Agent
  build: {
    name: "build",
    mode: "primary",
    description: "主要开发Agent，用于编写代码、修复bug",
    tools: ["read", "write", "edit", "bash", "glob", "grep"],
  },

  // plan Agent：规划Agent
  plan: {
    name: "plan",
    mode: "primary",
    description: "规划Agent，用于设计实现方案",
    tools: ["read", "glob", "grep"], // 只能读，不能写
  },

  // explore Agent：探索Agent
  explore: {
    name: "explore",
    mode: "subagent",
    description: "快速探索代码库的Agent",
    tools: ["glob", "grep", "read"],
  },
}

console.log("OpenCode内置Agent:")
for (const [key, agent] of Object.entries(builtInAgents)) {
  console.log(`\n  [${key}]`)
  console.log(`    模式: ${agent.mode}`)
  console.log(`    描述: ${agent.description}`)
  console.log(`    工具: ${agent.tools.join(", ")}`)
}

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * primary vs subagent
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * primary Agent：
 *   - 用户直接交互的主Agent
 *   - 拥有完整的工具权限
 *   - build、plan是primary
 *
 * subagent：
 *   - 被primary Agent调用的子Agent
 *   - 通常权限受限
 *   - explore是subagent
 *
 * 调用关系：
 *
 *   用户 ──> primary Agent (build)
 *                │
 *                ├── 直接使用Tool
 *                │
 *                └── 调用 subagent (explore)
 *                           │
 *                           └── 使用受限的Tool
 */

// ============================================================
// 总结与UML图
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("总结")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * UML类图：Tool与Agent的关系
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * ┌─────────────────────────────────────────────────────────────┐
 * │                         User                                │
 * └─────────────────────────────────────────────────────────────┘
 *                            │
 *                            │ "帮我修复bug"
 *                            ▼
 * ┌─────────────────────────────────────────────────────────────┐
 * │                      Agent (大脑)                           │
 * │─────────────────────────────────────────────────────────────│
 * │  - name: string                                             │
 * │  - prompt: string (系统提示词)                              │
 * │  - tools: Tool[] (可用工具)                                 │
 * │  - maxSteps: number (最大步数)                              │
 * │─────────────────────────────────────────────────────────────│
 * │  + think(): Decision                                        │
 * │  + act(tool, input): Result                                 │
 * │  + observe(result): void                                    │
 * │  + loop(): void // ReAct循环                               │
 * └─────────────────────────────────────────────────────────────┘
 *                            │
 *                            │ 调用
 *                            ▼
 * ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
 * │  Read Tool   │  │  Write Tool  │  │  Bash Tool   │
 * │──────────────│  │──────────────│  │──────────────│
 * │  + execute() │  │  + execute() │  │  + execute() │
 * └──────────────┘  └──────────────┘  └──────────────┘
 *       │                  │                  │
 *       └──────────────────┼──────────────────┘
 *                          │
 *                          ▼
 *                   ┌─────────────┐
 *                   │  文件系统   │
 *                   └─────────────┘
 *
 *
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 时序图：Agent的ReAct循环
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * User           Agent          ReadTool        WriteTool
 *   │              │               │               │
 *   │ "修复bug"    │               │               │
 *   │─────────────>│               │               │
 *   │              │               │               │
 *   │              │ Think:        │               │
 *   │              │ "先读文件"    │               │
 *   │              │               │               │
 *   │              │ read(file)    │               │
 *   │              │──────────────>│               │
 *   │              │               │               │
 *   │              │  content      │               │
 *   │              │<──────────────│               │
 *   │              │               │               │
 *   │              │ Think:        │               │
 *   │              │ "修改代码"    │               │
 *   │              │               │               │
 *   │              │ write(file)   │               │
 *   │              │───────────────────────────────>│
 *   │              │               │               │
 *   │              │         success               │
 *   │              │<───────────────────────────────│
 *   │              │               │               │
 *   │              │ Think:        │               │
 *   │              │ "任务完成"    │               │
 *   │              │               │               │
 *   │ "已修复"     │               │               │
 *   │<─────────────│               │               │
 *   │              │               │               │
 */

/**
 * 📋 Day 5-A 学习清单
 */
const learningChecklist = [
  "能解释Tool和Agent的本质区别",
  "理解Agent的ReAct循环机制",
  "知道Agent的循环终止条件",
  "了解OpenCode中primary和subagent的区别",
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
 * 请思考以下问题：
 *
 * 1. 如果Agent没有maxSteps限制，会发生什么？
 *    提示：考虑Agent陷入死循环的情况
 *
 * 2. 为什么explore Agent是subagent而不是primary？
 *    提示：考虑权限、职责、调用关系
 *
 * 3. 如果Tool执行失败，Agent应该如何处理？
 *    提示：考虑重试、替代方案、报告错误
 *
 * 4. 一个Agent应该有多少个Tool？越多越好吗？
 *    提示：考虑决策复杂度、性能、准确性
 *
 * 5. Agent的"智能"来自哪里？是代码还是LLM？
 *    提示：考虑Agent架构和LLM能力的分工
 */

console.log("\n============================================================")
console.log("Day 5-A 完成！")
console.log("============================================================")
console.log("")
console.log("核心要点:")
console.log("  Tool = 被动的单一能力")
console.log("  Agent = 主动的编排者")
console.log("  Agent通过ReAct循环实现智能决策")
console.log("")
