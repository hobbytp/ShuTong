# ShuTong Project Context (GEMINI.md)

## Project Overview
**ShuTong** is an AI-powered desktop application for screen time tracking and analysis, built with Electron and React. It leverages local AI models (OCR, Vector Search) and LLMs to provide intelligent insights into user activity.

## Technology Stack

### Frontend (Renderer Process)
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite 7
- **Styling**: 
  - **Design System**: Shadcn UI / Custom Primitives (in `src/components/ui`)
  - **Engine**: Tailwind CSS 4 (via `@tailwindcss/postcss`)
  - **Utilities**: `class-variance-authority`, `clsx`, `tailwind-merge`
- **Icons**: Lucide React
- **State Management**: Zustand
- **Internationalization**: `react-i18next`, `i18next`
- **Markdown Rendering**: `react-markdown`, `remark-gfm`

### Backend (Main Process / Node.js)
- **Runtime**: Electron 39
- **Architecture**: Feature-based (`electron/features/*`), separating Services and Repositories.
- **Database**:
  - **Relational**: `better-sqlite3` (Settings, Activity Logs)
  - **Vector**: `@lancedb/lancedb` (Semantic Search)
  - **Graph**: `neo4j-driver` (Knowledge Graph)
- **AI & Agents**:
  - **Orchestration**: LangChain (New LangGraph API), LangGraph
  - **LLM SDK**: OpenAI Node SDK
  - **Ollama/Local**: Supported via provider abstraction
- **OCR Engines**:
  - `tesseract.js` (Offline/General)
  - `@paddlejs-models/ocr` (High Performance/WebGL, with auto-restart resilience)
- **Screen Capture**:
  - `desktopCapturer` (Standard/WGC)
  - `node-screenshots` (Native DXGI/High Performance)
- **Utilities**:
  - Validation: `zod`
  - Image Processing: `jimp`
  - System Info: `get-windows`
  - Updates: `electron-updater`
  - **Lifecycle**: Custom `LifecycleManager` for graceful shutdown orchestration

### Testing & Engineering
- **Unit/Integration Testing**: Vitest, JSDOM, React Testing Library
- **E2E Testing**: Playwright
- **Packaging/Distribution**: `electron-builder`
- **Linting**: ESLint

## Development Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start development server (Frontend + Electron) |
| `npm run build` | Type-check and build production app |
| `npm run test` | Run unit tests (Vitest) |
| `npm run test:e2e` | Run end-to-end tests (Playwright) |
| `npm run lint` | Run code quality checks |
| `npm run preflight` | Recommended: `npm run build && npm run test && npm run lint` (Manual alias) |

## Key Directories
- `/electron`: Main process code. **Must follow Feature-based structure.**
  - `/electron/features`: Domain logic grouped by feature (e.g., `analytics`, `pulse`). Provide `Service` (Business Logic) and `Repository` (Data Access).
- `/src`: Renderer process code (React Frontend).
  - `/src/components/ui`: Shared UI primitives (Buttons, Cards, Inputs). **Reuse these.**
- `/shared`: Shared Types and IPC Contracts.
- `/docs`: Project Documentation.

## Building and Running (Best Practices)

Before submitting any changes, it is crucial to validate them. While there isn't a single `preflight` script, you should manually ensure quality or use the added script:

```bash
npm run preflight
```
This ensures that your changes meet all the quality gates of the project.

## Writing Tests

This project uses **Vitest** as its primary testing framework. When writing tests, aim to follow existing patterns. Key conventions include:

### Test Structure and Framework

- **Framework**: All tests are written using Vitest (`describe`, `it`, `expect`, `vi`).
- **File Location**: Test files (`*.test.ts` for logic, `*.test.tsx` for React components) are co-located with the source files they test, or in the `tests/` directory mirroring source structure.
- **Configuration**: Test environments are defined in `vitest.config.ts`.
- **Setup/Teardown**: Use `beforeEach` and `afterEach`. Commonly, `vi.resetAllMocks()` is called in `beforeEach` and `vi.restoreAllMocks()` in `afterEach`.

### Mocking (`vi` from Vitest)

- **ES Modules**: Mock with `vi.mock('module-name', async (importOriginal) => { ... })`. Use `importOriginal` for selective mocking.
- **Mocking Order**: For critical dependencies (e.g., `electron`, `fs`) that affect module-level constants, place `vi.mock` at the _very top_ of the test file, before other imports.
- **Mock Functions**: Create with `vi.fn()`. Define behavior with `mockImplementation()`, `mockResolvedValue()`, or `mockRejectedValue()`.
- **Spying**: Use `vi.spyOn(object, 'methodName')`. Restore spies with `mockRestore()` in `afterEach`.

### Commonly Mocked Modules in ShuTong
- **Electron**: `electron` (ipcMain, app, protocol).
- **Database**: `better-sqlite3` (Mock specific methods like `prepare`, `run`, `get`), `lancedb`.
- **System**: `node-screenshots`, `get-windows`.

### Asynchronous Testing
- Use `async/await`.
- For timers, use `vi.useFakeTimers()`, `vi.advanceTimersByTimeAsync()`.

## JavaScript/TypeScript Coding Guidelines

### Preferring Plain Objects over Classes (Frontend & Data)
For **React Components**, **State Management (Zustand)**, and **Data Transfer Objects (IPC)**, strictly prefer plain objects and functional paradigms.
- **Why**: Better serializability (for IPC), easier state updates (immutability), and simpler testing.

### Classes for Backend Services
For the **Electron Main Process**, classes are acceptable and often used for Singleton Services (e.g., `AnalyticsService`, `LifecycleManager`) to encapsulate complex state and initialization logic.
- Ensure these services are stateless where possible, or manage state explicitly avoiding side effects.
- **Feature Structure**: Group Class Services in `electron/features/<feature-name>`.

### Avoiding `any`
- **Strict Typing**: Do not use `any`. Use `unknown` if the type is truly not known yet and narrow it down.
- **IPC Safety**: Use the types defined in `shared/ipc-contract.ts` to ensure type safety between Main and Renderer processes.
    - **Adding Channels**: ALWAYS define the new channel in `IPCContract` interface (in `shared/ipc-contract.ts`) BEFORE implementation.
    - **Main Process**: Use `ipcMain.handle`.
    - **Renderer Process**: Use the type-safe `invoke` wrapper.

### Embrace Immutability & Array Operators
- Use `.map()`, `.filter()`, `.reduce()` over imperative loops.
- Avoid mutating arrays/objects in place, especially in Frontend code.

## React Best Practices

### Functional Components & Hooks
- **No Class Components**: Use functional components with Hooks (`useState`, `useEffect`, `useMemo`).
- **Custom Hooks**: Extract reusable logic into custom hooks.
- **Component Reuse**: Check `src/components/ui` for existing primitives (e.g., Button, Card, Dialog) before building from scratch.

### State Management
- **Local State**: Use `useState` for component-local UI state.
- **Global State**: Use `Zustand` for app-wide state.
- **No Direct Mutation**: Never mutate state directly.

### Performance & React Compiler
- **Pure Rendering**: Keep render functions pure. Side effects belong in `useEffect` or event handlers.
- **Dependencies**: Be truthful in `useEffect` dependency arrays.
- **Memoization**: Relies on React Compiler (if enabled) or uses `useMemo`/`useCallback` judiciously for expensive calculations.

## Documentation
- **Update Docs**: When finishing a feature, update relevant docs in `/docs`.
- **I18n**: Consider valid localization for new UI features.
