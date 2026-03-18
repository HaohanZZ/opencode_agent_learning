/**
 * ============================================================
 * Day 3-B: Zod discriminatedUnion详解
 * ============================================================
 *
 * 📌 核心观点（30秒版）
 * ------------------------------------------------------------
 *
 * 1个问题：如何区分不同类型的数据？
 *
 * 1个方案：discriminatedUnion = 类型标签 + 类型收窄
 *
 * 1个好处：O(1)验证 + 类型安全
 *
 * 记住这3点，你就能理解为什么OpenCode大量使用它。
 *
 * ============================================================
 * 学习目标
 * ------------------------------------------------------------
 *
 * 完成本节后，你能回答：
 *   - discriminatedUnion解决了什么问题？
 *   - 使用时必须遵守哪些规则？
 *   - 与普通union有什么区别？
 *
 * ============================================================
 */

import z from "zod"

// ============================================================
// 第1部分: 从问题出发
// ============================================================

/**
 * ------------------------------------------------------------
 * 🤔 核心问题：如何区分不同类型的数据？
 * ------------------------------------------------------------
 *
 * 假设你在开发一个消息系统，有两种消息：
 *   - 用户消息：有content字段
 *   - 系统消息：有message字段
 *
 * 你会如何定义它们的类型？
 *
 * 暂停一下，想想你的方案...
 *
 * ...思考中...
 */

/**
 * ------------------------------------------------------------
 * 1.1 方案对比
 * ------------------------------------------------------------
 *
 * 让我们看看几种可能的方案，以及它们的问题：
 */

// ====== 方案1：不同的结构 ======
console.log("\n========== 方案1：不同的结构 ==========")

// 这种方案有致命缺陷！
type UserMsg_V1 = { content: string }
type SystemMsg_V1 = { message: string }
type Msg_V1 = UserMsg_V1 | SystemMsg_V1

// 问题：如何判断一个Msg是UserMsg还是SystemMsg？
function handleMsg_V1(msg: Msg_V1) {
  // 方式1：检查字段是否存在
  if ("content" in msg) {
    console.log("用户消息:", msg.content)
  } else {
    console.log("系统消息:", msg.message)
  }
  // 问题：如果以后UserMsg也添加了message字段怎么办？
  // 这个判断逻辑就会失效！
}

console.log("方案1的问题：依赖字段存在性判断，脆弱且易出错")

// ====== 方案2：添加类型标识 ======
console.log("\n========== 方案2：添加类型标识 ==========")

type UserMsg_V2 = { type: "user"; content: string }
type SystemMsg_V2 = { type: "system"; message: string }
type Msg_V2 = UserMsg_V2 | SystemMsg_V2

function handleMsg_V2(msg: Msg_V2) {
  // 现在可以安全判断了！
  if (msg.type === "user") {
    // TypeScript知道这里msg一定是UserMsg_V2
    console.log("用户消息:", msg.content) // 类型安全！
  } else {
    // TypeScript知道这里msg一定是SystemMsg_V2
    console.log("系统消息:", msg.message) // 类型安全！
  }
}

console.log("方案2的优势：有明确的类型标识，TypeScript能自动收窄类型")

/**
 * ------------------------------------------------------------
 * 1.2 什么是"可辨识联合"（Discriminated Union）？
 * ------------------------------------------------------------
 *
 * 方案2就是"可辨识联合"：
 *
 *   - 共同的字段（discriminant）用于区分类型
 *   - 字段值是字面量类型（literal type）
 *   - TypeScript自动进行类型收窄
 *
 * 关键术语：
 *   - discriminant（判别式）：用于区分的字段，如"role"、"type"
 *   - literal type（字面量类型）：具体的值，如"user"、"assistant"
 *   - type narrowing（类型收窄）：根据条件缩小类型范围
 */

// ====== 🔮 预测-验证环节 ======
console.log("\n========== 🔮 预测-验证环节 ==========")
console.log("预测：以下代码的输出是什么？")

const testMsg: Msg_V2 = { type: "user", content: "Hello" }

