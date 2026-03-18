// Day 1: TypeScript + Bun 快速入门
// 从 Python 转向 TypeScript 的核心概念
// 运行方式: bun opencode_agent_learning/lessons/day1/day1-ts-basics.ts

import { z } from "zod"

console.log(`
╔══════════════════════════════════════════════════════════════════════════════╗
║                    Day 1: TypeScript + Bun 快速入门                          ║
║                    从 Python 转向 TypeScript 的核心概念                       ║
╚══════════════════════════════════════════════════════════════════════════════╝
`)

// ============================================================================
// Part 0: 环境准备
// ============================================================================
//
// 在开始学习 TypeScript 和 Bun 之前，我们需要先搭建开发环境。
// 本章节将指导你完成 Bun 运行时的安装和项目初始化。
//

// ----------------------------------------------------------------------------
// 0.1 Bun 安装
// ----------------------------------------------------------------------------
//
// Bun 是一个现代的 JavaScript/TypeScript 运行时，比 Node.js 更快。
// 它集成了包管理器、测试框架、打包器等功能。
//
// 【Windows 安装】
// 打开 PowerShell（以管理员身份运行），执行：
//   powershell -c "irm bun.sh/install.ps1 | iex"
//
// 【macOS 安装】
// 打开终端，执行：
//   curl -fsSL https://bun.sh/install | bash
//
// 【Linux 安装】
// 打开终端，执行：
//   curl -fsSL https://bun.sh/install | bash
//
// 或者使用 npm 安装（适用于所有平台）：
//   npm install -g bun
//

// ----------------------------------------------------------------------------
// 0.2 安装验证
// ----------------------------------------------------------------------------
//
// 安装完成后，打开新的终端窗口，执行以下命令验证安装：
//

function checkBunInstallation(): void {
  console.log("📋 检查 Bun 安装状态...\n")

  // 注意：以下命令需要在终端中执行
  console.log("请在终端执行以下命令验证安装：")
  console.log("  bun --version      # 查看 Bun 版本")
  console.log("  bun --help         # 查看帮助信息")
  console.log("")
  console.log("预期输出示例：")
  console.log("  1.2.x              # 版本号")
  console.log("")
}

checkBunInstallation()

// ----------------------------------------------------------------------------
// 0.3 项目初始化
// ----------------------------------------------------------------------------
//
// OpenCode 是一个 monorepo 项目，使用 Bun workspaces 管理多个包。
//

function showProjectInit(): void {
  console.log("📦 项目初始化步骤：\n")

  console.log("步骤 1: 进入项目目录")
  console.log("  cd D:\\opencode\\opencode")
  console.log("")

  console.log("步骤 2: 安装依赖")
  console.log("  bun install         # 安装所有依赖包")
  console.log("")

  console.log("步骤 3: 验证安装")
  console.log("  bun turbo typecheck # 运行类型检查")
  console.log("")

  console.log("项目结构说明：")
  console.log("  packages/opencode/   # 主 CLI 应用")
  console.log("  packages/web/        # Astro 文档站点")
  console.log("  packages/ui/         # SolidJS UI 组件库")
  console.log("  packages/sdk/js/     # JavaScript SDK")
  console.log("  packages/util/       # 共享工具库")
  console.log("")
}

showProjectInit()

// ----------------------------------------------------------------------------
// 0.4 开发工具推荐
// ----------------------------------------------------------------------------
//

function showDevTools(): void {
  console.log("🛠️ 开发工具推荐：\n")

  const tools = [
    { name: "VS Code", desc: "推荐编辑器", plugin: "TypeScript + Bun 插件" },
    { name: "Bun for VS Code", desc: "Bun 官方插件", plugin: "调试、智能提示" },
    { name: "Zod 插件", desc: "Zod schema 智能提示", plugin: "schema 自动补全" },
  ]

  for (const tool of tools) {
    console.log(`  📌 ${tool.name}`)
    console.log(`     说明: ${tool.desc}`)
    console.log(`     插件: ${tool.plugin}`)
    console.log("")
  }

  console.log("VS Code 推荐配置 (settings.json)：")
  console.log("  {")
  console.log('    "editor.formatOnSave": true,')
  console.log('    "editor.defaultFormatter": "esbenp.prettier-vscode",')
  console.log('    "typescript.preferences.importModuleSpecifier": "relative"')
  console.log("  }")
  console.log("")
}

showDevTools()

// ----------------------------------------------------------------------------
// 0.5 常见问题
// ----------------------------------------------------------------------------

function showFAQ(): void {
  console.log("❓ 常见问题：\n")

  console.log("Q: Bun 和 Node.js 有什么区别？")
  console.log("A: Bun 更快（启动快 4x，运行快 3x），内置包管理器和测试框架。")
  console.log("")

  console.log("Q: 我需要学习 Node.js 吗？")
  console.log("A: 了解 Node.js API 有帮助，但本项目使用 Bun API 为主。")
  console.log("")

  console.log("Q: TypeScript 需要编译吗？")
  console.log("A: Bun 直接运行 .ts 文件，无需手动编译（开发模式）。")
  console.log("")

  console.log("Q: 如何调试 TypeScript 代码？")
  console.log("A: 使用 VS Code 的调试功能，或使用 console.log 输出。")
  console.log("")
}

showFAQ()

// ============================================================================
// Part 1: TypeScript 类型系统
// ============================================================================

// ----------------------------------------------------------------------------
// 1.1 基本类型声明
// ----------------------------------------------------------------------------
//
// Python 使用 type hints（类型注解），TypeScript 使用类型声明
// 主要区别：TypeScript 在编译时检查，Python 在运行时检查（除非用 mypy）
//
// Python 示例:
//   name: str = "Alice"
//   age: int = 25
//   scores: list[float] = [1.0, 2.0]
//

// TypeScript 基本类型
const name: string = "Alice"
const age: number = 25
const isActive: boolean = true
const scores: number[] = [1.0, 2.0, 3.0]

