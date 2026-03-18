/**
 * ============================================================
 * Day 5-B: Agent类型与权限系统
 * ============================================================
 *
 * 核心观点：
 *
 *   Agent类型 = 预设的行为模板
 *   权限系统 = Agent的能力边界
 *
 *   不同的Agent有不同的"职责"和"权限"
 *
 * ============================================================
 */

import z from "zod"

// ============================================================
// 场景导入：为什么需要不同类型的Agent？
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("场景导入：公司里的不同角色")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 比喻：公司角色分工
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * CEO (build Agent)：
 *   - 权限：全部权限
 *   - 职责：做决策、执行任务、管理其他Agent
 *   - 可以：读文件、写文件、执行命令、调用其他Agent
 *
 * 规划师 (plan Agent)：
 *   - 权限：只读 + 写计划文件
 *   - 职责：设计方案、写计划
 *   - 可以：读文件、写.opencode/plan/*.md
 *   - 不可以：修改代码、执行命令
 *
 * 调研员 (explore Agent)：
 *   - 权限：只读 + 搜索
 *   - 职责：快速探索代码库
 *   - 可以：glob、grep、read
 *   - 不可以：写文件、执行bash
 *
 * 为什么这样分工？
 *   1. 安全性：规划师不能误删代码
 *   2. 效率：调研员专注于探索，不会被其他任务干扰
 *   3. 可预测性：每个Agent的行为范围是明确的
 */

// ============================================================
// 第1层：Agent.Info Schema详解
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第1层：Agent.Info Schema详解")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 完整的Agent.Info定义
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 源码位置: packages/opencode/src/agent/agent.ts:17-42
 */

namespace Agent {
  // Agent的模式定义
  export type Mode = "subagent" | "primary" | "all"

  // 完整的Agent.Info Schema（与源码一致）
  export const Info = z
    .object({
      // ─────────────────────────────────────
      // 基本标识
      // ─────────────────────────────────────
      name: z.string(), // Agent标识符（如 "build"）
      description: z.string().optional(), // 描述（用于展示给用户）

      // ─────────────────────────────────────
      // 运行模式
      // ─────────────────────────────────────
      mode: z.enum(["subagent", "primary", "all"]),
      // primary: 主Agent，用户直接交互
      // subagent: 子Agent，被其他Agent调用
      // all: 两种模式都支持

      // ─────────────────────────────────────
      // 核心配置
      // ─────────────────────────────────────
      prompt: z.string().optional(), // 系统提示词
      permission: z.any(), // 权限规则集
      model: z
        .object({
          // 指定使用的模型
          modelID: z.string(),
          providerID: z.string(),
        })
        .optional(),

      // ─────────────────────────────────────
      // 行为控制参数
      // ─────────────────────────────────────
      temperature: z.number().optional(), // 温度（随机性）
      topP: z.number().optional(), // Top-P（采样范围）
      steps: z.number().int().positive().optional(), // 最大步数

      // ─────────────────────────────────────
      // 元数据
      // ─────────────────────────────────────
      native: z.boolean().optional(), // 是否内置Agent
      hidden: z.boolean().optional(), // 是否在列表中隐藏
      color: z.string().optional(), // 显示颜色
      options: z.record(z.string(), z.any()), // 扩展选项
    })
    .meta({
      ref: "Agent",
    })

  export type Info = z.infer<typeof Info>
}

/**
 * 🎯 练习1：理解各字段的作用
 *
 * 问：如果要创建一个"只能读代码，不能修改"的Agent，
 *    需要配置哪些字段？
 *
 * 答：
 *   - permission: 设置write、edit、bash为deny
 *   - mode: 可以是"subagent"或"primary"
 *   - prompt: 描述Agent的职责
 */

// ============================================================
// 第2层：OpenCode内置Agent详解
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第2层：OpenCode内置Agent详解")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 内置Agent列表
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 源码位置: packages/opencode/src/agent/agent.ts:65-183
 */

