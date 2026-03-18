/**
 * ============================================================
 * Day 2-A: Monorepo架构与代码规范
 * ============================================================
 *
 * 运行方式: bun opencode_agent_learning/lessons/day2/day2-a-monorepo.ts
 *
 * 本节目标：
 *   1. 理解Monorepo架构
 *   2. 掌握Workspaces机制
 *   3. 理解Catalog依赖共享
 *   4. 熟悉项目代码规范
 *
 * ============================================================
 */

import * as fs from "fs"
import * as path from "path"

console.log(`
╔══════════════════════════════════════════════════════════════════════════════╗
║                    Day 2-A: Monorepo架构与代码规范                            ║
╚══════════════════════════════════════════════════════════════════════════════╝
`)

// ============================================================================
// Part 1: 什么是Monorepo？
// ============================================================================

console.log("═".repeat(60))
console.log("Part 1: 什么是Monorepo？")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 1.1 Monorepo的定义
 * ------------------------------------------------------------
 *
 * Monorepo = Mono（单一）+ Repository（仓库）
 *
 * 核心思想：把多个相关项目放在一个git仓库里统一管理
 *
 * 对比传统多仓库模式：
 *
 *   传统多仓库模式（每个项目一个仓库）：
 *   ├── frontend-repo/      ← 前端项目（独立仓库）
 *   ├── backend-repo/       ← 后端项目（独立仓库）
 *   └── shared-lib-repo/    ← 共享库（独立仓库）
 *
 *   Monorepo模式（本项目）：
 *   opencode/               ← 一个git仓库
 *   ├── packages/
 *   │   ├── opencode/       ← 主CLI应用
 *   │   ├── util/           ← 共享工具库
 *   │   ├── sdk/js/         ← JavaScript SDK
 *   │   └── ui/             ← UI组件库
 *   └── package.json        ← 根配置
 */

console.log("📖 Monorepo定义：")
console.log("")
console.log("  Monorepo = 把多个相关项目放在一个仓库里管理")
console.log("")
console.log("  为什么使用Monorepo？")
console.log("  ✅ 统一依赖版本，避免版本冲突")
console.log("  ✅ 代码共享方便，不需要发布npm包")
console.log("  ✅ 重构更容易，一次修改多个包")
console.log("  ✅ CI/CD统一管理")
console.log("")

/**
 * ------------------------------------------------------------
 * 1.2 OpenCode项目结构
 * ------------------------------------------------------------
 */

console.log("📁 OpenCode项目结构：")
console.log("")

const projectStructure = `
opencode/                        ← 根目录（一个git仓库）
├── packages/                    ← 所有子包
│   ├── opencode/                ← 主CLI应用（核心！）
│   │   ├── src/
│   │   │   ├── tool/            ← 工具系统
│   │   │   ├── session/         ← 会话管理
│   │   │   ├── provider/        ← AI模型提供者
│   │   │   ├── agent/           ← Agent定义
│   │   │   └── cli/             ← 命令行入口
│   │   └── package.json
│   │
│   ├── util/                    ← 共享工具库
│   │   ├── src/
│   │   │   ├── result.ts        ← Result类型
│   │   │   ├── error.ts         ← 错误处理
│   │   │   └── ...
│   │   └── package.json
│   │
│   ├── sdk/js/                  ← JavaScript SDK
│   │   └── package.json
│   │
│   ├── ui/                      ← SolidJS UI组件库
│   │   └── package.json
│   │
│   └── web/                     ← Astro文档站点
│       └── package.json
│
├── package.json                 ← 根配置（workspaces定义）
├── turbo.json                   ← Turbo构建配置
├── AGENTS.md                    ← Agent开发指南
└── STYLE_GUIDE.md               ← 编码风格指南
`

console.log(projectStructure)

// ============================================================================
// Part 2: Workspaces机制
// ============================================================================

console.log("═".repeat(60))
console.log("Part 2: Workspaces机制")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 2.1 Workspaces的作用
 * ------------------------------------------------------------
 *
 * 问题：多个包之间如何相互引用？
 *
 * 传统方式：
 *   1. 发布shared-lib到npm
 *   2. 在其他项目中npm install shared-lib
 *   3. 更新时重新发布，重新安装
 *
 * Workspaces方式：
 *   1. 所有包在同一仓库
 *   2. 直接引用，无需发布
 *   3. 修改立即生效
 */

