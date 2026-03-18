/**
 * ============================================================
 * Day 3-A: Session与Storage基础
 * ============================================================
 *
 * 📌 核心观点（30秒版）
 * ------------------------------------------------------------
 *
 * 1个核心：Session是对话的容器，Storage是持久化的手段
 *
 * 1个设计：文件路径 = 数据关系（session/.../message/.../part）
 *
 * 1个技巧：降序ID让最新数据自然排前面
 *
 * 记住这3点，你就能理解Session和Storage的设计。
 *
 * ============================================================
 * 学习目标
 * ------------------------------------------------------------
 *
 * 完成本节后，你能回答：
 *   - Session是什么？为什么需要它？
 *   - Storage如何组织数据？
 *   - 降序ID是如何工作的？
 *
 * ============================================================
 */

import z from "zod"
import * as path from "path"
import * as fs from "fs"

// ============================================================
// 第1部分: Session概念 - 从问题出发
// ============================================================

/**
 * ------------------------------------------------------------
 * 🤔 先思考一个问题
 * ------------------------------------------------------------
 *
 * 假设你要开发一个AI对话工具（类似ChatGPT），
 * 你会如何管理用户的对话？
 *
 * 暂停一下，想想你需要存储哪些信息...
 * user: 会话内容 -》 ai/user/system会话， tool call, mcps, skills...
 * 
 * ...思考中...
 *
 * 你可能会想到：
 *   - 用户说了什么
 *   - AI回复了什么
 *   - 什么时候说的
 *   - 这是对话的第几轮
 *
 * 但这些都是"内容"，不是"容器"。
 *
 * 问题来了：如何组织这些内容？
 */

/**
 * ------------------------------------------------------------
 * 1.1 Session是什么？
 * ------------------------------------------------------------
 *
 * Session = 会话 = 一次完整对话的容器
 *
 * 类比理解：
 *   - 微信聊天 → 一个聊天窗口 = 一个Session
 *   - ChatGPT对话 → 一个新对话 = 一个Session
 *   - 浏览器Session → 一次登录会话
 *
 * ⚠️ 类比边界（重要！）：
 *   - 微信聊天：服务器存储，同步获取
 *   - Session：本地文件存储，异步流式
 *   - 这决定了我们后面要学的Storage设计
 */

// Session的核心数据结构
namespace SessionDemo {
  export const Info = z.object({
    id: z.string(), // 唯一标识符
    projectID: z.string(), // 所属项目
    directory: z.string(), // 工作目录
    title: z.string(), // 会话标题
    version: z.string(), // OpenCode版本
    time: z.object({
      created: z.number(), // 创建时间戳（毫秒）
      updated: z.number(), // 最后更新时间
    }),
    parentID: z.string().optional(), // 父Session（fork功能）
  })

  export type Info = z.infer<typeof Info>
}

// ====== 运行 ======
console.log("\n========== 1.1 Session示例 ==========")
const exampleSession: SessionDemo.Info = {
  id: "session_20240101_abc123",
  projectID: "project_git_hash",
  directory: "/Users/zhh/projects/my-app",
  title: "Fix login bug",
  version: "1.0.0",
  time: {
    created: Date.now(),
    updated: Date.now(),
  },
}
console.log("Session信息:", exampleSession)

/**
 * ------------------------------------------------------------
 * 1.2 为什么需要Session？（第一性原理）
 * ------------------------------------------------------------
 *
 * 问题：为什么不直接存储消息，而要引入Session这层抽象？
 *
 * 思考30秒...
 *
 * 答案：三个核心需求
 *
 *   1. 隔离（Isolation）
 *      - 不同对话之间互不干扰
 *      - 类似：不同微信聊天窗口的消息不会混在一起
 *
 *   2. 持久化（Persistence）
 *      - 对话可以保存，下次继续
 *      - 类似：关闭ChatGPT后，历史对话还在
 *
 *   3. 追踪（Tracking）
 *      - 记录完整的对话历史
 *      - 类似：可以回看整个聊天记录
 */

