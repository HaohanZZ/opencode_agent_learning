/**
 * ============================================================
 * Day 5-E: 工程实践与总结
 * ============================================================
 *
 * 本节内容：
 * 1. 自定义Agent配置实战
 * 2. 调试技巧
 * 3. 完整架构图
 * 4. 苏格拉底式深入讨论
 *
 * ============================================================
 */

// ============================================================
// 第1部分：自定义Agent配置实战
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第1部分：自定义Agent配置实战")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 实战案例1：创建代码审查Agent
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

// opencode.json配置示例
const codeReviewAgentConfig = {
  agent: {
    "code-review": {
      name: "code-review",
      description: "专业的代码审查Agent，专注于代码质量和最佳实践",
      mode: "subagent",
      prompt: `你是一个资深代码审查专家。你的职责是：

1. 代码质量审查
   - 检查代码风格是否符合项目规范
   - 识别潜在的bug和逻辑错误
   - 发现性能问题

2. 安全审查
   - 检查常见安全漏洞（SQL注入、XSS等）
   - 验证输入验证是否充分
   - 检查敏感数据处理

3. 架构审查
   - 评估代码的可维护性
   - 检查模块划分是否合理
   - 识别代码重复

输出格式：
- 问题列表（按严重程度排序）
- 每个问题包含：文件位置、问题描述、修复建议
- 总体评分和改进建议`,
      permission: {
        "*": "deny",
        read: "allow",
        glob: "allow",
        grep: "allow",
        list: "allow",
      },
      temperature: 0.3,
    },
  },
}

console.log("代码审查Agent配置:")
console.log(JSON.stringify(codeReviewAgentConfig, null, 2))

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 实战案例2：创建文档生成Agent
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

const docGeneratorConfig = {
  agent: {
    "doc-gen": {
      name: "doc-gen",
      description: "文档生成Agent，自动为代码生成文档",
      mode: "subagent",
      prompt: `你是一个技术文档专家。你的任务是为代码生成清晰的文档。

文档原则：
1. 准确性：文档必须与代码实现一致
2. 完整性：覆盖所有公开API
3. 可读性：使用简洁明了的语言
4. 示例：提供实际使用示例

输出格式：
- 函数/方法描述
- 参数说明（类型、用途、默认值）
- 返回值说明
- 使用示例
- 注意事项`,
      permission: {
        "*": "deny",
        read: "allow",
        glob: "allow",
        grep: "allow",
        write: "allow",
      },
      temperature: 0.5,
    },
  },
}

console.log("\n文档生成Agent配置:")
console.log(JSON.stringify(docGeneratorConfig, null, 2))

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 实战案例3：覆盖内置Agent配置
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

const overrideBuildConfig = {
  agent: {
    build: {
      model: "anthropic/claude-sonnet-4-20250514",
      temperature: 0.7,
      steps: 50,
      prompt: `除了默认指令外，请特别注意：

## 项目特定规则

1. 所有新文件必须在文件头部添加版权声明
2. 使用项目统一的错误处理模式
3. 遵循目录结构约定

## 禁止事项

- 不要修改 .env 文件
- 不要直接修改 node_modules
- 不要提交敏感信息`,
    },
    compaction: {
      disable: true,
    },
  },
}

console.log("\n覆盖build Agent配置:")
console.log(JSON.stringify(overrideBuildConfig, null, 2))

