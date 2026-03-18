/**
 * ============================================================
 * Day 4: Provider系统完整学习指南
 * ============================================================
 *
 * 核心观点（读完这句话就懂了80%）：
 *
 *   Provider系统 = 适配器模式的大规模工程实践
 *
 *   向上：为Agent提供统一接口（不管用什么模型，代码都一样）
 *   向下：适配不同AI平台的差异（Anthropic/OpenAI/Google各有不同）
 *   价值：切换AI模型像换电池一样简单
 *
 * 接下来所有内容都是这个观点的展开证明。
 *
 * ============================================================
 */

import z from "zod"

// ============================================================
// 场景导入：为什么我们需要Provider？
// ============================================================

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 思考实验：没有Provider的世界
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 假设你正在写一个AI Agent，你想让它既能用Claude又能用GPT。
 *
 * 没有Provider抽象，你的代码会变成这样：
 */

// ❌ 没有Provider的代码（反面教材）
async function callAIWithoutProvider(model: string, prompt: string) {
  if (model.startsWith("claude")) {
    // Claude的API格式
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY!,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: model,
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }],
      }),
    })
    const data = await response.json()
    return data.content[0].text // Claude的响应格式
  } else if (model.startsWith("gpt")) {
    // OpenAI的API格式（完全不同！）
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: "user", content: prompt }],
      }),
    })
    const data = await response.json()
    return data.choices[0].message.content // OpenAI的响应格式（又不一样！）
  } else if (model.startsWith("gemini")) {
    // Gemini又是另一套格式...
  }
  // 每新增一个平台，都要加一个else if分支！
}

/**
 * 问题很明显：
 *
 * 1. 代码膨胀：每个平台一个分支
 * 2. 测试困难：要测所有分支
 * 3. 维护噩梦：API变了要改多处
 * 4. 违反开闭原则：对修改开放，对扩展关闭
 *
 * 第一性原理追问：
 *
 *   为什么这些代码会混乱？
 *   → 因为不同平台的API格式不同
 *   → 为什么API格式不同是个问题？
 *   → 因为业务逻辑（处理prompt）和基础设施（调用API）耦合了
 *   → 为什么要分离？
 *   → 因为业务逻辑稳定，基础设施多变
 *   → 这带来什么价值？
 *   → 业务逻辑可以独立演进，基础设施可以随意替换
 *
 * 这就是Provider存在的意义：
 *   分离"我要做什么"（调用AI）和"怎么做"（调用哪个API）
 */

// ✅ 有Provider的代码
async function callAIWithProvider(model: string, prompt: string, provider: any) {
  const languageModel = provider.getLanguageModel(model)
  const result = await languageModel.doGenerate({
    messages: [{ role: "user", content: prompt }],
  })
  return result.text // 统一的返回格式！
}

// ============================================================
// 第1层：最小概念理解（15分钟）
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第1层：最小概念")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 概念模型：Provider只做一件事
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 
 * Provider = 翻译官
 * 
 * ┌─────────┐                    ┌─────────────┐
 * │  Agent  │  "帮我调用AI"      │   Provider  │
 * │         │ ─────────────────> │   (翻译官)  │
 * │ (只懂   │                    │             │
 * │  一种   │ <───────────────── │ "翻译成不同 │
 │  语言)  │  "统一格式返回"      │  API格式"   │
 * └─────────┘                    └─────────────┘
 *                                      │
 *                    ┌─────────────────┼─────────────────┐
 *                    ▼                 ▼                 ▼
 *              ┌──────────┐    ┌──────────┐    ┌──────────┐
 *              │ Anthropic│    │  OpenAI  │    │  Google  │
 *              │ (法语)   │    │ (英语)   │    │ (德语)   │
 *              └──────────┘    └──────────┘    └──────────┘
 * 
 * Agent不需要知道自己在和哪个AI平台对话，
 * Provider负责把Agent的"通用请求"翻译成"特定API请求"。
 */

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 最小接口定义
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 如果要实现一个最小可用的Provider，只需要这些：
 */

// 第1版：最小可行Provider（只有核心字段）
namespace ProviderV1 {
  // 一个AI平台的最小信息
  export interface Provider {
    id: string // 唯一标识，如 "anthropic"
    name: string // 显示名称，如 "Anthropic"
  }

