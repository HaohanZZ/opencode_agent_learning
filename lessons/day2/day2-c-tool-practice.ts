/**
 * ============================================================
 * Day 2-C: Tool系统实战
 * ============================================================
 *
 * 运行方式: bun opencode_agent_learning/lessons/day2/day2-c-tool-practice.ts
 *
 * 本节目标：
 *   1. 实现一个完整的ReadTool简化版
 *   2. 理解Tool的完整执行流程
 *   3. 掌握测试模式
 *   4. 理解代码规范在实际项目中的应用
 *
 * ============================================================
 */

import z from "zod"
import * as fs from "fs"
import * as path from "path"

console.log(`
╔══════════════════════════════════════════════════════════════════════════════╗
║                    Day 2-C: Tool系统实战                                      ║
╚══════════════════════════════════════════════════════════════════════════════╝
`)

// ============================================================================
// Part 1: 实战准备
// ============================================================================

console.log("═".repeat(60))
console.log("Part 1: 实战准备")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 1.1 回顾核心概念
 * ------------------------------------------------------------
 */

console.log("📖 核心概念回顾：")
console.log("")
console.log("  Tool.define = 工厂函数")
console.log("    ├── id: 工具标识")
console.log("    ├── description: 工具描述（给LLM看）")
console.log("    ├── parameters: Zod schema")
console.log("    └── execute: 执行逻辑")
console.log("")
console.log("  执行流程：")
console.log("    Agent调用 → Zod验证 → 执行逻辑 → 自动截断 → 返回结果")
console.log("")

/**
 * ------------------------------------------------------------
 * 1.2 定义核心类型
 * ------------------------------------------------------------
 */

// 定义Tool的核心类型（与源码一致）
export namespace Tool {
  export interface Metadata {
    [key: string]: any
  }

  export interface InitContext {
    agent?: { name: string }
  }

  export type Context<M extends Metadata = Metadata> = {
    sessionID: string
    messageID: string
    agent: string
    abort: AbortSignal
    callID?: string
    extra?: Record<string, any>
    metadata(input: { title?: string; metadata?: M }): void
    ask(input: {
      permission: string
      patterns: string[]
      always?: string[]
      metadata?: Record<string, any>
    }): Promise<void>
  }

  export interface Info<Parameters extends z.ZodType = z.ZodType, M extends Metadata = Metadata> {
    id: string
    init: (ctx?: InitContext) => Promise<{
      description: string
      parameters: Parameters
      execute(
        args: z.infer<Parameters>,
        ctx: Context,
      ): Promise<{
        title: string
        metadata: M
        output: string
      }>
      formatValidationError?(error: z.ZodError): string
    }>
  }

  export type InferParameters<T extends Info> = T extends Info<infer P> ? z.infer<P> : never
  export type InferMetadata<T extends Info> = T extends Info<any, infer M> ? M : never

