/**
 * ============================================================
 * Day 5-D: Prompt Loop与SessionProcessor
 * ============================================================
 *
 * 核心观点：
 *
 *   Prompt Loop = Agent的心跳
 *   SessionProcessor = Agent的四肢
 *
 *   Loop负责"继续运行"
 *   Processor负责"处理响应"
 *
 * ============================================================
 */

import z from "zod"

// ============================================================
// 场景导入：Agent如何持续工作？
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("场景导入：Agent的持续工作")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 问题：Agent如何完成多步骤任务？
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 用户: "帮我重构这个文件"
 *
 * Agent需要：
 *   1. 读取文件
 *   2. 分析代码结构
 *   3. 制定重构计划
 *   4. 修改代码
 *   5. 运行测试
 *   6. 可能需要回退和重新修改
 *
 * 每一步都是一个LLM调用 + 工具调用
 * 谁来协调这些步骤？→ Prompt Loop
 */

// ============================================================
// 第1层：Prompt Loop的核心逻辑
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第1层：Prompt Loop的核心逻辑")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * Prompt Loop的伪代码
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 源码位置: packages/opencode/src/session/prompt.ts
 *
 * 核心函数: loop(sessionID)
 *
 * async function loop(sessionID) {
 *   while (true) {
 *     // 1. 获取会话状态
 *     const session = await Session.get(sessionID)
 *
 *     // 2. 构建消息上下文
 *     const messages = await buildMessages(session)
 *
 *     // 3. 调用LLM
 *     const response = await LLM.stream({
 *       model: session.model,
 *       messages: messages,
 *       tools: getAvailableTools(session.agent)
 *     })
 *
 *     // 4. 处理响应
 *     const result = await processResponse(response)
 *
 *     // 5. 判断是否继续
 *     if (result.done) {
 *       break
 *     }
 *   }
 * }
 */

// 简化版的Prompt Loop实现
namespace PromptLoop {
  // 会话状态
  interface Session {
    id: string
    messages: Message[]
    step: number
    maxSteps: number
  }

  interface Message {
    role: "user" | "assistant" | "system"
    content: string
    toolCalls?: ToolCall[]
  }

  interface ToolCall {
    id: string
    name: string
    input: Record<string, unknown>
    result?: unknown
  }

  interface LoopResult {
    done: boolean
    message?: Message
  }

  /**
   * 核心Loop函数
   *
   * 这是Agent持续工作的核心
   */
  async function loop(session: Session): Promise<void> {
    console.log("开始Prompt Loop...\n")

    while (session.step < session.maxSteps) {
      session.step++
      console.log(`[步骤 ${session.step}/${session.maxSteps}]`)

      // 1. 调用LLM
      console.log("  → 调用LLM...")
      const response = await callLLM(session)

      // 2. 处理响应
      console.log("  → 处理响应...")
      const result = await processResponse(session, response)

      // 3. 判断是否继续
      if (result.done) {
        console.log("  → 任务完成，退出循环")
        break
      }

      console.log("  → 继续下一轮...")
    }

    if (session.step >= session.maxSteps) {
      console.log("\n达到最大步数限制，强制退出")
    }

    console.log("\nPrompt Loop结束")
  }

  // 模拟LLM调用
  async function callLLM(session: Session): Promise<Message> {
    // 实际实现会调用AI SDK
    return {
      role: "assistant",
      content: "这是一个模拟的LLM响应",
    }
  }

  // 处理响应
  async function processResponse(session: Session, response: Message): Promise<LoopResult> {
    // 如果有工具调用，执行工具
    if (response.toolCalls && response.toolCalls.length > 0) {
      console.log(`  → 执行 ${response.toolCalls.length} 个工具调用`)
      return { done: false }
    }

    // 如果没有工具调用，任务完成
    return { done: true, message: response }
  }

  // 导出（命名空间内的函数已自动可用）
}

console.log("--- Prompt Loop演示 ---\n")

const demoSession = {
  id: "session-1",
  messages: [],
  step: 0,
  maxSteps: 3,
}