  // 一个模型的最小信息
  export interface Model {
    id: string // 模型ID，如 "claude-3-sonnet"
    providerId: string // 属于哪个Provider
  }

  // 最小的调用接口
  export interface LanguageModel {
    modelId: string
    generate(prompt: string): Promise<string>
  }
}

console.log("ProviderV1 最小接口定义完成 ✓")

/**
 * 🎯 练习1：理解最小概念（2分钟）
 *
 * 问：如果只保留两个字段，Model最少需要哪两个？为什么？
 *
 * 答：
 * - id: 因为要唯一标识一个模型
 * - providerId: 因为要知道去哪个平台调用
 *
 * 没有这两个，系统无法定位到具体的模型。
 */

// ============================================================
// 第2层：核心实现（30分钟）
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第2层：核心实现")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 进展：有了最小概念，我们需要什么？
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 上一步：Provider能唯一标识一个模型
 *
 * 这还不够，因为：
 * - Agent需要知道模型能不能调用工具（否则会发工具调用请求然后失败）
 * - 用户需要知道模型的价格（做成本决策）
 * - 系统需要知道上下文限制（防止发送超长消息）
 *
 * 所以这一层我们添加：模型能力声明
 */

// 第2版：添加能力声明
namespace ProviderV2 {
  // 模型能力：这个模型"能做什么"
  export interface Capabilities {
    // 核心能力（最常用的3个）
    toolcall: boolean // 能否调用工具？Agent必须知道！
    attachment: boolean // 能否处理附件（图片/PDF）？
    reasoning: boolean // 是否支持推理模式（如Claude的thinking）？

    // 输入输出模态
    input: {
      text: boolean
      image: boolean
      pdf: boolean
    }
    output: {
      text: boolean
    }
  }

  // 模型成本：这个模型"多少钱"
  export interface Cost {
    input: number // 每百万token的输入价格（美元）
    output: number // 每百万token的输出价格（美元）
  }

  // 模型限制：这个模型"有多大空间"
  export interface Limit {
    context: number // 最大上下文长度
    output: number // 最大输出长度
  }

  // 完整的Model定义
  export interface Model {
    id: string
    providerId: string
    name: string

    // 新增：能力声明
    capabilities: Capabilities
    cost: Cost
    limit: Limit
  }
}

/**
 * 🎯 练习2：能力判断（5分钟）
 *
 * 阅读以下场景，判断是否需要检查capability：
 */

// 场景A：Agent想读取一个PDF文件
function scenarioA(model: ProviderV2.Model) {
  if (!model.capabilities.input.pdf) {
    // Q: 这个检查必要吗？
    // A: 必要！如果不检查就发送PDF，API会报错
    return "这个模型不支持PDF输入"
  }
  // 继续处理PDF
}

// 场景B：用户要求用工具读取文件
function scenarioB(model: ProviderV2.Model) {
  if (!model.capabilities.toolcall) {
    // Q: 这个检查必要吗？
    // A: 必要！GPT-4V可以处理图片但不一定支持工具调用
    return "这个模型不支持工具调用"
  }
  // 继续工具调用
}

// 场景C：用户问"这个模型贵不贵？"
function scenarioC(model: ProviderV2.Model) {
  // Q: 需要检查capability吗？
  // A: 不需要！这是查询cost，不是capability
  return `输入$${model.cost.input}/M，输出$${model.cost.output}/M`
}

console.log("场景分析完成 ✓")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 现在展示完整Schema（你已经有上下文了）
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

// 完整版：与源码一致的Schema
namespace Provider {
  // 能力声明（完整版）
  export const Capabilities = z.object({
    temperature: z.boolean(),
    reasoning: z.boolean(),
    attachment: z.boolean(),
    toolcall: z.boolean(),
    input: z.object({
      text: z.boolean(),
      audio: z.boolean(),
      image: z.boolean(),
      video: z.boolean(),
      pdf: z.boolean(),
    }),
    output: z.object({
      text: z.boolean(),
      audio: z.boolean(),
      image: z.boolean(),
      video: z.boolean(),
      pdf: z.boolean(),
    }),
    interleaved: z.union([z.boolean(), z.object({ field: z.enum(["reasoning_content", "reasoning_details"]) })]),
  })