console.log("📖 Workspaces原理：")
console.log("")
console.log("  传统方式：发布 → 安装 → 使用（慢，复杂）")
console.log("  Workspaces：直接引用（快，简单）")
console.log("")

/**
 * ------------------------------------------------------------
 * 2.2 Workspaces配置
 * ------------------------------------------------------------
 *
 * 根package.json中的workspaces配置：
 *
 * {
 *   "workspaces": {
 *     "packages": [
 *       "packages/*",           ← 匹配packages/下的所有目录
 *       "packages/console/*",   ← 匹配packages/console/下的所有目录
 *       "packages/sdk/js"       ← 直接指定目录
 *     ]
 *   }
 * }
 */

console.log("📝 Workspaces配置示例：")
console.log("")

const workspaceConfig = `
// package.json（根目录）
{
  "workspaces": {
    "packages": [
      "packages/*",           // 匹配packages/opencode, packages/util, ...
      "packages/console/*",   // 匹配packages/console下的所有子目录
      "packages/sdk/js"       // 直接指定
    ]
  }
}
`

console.log(workspaceConfig)

/**
 * ------------------------------------------------------------
 * 2.3 包之间引用方式
 * ------------------------------------------------------------
 *
 * 子包的package.json中使用workspace引用：
 *
 * {
 *   "dependencies": {
 *     "@opencode-ai/util": "workspace:*"  ← 使用本地workspace中的版本
 *   }
 * }
 *
 * "workspace:*"的含义：
 *   - 使用当前workspace里定义的版本
 *   - 不是从npm下载
 *   - 版本保持一致
 */

console.log("📝 包之间引用方式：")
console.log("")

const dependencyExample = `
// packages/opencode/package.json
{
  "name": "@opencode-ai/opencode",
  "dependencies": {
    "@opencode-ai/util": "workspace:*",    // 本地引用
    "@opencode-ai/sdk": "workspace:*"      // 本地引用
  }
}

// packages/util/package.json
{
  "name": "@opencode-ai/util",
  "version": "1.0.0"
}
`

console.log(dependencyExample)

/**
 * ------------------------------------------------------------
 * 2.4 模拟Workspaces行为
 * ------------------------------------------------------------
 */

// 模拟workspaces解析过程
function simulateWorkspaceResolution(): void {
  console.log("🔧 Workspaces解析过程：")
  console.log("")

  // 模拟的包信息
  const packages = [
    { name: "@opencode-ai/opencode", path: "packages/opencode", deps: ["@opencode-ai/util"] },
    { name: "@opencode-ai/util", path: "packages/util", deps: [] },
    { name: "@opencode-ai/sdk", path: "packages/sdk/js", deps: [] },
  ]

  console.log("  运行 'bun install' 时：")
  console.log("")

  for (const pkg of packages) {
    console.log(`  📦 ${pkg.name}`)
    console.log(`     路径: ${pkg.path}`)
    if (pkg.deps.length > 0) {
      console.log(`     本地依赖: ${pkg.deps.join(", ")}`)
    }
    console.log("")
  }

  console.log("  Bun会创建符号链接，让包之间可以直接import")
  console.log("")
}

simulateWorkspaceResolution()

// ============================================================================
// Part 3: Catalog机制
// ============================================================================

console.log("═".repeat(60))
console.log("Part 3: Catalog机制")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 3.1 Catalog解决的问题
 * ------------------------------------------------------------
 *
 * 问题：多个包都依赖typescript，如果版本不一致怎么办？
 *
 * 包A: typescript@5.0.0
 * 包B: typescript@5.2.0
 * 包C: typescript@4.9.0
 *
 * 后果：
 *   - 版本冲突
 *   - 行为不一致
 *   - 升级麻烦（需要改多个地方）
 *
 * 解决：Bun的Catalog特性
 */

console.log("📖 Catalog解决的问题：")
console.log("")
console.log("  问题：多个包依赖同一库，版本不一致 → 冲突")
console.log("  解决：Catalog统一管理版本")
console.log("")

