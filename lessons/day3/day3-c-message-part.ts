/**
 * ============================================================
 * Day 3-C: Message与Part系统
 * ============================================================
 *
 * 📌 核心观点（30秒版）
 * ------------------------------------------------------------
 *
 * 1个层级：Session → Message → Part（容器→内容→零件）
 *
 * 1个原因：Part独立存储，支持流式响应和独立更新
 *
 * 1个转换：toModelMessage()将OpenCode格式转为AI SDK格式
 *
 * 记住这3点，你就能理解消息系统的设计。
 *
 * ============================================================
 * 学习目标
 * ------------------------------------------------------------
 *
 * 完成本节后，你能回答：
 *   - 为什么需要Part这层抽象？
 *   - User Message和Assistant Message有什么区别？
 *   - 消息如何转换给AI模型使用？
 *
 * ============================================================
 */

import z from "zod"

// ============================================================
// 第1部分: 为什么需要Part？
// ============================================================

/**
 * ------------------------------------------------------------
 * 🤔 先思考一个问题
 * ------------------------------------------------------------
 *
 * 假设你要设计一个AI消息的数据结构。
 *
 * 最简单的方案：
 *   type Message = {
 *     role: "user" | "assistant"
 *     content: string  // 消息内容
 *   }
 *
 * 问题：这个设计够用吗？
 *
 * 暂停一下，想想AI回复可能包含哪些内容...
 *
 * ...思考中...
 *
 * AI回复可能包含：
 *   - 文本（AI说的话）
 *   - 工具调用（AI决定调用read工具）
 *   - 工具结果（read工具返回的内容）
 *   - 思考过程（AI的reasoning）
 *   - 文件（用户上传的图片）
 *
 * 用一个string字段能表示这些吗？
 *
 * 显然不够。我们需要更复杂的结构。
 */

/**
 * ------------------------------------------------------------
 * 1.1 方案对比
 * ------------------------------------------------------------
 */

console.log("\n========== 方案对比 ==========")

// ====== 方案1：单字段 ======
console.log("\n--- 方案1：单字段content ---")
type Message_V1 = {
  role: "user" | "assistant"
  content: string
}
console.log("问题：无法表示工具调用、思考过程等复杂内容")

// ====== 方案2：多字段 ======
console.log("\n--- 方案2：多字段 ---")
type Message_V2 = {
  role: "user" | "assistant"
  text?: string
  toolCalls?: { tool: string; input: any }[]
  toolResults?: { tool: string; output: any }[]
  reasoning?: string
}
console.log("问题：字段太多，且无法表示多个同类型内容（如两次工具调用）")

// ====== 方案3：Part数组 ======
console.log("\n--- 方案3：Part数组 ---")
console.log("一条消息包含多个Part，每个Part是独立的内容单元")
console.log("优势：")
console.log("  1. 灵活：一条消息可以有任意数量、任意类型的内容")
console.log("  2. 可追踪：每个Part有独立ID，可以单独更新")
console.log("  3. 流式友好：可以逐步添加Part")

/**
 * ------------------------------------------------------------
 * 1.2 Part的核心设计
 * ------------------------------------------------------------
 *
 * OpenCode的设计：
 *
 *   Message（消息）
 *     ├── info: 消息元数据（role, time, cost等）
 *     └── parts: Part[]（内容数组）
 *
 * Part类型（使用discriminatedUnion）：
 *   - TextPart      文本内容
 *   - ToolPart      工具调用（含状态）
 *   - FilePart      文件附件
 *   - ReasoningPart 思考过程
 *   - StepStartPart 步骤开始
 *   - StepFinishPart 步骤结束
 */

// ====== 🔮 预测-验证环节 ======
console.log("\n========== 🔮 预测-验证环节 ==========")
console.log("预测：以下场景需要几个Part？")
console.log('\n场景：AI回复说"我来帮你读取文件"，然后调用了read工具')
console.log("你的预测：需要 ___ 个Part")
console.log("\n验证：")
console.log('  1. TextPart: "我来帮你读取文件"')
console.log("  2. ToolPart: read工具调用")
console.log("  3. ToolPart: read工具结果（作为新Part还是同一Part的状态更新？）")
console.log("  → OpenCode的设计：同一ToolPart，状态从pending变为completed")