// 模拟内置Agent的定义
const builtInAgents: Record<string, Agent.Info> = {
  // ─────────────────────────────────────────
  // build Agent - 主力开发者
  // ─────────────────────────────────────────
  build: {
    name: "build",
    mode: "primary",
    native: true,
    description: "主要开发Agent，用于编写代码、修复bug",
    options: {},
    // 权限：几乎全部允许
    permission: [
      { permission: "*", action: "allow" }, // 默认允许所有
      { permission: "question", action: "allow" }, // 允许提问
    ],
    // build没有特殊的prompt，使用通用提示词
  },

  // ─────────────────────────────────────────
  // plan Agent - 规划师
  // ─────────────────────────────────────────
  plan: {
    name: "plan",
    mode: "primary",
    native: true,
    description: "规划Agent，专注于设计方案",
    options: {},
    // 权限：只能读 + 写计划文件
    permission: [
      { permission: "question", action: "allow" },
      { permission: "edit", pattern: "*", action: "deny" }, // 禁止编辑
      { permission: "edit", pattern: ".opencode/plan/*.md", action: "allow" }, // 只能写计划
    ],
  },

  // ─────────────────────────────────────────
  // explore Agent - 探索者（子Agent）
  // ─────────────────────────────────────────
  explore: {
    name: "explore",
    mode: "subagent",
    native: true,
    description: `Fast agent specialized for exploring codebases. 
      Use this when you need to quickly find files by patterns, 
      search code for keywords, or answer questions about the codebase.`,
    options: {},
    // 权限：只能使用搜索和读取工具
    permission: [
      { permission: "*", action: "deny" }, // 默认禁止所有
      { permission: "grep", action: "allow" }, // 允许搜索
      { permission: "glob", action: "allow" }, // 允许文件匹配
      { permission: "read", action: "allow" }, // 允许读取
      { permission: "bash", action: "allow" }, // 允许基本命令
      { permission: "webfetch", action: "allow" }, // 允许网络获取
    ],
    prompt: `You are a fast exploration agent. Your job is to quickly 
      search the codebase and find relevant information. 
      Be concise and efficient.`,
  },

  // ─────────────────────────────────────────
  // general Agent - 通用子Agent
  // ─────────────────────────────────────────
  general: {
    name: "general",
    mode: "subagent",
    native: true,
    description: `General-purpose agent for researching complex questions 
      and executing multi-step tasks. Use this agent to execute 
      multiple units of work in parallel.`,
    options: {},
    permission: [
      { permission: "todoread", action: "deny" }, // 不允许todo
      { permission: "todowrite", action: "deny" },
    ],
  },

  // ─────────────────────────────────────────
  // compaction Agent - 压缩（隐藏）
  // ─────────────────────────────────────────
  compaction: {
    name: "compaction",
    mode: "primary",
    native: true,
    hidden: true, // 对用户隐藏
    options: {},
    permission: [
      { permission: "*", action: "deny" }, // 几乎无权限
    ],
    prompt: `You are a context compaction agent. 
      Summarize the conversation history to reduce token usage.`,
  },

  // ─────────────────────────────────────────
  // title Agent - 标题生成（隐藏）
  // ─────────────────────────────────────────
  title: {
    name: "title",
    mode: "primary",
    native: true,
    hidden: true,
    temperature: 0.5, // 更有创造性
    options: {},
    permission: [
      { permission: "*", action: "deny" }, // 无工具权限
    ],
    prompt: `Generate a concise title for this conversation.`,
  },
}

console.log("内置Agent一览:\n")
for (const [key, agent] of Object.entries(builtInAgents)) {
  const visibility = agent.hidden ? "[隐藏]" : "[可见]"
  const agentType = agent.mode === "subagent" ? "子Agent" : "主Agent"
  console.log(`  ${visibility} ${key} (${agentType})`)
  if (agent.description) {
    const desc = agent.description.slice(0, 50) + "..."
    console.log(`            ${desc}`)
  }
}

// ============================================================
// 第3层：权限系统详解
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第3层：权限系统详解")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 权限规则的结构
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 权限 = 规则列表
 * 每条规则：{ permission, pattern?, action }
 *
 * action: "allow" | "deny" | "ask"
 *   - allow: 允许执行
 *   - deny: 拒绝执行
 *   - ask: 询问用户
 *
 * permission: 工具名称（如 "read", "write", "bash"）
 *   - "*" 表示所有工具
 *
 * pattern: 文件路径模式（可选）
 *   - "*.env": 匹配.env文件
 *   - ".opencode/plan/*.md": 匹配计划文件
 */

// 权限规则的类型定义
interface PermissionRule {
  permission: string // 工具名称或"*"
  pattern?: string // 文件路径模式
  action: "allow" | "deny" | "ask"
}

// 权限规则集
type PermissionRuleset = PermissionRule[]

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 权限检查逻辑
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 检查顺序很重要！后定义的规则会覆盖前面的。
 *
 * 规则合并：Permission.merge(规则1, 规则2, ...)
 *   - 按顺序合并
 *   - 后面的规则覆盖前面的
 */