// 元组：固定长度和类型的数组
// Python: coords: tuple[int, int] = (10, 20)
const coords: [number, number] = [10, 20]

// 对象类型（内联）
// Python: user: dict[str, any] = {"name": "Bob"}
const user: { name: string; age: number } = { name: "Bob", age: 30 }

// any 类型：禁用类型检查（尽量避免使用）
let anything: any = "hello"
anything = 42 // 不报错，但危险

// unknown 类型：安全的 any
let safe: unknown = "hello"
// safe.toUpperCase()  // 报错：需要先检查类型
if (typeof safe === "string") {
  safe.toUpperCase() // 正确
}

// === 练习 1.1 ===
// TODO: 为以下变量添加正确的类型注解

let movieTitle: string = "Inception"
let releaseYear: number = 2010
let rating: number = 8.8
let genres: string[] = ["Sci-Fi", "Action"]
let cast: [string, string, string] = ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Ellen Page"]

// ----------------------------------------------------------------------------
// 1.2 interface vs type
// ----------------------------------------------------------------------------
//
// interface: 定义对象形状，可扩展、可合并
// type: 更通用，可定义联合类型、交叉类型、元组等
//
// Python 对比: dataclass 或 TypedDict
//

// interface 示例
interface Person {
  name: string
  age: number
  email?: string // 可选属性
  readonly id: string // 只读属性
}

const alice: Person = {
  name: "Alice",
  age: 25,
  id: "001",
}

// interface 可扩展
interface Employee extends Person {
  department: string
  salary: number
}

// type 示例：更灵活
type Point2D = {
  x: number
  y: number
}

// type 可定义联合类型
type Status = "pending" | "approved" | "rejected"
type StringOrNumber = string | number

// type 可定义交叉类型
type WithTimestamp = { createdAt: Date }
type WithId = { id: string }
type Entity = WithTimestamp & WithId & { name: string }

// 实际使用场景
interface Config {
  apiUrl: string
  timeout?: number
}

function fetchApi(config: Config): void {
  const timeout = config.timeout ?? 5000 // 默认值
  console.log(`Fetching ${config.apiUrl} with timeout ${timeout}ms`)
}

fetchApi({ apiUrl: "1122", timeout: 60 })

// === 练习 1.2 ===
// TODO: 定义一个 Book 接口
// 要求: id(只读number), title(string), author(string), isbn?(可选string), price(number)

// interface Book =

// TODO: 创建一个 Book 实例
// const myBook: Book =

// ----------------------------------------------------------------------------
// 1.3 联合类型与类型守卫
// ----------------------------------------------------------------------------
//
// 联合类型 (|): 值可以是多种类型之一
// 交叉类型 (&): 合并多个类型的属性
// 类型守卫: 在运行时检查类型，让 TypeScript 推断类型范围
//

// 联合类型
function formatInput(input: string | number): string {
  // 类型守卫: typeof
  if (typeof input === "string") {
    return `String: ${input.toUpperCase()}`
  }
  return `Number: ${input.toFixed(2)}`
}

// 交叉类型
type Name = { name: string }
type Age = { age: number }
type PersonWithAge = Name & Age

const bob: PersonWithAge = { name: "Bob", age: 30 }

// 类型守卫: in 操作符
interface Dog {
  bark: () => void
}

interface Cat {
  meow: () => void
}

function isDog(animal: Dog | Cat): animal is Dog {
  return "bark" in animal
}

function makeSound(animal: Dog | Cat): void {
  if (isDog(animal)) {
    animal.bark()
  } else {
    animal.meow()
  }
}

// 字面量类型
type Direction = "up" | "down" | "left" | "right"
function move(dir: Direction): void {
  console.log(`Moving ${dir}`)
}

move("up")
// move("forward")  // 报错

// === 练习 1.3 ===
// TODO: 实现 processValue 函数
// 如果是 string，返回长度；如果是 number，返回平方值

function processValue(value: string | number): number {
  return 0
}

// TODO: 实现 isAdmin 类型守卫
interface Admin {
  role: "admin"
  permissions: string[]
}

interface Guest {
  role: "guest"
}

function isAdmin(user: Admin | Guest): user is Admin {
  return false
}

// ----------------------------------------------------------------------------
// 1.4 泛型函数
// ----------------------------------------------------------------------------
//
// 泛型：让函数、接口、类可以处理多种类型，同时保持类型安全
//
// Python 对比: TypeVar 和 Generic
//   T = TypeVar('T')
//   def first(items: list[T]) -> T | None:
//

// 基础泛型函数
function identity<T>(arg: T): T {
  return arg
}

const str = identity<string>("hello")
const num = identity(42) // 类型推断为 number

// 泛型约束
interface Lengthwise {
  length: number
}

function logLength<T extends Lengthwise>(arg: T): number {
  return arg.length
}

logLength("hello")
logLength([1, 2, 3])
// logLength(123)  // 报错：number 没有 length 属性

// 多类型参数
function pair<K, V>(key: K, value: V): [K, V] {
  return [key, value]
}

const keyValue = pair("name", "Alice")

// 泛型接口
interface Container<T> {
  value: T
  getValue(): T
}

// 泛型约束默认值
interface ApiResponse<T = unknown> {
  data: T
  status: number
  message: string
}

// === 练习 1.4 ===
// TODO: 实现泛型函数 first，返回数组第一个元素，空数组返回 undefined

function first<T>(arr: T[]): T | undefined {
  // return undefined
  return arr[0]
}

// 测试
console.log("first([1,2,3]):", first([1, 2, 3])) // 1
console.log("first([]):", first([])) // undefined

// TODO: 实现泛型函数 wrap，将值包装成 { value: T }

function wrap<T>(value: T): { value: T } {
  return { value: value }
}

console.log("wrap(42):", wrap(42))

// ============================================================================
// Part 2: 异步编程
// ============================================================================

