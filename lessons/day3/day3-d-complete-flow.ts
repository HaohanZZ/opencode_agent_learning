/**
 * ============================================================
 * Day 3-D: 完整流程与实战
 * ============================================================
 *
 * 📌 核心观点（30秒版）
 * ------------------------------------------------------------
 *
 * 1个流程：用户输入 → 创建Session → 发送消息 → AI处理 → 保存响应
 *
 * 1个机制：Bus事件系统实现组件间解耦通信
 *
 * 1个原则：NamedError提供类型安全的错误处理
 *
 * 记住这3点，你就能理解整个系统的运作方式。
 *
 * ============================================================
 * 学习目标
 * ------------------------------------------------------------
 *
 * 完成本节后，你能回答：
 *   - 完整的对话流程是怎样的？
 *   - Bus事件系统如何工作？
 *   - 如何处理各种错误情况？
 *
 * ============================================================
 */

import z from "zod"
import * as fs from "fs"

// ============================================================
// 第1部分: 完整对话流程
// ============================================================

/**
 * ------------------------------------------------------------
 * 🤔 先回顾一下
 * ------------------------------------------------------------
 *
 * 前面三节我们学习了：
 *   Day 3-A: Session和Storage基础
 *   Day 3-B: discriminatedUnion类型系统
 *   Day 3-C: Message和Part系统
 *
 * 现在，让我们把这些知识串联起来，模拟一个完整的对话流程。
 */

/**
 * ------------------------------------------------------------
 * 1.1 对话流程概览
 * ------------------------------------------------------------
 *
 * 完整流程：
 *
 *   用户输入
 *     │
 *     ▼
 *   创建/获取Session
 *     │
 *     ▼
 *   创建UserMessage
 *     │
 *     ▼
 *   转换历史消息(toModelMessage)
 *     │
 *     ▼
 *   调用LLM
 *     │
 *     ▼
 *   流式接收响应
 *     │
 *     ▼
 *   创建AssistantMessage和Parts
 *     │
 *     ▼
 *   发布事件(Bus)
 *     │
 *     ▼
 *   UI更新显示
 */

console.log("\n========== 1.1 对话流程概览 ==========")
console.log("完整流程图：")
console.log("  用户输入 → Session → UserMessage → LLM → AssistantMessage → UI")

/**
 * ------------------------------------------------------------
 * 1.2 模拟完整对话流程
 * ------------------------------------------------------------
 */

// 引入前面定义的类型
namespace Types {
  // Session
  export const SessionInfo = z.object({
    id: z.string(),
    projectID: z.string(),
    title: z.string(),
    time: z.object({
      created: z.number(),
      updated: z.number(),
    }),
  })
  export type SessionInfo = z.infer<typeof SessionInfo>

  // Message
  export const UserMessage = z.object({
    id: z.string(),
    sessionID: z.string(),
    role: z.literal("user"),
    time: z.object({ created: z.number() }),
    agent: z.string(),
    model: z.object({ providerID: z.string(), modelID: z.string() }),
  })
  export type UserMessage = z.infer<typeof UserMessage>

  export const AssistantMessage = z.object({
    id: z.string(),
    sessionID: z.string(),
    role: z.literal("assistant"),
    time: z.object({ created: z.number(), completed: z.number().optional() }),
    parentID: z.string(),
    cost: z.number(),
    tokens: z.object({
      input: z.number(),
      output: z.number(),
    }),
  })
  export type AssistantMessage = z.infer<typeof AssistantMessage>

  // Part
  const PartBase = z.object({
    id: z.string(),
    sessionID: z.string(),
    messageID: z.string(),
  })

  export const TextPart = PartBase.extend({
    type: z.literal("text"),
    text: z.string(),
  })
  export type TextPart = z.infer<typeof TextPart>

  export const ToolPart = PartBase.extend({
    type: z.literal("tool"),
    tool: z.string(),
    callID: z.string(),
    state: z.any(),
  })
  export type ToolPart = z.infer<typeof ToolPart>
}