  // 成本信息
  export const Cost = z.object({
    input: z.number(),
    output: z.number(),
    cache: z.object({
      read: z.number(),
      write: z.number(),
    }),
    experimentalOver200K: z
      .object({
        input: z.number(),
        output: z.number(),
        cache: z.object({ read: z.number(), write: z.number() }),
      })
      .optional(),
  })

  // 限制信息
  export const Limit = z.object({
    context: z.number(),
    output: z.number(),
  })

  // API信息
  export const API = z.object({
    id: z.string(),
    url: z.string(),
    npm: z.string(),
  })

  // 模型状态
  export const Status = z.enum(["alpha", "beta", "deprecated", "active"])

  // 完整的Model Schema
  export const Model = z.object({
    id: z.string(),
    providerID: z.string(),
    api: API,
    name: z.string(),
    family: z.string().optional(),
    capabilities: Capabilities,
    cost: Cost,
    limit: Limit,
    status: Status,
    options: z.record(z.string(), z.any()),
    headers: z.record(z.string(), z.string()),
    release_date: z.string(),
    variants: z.record(z.string(), z.record(z.string(), z.any())).optional(),
  })

  // Provider信息
  export const Info = z.object({
    id: z.string(),
    name: z.string(),
    source: z.enum(["env", "config", "custom", "api"]),
    env: z.string().array(),
    key: z.string().optional(),
    options: z.record(z.string(), z.any()),
    models: z.record(z.string(), Model),
  })

  export type Model = z.infer<typeof Model>
  export type Info = z.infer<typeof Info>
  export type Capabilities = z.infer<typeof Capabilities>
  export type Cost = z.infer<typeof Cost>
  export type Limit = z.infer<typeof Limit>
}

console.log("完整Schema定义完成 ✓")

// ============================================================
// 第3层：工程细节（45分钟）
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第3层：工程细节")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 过渡：有了模型定义，Agent如何调用？
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 上一步：定义了Model的结构（能力、成本、限制）
 *
 * 新问题：Agent手里的消息格式，和不同平台要求的格式不一样
 *
 * 例如：
 * - Anthropic要求system消息单独传
 * - OpenAI要求system消息放在messages数组里
 * - Mistral要求tool_call_id必须是9位字母数字
 *
 * 这就是Transform层的作用：消息格式转换
 */

// ------------------------------------------------------------
// 3.1 统一消息格式
// ------------------------------------------------------------

/**
 * OpenCode内部使用统一的消息格式
 *
 * 这个格式参考了AI SDK的标准，大多数平台都能接受
 */

namespace Message {
  // 消息角色
  export type Role = "system" | "user" | "assistant"

  // 文本内容
  export const TextPart = z.object({
    type: z.literal("text"),
    text: z.string(),
  })

  // 图片内容
  export const ImagePart = z.object({
    type: z.literal("image"),
    image: z.union([z.string(), z.instanceof(URL)]),
    mimeType: z.string().optional(),
  })

  // 工具调用
  export const ToolCallPart = z.object({
    type: z.literal("tool-call"),
    toolCallId: z.string(),
    toolName: z.string(),
    args: z.record(z.string(), z.any()),
  })

  // 工具结果
  export const ToolResultPart = z.object({
    type: z.literal("tool-result"),
    toolCallId: z.string(),
    toolName: z.string(),
    result: z.any(),
    isError: z.boolean().optional(),
  })

  // 内容部分的联合类型
  export const ContentPart = z.discriminatedUnion("type", [TextPart, ImagePart, ToolCallPart, ToolResultPart])

  // 用户消息
  export const UserMessage = z.object({
    role: z.literal("user"),
    content: z.union([z.string(), z.array(ContentPart)]),
  })

  // 助手消息
  export const AssistantMessage = z.object({
    role: z.literal("assistant"),
    content: z.union([z.string(), z.array(ContentPart)]),
  })

  // 系统消息
  export const SystemMessage = z.object({
    role: z.literal("system"),
    content: z.string(),
  })