// ----------------------------------------------------------------------------
// 2.1 Promise 基础
// ----------------------------------------------------------------------------
//
// Promise: 异步操作的容器，有三种状态：pending、fulfilled、rejected
//
// Python 对比: asyncio.Future
//

// 创建 Promise
const promise = new Promise<string>((resolve, reject) => {
  setTimeout(() => {
    resolve("Done!")
  }, 1000)
})

// Promise 链式调用
promise
  .then((result) => {
    console.log(result)
    return result.toUpperCase()
  })
  .then((upper) => {
    console.log(upper)
  })
  .catch((error) => {
    console.error(error)
  })

// Promise 静态方法
const p1 = Promise.resolve(1)
const p2 = Promise.reject("error")
const p3 = new Promise<number>((resolve) => setTimeout(() => resolve(3), 100))

// === 练习 2.1 ===
// TODO: 实现 delay 函数，返回一个延迟 ms 毫秒后 resolve 的 Promise

function delay(ms: number): Promise<void> {
  return Promise.resolve()
}

// 测试
// delay(1000).then(() => console.log("1 second passed"))

// ----------------------------------------------------------------------------
// 2.2 async/await
// ----------------------------------------------------------------------------
//
// async/await: Promise 的语法糖，让异步代码看起来像同步代码
//
// Python 对比:
//   async def fetch_data():
//       response = await client.get(url)
//       return response.json()
//

// async 函数自动返回 Promise
async function fetchUser(id: number): Promise<{ name: string; age: number }> {
  // 模拟 API 调用
  await delay(100)
  return { name: `User ${id}`, age: 25 + id }
}

// await 只能在 async 函数内使用
async function main(): Promise<void> {
  const user = await fetchUser(1)
  console.log("Fetched user:", user.name)
}

// 错误处理
async function fetchWithErrorHandling(): Promise<void> {
  try {
    const response = await fetch("https://api.example.com/data")
    const data = await response.json()
    console.log(data)
  } catch (error) {
    console.error("Fetch failed:", error)
  }
}

// 并行执行多个 async 操作
async function fetchParallel(): Promise<void> {
  const [user1, user2, user3] = await Promise.all([fetchUser(1), fetchUser(2), fetchUser(3)])
  console.log("Users fetched in parallel:", user1.name, user2.name, user3.name)
}

// === 练习 2.2 ===
// TODO: 实现 fetchJson 函数，获取 URL 并返回 JSON 数据

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  return response.json()
}

// ----------------------------------------------------------------------------
// 2.3 并发处理
// ----------------------------------------------------------------------------
//
// Promise.all: 所有 Promise 完成后返回结果数组，任一拒绝则整体拒绝
// Promise.allSettled: 等待所有 Promise，返回每个的状态和结果
// Promise.race: 返回最快完成的 Promise 结果
// Promise.any: 返回最快 fulfilled 的 Promise 结果
//

// Promise.all - 类似 Python asyncio.gather
async function fetchAll(urls: string[]): Promise<unknown[]> {
  const promises = urls.map((url) => fetch(url).then((r) => r.json()))
  return Promise.all(promises)
}

// Promise.allSettled - 不抛出错误
async function fetchAllSettled(urls: string[]): Promise<void> {
  const results = await Promise.allSettled(urls.map((url) => fetch(url)))

  results.forEach((result, index) => {
    if (result.status === "fulfilled") {
      console.log(`URL ${index}: Success`)
    } else {
      console.log(`URL ${index}: Failed - ${result.reason}`)
    }
  })
}

// === 练习 2.3 ===
// TODO: 实现 parallelFetch，并发获取多个用户

async function parallelFetch(ids: number[]): Promise<{ name: string; age: number }[]> {
  return []
}

// ============================================================================
// Part 3: 模块系统
// ============================================================================

// ----------------------------------------------------------------------------
// 3.1 ESM import/export
// ----------------------------------------------------------------------------
//
// TypeScript 使用 ES Modules (ESM)
//
// Python 对比:
//   import os
//   from typing import List, Dict
//   from my_module import MyClass
//

// 命名导出
export const PI = 3.14159

export interface Point {
  x: number
  y: number
}

export function distance(p1: Point, p2: Point): number {
  return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2))
}

// 默认导出（每个文件只能有一个）
export default function greet(name: string): string {
  return `Hello, ${name}!`
}

// 导入示例（在另一个文件中）:
// import greet, { PI, Point, distance } from "./day1-ts-basics"
// import * as Day1 from "./day1-ts-basics"

// 类型导入（只导入类型，编译后移除）
// import type { Point } from "./day1-ts-basics"

// === 练习 3.1 ===
// TODO: 导出一个 Calculator 接口和 add 函数

// interface Calculator { ... }

// export function add(...)

// ============================================================================
// Part 4: Bun 内置 API
// ============================================================================

// ----------------------------------------------------------------------------
// 4.1 Bun.file() 文件操作
// ----------------------------------------------------------------------------
//
// Bun 提供高性能的文件 API
// Python 对比: open(), json.load()
//

async function readFileExample(): Promise<void> {
  // Bun.file 返回 Blob 对象
  const file = Bun.file("package.json")

  // 检查文件是否存在
  const exists = await file.exists()

  if (exists) {
    // 读取为文本
    const text = await file.text()

    // 读取为 JSON
    const json = await file.json()
    console.log("Package name:", json.name)

    // 获取文件信息
    console.log("File size:", file.size)
    console.log("File type:", file.type)
  }
}

// 写入文件
async function writeFileExample(): Promise<void> {
  await Bun.write("output.txt", "Hello from Bun!")
}

// === 练习 4.1 ===
// TODO: 实现 readConfig 函数，读取 JSON 文件并返回解析后的对象

async function readConfig<T>(path: string): Promise<T | null> {
  return null
}

// ----------------------------------------------------------------------------
// 4.2 Bun.serve() HTTP 服务
// ----------------------------------------------------------------------------
//
// 创建高性能 HTTP 服务器
// Python 对比: Flask/FastAPI
//

