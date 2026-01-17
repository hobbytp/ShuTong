# ShuTong (书童)

<p align="center">
  <img src="ShuTong.png" alt="ShuTong Logo" width="200"/>
</p>

**ShuTong（书童）** 是一款智能的 AI 驱动屏幕时间追踪器和个人上下文助手，能够捕获、分析和整理您的数字生活。灵感来源于 [Dayflow](https://github.com/JerryZLiu/Dayflow)、[MineContext](https://github.com/volcengine/MineContext) 和 ChatGPT Pulse 概念。

基于 Electron、React 和本地/远程 AI 能力构建，ShuTong 记录您的活动并提供深度分析，同时不会泄露您的隐私——尤其是在配置本地 LLM 时。

> ⚠️ **注意**：本项目正在积极开发中。

---

## ✨ 功能特性

### 🤖 AI 驱动的分析
- **自动活动分类**：使用 LLM（OpenAI 兼容提供商、Gemini、Ollama 等）生成活动摘要
- **生产力洞察**：深度工作追踪、专注度指标和生产力评分分析
- **多 OCR 引擎支持**：Tesseract.js（离线）和 PaddleOCR（高性能 WebGL）

### 📊 智能时间线 (Timeline 2.0)
- **语义分段**：基于事件的智能批处理，而非固定时间块
- **上下文感知分组**：按实际上下文（应用/项目/文件）分段活动
- **OCR 上下文**：读取屏幕文本（代码、日志、文档）以实现全面的 AI 理解

### 💡 Pulse 智能助手
基于 LangGraph 的推理引擎，提供：
- **简报卡片**：每日/每周活动摘要
- **行动卡片**：基于当前上下文的主动建议
- **挑战卡片**：帮助您成长的反思性问题
- **研究提案**：基于您活动的 AI 生成研究主题

### 🌱 知识萌芽 (Sprouts)
知识连接系统：
- 跨时间连接相关想法和活动
- 从日常活动中培育"知识萌芽"
- 提供 AI 专家咨询以深入探索

### 🔍 语义搜索
- 基于 **LanceDB** 向量数据库
- 使用自然语言搜索您的活动历史
- 上下文感知检索以实现智能响应

### 📹 屏幕录制与时间缩影
- 智能间隔后台屏幕捕获
- 高性能时间缩影播放器用于回顾一天
- 从活动截图生成视频

### 🌐 其他功能
- **全局国际化**：完整支持中文和英文
- **隐私优先**：所有数据存储在您的本地设备
- **MCP 支持**（待开发）：Model Context Protocol 用于扩展功能
- **深度链接自动化**：通过 `shutong://` 协议控制
- **性能仪表板**：实时系统指标和资源监控
- **数据备份与恢复**：导出和导入您的活动数据

---

## 📚 文档

| 文档 | 描述 |
|:-----|:-----|
| [软件架构](docs/arch/opencontext_arch.md) | 系统架构和设计模式 |
| [捕获与分析工作流](docs/arch/capture_and_analysis_workflow_2026.md) | 屏幕捕获和 AI 处理流程 |
| [时间线功能](docs/functions/timeline_enh.md) | 增强的时间线功能文档 |
| [智能捕获策略](docs/functions/smart-capture-func.md) | 智能截图捕获逻辑 |

---

## 🚀 快速开始

### 前置要求

- **Node.js** v18 或更高版本
- **npm**（或 yarn/pnpm）
- **FFmpeg**（可选；用于视频生成）

### 安装

```bash
# 克隆仓库
git clone https://github.com/hobbytp/ShuTong.git
cd ShuTong

# 安装依赖
npm install

# 以开发模式运行
npm run dev
```

### LLM 配置

在 `llm_config.json` 中或通过应用内设置配置 LLM 提供商和基于角色的路由。

| 角色 | 用途 |
|:-----|:-----|
| `PULSE_AGENT` | Pulse 卡片生成 |
| `SCREEN_ANALYZE` | 截图分析 |
| `TEXT_SUMMARY` | 文本摘要 |
| `DEEP_THINKING` | 复杂推理任务 |

---

## 🛠️ 开发

### 可用命令

| 命令 | 描述 |
|:-----|:-----|
| `npm run dev` | 启动开发服务器（前端 + Electron） |
| `npm run build` | 类型检查并构建生产应用 |
| `npm run build:dir` | 构建但不打包（用于测试） |
| `npm run test` | 运行单元测试（Vitest） |
| `npm run test:e2e` | 运行端到端测试（Playwright） |
| `npm run lint` | 运行代码质量检查（ESLint） |
| `npm run preflight` | 完整验证：构建 + 测试 + 代码检查 |
| `npm run stop` | 停止运行中的开发服务器 |

### 生产构建

```bash
npm run build
```

输出文件将位于 `release/` 目录。

---

## 🔗 自动化（深度链接）

使用 `shutong://` 协议从外部应用程序控制 ShuTong 录制。

### 支持的命令

| 命令 | 操作 |
|:-----|:-----|
| `shutong://start-recording` | 开始屏幕录制 |
| `shutong://stop-recording` | 停止屏幕录制 |

### 示例

**Windows (CMD/PowerShell)：**
```bat
start shutong://start-recording
start shutong://stop-recording
```

**macOS (终端)：**
```bash
open shutong://start-recording
open shutong://stop-recording
```

**Linux (终端)：**
```bash
xdg-open shutong://start-recording
xdg-open shutong://stop-recording
```

---

## 🏗️ 技术栈

### 前端（渲染进程）
| 技术 | 版本 | 用途 |
|:-----|:-----|:-----|
| React | 18 | UI 框架 |
| TypeScript | 5.5 | 编程语言 |
| Vite | 7 | 构建工具 |
| Tailwind CSS | 4 | 样式 |
| Zustand | 5 | 状态管理 |
| Lucide React | - | 图标 |
| react-i18next | - | 国际化 |

### 后端（主进程）
| 技术 | 版本 | 用途 |
|:-----|:-----|:-----|
| Electron | 39 | 桌面运行时 |
| better-sqlite3 | 12 | 关系型数据库 |
| LanceDB | 0.23 | 向量数据库 |
| neo4j-driver | 6 | 知识图谱 |
| LangChain/LangGraph | 1.x | AI 编排 |
| OpenAI SDK | 6 | LLM 集成 |
| PaddleJS OCR | - | 高性能 OCR (WebGL) |
| Tesseract.js | 7 | 离线 OCR |

### 测试与工具
| 技术 | 用途 |
|:-----|:-----|
| Vitest | 单元/集成测试 |
| Playwright | 端到端测试 |
| ESLint | 代码质量 |
| electron-builder | 打包 |

---

## 📁 项目结构

```
ShuTong/
├── electron/           # 主进程（Electron 后端）
│   ├── features/       # 基于功能的模块
│   │   ├── analytics/  # 生产力分析
│   │   ├── capture/    # 屏幕捕获
│   │   ├── pulse/      # Pulse 智能助手
│   │   ├── sprout/     # 知识萌芽系统
│   │   ├── timeline/   # 时间线处理
│   │   └── video/      # 视频生成
│   ├── llm/            # LLM 服务和提示词
│   └── infrastructure/ # 共享基础设施
├── src/                # 渲染进程（React 前端）
│   ├── components/     # 可复用 UI 组件
│   ├── pages/          # 页面组件
│   ├── features/       # 功能特定组件
│   └── locales/        # 国际化翻译
├── shared/             # 共享类型和 IPC 契约
├── docs/               # 文档
├── tests/              # 测试套件
└── openspec/           # OpenSpec 规范
```

---

## 🔧 故障排除

### 原生模块问题
如果原生模块（如 `better-sqlite3`）加载/构建失败：
```bash
npm run rebuild
```

### 开发服务器无法启动
```bash
npm run stop
npm run dev
```

---

## 🤝 贡献

欢迎贡献！请随时提交 Pull Request。

1. Fork 本仓库
2. 创建您的功能分支（`git checkout -b feature/AmazingFeature`）
3. 提交您的更改（`git commit -m 'Add some AmazingFeature'`）
4. 推送到分支（`git push origin feature/AmazingFeature`）
5. 打开 Pull Request

---

## 📄 许可证

[MIT](LICENSE) © Peng Tan