  // 统一消息类型
  export const Message = z.discriminatedUnion("role", [SystemMessage, UserMessage, AssistantMessage])

  export type Message = z.infer<typeof Message>
  export type ContentPart = z.infer<typeof ContentPart>
}

console.log("统一消息格式定义完成 ✓")

// ------------------------------------------------------------
// 3.2 Transform：为什么需要转换？
// ------------------------------------------------------------

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 场景：Mistral API报错
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 错误日志：
 *   Error: invalid tool_call_id format
 *   Expected: 9 alphanumeric characters
 *   Got: "call_abc123def456" (too long)
 *
 * 原因分析：
 *   Mistral要求tool_call_id必须是恰好9个字母或数字
 *   但其他平台没有这个限制
 *
 * 解决方案：在Transform层统一处理
 */

// Transform示例：处理Mistral的特殊要求
function transformForMistral(toolCallId: string): string {
  // 移除非字母数字字符
  let id = toolCallId.replace(/[^a-zA-Z0-9]/g, "")
  // 截取或填充到9位
  id = id.substring(0, 9).padEnd(9, "0")
  return id
}

// 测试
const originalId = "call_abc123def456"
const transformedId = transformForMistral(originalId)
console.log(`Mistral Transform: "${originalId}" → "${transformedId}"`)

/**
 * 🎯 练习3：诊断Transform问题（10分钟）
 *
 * 场景：用户报告了一个错误
 *
 * 错误信息：
 *   Error: message content cannot be empty
 *   Provider: anthropic
 *
 * 用户的消息序列：
 *   [
 *     { role: "user", content: "你好" },
 *     { role: "assistant", content: "" },  // ← 这里是空的
 *     { role: "user", content: "请继续" },
 *   ]
 *
 * 问题：
 *   1. 为什么会报错？（提示：Anthropic不支持空消息）
 *   2. Transform层应该如何处理？
 */

// 你的答案在这里：
function handleEmptyMessage(messages: any[]): any[] {
  // 实现你的解决方案...

  // 参考答案：过滤掉空消息，或者用占位符替换
  return messages.filter((msg) => {
    if (typeof msg.content === "string") return msg.content.trim() !== ""
    if (Array.isArray(msg.content)) return msg.content.length > 0
    return true
  })
}

// 测试你的函数
const testMessages = [
  { role: "user", content: "你好" },
  { role: "assistant", content: "" },
  { role: "user", content: "请继续" },
]
const fixedMessages = handleEmptyMessage(testMessages)
console.log(`修复后的消息数量: ${fixedMessages.length} (原来是 ${testMessages.length})`)

// ------------------------------------------------------------
// 3.3 流式响应：用户体验的关键
// ------------------------------------------------------------

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 为什么流式响应如此重要？
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 非流式：
 *   用户: "解释什么是递归"
 *   [等待 10 秒]
 *   AI: "递归是一种编程技术..."（一次性显示全部）
 *
 * 流式：
 *   用户: "解释什么是递归"
 *   AI: "递归" (0.1秒后)
 *   AI: "是一种" (0.2秒后)
 *   AI: "编程技术" (0.3秒后)
 *   ...
 *
 * 用户体验差异：
 *   - 感知延迟：10秒 vs 0.1秒（100倍！）
 *   - 心理感受：焦虑等待 vs 即时反馈
 *   - 可操作性：无法中断 vs 可以随时停止
 */

// 模拟流式响应（同步演示，展示概念）
function demoStreaming() {
  console.log("\n--- 流式响应演示 ---")
  console.log("用户: 请用一句话解释Provider系统\n")

  // 实际流式响应是这样的：
  // 每个字符逐步显示，这里用数组模拟
  const chunks = ["Provider", "是", "统一", "不同", "AI", "平台", "接口", "的", "抽象层"]
  let result = "AI: "
  for (const chunk of chunks) {
    result += chunk
  }
  console.log(result + " (流式逐字显示)")
  console.log("")
}

// 运行演示
demoStreaming()