function createServerExample(): void {
  const server = Bun.serve({
    port: 3000,

    fetch(request: Request): Response {
      const url = new URL(request.url)

      // 路由示例
      if (url.pathname === "/") {
        return new Response("Hello World!")
      }

      if (url.pathname === "/json") {
        return Response.json({ message: "Hello JSON" })
      }

      if (url.pathname === "/users" && request.method === "POST") {
        return new Response("User created", { status: 201 })
      }

      return new Response("Not Found", { status: 404 })
    },
  })

  console.log(`Server running at http://localhost:${server.port}`)
}

// === 练习 4.2 ===
// TODO: 实现一个简单的 API 服务器
// GET /health -> { status: "ok" }
// GET /users/:id -> { id: number, name: string }

function createApiServer(): void {
  // 实现服务器
}

// ============================================================================
// Part 5: 实战综合
// ============================================================================

// ----------------------------------------------------------------------------
// 5.1 Result 类型模式
// ----------------------------------------------------------------------------
//
// OpenCode 项目中常用的错误处理模式
// 用类型系统表示成功/失败，避免 try-catch
//

// Result 类型定义
type Result<T, E = Error> = { success: true; data: T } | { success: false; error: E }

// 使用示例
function divide(a: number, b: number): Result<number, string> {
  if (b === 0) {
    return { success: false, error: "Division by zero" }
  }
  return { success: true, data: a / b }
}

// 处理结果的推荐模式
function handleDivideResult(a: number, b: number): void {
  const result = divide(a, b)

  // 模式匹配：检查 success 属性
  if (result.success) {
    console.log("Result:", result.data)
  } else {
    // 注意：这里需要显式断言，因为 TypeScript 类型收窄有时不够智能
    console.error("Error:", (result as { success: false; error: string }).error)
  }
}

// 更优雅的处理方式：使用模式匹配函数
function matchResult<T, E, R>(
  result: Result<T, E>,
  handlers: {
    success: (data: T) => R
    failure: (error: E) => R
  },
): R {
  if (result.success) {
    return handlers.success(result.data)
  }
  // 类型断言：此时 result 必定是 failure
  return handlers.failure((result as { success: false; error: E }).error)
}

// 使用 matchResult
function demonstrateMatchResult(): void {
  const result = divide(10, 2)

  matchResult(result, {
    success: (data) => console.log("Success:", data),
    failure: (error) => console.error("Error:", error),
  })
}

// === 练习 5.1 ===
// TODO: 实现 safeParseInt，解析字符串为整数
// 成功返回 { success: true, data: number }
// 失败返回 { success: false, error: "Invalid integer" }

function safeParseInt(str: string): Result<number, string> {
  return { success: false, error: "Not implemented" }
}

// 测试
console.log("safeParseInt('42'):", safeParseInt("42"))
console.log("safeParseInt('abc'):", safeParseInt("abc"))

// ----------------------------------------------------------------------------
// 5.2 Zod Schema 验证
// ----------------------------------------------------------------------------
//
// Zod: 运行时类型验证库，OpenCode 核心依赖
// 定义 schema -> 自动推断类型 -> 运行时验证
//

// 定义 Schema
const UserSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1).max(100),
  email: z.string().email().optional(),
  role: z.enum(["admin", "user", "guest"]).default("user"),
  createdAt: z.date().optional(),
})

// 从 Schema 推断类型
type User = z.infer<typeof UserSchema>

// 验证函数
function validateUser(data: unknown): Result<User> {
  try {
    const user = UserSchema.parse(data)
    return { success: true, data: user }
  } catch (error) {
    return { success: false, error: error as Error }
  }
}

// 安全解析（不抛出错误）
function safeValidateUser(data: unknown): Result<User> {
  const result = UserSchema.safeParse(data)

  if (result.success) {
    return { success: true, data: result.data }
  }

  return {
    success: false,
    error: new Error(result.error.issues.map((e: { message: string }) => e.message).join(", ")),
  }
}

// 部分验证（只验证部分字段）
const PartialUserSchema = UserSchema.partial()

// === 练习 5.2 ===
// TODO: 定义 Product Schema
// id: number (正整数)
// name: string (1-200字符)
// price: number (正数)
// category: 枚举 "electronics" | "books" | "clothing"
// inStock: boolean (默认 true)

// const ProductSchema = z.object({ ... })

// type Product = z.infer<typeof ProductSchema>

// ============================================================================
// Part 6: 项目启动实践
// ============================================================================
//
// 理论学习之后，让我们实际运行 OpenCode 项目，观察启动过程。
//

// ----------------------------------------------------------------------------
// 6.1 启动 CLI 开发模式
// ----------------------------------------------------------------------------
//
// OpenCode 是一个命令行工具，使用 `bun dev` 启动开发模式。
//

function showStartupCommands(): void {
  console.log("\n")
  console.log("═".repeat(80))
  console.log("Part 6: 项目启动实践")
  console.log("═".repeat(80))
  console.log("")

  console.log("🚀 启动 OpenCode CLI 开发模式：\n")

  console.log("步骤 1: 进入项目根目录")
  console.log("  cd D:\\opencode\\opencode")
  console.log("")

  console.log("步骤 2: 启动开发模式")
  console.log("  bun dev")
  console.log("")

  console.log("步骤 3: 观察启动日志")
  console.log("  你会看到类似以下的输出：")
  console.log("")
  console.log("  [opencode] Loading configuration...")
  console.log("  [opencode] Initializing providers...")
  console.log("  [opencode] Starting session...")
  console.log("  [opencode] Ready!")
  console.log("")
}

showStartupCommands()

// ----------------------------------------------------------------------------
// 6.2 理解入口点
// ----------------------------------------------------------------------------
//
// 每个 CLI 应用都有一个入口文件，OpenCode 的入口在：
// packages/opencode/src/index.ts
//