// ====== 🔮 预测-验证环节 ======
console.log("\n========== 🔮 预测-验证环节 ==========")
console.log("预测：用户输入'读取package.json'后，系统会创建哪些数据？")
console.log("\n你的预测：")
console.log("  1. Session? ___")
console.log("  2. UserMessage? ___")
console.log("  3. Part? ___")

console.log("\n验证：模拟实际流程...\n")

// 模拟完整流程
async function simulateConversation() {
  console.log("========== 完整对话流程模拟 ==========\n")

  // ====== 第1步：用户输入 ======
  console.log("【第1步】用户输入问题")
  const userInput = "请读取 package.json 文件"
  console.log(`  用户输入: "${userInput}"\n`)

  // ====== 第2步：创建/获取Session ======
  console.log("【第2步】创建Session")
  const session: Types.SessionInfo = {
    id: `session_${Date.now()}`,
    projectID: "project_001",
    title: userInput.substring(0, 50),
    time: {
      created: Date.now(),
      updated: Date.now(),
    },
  }
  console.log(`  Session ID: ${session.id}`)
  console.log(`  Session标题: ${session.title}\n`)

  // ====== 第3步：创建UserMessage ======
  console.log("【第3步】创建UserMessage")
  const userMessage: Types.UserMessage = {
    id: `msg_${Date.now()}_001`,
    sessionID: session.id,
    role: "user",
    time: { created: Date.now() },
    agent: "build",
    model: {
      providerID: "anthropic",
      modelID: "claude-3-sonnet",
    },
  }
  console.log(`  UserMessage ID: ${userMessage.id}`)

  // 创建UserMessage的Part
  const userTextPart: Types.TextPart = {
    id: `part_${Date.now()}_001`,
    sessionID: session.id,
    messageID: userMessage.id,
    type: "text",
    text: userInput,
  }
  console.log(`  用户输入内容: "${userTextPart.text}"\n`)

  // ====== 第4步：模拟AI处理 ======
  console.log("【第4步】AI处理中...")
  await new Promise((resolve) => setTimeout(resolve, 500))
  console.log("  AI决定：")
  console.log("    1. 回复文本'我来帮你读取'")
  console.log("    2. 调用工具'read'\n")

  // ====== 第5步：创建AssistantMessage ======
  console.log("【第5步】创建AssistantMessage")
  const assistantMessage: Types.AssistantMessage = {
    id: `msg_${Date.now()}_002`,
    sessionID: session.id,
    role: "assistant",
    time: {
      created: Date.now(),
      completed: Date.now() + 2000,
    },
    parentID: userMessage.id,
    cost: 0.005,
    tokens: {
      input: 150,
      output: 100,
    },
  }
  console.log(`  AssistantMessage ID: ${assistantMessage.id}`)
  console.log(`  关联的UserMessage: ${assistantMessage.parentID}`)

  // 创建AssistantMessage的Parts
  const parts: (Types.TextPart | Types.ToolPart)[] = [
    {
      id: `part_${Date.now()}_002`,
      sessionID: session.id,
      messageID: assistantMessage.id,
      type: "text",
      text: "我来帮你读取package.json文件。",
    },
    {
      id: `part_${Date.now()}_003`,
      sessionID: session.id,
      messageID: assistantMessage.id,
      type: "tool",
      tool: "read",
      callID: "call_001",
      state: {
        status: "completed",
        output: '{"name": "my-app", "version": "1.0.0"}',
      },
    },
  ]
  console.log(`  包含 ${parts.length} 个Part:`)
  parts.forEach((part, i) => {
    console.log(`    Part ${i + 1}: ${part.type}`)
  })

  // ====== 第6步：完成 ======
  console.log("\n【第6步】对话完成")
  console.log(`  总成本: $${assistantMessage.cost}`)
  console.log(`  Token使用: 输入${assistantMessage.tokens.input}, 输出${assistantMessage.tokens.output}`)

  return { session, userMessage, assistantMessage, parts }
}

// 运行模拟
await simulateConversation()

/**
 * ------------------------------------------------------------
 * 📝 自测检查点 1
 * ------------------------------------------------------------
 */