/**
 * ------------------------------------------------------------
 * 📝 自测检查点 1
 * ------------------------------------------------------------
 */
console.log("\n=== 📝 自测检查点 1 ===")
console.log("1. 为什么不能用单个content字段表示AI回复？")
console.log("2. Part数组相比多字段方案有什么优势？")
console.log('3. 一条AI回复包含"思考→文本→工具调用"，需要几个Part？')
console.log("\n答案在下方...\n")

const checkpoint1Answers = {
  q1: "AI回复可能包含多种类型内容（文本、工具调用、思考过程），单字段无法表示",
  q2: "支持多个同类型内容、每个Part可独立更新、适合流式响应",
  q3: "3个：ReasoningPart（思考）+ TextPart（文本）+ ToolPart（工具调用）",
}
console.log("参考答案:", checkpoint1Answers)

// ============================================================
// 第2部分: Message类型系统
// ============================================================

/**
 * ------------------------------------------------------------
 * 2.1 User Message vs Assistant Message
 * ------------------------------------------------------------
 *
 * 两种消息的职责不同：
 *
 * User Message（用户消息）:
 *   - 记录用户输入
 *   - 记录用户选择的Agent、模型
 *   - 记录用户上传的文件
 *
 * Assistant Message（助手消息）:
 *   - 记录AI的回复（多个Part）
 *   - 记录token使用量、成本
 *   - 记录错误信息（如果有）
 */

// 完整的消息定义
namespace MessageSystem {
  // ====== User Message ======
  export const UserMessage = z.object({
    id: z.string(),
    sessionID: z.string(),
    role: z.literal("user"),
    time: z.object({
      created: z.number(),
    }),
    // 用户选择
    agent: z.string(),
    model: z.object({
      providerID: z.string(),
      modelID: z.string(),
    }),
    system: z.string().optional(), // 额外系统提示
  })

  // ====== Assistant Message ======
  export const AssistantMessage = z.object({
    id: z.string(),
    sessionID: z.string(),
    role: z.literal("assistant"),
    time: z.object({
      created: z.number(),
      completed: z.number().optional(),
    }),
    parentID: z.string(), // 对应的User Message ID
    // 模型信息
    modelID: z.string(),
    providerID: z.string(),
    agent: z.string(),
    // 成本和token
    cost: z.number(),
    tokens: z.object({
      input: z.number(),
      output: z.number(),
      reasoning: z.number(),
      cache: z.object({
        read: z.number(),
        write: z.number(),
      }),
    }),
    // 错误（如果有）
    error: z.any().optional(),
  })

  // ====== Message Union ======
  export const Message = z.discriminatedUnion("role", [UserMessage, AssistantMessage])

  export type UserMessage = z.infer<typeof UserMessage>
  export type AssistantMessage = z.infer<typeof AssistantMessage>
  export type Message = z.infer<typeof Message>
}

// ====== 运行演示 ======
console.log("\n========== 2.1 消息类型演示 ==========")

const userMsg: MessageSystem.UserMessage = {
  id: "msg_001",
  sessionID: "session_001",
  role: "user",
  time: { created: Date.now() },
  agent: "build",
  model: {
    providerID: "anthropic",
    modelID: "claude-3-sonnet",
  },
}

const assistantMsg: MessageSystem.AssistantMessage = {
  id: "msg_002",
  sessionID: "session_001",
  role: "assistant",
  time: {
    created: Date.now(),
    completed: Date.now() + 5000,
  },
  parentID: "msg_001",
  modelID: "claude-3-sonnet",
  providerID: "anthropic",
  agent: "build",
  cost: 0.01,
  tokens: {
    input: 100,
    output: 200,
    reasoning: 50,
    cache: { read: 0, write: 0 },
  },
}

