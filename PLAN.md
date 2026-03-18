# OpenCode 项目学习计划

## 个人背景

| 项目         | 信息                                        |
| ------------ | ------------------------------------------- |
| 编程经验     | 1-3年                                       |
| 主要语言     | Python                                      |
| AI Agent经验 | 了解概念                                    |
| Bun/Monorepo | 不熟悉                                      |
| 学习目标     | 理解核心架构、参与项目开发、构建自己的Agent |
| 学习方式     | 理论与实践结合                              |
| 时间投入     | 全职学习                                    |
| 笔记语言     | 混合（代码英文，笔记中文）                  |

---

## 第一周：基础与核心

### Day 1: TypeScript + Bun快速入门

**上午 (理论)**:

- TypeScript核心概念
  - 类型系统 vs Python type hints
  - interface 与 type
  - 泛型基础
  - 异步编程：Promise vs Python asyncio
  - 模块系统：ESM vs Python import
- Bun运行时
  - 安装：Windows使用 `powershell -c "irm bun.sh/install.ps1 | iex"`
  - 内置API：Bun.file(), Bun.serve()
  - 包管理：bun install, bun add

**下午 (实践)**:

```bash
# 项目启动
cd D:\opencode\opencode
bun install
bun dev  # 启动CLI开发模式
```

**练习文件**: `exercises/day1-ts-basics.ts`

**核心代码阅读**:

- `packages/util/src/` - 简单工具函数
- `packages/opencode/src/util/` - 项目工具

**输出**: `notes/day1-ts-bun.md`

---

### Day 2: 项目结构与Tool系统

**上午 (理论)**:

- Monorepo架构
  - workspaces配置
  - 包依赖关系
  - catalog依赖共享
- 代码规范
  - 阅读AGENTS.md
  - 阅读STYLE_GUIDE.md
- Tool系统概念
  - Tool接口定义
  - Zod schema验证
  - 执行上下文

**下午 (实践)**:

```bash
# 运行类型检查
bun turbo typecheck

# 运行Tool测试
cd packages/opencode
bun test test/tool/
```

**核心代码阅读**:

- `packages/opencode/src/tool/tool.ts` - Tool基类定义
- `packages/opencode/src/tool/read.ts` - 简单工具示例
- `packages/opencode/src/tool/bash.ts` - 复杂工具示例

**输出**: `notes/day2-tool-system.md`

---

### Day 3: Session与消息系统

**上午 (理论)**:

- Session概念
  - 会话生命周期
  - 状态管理
  - 持久化机制
- 消息系统
  - 消息类型定义
  - 消息流转
  - 上下文构建

**下午 (实践)**:

```bash
# 运行Session测试
cd packages/opencode
bun test test/session/
```

**核心代码阅读**:

- `packages/opencode/src/session/index.ts` - Session主文件
- `packages/opencode/src/session/message.ts` - 消息定义
- `packages/opencode/src/session/message-v2.ts` - 消息格式v2
- `packages/opencode/src/session/llm.ts` - LLM交互

**输出**: `notes/day3-session.md`

---

### Day 4: Provider系统

**上午 (理论)**:

- Provider架构
  - 多模型支持原理
  - AI SDK集成
  - 统一接口设计
- 模型配置
  - 支持的平台列表
  - 配置方式
  - 流式响应

**下午 (实践)**:

```bash
# 运行Provider测试
cd packages/opencode
bun test test/provider/
```

**核心代码阅读**:

- `packages/opencode/src/provider/provider.ts` - Provider定义
- `packages/opencode/src/provider/models.ts` - 模型列表
- `packages/opencode/src/provider/transform.ts` - 消息转换

**支持平台**:

- Anthropic (Claude)
- OpenAI
- Google (Gemini)
- Azure
- Groq
- Mistral
- 本地模型 (Ollama等)

**输出**: `notes/day4-provider.md`

---

### Day 5: Agent核心

**上午 (理论)**:

- Agent概念
  - Agent vs Tool的区别
  - Agent类型：build vs plan
  - 上下文注入
- 系统提示词
  - 提示词构建策略
  - 工具描述注入
  - 上下文管理

**下午 (实践)**:

```bash
# 运行Agent测试
cd packages/opencode
bun test test/agent/
```

**核心代码阅读**:

- `packages/opencode/src/agent/agent.ts` - Agent定义
- `packages/opencode/src/session/prompt.ts` - 提示词构建
- `packages/opencode/src/session/system.ts` - 系统消息

**输出**: `notes/day5-agent.md`

---

### Day 6: 上下文管理与MCP

**上午 (理论)**:

- 上下文管理
  - Token限制
  - 消息压缩策略
  - 截断机制
- MCP协议
  - Model Context Protocol概念
  - 服务器集成
  - 工具扩展

**下午 (实践)**:

```bash
# 运行相关测试
cd packages/opencode
bun test test/tool/truncation.test.ts
```

**核心代码阅读**:

- `packages/opencode/src/session/compaction.ts` - 压缩策略
- `packages/opencode/src/tool/truncation.ts` - 截断工具
- `packages/opencode/src/cli/cmd/mcp.ts` - MCP命令

**输出**: `notes/day6-context-mcp.md`

---

### Day 7: 第一周总结

**上午**:

- 复习所有笔记
- 绘制完整架构图
- 整理问题清单

**下午**:

- 调试运行完整流程
- 使用opencode进行实际任务
- 准备实践项目

**输出**: `notes/week1-summary.md`

---

## 第二周：实践与进阶

### Day 8: 编写第一个Tool

**目标**: 创建一个自定义工具

**步骤**:

1. 分析现有Tool实现模式
2. 定义Zod schema
3. 实现execute方法
4. 编写单元测试

**参考代码**:

```typescript
// Tool定义模式
import { Tool } from "./tool"
import { z } from "zod"

export const myTool = Tool.define({
  name: "my_tool",
  schema: {
    input: z.object({
      param: z.string().describe("Parameter description"),
    }),
    output: z.object({
      result: z.string(),
    }),
  },
  execute: async (input, context) => {
    // Implementation
    return { result: "..." }
  },
})
```

**项目目录**: `projects/my-first-tool/`

**输出**: `notes/day8-first-tool.md`

---

### Day 9: 前端TUI理解

**上午 (理论)**:

- OpenTUI框架
  - 组件模型
  - 事件系统
  - 状态管理
- SolidJS基础
  - 响应式原理
  - 组件生命周期
  - Signals

**下午 (实践)**:

- 分析TUI组件结构
- 理解用户交互流程

**核心代码阅读**:

- `packages/opencode/src/cli/cmd/tui/` - TUI实现
- `packages/ui/` - UI组件库

**输出**: `notes/day9-tui.md`

---

### Day 10: 测试框架深入

**上午 (理论)**:

- Bun测试框架
  - describe/it/test语法
  - 断言API
  - Mock与Spy
  - 覆盖率报告

**下午 (实践)**:

```bash
# 运行全部测试
cd packages/opencode
bun test

# 带覆盖率
bun test --coverage

# 单个测试文件
bun test test/tool/read.test.ts
```

**输出**: `notes/day10-testing.md`

---

### Day 11: 实际Issue修复

**目标**: 选择一个GitHub Issue进行修复

**步骤**:

1. 浏览Issues列表，寻找 `good first issue`
2. 分析问题描述
3. 定位相关代码
4. 实现修复方案
5. 编写测试用例
6. 准备PR

**输出**: `notes/day11-issue-fix.md`

---

### Day 12: 构建简化版Agent

**目标**: 基于学到的架构创建独立Agent项目

**功能要求**:

- 支持基本对话
- 集成1-2个工具
- 会话管理

**项目目录**: `projects/simple-agent/`

**输出**: `notes/day12-simple-agent.md`

