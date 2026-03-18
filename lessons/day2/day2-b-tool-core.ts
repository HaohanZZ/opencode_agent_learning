/**
 * ============================================================
 * Day 2-B: Tool系统核心概念
 * ============================================================
 *
 * 运行方式: bun opencode_agent_learning/lessons/day2/day2-b-tool-core.ts
 *
 * 本节目标：
 *   1. 理解Tool是什么
 *   2. 掌握Tool的核心类型定义
 *   3. 理解Tool.define工厂函数
 *   4. 掌握Zod Schema验证
 *
 * ============================================================
 */

import z from "zod"

console.log(`
╔══════════════════════════════════════════════════════════════════════════════╗
║                    Day 2-B: Tool系统核心概念                                  ║
╚══════════════════════════════════════════════════════════════════════════════╝
`)

// ============================================================================
// Part 1: Tool是什么？
// ============================================================================

console.log("═".repeat(60))
console.log("Part 1: Tool是什么？")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 1.1 Tool的定义
 * ------------------------------------------------------------
 *
 * Tool（工具）是Agent可以调用的能力单元
 *
 * 比如：
 *   - read：读取文件
 *   - write：写入文件
 *   - bash：执行命令
 *   - grep：搜索内容
 *
 * Agent = 大脑（决策） + Tools = 手脚（执行）
 */

console.log("📖 Tool的定义：")
console.log("")
console.log("  Tool = Agent可以调用的能力单元")
console.log("")
console.log("  Agent（大脑）→ 决策要调用哪个Tool")
console.log("  Tool（手脚）→ 执行具体操作")
console.log("")

/**
 * ------------------------------------------------------------
 * 1.2 Tool vs 普通函数
 * ------------------------------------------------------------
 *
 * 关键区别：
 *
 *   普通函数              Tool（工具）
 *   ─────────────────────────────────────
 *   直接调用        →    Agent决策后调用
 *   无参数验证      →    Zod schema验证
 *   无上下文        →    有session、权限等上下文
 *   无限制          →    有超时、截断等限制
 *
 * Tool是给AI Agent用的，必须：
 *   1. 描述清晰（让LLM理解）
 *   2. 参数可验证（防止错误调用）
 *   3. 结果可截断（防止token超限）
 */

console.log("📖 Tool vs 普通函数：")
console.log("")

console.log("┌────────────────────────┬────────────────────────┐")
console.log("│ 普通函数               │ Tool（工具）            │")
console.log("├────────────────────────┼────────────────────────┤")
console.log("│ 直接调用               │ Agent决策后调用         │")
console.log("│ 无参数验证             │ Zod schema验证         │")
console.log("│ 无上下文               │ 有session/权限上下文   │")
console.log("│ 无限制                 │ 有超时/截断限制        │")
console.log("└────────────────────────┴────────────────────────┘")
console.log("")

/**
 * ------------------------------------------------------------
 * 1.3 Tool在Agent系统中的位置
 * ------------------------------------------------------------
 */

console.log("📊 Tool在系统中的位置：")
console.log("")

console.log(`
                         ┌─────────────────┐
                         │     用户        │
                         └────────┬────────┘
                                  │ 输入问题
                                  ▼
                         ┌─────────────────┐
                         │   Session       │  ← 会话管理
                         │   (容器)        │
                         └────────┬────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │     Agent       │  ← 决策中心
                         │   (大脑)        │
                         └────────┬────────┘
                                  │ 决策调用
                                  │
           ┌──────────────────────┼──────────────────────┐
           │                      │                      │
           ▼                      ▼                      ▼
    ┌─────────────┐       ┌─────────────┐       ┌─────────────┐
    │  Read Tool  │       │  Write Tool │       │  Bash Tool  │
    │  (读文件)   │       │  (写文件)   │       │  (执行命令) │
    └─────────────┘       └─────────────┘       └─────────────┘
           │                      │                      │
           └──────────────────────┼──────────────────────┘
                                  │
                                  ▼
                         ┌─────────────────┐
                         │     结果        │
                         │  返回给Agent    │
                         └─────────────────┘
`)