console.log("\nif (testMsg.type === 'user') {")
console.log("  // 这里testMsg的类型是什么？")
console.log("}")
console.log("\n你的预测：testMsg的类型是 _______")

console.log("\n验证：TypeScript会将其收窄为 UserMsg_V2，可以安全访问content字段")

/**
 * ------------------------------------------------------------
 * 📝 自测检查点 1
 * ------------------------------------------------------------
 */
console.log("\n=== 📝 自测检查点 1 ===")
console.log("1. 什么是discriminant（判别式）？")
console.log("2. 为什么字面量类型比普通string更好？")
console.log("3. 方案1为什么是脆弱的？")
console.log("\n答案在下方...\n")

const checkpoint1Answers = {
  q1: "用于区分不同类型的共同字段，如type、role",
  q2: "字面量类型限制了可能的值，提供编译时检查",
  q3: "依赖字段存在性判断，如果字段重名或新增，判断会失效",
}
console.log("参考答案:", checkpoint1Answers)

// ============================================================
// 第2部分: discriminatedUnion详解
// ============================================================

/**
 * ------------------------------------------------------------
 * 2.1 为什么需要discriminatedUnion？
 * ------------------------------------------------------------
 *
 * 问题：方案2的TypeScript类型已经够好了，为什么还需要Zod的discriminatedUnion？
 *
 * 答案：运行时验证！
 *
 * TypeScript的类型只在编译时有效，运行时没有类型信息。
 * 我们需要Zod来验证输入数据是否符合预期。
 */

// ====== 普通union vs discriminatedUnion ======
console.log("\n========== 普通union vs discriminatedUnion ==========")

// 定义消息Schema
const UserMsg = z.object({
  role: z.literal("user"),
  content: z.string(),
})

const AssistantMsg = z.object({
  role: z.literal("assistant"),
  content: z.string(),
  toolCalls: z.array(z.any()).optional(),
})

// 方式1：普通union
const MessageUnion = z.union([UserMsg, AssistantMsg])

// 方式2：discriminatedUnion
const MessageDiscriminated = z.discriminatedUnion("role", [UserMsg, AssistantMsg])

// ====== 性能对比 ======
console.log("\n--- 性能对比 ---")
console.log("普通union验证：尝试每个schema，直到匹配成功")
console.log("  最坏情况：O(n)，n是union成员数量")
console.log("discriminatedUnion验证：根据discriminant值直接选择schema")
console.log("  查找时间：O(1)")

// ====== 实际验证演示 ======
console.log("\n--- 验证演示 ---")

const userInput = { role: "user", content: "Hello" }
const assistantInput = { role: "assistant", content: "Hi!", toolCalls: [] }

// 两种方式都能验证成功
console.log("普通union解析用户消息:", MessageUnion.parse(userInput))
console.log("discriminatedUnion解析用户消息:", MessageDiscriminated.parse(userInput))

/**
 * ------------------------------------------------------------
 * 2.2 使用规则（必须遵守！）
 * ------------------------------------------------------------
 *
 * 使用discriminatedUnion必须遵守以下规则：
 */

console.log("\n========== discriminatedUnion使用规则 ==========")

/**
 * 规则1：所有变体必须有共同的discriminant字段
 * ✅ 正确示例
 */
const ValidExample = z.discriminatedUnion("type", [
  z.object({ type: z.literal("text"), text: z.string() }),
  z.object({ type: z.literal("image"), url: z.string() }),
  z.object({ type: z.literal("file"), path: z.string() }),
])
console.log("✅ 规则1：所有变体都有type字段")

/**
 * 规则2：discriminant字段的值必须是字面量类型
 * ✅ 正确
 *   type: z.literal("text")
 * ❌ 错误
 *   type: z.string()  // 不确定的值！
 */

/**
 * 规则3：所有变体的discriminant值必须唯一
 */