// 注释掉实际运行，因为是模拟
// await PromptLoop.loop(demoSession)

console.log("（演示代码，未实际执行LLM调用）")

// ============================================================
// 第2层：SessionProcessor详解
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第2层：SessionProcessor详解")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * SessionProcessor的职责
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 源码位置: packages/opencode/src/session/processor.ts
 *
 * SessionProcessor负责：
 *
 * 1. 处理流式响应
 *    - 逐字显示文本
 *    - 实时更新工具调用状态
 *
 * 2. 管理工具执行
 *    - 执行工具调用
 *    - 处理工具结果
 *    - 处理权限检查
 *
 * 3. 状态管理
 *    - 更新消息状态
 *    - 处理错误和重试
 *
 * 4. 循环控制
 *    - 决定是否继续循环
 *    - 处理doom loop检测
 */

// SessionProcessor的结构
namespace SessionProcessor {
  // 处理器状态
  interface ProcessorState {
    step: number
    toolCalls: Map<string, ToolCallState>
    snapshot?: string
    blocked: boolean
    attempt: number
    needsCompaction: boolean
  }

  interface ToolCallState {
    id: string
    toolName: string
    input: Record<string, unknown>
    status: "pending" | "running" | "success" | "error"
    result?: unknown
    error?: string
  }

  /**
   * 核心处理函数
   *
   * 源码: processor.ts:45-250
   */
  async function process(streamInput: unknown, state: ProcessorState): Promise<void> {
    // 处理流式响应
    // for await (const value of stream.fullStream) {
    //   switch (value.type) {
    //     case "start":
    //       // 开始处理
    //       break
    //     case "text-delta":
    //       // 文本增量更新
    //       break
    //     case "tool-call":
    //       // 工具调用
    //       break
    //     case "finish":
    //       // 处理完成
    //       break
    //   }
    // }
  }
}

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 流式响应处理
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 流式响应的事件类型：
 *
 * ┌─────────────────────────────────────────────────────┐
 * │ 事件类型              │ 说明                        │
 * ├─────────────────────────────────────────────────────┤
 * │ start                 │ LLM开始生成                 │
 * │ text-delta            │ 文本增量（一个字符或单词）   │
 * │ reasoning-start       │ 推理开始（Claude thinking）  │
 * │ reasoning-delta       │ 推理内容增量                │
 * │ reasoning-end         │ 推理结束                    │
 * │ tool-input-start      │ 工具输入开始                │
 * │ tool-input-delta      │ 工具参数增量                │
 * │ tool-input-end        │ 工具参数完成                │
 * │ tool-call             │ 工具调用就绪                │
 * │ finish                │ LLM生成完成                 │
 * └─────────────────────────────────────────────────────┘
 */

// 流式事件处理示例
function demoStreamProcessing() {
  console.log("\n--- 流式事件处理示例 ---\n")

  // 模拟事件序列
  const events = [
    { type: "start" },
    { type: "text-delta", text: "我" },
    { type: "text-delta", text: "需要" },
    { type: "text-delta", text: "读取" },
    { type: "tool-input-start", id: "call_1", toolName: "read" },
    { type: "tool-input-delta", text: '{"path":' },
    { type: "tool-input-delta", text: ' "src/' },
    { type: "tool-input-delta", text: 'index.ts"}' },
    { type: "tool-input-end", id: "call_1" },
    { type: "tool-call", toolCallId: "call_1", toolName: "read", input: { path: "src/index.ts" } },
  ]

  let currentText = ""
  let currentToolInput = ""

  for (const event of events) {
    switch (event.type) {
      case "start":
        console.log("LLM开始生成...")
        break
      case "text-delta":
        if (event.text) {
          currentText += event.text
          process.stdout.write(event.text)
        }
        break
      case "tool-input-start":
        console.log(`\n\n工具调用开始: ${event.toolName}`)
        currentToolInput = ""
        break
      case "tool-input-delta":
        currentToolInput += event.text
        break
      case "tool-call":
        console.log(`工具调用就绪: ${event.toolName}`)
        console.log(`参数: ${currentToolInput}`)
        break
    }
  }
}

