# ShuTong (书童)

<p align="center">
  <img src="ShuTong.png" alt="ShuTong Logo" width="200"/>
</p>

**ShuTong** is an intelligent, AI-powered screen time tracker and personal context assistant that captures, analyzes, and organizes your digital life. Inspired by [Dayflow](https://github.com/JerryZLiu/Dayflow), [MineContext](https://github.com/volcengine/MineContext), and ChatGPT Pulse concepts.

Built with Electron, React, and local/remote AI capabilities, ShuTong records your activity and provides insightful analysis without compromising privacy — especially when configured with local LLMs.

> ⚠️ **Note**: This project is under active development.

---

## ✨ Features

### 🤖 AI-Powered Analytics
- **Automatic Activity Categorization**: Generates summaries using LLMs (OpenAI-compatible providers, Gemini, Ollama, etc.)
- **Productivity Insights**: Deep work tracking, focus metrics, and productivity score analysis
- **Multi-OCR Engine Support**: Tesseract.js (offline) and PaddleOCR (high-performance WebGL)

### 📊 Smart Timeline (Timeline 2.0)
- **Semantic Segmentation**: Event-based smart batching instead of fixed time chunks
- **Context-Aware Grouping**: Segments activity by actual context (App/Project/File)
- **OCR Context**: Reads screen text (code, logs, docs) for comprehensive AI understanding

### 💡 Pulse Agent
A LangGraph-powered reasoning engine providing:
- **Briefing Cards**: Daily/weekly activity summaries
- **Action Cards**: Proactive suggestions based on current context
- **Challenge Cards**: Reflective questions to help you grow
- **Research Proposals**: AI-generated research topics based on your activities

### 🌱 Sprouts
Knowledge connection system that:
- Links related ideas and activities across time
- Grows "knowledge sprouts" from your daily activities
- Provides AI expert consultation for deeper exploration

### 🔍 Semantic Search
- Powered by **LanceDB** vector database
- Natural language search through your activity history
- Context-aware retrieval for intelligent responses

### 📹 Screen Recording & Timelapse
- Background screen capture with smart intervals
- High-performance timelapse player for day review
- Video generation from activity screenshots

### 🌐 Additional Features
- **Global i18n**: Full support for English & Chinese
- **Privacy First**: All data stored locally on your device
- **MCP Support** (TBD): Model Context Protocol for extending capabilities
- **Deep Link Automation**: Control via `shutong://` protocol
- **Performance Dashboard**: Real-time system metrics and resource monitoring
- **Data Backup & Restore**: Export and import your activity data

---

## 📚 Documentation

| Document | Description |
|:---------|:------------|
| [Software Architecture](docs/arch/opencontext_arch.md) | System architecture and design patterns |
| [Capture & Analysis Workflow](docs/arch/capture_and_analysis_workflow_2026.md) | Screen capture and AI processing pipeline |
| [Timeline Functions](docs/functions/timeline_enh.md) | Enhanced timeline feature documentation |
| [Smart Capture Strategy](docs/functions/smart-capture-func.md) | Intelligent screenshot capture logic |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **npm** (or yarn/pnpm)
- **FFmpeg** (optional; for video generation)

### Installation

```bash
# Clone the repository
git clone https://github.com/hobbytp/ShuTong.git
cd ShuTong

# Install dependencies
npm install

# Run in development mode
npm run dev
```

### LLM Configuration

Configure LLM providers and role-based routing in `llm_config.json` or via in-app settings.

| Role | Purpose |
|:-----|:--------|
| `PULSE_AGENT` | Pulse card generation |
| `SCREEN_ANALYZE` | Screenshot analysis |
| `TEXT_SUMMARY` | Text summarization |
| `DEEP_THINKING` | Complex reasoning tasks |

---

## 🛠️ Development

### Available Commands

| Command | Description |
|:--------|:------------|
| `npm run dev` | Start development server (Frontend + Electron) |
| `npm run build` | Type-check and build production app |
| `npm run build:dir` | Build without packaging (for testing) |
| `npm run test` | Run unit tests (Vitest) |
| `npm run test:e2e` | Run end-to-end tests (Playwright) |
| `npm run lint` | Run code quality checks (ESLint) |
| `npm run preflight` | Full validation: build + test + lint |
| `npm run stop` | Stop running development server |

### Building for Production

```bash
npm run build
```

Output files will be in the `release/` directory.

---

## 🔗 Automation (Deep Links)

Control ShuTong recording from external applications using the `shutong://` protocol.

### Supported Commands

| Command | Action |
|:--------|:-------|
| `shutong://start-recording` | Start screen recording |
| `shutong://stop-recording` | Stop screen recording |

### Examples

**Windows (CMD/PowerShell):**
```bat
start shutong://start-recording
start shutong://stop-recording
```

**macOS (Terminal):**
```bash
open shutong://start-recording
open shutong://stop-recording
```

**Linux (Terminal):**
```bash
xdg-open shutong://start-recording
xdg-open shutong://stop-recording
```

---

## 🏗️ Tech Stack

### Frontend (Renderer Process)
| Technology | Version | Purpose |
|:-----------|:--------|:--------|
| React | 18 | UI Framework |
| TypeScript | 5.5 | Language |
| Vite | 7 | Build Tool |
| Tailwind CSS | 4 | Styling |
| Zustand | 5 | State Management |
| Lucide React | - | Icons |
| react-i18next | - | Internationalization |

### Backend (Main Process)
| Technology | Version | Purpose |
|:-----------|:--------|:--------|
| Electron | 39 | Desktop Runtime |
| better-sqlite3 | 12 | Relational Database |
| LanceDB | 0.23 | Vector Database |
| neo4j-driver | 6 | Knowledge Graph |
| LangChain/LangGraph | 1.x | AI Orchestration |
| OpenAI SDK | 6 | LLM Integration |
| PaddleJS OCR | - | High-perf OCR (WebGL) |
| Tesseract.js | 7 | Offline OCR |

### Testing & Tooling
| Technology | Purpose |
|:-----------|:--------|
| Vitest | Unit/Integration Testing |
| Playwright | E2E Testing |
| ESLint | Code Quality |
| electron-builder | Packaging |

---

## 📁 Project Structure

```
ShuTong/
├── electron/           # Main process (Electron backend)
│   ├── features/       # Feature-based modules
│   │   ├── analytics/  # Productivity analytics
│   │   ├── capture/    # Screen capture
│   │   ├── pulse/      # Pulse Agent
│   │   ├── sprout/     # Sprouts system
│   │   ├── timeline/   # Timeline processing
│   │   └── video/      # Video generation
│   ├── llm/            # LLM service and prompts
│   └── infrastructure/ # Shared infrastructure
├── src/                # Renderer process (React frontend)
│   ├── components/     # Reusable UI components
│   ├── pages/          # Page components
│   ├── features/       # Feature-specific components
│   └── locales/        # i18n translations
├── shared/             # Shared types and IPC contracts
├── docs/               # Documentation
├── tests/              # Test suites
└── openspec/           # OpenSpec specifications
```

---

## 🔧 Troubleshooting

### Native Module Issues
If native modules (e.g., `better-sqlite3`) fail to load/build:
```bash
npm run rebuild
```

### Development Server Won't Start
```bash
npm run stop
npm run dev
```

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

[MIT](LICENSE) © Peng Tan