console.log("\n=== 📝 自测检查点 1 ===")
console.log("1. 对话流程中，AssistantMessage通过什么关联UserMessage？")
console.log("2. 为什么用户输入和AI回复都需要创建Part？")
console.log("3. 如果AI调用多个工具，会有几个ToolPart？")
console.log("\n答案在下方...\n")

const checkpoint1Answers = {
  q1: "通过parentID字段",
  q2: "Part是内容的载体，支持流式更新和独立追踪",
  q3: "每个工具调用一个ToolPart，各自有独立的callID",
}
console.log("参考答案:", checkpoint1Answers)

// ============================================================
// 第2部分: Bus事件系统
// ============================================================

/**
 * ------------------------------------------------------------
 * 🤔 为什么需要事件系统？
 * ------------------------------------------------------------
 *
 * 问题：组件之间如何通信？
 *
 * 假设有两个组件：
 *   - SessionManager：管理会话
 *   - UI组件：显示会话列表
 *
 * 方案1：直接调用
 *   SessionManager.create() → UI.updateList()
 *   问题：SessionManager必须知道UI的存在，难以测试和复用
 *
 * 方案2：发布-订阅模式
 *   SessionManager创建会话 → 发布"session.created"事件
 *   UI订阅"session.created"事件 → 收到通知后更新
 *
 * OpenCode使用Bus事件系统实现方案2。
 */

/**
 * ------------------------------------------------------------
 * 2.1 Bus事件系统核心概念
 * ------------------------------------------------------------
 *
 * BusEvent.define()：定义事件类型
 * Bus.publish()：发布事件
 * Bus.subscribe()：订阅事件
 */

console.log("\n========== 2.1 Bus事件系统 ==========")

// 简化版Bus实现
namespace BusDemo {
  // 事件定义
  export type Definition<T = any> = {
    type: string
    properties: z.ZodType<T>
  }

  // 定义事件
  export function define<T>(type: string, properties: z.ZodType<T>): Definition<T> {
    return { type, properties }
  }

  // 简化版Bus
  class SimpleBus {
    private subscriptions = new Map<string, Array<(event: any) => void>>()

    publish<T>(def: Definition<T>, data: T) {
      console.log(`[Bus] 发布事件: ${def.type}`)
      const callbacks = this.subscriptions.get(def.type) || []
      callbacks.forEach((cb) => cb(data))
    }

    subscribe<T>(def: Definition<T>, callback: (data: T) => void) {
      console.log(`[Bus] 订阅事件: ${def.type}`)
      if (!this.subscriptions.has(def.type)) {
        this.subscriptions.set(def.type, [])
      }
      this.subscriptions.get(def.type)!.push(callback)

      return () => {
        const callbacks = this.subscriptions.get(def.type)
        if (callbacks) {
          const index = callbacks.indexOf(callback)
          if (index !== -1) callbacks.splice(index, 1)
        }
      }
    }
  }

  export const bus = new SimpleBus()
}

// 定义事件
const SessionCreatedEvent = BusDemo.define(
  "session.created",
  z.object({
    sessionID: z.string(),
    title: z.string(),
  }),
)

const MessageUpdatedEvent = BusDemo.define(
  "message.updated",
  z.object({
    messageID: z.string(),
    role: z.string(),
  }),
)

console.log("定义的事件:")
console.log("  - session.created")
console.log("  - message.updated")

/**
 * ------------------------------------------------------------
 * 2.2 发布-订阅演示
 * ------------------------------------------------------------
 */

console.log("\n========== 2.2 发布-订阅演示 ==========")

// UI组件订阅事件
console.log("--- UI订阅事件 ---")
const unsubscribe = BusDemo.bus.subscribe(SessionCreatedEvent, (data) => {
  console.log(`  [UI] 收到事件: session.created`)
  console.log(`  [UI] Session ID: ${data.sessionID}`)
  console.log(`  [UI] 标题: ${data.title}`)
})

// SessionManager发布事件
console.log("\n--- SessionManager发布事件 ---")
BusDemo.bus.publish(SessionCreatedEvent, {
  sessionID: "session_abc123",
  title: "新会话",
})

// 取消订阅
console.log("\n--- 取消订阅 ---")
unsubscribe()