// ============================================================================
// Part 2: Tool核心类型定义
// ============================================================================

console.log("═".repeat(60))
console.log("Part 2: Tool核心类型定义")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 2.1 Tool.Metadata 元数据
 * ------------------------------------------------------------
 *
 * 元数据 = 关于数据的数据
 * 用于描述Tool执行结果的各种信息
 */

// 定义Metadata类型（与源码一致）
export namespace Tool {
  // Metadata是一个任意键值对的对象
  // 灵活扩展，可以放任何信息
  export interface Metadata {
    [key: string]: any
  }
}

// 使用示例
const exampleMetadata: Tool.Metadata = {
  truncated: false, // 是否被截断
  preview: "文件前20行...", // 预览内容
  fileSize: 1024, // 文件大小
  lines: 100, // 行数
  // 想加什么都可以！
}

console.log("📖 Tool.Metadata 定义：")
console.log("")
console.log("  interface Metadata {")
console.log("    [key: string]: any  // 任意键值对")
console.log("  }")
console.log("")
console.log("  示例:", JSON.stringify(exampleMetadata, null, 2))
console.log("")

/**
 * ------------------------------------------------------------
 * 2.2 Tool.Context 上下文
 * ------------------------------------------------------------
 *
 * Context是Tool执行时的"环境信息"
 * 就像函数需要参数一样，Tool执行需要上下文
 */

// 定义Context类型（简化版，与源码核心一致）
export namespace ToolContextDemo {
  export type Context = {
    // === 标识信息 ===
    sessionID: string // 会话ID，追踪一次对话
    messageID: string // 消息ID，追踪单条消息
    agent: string // Agent名称（build或plan）

    // === 控制信息 ===
    abort: AbortSignal // 用于取消长时间操作
    callID?: string // 工具调用ID（可选）

    // === 扩展信息 ===
    extra?: Record<string, any> // 额外参数（可选）

    // === 回调函数 ===
    // 设置元数据，显示在UI中
    metadata: (input: { title?: string; metadata?: Record<string, any> }) => void

    // 请求用户权限
    ask: (input: { permission: string; patterns: string[] }) => Promise<void>
  }
}

console.log("📖 Tool.Context 定义：")
console.log("")

console.log("  type Context = {")
console.log("    // 标识信息")
console.log("    sessionID: string      // 会话ID")
console.log("    messageID: string      // 消息ID")
console.log("    agent: string          // Agent名称")
console.log("")
console.log("    // 控制信息")
console.log("    abort: AbortSignal     // 取消信号")
console.log("    callID?: string        // 调用ID")
console.log("")
console.log("    // 回调函数")
console.log("    metadata: (input) => void  // 设置元数据")
console.log("    ask: (input) => Promise    // 请求权限")
console.log("  }")
console.log("")

/**
 * ------------------------------------------------------------
 * 2.3 创建模拟Context
 * ------------------------------------------------------------
 */

// 创建一个模拟的Context用于演示
function createMockContext(overrides: Partial<ToolContextDemo.Context> = {}): ToolContextDemo.Context {
  return {
    sessionID: "session-demo-123",
    messageID: "message-demo-456",
    agent: "build",
    abort: new AbortController().signal,
    callID: "call-demo-789",
    extra: {},
    metadata: ({ title, metadata }) => {
      console.log(`  [UI回调] 标题: ${title}, 元数据:`, metadata)
    },
    ask: async ({ permission, patterns }) => {
      console.log(`  [权限请求] ${permission} - ${patterns.join(", ")}`)
    },
    ...overrides,
  }
}

console.log("🔧 创建模拟Context：")
console.log("")

const mockContext = createMockContext()
console.log("  mockContext.sessionID:", mockContext.sessionID)
console.log("  mockContext.agent:", mockContext.agent)
console.log("")