// 模拟权限检查
function checkPermission(rules: PermissionRuleset, toolName: string, filePath?: string): "allow" | "deny" | "ask" {
  let result: "allow" | "deny" | "ask" = "deny" // 默认拒绝

  for (const rule of rules) {
    // 检查工具名称是否匹配
    const toolMatch = rule.permission === "*" || rule.permission === toolName

    // 检查文件路径是否匹配（如果有pattern）
    const pathMatch = !rule.pattern || (filePath && matchPattern(rule.pattern, filePath))

    if (toolMatch && pathMatch) {
      result = rule.action
    }
  }

  return result
}

// 简单的模式匹配（实际实现更复杂）
function matchPattern(pattern: string, path: string): boolean {
  if (pattern === "*") return true
  if (pattern.startsWith("*.")) {
    const ext = pattern.slice(1) // ".env"
    return path.endsWith(ext)
  }
  if (pattern.includes("*")) {
    const regex = new RegExp("^" + pattern.replace(/\*/g, ".*") + "$")
    return regex.test(path)
  }
  return path === pattern
}

// 权限检查演示
console.log("\n--- 权限检查演示 ---\n")

const defaultPermission: PermissionRuleset = [
  { permission: "*", action: "allow" }, // 默认允许所有
  { permission: "read", pattern: "*.env", action: "deny" }, // 禁止读.env
  { permission: "read", pattern: "*.env.example", action: "allow" }, // 允许读.env.example
]

const testCases = [
  { tool: "read", file: "config.json" },
  { tool: "read", file: ".env" },
  { tool: "read", file: ".env.example" },
  { tool: "write", file: "test.ts" },
]

for (const tc of testCases) {
  const result = checkPermission(defaultPermission, tc.tool, tc.file)
  console.log(`  ${tc.tool}(${tc.file}) → ${result}`)
}

/**
 * 🎯 练习2：设计权限规则
 *
 * 需求：创建一个权限规则，允许：
 *   1. 读取所有文件，除了.env文件
 *   2. 写入.opencode目录下的文件
 *   3. 禁止执行bash命令
 *
 * 请写出规则数组：
 */
const practicePermission: PermissionRuleset = [
  // 你的答案
  { permission: "read", action: "allow" },
  { permission: "read", pattern: "*.env", action: "deny" },
  { permission: "write", pattern: ".opencode/*", action: "allow" },
  { permission: "write", action: "deny" },
  { permission: "bash", action: "deny" },
]

// ============================================================
// 第4层：默认权限配置
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第4层：默认权限配置")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * OpenCode的默认权限配置
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 源码位置: packages/opencode/src/agent/agent.ts:47-62
 */

const defaultPermissionConfig = {
  "*": "allow", // 默认允许所有操作
  doom_loop: "ask", // 无限循环时询问用户
  external_directory: {
    "*": "ask", // 访问外部目录时询问
    "/tmp/opencode": "allow", // 临时目录允许
  },
  question: "deny", // 默认禁止提问（build会覆盖为allow）
  read: {
    "*": "allow", // 允许读取所有文件
    "*.env": "deny", // 禁止读取.env文件
    "*.env.*": "deny", // 禁止读取.env.*文件
    "*.env.example": "allow", // 允许读取.env.example
  },
}

console.log("默认权限配置:")
console.log(JSON.stringify(defaultPermissionConfig, null, 2))

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 权限继承与覆盖
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * Agent的最终权限 = 默认权限 + Agent特定权限 + 用户配置权限
 *
 * 合并顺序（后面的覆盖前面的）：
 *   Permission.merge(defaults, agentSpecific, userConfig)
 */

// 权限合并示例
function mergePermissions(...rulesets: PermissionRuleset[]): PermissionRuleset {
  return rulesets.flat()
}

// build Agent的权限
const buildPermission = mergePermissions(
  // 默认权限
  [
    { permission: "*", action: "allow" },
    { permission: "read", pattern: "*.env", action: "deny" },
  ],
  // build特定权限
  [{ permission: "question", action: "allow" }],
  // 用户配置（假设用户禁止了某个目录）
  [{ permission: "read", pattern: "secrets/*", action: "deny" }],
)

console.log("\nbuild Agent最终权限规则数:", buildPermission.length)

// ============================================================
// 第5层：自定义Agent配置
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第5层：自定义Agent配置")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 如何创建自定义Agent
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 在opencode.json中配置：
 */

const customAgentConfig = {
  // opencode.json 示例
  agent: {
    // 自定义一个"review" Agent
    review: {
      name: "review",
      description: "Code review agent that can only read and comment",
      mode: "subagent",
      prompt: `You are a code review assistant. Review the code and provide 
        constructive feedback. Do not modify any files.`,
      permission: {
        "*": "deny", // 禁止所有操作
        read: "allow", // 只允许读取
        glob: "allow", // 允许搜索文件
        grep: "allow", // 允许搜索内容
      },
      temperature: 0.3, // 更保守，减少随机性
    },

    // 禁用某个内置Agent
    compaction: {
      disable: true,
    },

    // 覆盖内置Agent的配置
    build: {
      model: "claude-sonnet-4-20250514", // 指定模型
      temperature: 0.7, // 覆盖温度
    },
  },
}