console.log("\n--- 规则3：值必须唯一 ---")
console.log("❌ 错误示例：两个变体都是type: 'text'")
console.log("  const Invalid = z.discriminatedUnion('type', [")
console.log("    z.object({ type: z.literal('text'), text: z.string() }),")
console.log("    z.object({ type: z.literal('text'), content: z.string() }), // 重复！")
console.log("  ])")
console.log("  这会导致Zod初始化时抛出错误")

/**
 * 规则4：discriminant字段通常放在第一个位置
 * 不是必须，但推荐（代码可读性）
 */

/**
 * ------------------------------------------------------------
 * ❌ 常见错误案例学习
 * ------------------------------------------------------------
 */

console.log("\n========== ❌ 常见错误案例 ==========")

// 错误1：discriminant字段值重复
console.log("\n--- 错误1：值重复 ---")
console.log("尝试创建重复discriminant值的union...")

try {
  // 注意：这会报错，我们用try-catch捕获
  const InvalidDuplicate = z.discriminatedUnion("type", [
    z.object({ type: z.literal("text"), text: z.string() }),
    z.object({ type: z.literal("text"), content: z.string() }), // 重复！
  ])
  console.log("❌ 不应该执行到这里")
} catch (e) {
  console.log("✅ 正确捕获错误:", (e as Error).message.substring(0, 80) + "...")
}

// 错误2：使用z.string()代替z.literal()
console.log("\n--- 错误2：使用z.string() ---")
console.log("以下代码会在运行时验证时出错：")
console.log("  const Invalid = z.discriminatedUnion('type', [")
console.log("    z.object({ type: z.string(), text: z.string() }),")
console.log("  ])")
console.log("  Invalid.parse({ type: 'text', text: 'hello' })")
console.log("  // 错误：discriminant值不是字面量，无法确定使用哪个schema")

// 错误3：缺少discriminant字段
console.log("\n--- 错误3：缺少discriminant字段 ---")
console.log("以下代码会导致验证失败：")
console.log("  const schema = z.discriminatedUnion('type', [...])")
console.log("  schema.parse({ text: 'hello' }) // 缺少type字段！")
console.log("  // 错误：No discriminator value found")

// ====== 🧪 修改实验 ======
console.log("\n========== 🧪 修改实验 ==========")
console.log("实验：观察discriminatedUnion与union的验证错误信息差异\n")

// 准备一个错误数据（缺少content字段）
const badData = { role: "user" }

console.log("测试数据:", badData)
console.log("问题：缺少content字段\n")

console.log("--- 普通union的错误信息 ---")
try {
  MessageUnion.parse(badData)
} catch (e) {
  if (e instanceof z.ZodError) {
    console.log("错误数量:", e.issues.length)
    e.issues.forEach((issue, i) => {
      console.log(`  ${i + 1}. ${issue.path.join(".")} - ${issue.message}`)
    })
  }
}

console.log("\n--- discriminatedUnion的错误信息 ---")
try {
  MessageDiscriminated.parse(badData)
} catch (e) {
  if (e instanceof z.ZodError) {
    console.log("错误数量:", e.issues.length)
    e.issues.forEach((issue, i) => {
      console.log(`  ${i + 1}. ${issue.path.join(".")} - ${issue.message}`)
    })
  }
}

console.log("\n观察：discriminatedUnion的错误信息更精确，因为它知道使用哪个schema")

/**
 * ------------------------------------------------------------
 * 📝 自测检查点 2
 * ------------------------------------------------------------
 */
console.log("\n=== 📝 自测检查点 2 ===")
console.log("1. discriminatedUnion与union的性能差异是什么？")
console.log("2. 使用discriminatedUnion必须遵守的3条规则？")
console.log("3. 为什么discriminant值必须是字面量类型？")
console.log("\n答案在下方...\n")

const checkpoint2Answers = {
  q1: "O(1) vs O(n)，discriminatedUnion直接根据值选择schema",
  q2: "共同字段、字面量类型、值唯一",
  q3: "字面量类型让Zod能在编译时确定所有可能的值，运行时直接匹配",
}
console.log("参考答案:", checkpoint2Answers)