// 演示metadata回调
console.log("  演示metadata回调：")
mockContext.metadata({ title: "读取文件", metadata: { lines: 100 } })
console.log("")

/**
 * ------------------------------------------------------------
 * 2.4 Tool.Info 工具定义接口
 * ------------------------------------------------------------
 *
 * 每个Tool都需要按照这个接口来定义
 * 这是Tool系统的"契约"
 */

console.log("📖 Tool.Info 定义：")
console.log("")

console.log("  interface Info<Parameters, Metadata> {")
console.log("    id: string                    // 工具唯一标识")
console.log("")
console.log("    init: (ctx?) => Promise<{     // 初始化函数")
console.log("      description: string         // 工具描述（给LLM看！）")
console.log("      parameters: Parameters      // 参数的Zod schema")
console.log("      execute(args, ctx) => Promise<{")
console.log("        title: string             // 结果标题")
console.log("        metadata: Metadata        // 元数据")
console.log("        output: string            // 输出文本")
console.log("      }>")
console.log("    }>")
console.log("  }")
console.log("")

console.log("💡 核心要点：")
console.log("  - id：工具的唯一标识符，如 'read', 'write'")
console.log("  - description：工具描述，给LLM看的，决定Agent是否会调用")
console.log("  - parameters：Zod schema，定义参数类型和验证规则")
console.log("  - execute：实际执行逻辑")
console.log("")

// ============================================================================
// Part 3: Tool.define工厂函数
// ============================================================================

console.log("═".repeat(60))
console.log("Part 3: Tool.define工厂函数")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 3.1 什么是工厂函数？
 * ------------------------------------------------------------
 *
 * 工厂函数 = 创建对象的函数
 *
 * Tool.define是一个工厂函数，接受工具ID和配置，返回标准化工具对象
 *
 * 核心功能（自动增强）：
 *   1. 参数自动校验（Zod）
 *   2. 执行原始逻辑
 *   3. 输出自动截断
 *
 * 为什么使用工厂函数？
 *   1. 延迟初始化：init函数在需要时才执行，不是定义时
 *   2. 横切关注点：验证、截断等通用逻辑集中处理
 *   3. 开闭原则：新增工具无需修改框架代码
 *   4. 一致性：所有工具遵循相同的创建模式
 */

console.log("📖 工厂函数概念：")
console.log("")
console.log("  工厂函数 = 创建标准化对象的函数")
console.log("")
console.log("  Tool.define做的事情：")
console.log("    输入：工具ID + 原始配置")
console.log("    输出：增强后的工具对象")
console.log("")
console.log("  自动增强：")
console.log("    1. 参数校验（Zod）")
console.log("    2. 输出截断（防止token超限）")
console.log("")
console.log("  为什么使用工厂函数？")
console.log("    - 延迟初始化：init在需要时才执行")
console.log("    - 横切关注点：验证、截断集中处理")
console.log("    - 一致性：所有工具遵循相同模式")
console.log("")

/**
 * ------------------------------------------------------------
 * 3.2 Tool.define流程图
 * ------------------------------------------------------------
 */

console.log("📊 Tool.define执行流程：")
console.log("")

console.log(`
  Agent调用工具
       │
       ▼
  ┌─────────────────────────────────────────┐
  │     Tool.define包装的execute            │
  └─────────────────────┬───────────────────┘
                        │
                        ▼
  ┌─────────────────────────────────────────┐
  │  第1步：Zod验证参数                      │
  │  ─────────────────────                  │
  │  不通过 → 抛出友好错误                   │
  │  通过   → 继续                          │
  └─────────────────────┬───────────────────┘
                        │
                        ▼
  ┌─────────────────────────────────────────┐
  │  第2步：执行原始逻辑                     │
  │  ─────────────────────                  │
  │  调用原始execute函数                    │
  └─────────────────────┬───────────────────┘
                        │
                        ▼
  ┌─────────────────────────────────────────┐
  │  第3步：输出自动截断                     │
  │  ─────────────────────                  │
  │  工具自己处理了？ → 跳过                │
  │  未处理？ → 自动截断                    │
  └─────────────────────┬───────────────────┘
                        │
                        ▼
               返回结果给Agent
`)

