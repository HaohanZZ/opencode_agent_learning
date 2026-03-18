/**
 * ============================================================
 * Day 5: Agent核心 - 主入口
 * ============================================================
 *
 * 运行方式：
 *   bun run opencode_agent_learning/lessons/day5/day5-index.ts
 *
 * 或者单独运行每个模块：
 *   bun run opencode_agent_learning/lessons/day5/day5-a-agent-vs-tool.ts
 *   bun run opencode_agent_learning/lessons/day5/day5-b-agent-types.ts
 *   ...
 *
 * ============================================================
 */

console.log("\n")
console.log("╔════════════════════════════════════════════════════════════╗")
console.log("║                    Day 5: Agent 核心                       ║")
console.log("╚════════════════════════════════════════════════════════════╝")
console.log("")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 今日学习目标
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

console.log("📚 今日学习目标:\n")
console.log("  1. 理解 Agent 与 Tool 的本质区别")
console.log("  2. 掌握 Agent.Info Schema 和权限系统")
console.log("  3. 理解系统提示词的分层构建")
console.log("  4. 掌握 Prompt Loop 的工作原理")
console.log("  5. 能够自定义 Agent 配置")
console.log("")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 模块结构
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

const modules = [
  {
    file: "day5-a-agent-vs-tool.ts",
    title: "Agent vs Tool - 本质区别",
    duration: "20分钟",
    topics: ["Tool的本质：单一能力封装", "Agent的本质：多能力编排", "ReAct循环：思考→行动→观察", "为什么需要Agent"],
  },
  {
    file: "day5-b-agent-types.ts",
    title: "Agent类型与权限系统",
    duration: "30分钟",
    topics: ["Agent.Info Schema详解", "内置Agent：build/plan/explore", "primary vs subagent", "权限规则配置"],
  },
  {
    file: "day5-c-system-prompt.ts",
    title: "系统提示词构建",
    duration: "25分钟",
    topics: ["提示词的5层结构", "工具描述注入", "环境信息价值", "AGENTS.md编写"],
  },
  {
    file: "day5-d-prompt-loop.ts",
    title: "Prompt Loop与SessionProcessor",
    duration: "35分钟",
    topics: ["Prompt Loop核心逻辑", "SessionProcessor职责", "流式响应处理", "Doom Loop检测"],
  },
  {
    file: "day5-e-practice.ts",
    title: "工程实践与总结",
    duration: "20分钟",
    topics: ["自定义Agent配置实战", "调试技巧", "完整架构图", "苏格拉底式讨论"],
  },
]

console.log("📖 模块结构:\n")
modules.forEach((module, index) => {
  console.log(`  模块 ${index + 1}: ${module.title} (${module.duration})`)
  module.topics.forEach((topic) => {
    console.log(`         - ${topic}`)
  })
  console.log("")
})

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 核心观点预览
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

console.log("💡 核心观点预览:\n")
console.log("  ┌─────────────────────────────────────────────────────────┐")
console.log("  │  Tool = 单一能力的封装（做什么）                        │")
console.log("  │  Agent = 多能力的编排者（做什么 + 怎么做 + 何时做）     │")
console.log("  │                                                         │")
console.log("  │  Agent = Tool的集合 + 决策能力 + 循环机制               │")
console.log("  │                                                         │")
console.log("  │  系统提示词 = Agent的灵魂（告诉它怎么思考）             │")
console.log("  │  权限系统 = Agent的能力边界（告诉它能做什么）           │")
console.log("  │  Prompt Loop = Agent的心跳（让它持续工作）              │")
console.log("  └─────────────────────────────────────────────────────────┘")
console.log("")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 源码索引
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

console.log("📁 相关源码:\n")
console.log("  packages/opencode/src/agent/agent.ts")
console.log("    → Agent定义和内置Agent")
console.log("")
console.log("  packages/opencode/src/session/")
console.log("    → index.ts      - Session主文件")
console.log("    → prompt.ts     - Prompt Loop实现")
console.log("    → processor.ts  - 响应处理")
console.log("    → system.ts     - 系统提示词构建")
console.log("")
console.log("  packages/opencode/src/permission/next.ts")
console.log("    → 权限系统实现")
console.log("")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 开始学习
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

console.log("🚀 开始学习:\n")
console.log("  运行以下命令开始学习各个模块:\n")
modules.forEach((module, index) => {
  console.log(`  bun run opencode_agent_learning/lessons/day5/${module.file}`)
})
console.log("")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 学习建议
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

console.log("📝 学习建议:\n")
console.log("  1. 按顺序学习：每个模块都建立在前一个模块的基础上")
console.log("  2. 边学边练：运行代码，观察输出，理解原理")
console.log("  3. 阅读源码：对照源码，理解实际实现")
console.log("  4. 动手实践：尝试创建自定义Agent配置")
console.log("  5. 思考问题：回答每个模块末尾的苏格拉底式提问")
console.log("")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 快速测试
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

console.log("🧪 快速测试 - 检验你的理解:\n")
console.log("  Q1: Tool和Agent的核心区别是什么？")
console.log("  Q2: Agent.Info Schema中mode字段有哪些值？")
console.log("  Q3: 系统提示词有哪5层？")
console.log("  Q4: 什么是Doom Loop？如何检测？")
console.log("  Q5: 如何创建一个只读的Agent？")
console.log("")

console.log("═══════════════════════════════════════════════════════════════")
console.log("准备好开始了吗？运行各个模块的代码开始学习！")
console.log("═══════════════════════════════════════════════════════════════")
console.log("")