// ============================================================
// 第3部分: OpenCode中的实际应用
// ============================================================

/**
 * ------------------------------------------------------------
 * 3.1 OpenCode的应用场景
 * ------------------------------------------------------------
 *
 * OpenCode大量使用discriminatedUnion：
 *
 *   1. Message类型：区分User和Assistant消息
 *   2. Part类型：区分Text、Tool、File等不同部分
 *   3. ToolState类型：区分pending、running、completed、error
 */

// ====== Message类型 ======
console.log("\n========== 3.1 Message类型 ==========")

namespace MessageTypes {
  const Base = z.object({
    id: z.string(),
    sessionID: z.string(),
  })

  export const UserMessage = Base.extend({
    role: z.literal("user"), // ← discriminant
    content: z.string(),
  })

  export const AssistantMessage = Base.extend({
    role: z.literal("assistant"), // ← discriminant
    content: z.string(),
    toolCalls: z.array(z.any()).optional(),
  })

  export const Message = z.discriminatedUnion("role", [UserMessage, AssistantMessage])

  export type Message = z.infer<typeof Message>
  export type UserMessage = z.infer<typeof UserMessage>
  export type AssistantMessage = z.infer<typeof AssistantMessage>
}

// 验证演示
const userMsg: MessageTypes.Message = {
  id: "msg_001",
  sessionID: "sess_001",
  role: "user",
  content: "Hello",
}

const assistantMsg: MessageTypes.Message = {
  id: "msg_002",
  sessionID: "sess_001",
  role: "assistant",
  content: "Hi there!",
  toolCalls: [],
}

console.log("用户消息:", MessageTypes.Message.parse(userMsg))
console.log("助手消息:", MessageTypes.Message.parse(assistantMsg))

// 类型收窄演示
function handleMessage(msg: MessageTypes.Message) {
  switch (msg.role) {
    case "user":
      console.log(`[用户] ${msg.content}`)
      break
    case "assistant":
      console.log(`[助手] ${msg.content}`)
      if (msg.toolCalls && msg.toolCalls.length > 0) {
        console.log(`  调用了 ${msg.toolCalls.length} 个工具`)
      }
      break
  }
}

console.log("\n--- 类型收窄演示 ---")
handleMessage(userMsg)
handleMessage(assistantMsg)

// ====== Part类型 ======
console.log("\n========== 3.2 Part类型 ==========")

namespace PartTypes {
  const PartBase = z.object({
    id: z.string(),
    sessionID: z.string(),
    messageID: z.string(),
  })

  // 文本Part
  export const TextPart = PartBase.extend({
    type: z.literal("text"), // ← discriminant
    text: z.string(),
  })

  // 工具Part
  export const ToolPart = PartBase.extend({
    type: z.literal("tool"), // ← discriminant
    tool: z.string(),
    callID: z.string(),
    state: z.any(), // 简化
  })

  // 文件Part
  export const FilePart = PartBase.extend({
    type: z.literal("file"), // ← discriminant
    url: z.string(),
    mime: z.string(),
  })

  // 所有Part类型的联合
  export const Part = z.discriminatedUnion("type", [TextPart, ToolPart, FilePart])

  export type Part = z.infer<typeof Part>
  export type TextPart = z.infer<typeof TextPart>
  export type ToolPart = z.infer<typeof ToolPart>
  export type FilePart = z.infer<typeof FilePart>
}

// 创建不同类型的Part
const textPart: PartTypes.Part = {
  id: "part_001",
  sessionID: "sess_001",
  messageID: "msg_001",
  type: "text",
  text: "这是一个文本部分",
}

const toolPart: PartTypes.Part = {
  id: "part_002",
  sessionID: "sess_001",
  messageID: "msg_001",
  type: "tool",
  tool: "read",
  callID: "call_001",
  state: { status: "completed" },
}

console.log("文本Part:", PartTypes.Part.parse(textPart))
console.log("工具Part:", PartTypes.Part.parse(toolPart))