/**
 * ------------------------------------------------------------
 * 3.3 简化版define实现
 * ------------------------------------------------------------
 */

// 简化版define实现（帮助理解原理）
function defineSimple<Parameters extends z.ZodType, Result extends Record<string, any>>(
  id: string,
  init: () => Promise<{
    description: string
    parameters: Parameters
    execute: (
      args: any,
      ctx: any,
    ) => Promise<{
      title: string
      metadata: Result
      output: string
    }>
    formatValidationError?: (error: z.ZodError) => string
  }>,
) {
  return {
    id,
    init: async () => {
      // 1. 调用原始init获取配置
      const toolInfo = await init()

      // 2. 保存原始execute
      const originalExecute = toolInfo.execute

      // 3. 包装execute，添加自动增强功能
      toolInfo.execute = async (args, ctx) => {
        // ====== 第1步：参数自动校验 ======
        try {
          toolInfo.parameters.parse(args)
        } catch (error) {
          // 校验失败，抛友好错误
          if (error instanceof z.ZodError && toolInfo.formatValidationError) {
            throw new Error(toolInfo.formatValidationError(error), { cause: error })
          }
          throw new Error(
            `The ${id} tool was called with invalid arguments: ${error}.\nPlease rewrite the input so it satisfies the expected schema.`,
            { cause: error },
          )
        }

        // ====== 第2步：执行原始逻辑 ======
        const result = await originalExecute(args, ctx)

        // ====== 第3步：输出自动截断 ======
        // 关键判断：检查工具是否自己处理了截断
        //
        // 为什么区分"工具自己处理"和"未处理"？
        //   - 有些工具（如ReadTool）知道自己输出可能很长，会主动截断
        //   - 如果工具已处理，框架不应重复截断
        //   - truncated属性是约定：工具设置后，框架跳过自动截断
        //
        // 判断逻辑：metadata.truncated !== undefined 表示工具已处理
        // 注意：使用 'truncated' in result.metadata 更安全
        if ("truncated" in result.metadata) {
          return result
        }

        // 模拟截断（实际代码使用Truncate.output）
        const maxLength = 5000
        const truncated = result.output.length > maxLength
        const content = truncated ? result.output.substring(0, maxLength) + "...[truncated]" : result.output

        return {
          ...result,
          output: content,
          metadata: {
            ...result.metadata,
            truncated,
          },
        }
      }

      return toolInfo
    },
  }
}

console.log("🔧 简化版define实现（理解原理）：")
console.log("")
console.log("  function define(id, init) {")
console.log("    return {")
console.log("      id,")
console.log("      init: async () => {")
console.log("        const toolInfo = await init()")
console.log("        const originalExecute = toolInfo.execute")
console.log("")
console.log("        // 包装execute，添加增强功能")
console.log("        toolInfo.execute = async (args, ctx) => {")
console.log("          // 1. Zod验证参数")
console.log("          toolInfo.parameters.parse(args)")
console.log("")
console.log("          // 2. 执行原始逻辑")
console.log("          const result = await originalExecute(args, ctx)")
console.log("")
console.log("          // 3. 自动截断输出")
console.log("          return truncatedResult")
console.log("        }")
console.log("")
console.log("        return toolInfo")
console.log("      }")
console.log("    }")
console.log("  }")
console.log("")

/**
 * ------------------------------------------------------------
 * 3.4 使用define创建工具
 * ------------------------------------------------------------
 */

console.log("🔧 使用define创建工具：")
console.log("")

