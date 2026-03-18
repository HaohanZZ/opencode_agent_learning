/**
 * ============================================================
 * Day 3: Session与消息系统 - 学习索引
 * ============================================================
 *
 * 📌 学习路径
 * ------------------------------------------------------------
 *
 * Day 3 分为四个小节，建议按顺序学习：
 *
 *   Day 3-A: Session与Storage基础
 *     → 理解对话容器和持久化机制
 *
 *   Day 3-B: Zod discriminatedUnion详解
 *     → 掌握类型区分的核心技术
 *
 *   Day 3-C: Message与Part系统
 *     → 学习消息内容的多层结构
 *
 *   Day 3-D: 完整流程与实战
 *     → 串联所有知识，模拟真实场景
 *
 * ============================================================
 * 📊 核心知识图谱
 * ============================================================
 *
 * ┌─────────────────────────────────────────────────────────────┐
 * │                                                             │
 * │   Session（容器）                                            │
 * │     ├── 隔离：不同对话互不干扰                               │
 * │     ├── 持久化：对话可保存恢复                               │
 * │     └── 追踪：完整的对话历史                                 │
 * │                                                             │
 * │   Storage（手段）                                            │
 * │     ├── 文件路径 = 数据关系                                  │
 * │     ├── CRUD操作：write/read/update/remove/list             │
 * │     └── 降序ID：新数据自然排前面                             │
 * │                                                             │
 * │   discriminatedUnion（类型）                                 │
 * │     ├── 共同字段（discriminant）区分类型                     │
 * │     ├── 字面量类型提供编译时检查                             │
 * │     └── O(1)验证性能                                        │
 * │                                                             │
 * │   Message → Part（结构）                                     │
 * │     ├── User Message：用户输入和选择                         │
 * │     ├── Assistant Message：AI回复和成本                      │
 * │     └── Part：独立内容单元（text/tool/file/...）             │
 * │                                                             │
 * │   Bus事件系统（通信）                                        │
 * │     ├── 发布-订阅模式解耦组件                                │
 * │     ├── message.part.updated支持流式响应                    │
 * │     └── 类型安全的事件数据                                   │
 * │                                                             │
 * │   NamedError（错误）                                         │
 * │     ├── 结构化错误数据                                       │
 * │     ├── 可序列化和反序列化                                   │
 * │     └── 类型判断和恢复                                       │
 * │                                                             │
 * └─────────────────────────────────────────────────────────────┘
 *
 * ============================================================
 * 📁 文件列表
 * ============================================================
 *
 *   day3-a-session-storage.ts     Session与Storage基础
 *   day3-b-discriminated-union.ts discriminatedUnion详解
 *   day3-c-message-part.ts        Message与Part系统
 *   day3-d-complete-flow.ts       完整流程与实战
 *
 * ============================================================
 * 🎯 学习建议
 * ============================================================
 *
 * 1. 每节学习时间：30-45分钟
 *
 * 2. 学习方法：
 *    - 先阅读"核心观点"，把握重点
 *    - 运行代码，观察输出
 *    - 完成"预测-验证"环节
 *    - 回答"自测检查点"
 *    - 尝试"修改实验"
 *
 * 3. 实践建议：
 *    - 不要只看，要动手修改代码
 *    - 尝试打破代码，观察错误信息
 *    - 完成练习题，巩固理解
 *
 * ============================================================
 * 🔗 与源码对照
 * ============================================================
 *
 * 学习完这四节后，你可以阅读以下源码：
 *
 *   packages/opencode/src/session/index.ts
 *     → Session的核心实现
 *
 *   packages/opencode/src/storage/index.ts
 *     → Storage的完整实现
 *
 *   packages/opencode/src/message/message-v2.ts
 *     → Message和Part的完整定义
 *
 *   packages/opencode/src/bus/bus.ts
 *     → Bus事件系统实现
 *
 *   packages/opencode/src/id/id.ts
 *     → Identifier降序ID实现
 *
 * ============================================================
 */

console.log("\n" + "=".repeat(60))
console.log("📚 Day 3: Session与消息系统")
console.log("=".repeat(60))
console.log("\n请按顺序学习以下文件：\n")
console.log("  1️⃣  day3-a-session-storage.ts")
console.log("      Session与Storage基础\n")
console.log("  2️⃣  day3-b-discriminated-union.ts")
console.log("      discriminatedUnion详解\n")
console.log("  3️⃣  day3-c-message-part.ts")
console.log("      Message与Part系统\n")
console.log("  4️⃣  day3-d-complete-flow.ts")
console.log("      完整流程与实战\n")
console.log("=".repeat(60))