// 类型收窄
function processPart(part: PartTypes.Part) {
  switch (part.type) {
    case "text":
      console.log(`文本内容: ${part.text}`)
      break
    case "tool":
      console.log(`工具调用: ${part.tool}`)
      break
    case "file":
      console.log(`文件URL: ${part.url}`)
      break
  }
}

console.log("\n--- Part类型收窄演示 ---")
processPart(textPart)
processPart(toolPart)

// ====== ToolState类型 ======
console.log("\n========== 3.3 ToolState状态机 ==========")

namespace ToolStateDemo {
  // 4种状态定义
  export const Pending = z.object({
    status: z.literal("pending"),
    input: z.record(z.string(), z.any()),
  })

  export const Running = z.object({
    status: z.literal("running"),
    input: z.record(z.string(), z.any()),
    time: z.object({
      start: z.number(),
    }),
  })

  export const Completed = z.object({
    status: z.literal("completed"),
    input: z.record(z.string(), z.any()),
    output: z.string(),
    time: z.object({
      start: z.number(),
      end: z.number(),
    }),
  })

  export const Error = z.object({
    status: z.literal("error"),
    input: z.record(z.string(), z.any()),
    error: z.string(),
  })

  // 联合类型
  export const ToolState = z.discriminatedUnion("status", [Pending, Running, Completed, Error])

  export type ToolState = z.infer<typeof ToolState>
}

// 模拟工具调用状态变化
const toolStates: ToolStateDemo.ToolState[] = [
  { status: "pending", input: { path: "/src/index.ts" } },
  { status: "running", input: { path: "/src/index.ts" }, time: { start: Date.now() } },
  {
    status: "completed",
    input: { path: "/src/index.ts" },
    output: "文件内容...",
    time: { start: Date.now(), end: Date.now() + 100 },
  },
]

console.log("工具状态变化:")
toolStates.forEach((state, i) => {
  console.log(`  ${i + 1}. ${state.status}`)
})

// 类型收窄处理
function handleToolState(state: ToolStateDemo.ToolState) {
  switch (state.status) {
    case "pending":
      console.log(`等待执行，输入: ${JSON.stringify(state.input)}`)
      break
    case "running":
      console.log(`执行中，开始时间: ${state.time.start}`)
      break
    case "completed":
      console.log(`执行成功，输出长度: ${state.output.length}`)
      break
    case "error":
      console.log(`执行失败，错误: ${state.error}`)
      break
  }
}

console.log("\n--- ToolState类型收窄演示 ---")
handleToolState(toolStates[2]!)

/**
 * ------------------------------------------------------------
 * 📝 自测检查点 3
 * ------------------------------------------------------------
 */
console.log("\n=== 📝 自测检查点 3 ===")
console.log("1. OpenCode在哪些地方使用了discriminatedUnion？")
console.log("2. ToolState有哪几种状态？")
console.log("3. 为什么Part需要独立存储而不是嵌套在Message中？")
console.log("\n答案在下方...\n")

const checkpoint3Answers = {
  q1: "Message类型、Part类型、ToolState类型",
  q2: "pending、running、completed、error",
  q3: "Part可以独立更新，适合流式响应，每个Part有独立的ID和生命周期",
}
console.log("参考答案:", checkpoint3Answers)

// ============================================================
// 第4部分: 高级技巧
// ============================================================

/**
 * ------------------------------------------------------------
 * 4.1 类型守卫函数
 * ------------------------------------------------------------
 */

console.log("\n========== 4.1 类型守卫函数 ==========")

// 为每种Part创建类型守卫
function isTextPart(part: PartTypes.Part): part is PartTypes.TextPart {
  return part.type === "text"
}

function isToolPart(part: PartTypes.Part): part is PartTypes.ToolPart {
  return part.type === "tool"
}

// 使用类型守卫
const somePart: PartTypes.Part = textPart

if (isTextPart(somePart)) {
  console.log("这是一个文本Part:", somePart.text)
}

console.log("类型守卫的好处：可以复用判断逻辑，避免重复的switch/if")