// 再次发布（UI不会收到）
BusDemo.bus.publish(SessionCreatedEvent, {
  sessionID: "session_def456",
  title: "另一个会话",
})
console.log("  注意：第二次发布后UI没有收到通知（已取消订阅）")

/**
 * ------------------------------------------------------------
 * 2.3 OpenCode中的事件类型
 * ------------------------------------------------------------
 *
 * Session事件：
 *   session.created  - 会话创建
 *   session.updated  - 会话更新
 *   session.deleted  - 会话删除
 *
 * Message事件：
 *   message.updated      - 消息更新
 *   message.part.updated - Part更新（流式响应！）
 */

console.log("\n========== 2.3 OpenCode事件类型 ==========")
console.log("Session事件：")
console.log("  - session.created")
console.log("  - session.updated")
console.log("  - session.deleted")
console.log("\nMessage事件：")
console.log("  - message.updated")
console.log("  - message.part.updated (流式响应关键！)")

/**
 * ------------------------------------------------------------
 * 📝 自测检查点 2
 * ------------------------------------------------------------
 */
console.log("\n=== 📝 自测检查点 2 ===")
console.log("1. 发布-订阅模式相比直接调用有什么优势？")
console.log("2. message.part.updated事件有什么特殊用途？")
console.log("3. 取消订阅后，组件还会收到事件吗？")
console.log("\n答案在下方...\n")

const checkpoint2Answers = {
  q1: "解耦：发布者不需要知道订阅者的存在，易于测试和复用",
  q2: "流式响应：每个Part更新都会发布事件，UI可以实时显示AI生成的文本",
  q3: "不会，取消订阅后回调函数从订阅列表中移除",
}
console.log("参考答案:", checkpoint2Answers)

// ============================================================
// 第3部分: 错误处理
// ============================================================

/**
 * ------------------------------------------------------------
 * 3.1 NamedError模式
 * ------------------------------------------------------------
 *
 * 问题：JavaScript的Error类型太简单，无法携带结构化数据
 *
 * OpenCode的NamedError设计：
 *   - 每种错误有唯一的name
 *   - 携带结构化的data
 *   - 可以序列化和反序列化
 */

console.log("\n========== 3.1 NamedError模式 ==========")

// 简化版NamedError实现
abstract class NamedError<T> extends Error {
  abstract override name: string
  abstract data: T

  toObject() {
    return {
      name: this.name,
      data: this.data,
    }
  }

  static isInstance<E extends NamedError<any>>(e: unknown, name: string): e is E {
    return e instanceof Error && (e as any).name === name
  }
}

// 定义具体错误类型
class AuthError extends NamedError<{ providerID: string; message: string }> {
  name = "AuthError"
  constructor(public data: { providerID: string; message: string }) {
    super(`Auth error for ${data.providerID}: ${data.message}`)
  }
}

class APIError extends NamedError<{ statusCode: number; message: string; isRetryable: boolean }> {
  name = "APIError"
  constructor(public data: { statusCode: number; message: string; isRetryable: boolean }) {
    super(`API error ${data.statusCode}: ${data.message}`)
  }
}

// 演示
const authError = new AuthError({
  providerID: "anthropic",
  message: "Invalid API key",
})

console.log("错误名称:", authError.name)
console.log("错误数据:", authError.data)
console.log("序列化:", authError.toObject())

/**
 * ------------------------------------------------------------
 * 3.2 错误处理流程
 * ------------------------------------------------------------
 *
 * OpenCode的错误处理流程：
 *
 *   1. AI Provider返回错误
 *   2. fromError()转换为NamedError
 *   3. 存储到AssistantMessage.error
 *   4. 发布错误事件
 *   5. UI显示错误信息
 */

console.log("\n========== 3.2 错误处理流程 ==========")

// 模拟错误转换
function fromError(e: unknown): NamedError<any> {
  if (e instanceof DOMException && e.name === "AbortError") {
    const errMsg = e.message
    return new (class extends NamedError<{ message: string }> {
      name = "AbortedError"
      data = { message: errMsg }
    })()
  }

  if (e instanceof Error && e.message.includes("API key")) {
    return new AuthError({
      providerID: "unknown",
      message: e.message,
    })
  }

  if (e instanceof Error && "statusCode" in e) {
    const err = e as Error & { statusCode: number }
    return new APIError({
      statusCode: err.statusCode,
      message: e.message,
      isRetryable: true,
    })
  }

  return new (class extends NamedError<{ message: string }> {
    name = "UnknownError"
    data = { message: String(e) }
  })()
}