/**
 * 流式响应的技术实现：
 *
 * ┌──────────┐     ┌──────────┐     ┌──────────┐
 * │  AI API  │ ──> │ AI SDK   │ ──> │ OpenCode │
 * │ (服务端) │     │ (客户端) │     │  (UI)    │
 * └──────────┘     └──────────┘     └──────────┘
 *      │                │                │
 *      │ SSE Stream     │ textStream     │ 事件更新
 *      │ event: delta   │ yield chunk    │ 重新渲染
 *      ▼                ▼                ▼
 *
 * SSE = Server-Sent Events
 * 客户端通过HTTP长连接，持续接收服务端推送的数据
 */

// ------------------------------------------------------------
// 3.4 Provider的核心API
// ------------------------------------------------------------

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * Provider命名空间提供的核心函数
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 源码位置: packages/opencode/src/provider/provider.ts
 */

// 简化版Provider管理器
class ProviderManager {
  private providers: Map<string, Provider.Info> = new Map()
  private models: Map<string, Provider.Model> = new Map()

  // 注册Provider
  register(info: Provider.Info) {
    this.providers.set(info.id, info)
    for (const [modelId, model] of Object.entries(info.models)) {
      const key = `${info.id}/${modelId}`
      this.models.set(key, model as Provider.Model)
    }
    console.log(`✓ 注册Provider: ${info.name} (${Object.keys(info.models).length}个模型)`)
  }

  // 获取所有Provider
  list(): Provider.Info[] {
    return Array.from(this.providers.values())
  }

  // 获取指定Provider
  get(id: string): Provider.Info | undefined {
    return this.providers.get(id)
  }

  // 获取指定模型
  getModel(providerId: string, modelId: string): Provider.Model | undefined {
    return this.models.get(`${providerId}/${modelId}`)
  }

  // 查找模型（支持模糊匹配）
  findModel(query: string): Provider.Model | undefined {
    for (const model of this.models.values()) {
      if (model.id.includes(query)) return model
    }
    return undefined
  }
}

console.log("\n--- Provider API演示 ---")

const manager = new ProviderManager()

// 注册一个示例Provider
const claudeSonnetModel: Provider.Model = {
  id: "claude-sonnet-4-20250514",
  providerID: "anthropic",
  name: "Claude Sonnet 4",
  api: {
    id: "claude-sonnet-4-20250514",
    url: "https://api.anthropic.com",
    npm: "@ai-sdk/anthropic",
  },
  capabilities: {
    temperature: true,
    reasoning: true,
    attachment: true,
    toolcall: true,
    input: { text: true, audio: false, image: true, video: false, pdf: true },
    output: { text: true, audio: false, image: false, video: false, pdf: false },
    interleaved: false,
  },
  cost: {
    input: 3,
    output: 15,
    cache: { read: 0.3, write: 3.75 },
  },
  limit: { context: 200000, output: 16000 },
  status: "active",
  options: {},
  headers: {},
  release_date: "2025-05-14",
}

manager.register({
  id: "anthropic",
  name: "Anthropic",
  source: "env",
  env: ["ANTHROPIC_API_KEY"],
  options: {},
  models: { "claude-sonnet-4-20250514": claudeSonnetModel },
})

// ============================================================
// 第4层：扩展实践（30分钟）
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("第4层：扩展实践")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 过渡：理解了Provider的核心机制
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 现在来一个实际的挑战：
 *
 * 假设你要接入一个新的AI平台"DeepSeek"，
 * 你需要做什么？
 */

// ------------------------------------------------------------
// 4.1 添加新Provider的步骤
// ------------------------------------------------------------

/**
 * 步骤1：检查models.dev
 *
 * 访问 https://models.dev/api.json
 * 如果DeepSeek已经在列表中，你只需要：
 *   - 设置环境变量：DEEPSEEK_API_KEY=xxx
 *   - 完成！
 *
 * 如果不在，继续步骤2
 */

/**
 * 步骤2：检查是否OpenAI兼容
 *
 * 很多新平台使用OpenAI兼容的API格式，这意味着：
 *   - 相同的endpoint结构
 *   - 相同的请求/响应格式
 *   - 只需要改baseURL
 *
 * DeepSeek就是OpenAI兼容的，所以配置很简单：
 */