console.log("用户消息:", userMsg)
console.log("助手消息:", assistantMsg)

/**
 * ------------------------------------------------------------
 * 2.2 为什么Assistant Message需要parentID？
 * ------------------------------------------------------------
 *
 * 问题：为什么Assistant Message需要关联对应的User Message？
 *
 * 思考30秒...
 *
 * 答案：
 *   1. 追踪：知道这个回复是对哪个问题的回答
 *   2. 重试：可以基于同一个User Message重新生成
 *   3. 分支：可以从某个历史User Message创建新的Session
 */

/**
 * ------------------------------------------------------------
 * 2.3 Token和成本追踪
 * ------------------------------------------------------------
 *
 * Assistant Message记录了详细的token使用：
 *
 *   tokens.input     输入token（用户问题+历史消息）
 *   tokens.output    输出token（AI回复）
 *   tokens.reasoning 思考token（Chain-of-Thought）
 *   tokens.cache.read  缓存命中的token
 *   tokens.cache.write 缓存写入的token
 *
 * 成本计算：
 *   cost = (inputTokens * inputPrice) + (outputTokens * outputPrice)
 */

console.log("\n========== 2.3 Token追踪 ==========")
console.log("示例：")
console.log(`  输入: ${assistantMsg.tokens.input} tokens`)
console.log(`  输出: ${assistantMsg.tokens.output} tokens`)
console.log(`  思考: ${assistantMsg.tokens.reasoning} tokens`)
console.log(`  成本: $${assistantMsg.cost}`)

/**
 * ------------------------------------------------------------
 * 📝 自测检查点 2
 * ------------------------------------------------------------
 */
console.log("\n=== 📝 自测检查点 2 ===")
console.log("1. User Message和Assistant Message的主要区别？")
console.log("2. 为什么Assistant Message需要parentID？")
console.log("3. tokens.cache.read表示什么？")
console.log("\n答案在下方...\n")

const checkpoint2Answers = {
  q1: "User Message记录用户输入和选择，Assistant Message记录AI回复和成本",
  q2: "追踪对话关系、支持重试和分支",
  q3: "缓存命中的token数量，可以节省成本",
}
console.log("参考答案:", checkpoint2Answers)

// ============================================================
// 第3部分: Part类型系统
// ============================================================

/**
 * ------------------------------------------------------------
 * 3.1 Part类型完整列表
 * ------------------------------------------------------------
 *
 * OpenCode定义了多种Part类型：
 *
 * ┌─────────────────┬──────────────────────────────────────┐
 * │ Part类型        │ 用途                                 │
 * ├─────────────────┼──────────────────────────────────────┤
 * │ TextPart        │ 文本内容                             │
 * │ ReasoningPart   │ AI思考过程                           │
 * │ ToolPart        │ 工具调用（含状态）                   │
 * │ FilePart        │ 文件附件                             │
 * │ StepStartPart   │ 步骤开始标记                         │
 * │ StepFinishPart  │ 步骤结束标记（含成本）               │
 * └─────────────────┴──────────────────────────────────────┘
 */

// Part类型完整定义
namespace PartTypes {
  const PartBase = z.object({
    id: z.string(),
    sessionID: z.string(),
    messageID: z.string(),
  })

  // 1. 文本Part
  export const TextPart = PartBase.extend({
    type: z.literal("text"),
    text: z.string(),
    synthetic: z.boolean().optional(), // 是否为合成消息
  })

  // 2. 思考Part
  export const ReasoningPart = PartBase.extend({
    type: z.literal("reasoning"),
    text: z.string(),
    time: z.object({
      start: z.number(),
      end: z.number().optional(),
    }),
  })