demoStreamProcessing()

// ============================================================
// 第3层：工具执行流程
// ============================================================

console.log("\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第3层：工具执行流程")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 工具执行的完整流程
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 源码: processor.ts:126-250
 *
 * ┌─────────────────────────────────────────────────────────────┐
 * │                    工具执行流程                              │
 * │                                                              │
 * │  tool-call事件                                               │
 * │       │                                                      │
 * │       ▼                                                      │
 * │  ┌─────────────┐                                            │
 * │  │ 1. 权限检查 │                                            │
 * │  └──────┬──────┘                                            │
 * │         │                                                    │
 * │    ┌────┴────┐                                              │
 * │    │         │                                              │
 * │    ▼         ▼                                              │
 * │  allow    deny/ask                                          │
 * │    │         │                                              │
 * │    │    ┌────┴────┐                                         │
 * │    │    │         │                                         │
 * │    │  拒绝执行  询问用户                                    │
 * │    │    │         │                                         │
 * │    │    └────┬────┘                                         │
 * │    │         │                                              │
 * │    ▼         ▼                                              │
 * │  ┌─────────────┐                                            │
 * │  │ 2. 执行工具 │                                            │
 * │  └──────┬──────┘                                            │
 * │         │                                                    │
 * │    ┌────┴────┐                                              │
 * │    │         │                                              │
 * │    ▼         ▼                                              │
 * │  成功      失败                                              │
 * │    │         │                                              │
 * │    │    ┌────┴────┐                                         │
 * │    │    │         │                                         │
 * │    │  重试    返回错误                                       │
 * │    │    │         │                                         │
 * │    │    └────┬────┘                                         │
 * │    │         │                                              │
 * │    ▼         ▼                                              │
 * │  ┌─────────────┐                                            │
 * │  │ 3. 更新状态 │                                            │
 * │  └──────┬──────┘                                            │
 * │         │                                                    │
 * │         ▼                                                    │
 * │  ┌─────────────┐                                            │
 * │  │ 4. 返回结果 │                                            │
 * │  └─────────────┘                                            │
 * │                                                              │
 * └─────────────────────────────────────────────────────────────┘
 */

// 工具执行的模拟
namespace ToolExecution {
  interface ToolCall {
    id: string
    toolName: string
    input: Record<string, unknown>
  }

  interface PermissionResult {
    allowed: boolean
    reason?: string
  }

  interface ToolResult {
    success: boolean
    output?: unknown
    error?: string
  }

  /**
   * 权限检查
   */
  function checkPermission(toolName: string, input: Record<string, unknown>): PermissionResult {
    // 简化：假设都有权限
    return { allowed: true }
  }

  /**
   * 执行工具
   */
  async function executeTool(toolName: string, input: Record<string, unknown>): Promise<ToolResult> {
    console.log(`    执行工具: ${toolName}`)
    console.log(`    参数: ${JSON.stringify(input)}`)

    // 模拟工具执行
    await new Promise((resolve) => setTimeout(resolve, 100))

    // 返回结果
    return {
      success: true,
      output: `工具 ${toolName} 执行成功`,
    }
  }

  /**
   * 完整的工具执行流程
   */
  async function processToolCall(toolCall: ToolCall): Promise<ToolResult> {
    console.log(`\n  [工具调用] ${toolCall.toolName}`)

    // 1. 权限检查
    const permission = checkPermission(toolCall.toolName, toolCall.input)
    if (!permission.allowed) {
      console.log(`    权限拒绝: ${permission.reason}`)
      return { success: false, error: "Permission denied" }
    }

    // 2. 执行工具
    const result = await executeTool(toolCall.toolName, toolCall.input)

    // 3. 返回结果
    console.log(`    结果: ${result.success ? "成功" : "失败"}`)
    return result
  }
}

// ============================================================
// 第4层：Doom Loop检测
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第4层：Doom Loop检测")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 什么是Doom Loop？
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * Doom Loop = 无限循环
 *
 * 场景：
 *   Agent调用工具A → 失败 → 重试 → 失败 → 重试 → ...
 *
 * 可能的原因：
 *   1. 工具有bug
 *   2. 参数格式错误
 *   3. Agent理解错误，一直在用错误的参数调用
 *
 * OpenCode的解决方案：
 *   检测连续相同工具调用，达到阈值后询问用户
 */