/**
 * ------------------------------------------------------------
 * 1.3 Session的生命周期
 * ------------------------------------------------------------
 *
 * Session的生命周期：
 *
 *   创建 → 活跃 → 完成/归档 → 删除
 *
 * 具体流程：
 *
 *   1. 用户输入第一个问题
 *      └─→ Session.create() 创建新Session
 *
 *   2. 用户持续对话
 *      └─→ 添加Message，更新Session
 *
 *   3. 用户关闭或长时间不活动
 *      └─→ Session自动归档
 *
 *   4. 用户删除对话
 *      └─→ Session.remove() 删除Session及相关数据
 *
 * 特殊场景：Fork（分支）
 *   - 用户可以从历史消息创建新的Session
 *   - 新Session继承之前的消息历史
 *   - 类似Git的分支功能
 */

// Session状态枚举（概念性）
enum SessionState {
  ACTIVE = "active", // 活跃中
  IDLE = "idle", // 空闲
  COMPACTING = "compacting", // 压缩中（清理历史）
  ARCHIVED = "archived", // 已归档
}

/**
 * ------------------------------------------------------------
 * 📝 自测检查点 1
 * ------------------------------------------------------------
 *
 * 完成上面内容后，回答以下问题（不要往下看）：
 */
console.log("\n=== 📝 自测检查点 1 ===")
console.log("1. Session的三个核心作用是什么？")
console.log("2. Session的parentID字段有什么用？")
console.log("3. 如果没有Session这层抽象，会有什么问题？")
console.log("\n答案在下方...\n")

// 答案
const checkpoint1Answers = {
  q1: "隔离、持久化、追踪",
  q2: "用于fork功能，新Session可以继承父Session的消息历史",
  q3: "消息会混在一起，无法区分不同对话，无法保存和恢复对话",
}
console.log("参考答案:", checkpoint1Answers)

// ============================================================
// 第2部分: Storage持久化
// ============================================================

/**
 * ------------------------------------------------------------
 * 🤔 再思考一个问题
 * ------------------------------------------------------------
 *
 * 你有了一个Session对象，但它在内存中。
 * 程序关闭后，它就消失了。
 *
 * 如何让它"活"下来？
 *
 * 思考30秒...
 *
 * 你可能想到：
 *   - 存到数据库（MySQL、MongoDB...）
 *   - 存到文件（JSON、二进制...）
 *   - 存到浏览器（LocalStorage...）
 *
 * OpenCode的选择：文件存储（JSON）
 *
 * 为什么？
 *   - 简单：无需安装数据库
 *   - 透明：直接用文件管理器查看
 *   - 跨平台：Windows/macOS/Linux通用
 */

/**
 * ------------------------------------------------------------
 * 2.1 Storage的目录结构
 * ------------------------------------------------------------
 *
 * storage/
 * ├── session/
 * │   ├── {projectID}/
 * │   │   ├── {sessionID}.json        ← Session信息
 * │   │   └── {sessionID2}.json
 * │   └── {projectID2}/
 * ├── message/
 * │   ├── {sessionID}/
 * │   │   ├── {messageID}.json        ← Message信息
 * │   │   └── {messageID2}.json
 * ├── part/
 * │   ├── {messageID}/
 * │   │   ├── {partID}.json           ← Part信息
 * │   │   └── {partID2}.json
 * └── migration                        ← 数据迁移版本号
 *
 * 🔑 核心设计：
 *   文件路径 = 数据关系
 *   - session/projectID/sessionID.json 表示这个Session属于这个项目
 *   - message/sessionID/messageID.json 表示这个Message属于这个Session
 *   - part/messageID/partID.json 表示这个Part属于这个Message
 */