// 演示
console.log("--- 模拟错误处理 ---")

const abortError = new DOMException("User cancelled", "AbortError")
const converted = fromError(abortError)
console.log("原始错误:", abortError.name)
console.log("转换后:", converted.name)

// 类型判断
function handleError(e: Error) {
  if (NamedError.isInstance<AuthError>(e, "AuthError")) {
    console.log(`[处理] 认证错误: ${e.data.providerID}`)
  } else if (NamedError.isInstance<APIError>(e, "APIError")) {
    console.log(`[处理] API错误: ${e.data.statusCode}, 可重试: ${e.data.isRetryable}`)
  } else {
    console.log(`[处理] 未知错误: ${e.message}`)
  }
}

console.log("\n--- 类型判断演示 ---")
handleError(authError)

/**
 * ------------------------------------------------------------
 * 📝 自测检查点 3
 * ------------------------------------------------------------
 */
console.log("\n=== 📝 自测检查点 3 ===")
console.log("1. NamedError相比原生Error有什么优势？")
console.log("2. 错误存储在哪个字段？")
console.log("3. isRetryable字段有什么用途？")
console.log("\n答案在下方...\n")

const checkpoint3Answers = {
  q1: "携带结构化数据、可序列化、支持类型判断",
  q2: "AssistantMessage.error字段",
  q3: "标识错误是否可以重试，方便用户操作",
}
console.log("参考答案:", checkpoint3Answers)

// ============================================================
// 第4部分: 综合练习
// ============================================================

/**
 * ------------------------------------------------------------
 * 4.1 实战练习：实现一个简单的消息管理器
 * ------------------------------------------------------------
 */

console.log("\n========== 4.1 实战练习 ==========")

// 简单的消息管理器
class SimpleMessageManager {
  private messages: Map<string, Types.UserMessage | Types.AssistantMessage> = new Map()
  private parts: Map<string, (Types.TextPart | Types.ToolPart)[]> = new Map()

  createUserMessage(sessionID: string, content: string): Types.UserMessage {
    const message: Types.UserMessage = {
      id: `msg_${Date.now()}`,
      sessionID,
      role: "user",
      time: { created: Date.now() },
      agent: "build",
      model: { providerID: "anthropic", modelID: "claude-3-sonnet" },
    }

    const part: Types.TextPart = {
      id: `part_${Date.now()}`,
      sessionID,
      messageID: message.id,
      type: "text",
      text: content,
    }

    this.messages.set(message.id, message)
    this.parts.set(message.id, [part])

    console.log(`[Manager] 创建UserMessage: ${message.id}`)
    return message
  }

  createAssistantMessage(parentID: string, content: string): Types.AssistantMessage {
    const parent = this.messages.get(parentID)
    if (!parent) throw new Error("Parent message not found")

    const message: Types.AssistantMessage = {
      id: `msg_${Date.now()}`,
      sessionID: parent.sessionID,
      role: "assistant",
      time: { created: Date.now() },
      parentID,
      cost: 0.01,
      tokens: { input: 100, output: 200 },
    }

    const part: Types.TextPart = {
      id: `part_${Date.now()}`,
      sessionID: parent.sessionID,
      messageID: message.id,
      type: "text",
      text: content,
    }

    this.messages.set(message.id, message)
    this.parts.set(message.id, [part])

    console.log(`[Manager] 创建AssistantMessage: ${message.id}`)
    return message
  }

  getConversation(sessionID: string) {
    const messages: Array<{
      info: Types.UserMessage | Types.AssistantMessage
      parts: (Types.TextPart | Types.ToolPart)[]
    }> = []

    this.messages.forEach((info, id) => {
      if (info.sessionID === sessionID) {
        messages.push({
          info,
          parts: this.parts.get(id) || [],
        })
      }
    })

    return messages.sort((a, b) => a.info.time.created - b.info.time.created)
  }
}