// ============================================================
// 第2部分：调试技巧
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第2部分：调试技巧")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 技巧1：查看系统提示词
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 可以在prompt文件中添加调试输出：
 *
 * // 在SystemPrompt.build()中添加
 * console.log("=== System Prompt ===")
 * console.log(parts.join("\n\n"))
 */

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 技巧2：追踪工具调用
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 在Tool.execute()中添加日志：
 *
 * export async function execute(input, context) {
 *   console.log(`[Tool] ${name} called with:`, input)
 *   const result = await doWork(input)
 *   console.log(`[Tool] ${name} result:`, result)
 *   return result
 * }
 */

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 技巧3：检查权限决策
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 权限检查的日志：
 *
 * function checkPermission(tool, input, permission) {
 *   console.log(`[Permission] Checking ${tool} with input:`, input)
 *   const result = evaluateRules(permission, tool, input)
 *   console.log(`[Permission] Result: ${result}`)
 *   return result
 * }
 */

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 技巧4：分析循环行为
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 追踪Prompt Loop的每一步：
 *
 * async function loop(sessionID) {
 *   let step = 0
 *   while (true) {
 *     step++
 *     console.log(`[Loop] Step ${step}`)
 *
 *     const response = await callLLM()
 *     console.log(`[Loop] Response has ${response.toolCalls.length} tool calls`)
 *
 *     if (!shouldContinue(response)) {
 *       console.log(`[Loop] Terminating: ${terminationReason}`)
 *       break
 *     }
 *   }
 * }
 */

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 技巧5：使用环境变量调试
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * OpenCode支持的环境变量：
 *
 * OPENCODE_DEBUG=1          启用调试模式
 * OPENCODE_LOG_LEVEL=debug  设置日志级别
 */

// ============================================================
// 第3部分：完整架构图
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第3部分：完整架构图")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * Agent系统完整架构图
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │                           OpenCode Architecture                          │
 * │                                                                          │
 * │  ┌─────────────┐                                                        │
 * │  │    User     │                                                        │
 * │  └──────┬──────┘                                                        │
 * │         │                                                                │
 * │         ▼                                                                │
 * │  ┌─────────────────────────────────────────────────────────────────┐   │
 * │  │                         CLI / TUI                               │   │
 * │  │  packages/opencode/src/cli/cmd/                                 │   │
 * │  └────────────────────────────┬────────────────────────────────────┘   │
 * │                               │                                          │
 * │                               ▼                                          │
 * │  ┌─────────────────────────────────────────────────────────────────┐   │
 * │  │                         Session                                  │   │
 * │  │  packages/opencode/src/session/                                 │   │
 * │  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │   │
 * │  │  │  index   │ │  prompt  │ │ processor│ │  system  │           │   │
 * │  │  │  会话管理 │ │ 循环控制 │ │ 响应处理 │ │ 提示词   │           │   │
 * │  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │   │
 * │  └────────────────────────────┬────────────────────────────────────┘   │
 * │                               │                                          │
 * │         ┌─────────────────────┼─────────────────────┐                  │
 * │         │                     │                     │                  │
 * │         ▼                     ▼                     ▼                  │
 * │  ┌────────────┐      ┌────────────┐      ┌────────────┐               │
 * │  │   Agent    │      │  Provider  │      │    Tool    │               │
 * │  │ agent.ts   │      │ provider.ts│      │  tool.ts   │               │
 * │  │────────────│      │────────────│      │────────────│               │
 * │  │ - Info     │      │ - Model    │      │ - Schema   │               │
 * │  │ - Permission│     │ - getModel │      │ - execute  │               │
 * │  │ - Prompt   │      │ - stream   │      │ - registry │               │
 * │  └────────────┘      └────────────┘      └────────────┘               │
 * │         │                   │                   │                      │
 * │         │                   │                   │                      │
 * │         └───────────────────┼───────────────────┘                      │
 * │                             │                                          │
 * │                             ▼                                          │
 * │  ┌─────────────────────────────────────────────────────────────────┐   │
 * │  │                       AI SDK (Vercel)                           │   │
 * │  │  streamText, generateObject, tool, jsonSchema                   │   │
 * │  └────────────────────────────┬────────────────────────────────────┘   │
 * │                               │                                          │
 * │                               ▼                                          │
 * │  ┌─────────────────────────────────────────────────────────────────┐   │
 * │  │                     AI Provider APIs                             │   │
 * │  │  Anthropic · OpenAI · Google · Azure · Mistral · Groq           │   │
 * │  └─────────────────────────────────────────────────────────────────┘   │
 * │                                                                          │
 * └─────────────────────────────────────────────────────────────────────────┘
 *
 *
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 数据流图
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 *   用户输入
 *      │
 *      ▼
 *   ┌──────────────────────────────────────────────┐
 *   │  1. Session.prompt(input)                    │
 *   │     - 创建用户消息                           │
 *   │     - 启动loop                               │
 *   └────────────────────────┬─────────────────────┘
 *                            │
 *                            ▼
 *   ┌──────────────────────────────────────────────┐
 *   │  2. SystemPrompt.build(model, provider)     │
 *   │     - header                                 │
 *   │     - instructions                           │
 *   │     - provider-specific                      │
 *   │     - environment                            │
 *   │     - custom (AGENTS.md)                     │
 *   │     - agent prompt                           │
 *   └────────────────────────┬─────────────────────┘
 *                            │
 *                            ▼
 *   ┌──────────────────────────────────────────────┐
 *   │  3. ToolRegistry.getTools(agent)            │
 *   │     - 根据permission过滤                     │
 *   │     - 转换为AI SDK格式                       │
 *   └────────────────────────┬─────────────────────┘
 *                            │
 *                            ▼
 *   ┌──────────────────────────────────────────────┐
 *   │  4. LLM.stream({ model, messages, tools })  │
 *   │     - 调用AI SDK                             │
 *   │     - 返回流式响应                           │
 *   └────────────────────────┬─────────────────────┘
 *                            │
 *                            ▼
 *   ┌──────────────────────────────────────────────┐
 *   │  5. SessionProcessor.process(stream)        │
 *   │     - 处理text-delta                         │
 *   │     - 处理tool-call                          │
 *   │     - 执行工具                               │
 *   │     - 检测doom loop                          │
 *   └────────────────────────┬─────────────────────┘
 *                            │
 *                    ┌───────┴───────┐
 *                    │               │
 *                    ▼               ▼
 *               有工具调用       无工具调用
 *                    │               │
 *                    ▼               ▼
 *              继续loop          返回结果
 */