// 创建一个简单的示例工具
const GreetTool = defineSimple("greet", async () => ({
  description: "向用户问好",
  parameters: z.object({
    name: z.string().describe("用户名字"),
    age: z.number().describe("用户年龄").optional(),
  }),
  async execute(args, ctx) {
    console.log(`  [执行] 收到参数:`, args)
    const greeting = `你好，${args.name}！`
    const ageText = args.age ? `你${args.age}岁了` : ""
    return {
      title: "问候",
      metadata: { truncated: false },
      output: greeting + ageText,
    }
  },
}))

// 演示调用
async function demoGreetTool() {
  console.log("  初始化工具...")
  const tool = await GreetTool.init()

  console.log("  工具ID:", GreetTool.id)
  console.log("  工具描述:", tool.description)
  console.log("")

  // 正常调用
  console.log("  正常调用: { name: '小明', age: 25 }")
  const result1 = await tool.execute({ name: "小明", age: 25 }, mockContext)
  console.log("  结果:", result1.output)
  console.log("")

  // 参数错误测试（Zod会自动校验）
  console.log("  错误调用: { name: 123 }  // name应该是string")
  try {
    await tool.execute({ name: 123 }, mockContext)
  } catch (e: any) {
    console.log("  ✅ Zod捕获错误:", e.message.substring(0, 50) + "...")
  }
  console.log("")
}

demoGreetTool()

// ============================================================================
// Part 4: Zod Schema验证
// ============================================================================

console.log("═".repeat(60))
console.log("Part 4: Zod Schema验证")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 4.1 Zod是什么？
 * ------------------------------------------------------------
 *
 * Zod = TypeScript优先的schema验证库
 *
 * 特点：
 *   1. 定义schema → 自动推断类型
 *   2. 运行时验证
 *   3. 友好的错误信息
 */

console.log("📖 Zod是什么？")
console.log("")
console.log("  Zod = TypeScript优先的schema验证库")
console.log("")
console.log("  特点：")
console.log("    1. 定义schema → 自动推断类型")
console.log("    2. 运行时验证")
console.log("    3. 友好的错误信息")
console.log("")

/**
 * ------------------------------------------------------------
 * 4.2 Zod常用API
 * ------------------------------------------------------------
 */

console.log("📖 Zod常用API：")
console.log("")

const zodAPI = [
  { method: "z.string()", desc: "字符串类型", example: '"hello"' },
  { method: "z.number()", desc: "数字类型", example: "42" },
  { method: "z.boolean()", desc: "布尔类型", example: "true" },
  { method: "z.object({})", desc: "对象类型", example: "{ key: value }" },
  { method: "z.array(T)", desc: "数组类型", example: "[1, 2, 3]" },
  { method: ".describe('...')", desc: "添加描述（给LLM看）", example: "参数说明" },
  { method: ".optional()", desc: "可选参数", example: "可以是undefined" },
  { method: ".default(value)", desc: "默认值", example: "未提供时使用默认值" },
  { method: "z.coerce.number()", desc: "自动转换类型", example: '"123" → 123' },
  { method: "z.enum(['a','b'])", desc: "枚举类型", example: "只能是'a'或'b'" },
]

console.log("┌─────────────────────────┬─────────────────────────┬──────────────────────┐")
console.log("│ 方法                    │ 说明                    │ 示例                 │")
console.log("├─────────────────────────┼─────────────────────────┼──────────────────────┤")

for (const item of zodAPI) {
  const method = item.method.padEnd(23)
  const desc = item.desc.padEnd(23)
  const example = item.example.padEnd(20)
  console.log(`│ ${method}│ ${desc}│ ${example}│`)
}

console.log("└─────────────────────────┴─────────────────────────┴──────────────────────┘")
console.log("")

/**
 * ------------------------------------------------------------
 * 4.3 Zod验证演示
 * ------------------------------------------------------------
 */

console.log("🔧 Zod验证演示：")
console.log("")