// Doom Loop检测逻辑
namespace DoomLoopDetection {
  const THRESHOLD = 3 // 连续3次相同工具调用视为doom loop

  interface ToolCall {
    toolName: string
    input: Record<string, unknown>
  }

  /**
   * 检测是否陷入doom loop
   *
   * 源码: processor.ts:143-165
   */
  function detectDoomLoop(recentToolCalls: ToolCall[]): boolean {
    if (recentToolCalls.length < THRESHOLD) {
      return false
    }

    // 检查最近THRESHOLD次调用是否都是同一个工具
    const lastCalls = recentToolCalls.slice(-THRESHOLD)
    const firstTool = lastCalls[0]?.toolName

    const allSameTool = lastCalls.every((call) => call.toolName === firstTool)

    return allSameTool
  }

  // 测试
  const testCases = [
    {
      name: "正常调用",
      calls: [
        { toolName: "read", input: {} },
        { toolName: "edit", input: {} },
        { toolName: "bash", input: {} },
      ],
    },
    {
      name: "Doom Loop",
      calls: [
        { toolName: "read", input: {} },
        { toolName: "read", input: {} },
        { toolName: "read", input: {} },
      ],
    },
  ]

  console.log("--- Doom Loop检测测试 ---\n")
  for (const tc of testCases) {
    const isDoomLoop = detectDoomLoop(tc.calls)
    console.log(`${tc.name}: ${isDoomLoop ? "检测到Doom Loop!" : "正常"}`)
  }
}

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * Doom Loop的处理
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 检测到Doom Loop后：
 *
 * 1. 标记为blocked
 * 2. 询问用户是否继续
 * 3. 如果用户选择停止，退出循环
 * 4. 如果用户选择继续，重置计数器
 */

// ============================================================
// 第5层：循环终止条件
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第5层：循环终止条件")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 循环终止的所有情况
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * ┌─────────────────────────────────────────────────────────────┐
 * │                     终止条件                                │
 * ├─────────────────────────────────────────────────────────────┤
 * │ 1. LLM没有返回工具调用                                      │
 * │    - Agent认为任务已完成                                    │
 * │    - 返回最终文本回复                                       │
 * ├─────────────────────────────────────────────────────────────┤
 * │ 2. 达到最大步数                                             │
 * │    - 防止无限循环                                           │
 * │    - 可通过Agent.steps配置                                  │
 * ├─────────────────────────────────────────────────────────────┤
 * │ 3. 用户中断                                                 │
 * │    - 按Ctrl+C                                               │
 * │    - 点击停止按钮                                           │
 * ├─────────────────────────────────────────────────────────────┤
 * │ 4. Doom Loop                                                │
 * │    - 检测到重复调用                                         │
 * │    - 用户选择停止                                           │
 * ├─────────────────────────────────────────────────────────────┤
 * │ 5. 严重错误                                                 │
 * │    - LLM API错误                                            │
 * │    - 系统错误                                               │
 * ├─────────────────────────────────────────────────────────────┤
 * │ 6. noReply模式                                              │
 * │    - 只发送消息，不等待回复                                  │
 * └─────────────────────────────────────────────────────────────┘
 */

// 循环终止判断
function shouldContinueLoop(result: {
  hasToolCalls: boolean
  step: number
  maxSteps: number
  blocked: boolean
  aborted: boolean
}): boolean {
  // 检查各种终止条件
  if (!result.hasToolCalls) {
    console.log("终止原因: LLM没有返回工具调用")
    return false
  }

  if (result.step >= result.maxSteps) {
    console.log("终止原因: 达到最大步数")
    return false
  }

  if (result.blocked) {
    console.log("终止原因: Doom Loop被阻止")
    return false
  }

  if (result.aborted) {
    console.log("终止原因: 用户中断")
    return false
  }

  return true
}