  // 3. 工具Part状态
  export const ToolState = z.discriminatedUnion("status", [
    z.object({ status: z.literal("pending"), input: z.record(z.string(), z.any()) }),
    z.object({
      status: z.literal("running"),
      input: z.record(z.string(), z.any()),
      time: z.object({ start: z.number() }),
    }),
    z.object({
      status: z.literal("completed"),
      input: z.record(z.string(), z.any()),
      output: z.string(),
      time: z.object({ start: z.number(), end: z.number() }),
    }),
    z.object({ status: z.literal("error"), input: z.record(z.string(), z.any()), error: z.string() }),
  ])

  // 3. 工具Part
  export const ToolPart = PartBase.extend({
    type: z.literal("tool"),
    tool: z.string(),
    callID: z.string(),
    state: ToolState,
  })

  // 4. 文件Part
  export const FilePart = PartBase.extend({
    type: z.literal("file"),
    url: z.string(),
    mime: z.string(),
    filename: z.string().optional(),
  })

  // 5. 步骤开始Part
  export const StepStartPart = PartBase.extend({
    type: z.literal("step-start"),
  })

  // 6. 步骤结束Part
  export const StepFinishPart = PartBase.extend({
    type: z.literal("step-finish"),
    reason: z.string(),
    cost: z.number(),
    tokens: z.any(),
  })

  // 所有Part的联合
  export const Part = z.discriminatedUnion("type", [
    TextPart,
    ReasoningPart,
    ToolPart,
    FilePart,
    StepStartPart,
    StepFinishPart,
  ])

  export type Part = z.infer<typeof Part>
  export type TextPart = z.infer<typeof TextPart>
  export type ToolPart = z.infer<typeof ToolPart>
  export type ToolState = z.infer<typeof ToolState>
}

// ====== 运行演示 ======
console.log("\n========== 3.1 Part类型演示 ==========")

// 创建不同类型的Part
const textPart: PartTypes.Part = {
  id: "part_001",
  sessionID: "session_001",
  messageID: "msg_002",
  type: "text",
  text: "我来帮你读取这个文件。",
}

const toolPart: PartTypes.Part = {
  id: "part_002",
  sessionID: "session_001",
  messageID: "msg_002",
  type: "tool",
  tool: "read",
  callID: "call_001",
  state: {
    status: "completed",
    input: { path: "/src/index.ts" },
    output: "文件内容...",
    time: { start: Date.now(), end: Date.now() + 100 },
  },
}

console.log("文本Part:", textPart)
console.log("工具Part:", toolPart)

/**
 * ------------------------------------------------------------
 * 3.2 ToolPart状态机详解
 * ------------------------------------------------------------
 *
 * ToolPart的state字段是一个状态机：
 *
 *   pending   → 工具调用已创建，等待执行
 *   running   → 工具正在执行中
 *   completed → 工具执行成功
 *   error     → 工具执行失败
 *
 * 状态转换：
 *   pending → running → completed
 *                      ↘ error
 */

console.log("\n========== 3.2 ToolPart状态转换 ==========")

// 模拟状态转换
function simulateToolExecution() {
  console.log("模拟工具执行：")
  console.log("")

  // 初始状态：pending
  const pending: PartTypes.ToolState = {
    status: "pending",
    input: { path: "/src/index.ts" },
  }
  console.log("1. pending:", pending.status)

  // 开始执行：running
  const running: PartTypes.ToolState = {
    status: "running",
    input: { path: "/src/index.ts" },
    time: { start: Date.now() },
  }
  console.log("2. running:", running.status)

  // 执行完成：completed
  const completed: PartTypes.ToolState = {
    status: "completed",
    input: { path: "/src/index.ts" },
    output: "文件内容...",
    time: { start: Date.now(), end: Date.now() + 100 },
  }
  console.log("3. completed:", completed.status)
  console.log("   输出:", completed.output)
}

simulateToolExecution()

/**
 * ------------------------------------------------------------
 * 🧪 修改实验
 * ------------------------------------------------------------
 */