// ============================================================
// 第4部分：苏格拉底式深入讨论
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第4部分：苏格拉底式深入讨论")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 问题1：Agent的"智能"边界在哪里？
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 思考：
 * - Agent能理解复杂的代码库架构吗？
 * - Agent能自主发现新的解决方案吗？
 * - Agent能评估多种方案并选择最优的吗？
 *
 * 追问：
 * - 这些"智能"来自Agent的设计，还是来自LLM的能力？
 * - 如果LLM能力提升，Agent需要改变设计吗？
 * - Agent的架构设计是为了弥补LLM的不足，还是利用LLM的优势？
 */

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 问题2：权限系统的安全性
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 思考：
 * - 如果Agent通过某种方式绕过了权限检查，会发生什么？
 * - 权限规则写得越严格，会不会限制Agent的能力？
 * - 如何平衡安全性和灵活性？
 *
 * 追问：
 * - 当前的权限系统是否有漏洞？
 * - 如果允许Agent修改自己的权限，会有什么风险？
 * - 用户如何信任Agent不会做危险操作？
 */

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 问题3：Prompt Loop的成本
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 思考：
 * - 每次loop都是一次LLM调用，成本如何控制？
 * - 如何判断一个任务是否值得继续loop？
 * - 用户如何知道当前花费了多少token？
 *
 * 追问：
 * - 如果实现"预算限制"，应该如何设计？
 * - Agent能否在执行前估算总成本？
 * - 如何避免用户意外产生高额费用？
 */

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 问题4：多Agent协作
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 思考：
 * - 当前OpenCode的Agent协作模式是什么？
 * - primary Agent如何决定调用哪个subagent？
 * - 多个Agent之间如何共享状态？
 *
 * 追问：
 * - 如果两个Agent对同一问题有不同看法，如何解决？
 * - Agent之间如何通信？直接还是通过消息队列？
 * - 如何避免Agent之间形成循环依赖？
 */

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 问题5：Agent的可测试性
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 思考：
 * - 如何测试Agent的行为是否正确？
 * - 如何mock LLM的响应？
 * - 如何测试Prompt Loop的边界条件？
 *
 * 追问：
 * - 测试覆盖率应该关注什么？代码行数还是行为场景？
 * - 如何确保修改提示词不会破坏现有功能？
 * - 如何做回归测试？
 */