/**
 * ------------------------------------------------------------
 * 3.2 Catalog配置
 * ------------------------------------------------------------
 *
 * 根package.json中的catalog配置：
 *
 * {
 *   "workspaces": {
 *     "catalog": {
 *       "typescript": "5.8.2",
 *       "zod": "3.x.x",
 *       "@ai-sdk/anthropic": "^1.0.0"
 *     }
 *   }
 * }
 *
 * 子包中使用catalog:
 *
 * {
 *   "dependencies": {
 *     "typescript": "catalog:",    ← 自动使用catalog中的版本
 *     "zod": "catalog:"
 *   }
 * }
 */

console.log("📝 Catalog配置示例：")
console.log("")

const catalogConfig = `
// package.json（根目录）
{
  "workspaces": {
    "catalog": {
      "typescript": "5.8.2",
      "zod": "3.x.x"
    }
  }
}

// packages/opencode/package.json
{
  "dependencies": {
    "typescript": "catalog:",    // 自动使用 5.8.2
    "zod": "catalog:"            // 自动使用 3.x.x
  }
}

// packages/util/package.json
{
  "dependencies": {
    "typescript": "catalog:",    // 同样使用 5.8.2
    "zod": "catalog:"            // 同样使用 3.x.x
  }
}
`

console.log(catalogConfig)

console.log("✅ Catalog的好处：")
console.log("   升级依赖只需改一处，所有包自动同步！")
console.log("")

// ============================================================================
// Part 4: Turbo构建系统
// ============================================================================

console.log("═".repeat(60))
console.log("Part 4: Turbo构建系统")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 4.1 Turbo的作用
 * ------------------------------------------------------------
 *
 * 问题：多个包需要构建，如何高效执行？
 *
 * 朴素方式：逐个进入目录执行构建
 *   cd packages/util && bun build
 *   cd packages/opencode && bun build
 *   ...
 *
 * Turbo方式：
 *   1. 并行执行独立任务
 *   2. 缓存构建结果
 *   3. 智能依赖排序
 */

console.log("📖 Turbo的作用：")
console.log("")
console.log("  传统方式：逐个构建（慢，无缓存）")
console.log("  Turbo方式：并行 + 缓存（快！）")
console.log("")

/**
 * ------------------------------------------------------------
 * 4.2 Turbo配置
 * ------------------------------------------------------------
 *
 * turbo.json配置示例：
 *
 * {
 *   "tasks": {
 *     "typecheck": {},           ← 独立任务，无依赖
 *     "build": {
 *       "dependsOn": ["^build"], ← ^表示先构建所有依赖包
 *       "outputs": ["dist/**"]   ← 缓存输出目录
 *     }
 *   }
 * }
 */

console.log("📝 Turbo配置示例：")
console.log("")

const turboConfig = `
// turbo.json
{
  "tasks": {
    "typecheck": {},              // 独立任务，可并行执行
    
    "build": {
      "dependsOn": ["^build"],    // ^表示：先构建所有依赖包
      "outputs": ["dist/**"]      // 缓存dist目录
    },
    
    "test": {
      "dependsOn": ["build"],     // 测试依赖构建
      "outputs": []
    }
  }
}
`

console.log(turboConfig)

/**
 * ------------------------------------------------------------
 * 4.3 Turbo执行流程
 * ------------------------------------------------------------
 */

function explainTurboExecution(): void {
  console.log("🔧 Turbo执行流程：")
  console.log("")

  console.log("  运行 'bun turbo typecheck' 时：")
  console.log("")
  console.log("    1. 扫描所有包")
  console.log("    2. 检查缓存（代码是否改变）")
  console.log("    3. 并行执行未缓存的typecheck")
  console.log("    4. 使用缓存的结果（如果代码没变）")
  console.log("")

  console.log("  运行 'bun turbo build' 时：")
  console.log("")
  console.log("    1. 分析包依赖关系")
  console.log("    2. 按依赖顺序构建（util → sdk → opencode）")
  console.log("    3. 并行构建无依赖的包")
  console.log("    4. 缓存构建结果")
  console.log("")
}

explainTurboExecution()

// ============================================================================
// Part 5: 代码规范
// ============================================================================

console.log("═".repeat(60))
console.log("Part 5: 代码规范")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 5.1 核心编码原则
 * ------------------------------------------------------------
 *
 * OpenCode项目遵循以下编码原则（来自STYLE_GUIDE.md）：
 *
 * 1. 避免不必要的解构
 * 2. 提前返回（无else）
 * 3. 使用const，避免let
 * 4. 使用短变量名
 * 5. 单一职责函数
 */