function showEntryPoint(): void {
  console.log("📖 入口点分析：\n")

  console.log("主入口文件: packages/opencode/src/index.ts")
  console.log("")
  console.log("入口文件的主要职责：")
  console.log("  1. 解析命令行参数")
  console.log("  2. 初始化配置")
  console.log("  3. 加载 Provider")
  console.log("  4. 创建 Session")
  console.log("  5. 启动 Agent 循环")
  console.log("")

  console.log("关键代码路径：")
  console.log("  src/index.ts")
  console.log("    └── src/cli/cmd/cmd.ts        # 命令定义")
  console.log("          └── src/cli/bootstrap.ts # 初始化")
  console.log("                └── src/session/  # 会话管理")
  console.log("")
}

showEntryPoint()

// ----------------------------------------------------------------------------
// 6.3 观察启动日志
// ----------------------------------------------------------------------------

function explainStartupLog(): void {
  console.log("📊 启动日志解读：\n")

  const logAnalysis = [
    { log: "Loading configuration...", meaning: "加载配置文件", file: "src/config/" },
    { log: "Initializing providers...", meaning: "初始化 AI 模型提供者", file: "src/provider/" },
    { log: "Loading tools...", meaning: "加载可用工具", file: "src/tool/" },
    { log: "Starting session...", meaning: "创建会话实例", file: "src/session/" },
    { log: "Ready!", meaning: "准备就绪，等待输入", file: "-" },
  ]

  console.log("┌──────────────────────────────┬──────────────────────────┬────────────────────┐")
  console.log("│ 日志                          │ 含义                     │ 相关代码           │")
  console.log("├──────────────────────────────┼──────────────────────────┼────────────────────┤")

  for (const item of logAnalysis) {
    const log = item.log.padEnd(28)
    const meaning = item.meaning.padEnd(24)
    const file = item.file.padEnd(18)
    console.log(`│ ${log}│ ${meaning}│ ${file}│`)
  }

  console.log("└──────────────────────────────┴──────────────────────────┴────────────────────┘")
  console.log("")
}

explainStartupLog()

// ----------------------------------------------------------------------------
// 6.4 动手实践
// ----------------------------------------------------------------------------

function showPracticeExercises(): void {
  console.log("💪 动手实践：\n")

  console.log("练习 1: 运行项目")
  console.log("  执行 bun dev，观察完整的启动过程")
  console.log("")

  console.log("练习 2: 阅读入口文件")
  console.log("  打开 packages/opencode/src/index.ts")
  console.log("  理解程序的启动流程")
  console.log("")

  console.log("练习 3: 查看命令定义")
  console.log("  打开 packages/opencode/src/cli/cmd/cmd.ts")
  console.log("  找到 dev 命令的定义")
  console.log("")

  console.log("练习 4: 尝试交互")
  console.log("  在启动后输入一个问题")
  console.log("  观察 Agent 的响应过程")
  console.log("")
}

showPracticeExercises()

// ============================================================================
// Part 7: 总结与 UML 图
// ============================================================================
//
// 本章节使用 ASCII 艺术 UML 图总结 Day 1 的核心知识点。
//

console.log("\n")
console.log("═".repeat(80))
console.log("Part 7: 总结与 UML 图")
console.log("═".repeat(80))
console.log("")

// ----------------------------------------------------------------------------
// 7.1 TypeScript 类型系统类图
// ----------------------------------------------------------------------------

function showTypeSystemUML(): void {
  console.log("📊 TypeScript 类型系统类图：\n")

  console.log(`
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        TypeScript 类型系统类图                                   │
└─────────────────────────────────────────────────────────────────────────────────┘

                         ┌─────────────────┐
                         │    BaseTypes    │
                         └────────┬────────┘
                                  │
           ┌──────────────────────┼──────────────────────┐
           │                      │                      │
           ▼                      ▼                      ▼
    ┌──────────────┐       ┌──────────────┐       ┌──────────────┐
    │   string     │       │   number     │       │   boolean    │
    └──────────────┘       └──────────────┘       └──────────────┘
                                  │
                                  │ extends
                                  ▼
                         ┌─────────────────┐
                         │  CompositeTypes  │
                         └────────┬────────┘
                                  │
    ┌─────────────┬───────────────┼───────────────┬─────────────┐
    │             │               │               │             │
    ▼             ▼               ▼               ▼             ▼
┌────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐
│ Array  │  │ Interface │  │   Type   │  │  Tuple   │  │  Literal   │
│  T[]   │  │           │  │          │  │  [T, U]  │  │  "a"|"b"  │
└────────┘  └────┬─────┘  └────┬─────┘  └──────────┘  └────────────┘
                 │             │
                 │  extends    │  = 
                 │             │
                 ▼             ▼
          ┌───────────────────────────┐
          │       AdvancedTypes       │
          └─────────────┬─────────────┘
                        │
         ┌──────────────┼──────────────┐
         │              │              │
         ▼              ▼              ▼
  ┌────────────┐ ┌────────────┐ ┌────────────┐
  │ Generic<T> │ │ Union A|B  │ │ Intersect  │
  │            │ │            │ │    A & B   │
  └────────────┘ └────────────┘ └────────────┘

  图例说明：
  ───────  继承关系
  - - - -  组合关系
  ┌────┐   类型/接口
`)

  console.log("💡 核心要点：")
  console.log("  • interface 用于定义对象形状，可扩展")
  console.log("  • type 更通用，可定义联合、交叉类型")
  console.log("  • 泛型 <T> 提供类型参数化能力")
  console.log("  • 类型守卫在运行时缩小类型范围")
  console.log("")
}

showTypeSystemUML()

// ----------------------------------------------------------------------------
// 7.2 Promise 异步流程时序图
// ----------------------------------------------------------------------------