/**
 * ------------------------------------------------------------
 * 2.2 Storage核心API
 * ------------------------------------------------------------
 *
 * OpenCode的Storage提供简单的CRUD操作：
 *
 *   Storage.write(key, value)   写入数据
 *   Storage.read(key)           读取数据
 *   Storage.update(key, fn)     更新数据
 *   Storage.remove(key)         删除数据
 *   Storage.list(prefix)        列出所有匹配的数据
 *
 * key是一个字符串数组，代表文件路径：
 *   ["session", projectID, sessionID]
 *   → storage/session/{projectID}/{sessionID}.json
 */

// 简化版Storage实现（用于理解原理）
class SimpleStorage {
  private storageDir = "./demo_storage"

  init(dir: string) {
    this.storageDir = dir
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
  }

  private keyToPath(key: string[]): string {
    return path.join(this.storageDir, ...key) + ".json"
  }

  async write<T>(key: string[], value: T): Promise<void> {
    const filePath = this.keyToPath(key)
    const dir = path.dirname(filePath)

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }

    await Bun.write(filePath, JSON.stringify(value, null, 2))
    console.log(`[Storage] 写入: ${filePath}`)
  }

  async read<T>(key: string[]): Promise<T> {
    const filePath = this.keyToPath(key)
    const file = Bun.file(filePath)

    if (!(await file.exists())) {
      throw new Error(`Storage not found: ${filePath}`)
    }

    const data = await file.json()
    console.log(`[Storage] 读取: ${filePath}`)
    return data as T
  }

  async update<T>(key: string[], updater: (draft: T) => void): Promise<T> {
    const data = await this.read<T>(key)
    updater(data)
    await this.write(key, data)
    return data
  }

  async remove(key: string[]): Promise<void> {
    const filePath = this.keyToPath(key)
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
      console.log(`[Storage] 删除: ${filePath}`)
    }
  }

  async list(prefix: string[]): Promise<string[][]> {
    const dir = path.join(this.storageDir, ...prefix)
    if (!fs.existsSync(dir)) {
      return []
    }

    const files = fs.readdirSync(dir, { recursive: true }) as string[]
    return files.filter((f) => f.endsWith(".json")).map((f) => [...prefix, f.slice(0, -5)])
  }
}

// ====== 🔮 预测-验证环节 ======
console.log("\n========== 🔮 预测-验证环节 ==========")
console.log("预测：以下代码会创建什么目录结构？")
console.log(`
  storage.write(["session", "project_001", "session_001"], { title: "Test" })
`)

// 你的预测：_______

// 验证
const storage = new SimpleStorage()
storage.init("./demo_storage_temp")

async function predictDemo() {
  await storage.write(["session", "project_001", "session_001"], {
    id: "session_001",
    title: "Test Session",
    created: Date.now(),
  })

  console.log("\n实际创建的目录结构：")
  console.log("  demo_storage_temp/")
  console.log("  └── session/")
  console.log("      └── project_001/")
  console.log("          └── session_001.json")

  // 清理
  fs.rmSync("./demo_storage_temp", { recursive: true, force: true })
}

predictDemo()

/**
 * ------------------------------------------------------------
 * 2.3 Storage实战：完整CRUD演示
 * ------------------------------------------------------------
 */

// ====== 运行 ======
console.log("\n========== 2.3 Storage CRUD演示 ==========")

async function demoStorageCRUD() {
  const s = new SimpleStorage()
  s.init("./demo_storage_crud")

  // 1. 写入
  console.log("\n--- 写入 ---")
  await s.write(["session", "project_001", "session_001"], {
    id: "session_001",
    title: "My first session",
    created: Date.now(),
  })

  // 2. 读取
  console.log("\n--- 读取 ---")
  const session = await s.read<{ id: string; title: string }>(["session", "project_001", "session_001"])
  console.log("读取到的Session:", session)

  // 3. 更新
  console.log("\n--- 更新 ---")
  await s.update<{ id: string; title: string }>(["session", "project_001", "session_001"], (draft) => {
    draft.title = "Updated session title"
  })

  // 4. 列出
  console.log("\n--- 列出 ---")
  const sessions = await s.list(["session", "project_001"])
  console.log("所有Session keys:", sessions)

  // 5. 删除
  console.log("\n--- 删除 ---")
  await s.remove(["session", "project_001", "session_001"])

  // 清理
  fs.rmSync("./demo_storage_crud", { recursive: true, force: true })
  console.log("\n✅ 清理演示存储")
}

