这是一份为你量身定制的 `README.md`。它不仅是项目的使用说明，更是一份**高级测开工程师的技术展示**，把你在 Zod 校验、Vitest 极速单测、跨平台 CI/CD 排坑方面的硬核实力全部展现了出来。

请新建 `README.md` 文件，直接复制以下内容：

---

```markdown
# Flomo-MCP Server 🚀

[![Node.js CI](https://github.com/zenglingni/flomo-mcp/actions/workflows/node-ci.yml/badge.svg)](https://github.com/zenglingni/flomo-mcp/actions/workflows/node-ci.yml)

一个基于 **Model Context Protocol (MCP)** 协议开发的工业级服务端应用。作为 AI 客户端（如 Claude Desktop、Trae、Cursor 等）与 [flomo](https://flomoapp.com/) 笔记之间的桥梁，它允许大模型通过工具调用（Tool Calling）的方式，完成对笔记的写入、搜索、读取与删除。

## ✨ 核心特性

- **完整的 CRUD 闭环**：支持 `write_note` (写入真实 API)、`search_note` (关键字搜索)、`read_note` (详情读取)、`delete_note` (模拟删除与越权拦截)。
- **Zod 契约级校验**：采用 `Zod` 作为单一事实来源（Single Source of Truth）。通过 `zod-to-json-schema` 自动生成给大模型看的 Schema，并在运行时使用 `safeParse` 自动校验参数，向大模型返回精准的报错信息。
- **毫秒级白盒测试**：使用 **Vitest** 结合本地 Mock 数据隔离网络请求，覆盖业务逻辑与 Zod 边界校验，全量执行仅需 **200ms**。
- **高可用 CI/CD 流水线**：配置 GitHub Actions，强制使用 `npm ci` 保证锁文件一致性，并针对 Linux 跨平台原生依赖（Rust Binding）问题实现自动重建兜底。

## 📂 项目结构

```text
flomo-mcp/
├── .github/workflows/node-ci.yml  # GitHub Actions 自动化流水线
├── src/
│   ├── flomo.ts                   # 业务逻辑层 (Service)
│   └── index.ts                   # MCP 协议层 (Controller) + Zod 校验
├── tests/
│   ├── flomo.test.ts              # 业务逻辑单元测试
│   └── zod.test.ts                # Zod 契约校验测试
├── vitest.config.ts               # Vitest 及覆盖率配置
├── package.json                   # 项目依赖与脚本
└── tsconfig.json                  # TypeScript 编译配置
```

## 🛠️ 快速开始

### 1. 安装与编译
```bash
npm ci
npm run build
```

### 2. 获取 flomo API Token
前往 flomo 网页版 -> 左侧边栏「扩展与 API」 -> 复制专属的 `iwh` Webhook 链接（如 `https://flomoapp.com/iwh/xxx/yyy/`）。

### 3. 本地运行测试
我们使用 Vitest 进行极速单测：
```bash
# 运行测试
npm test

# 运行测试并生成覆盖率报告 (核心代码覆盖率 > 90%)
npm run test:coverage
```

### 4. 配置到 AI 客户端 (以 Claude Desktop 为例)
修改 `claude_desktop_config.json`，使用 `node` 执行编译后的绝对路径，强烈建议通过 `env` 注入 Token 避免泄漏：

```json
{
  "mcpServers": {
    "flomo-mcp": {
      "command": "node",
      "args": ["/你的绝对路径/flomo-mcp/build/index.js"],
      "env": {
        "FLOMO_API_URL": "https://flomoapp.com/iwh/你的token/"
      }
    }
  }
}
```

## 🧪 测试体系与质量保障

本项目摒弃了低效的手工验证，构建了严密的测试漏斗：
1. **Controller 层契约测试** (`tests/zod.test.ts`)：验证大模型传入脏数据（如字符串代替数字）时，Zod 能否成功拦截并抛出清晰的自然语言报错。
2. **Service 层白盒单测** (`tests/flomo.test.ts`)：利用 Mock 数据隔离外部 API。覆盖正常读取、越权删除、非法 ID 读取等 5 个核心分支，耗时仅 **200ms**。
3. **CI 流水线集成**：每次推送代码至 `main` 分支，GitHub Actions 会自动执行 `npm ci` -> `npm run build` -> `npm run test:coverage`，耗时约 **18 秒**。

## 🚧 工程化踩坑与最佳实践 (Troubleshooting)

在构建本项目的过程中，解决了多个深水区工程问题：

1. **依赖地狱冲突 (Dependency Hell)**：
   * **问题**：MCP SDK 内部依赖 `zod@3`，而某些转换库默认拉取 `zod@4`，导致 TS 编译时类型不兼容报错。
   * **解决**：在 `package.json` 中引入 `"overrides": { "zod": "^3.23.8" }`，强制整个依赖树拉齐版本，彻底解决类型分裂。
2. **跨平台 CI 原生绑定失效**：
   * **问题**：开发者本地是 macOS，CI 环境是 Linux。Vitest 依赖的 Rust 打包器（`rolldown`）在 Linux 环境下报 `Cannot find native binding` 错误。
   * **解决**：在流水线的 `npm ci` 之后追加 `npm rebuild` 指令，强制 Linux 环境重新拉取和编译原生二进制包。
3. **锁文件漂移防范**：
   * 流水线严格使用 `npm ci` 替代 `npm install`。一旦 `package.json` 与 `package-lock.json` 不匹配，流水线直接中断，保证生产环境的确定性。

## 📄 License
MIT
```

---

### 🎯 提交指南

写好后，在终端执行：
```bash
git add README.md
git commit -m "docs: add comprehensive README with architecture and testing details"
git push origin main
```

**推送后的小彩蛋**：
你去 GitHub 的 Actions 页面，一旦看到那个绿色的 `Node.js CI` 对勾，就把页面往上拉，会提示你生成徽章。把上面的 `[![Node.js CI]...]` 里的链接换成你真实的仓库链接，再推一次。

有了这份 README，你的项目在开源社区里显得极其专业，去面试时直接投 GitHub 地址，绝对惊艳！