console.log("📖 核心编码原则：")
console.log("")

const codingPrinciples = [
  { principle: "避免不必要解构", reason: "保持上下文", example: "params.offset 而非 const { offset } = params" },
  { principle: "提前返回", reason: "减少嵌套", example: "if (!file) return; 而非 if (file) { ... } else { return }" },
  { principle: "使用const", reason: "不可变性", example: "const lines = [] 而非 let lines = []" },
  { principle: "短变量名", reason: "简洁", example: "file, raw, ext 而非 fileObject, rawData, extension" },
  { principle: "单一职责", reason: "可维护性", example: "一个函数只做一件事" },
]

console.log("┌──────────────────────┬────────────────────┬────────────────────────────────────────┐")
console.log("│ 原则                 │ 原因               │ 示例                                   │")
console.log("├──────────────────────┼────────────────────┼────────────────────────────────────────┤")

for (const item of codingPrinciples) {
  const principle = item.principle.padEnd(20)
  const reason = item.reason.padEnd(18)
  const example = item.example.padEnd(38)
  console.log(`│ ${principle}│ ${reason}│ ${example}│`)
}

console.log("└──────────────────────┴────────────────────┴────────────────────────────────────────┘")
console.log("")

/**
 * ------------------------------------------------------------
 * 5.2 示例：避免不必要解构
 * ------------------------------------------------------------
 */

function demoDestructuring(): void {
  console.log("📝 示例1：避免不必要解构")
  console.log("")

  const params = { offset: 0, limit: 100, filePath: "/test.txt" }

  // ❌ 不推荐：解构后丢失上下文
  // const { offset, limit, filePath } = params
  // if (!offset) { ... }
  // 读者需要记住offset来自params

  // ✅ 推荐：保持对象引用
  if (!params.offset) {
    console.log("  ✅ params.offset - 上下文清晰")
  }

  console.log("")
  console.log("  为什么？")
  console.log("  - params.offset 比 offset 更有语义")
  console.log("  - 读者不需要记住变量来源")
  console.log("  - 代码更易理解")
  console.log("")
}

demoDestructuring()

/**
 * ------------------------------------------------------------
 * 5.3 示例：提前返回
 * ------------------------------------------------------------
 */

function demoEarlyReturn(): void {
  console.log("📝 示例2：提前返回（无else）")
  console.log("")

  // ❌ 不推荐：使用else
  function readFileBad(file: { exists: boolean } | null): string {
    if (file) {
      if (file.exists) {
        return "content"
      } else {
        throw new Error("File not found")
      }
    } else {
      throw new Error("No file provided")
    }
  }

  // ✅ 推荐：提前返回
  function readFileGood(file: { exists: boolean } | null): string {
    if (!file) {
      throw new Error("No file provided")
    }
    if (!file.exists) {
      throw new Error("File not found")
    }
    return "content"
  }

  console.log("  ❌ 不推荐（有else，嵌套深）：")
  console.log("     if (file) {")
  console.log("       if (file.exists) {")
  console.log("         return content")
  console.log("       } else {")
  console.log("         throw error")
  console.log("       }")
  console.log("     } else {")
  console.log("       throw error")
  console.log("     }")
  console.log("")

  console.log("  ✅ 推荐（提前返回，扁平）：")
  console.log("     if (!file) throw error")
  console.log("     if (!file.exists) throw error")
  console.log("     return content")
  console.log("")

  console.log("  为什么？")
  console.log("  - 代码更扁平，减少嵌套")
  console.log("  - 主逻辑更清晰")
  console.log("  - 更易阅读和维护")
  console.log("")
}

demoEarlyReturn()

/**
 * ------------------------------------------------------------
 * 5.4 示例：const vs let
 * ------------------------------------------------------------
 */

function demoConstVsLet(): void {
  console.log("📝 示例3：const优于let")
  console.log("")

  // ✅ 使用const
  const limit = 100
  const offset = 0
  const lines: string[] = [] // 数组内容可变，但引用不变

  // 只有累加时才用let
  let bytes = 0
  for (const line of ["a", "b", "c"]) {
    bytes += line.length // 需要重新赋值
  }

  console.log("  ✅ 推荐用法：")
  console.log("     const limit = 100        // 不会改变的值")
  console.log("     const lines = []         // 数组引用不变")
  console.log("     let bytes = 0            // 需要累加的值")
  console.log("")

  console.log("  为什么？")
  console.log("  - const表示不可变，更安全")
  console.log("  - 减少意外修改的风险")
  console.log("  - 让代码意图更清晰")
  console.log("")
}