demoStorageCRUD()

/**
 * ------------------------------------------------------------
 * 2.4 Python vs Bun Storage对比
 * ------------------------------------------------------------
 *
 * Python传统方式：
 *   import json
 *   with open(f"{storage_dir}/session.json", "w") as f:
 *       json.dump(data, f)
 *
 * Bun方式（更简洁）：
 *   await Bun.write(path, JSON.stringify(data))
 *
 * 关键差异：
 *   1. Bun内置JSON处理，无需import json
 *   2. Bun.write是异步的，性能更好
 *   3. Bun.file()返回Promise，适合流式处理
 */

/**
 * ------------------------------------------------------------
 * 📝 自测检查点 2
 * ------------------------------------------------------------
 */
console.log("\n=== 📝 自测检查点 2 ===")
console.log("1. Storage的key ['session', 'project_001', 'sess_abc'] 对应什么文件路径？")
console.log("2. 为什么要用文件存储而不是数据库？")
console.log("3. Bun.write相比Python的json.dump有什么优势？")
console.log("\n答案在下方...\n")

const checkpoint2Answers = {
  q1: "storage/session/project_001/sess_abc.json",
  q2: "简单、透明、跨平台，无需安装数据库",
  q3: "异步写入性能更好，API更简洁，内置JSON处理",
}
console.log("参考答案:", checkpoint2Answers)

// ============================================================
// 第3部分: 降序ID
// ============================================================

/**
 * ------------------------------------------------------------
 * 🤔 又一个问题
 * ------------------------------------------------------------
 *
 * 假设你有1000个Session，你想显示最新的10个。
 *
 * 方案1：每次查询时排序
 *   sessions.sort((a, b) => b.created - a.created)
 *   问题：O(n log n)，每次都要遍历所有
 *
 * 方案2：ID本身就有序
 *   新Session的ID > 旧Session的ID
 *   字符串比较即可：ID大的排在前面
 *
 * 思考：方案2如何实现？
 */

/**
 * ------------------------------------------------------------
 * 3.1 降序ID的数学原理
 * ------------------------------------------------------------
 *
 * 核心思想：把时间戳编码到ID中
 *
 * 问题：如果直接用时间戳作为ID的一部分，
 *       新的时间戳 > 旧的时间戳，
 *       所以新ID > 旧ID，排序后新的在前，对吧？
 *
 * 等等，有问题！
 *
 * 假设时间戳 t1 = 1000 (早), t2 = 2000 (晚)
 * 正序编码后：
 *   id1 = "session_1000_xxx"
 *   id2 = "session_2000_xxx"
 *
 * 字符串比较：id1 < id2 ✓（新的在前，看起来对的）
 *
 * 但如果在同一年份：
 *   t1 = 20240101 (早), t2 = 20240201 (晚)
 *   id1 = "session_20240101_xxx"
 *   id2 = "session_20240201_xxx"
 *
 * 字符串比较：id1 < id2 ✓（还是对的）
 *
 * 问题在哪？
 *
 * 实际上OpenCode用的是**毫秒时间戳**，转换成hex后：
 *   t1 = 1704067200000 (2024-01-01)
 *   t2 = 1706745600000 (2024-02-01)
 *
 * hex编码后：
 *   id1 = "ses_18c4b280000_xxx"
 *   id2 = "ses_18c9b280000_xxx"
 *
 * 字符串比较：id1 < id2 ✓（新的在前）
 *
 * 所以看起来正序就可以？为什么要"降序"？
 *
 * ------------------------------------------------------------
 * 关键发现：OpenCode的降序不是让新ID更大，而是让ID字符串在
 * 字典序排序时，新的排在前面。
 *
 * 实际上，OpenCode对时间戳取反（~），这是一个位运算技巧：
 *   正序：t1=1000, t2=2000 → id1 < id2 (字符串比较)
 *   降序：~t1 > ~t2 → 编码后 id1 > id2 (新的在前面)
 *
 * 但在字符串比较的场景下，正序也能实现"新的在前"，
 * 降序的主要目的是：让ID的前几位就能区分时间顺序。
 * ------------------------------------------------------------
 */