  export function define<Parameters extends z.ZodType, Result extends Metadata>(
    id: string,
    init: Info<Parameters, Result>["init"] | Awaited<ReturnType<Info<Parameters, Result>["init"]>>,
  ): Info<Parameters, Result> {
    return {
      id,
      init: async (initCtx) => {
        const toolInfo = init instanceof Function ? await init(initCtx) : init
        const execute = toolInfo.execute
        toolInfo.execute = async (args, ctx) => {
          // 第1步：参数校验
          try {
            toolInfo.parameters.parse(args)
          } catch (error) {
            if (error instanceof z.ZodError && toolInfo.formatValidationError) {
              throw new Error(toolInfo.formatValidationError(error), { cause: error })
            }
            throw new Error(
              `The ${id} tool was called with invalid arguments: ${error}.\nPlease rewrite the input so it satisfies the expected schema.`,
              { cause: error },
            )
          }
          // 第2步：执行逻辑
          const result = await execute(args, ctx)
          // 第3步：自动截断
          // 使用 'truncated' in result.metadata 判断工具是否已处理截断
          if ("truncated" in result.metadata) {
            return result
          }
          // 简化的截断逻辑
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
}

/**
 * ------------------------------------------------------------
 * 1.3 创建模拟Context
 * ------------------------------------------------------------
 */

function createMockContext(overrides: Partial<Tool.Context> = {}): Tool.Context {
  return {
    sessionID: "session-demo-123",
    messageID: "message-demo-456",
    agent: "build",
    abort: new AbortController().signal,
    metadata: ({ title, metadata }) => {
      console.log(`  [UI回调] 标题: ${title}`)
    },
    ask: async ({ permission, patterns }) => {
      console.log(`  [权限] ${permission}: ${patterns.join(", ")}`)
    },
    ...overrides,
  }
}

console.log("✅ 核心类型定义完成")
console.log("")

// ============================================================================
// Part 2: 实现ReadTool简化版
// ============================================================================

console.log("═".repeat(60))
console.log("Part 2: 实现ReadTool简化版")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 2.1 ReadTool设计分析
 * ------------------------------------------------------------
 *
 * ReadTool的功能：
 *   1. 读取文件内容
 *   2. 支持分页读取（offset, limit）
 *   3. 自动截断过长内容
 *   4. 处理文件不存在的情况
 *
 * 参数设计：
 *   - filePath: 必需，文件路径
 *   - offset: 可选，起始行号
 *   - limit: 可选，读取行数
 *
 * 返回值设计：
 *   - title: 文件名
 *   - output: 格式化的文件内容
 *   - metadata: preview, truncated等
 */

console.log("📖 ReadTool设计分析：")
console.log("")
console.log("  功能：读取文件内容，支持分页和截断")
console.log("")
console.log("  参数：")
console.log("    filePath: string   - 必需，文件路径")
console.log("    offset?: number    - 可选，起始行号")
console.log("    limit?: number     - 可选，读取行数")
console.log("")
console.log("  返回：")
console.log("    title: string      - 文件名")
console.log("    output: string     - 格式化的文件内容")
console.log("    metadata: object   - preview, truncated等")
console.log("")

/**
 * ------------------------------------------------------------
 * 2.2 定义常量
 * ------------------------------------------------------------
 */

// 常量定义（与源码一致）
const DEFAULT_READ_LIMIT = 2000 // 默认读取行数
const MAX_LINE_LENGTH = 2000 // 单行最大长度
const MAX_BYTES = 50 * 1024 // 最大字节数（50KB）

console.log("📖 常量定义：")
console.log(`  DEFAULT_READ_LIMIT = ${DEFAULT_READ_LIMIT}`)
console.log(`  MAX_LINE_LENGTH = ${MAX_LINE_LENGTH}`)
console.log(`  MAX_BYTES = ${MAX_BYTES}`)
console.log("")

/**
 * ------------------------------------------------------------
 * 2.3 实现ReadTool
 * ------------------------------------------------------------
 */

console.log("🔧 实现ReadTool：")
console.log("")

// 使用Tool.define创建ReadTool
const ReadToolDemo = Tool.define("read", async () => ({
  description: "读取文件内容，支持分页读取",

  // 参数schema定义
  parameters: z.object({
    filePath: z.string().describe("要读取的文件路径"),
    offset: z.coerce.number().describe("起始行号（0-based）").optional(),
    limit: z.coerce.number().describe("读取行数，默认2000").optional(),
  }),

  // 执行逻辑
  async execute(params, ctx) {
    // ====== 第1步：处理路径 ======
    let filepath = params.filePath

    // 如果是相对路径，转换为绝对路径
    if (!path.isAbsolute(filepath)) {
      filepath = path.join(process.cwd(), filepath)
    }

    // 获取相对路径作为标题（更简洁）
    const title = path.relative(process.cwd(), filepath) || filepath

    // ====== 第2步：权限检查 ======
    // 实际代码会检查是否在项目目录外，这里简化处理
    console.log(`  [权限检查] 请求读取: ${filepath}`)
    await ctx.ask({
      permission: "read",
      patterns: [filepath],
      always: ["*"],
      metadata: {},
    })

    // ====== 第3步：检查文件是否存在 ======
    const file = Bun.file(filepath)
    if (!(await file.exists())) {
      // 尝试提供相似文件名建议（实际代码中的功能）
      const dir = path.dirname(filepath)
      const base = path.basename(filepath)

      // 检查目录是否存在
      if (fs.existsSync(dir)) {
        const dirEntries = fs.readdirSync(dir)
        const suggestions = dirEntries
          .filter(
            (entry) =>
              entry.toLowerCase().includes(base.toLowerCase()) || base.toLowerCase().includes(entry.toLowerCase()),
          )
          .map((entry) => path.join(dir, entry))
          .slice(0, 3)

        if (suggestions.length > 0) {
          throw new Error(`File not found: ${filepath}\n\nDid you mean one of these?\n${suggestions.join("\n")}`)
        }
      }

      throw new Error(`File not found: ${filepath}`)
    }

    // ====== 第4步：读取文件内容 ======
    const limit = params.limit ?? DEFAULT_READ_LIMIT
    const offset = params.offset || 0
    const text = await file.text()
    const lines = text.split("\n")

    // ====== 第5步：逐行处理，控制字节数 ======
    const raw: string[] = []
    let bytes = 0
    let truncatedByBytes = false

    for (let i = offset; i < Math.min(lines.length, offset + limit); i++) {
      // 截断过长的行
      const currentLine = lines[i] ?? ""
      const line =
        currentLine.length > MAX_LINE_LENGTH ? currentLine.substring(0, MAX_LINE_LENGTH) + "..." : currentLine

      // 计算字节大小
      const size = Buffer.byteLength(line, "utf-8") + (raw.length > 0 ? 1 : 0)

      // 检查是否超过最大字节数
      if (bytes + size > MAX_BYTES) {
        truncatedByBytes = true
        break
      }

      raw.push(line)
      bytes += size
    }

    // ====== 第6步：格式化输出 ======
    // 添加行号前缀
    const content = raw.map((line, index) => {
      return `${(index + offset + 1).toString().padStart(5, "0")}| ${line}`
    })

    // 构建输出
    let output = "<file>\n"
    output += content.join("\n")

    // 添加尾部提示
    const totalLines = lines.length
    const lastReadLine = offset + raw.length
    const hasMoreLines = totalLines > lastReadLine
    const truncated = hasMoreLines || truncatedByBytes

    if (truncatedByBytes) {
      output += `\n\n(Output truncated at ${MAX_BYTES} bytes. Use 'offset' parameter to read beyond line ${lastReadLine})`
    } else if (hasMoreLines) {
      output += `\n\n(File has more lines. Use 'offset' parameter to read beyond line ${lastReadLine})`
    } else {
      output += `\n\n(End of file - total ${totalLines} lines)`
    }
    output += "\n</file>"

    // ====== 第7步：返回结果 ======
    return {
      title,
      output,
      metadata: {
        preview: raw.slice(0, 20).join("\n"),
        truncated,
      },
    }
  },

  // 自定义验证错误消息
  formatValidationError(error: z.ZodError): string {
    const issues = error.issues.map((e) => `${e.path.join(".")}: ${e.message}`).join(", ")
    return `Invalid parameters for read tool: ${issues}`
  },
}))

console.log("✅ ReadTool定义完成")
console.log("")

// ============================================================================
// Part 3: 测试ReadTool（带断言验证）
// ============================================================================

console.log("═".repeat(60))
console.log("Part 3: 测试ReadTool（带断言验证）")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 简单测试断言工具
 * ------------------------------------------------------------
 */

function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.log(`  ❌ 断言失败: ${message}`)
    process.exit(1)
  }
  console.log(`  ✅ 断言通过: ${message}`)
}

/**
 * ------------------------------------------------------------
 * 3.1 创建测试文件
 * ------------------------------------------------------------
 */

console.log("🔧 创建测试文件：")
console.log("")

// 创建测试文件
const testFilePath = path.join(process.cwd(), "opencode_agent_learning", "lessons", "day2", "test-file.txt")
const testContent = Array.from({ length: 100 }, (_, i) => `这是第${i + 1}行内容，用于测试ReadTool的功能`).join("\n")

// 确保目录存在
const testDir = path.dirname(testFilePath)
if (!fs.existsSync(testDir)) {
  fs.mkdirSync(testDir, { recursive: true })
}

// 写入测试文件
await Bun.write(testFilePath, testContent)
console.log(`  ✅ 创建测试文件: ${testFilePath}`)
console.log("")

/**
 * ------------------------------------------------------------
 * 3.2 运行所有测试（顺序执行）
 * ------------------------------------------------------------
 */

async function runAllTests() {
  // 测试1：正常读取
  console.log("📝 测试1：正常读取")
  console.log("")

  const tool = await ReadToolDemo.init()
  const ctx = createMockContext()

  const result1 = await tool.execute(
    {
      filePath: testFilePath,
      offset: 0,
      limit: 10,
    },
    ctx,
  )

  console.log("  标题:", result1.title)
  console.log("  输出预览:")
  console.log("  " + result1.output.split("\n").slice(0, 5).join("\n  "))
  console.log("  ...")
  console.log("")

  assert(result1.title.includes("test-file.txt"), "标题应包含文件名")
  assert(result1.output.includes("第1行"), "输出应包含第1行内容")
  assert(result1.output.includes("<file>"), "输出应有<file>标签")
  console.log("  元数据:", JSON.stringify(result1.metadata))
  console.log("")

  // 测试2：分页读取
  console.log("📝 测试2：分页读取（offset=50, limit=10）")
  console.log("")

  const result2 = await tool.execute(
    {
      filePath: testFilePath,
      offset: 50,
      limit: 10,
    },
    ctx,
  )

  console.log("  输出预览:")
  console.log("  " + result2.output.split("\n").slice(0, 3).join("\n  "))
  console.log("  ...")
  console.log("")

  assert(result2.output.includes("第51行"), "offset=50时应从第51行开始")
  assert(result2.output.includes("00051|"), "行号格式应为00051|")

  // 测试3：文件不存在
  console.log("📝 测试3：文件不存在")
  console.log("")

  let errorThrown = false
  try {
    await tool.execute(
      {
        filePath: "/non/existent/file.txt",
      },
      ctx,
    )
  } catch (e: any) {
    errorThrown = true
    console.log("  ✅ 正确抛出错误:")
    console.log(`     ${e.message.split("\n")[0]}`)
  }
  console.log("")

  assert(errorThrown, "文件不存在应抛出错误")

  // 测试4：参数验证
  console.log("📝 测试4：参数验证")
  console.log("")

  let error1 = false
  try {
    await tool.execute({} as any, ctx)
  } catch (e: any) {
    error1 = true
    console.log("  ✅ 缺少filePath参数被捕获:")
    console.log(`     ${e.message.substring(0, 60)}...`)
  }
  console.log("")

  let error2 = false
  try {
    await tool.execute({ filePath: 123 } as any, ctx)
  } catch (e: any) {
    error2 = true
    console.log("  ✅ filePath类型错误被捕获:")
    console.log(`     ${e.message.substring(0, 60)}...`)
  }
  console.log("")

  assert(error1, "缺少filePath应抛出验证错误")
  assert(error2, "filePath类型错误应抛出验证错误")
}

// 顺序执行测试
await runAllTests()

/**
 * ------------------------------------------------------------
 * 3.6 清理测试文件
 * ------------------------------------------------------------
 */

// 清理测试文件
fs.unlinkSync(testFilePath)
console.log("✅ 清理测试文件")
console.log("")

// ============================================================================
// Part 4: 实现BashTool简化版
// ============================================================================

console.log("═".repeat(60))
console.log("Part 4: 实现BashTool简化版")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 4.1 BashTool设计分析
 * ------------------------------------------------------------
 */

console.log("📖 BashTool设计分析：")
console.log("")
console.log("  功能：执行shell命令")
console.log("")
console.log("  参数：")
console.log("    command: string     - 必需，要执行的命令")
console.log("    timeout?: number    - 可选，超时时间")
console.log("    workdir?: string    - 可选，工作目录")
console.log("")
console.log("  特点：")
console.log("    - 需要权限确认")
console.log("    - 需要处理超时")
console.log("    - 需要处理错误输出")
console.log("")

/**
 * ------------------------------------------------------------
 * 4.2 实现BashTool
 * ------------------------------------------------------------
 */

const BashToolDemo = Tool.define("bash", async () => ({
  description: "执行shell命令",

  parameters: z.object({
    command: z.string().describe("要执行的shell命令"),
    timeout: z.coerce.number().describe("超时时间（毫秒）").optional(),
    workdir: z.string().describe("工作目录").optional(),
  }),

  async execute(params, ctx) {
    const command = params.command
    const workdir = params.workdir ? path.resolve(params.workdir) : process.cwd()

    // 权限检查
    console.log(`  [权限检查] 执行命令: ${command}`)
    await ctx.ask({
      permission: "bash",
      patterns: [command],
      always: ["echo *", "ls *"],
      metadata: {},
    })

    // 执行命令
    const startTime = Date.now()

    try {
      // 跨平台命令执行
      // Windows: cmd /c "command"
      // Unix: sh -c "command"
      const isWindows = process.platform === "win32"
      const shell = isWindows ? "cmd" : "sh"
      const flag = isWindows ? "/c" : "-c"

      const result = Bun.spawnSync([shell, flag, command], {
        cwd: workdir,
        timeout: params.timeout ?? 120000,
      })

      const duration = Date.now() - startTime
      const stdout = result.stdout.toString()
      const stderr = result.stderr.toString()

      // 构建输出
      let output = `<bash>\n`
      output += `Command: ${command}\n`
      output += `Working Directory: ${workdir}\n`
      output += `Exit Code: ${result.exitCode}\n`
      output += `Duration: ${duration}ms\n`
      output += `\n--- stdout ---\n${stdout || "(empty)"}\n`

      if (stderr) {
        output += `\n--- stderr ---\n${stderr}\n`
      }

      output += `</bash>`

      return {
        title: command.substring(0, 50),
        output,
        metadata: {
          exitCode: result.exitCode,
          duration,
          truncated: false,
        },
      }
    } catch (e: any) {
      throw new Error(`Command execution failed: ${e.message}`)
    }
  },
}))

console.log("✅ BashTool定义完成")
console.log("")

/**
 * ------------------------------------------------------------
 * 4.3 测试BashTool
 * ------------------------------------------------------------
 */

console.log("📝 测试BashTool：")
console.log("")

async function testBashTool() {
  const tool = await BashToolDemo.init()
  const ctx = createMockContext()

  // 测试echo命令
  const result = await tool.execute(
    {
      command: "echo 'Hello from BashTool!'",
    },
    ctx,
  )

  console.log("  输出:")
  console.log("  " + result.output.split("\n").join("\n  "))
  console.log("")
  console.log("  元数据:", JSON.stringify(result.metadata))
  console.log("")
}

testBashTool()

// ============================================================================
// Part 5: 测试模式详解
// ============================================================================

console.log("═".repeat(60))
console.log("Part 5: 测试模式详解")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 5.1 为什么需要测试模式？
 * ------------------------------------------------------------
 */

console.log("📖 测试模式的意义：")
console.log("")
console.log("  问题：Tool执行需要Context，测试时如何模拟？")
console.log("")
console.log("  解决方案：")
console.log("    1. 创建模拟Context（mockContext）")
console.log("    2. 使用临时目录隔离测试")
console.log("    3. 依赖注入控制环境")
console.log("")

/**
 * ------------------------------------------------------------
 * 5.2 模拟Context模式
 * ------------------------------------------------------------
 */

console.log("🔧 模拟Context模式：")
console.log("")

// 更完整的模拟Context工厂
function createTestContext(
  options: {
    sessionID?: string
    agent?: string
    onMetadata?: (data: any) => void
    onAsk?: (data: any) => Promise<void>
  } = {},
): Tool.Context {
  return {
    sessionID: options.sessionID ?? "test-session",
    messageID: "test-message",
    agent: options.agent ?? "build",
    abort: new AbortController().signal,
    metadata: (input) => {
      if (options.onMetadata) {
        options.onMetadata(input)
      }
    },
    ask: async (input) => {
      if (options.onAsk) {
        await options.onAsk(input)
      }
    },
  }
}

console.log("  function createTestContext(options = {}) {")
console.log("    return {")
console.log("      sessionID: options.sessionID ?? 'test-session',")
console.log("      agent: options.agent ?? 'build',")
console.log("      // ... 其他字段")
console.log("    }")
console.log("  }")
console.log("")

/**
 * ------------------------------------------------------------
 * 5.3 临时目录模式
 * ------------------------------------------------------------
 */

console.log("🔧 临时目录模式：")
console.log("")

// 创建临时目录的辅助函数
async function withTempDir(fn: (tmpDir: string) => Promise<void>): Promise<void> {
  // 创建临时目录
  const tmpDir = fs.mkdtempSync(path.join(process.cwd(), "tmp-test-"))

  try {
    await fn(tmpDir)
  } finally {
    // 清理临时目录
    fs.rmSync(tmpDir, { recursive: true, force: true })
    console.log(`  [清理] 删除临时目录: ${tmpDir}`)
  }
}

console.log("  async function withTempDir(fn) {")
console.log("    const tmpDir = fs.mkdtempSync('tmp-test-')")
console.log("    try {")
console.log("      await fn(tmpDir)")
console.log("    } finally {")
console.log("      fs.rmSync(tmpDir, { recursive: true })")
console.log("    }")
console.log("  }")
console.log("")

// 演示使用
console.log("📝 使用示例：")
console.log("")

async function demoTempDir() {
  await withTempDir(async (tmpDir) => {
    // 在临时目录中创建文件
    const testFile = path.join(tmpDir, "test.txt")
    await Bun.write(testFile, "Hello, Temp!")

    // 使用ReadTool读取
    const tool = await ReadToolDemo.init()
    const ctx = createTestContext()

    const result = await tool.execute({ filePath: testFile }, ctx)
    console.log(`  临时文件内容: ${result.output.split("\n")[1]}`)
  })
}

demoTempDir()

console.log("")

/**
 * ------------------------------------------------------------
 * 5.4 测试覆盖要点
 * ------------------------------------------------------------
 */

console.log("📖 测试覆盖要点：")
console.log("")

const testCases = [
  { category: "正常流程", cases: ["正常读取", "分页读取", "边界条件"] },
  { category: "错误处理", cases: ["文件不存在", "权限不足", "参数无效"] },
  { category: "边界条件", cases: ["空文件", "超大文件", "特殊字符"] },
  { category: "性能", cases: ["大文件截断", "超时处理"] },
]

console.log("┌─────────────────┬────────────────────────────────────────┐")
console.log("│ 分类            │ 测试用例                               │")
console.log("├─────────────────┼────────────────────────────────────────┤")

for (const item of testCases) {
  const category = item.category.padEnd(15)
  const cases = item.cases.join(", ").padEnd(38)
  console.log(`│ ${category}│ ${cases}│`)
}

console.log("└─────────────────┴────────────────────────────────────────┘")
console.log("")

// ============================================================================
// Part 6: 代码规范实践
// ============================================================================

console.log("═".repeat(60))
console.log("Part 6: 代码规范实践")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 6.1 规范在ReadTool中的应用
 * ------------------------------------------------------------
 */

console.log("📖 ReadTool中的代码规范应用：")
console.log("")

console.log("  1. 避免不必要解构：")
console.log("")
console.log("     ❌ 不推荐：")
console.log("     const { filePath, offset, limit } = params")
console.log("     if (!filePath) ...")
console.log("")
console.log("     ✅ 推荐：")
console.log("     if (!params.filePath) ...")
console.log("     const limit = params.limit ?? DEFAULT_READ_LIMIT")
console.log("")

console.log("  2. 提前返回（无else）：")
console.log("")
console.log("     ❌ 不推荐：")
console.log("     if (file.exists()) {")
console.log("       return readContent()")
console.log("     } else {")
console.log("       throw new Error('File not found')")
console.log("     }")
console.log("")
console.log("     ✅ 推荐：")
console.log("     if (!(await file.exists())) {")
console.log("       throw new Error('File not found')")
console.log("     }")
console.log("     return readContent()")
console.log("")

console.log("  3. const优于let：")
console.log("")
console.log("     ✅ 推荐用法：")
console.log("     const limit = params.limit ?? DEFAULT_READ_LIMIT")
console.log("     const offset = params.offset || 0")
console.log("     const lines = text.split('\\n')")
console.log("")
console.log("     // 只有累加时用let")
console.log("     let bytes = 0")
console.log("     for (const line of lines) {")
console.log("       bytes += line.length")
console.log("     }")
console.log("")

console.log("  4. 短变量名：")
console.log("")
console.log("     ✅ 推荐：")
console.log("     const file = Bun.file(filepath)")
console.log("     const ext = path.extname(filepath)")
console.log("     const raw: string[] = []")
console.log("")

// ============================================================================
// Part 7: 总结与UML图
// ============================================================================

console.log("\n")
console.log("═".repeat(60))
console.log("Part 7: 总结与UML图")
console.log("═".repeat(60))
console.log("")

function showSummaryUML(): void {
  console.log("📊 Tool实现流程图：")
  console.log("")

  console.log(`
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        Tool实现流程图                                            │
└─────────────────────────────────────────────────────────────────────────────────┘

    定义Tool
        │
        ▼
    ┌───────────────────────────────────────────────────┐
    │  Tool.define("tool-name", {                       │
    │    description: "...",                            │
    │    parameters: z.object({...}),                   │
    │    execute: async (params, ctx) => { ... }        │
    │  })                                               │
    └─────────────────────┬─────────────────────────────┘
                          │
                          ▼
    ┌───────────────────────────────────────────────────┐
    │              Agent调用流程                         │
    │                                                   │
    │  1. Agent决策：决定调用哪个Tool                   │
    │              ↓                                    │
    │  2. Tool.define增强：                             │
    │     - Zod验证参数                                 │
    │     - 执行原始逻辑                                │
    │     - 自动截断输出                                │
    │              ↓                                    │
    │  3. 返回结果给Agent                               │
    └───────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────┐
│                        ReadTool执行时序图                                        │
└─────────────────────────────────────────────────────────────────────────────────┘

    Agent          Tool.define          execute          文件系统
      │                 │                  │                │
      │ 调用read工具    │                  │                │
      │────────────────>│                  │                │
      │                 │                  │                │
      │                 │ Zod验证参数      │                │
      │                 │────────────────>│                │
      │                 │                  │                │
      │                 │                  │ 检查文件存在   │
      │                 │                  │───────────────>│
      │                 │                  │                │
      │                 │                  │<───────────────│
      │                 │                  │  exists: true  │
      │                 │                  │                │
      │                 │                  │ 读取文件内容   │
      │                 │                  │───────────────>│
      │                 │                  │                │
      │                 │                  │<───────────────│
      │                 │                  │  file content  │
      │                 │                  │                │
      │                 │                  │ 格式化输出     │
      │                 │                  │──────┐         │
      │                 │                  │      │         │
      │                 │                  │<─────┘         │
      │                 │                  │                │
      │                 │ 返回结果（含截断）│                │
      │                 │<────────────────│                │
      │                 │                  │                │
      │ 工具执行结果    │                  │                │
      │<────────────────│                  │                │
      │                 │                  │                │

┌─────────────────────────────────────────────────────────────────────────────────┐
│                        Tool测试模式流程图                                        │
└─────────────────────────────────────────────────────────────────────────────────┘

    测试代码
        │
        ▼
    ┌───────────────────────────────────────────────────┐
    │  1. 创建模拟Context                                │
    │     createTestContext({                           │
    │       sessionID: 'test-session',                  │
    │       agent: 'build',                             │
    │       onMetadata: (data) => { ... },              │
    │       onAsk: async (data) => { ... }              │
    │     })                                            │
    └─────────────────────┬─────────────────────────────┘
                          │
                          ▼
    ┌───────────────────────────────────────────────────┐
    │  2. 创建临时测试环境                               │
    │     await withTempDir(async (tmpDir) => {         │
    │       // 创建测试文件                             │
    │       // 执行测试                                 │
    │       // 验证结果                                 │
    │     })  // 自动清理                               │
    └─────────────────────┬─────────────────────────────┘
                          │
                          ▼
    ┌───────────────────────────────────────────────────┐
    │  3. 执行测试用例                                   │
    │     const tool = await Tool.init()                │
    │     const result = await tool.execute(...)        │
    │     expect(result.output).toContain(...)          │
    └───────────────────────────────────────────────────┘
`)

  console.log("💡 核心要点总结：")
  console.log("")
  console.log("  ✅ Tool.define：工厂函数，自动增强工具")
  console.log("  ✅ 参数验证：Zod schema + 自动校验")
  console.log("  ✅ 输出截断：防止token超限")
  console.log("  ✅ 测试模式：模拟Context + 临时目录")
  console.log("  ✅ 代码规范：解构避免、提前返回、const优先、短变量名")
  console.log("")
}

showSummaryUML()

// ============================================================================
// Part 8: 深入讨论
// ============================================================================

console.log("\n")
console.log("═".repeat(60))
console.log("Part 8: 深入讨论")
console.log("═".repeat(60))
console.log("")

function showDiscussion(): void {
  console.log("🤔 苏格拉底式讨论（递进式思考）：")
  console.log("")

  console.log("问题1: 为什么ReadTool要设置MAX_BYTES限制？")
  console.log("")
  console.log("  递进追问：")
  console.log("  → 假设你读取了一个10MB的文件，直接返回给LLM...")
  console.log("  → 第1问：LLM的context window有多大？（提示：通常几十万token）")
  console.log("  → 第2问：10MB文本大约多少token？会占多少context？")
  console.log('  → 第3问：如果context被占满，Agent还能"思考"吗？')
  console.log("  → 第4问：分页读取如何解决这个矛盾？")
  console.log("")

  console.log("问题2: 如果Agent传入错误的文件路径，应该如何处理？")
  console.log("")
  console.log("  递进追问：")
  console.log('  → 假设Agent传入 "/src/indx.ts" 而不是 "/src/index.ts"...')
  console.log('  → 第1问：直接返回"File not found"，Agent能自己修正吗？')
  console.log("  → 第2问：如果返回相似文件名建议，会有什么帮助？")
  console.log("  → 第3问：这体现了什么设计原则？（提示：宽容输入，严格输出）")
  console.log("")

  console.log("问题3: Tool的权限检查应该在什么时机进行？")
  console.log("")
  console.log("  递进追问：")
  console.log("  → 第1问：如果在execute内部检查，用户看到了什么？")
  console.log("  → 第2问：如果在Tool.define外部检查，如何实现？")
  console.log('  → 第3问："always"权限列表有什么作用？（提示：安全命令自动通过）')
  console.log("  → 第4问：如何平衡安全性和用户体验？")
  console.log("")

  console.log("问题4: 如何设计一个可扩展的Tool系统？")
  console.log("")
  console.log("  递进追问：")
  console.log("  → 假设你想添加一个新的MCP工具...")
  console.log("  → 第1问：需要修改哪些现有代码？")
  console.log("  → 第2问：Tool.Info接口如何保证兼容性？")
  console.log('  → 第3问：如何实现"插件式"架构？（提示：Tool注册表）')
  console.log("  → 第4问：版本管理如何处理？（提示：Tool版本 vs 系统版本）")
  console.log("")
}

showDiscussion()

// ============================================================================
// Part 9: 实践任务
// ============================================================================

console.log("═".repeat(60))
console.log("Part 9: 实践任务")
console.log("═".repeat(60))
console.log("")

console.log("📝 实践任务：实现一个WriteTool")
console.log("")
console.log("  功能要求：")
console.log("    1. 接受filePath和content参数")
console.log("    2. 将content写入指定文件")
console.log("    3. 如果目录不存在，自动创建")
console.log("    4. 需要权限确认")
console.log("")
console.log("  参数设计：")
console.log("    filePath: string   - 文件路径")
console.log("    content: string    - 文件内容")
console.log("    append?: boolean   - 是否追加模式（可选）")
console.log("")
console.log("  提示：")
console.log("    - 使用Bun.write()写入文件")
console.log("    - 使用fs.mkdirSync()创建目录")
console.log("    - 参考ReadTool的实现模式")
console.log("")

console.log("─".repeat(60))
console.log("📋 参考框架（请补全TODO部分）：")
console.log("─".repeat(60))
console.log("")

const WriteToolReference = `
const WriteToolDemo = Tool.define("write", async () => ({
  description: "写入文件内容",

  parameters: z.object({
    filePath: z.string().describe("文件路径"),
    content: z.string().describe("文件内容"),
    // TODO: 添加append可选参数
  }),

  async execute(params, ctx) {
    const filepath = params.filePath

    // TODO: 1. 权限检查（参考ReadTool）

    // TODO: 2. 确保目录存在
    // 提示: fs.mkdirSync(path.dirname(filepath), { recursive: true })

    // TODO: 3. 写入文件
    // 提示: await Bun.write(filepath, params.content)

    // TODO: 4. 返回结果
    return {
      title: path.basename(filepath),
      output: \`写入成功: \${filepath}\`,
      metadata: { truncated: false, bytes: params.content.length },
    }
  },
}))
`

console.log(WriteToolReference)

console.log("─".repeat(60))
console.log("🎯 验证方法：")
console.log("─".repeat(60))
console.log("")
console.log("  完成后运行以下代码验证：")
console.log("")
console.log("  const tool = await WriteToolDemo.init()")
console.log("  const result = await tool.execute({")
console.log("    filePath: 'test-write.txt',")
console.log("    content: 'Hello, WriteTool!'")
console.log("  }, createMockContext())")
console.log("  assert(result.output.includes('成功'), '应写入成功')")
console.log("")

console.log("\n" + "=".repeat(60))
console.log("✅ Day 2 全部学习完成！")
console.log("   下一步: 阅读源码 packages/opencode/src/tool/*.ts")
console.log("=".repeat(60))