demoConstVsLet()

/**
 * ------------------------------------------------------------
 * 5.5 示例：短变量名
 * ------------------------------------------------------------
 */

function demoShortNames(): void {
  console.log("📝 示例4：短变量名")
  console.log("")

  // ✅ 推荐：短而有意义的名字
  const file = Bun.file("test.txt")
  const ext = path.extname("test.txt")
  const raw: string[] = []

  console.log("  ✅ 推荐的短变量名：")
  console.log("     file   - 文件对象")
  console.log("     ext    - 文件扩展名")
  console.log("     raw    - 原始数据")
  console.log("     ctx    - 上下文")
  console.log("     err    - 错误")
  console.log("")

  console.log("  ❌ 不推荐的长变量名：")
  console.log("     fileObject      - 太长")
  console.log("     fileExtension   - 太长")
  console.log("     rawData         - 多余")
  console.log("")

  console.log("  为什么？")
  console.log("  - 作用域小时，短名字足够")
  console.log("  - 减少视觉噪音")
  console.log("  - 配合类型信息，语义仍然清晰")
  console.log("")
}

demoShortNames()

// ============================================================================
// Part 6: 实践练习（动手验证）
// ============================================================================

console.log("═".repeat(60))
console.log("Part 6: 实践练习（动手验证）")
console.log("═".repeat(60))
console.log("")

/**
 * ------------------------------------------------------------
 * 6.1 练习1：验证Workspaces配置（动手实践）
 * ------------------------------------------------------------
 */

console.log("📝 练习1：验证Workspaces配置")
console.log("")

function verifyWorkspaces(): void {
  try {
    const rootPkgPath = path.join(process.cwd(), "package.json")
    const rootPkg = JSON.parse(fs.readFileSync(rootPkgPath, "utf-8"))

    console.log("  ✅ 成功读取根package.json")
    console.log("")

    const workspaces = rootPkg.workspaces?.packages || []
    console.log("  📦 Workspaces配置：")
    workspaces.forEach((ws: string) => {
      console.log(`     - ${ws}`)
    })
    console.log("")

    console.log("  🔍 验证问题（请回答）：")
    console.log("     Q1: workspaces配置中，'packages/*' 会匹配哪些目录？")
    console.log("     Q2: 'packages/console/*' 与 'packages/*' 有什么区别？")
    console.log("")

    console.log("  💡 提示：使用 glob 模式匹配")
    console.log("     * 匹配单层目录，** 匹配多层目录")
    console.log("")
  } catch (e) {
    console.log("  ❌ 读取失败，请确保在项目根目录运行")
  }
}

verifyWorkspaces()

/**
 * ------------------------------------------------------------
 * 6.2 练习2：验证Catalog版本共享（动手实践）
 * ------------------------------------------------------------
 */

console.log("📝 练习2：验证Catalog版本共享")
console.log("")

function verifyCatalog(): void {
  try {
    const rootPkgPath = path.join(process.cwd(), "package.json")
    const rootPkg = JSON.parse(fs.readFileSync(rootPkgPath, "utf-8"))

    const catalog = rootPkg.workspaces?.catalog || {}
    const catalogKeys = Object.keys(catalog)

    console.log("  📋 Catalog中的依赖（共" + catalogKeys.length + "个）：")
    console.log("")

    const sampleDeps = catalogKeys.slice(0, 5)
    sampleDeps.forEach((dep) => {
      console.log(`     ${dep}: ${catalog[dep]}`)
    })
    if (catalogKeys.length > 5) {
      console.log(`     ... 还有 ${catalogKeys.length - 5} 个`)
    }
    console.log("")

    console.log("  🔍 验证问题（请回答）：")
    console.log("     Q1: 为什么typescript版本是'5.8.2'而不是'^5.8.2'？")
    console.log("     Q2: 如果要升级typescript版本，需要修改几个地方？")
    console.log("")

    console.log("  💡 答案验证：")
    console.log("     A1: Catalog使用精确版本，确保所有包版本完全一致")
    console.log("     A2: 只需修改1处（catalog中的typescript版本）")
    console.log("")
  } catch (e) {
    console.log("  ❌ 读取失败")
  }
}

