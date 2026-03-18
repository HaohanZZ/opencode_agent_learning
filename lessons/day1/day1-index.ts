// ============================================================================
// Day 1 学习路径索引
// TypeScript + Bun 快速入门 - 从 Python 转向 TypeScript
// ============================================================================

console.log(`
╔══════════════════════════════════════════════════════════════════════════════╗
║                        Day 1: TypeScript + Bun 快速入门                       ║
║                        从 Python 转向 TypeScript 的核心概念                   ║
╚══════════════════════════════════════════════════════════════════════════════╝
`)

// ============================================================================
// 学习路径说明
// ============================================================================
//
// 请按以下顺序学习各部分内容：
//
// ┌─────────────────────────────────────────────────────────────────────────┐
// │  序号  │  文件              │  内容                    │  建议时间    │
// ├─────────────────────────────────────────────────────────────────────────┤
// │  Part 0 │  day1-ts-basics   │  环境准备                │  15 分钟     │
// │  Part 1 │  day1-ts-basics   │  TypeScript 类型系统     │  45 分钟     │
// │  Part 2 │  day1-ts-basics   │  异步编程                │  30 分钟     │
// │  Part 3 │  day1-ts-basics   │  模块系统                │  20 分钟     │
// │  Part 4 │  day1-ts-basics   │  Bun 内置 API            │  30 分钟     │
// │  Part 5 │  day1-ts-basics   │  实战综合                │  40 分钟     │
// │  Part 6 │  day1-ts-basics   │  项目启动实践            │  20 分钟     │
// │  Part 7 │  day1-ts-basics   │  总结与 UML 图           │  30 分钟     │
// │  Part 8 │  day1-ts-basics   │  深入讨论                │  30 分钟     │
// └─────────────────────────────────────────────────────────────────────────┘
//

// ============================================================================
// 核心知识图谱
// ============================================================================
console.log(`
╔══════════════════════════════════════════════════════════════════════════════╗
║                              核心知识图谱                                      ║
╚══════════════════════════════════════════════════════════════════════════════╝

                              ┌─────────────────┐
                              │   TypeScript   │
                              │   类型系统     │
                              └────────┬────────┘
                                       │
           ┌───────────────────────────┼───────────────────────────┐
           │                           │                           │
           ▼                           ▼                           ▼
    ┌──────────────┐          ┌──────────────┐          ┌──────────────┐
    │  基本类型    │          │  复合类型    │          │  高级类型    │
    │  string      │          │  interface   │          │  泛型 <T>    │
    │  number      │          │  type        │          │  联合 |      │
    │  boolean     │          │  数组 []     │          │  交叉 &      │
    │  null/undef  │          │  元组 [,]    │          │  类型守卫    │
    └──────────────┘          └──────────────┘          └──────────────┘
                                       │
                                       ▼
                              ┌─────────────────┐
                              │     Bun 运行时   │
                              └────────┬────────┘
                                       │
           ┌───────────────────────────┼───────────────────────────┐
           │                           │                           │
           ▼                           ▼                           ▼
    ┌──────────────┐          ┌──────────────┐          ┌──────────────┐
    │  Bun.file()  │          │  Bun.serve() │          │  Bun.spawn() │
    │  文件操作    │          │  HTTP 服务   │          │  子进程      │
    └──────────────┘          └──────────────┘          └──────────────┘
                                       │
                                       ▼
                              ┌─────────────────┐
                              │   异步编程     │
                              │   Promise      │
                              │   async/await  │
                              └────────┬────────┘
                                       │
           ┌───────────────────────────┼───────────────────────────┐
           │                           │                           │
           ▼                           ▼                           ▼
    ┌──────────────┐          ┌──────────────┐          ┌──────────────┐
    │ Promise.all  │          │ Promise.race │          │ async/await  │
    │  并发执行    │          │  竞争执行    │          │  语法糖      │
    └──────────────┘          └──────────────┘          └──────────────┘
                                       │
                                       ▼
                              ┌─────────────────┐
                              │   实战模式     │
                              └────────┬────────┘
                                       │
           ┌───────────────────────────┼───────────────────────────┐
           │                           │                           │
           ▼                           ▼                           ▼
    ┌──────────────┐          ┌──────────────┐          ┌──────────────┐
    │ Result<T,E>  │          │    Zod       │          │  ESM 模块   │
    │  错误处理    │          │  运行时验证  │          │  导入导出   │
    └──────────────┘          └──────────────┘          └──────────────┘

`)

// ============================================================================
// 文件列表
// ============================================================================

console.log("📁 文件列表:")
console.log("")

const files = [
  { name: "day1-index.ts", desc: "学习路径索引（本文件）", time: "5 分钟" },
  { name: "day1-ts-basics.ts", desc: "TypeScript + Bun 核心概念", time: "4 小时" },
]

console.log("┌────────────────────────┬────────────────────────────────────┬──────────┐")
console.log("│ 文件名                 │ 描述                               │ 建议时间 │")
console.log("├────────────────────────┼────────────────────────────────────┼──────────┤")

for (const file of files) {
  const name = file.name.padEnd(22)
  const desc = file.desc.padEnd(34)
  const time = file.time.padEnd(8)
  console.log(`│ ${name}│ ${desc}│ ${time}│`)
}

console.log("└────────────────────────┴────────────────────────────────────┴──────────┘")
console.log("")

// ============================================================================
// 学习时间建议
// ============================================================================

console.log("⏰ 学习时间建议:")
console.log("")

