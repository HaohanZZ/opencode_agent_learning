# Simple Agent

这个目录用于Day 12的实践项目：构建简化版Agent。

## 目标

创建一个独立的Agent项目，具备：

- 基本对话能力
- 集成1-2个工具
- 会话管理

## 架构设计

```
simple-agent/
├── src/
│   ├── index.ts        # 入口
│   ├── agent.ts        # Agent核心
│   ├── tools/
│   │   └── calculator.ts
│   └── session.ts      # 会话管理
├── test/
│   └── agent.test.ts
└── package.json
```

## 学习要点

- Agent如何选择工具
- 消息如何流转
- 如何与LLM交互

## 参考资料

- `packages/opencode/src/agent/agent.ts`
- `packages/opencode/src/session/`