console.log("\n========== 🧪 修改实验 ==========")
console.log("实验：如果ToolPart没有独立状态，而是每次调用创建新Part会怎样？")
console.log("")
console.log("当前设计：一个ToolPart，状态从pending→completed")
console.log("备选设计：三个Part（PendingPart、RunningPart、CompletedPart）")
console.log("")
console.log("观察：")
console.log("  当前设计：状态更新只需修改一个Part")
console.log("  备选设计：需要创建新Part、删除旧Part")
console.log("结论：状态机设计更高效，更新操作更简单")

/**
 * ------------------------------------------------------------
 * 📝 自测检查点 3
 * ------------------------------------------------------------
 */
console.log("\n=== 📝 自测检查点 3 ===")
console.log("1. ToolPart有哪几种状态？")
console.log("2. 为什么ToolPart使用状态机而不是多个Part？")
console.log("3. ReasoningPart和TextPart有什么区别？")
console.log("\n答案在下方...\n")

const checkpoint3Answers = {
  q1: "pending、running、completed、error",
  q2: "状态更新更高效，只需修改一个Part",
  q3: "ReasoningPart是AI的思考过程，TextPart是AI的回复文本",
}
console.log("参考答案:", checkpoint3Answers)

// ============================================================
// 第4部分: 消息转换
// ============================================================

/**
 * ------------------------------------------------------------
 * 4.1 为什么需要转换？
 * ------------------------------------------------------------
 *
 * 问题：OpenCode的Message格式与AI SDK的格式不同
 *
 * OpenCode格式：
 *   { info: { role: "assistant" }, parts: [{ type: "text", text: "..." }] }
 *
 * AI SDK格式：
 *   { role: "assistant", content: "..." }
 *
 * 需要一个转换函数：toModelMessage()
 */

/**
 * ------------------------------------------------------------
 * 4.2 toModelMessage()实现
 * ------------------------------------------------------------
 */

console.log("\n========== 4.2 toModelMessage演示 ==========")

// 简化版toModelMessage
function toModelMessage(messages: Array<{ info: { role: string; id: string }; parts: PartTypes.Part[] }>): any[] {
  const result: any[] = []

  for (const msg of messages) {
    if (msg.info.role === "user") {
      // 用户消息
      const userMessage: any = {
        role: "user",
        parts: [],
      }

      for (const part of msg.parts) {
        if (part.type === "text") {
          userMessage.parts.push({ type: "text", text: part.text })
        }
        if (part.type === "file") {
          userMessage.parts.push({ type: "file", url: part.url })
        }
      }

      result.push(userMessage)
    }

    if (msg.info.role === "assistant") {
      // 助手消息
      const assistantMessage: any = {
        role: "assistant",
        parts: [],
      }

      for (const part of msg.parts) {
        if (part.type === "text") {
          assistantMessage.parts.push({ type: "text", text: part.text })
        }
        if (part.type === "tool") {
          if (part.state.status === "completed") {
            assistantMessage.parts.push({
              type: `tool-${part.tool}`,
              toolCallId: part.callID,
              input: part.state.input,
              output: part.state.output,
            })
          }
        }
      }

      if (assistantMessage.parts.length > 0) {
        result.push(assistantMessage)
      }
    }
  }

  return result
}

// 测试数据
const sampleMessages: Array<{ info: { role: string; id: string }; parts: PartTypes.Part[] }> = [
  {
    info: { role: "user", id: "msg1" },
    parts: [{ id: "p1", sessionID: "s1", messageID: "msg1", type: "text", text: "读取package.json" }],
  },
  {
    info: { role: "assistant", id: "msg2" },
    parts: [
      { id: "p2", sessionID: "s1", messageID: "msg2", type: "text", text: "我来帮你读取" },
      {
        id: "p3",
        sessionID: "s1",
        messageID: "msg2",
        type: "tool",
        tool: "read",
        callID: "call1",
        state: {
          status: "completed",
          input: { path: "package.json" },
          output: '{"name":"my-app"}',
          time: { start: 1, end: 2 },
        },
      },
    ],
  },
]

const modelMessages = toModelMessage(sampleMessages)
console.log("转换后的ModelMessage:")
modelMessages.forEach((msg, i) => {
  console.log(`  ${i + 1}. role: ${msg.role}, parts: ${msg.parts.length}`)
})