const schedule = [
  {
    period: "上午 (9:00-12:00)",
    topics: ["Part 0: 环境准备", "Part 1: TypeScript 类型系统", "Part 2: 异步编程", "Part 3: 模块系统"],
  },
  { period: "下午 (14:00-17:00)", topics: ["Part 4: Bun 内置 API", "Part 5: 实战综合", "Part 6: 项目启动实践"] },
  { period: "晚上 (19:00-21:00)", topics: ["Part 7: 总结与 UML 图", "Part 8: 深入讨论", "复习与笔记整理"] },
]

for (const block of schedule) {
  console.log(`📌 ${block.period}`)
  for (const topic of block.topics) {
    console.log(`   • ${topic}`)
  }
  console.log("")
}

// ============================================================================
// 与源码对照指南
// ============================================================================

console.log("📖 与 OpenCode 源码对照指南:")
console.log("")

const sourceMap = [
  { concept: "interface / type 定义", file: "packages/opencode/src/session/message.ts", line: "消息类型定义" },
  { concept: "泛型函数", file: "packages/opencode/src/tool/tool.ts", line: "Tool<TInput, TOutput>" },
  { concept: "Zod Schema 验证", file: "packages/opencode/src/tool/read.ts", line: "ReadTool 定义" },
  { concept: "Result 类型模式", file: "packages/util/src/result.ts", line: "Result<T, E>" },
  { concept: "async/await", file: "packages/opencode/src/session/llm.ts", line: "LLM 调用" },
  { concept: "Promise 并发", file: "packages/opencode/src/tool/bash.ts", line: "命令执行" },
  { concept: "Bun.file()", file: "packages/opencode/src/tool/read.ts", line: "文件读取" },
  { concept: "Bun.serve()", file: "packages/opencode/src/provider/", line: "Provider 实现" },
]

console.log("┌──────────────────────────┬───────────────────────────────────────┬────────────────┐")
console.log("│ 概念                     │ 源码文件                              │ 说明           │")
console.log("├──────────────────────────┼───────────────────────────────────────┼────────────────┤")

for (const item of sourceMap) {
  const concept = item.concept.padEnd(24)
  const file = item.file.padEnd(37)
  const line = item.line.padEnd(14)
  console.log(`│ ${concept}│ ${file}│ ${line}│`)
}

console.log("└──────────────────────────┴───────────────────────────────────────┴────────────────┘")
console.log("")

// ============================================================================
// Python vs TypeScript 对照表
// ============================================================================

console.log("🐍 Python ↔ TypeScript 对照表:")
console.log("")

const comparisons = [
  { python: "str", typescript: "string", note: "字符串类型" },
  { python: "int / float", typescript: "number", note: "数字类型" },
  { python: "bool", typescript: "boolean", note: "布尔类型" },
  { python: "list[T]", typescript: "T[]", note: "数组类型" },
  { python: "dict[K, V]", typescript: "Record<K, V>", note: "字典类型" },
  { python: "tuple[T, U]", typescript: "[T, U]", note: "元组类型" },
  { python: "Optional[T]", typescript: "T | undefined", note: "可选类型" },
  { python: "Union[A, B]", typescript: "A | B", note: "联合类型" },
  { python: "TypeVar('T')", typescript: "<T>", note: "泛型类型变量" },
  { python: "dataclass", typescript: "interface / type", note: "数据结构定义" },
  { python: "asyncio.Future", typescript: "Promise<T>", note: "异步结果" },
  { python: "async/await", typescript: "async/await", note: "异步语法" },
  { python: "asyncio.gather()", typescript: "Promise.all()", note: "并发执行" },
  { python: "pydantic", typescript: "zod", note: "运行时验证" },
]

console.log("┌──────────────────────┬──────────────────────┬────────────────────┐")
console.log("│ Python               │ TypeScript           │ 说明               │")
console.log("├──────────────────────┼──────────────────────┼────────────────────┤")

for (const comp of comparisons) {
  const py = comp.python.padEnd(20)
  const ts = comp.typescript.padEnd(20)
  const note = comp.note.padEnd(18)
  console.log(`│ ${py}│ ${ts}│ ${note}│`)
}

console.log("└──────────────────────┴──────────────────────┴────────────────────┘")
console.log("")

// ============================================================================
// 快速开始
// ============================================================================

console.log("🚀 快速开始:")
console.log("")
console.log("  1. 确保已安装 Bun:")
console.log('     Windows: powershell -c "irm bun.sh/install.ps1 | iex"')
console.log("     macOS/Linux: curl -fsSL https://bun.sh/install | bash")
console.log("")
console.log("  2. 验证安装:")
console.log("     bun --version")
console.log("")
console.log("  3. 安装项目依赖:")
console.log("     cd D:\\opencode\\opencode")
console.log("     bun install")
console.log("")
console.log("  4. 运行学习文件:")
console.log("     bun opencode_agent_learning/lessons/day1/day1-ts-basics.ts")
console.log("")
console.log("  5. 启动开发模式:")
console.log("     bun dev")
console.log("")

// ============================================================================
// 学习建议
// ============================================================================

console.log("💡 学习建议:")
console.log("")
console.log("  • 每个练习都有 TODO 标记，尝试自己完成")
console.log("  • 遇到不懂的概念，对照 Python 语法理解")
console.log("  • 运行代码看输出，加深理解")
console.log("  • 结合 OpenCode 源码，看实际应用场景")
console.log("  • 完成后整理笔记到 notes/day1-ts-bun.md")
console.log("")

console.log("═".repeat(80))
console.log("准备好开始学习了吗？运行: bun opencode_agent_learning/lessons/day1/day1-ts-basics.ts")
console.log("═".repeat(80))