// ============================================================
// Day 5 总结
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("Day 5 总结")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * 📋 Day 5 完整学习清单
 */

const learningChecklist = [
  { item: "理解Tool和Agent的本质区别", module: "5-A" },
  { item: "掌握Agent.Info Schema的各字段含义", module: "5-B" },
  { item: "理解primary和subagent的区别", module: "5-B" },
  { item: "掌握权限规则的配置方式", module: "5-B" },
  { item: "理解系统提示词的5层结构", module: "5-C" },
  { item: "能编写AGENTS.md", module: "5-C" },
  { item: "理解Prompt Loop的工作原理", module: "5-D" },
  { item: "理解SessionProcessor的职责", module: "5-D" },
  { item: "理解Doom Loop检测机制", module: "5-D" },
  { item: "能自定义Agent配置", module: "5-E" },
]

console.log("学习清单:\n")
learningChecklist.forEach((item, i) => {
  console.log(`  [ ] ${i + 1}. [${item.module}] ${item.item}`)
})

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 核心概念回顾
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

const coreConcepts = [
  {
    concept: "Agent vs Tool",
    definition: "Tool是单一能力的封装，Agent是多能力的编排者",
  },
  {
    concept: "ReAct Loop",
    definition: "Reasoning + Acting的循环：思考→行动→观察→思考",
  },
  {
    concept: "Permission System",
    definition: "定义Agent的能力边界：allow/deny/ask",
  },
  {
    concept: "System Prompt",
    definition: "Agent的灵魂：角色、能力、行为准则、工具描述",
  },
  {
    concept: "Prompt Loop",
    definition: "Agent的心跳：持续调用LLM直到任务完成",
  },
  {
    concept: "SessionProcessor",
    definition: "Agent的四肢：处理流式响应、执行工具、管理状态",
  },
  {
    concept: "Doom Loop",
    definition: "无限循环检测：防止Agent陷入重复调用",
  },
]

console.log("\n核心概念:\n")
coreConcepts.forEach((item) => {
  console.log(`  ${item.concept}:`)
  console.log(`    ${item.definition}`)
})

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 源码索引
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

const sourceCodeIndex = [
  { file: "packages/opencode/src/agent/agent.ts", description: "Agent定义和内置Agent" },
  { file: "packages/opencode/src/session/index.ts", description: "Session主文件" },
  { file: "packages/opencode/src/session/prompt.ts", description: "Prompt Loop实现" },
  { file: "packages/opencode/src/session/processor.ts", description: "SessionProcessor实现" },
  { file: "packages/opencode/src/session/system.ts", description: "系统提示词构建" },
  { file: "packages/opencode/src/permission/next.ts", description: "权限系统实现" },
  { file: "packages/opencode/src/tool/registry.ts", description: "工具注册表" },
]

console.log("\n源码索引:\n")
sourceCodeIndex.forEach((item) => {
  console.log(`  ${item.file}`)
  console.log(`    → ${item.description}`)
})

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 下一步学习建议
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

console.log("\n下一步学习建议:\n")
console.log("  1. 阅读源码")
console.log("     - 从agent/agent.ts开始，理解Agent的定义")
console.log("     - 然后读session/prompt.ts，理解Prompt Loop")
console.log("")
console.log("  2. 运行测试")
console.log("     cd packages/opencode && bun test test/agent/")
console.log("")
console.log("  3. 实践")
console.log("     - 创建一个自定义Agent")
console.log("     - 尝试不同的权限配置")
console.log("     - 编写AGENTS.md")
console.log("")
console.log("  4. 思考")
console.log("     - Agent系统的设计有哪些权衡？")
console.log("     - 如何改进现有的Agent架构？")
console.log("")

console.log("============================================================")
console.log("Day 5 完成！恭喜你掌握了Agent核心知识！")
console.log("============================================================")
console.log("")
console.log("明天我们将学习：上下文管理与MCP")
console.log("")