// 定义一个复杂Schema
const UserSchema = z.object({
  // 必需参数
  name: z.string().min(1).describe("用户名字，不能为空"),
  email: z.string().email().describe("用户邮箱"),

  // 可选参数
  age: z.coerce.number().min(0).max(150).describe("用户年龄").optional(),

  // 带默认值的可选参数
  role: z.enum(["admin", "user", "guest"]).default("user").describe("用户角色"),

  // 数组
  tags: z.array(z.string()).describe("用户标签").optional(),
})

// 从Schema推断类型
type User = z.infer<typeof UserSchema>

// 测试验证
const testCases = [
  { name: "张三", email: "zhangsan@example.com", age: "25" }, // age是字符串，会被coerce转数字
  { name: "", email: "invalid" }, // 无效数据
  { name: "李四", email: "lisi@test.com", role: "admin" },
]

console.log("  测试用例：")
console.log("")

testCases.forEach((data, i) => {
  console.log(`  --- 测试用例 ${i + 1} ---`)
  console.log("  输入:", JSON.stringify(data))

  const result = UserSchema.safeParse(data)

  if (result.success) {
    console.log("  ✅ 验证通过!")
    console.log("  解析后:", JSON.stringify(result.data))
  } else {
    console.log("  ❌ 验证失败:")
    result.error.issues.forEach((issue) => {
      console.log(`     - ${issue.path.join(".")}: ${issue.message}`)
    })
  }
  console.log("")
})

/**
 * ------------------------------------------------------------
 * 4.4 Zod在Tool中的应用
 * ------------------------------------------------------------
 */

console.log("🔧 Zod在Tool中的应用：")
console.log("")

// ReadTool的参数schema（简化版）
const ReadParamsSchema = z.object({
  filePath: z.string().describe("要读取的文件路径"),
  offset: z.coerce.number().describe("起始行号（0-based）").optional(),
  limit: z.coerce.number().describe("读取行数，默认2000").optional(),
})

// 自动推断参数类型
type ReadParams = z.infer<typeof ReadParamsSchema>

console.log("  ReadTool参数Schema：")
console.log("")
console.log("  const ReadParamsSchema = z.object({")
console.log("    filePath: z.string().describe('要读取的文件路径'),")
console.log("    offset: z.coerce.number().describe('起始行号').optional(),")
console.log("    limit: z.coerce.number().describe('读取行数').optional(),")
console.log("  })")
console.log("")

console.log("  推断的类型：")
console.log("  type ReadParams = {")
console.log("    filePath: string")
console.log("    offset?: number")
console.log("    limit?: number")
console.log("  }")
console.log("")

// 验证演示
console.log("  验证演示：")

const readTestCases = [
  { filePath: "/test.txt" },
  { filePath: "/test.txt", offset: "10" }, // offset是字符串，会被coerce转换
  { filePath: 123 }, // filePath应该是string
]

readTestCases.forEach((data, i) => {
  console.log(`  测试 ${i + 1}: ${JSON.stringify(data)}`)
  const result = ReadParamsSchema.safeParse(data)
  if (result.success) {
    console.log(`  ✅ 通过，解析后: ${JSON.stringify(result.data)}`)
  } else {
    console.log(`  ❌ 失败: ${result.error.issues[0]?.message ?? "Unknown error"}`)
  }
  console.log("")
})

// ============================================================================
// Part 5: 练习与自测
// ============================================================================

console.log("═".repeat(60))
console.log("Part 5: 练习与自测")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 5.1 练习1：定义一个Tool
 * ------------------------------------------------------------
 */

console.log("📝 练习1：定义一个简单的Tool")
console.log("")
console.log("  任务：定义一个 'add' 工具，接受两个数字，返回它们的和")
console.log("")
console.log("  提示：")
console.log("    1. 定义Zod schema")
console.log("    2. 使用defineSimple创建工具")
console.log("    3. 实现execute逻辑")
console.log("")