function showPromiseSequenceUML(): void {
  console.log("📊 Promise 异步流程时序图：\n")

  console.log(`
┌─────────────────────────────────────────────────────────────────────────────────┐
│                        Promise 异步流程时序图                                    │
└─────────────────────────────────────────────────────────────────────────────────┘

    调用者                    Promise                   微任务队列              结果
      │                         │                          │                    │
      │  new Promise(executor)  │                          │                    │
      │────────────────────────>│                          │                    │
      │                         │                          │                    │
      │  executor(resolve)      │                          │                    │
      │────────────────────────>│                          │                    │
      │                         │                          │                    │
      │  返回 Promise 对象       │                          │                    │
      │<────────────────────────│                          │                    │
      │                         │                          │                    │
      │  .then(onFulfilled)     │                          │                    │
      │────────────────────────>│                          │                    │
      │                         │                          │                    │
      │  返回新 Promise         │                          │                    │
      │<────────────────────────│                          │                    │
      │                         │                          │                    │
      │                         │  resolve(value)          │                    │
      │                         │─────────────────────────>│                    │
      │                         │                          │                    │
      │                         │                          │ onFulfilled(value) │
      │                         │                          │───────────────────>│
      │                         │                          │                    │
      │                         │  微任务执行完成           │                    │
      │                         │<─────────────────────────│                    │
      │                         │                          │                    │

  ────────────>  同步调用
  - - - - - - >  异步回调
  ═════════════>  微任务队列

  状态转换图：

        ┌───────────┐
        │  pending  │
        └─────┬─────┘
              │
     ┌────────┴────────┐
     │                 │
     ▼                 ▼
┌──────────┐     ┌──────────┐
│ fulfilled│     │ rejected │
│ (resolve)│     │ (reject) │
└──────────┘     └──────────┘
     │                 │
     ▼                 ▼
  .then()          .catch()
`)

  console.log("💡 核心要点：")
  console.log("  • Promise 有三种状态：pending、fulfilled、rejected")
  console.log("  • 状态一旦改变就不可逆")
  console.log("  • .then() 返回新的 Promise，支持链式调用")
  console.log("  • async/await 是 Promise 的语法糖")
  console.log("")
}

showPromiseSequenceUML()

// ----------------------------------------------------------------------------
// 7.3 Day 1 知识图谱
// ----------------------------------------------------------------------------

function showKnowledgeMap(): void {
  console.log("📊 Day 1 知识图谱：\n")

  console.log(`
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           Day 1 完整知识图谱                                     │
└─────────────────────────────────────────────────────────────────────────────────┘

                              ┌─────────────────────┐
                              │   Day 1 学习目标    │
                              │ TypeScript + Bun    │
                              └──────────┬──────────┘
                                         │
          ┌──────────────────────────────┼──────────────────────────────┐
          │                              │                              │
          ▼                              ▼                              ▼
  ┌───────────────────┐        ┌───────────────────┐        ┌───────────────────┐
  │  TypeScript 类型  │        │    异步编程       │        │    Bun 运行时     │
  └─────────┬─────────┘        └─────────┬─────────┘        └─────────┬─────────┘
            │                            │                            │
    ┌───────┴───────┐           ┌───────┴───────┐           ┌───────┴───────┐
    │               │           │               │           │               │
    ▼               ▼           ▼               ▼           ▼               ▼
┌────────┐    ┌────────┐  ┌────────┐    ┌────────┐  ┌────────┐    ┌────────┐
│基本类型│    │高级类型│  │Promise│    │async/  │  │Bun.file│    │Bun.serve│
│string  │    │泛型<T>│  │        │    │ await  │  │  ()    │    │  ()    │
│number  │    │联合|  │  │        │    │        │  │        │    │        │
│boolean │    │交叉&  │  │        │    │        │  │        │    │        │
└────────┘    └────────┘  └────────┘    └────────┘  └────────┘    └────────┘
    │               │           │               │           │               │
    │               │           │               │           │               │
    └───────┬───────┘           └───────┬───────┘           └───────┬───────┘
            │                           │                           │
            ▼                           ▼                           ▼
    ┌───────────────┐           ┌───────────────┐           ┌───────────────┐
    │ interface vs  │           │ Promise.all   │           │ Result<T, E> │
    │     type      │           │ Promise.race  │           │   错误处理    │
    └───────────────┘           └───────────────┘           └───────────────┘
            │                           │                           │
            └───────────────────────────┼───────────────────────────┘
                                        │
                                        ▼
                              ┌─────────────────────┐
                              │     Zod Schema      │
                              │   运行时类型验证     │
                              └─────────────────────┘
                                        │
                                        ▼
                              ┌─────────────────────┐
                              │   实战：OpenCode    │
                              │   源码对照学习      │
                              └─────────────────────┘

  学习完成度检查：
  □ 理解 TypeScript 类型系统基础
  □ 掌握 interface 和 type 的区别
  □ 理解泛型和类型守卫
  □ 掌握 Promise 和 async/await
  □ 了解 Bun 内置 API
  □ 理解 Result 类型模式
  □ 掌握 Zod Schema 验证
  □ 能够阅读 OpenCode 源码
`)

  console.log("💡 学习建议：")
  console.log("  • 完成所有 TODO 练习")
  console.log("  • 尝试修改代码并观察结果")
  console.log("  • 对照 OpenCode 源码理解实际应用")
  console.log("  • 整理笔记到 notes/day1-ts-bun.md")
  console.log("")
}

showKnowledgeMap()

// ----------------------------------------------------------------------------
// 7.4 快速参考卡片
// ----------------------------------------------------------------------------