console.log("自定义Agent配置示例:")
console.log(JSON.stringify(customAgentConfig, null, 2))

/**
 * 🎯 练习3：设计一个安全审查Agent
 *
 * 需求：
 *   - 名称: security-review
 *   - 只能读取代码，不能修改
 *   - 只能搜索和读取，不能执行命令
 *   - 模式: subagent
 *   - 提示词: 专注于安全漏洞审查
 *
 * 请写出配置：
 */
const securityReviewAgent = {
  agent: {
    "security-review": {
      name: "security-review",
      description: "Security-focused code review agent",
      mode: "subagent",
      prompt: `You are a security review agent. Analyze code for potential 
        security vulnerabilities including SQL injection, XSS, 
        insecure deserialization, and other OWASP Top 10 issues.`,
      permission: {
        "*": "deny",
        read: "allow",
        glob: "allow",
        grep: "allow",
      },
    },
  },
}

// ============================================================
// 总结与UML图
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("总结")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * UML类图：Agent类型体系
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 *                    ┌───────────────────────┐
 *                    │     <<interface>>     │
 *                    │       Agent.Info      │
 *                    │───────────────────────│
 *                    │ + name: string        │
 *                    │ + mode: Mode          │
 *                    │ + prompt?: string     │
 *                    │ + permission: Ruleset │
 *                    │ + model?: ModelRef    │
 *                    └───────────────────────┘
 *                              △
 *                              │ implements
 *              ┌───────────────┼───────────────┐
 *              │               │               │
 *   ┌────────────────┐ ┌────────────────┐ ┌────────────────┐
 *   │  BuildAgent    │ │  PlanAgent     │ │ ExploreAgent   │
 *   │────────────────│ │────────────────│ │────────────────│
 *   │ mode: primary  │ │ mode: primary  │ │ mode: subagent │
 *   │ permission:    │ │ permission:    │ │ permission:    │
 *   │   *: allow     │ │   edit: deny   │ │   *: deny      │
 *   │   question:    │ │   plan: allow  │ │   read: allow  │
 *   │     allow      │ │                │ │   grep: allow  │
 *   └────────────────┘ └────────────────┘ └────────────────┘
 *
 *
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 权限检查流程图
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 *   工具调用请求
 *        │
 *        ▼
 *   ┌─────────────────┐
 *   │ 获取Agent权限   │
 *   └────────┬────────┘
 *            │
 *            ▼
 *   ┌─────────────────┐    无规则
 *   │ 查找匹配规则    │──────────────→ 拒绝（安全默认）
 *   └────────┬────────┘
 *            │ 有匹配
 *            ▼
 *   ┌─────────────────┐
 *   │ action = ?      │
 *   └────────┬────────┘
 *            │
 *      ┌─────┼─────┐
 *      │     │     │
 *      ▼     ▼     ▼
 *   allow  deny   ask
 *      │     │     │
 *      ▼     ▼     ▼
 *   执行   拒绝  询问用户
 */

/**
 * 📋 Day 5-B 学习清单
 */
const learningChecklist = [
  "能解释Agent.Info各字段的作用",
  "理解primary和subagent的区别",
  "掌握权限规则的配置方式",
  "能设计自定义Agent配置",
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
 * 1. 为什么defaultPermission中.env是deny，而.env.example是allow？
 *    提示：考虑安全性vs实用性的平衡
 *
 * 2. 如果两个规则冲突（一个allow一个deny），哪个生效？
 *    提示：回顾权限检查的顺序逻辑
 *
 * 3. 为什么explore Agent的权限是"deny all"然后"allow specific"？
 *    提示：考虑"默认拒绝"vs"默认允许"的安全原则
 *
 * 4. hidden: true的Agent（如compaction）存在的意义是什么？
 *    提示：考虑内部功能vs用户可见性
 *
 * 5. 如果要限制Agent只能访问特定目录，如何配置？
 *    提示：研究external_directory权限
 */

console.log("\n============================================================")
console.log("Day 5-B 完成！")
console.log("============================================================")
console.log("")
console.log("核心要点:")
console.log("  Agent类型 = 预设的行为模板")
console.log("  权限系统 = 能力边界")
console.log("  权限规则按顺序匹配，后定义的覆盖前面的")
console.log("")