/**
 * ------------------------------------------------------------
 * 4.3 转换规则总结
 * ------------------------------------------------------------
 *
 * 转换规则：
 *
 *   User消息：
 *     TextPart → user text content
 *     FilePart → user file content
 *
 *   Assistant消息：
 *     TextPart → assistant text content
 *     ToolPart(completed) → tool result
 *     ReasoningPart → 通常跳过（不发给模型）
 */

// ============================================================
// 总结
// ============================================================

console.log("\n" + "=".repeat(60))
console.log("✅ Day 3-C 学习完成！")
console.log("=".repeat(60))

/**
 * ------------------------------------------------------------
 * 📊 知识图谱
 * ------------------------------------------------------------
 *
 * Message系统
 *   ├── 为什么需要Part？
 *   │   ├── AI回复包含多种类型内容
 *   │   ├── 需要独立更新（流式响应）
 *   │   └── 需要可追踪（每个Part有ID）
 *   │
 *   ├── Message类型
 *   │   ├── User Message：用户输入、Agent选择、模型配置
 *   │   └── Assistant Message：AI回复、Token追踪、成本计算
 *   │
 *   ├── Part类型
 *   │   ├── TextPart：文本
 *   │   ├── ToolPart：工具调用（状态机）
 *   │   ├── FilePart：文件
 *   │   ├── ReasoningPart：思考
 *   │   └── StepPart：步骤标记
 *   │
 *   └── 转换
 *       └── toModelMessage()：OpenCode格式 → AI SDK格式
 */

/**
 * ------------------------------------------------------------
 * 🎯 练习题
 * ------------------------------------------------------------
 */

/**
 * 练习1：过滤工具Part（分步引导）
 *
 * 第1步（模仿）：
 *   写一个函数，过滤出所有TextPart
 *
 * 第2步（理解）：
 *   修改为过滤ToolPart
 *
 * 第3步（应用）：
 *   返回ToolPart中status为completed的
 *
 * 答案模板：
 *   function filterCompletedToolParts(parts: PartTypes.Part[]): PartTypes.ToolPart[] {
 *     return parts.filter((part): part is PartTypes.ToolPart =>
 *       part.type === "tool" && part.state.status === "completed"
 *     )
 *   }
 */

/**
 * 练习2：计算成本
 *
 * 要求：
 *   写一个函数，计算所有Assistant Message的总成本
 *
 * 答案模板：
 *   function calculateTotalCost(messages: MessageSystem.Message[]): number {
 *     return messages
 *       .filter((msg): msg is MessageSystem.AssistantMessage => msg.role === "assistant")
 *       .reduce((sum, msg) => sum + msg.cost, 0)
 *   }
 */

/**
 * 练习3：消息搜索（挑战题）
 *
 * 要求：
 *   写一个函数，搜索所有Part中包含关键词的文本
 *
 * 提示：
 *   - 遍历所有消息的所有Part
 *   - 检查TextPart和ReasoningPart的text字段
 */

/**
 * ------------------------------------------------------------
 * 🤔 苏格拉底式讨论问题
 * ------------------------------------------------------------
 *
 * 问题1：为什么Part要独立存储，而不是嵌套在Message中？
 *
 * 提示：
 *   - 流式响应时，Part是如何逐步添加的？
 *   - 如果Part嵌套在Message中，更新一个Part需要做什么？
 *
 * 问题2：如果AI同时调用多个工具，如何表示？
 *
 * 提示：
 *   - 多个ToolPart，每个有独立的callID
 *   - 它们是并行还是串行执行？
 *
 * 问题3：toModelMessage为什么要跳过ReasoningPart？
 *
 * 提示：
 *   - ReasoningPart的用途是什么？
 *   - AI模型需要知道之前的思考过程吗？
 */

console.log("\n📚 下一步：Day 3-D - 完整流程与实战")
console.log("   学习消息如何在系统中流转")