// ============================================================
// 总结
// ============================================================

console.log("\n" + "=".repeat(60))
console.log("✅ Day 3-B 学习完成！")
console.log("=".repeat(60))

/**
 * ------------------------------------------------------------
 * 📊 知识图谱
 * ------------------------------------------------------------
 *
 * discriminatedUnion
 *   ├── 解决的问题：如何区分不同类型的数据
 *   │   ├── 方案1（脆弱）：依赖字段存在性
 *   │   └── 方案2（推荐）：类型标签 + 类型收窄
 *   │
 *   ├── 核心规则（必须遵守）
 *   │   ├── 所有变体有共同字段
 *   │   ├── 值必须是字面量类型
 *   │   └── 值必须唯一
 *   │
 *   ├── 与union的区别
 *   │   ├── 性能：O(1) vs O(n)
 *   │   └── 错误信息：更精确
 *   │
 *   └── OpenCode应用
 *       ├── Message类型（user/assistant）
 *       ├── Part类型（text/tool/file/...）
 *       └── ToolState（pending/running/completed/error）
 */

/**
 * ------------------------------------------------------------
 * 🎯 练习题
 * ------------------------------------------------------------
 */

/**
 * 练习1：创建自定义Part类型（分步引导）
 *
 * 第1步（模仿）：
 *   复制TextPart的定义，创建一个CodePart
 *
 * 第2步（理解）：
 *   添加language和code字段，类型应该是什么？
 *
 * 第3步（应用）：
 *   将CodePart添加到Part discriminatedUnion
 *
 * 第4步（验证）：
 *   创建一个CodePart实例，用Part.parse()验证
 *
 * 答案模板：
 *   const CodePart = PartBase.extend({
 *     type: z.literal("code"),
 *     language: z.string(),
 *     code: z.string(),
 *   })
 *
 *   const Part = z.discriminatedUnion("type", [
 *     TextPart, ToolPart, FilePart, CodePart
 *   ])
 *
 *   const codePart = {
 *     id: "part_001",
 *     sessionID: "sess_001",
 *     messageID: "msg_001",
 *     type: "code",
 *     language: "typescript",
 *     code: "console.log('Hello')",
 *   }
 *   Part.parse(codePart) // ✅
 */

/**
 * 练习2：实现消息过滤
 *
 * 要求：
 *   写一个函数，过滤出所有包含tool调用的Part
 *
 * 提示：
 *   - 使用类型守卫或类型收窄
 *   - 使用filter方法
 *
 * 答案模板：
 *   function filterToolParts(parts: PartTypes.Part[]): PartTypes.ToolPart[] {
 *     return parts.filter((part): part is PartTypes.ToolPart => part.type === "tool")
 *   }
 */

/**
 * 练习3：创建错误处理类型（挑战题）
 *
 * 要求：
 *   定义一个Error discriminatedUnion，包含以下错误类型：
 *   - AuthError: providerID, message
 *   - APIError: statusCode, message, isRetryable
 *   - UnknownError: message
 *
 * 提示：
 *   - 所有错误都需要name字段作为discriminant
 *   - 或者使用status字段
 */

/**
 * ------------------------------------------------------------
 * 🤔 苏格拉底式讨论问题
 * ------------------------------------------------------------
 *
 * 问题1：discriminant字段可以是一个对象吗？
 *
 * 提示：
 *   - z.literal()接受什么类型的值？
 *   - 如果discriminant是对象，如何比较相等性？
 *
 * 问题2：如何处理discriminant值需要动态生成的场景？
 *
 * 提示：
 *   - 例如：从配置文件读取可能的type值
 *   - z.literal()需要在编译时确定值
 *
 * 问题3：discriminatedUnion如何与递归类型结合？
 *
 * 提示：
 *   - 例如：树形结构，每个节点可以是叶子或分支
 *   - 需要使用z.lazy()
 */

console.log("\n📚 下一步：Day 3-C - Message与Part系统")
console.log("   学习OpenCode完整的消息类型系统")