// TODO: 学员自己完成
const AddTool = defineSimple("add", async () => ({
  description: "计算两个数字的和",
  parameters: z.object({
    a: z.number().describe("第一个数字"),
    b: z.number().describe("第二个数字"),
  }),
  async execute(args, ctx) {
    const sum = args.a + args.b
    return {
      title: "加法结果",
      metadata: { truncated: false },
      output: `${args.a} + ${args.b} = ${sum}`,
    }
  },
}))

// 测试
async function testAddTool() {
  const tool = await AddTool.init()
  const result = await tool.execute({ a: 3, b: 5 }, mockContext)
  console.log("  测试结果:", result.output)
}

testAddTool()

/**
 * ------------------------------------------------------------
 * 5.2 自测检查点
 * ------------------------------------------------------------
 */

console.log("")
console.log("📋 自测检查点：")
console.log("")
console.log("  1. Tool和普通函数有什么区别？")
console.log("     提示：参数验证、上下文、限制")
console.log("")
console.log("  2. Tool.Context包含哪些信息？")
console.log("     提示：sessionID、messageID、agent、abort、metadata、ask")
console.log("")
console.log("  3. Tool.define做了哪些自动增强？")
console.log("     提示：参数校验、输出截断")
console.log("")
console.log("  4. Zod的.describe()有什么作用？")
console.log("     提示：给LLM看的参数说明")
console.log("")

// ============================================================================
// Part 6: 总结与UML图
// ============================================================================

console.log("\n")
console.log("═".repeat(60))
console.log("Part 6: 总结与UML图")
console.log("═".repeat(60))
console.log("")

function showSummaryUML(): void {
  console.log("📊 Tool系统类图：")
  console.log("")

  console.log(`
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        Tool系统类图                                              │
└─────────────────────────────────────────────────────────────────────────────────┘

                    ┌─────────────────────────────────────┐
                    │           Tool.Info<T, M>           │
                    │           (工具定义接口)             │
                    └─────────────────────┬───────────────┘
                                          │
                                          │ implements
                                          │
                    ┌─────────────────────┴───────────────┐
                    │                                     │
                    ▼                                     ▼
          ┌─────────────────┐                   ┌─────────────────┐
          │   ReadTool      │                   │   BashTool      │
          │   (读文件)      │                   │   (执行命令)    │
          │                 │                   │                 │
          │  - filePath     │                   │  - command      │
          │  - offset?      │                   │  - timeout?     │
          │  - limit?       │                   │  - workdir?     │
          └─────────────────┘                   └─────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                        Tool.Context结构图                                        │
└─────────────────────────────────────────────────────────────────────────────────┘

                    ┌─────────────────────────────────────┐
                    │          Tool.Context               │
                    │          (执行上下文)               │
                    └─────────────────────┬───────────────┘
                                          │
            ┌─────────────────────────────┼─────────────────────────────┐
            │                             │                             │
            ▼                             ▼                             ▼
    ┌───────────────┐            ┌───────────────┐            ┌───────────────┐
    │  标识信息      │            │  控制信息      │            │  回调函数      │
    │               │            │               │            │               │
    │  sessionID    │            │  abort        │            │  metadata()   │
    │  messageID    │            │  callID?      │            │  ask()        │
    │  agent        │            │  extra?       │            │               │
    └───────────────┘            └───────────────┘            └───────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                        Tool.define流程图                                         │
└─────────────────────────────────────────────────────────────────────────────────┘

    输入：id + init配置
            │
            ▼
    ┌───────────────────────────────────────────────────┐
    │               Tool.define(id, init)               │
    └─────────────────────┬─────────────────────────────┘
                          │
                          ▼
    ┌───────────────────────────────────────────────────┐
    │              返回增强后的工具对象                   │
    │                                                   │
    │  {                                               │
    │    id: "tool-name",                              │
    │    init: async () => {                           │
    │      const info = await originalInit()           │
    │                                                   │
    │      // 包装execute                              │
    │      info.execute = async (args, ctx) => {       │
    │        ① Zod验证(args)                           │
    │        ② const result = 原始execute(args, ctx)   │
    │        ③ 自动截断(result.output)                 │
    │        return 增强后的result                      │
    │      }                                           │
    │      return info                                 │
    │    }                                             │
    │  }                                               │
    └───────────────────────────────────────────────────┘
`)

  console.log("💡 核心要点总结：")
  console.log("")
  console.log("  ✅ Tool = Agent可调用的能力单元")
  console.log("  ✅ Tool vs 函数：有验证、有上下文、有限制")
  console.log("  ✅ Tool.Context：提供执行环境信息")
  console.log("  ✅ Tool.define：工厂函数，自动增强工具")
  console.log("  ✅ Zod：运行时类型验证，自动推断类型")
  console.log("  ✅ .describe()：给LLM看的参数说明")
  console.log("")
}