const deepseekConfig = {
  // opencode.json 配置
  provider: {
    deepseek: {
      name: "DeepSeek",
      api: "https://api.deepseek.com/v1",
      npm: "@ai-sdk/openai-compatible",
      env: ["DEEPSEEK_API_KEY"],
      models: {
        "deepseek-chat": {
          name: "DeepSeek Chat",
          capabilities: {
            temperature: true,
            reasoning: false,
            attachment: false,
            toolcall: true,
            input: { text: true, audio: false, image: false, video: false, pdf: false },
            output: { text: true, audio: false, image: false, video: false, pdf: false },
            interleaved: false,
          },
          cost: { input: 0.27, output: 1.1, cache: { read: 0, write: 0 } },
          limit: { context: 64000, output: 4096 },
        },
        "deepseek-reasoner": {
          name: "DeepSeek Reasoner",
          capabilities: {
            temperature: false,
            reasoning: true,
            attachment: false,
            toolcall: false,
            input: { text: true, audio: false, image: false, video: false, pdf: false },
            output: { text: true, audio: false, image: false, video: false, pdf: false },
            interleaved: false,
          },
          cost: { input: 0.55, output: 2.19, cache: { read: 0, write: 0 } },
          limit: { context: 64000, output: 4096 },
        },
      },
    },
  },
}

console.log("DeepSeek配置示例:")
console.log(JSON.stringify(deepseekConfig, null, 2).slice(0, 500) + "...")

// ------------------------------------------------------------
// 4.2 🎯 挑战任务：添加Ollama支持
// ------------------------------------------------------------

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 挑战：配置本地Ollama
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * Ollama是一个本地运行的AI模型服务：
 * - 默认地址：http://localhost:11434
 * - OpenAI兼容
 * - 不需要API Key
 *
 * 请完成以下配置：
 */

// 🟢 初级挑战：填写空格
const ollamaConfig = {
  provider: {
    ollama: {
      name: "Ollama",
      // TODO: 填写API地址
      api: "___YOUR_ANSWER___",
      // TODO: 填写npm包名
      npm: "___YOUR_ANSWER___",
      // TODO: Ollama需要API Key吗？
      env: [],
      models: {
        "llama3.2": {
          name: "Llama 3.2",
          // TODO: 本地模型通常是什么成本？
          // 提示：本地模型运行在自己的机器上，不花钱
          cost: { input: 0, output: 0, cache: { read: 0, write: 0 } },
          limit: { context: 128000, output: 4096 },
          capabilities: {
            temperature: true,
            reasoning: false,
            attachment: true,
            toolcall: true,
            input: { text: true, audio: false, image: true, video: false, pdf: false },
            output: { text: true, audio: false, image: false, video: false, pdf: false },
            interleaved: false,
          },
        },
      },
    },
  },
}

/**
 * 🟡 中级挑战：实现transformForOllama
 *
 * Ollama有时会返回特殊格式的响应，
 * 需要提取其中的content字段。
 */

function transformOllamaResponse(response: any): string {
  // 实现你的转换逻辑
  // 提示：Ollama响应格式是 { message: { content: "..." } }
  return "___YOUR_ANSWER___"
}

/**
 * 🔴 高级挑战：阅读源码
 *
 * 打开 packages/opencode/src/provider/transform.ts
 * 找到并理解以下函数：
 *   - normalizeMessages()
 *   - applyCaching()
 *
 * 问：为什么Anthropic需要在system消息上添加缓存标记？
 */