/**
 * ------------------------------------------------------------
 * 3.2 ID生成实现
 * ------------------------------------------------------------
 */

// 简化版ID生成器（实际源码使用Identifier.descending）
function generateSessionID(): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 8)
  return `session_${timestamp}_${random}`
}

// 实际源码的Identifier原理（简化版）
namespace IdentifierDemo {
  const prefixes = {
    session: "ses",
    message: "msg",
    part: "prt",
  } as const

  let lastTimestamp = 0
  let counter = 0

  export function create(prefix: keyof typeof prefixes, descending: boolean, timestamp: number = Date.now()): string {
    // 同一毫秒内计数器递增
    if (timestamp !== lastTimestamp) {
      lastTimestamp = timestamp
      counter = 0
    }
    counter++

    // 编码时间戳
    let now = BigInt(timestamp) * BigInt(0x1000) + BigInt(counter)

    // 降序：取反
    if (descending) {
      now = ~now
    }

    // 转换为hex字符串
    const hexPart = now.toString(16).slice(-12).padStart(12, "0")

    // 添加随机部分
    const random = Math.random().toString(36).substring(2, 8)

    return `${prefixes[prefix]}_${hexPart}_${random}`
  }
}

// ====== 🔮 预测-验证环节 ======
console.log("\n========== 🔮 预测-验证环节 ==========")
console.log("预测：下面两个降序ID，哪个是更新的？")

const predId1 = IdentifierDemo.create("session", true, Date.now() - 1000) // 1秒前
const predId2 = IdentifierDemo.create("session", true, Date.now()) // 现在

console.log(`  id1: ${predId1}`)
console.log(`  id2: ${predId2}`)
console.log("\n你的预测：id1 ___ id2（填 < 或 >）")

console.log(`\n实际比较：id1 ${predId1 < predId2 ? "<" : ">"} id2`)
console.log("结论：", predId1 < predId2 ? "id2更新（正确）" : "id1更新（需要检查）")

// ====== 🧪 修改实验 ======
console.log("\n========== 🧪 修改实验 ==========")
console.log("实验：将降序改为正序，观察ID比较结果\n")

const expId1Asc = IdentifierDemo.create("session", false, Date.now() - 1000)
const expId2Asc = IdentifierDemo.create("session", false, Date.now())

console.log(`正序 id1: ${expId1Asc}`)
console.log(`正序 id2: ${expId2Asc}`)
console.log(`比较结果：id1 ${expId1Asc < expId2Asc ? "<" : ">"} id2`)
console.log("\n观察：正序ID也能实现新的在前，但降序的位运算提供了更多灵活性")

/**
 * ------------------------------------------------------------
 * 3.3 ID格式验证
 * ------------------------------------------------------------
 *
 * OpenCode使用Zod验证ID格式：
 *
 *   Identifier.schema("session") → z.string().startsWith("ses")
 *   Identifier.schema("message") → z.string().startsWith("msg")
 */

const SessionIDSchema = z.string().startsWith("ses")
const MessageIDSchema = z.string().startsWith("msg")

console.log("\n========== 3.3 Schema验证演示 ==========")