showSummaryUML()

// ============================================================================
// Part 7: 深入讨论
// ============================================================================

console.log("\n")
console.log("═".repeat(60))
console.log("Part 7: 深入讨论")
console.log("═".repeat(60))
console.log("")

function showDiscussion(): void {
  console.log("🤔 苏格拉底式讨论（递进式思考）：")
  console.log("")

  console.log("问题1: 为什么Tool需要Zod验证，而不是直接信任Agent的输出？")
  console.log("")
  console.log("  递进追问：")
  console.log("  → 假设Agent传入 { filePath: 123 } 而不是字符串...")
  console.log("  → 第1问：没有验证会发生什么？文件系统会报什么错？")
  console.log("  → 第2问：这个错误信息对Agent有帮助吗？")
  console.log("  → 第3问：Zod验证后，错误信息是什么样的？")
  console.log("  → 第4问：友好的错误信息如何帮助Agent自我修正？")
  console.log("")

  console.log("问题2: Tool.define为什么要使用工厂函数模式？")
  console.log("")
  console.log("  递进追问：")
  console.log("  → 第1问：如果直接定义工具对象，验证逻辑写在哪里？")
  console.log("  → 第2问：每个工具都重复写验证代码，有什么问题？")
  console.log('  → 第3问：工厂函数如何实现"一处编写，处处生效"？')
  console.log("  → 第4问：这体现了什么设计原则？（提示：DRY原则）")
  console.log("")

  console.log("问题3: Context中的abort信号有什么用？")
  console.log("")
  console.log("  递进追问：")
  console.log("  → 假设你调用了一个需要执行10秒的命令...")
  console.log("  → 第1问：用户中途取消请求，命令还在执行，会发生什么？")
  console.log("  → 第2问：abort信号如何让命令中途停止？")
  console.log('  → 第3问：为什么需要"优雅终止"而不是直接杀死进程？')
  console.log("  → 第4问：在你的代码中如何使用abort信号？")
  console.log("")

  console.log("问题4: 为什么要区分description（给LLM看）和代码注释（给人看）？")
  console.log("")
  console.log("  递进追问：")
  console.log("  → 第1问：description和注释的受众分别是谁？")
  console.log("  → 第2问：LLM需要什么信息？（提示：参数格式、使用场景）")
  console.log("  → 第3问：人类开发者需要什么信息？（提示：实现细节、注意事项）")
  console.log("  → 第4问：如果description写得太技术化，Agent能理解吗？")
  console.log("")

  console.log('问题5: 为什么metadata.truncated要区分"工具已处理"和"未处理"？')
  console.log("")
  console.log("  递进追问：")
  console.log("  → 第1问：ReadTool自己截断输出后，返回的metadata是什么？")
  console.log("  → 第2问：如果框架再次截断会发生什么？")
  console.log("  → 第3问：这体现了什么设计原则？（提示：单一职责）")
  console.log("")
}

showDiscussion()

console.log("\n" + "=".repeat(60))
console.log("✅ Day 2-B 学习完成！")
console.log("   下一步: bun zhh_learning/lessons/day2/day2-c-tool-practice.ts")
console.log("=".repeat(60))