// 使用演示
const manager = new SimpleMessageManager()
const userMsg = manager.createUserMessage("session_001", "你好")
const assistantMsg = manager.createAssistantMessage(userMsg.id, "你好！有什么可以帮助你的？")

console.log("\n对话历史:")
const conversation = manager.getConversation("session_001")
conversation.forEach((msg, i) => {
  console.log(`  ${i + 1}. [${msg.info.role}]: ${(msg.parts[0] as Types.TextPart).text}`)
})

/**
 * ------------------------------------------------------------
 * 🧪 修改实验
 * ------------------------------------------------------------
 */
console.log("\n========== 🧪 修改实验 ==========")
console.log("实验：修改SimpleMessageManager，支持工具调用")
console.log("")
console.log("提示：")
console.log("  1. 添加 addToolPart 方法")
console.log("  2. 工具调用需要 callID 和 state")
console.log("  3. 状态从 pending 变为 completed")
console.log("")
console.log("观察：")
console.log("  - 工具调用的Part如何存储？")
console.log("  - 如何更新工具状态？")

// ============================================================
// 总结
// ============================================================

console.log("\n" + "=".repeat(60))
console.log("✅ Day 3-D 学习完成！")
console.log("✅ Day 3 全部完成！")
console.log("=".repeat(60))

/**
 * ------------------------------------------------------------
 * 📊 Day 3 知识图谱
 * ------------------------------------------------------------
 *
 * Day 3-A: Session与Storage基础
 *   ├── Session是对话容器
 *   ├── Storage是持久化手段
 *   └── 降序ID让最新数据排前面
 *
 * Day 3-B: discriminatedUnion
 *   ├── 解决类型区分问题
 *   ├── 核心规则：共同字段、字面量、唯一值
 *   └── OpenCode广泛应用
 *
 * Day 3-C: Message与Part
 *   ├── Part支持多种内容类型
 *   ├── ToolPart使用状态机
 *   └── toModelMessage转换格式
 *
 * Day 3-D: 完整流程
 *   ├── 用户输入 → Session → Message → LLM → 响应
 *   ├── Bus事件系统解耦组件
 *   └── NamedError类型安全错误
 */

/**
 * ------------------------------------------------------------
 * 🎯 综合练习题
 * ------------------------------------------------------------
 */

/**
 * 练习1：实现Session的搜索功能
 *
 * 要求：
 *   扩展SimpleSession，支持按标题搜索
 *
 * 提示：
 *   - 使用list()获取所有Session
 *   - 使用filter()过滤
 */

/**
 * 练习2：实现消息统计
 *
 * 要求：
 *   写一个函数，统计Session中的消息数量和总成本
 *
 * 提示：
 *   - 遍历所有消息
 *   - 筛选role === "assistant"的消息
 *   - 累加cost字段
 */

/**
 * 练习3：实现事件日志（挑战题）
 *
 * 要求：
 *   创建一个EventLogger，订阅所有事件并记录到文件
 *
 * 提示：
 *   - 使用Bus.subscribe订阅
 *   - 使用fs.appendFileSync写入文件
 */

/**
 * ------------------------------------------------------------
 * 🤔 苏格拉底式讨论问题
 * ------------------------------------------------------------
 *
 * 问题1：如果要支持多用户，系统需要哪些改动？
 *
 * 提示：
 *   - Storage路径如何调整？
 *   - 如何隔离不同用户的数据？
 *   - 权限如何控制？
 *
 * 问题2：大量消息历史如何优化？
 *
 * 提示：
 *   - 消息压缩（Compaction）是什么？
 *   - 如何只保留关键信息？
 *   - 对AI理解有什么影响？
 *
 * 问题3：流式响应如何实现？
 *
 * 提示：
 *   - AI逐字返回，如何存储？
 *   - Part如何更新？
 *   - UI如何实时显示？
 */

console.log("\n🎉 恭喜完成Day 3全部内容！")
console.log("📚 下一步：Day 4 - Provider系统")
console.log("   学习如何与不同的AI模型交互")