verifyCatalog()

/**
 * ------------------------------------------------------------
 * 6.3 练习3：验证包依赖关系（动手实践）
 * ------------------------------------------------------------
 */

console.log("📝 练习3：验证包依赖关系")
console.log("")

function verifyPackageDeps(): void {
  const opencodePkgPath = path.join(process.cwd(), "packages", "opencode", "package.json")

  try {
    const pkg = JSON.parse(fs.readFileSync(opencodePkgPath, "utf-8"))
    const deps = pkg.dependencies || {}

    const workspaceDeps = Object.entries(deps)
      .filter(([_, version]) => (version as string).startsWith("workspace:"))
      .map(([name]) => name)

    console.log("  📦 packages/opencode 依赖的本地包：")
    workspaceDeps.forEach((dep) => {
      console.log(`     - ${dep}`)
    })
    console.log("")

    console.log("  🔍 验证问题（请回答）：")
    console.log("     Q1: @opencode-ai/util 被 opencode 包引用，它又在哪个目录？")
    console.log("     Q2: 如果修改了 util 包的代码，opencode 包需要重新安装吗？")
    console.log("")

    console.log("  💡 答案验证：")
    console.log("     A1: packages/util/ 目录")
    console.log("     A2: 不需要！workspaces会自动使用最新代码")
    console.log("")
  } catch (e) {
    console.log("  ❌ 读取失败")
  }
}

verifyPackageDeps()

// ============================================================================
// Part 7: 总结与UML图
// ============================================================================

console.log("\n")
console.log("═".repeat(60))
console.log("Part 7: 总结与UML图")
console.log("═".repeat(60))
console.log("")