// ============================================================
// 总结与UML图
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("总结")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * UML时序图：Prompt Loop完整流程
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * User    Session    PromptLoop    LLM    Processor    Tool
 *   │        │           │          │         │         │
 *   │ 发送消息 │           │          │         │         │
 *   │───────>│           │          │         │         │
 *   │        │           │          │         │         │
 *   │        │ prompt()  │          │         │         │
 *   │        │──────────>│          │         │         │
 *   │        │           │          │         │         │
 *   │        │           │ loop()   │         │         │
 *   │        │           │──┐       │         │         │
 *   │        │           │  │ while │         │         │
 *   │        │           │<─┘       │         │         │
 *   │        │           │          │         │         │
 *   │        │           │ stream() │         │         │
 *   │        │           │─────────>│         │         │
 *   │        │           │          │         │         │
 *   │        │           │ fullStream│        │         │
 *   │        │           │<─────────│         │         │
 *   │        │           │          │         │         │
 *   │        │           │ process()│         │         │
 *   │        │           │──────────────────────>│      │
 *   │        │           │          │         │         │
 *   │        │           │          │    tool-call     │
 *   │        │           │          │         │────────>│
 *   │        │           │          │         │         │
 *   │        │           │          │         │  result │
 *   │        │           │          │         │<────────│
 *   │        │           │          │         │         │
 *   │        │           │ continue?│         │         │
 *   │        │           │<─────────────────────│      │
 *   │        │           │          │         │         │
 *   │        │           │ yes → 下轮循环      │         │
 *   │        │           │ no → 退出           │         │
 *   │        │           │          │         │         │
 *   │ 返回结果│           │          │         │         │
 *   │<───────│           │          │         │         │
 *   │        │           │          │         │         │
 *
 *
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 类图：核心组件关系
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * ┌────────────────┐      ┌────────────────┐
 * │    Session     │      │  PromptLoop    │
 * │────────────────│      │────────────────│
 * │ - id           │──────│ - loop()       │
 * │ - messages     │      │ - shouldCont() │
 * │ - step         │      └───────┬────────┘
 * │ - maxSteps     │              │
 * └────────────────┘              │ uses
 *                                 ▼
 * ┌────────────────┐      ┌────────────────┐
 * │      LLM       │      │  Processor     │
 * │────────────────│      │────────────────│
 * │ + stream()     │<─────│ + process()    │
 * │ + fullStream   │      │ + toolCalls    │
 * └────────────────┘      │ + blocked      │
 *                         └───────┬────────┘
 *                                 │ executes
 *                                 ▼
 *                         ┌────────────────┐
 *                         │     Tool       │
 *                         │────────────────│
 *                         │ + execute()    │
 *                         └────────────────┘
 */

/**
 * 📋 Day 5-D 学习清单
 */
const learningChecklist = [
  "能解释Prompt Loop的工作原理",
  "理解SessionProcessor的职责",
  "掌握流式响应的处理方式",
  "理解Doom Loop检测机制",
  "知道所有循环终止条件",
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
 * 1. 如果Prompt Loop在执行工具时突然崩溃，会发生什么？
 *    提示：考虑错误恢复、状态持久化
 *
 * 2. 为什么Doom Loop检测阈值是3而不是其他数字？
 *    提示：考虑误报率、用户体验
 *
 * 3. 如果LLM返回了非法的工具调用（不存在的工具），如何处理？
 *    提示：考虑错误处理、用户提示
 *
 * 4. 流式响应的好处是什么？为什么不等待完整响应？
 *    提示：考虑用户体验、内存使用
 *
 * 5. 如何实现"暂停"功能，让用户可以暂停Agent的执行？
 *    提示：考虑AbortController、状态保存
 */

console.log("\n============================================================")
console.log("Day 5-D 完成！")
console.log("============================================================")
console.log("")
console.log("核心要点:")
console.log("  Prompt Loop = Agent的心跳（持续运行）")
console.log("  SessionProcessor = Agent的四肢（处理响应）")
console.log("  Doom Loop检测 = 防止无限循环")
console.log("")