try {
  SessionIDSchema.parse("ses_abc123")
  console.log("✅ 'ses_abc123' 是有效的Session ID")
} catch (e) {
  console.log("❌ 验证失败")
}

try {
  SessionIDSchema.parse("msg_abc123")
  console.log("✅ 'msg_abc123' 是有效的Session ID")
} catch (e) {
  console.log("❌ 'msg_abc123' 不是有效的Session ID（应以'ses'开头）")
}

/**
 * ------------------------------------------------------------
 * 📝 自测检查点 3
 * ------------------------------------------------------------
 */
console.log("\n=== 📝 自测检查点 3 ===")
console.log("1. 降序ID的目的是什么？")
console.log("2. 时间戳如何编码到ID中？")
console.log("3. 为什么要用startsWith验证ID？")
console.log("\n答案在下方...\n")

const checkpoint3Answers = {
  q1: "让新Session的ID在字符串比较时更大，排序时自然排在前面",
  q2: "乘以0x1000加计数器，转换为hex字符串",
  q3: "确保ID格式正确，防止混淆不同类型的ID",
}
console.log("参考答案:", checkpoint3Answers)

// ============================================================
// 第4部分: 简化版Session实现
// ============================================================

/**
 * ------------------------------------------------------------
 * 4.1 Session核心功能
 * ------------------------------------------------------------
 *
 * Session需要提供的核心功能：
 *   1. create()  - 创建新Session
 *   2. get()     - 获取Session信息
 *   3. update()  - 更新Session信息
 *   4. remove()  - 删除Session
 *   5. list()    - 列出所有Session
 */

class SimpleSession {
  private projectID: string
  private storage: SimpleStorage

  constructor(projectID: string, storage: SimpleStorage) {
    this.projectID = projectID
    this.storage = storage
  }

  async create(title?: string): Promise<SessionDemo.Info> {
    const session: SessionDemo.Info = {
      id: generateSessionID(),
      projectID: this.projectID,
      directory: process.cwd(),
      title: title || `New session - ${new Date().toISOString()}`,
      version: "1.0.0",
      time: {
        created: Date.now(),
        updated: Date.now(),
      },
    }

    await this.storage.write(["session", this.projectID, session.id], session)
    console.log(`[Session] 创建成功: ${session.id}`)
    return session
  }

  async get(sessionID: string): Promise<SessionDemo.Info> {
    return this.storage.read<SessionDemo.Info>(["session", this.projectID, sessionID])
  }

  async update(sessionID: string, updater: (session: SessionDemo.Info) => void): Promise<SessionDemo.Info> {
    const session = await this.storage.update<SessionDemo.Info>(["session", this.projectID, sessionID], (draft) => {
      updater(draft)
      draft.time.updated = Date.now()
    })
    console.log(`[Session] 更新成功: ${sessionID}`)
    return session
  }

  async remove(sessionID: string): Promise<void> {
    await this.storage.remove(["session", this.projectID, sessionID])
    console.log(`[Session] 删除成功: ${sessionID}`)
  }

  async list(): Promise<SessionDemo.Info[]> {
    const keys = await this.storage.list(["session", this.projectID])
    const sessions: SessionDemo.Info[] = []

    for (const key of keys) {
      const session = await this.storage.read<SessionDemo.Info>(key)
      sessions.push(session)
    }

    // 按创建时间降序排序
    sessions.sort((a, b) => b.time.created - a.time.created)
    return sessions
  }
}

/**
 * ------------------------------------------------------------
 * 4.2 完整示例
 * ------------------------------------------------------------
 */