function showSummaryUML(): void {
  console.log("📊 Monorepo架构UML图：")
  console.log("")

  console.log(`
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        Monorepo架构类图                                          │
└─────────────────────────────────────────────────────────────────────────────────┘

                          ┌─────────────────────────┐
                          │     Root Package        │
                          │     (package.json)      │
                          └────────────┬────────────┘
                                       │
                                       │ workspaces
                                       │
           ┌───────────────────────────┼───────────────────────────┐
           │                           │                           │
           ▼                           ▼                           ▼
   ┌───────────────┐          ┌───────────────┐          ┌───────────────┐
   │  @opencode-ai │          │  @opencode-ai │          │  @opencode-ai │
   │   /opencode   │          │     /util     │          │    /sdk       │
   │   (CLI应用)   │          │   (工具库)    │          │    (SDK)      │
   └───────┬───────┘          └───────────────┘          └───────────────┘
           │
           │ workspace:*
           │
           ▼
   ┌───────────────┐
   │  @opencode-ai │
   │     /util     │
   └───────────────┘

   符号说明：
   ───────────  包含关系
   workspace:*  本地依赖引用

┌─────────────────────────────────────────────────────────────────────────────────┐
│                        Catalog机制流程图                                          │
└─────────────────────────────────────────────────────────────────────────────────┘

   ┌───────────────────────────────────────────────────────────────────┐
   │                    Root package.json                              │
   │                                                                   │
   │   workspaces: {                                                   │
   │     catalog: {                                                    │
   │       "typescript": "5.8.2",     ◄───────────────────┐            │
   │       "zod": "3.x.x"                                 │            │
   │     }                                                │            │
   │   }                                                  │            │
   └──────────────────────────────────────────────────────│────────────┘
                                                          │
                    ┌─────────────────────────────────────┘
                    │
                    │ 自动使用catalog版本
                    │
        ┌───────────┴───────────┬───────────────────────┐
        │                       │                       │
        ▼                       ▼                       ▼
   ┌─────────────┐       ┌─────────────┐       ┌─────────────┐
   │ packages/   │       │ packages/   │       │ packages/   │
   │  opencode   │       │    util     │       │     ui      │
   │             │       │             │       │             │
   │ "typescript"│       │ "typescript"│       │ "typescript"│
   │  : "catalog:"│      │  : "catalog:"│      │  : "catalog:"│
   └─────────────┘       └─────────────┘       └─────────────┘
        │                       │                       │
        │                       │                       │
        └───────────────────────┴───────────────────────┘
                                │
                                ▼
                        统一版本：5.8.2

┌─────────────────────────────────────────────────────────────────────────────────┐
│                        Turbo构建流程图                                            │
└─────────────────────────────────────────────────────────────────────────────────┘

   输入: bun turbo build

        ┌─────────────────────────────────────────────┐
        │              Turbo 构建流程                  │
        └─────────────────────┬───────────────────────┘
                              │
                              ▼
        ┌─────────────────────────────────────────────┐
        │  1. 分析依赖关系图                           │
        │     util → sdk → opencode                   │
        └─────────────────────┬───────────────────────┘
                              │
                              ▼
        ┌─────────────────────────────────────────────┐
        │  2. 检查缓存                                 │
        │     代码改变？ → 重新构建                    │
        │     代码未变？ → 使用缓存                    │
        └─────────────────────┬───────────────────────┘
                              │
                              ▼
        ┌─────────────────────────────────────────────┐
        │  3. 执行构建                                 │
        │     ┌───────┐  ┌───────┐                    │
        │     │ util  │  │  sdk  │  并行执行          │
        │     └───┬───┘  └───┬───┘                    │
        │         │          │                        │
        │         └────┬─────┘                        │
        │              ▼                              │
        │        ┌───────────┐                         │
        │        │ opencode  │  依赖前两者完成后执行   │
        │        └───────────┘                         │
        └─────────────────────┬───────────────────────┘
                              │
                              ▼
        输出: 构建完成，缓存结果
`)

  console.log("💡 核心要点总结：")
  console.log("")
  console.log("  ✅ Monorepo：多个相关项目在一个仓库，便于管理和共享")
  console.log("  ✅ Workspaces：包之间直接引用，无需发布到npm")
  console.log("  ✅ Catalog：统一管理依赖版本，一处修改全局生效")
  console.log("  ✅ Turbo：并行构建 + 智能缓存，显著提升效率")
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

  console.log("问题1: 为什么选择Monorepo而不是多仓库？")
  console.log("")
  console.log("  递进追问：")
  console.log("  → 假设你有frontend、backend、shared-lib三个项目...")
  console.log("  → 第1问：当你需要修改shared-lib的接口时，多仓库需要几步？")
  console.log("  → 第2问：如果frontend和backend依赖的shared-lib版本不一致，会发生什么？")
  console.log("  → 第3问：Monorepo如何解决这两个问题？")
  console.log("  → 第4问：Monorepo有什么潜在缺点？（提示：仓库大小、权限管理）")
  console.log("")

  console.log("问题2: Catalog机制与直接在包里写版本号有什么区别？")
  console.log("")
  console.log("  递进追问：")
  console.log("  → 假设你有10个包都依赖typescript...")
  console.log('  → 第1问：如果每个包都写"typescript": "5.8.0"，升级时要改几个地方？')
  console.log("  → 第2问：如果有人漏改了一个包，会发生什么问题？")
  console.log("  → 第3问：Catalog如何确保一致性？")
  console.log('  → 第4问："catalog:"这种写法的原理是什么？')
  console.log("")

  console.log("问题3: 提前返回（early return）为什么比else更好？")
  console.log("")
  console.log("  递进追问：")
  console.log("  → 看这段代码：")
  console.log("    if (a) { if (b) { if (c) { return x } else { return y } } else { return z } }")
  console.log("  → 第1问：这段代码的嵌套深度是多少？阅读时需要记住多少上下文？")
  console.log("  → 第2问：改成提前返回后，嵌套深度是多少？")
  console.log('  → 第3问：为什么说"扁平的代码更容易理解"？')
  console.log("")

  console.log("问题4: 短变量名会不会降低代码可读性？")
  console.log("")
  console.log("  递进追问：")
  console.log("  → 第1问：在一个5行函数里，用`file`还是`fileObject`更清晰？")
  console.log("  → 第2问：在一个500行函数里呢？")
  console.log("  → 第3问：变量名的长度应该和什么成正比？（提示：作用域大小）")
  console.log("  → 第4问：TypeScript的类型信息如何辅助短变量名的理解？")
  console.log("")
}

showDiscussion()

console.log("\n" + "=".repeat(60))
console.log("✅ Day 2-A 学习完成！")
console.log("   下一步: bun zhh_learning/lessons/day2/day2-b-tool-core.ts")
console.log("=".repeat(60))