function showQuickReference(): void {
  console.log("📋 快速参考卡片：\n")

  console.log("┌────────────────────────────────────────────────────────────────────────────┐")
  console.log("│                          TypeScript 速查表                                 │")
  console.log("├────────────────────────────────────────────────────────────────────────────┤")
  console.log("│ 基本类型: string, number, boolean, null, undefined, any, unknown         │")
  console.log("│ 数组类型: T[], Array<T>, readonly T[]                                     │")
  console.log("│ 元组类型: [T, U, V]                                                        │")
  console.log("│ 对象类型: { key: type }, interface, type                                  │")
  console.log("│ 联合类型: A | B                                                           │")
  console.log("│ 交叉类型: A & B                                                           │")
  console.log("│ 泛型函数: function fn<T>(arg: T): T                                       │")
  console.log("│ 类型守卫: typeof, in, instanceof, type predicates                         │")
  console.log("├────────────────────────────────────────────────────────────────────────────┤")
  console.log("│                          Promise 速查表                                    │")
  console.log("├────────────────────────────────────────────────────────────────────────────┤")
  console.log("│ 创建: new Promise<T>((resolve, reject) => { ... })                        │")
  console.log("│ 解决: resolve(value)                                                      │")
  console.log("│ 拒绝: reject(error)                                                       │")
  console.log("│ 链式: promise.then(fn).catch(fn).finally(fn)                              │")
  console.log("│ 并发: Promise.all([...]), Promise.race([...]), Promise.any([...])         │")
  console.log("│ 异步: async function fn(): Promise<T> { await promise }                   │")
  console.log("├────────────────────────────────────────────────────────────────────────────┤")
  console.log("│                          Zod 速查表                                        │")
  console.log("├────────────────────────────────────────────────────────────────────────────┤")
  console.log("│ 基本类型: z.string(), z.number(), z.boolean(), z.date()                   │")
  console.log("│ 可选: z.string().optional()                                               │")
  console.log("│ 默认值: z.string().default('value')                                       │")
  console.log("│ 约束: z.string().min(1).max(100), z.number().int().positive()            │")
  console.log("│ 对象: z.object({ key: z.string() })                                      │")
  console.log("│ 枚举: z.enum(['a', 'b', 'c'])                                             │")
  console.log("│ 解析: schema.parse(data), schema.safeParse(data)                         │")
  console.log("│ 推断: type T = z.infer<typeof schema>                                     │")
  console.log("└────────────────────────────────────────────────────────────────────────────┘")
  console.log("")
}

showQuickReference()

// ============================================================================
// Part 8: 深入讨论
// ============================================================================
//
// 本章节通过苏格拉底式提问，引导深入思考 TypeScript 和 Bun 的设计理念。
//

console.log("\n")
console.log("═".repeat(80))
console.log("Part 8: 深入讨论")
console.log("═".repeat(80))
console.log("")

// ----------------------------------------------------------------------------
// 8.1 TypeScript vs Python Type Hints
// ----------------------------------------------------------------------------

function discussTypeSystemVsPython(): void {
  console.log("🤔 讨论话题 1: TypeScript 类型系统 vs Python Type Hints\n")

  console.log("问题: TypeScript 类型系统和 Python Type Hints 的本质区别是什么？\n")

  console.log("思考方向：\n")

  console.log("1️⃣ 类型检查时机")
  console.log("   TypeScript: 编译时检查（静态类型）")
  console.log("   Python: 运行时检查（动态类型，除非使用 mypy）\n")

  console.log("2️⃣ 类型擦除")
  console.log("   TypeScript: 编译后类型信息被移除")
  console.log("   Python: 类型注解在运行时仍可通过 __annotations__ 访问\n")

  console.log("3️⃣ 类型推断能力")
  console.log("   TypeScript: 强大的类型推断，大部分场景无需显式注解")
  console.log("   Python: 类型推断较弱，需要更多显式注解\n")

  console.log("4️⃣ 类型安全程度")
  console.log("   TypeScript: 编译后保证类型安全")
  console.log("   Python: 类型注解仅作文档用途，不影响运行\n")

  console.log("💡 苏格拉底式提问：")
  console.log("   • 如果 TypeScript 编译后类型被移除，它是如何保证类型安全的？")
  console.log("   • 为什么 Python 的 Type Hints 不能在运行时强制类型检查？")
  console.log("   • 在什么场景下，运行时可访问的类型信息更有优势？")
  console.log("")
}

discussTypeSystemVsPython()

// ----------------------------------------------------------------------------
// 8.2 为什么 Bun 更快
// ----------------------------------------------------------------------------

function discussBunPerformance(): void {
  console.log("🤔 讨论话题 2: 为什么 Bun 比 Node.js 更快？\n")

  console.log("问题: Bun 如何实现比 Node.js 更快的性能？\n")

  console.log("思考方向：\n")

  console.log("1️⃣ JavaScript 引擎")
  console.log("   Bun: 使用 JavaScriptCore (Safari 的引擎)")
  console.log("   Node.js: 使用 V8 (Chrome 的引擎)")
  console.log("   JavaScriptCore 在启动速度上通常更快\n")

  console.log("2️⃣ 架构设计")
  console.log("   Bun: 从零开始设计，无历史包袱")
  console.log("   Node.js: 需要兼容大量历史 API")
  console.log("   Bun 使用 Zig 语言编写，性能优化更直接\n")

  console.log("3️⃣ 内置功能")
  console.log("   Bun: 内置打包器、测试框架、包管理器")
  console.log("   Node.js: 需要外部工具 (webpack, jest, npm)")
  console.log("   减少进程间通信开销\n")

  console.log("4️⃣ API 设计")
  console.log("   Bun.file(): 直接返回 Blob，无需流处理")
  console.log("   Bun.serve(): 原生 HTTP 服务，无需 Express")
  console.log("   Bun.spawn(): 更高效的子进程管理\n")

  console.log("💡 苏格拉底式提问：")
  console.log("   • 如果 Bun 这么快，为什么 Node.js 仍然流行？")
  console.log("   • 性能是选择运行时的唯一标准吗？")
  console.log("   • Bun 的设计取舍可能带来什么问题？")
  console.log("")
}

discussBunPerformance()

// ----------------------------------------------------------------------------
// 8.3 Result 类型模式的优势
// ----------------------------------------------------------------------------