// ============================================================
// 架构总览：现在你能读懂这个图了
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("架构总览")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * Provider系统架构图
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 现在你应该能理解每一层的作用了：
 *
 * ┌─────────────────────────────────────────────────────────────┐
 * │                      OpenCode Core                          │
 * │                                                              │
 * │   Session ──── Agent ──── Tool                              │
 * │       │          │          │                                │
 * │       └──────────┼──────────┘                                │
 * │                  │                                           │
 * │                  ▼                                           │
 * │         ┌───────────────┐                                   │
 * │         │   Provider    │ ◄── 你今天学的核心                │
 * │         │   Namespace   │                                   │
 * │         └───────┬───────┘                                   │
 * │                 │                                            │
 * │    ┌────────────┼────────────┐                              │
 * │    ▼            ▼            ▼                              │
 * │ ┌────────┐ ┌────────┐ ┌────────┐                           │
 * │ │Transform│ │ Models │ │  Auth  │                         │
 * │ │消息转换 │ │ 数据源 │ │ 认证   │                          │
 * │ └────────┘ └────────┘ └────────┘                           │
 * └─────────────────────────────────────────────────────────────┘
 *                  │
 *                  ▼
 * ┌─────────────────────────────────────────────────────────────┐
 * │                    Vercel AI SDK                            │
 * │                                                             │
 * │  createAnthropic · createOpenAI · createGoogle · ...       │
 * └─────────────────────────────────────────────────────────────┘
 *                  │
 *                  ▼
 * ┌─────────────────────────────────────────────────────────────┐
 * │                    AI Provider APIs                         │
 * │                                                             │
 * │   Anthropic    OpenAI     Google     Azure    其他...      │
 * └─────────────────────────────────────────────────────────────┘
 */

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 完整调用流程（时序图）
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 用户提问 → Agent收到 → Provider.getModel()
 *                              ↓
 *                        查找模型信息
 *                              ↓
 *                        Provider.getLanguage()
 *                              ↓
 *                        创建SDK实例
 *                              ↓
 *                        Transform消息格式
 *                              ↓
 *                        AI SDK streamText()
 *                              ↓
 *                        SSE流式响应
 *                              ↓
 *                        逐块返回给用户
 */

// ============================================================
// 总结与验证
// ============================================================

console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
console.log("学习验证")
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

/**
 * 📋 学习清单
 *
 * 完成以下检查，确认你已经掌握：
 */

const learningChecklist = [
  { item: "能解释Provider系统的核心作用", checked: false },
  { item: "知道Model的三个核心字段：capabilities、cost、limit", checked: false },
  { item: "理解为什么需要Transform层", checked: false },
  { item: "能解释流式响应的价值", checked: false },
  { item: "知道如何添加一个新的Provider", checked: false },
]

console.log("请确认你已经理解以下内容：")
learningChecklist.forEach((item, i) => {
  console.log(`  [ ] ${i + 1}. ${item.item}`)
})

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 苏格拉底式提问
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 请思考以下问题，尝试给出你自己的答案：
 *
 * 1. 如果不使用AI SDK，OpenCode直接调用各平台API，会有什么问题？
 *    提示：考虑维护成本、功能一致性、错误处理
 *
 * 2. Transform层的代码会随着支持的平台增多而膨胀吗？
 *    提示：考虑如何设计可扩展的Transform架构
 *
 * 3. 如果流式响应中途断开，如何处理？
 *    提示：考虑重试、断点续传、错误提示
 *
 * 4. 为什么模型的capabilities要声明出来，而不是运行时探测？
 *    提示：考虑性能、可靠性、用户体验
 *
 * 5. Provider是否应该知道Agent的存在？
 *    提示：考虑依赖方向、测试性、耦合度
 */

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 延伸阅读
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 *
 * 源码路径：
 *   - packages/opencode/src/provider/provider.ts    - Provider核心逻辑
 *   - packages/opencode/src/provider/transform.ts   - 消息转换
 *   - packages/opencode/src/provider/models.ts      - 模型数据
 *
 * 运行测试：
 *   cd packages/opencode
 *   bun test test/provider/
 *
 * 在线资源：
 *   - Vercel AI SDK: https://sdk.vercel.ai
 *   - models.dev: https://models.dev/api.json
 */

console.log("\n============================================================")
console.log("Day 4 学习完成！")
console.log("============================================================")
console.log("")
console.log("今天我们学到了：")
console.log("")
console.log("  核心观点：Provider = 适配器模式")
console.log("")
console.log("  1. Provider分离了业务逻辑和基础设施")
console.log("  2. Model通过capabilities声明能力")
console.log("  3. Transform处理不同平台的格式差异")
console.log("  4. 流式响应提升用户体验")
console.log("  5. 新Provider只需配置即可接入")
console.log("")
console.log("下一步：")
console.log("  - 完成挑战任务（配置Ollama）")
console.log("  - 阅读源码加深理解")
console.log("  - 思考苏格拉底式提问")
console.log("")
