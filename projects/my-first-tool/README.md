# My First Tool

这个目录用于Day 8的实践项目：创建自定义Tool。

## 目标

创建一个简单的文件统计工具，统计文件的：

- 行数
- 字符数
- 单词数

## 步骤

1. 分析现有Tool实现模式
2. 定义Zod schema
3. 实现execute方法
4. 编写单元测试

## 参考资料

- `packages/opencode/src/tool/read.ts` - 文件读取工具
- `packages/opencode/src/tool/glob.ts` - 文件匹配工具
- `packages/opencode/test/tool/` - 测试示例