---

### Day 13: 性能与部署

**上午 (理论)**:

- 构建流程
  - 构建脚本分析
  - 产物结构
- 性能优化
  - 并发处理
  - 内存管理
  - 响应时间

**下午 (实践)**:

```bash
# 构建项目
cd packages/opencode
bun run build

# 分析产物
ls -la dist/
```

**核心代码阅读**:

- `packages/opencode/script/build.ts` - 构建脚本

**输出**: `notes/day13-build-deploy.md`

---

### Day 14: 总结与展望

**上午**:

- 整理所有学习笔记
- 完成架构图
- 代码规范复习

**下午**:

- 规划下一步学习路线
- 准备贡献代码
- 加入社区（Discord）

**输出**: `notes/final-summary.md`

---

## 每日学习节奏（全职）

| 时间        | 活动               | 时长 |
| ----------- | ------------------ | ---- |
| 9:00-12:00  | 理论学习与源码阅读 | 3h   |
| 14:00-17:00 | 实践编码与调试     | 3h   |
| 19:00-21:00 | 笔记整理与复习     | 2h   |

---

## 目录结构

```
opencode_agent_learning/
├── PLAN.md              # 本计划文件
├── notes/               # 学习笔记（中文）
│   ├── day1-ts-bun.md
│   ├── day2-tool-system.md
│   ├── ...
│   └── final-summary.md
├── exercises/           # 练习代码
│   ├── day1-ts-basics.ts
│   ├── day2-bun-apis.ts
│   └── ...
└── projects/            # 实践项目
    ├── my-first-tool/
    └── simple-agent/
```

---

## 核心代码索引

### 入口与启动

| 文件                                     | 说明     |
| ---------------------------------------- | -------- |
| `packages/opencode/src/index.ts`         | CLI入口  |
| `packages/opencode/src/cli/cmd/cmd.ts`   | 命令定义 |
| `packages/opencode/src/cli/bootstrap.ts` | 初始化   |

### Tool系统

| 文件                | 说明     |
| ------------------- | -------- |
| `src/tool/tool.ts`  | Tool基类 |
| `src/tool/read.ts`  | 文件读取 |
| `src/tool/write.ts` | 文件写入 |
| `src/tool/bash.ts`  | 命令执行 |
| `src/tool/grep.ts`  | 内容搜索 |
| `src/tool/glob.ts`  | 文件匹配 |

### Session系统

| 文件                     | 说明          |
| ------------------------ | ------------- |
| `src/session/index.ts`   | Session主文件 |
| `src/session/message.ts` | 消息定义      |
| `src/session/llm.ts`     | LLM交互       |
| `src/session/prompt.ts`  | 提示词构建    |

### Provider系统

| 文件                        | 说明         |
| --------------------------- | ------------ |
| `src/provider/provider.ts`  | Provider定义 |
| `src/provider/models.ts`    | 模型列表     |
| `src/provider/transform.ts` | 消息转换     |

### Agent系统

| 文件                 | 说明      |
| -------------------- | --------- |
| `src/agent/agent.ts` | Agent定义 |

### 前端TUI

| 目录               | 说明     |
| ------------------ | -------- |
| `src/cli/cmd/tui/` | TUI实现  |
| `packages/ui/`     | UI组件库 |

---

## 常用命令

```bash
# 安装依赖
bun install

# 运行CLI开发模式
bun dev

# 类型检查
bun turbo typecheck

# 运行测试
cd packages/opencode && bun test

# 运行单个测试
bun test test/tool/read.test.ts

# 构建项目
cd packages/opencode && bun run build
```

---

## 学习资源

- 官方文档: https://opencode.ai/docs
- GitHub: https://github.com/anomalyco/opencode
- Discord: https://opencode.ai/discord
- Bun文档: https://bun.sh/docs
- TypeScript手册: https://www.typescriptlang.org/docs/
- Zod文档: https://zod.dev/