async function demoSession() {
  console.log("\n========== 4.2 Session完整示例 ==========\n")

  const s = new SimpleStorage()
  s.init("./demo_session_storage")

  const sessionManager = new SimpleSession("project_demo", s)

  // 1. 创建
  console.log("=== 创建Session ===")
  const session1 = await sessionManager.create("学习OpenCode源码")
  console.log("Session信息:", session1)

  const session2 = await sessionManager.create("另一个会话")
  console.log("Session信息:", session2)

  // 2. 更新
  console.log("\n=== 更新Session ===")
  await sessionManager.update(session1.id, (draft) => {
    draft.title = "更新后的标题"
  })

  // 3. 列出
  console.log("\n=== 列出所有Session ===")
  const allSessions = await sessionManager.list()
  console.log(`共${allSessions.length}个Session`)
  allSessions.forEach((s, i) => {
    console.log(`  ${i + 1}. ${s.title} (${s.id})`)
  })

  // 4. 删除
  console.log("\n=== 删除Session ===")
  await sessionManager.remove(session1.id)

  // 清理
  fs.rmSync("./demo_session_storage", { recursive: true, force: true })
  console.log("\n✅ 清理演示存储")
}

demoSession()

// ============================================================
// 总结
// ============================================================

console.log("\n" + "=".repeat(60))
console.log("✅ Day 3-A 学习完成！")
console.log("=".repeat(60))

/**
 * ------------------------------------------------------------
 * 📊 知识图谱
 * ------------------------------------------------------------
 *
 * Session（容器）
 *   ├── 为什么需要？→ 隔离、持久化、追踪
 *   ├── 生命周期：创建→活跃→归档→删除
 *   └── 特殊功能：Fork（parentID）
 *
 * Storage（手段）
 *   ├── 目录结构：路径=关系
 *   ├── 核心API：write/read/update/remove/list
 *   └── 技术选型：文件存储（简单、透明、跨平台）
 *
 * Identifier（技巧）
 *   ├── 降序ID：新数据自然排前面
 *   ├── 编码方式：时间戳+计数器+随机
 *   └── 验证：startsWith确保格式正确
 */

/**
 * ------------------------------------------------------------
 * 🎯 练习题
 * ------------------------------------------------------------
 */

/**
 * 练习1：分步实现（模仿→理解→应用）
 *
 * 第1步（模仿）：
 *   复制SimpleStorage的代码，将存储目录改为"./my_storage"
 *
 * 第2步（理解）：
 *   将keyToPath方法中的".json"改为".txt"，观察会发生什么
 *
 * 第3步（应用）：
 *   实现一个新方法exists(key)，检查数据是否存在
 *
 * 检查点：
 *   - 第2步后，能正常读取吗？为什么？
 *   - 第3步的返回值类型是什么？
 */

/**
 * 练习2：Session搜索
 *
 * 要求：
 *   写一个函数，在所有Session的title中搜索关键词
 *
 * 提示：
 *   - 使用list()获取所有Session
 *   - 使用filter()过滤
 *
 * 答案模板：
 *   async function searchSessions(
 *     manager: SimpleSession,
 *     keyword: string
 *   ): Promise<SessionDemo.Info[]> {
 *     const sessions = await manager.list()
 *     return sessions.filter(s => s.title.includes(keyword))
 *   }
 */

/**
 * ------------------------------------------------------------
 * 🤔 苏格拉底式讨论问题
 * ------------------------------------------------------------
 *
 * 问题1：如果要在Session中添加"标签"功能，如何设计？
 *
 * 提示：
 *   - 标签是一对多的关系（一个Session可以有多个标签）
 *   - 如何存储？在Session.Info中添加字段？
 *   - 如何按标签搜索？需要额外的索引吗？
 *
 * 问题2：Storage的并发写入如何处理？
 *
 * 提示：
 *   - 两个操作同时写入同一文件会发生什么？
 *   - OpenCode使用Lock机制，你能想到更简单的方案吗？
 *
 * 问题3：降序ID在跨年后会怎样？
 *
 * 提示：
 *   - 年份变化会影响字符串比较吗？
 *   - hex编码比日期字符串编码有什么优势？
 */

console.log("\n📚 下一步：Day 3-B - Zod discriminatedUnion详解")
console.log("   学习如何用类型系统处理复杂消息结构")