function discussResultPattern(): void {
  console.log("🤔 讨论话题 3: Result 类型模式的优势是什么？\n")

  console.log("问题: 为什么 OpenCode 使用 Result<T, E> 而不是 try-catch？\n")

  console.log("思考方向：\n")

  console.log("1️⃣ 显式错误处理")
  console.log("   try-catch: 错误可能被忽略，或捕获范围过大")
  console.log("   Result: 强制处理成功和失败两种情况\n")

  console.log("   // try-catch 方式 - 错误可能被忽略")
  console.log("   try {")
  console.log("     const data = JSON.parse(input)")
  console.log("     // 忘记处理错误？")
  console.log("   } catch (e) { /* 可能被忽略 */ }\n")

  console.log("   // Result 方式 - 强制处理")
  console.log("   const result = safeParse(input)")
  console.log("   if (result.success) { /* 必须处理成功 */ }")
  console.log("   else { /* 必须处理失败 */ }\n")

  console.log("2️⃣ 类型安全")
  console.log("   try-catch: catch 块中的错误类型是 unknown")
  console.log("   Result: 错误类型 E 可以精确定义\n")

  console.log("3️⃣ 可组合性")
  console.log("   Result 可以链式调用、map、flatMap")
  console.log("   更适合函数式编程风格\n")

  console.log("4️⃣ 无异常开销")
  console.log("   try-catch 有运行时开销")
  console.log("   Result 是普通对象，无额外开销\n")

  console.log("💡 苏格拉底式提问：")
  console.log("   • Result 模式是否让代码变得更冗长？这是好是坏？")
  console.log("   • 在什么情况下 try-catch 仍然是更好的选择？")
  console.log("   • Result 模式如何影响代码的可读性和可维护性？")
  console.log("")
}

discussResultPattern()

// ----------------------------------------------------------------------------
// 8.4 Zod 在 AI Agent 开发中的价值
// ----------------------------------------------------------------------------

function discussZodInAIAgent(): void {
  console.log("🤔 讨论话题 4: Zod 验证在 AI Agent 开发中的价值？\n")

  console.log("问题: 为什么 OpenCode 大量使用 Zod 进行运行时验证？\n")

  console.log("思考方向：\n")

  console.log("1️⃣ AI 输出的不确定性")
  console.log("   AI 模型的输出格式不完全可靠")
  console.log("   需要在运行时验证数据结构")
  console.log("   Zod 提供清晰的错误信息，便于调试\n")

  console.log("2️⃣ 工具定义即 Schema")
  console.log("   AI Agent 的工具需要描述输入/输出格式")
  console.log("   Zod Schema 可以直接转换为 JSON Schema")
  console.log("   实现了类型定义和文档的统一\n")

  console.log("   // 工具定义")
  console.log("   const ReadTool = Tool.define({")
  console.log("     schema: {")
  console.log("       input: z.object({")
  console.log("         path: z.string().describe('File path'),")
  console.log("       }),")
  console.log("       // ...")
  console.log("     },")
  console.log("   })\n")

  console.log("3️⃣ 类型安全与运行时验证的桥梁")
  console.log("   TypeScript: 编译时类型检查")
  console.log("   Zod: 运行时类型验证")
  console.log("   两者结合实现全链路类型安全\n")

  console.log("4️⃣ 自动类型推断")
  console.log("   type Input = z.infer<typeof schema>")
  console.log("   Schema 定义一次，类型自动生成")
  console.log("   避免类型定义和运行时验证的不一致\n")

  console.log("💡 苏格拉底式提问：")
  console.log("   • 如果 AI 输出的格式与 Schema 不匹配，应该如何处理？")
  console.log("   • Zod 的验证开销会影响 AI Agent 的响应速度吗？")
  console.log("   • 除了验证，Zod 还能如何帮助 AI Agent 开发？")
  console.log("")
}

discussZodInAIAgent()

// ----------------------------------------------------------------------------
// 8.5 总结
// ----------------------------------------------------------------------------

function showDiscussionSummary(): void {
  console.log("📚 讨论总结：\n")

  console.log("┌────────────────────────────────────────────────────────────────────────────┐")
  console.log("│ 主题                               │ 核心洞见                               │")
  console.log("├────────────────────────────────────────────────────────────────────────────┤")
  console.log("│ TypeScript vs Python              │ 编译时类型安全 vs 运行时灵活性          │")
  console.log("│ Bun 性能优势                       │ 现代架构 + 优秀引擎 + 内置工具          │")
  console.log("│ Result 模式                        │ 显式错误处理 + 类型安全                 │")
  console.log("│ Zod 在 AI Agent                    │ 连接类型定义与运行时验证                │")
  console.log("└────────────────────────────────────────────────────────────────────────────┘")
  console.log("")

  console.log("🎯 下一步学习：")
  console.log("   • Day 2: 深入 Tool 系统")
  console.log("   • Day 3: Session 与消息系统")
  console.log("   • Day 4: Provider 系统")
  console.log("")
}

showDiscussionSummary()

console.log("\n=== Day 1 测试开始 ===\n")

// Part 1 测试
console.log("Part 1: 类型系统")
console.log("  formatInput('hello'):", formatInput("hello"))
console.log("  formatInput(42):", formatInput(42))
console.log("  first([1,2,3]):", first([1, 2, 3]))
console.log("  wrap('test'):", wrap("test"))

// Part 2 测试
console.log("\nPart 2: 异步编程")
console.log("  delay 函数已定义")

// Part 5 测试
console.log("\nPart 5: 实战")
console.log("  divide(10, 2):", divide(10, 2))
console.log("  divide(10, 0):", divide(10, 0))

// 验证用户
const userData = { id: 1, name: "Alice" }
const validated = validateUser(userData)
console.log("  validateUser:", validated)

console.log("\n=== Day 1 测试结束 ===\n")

// 提示：运行此文件
// bun zhh_learning/lessons/day1-ts-basics.ts
