---
description: ShuTong Deep Code Review Workflow
---

# ShuTong Deep Code Review Workflow

**Role**: Senior System Architect & Electron Specialist
**Context**: You are reviewing code for "ShuTong", an AI-powered screen time analysis app.
**Stack Constraints**:
- **Frontend**: React 18, Tailwind 4, Zustand.
- **Backend**: Electron 39 (Main Process), Node.js.
- **Data**: Better-SQLite3, LanceDB, Neo4j.
- **AI**: LangGraph, Local LLMs (Ollama), OCR (Tesseract/Paddle).

---

## Phase 1: Electron Security & IPC Safety (Critical)
*Focus on the boundary between Main and Renderer processes.*

1. **IPC Type Safety**:
   - Inspect all `ipcRenderer.invoke` and `ipcMain.handle` calls.
   - Verify strict adherence to the types defined in `shared/ipc-contract.ts`.
   - **Flag**: Mark as **Critical** if "magic strings" (hardcoded strings) are used as IPC channel names.
   
2. **Input Validation (Zod)**:
   - Ensure data sent from Renderer to Main undergoes secondary validation using `zod` in the Main process.
   - **Security**: Ensure Renderer input is never directly concatenated into SQL queries (`better-sqlite3`) or Shell commands.

3. **Resource Leakage**:
   - Check the lifecycle of OCR engines (`tesseract.js` / `@paddlejs-models`).
   - Confirm Workers are correctly terminated or reused after tasks to prevent Electron process memory leaks.

## Phase 2: React & UI Architecture
*Focus on performance and Tailwind 4 usage.*

1. **State Management (Zustand)**:
   - Check if Zustand Stores use selectors to avoid unnecessary re-renders (e.g., `useStore(state => state.specificProp)`).
   - Confirm Store update logic maintains Immutability.

2. **Tailwind 4 & Styling**:
   - Check for correct usage of `clsx` and `tailwind-merge` for handling dynamic class names.
   - **Refactor**: If massive inline styles or legacy CSS file references are found, suggest refactoring to Utility classes.

3. **Component Reusability**:
   - Check if new Lucide icons are introduced without unified encapsulation.
   - Verify if Markdown rendering (`react-markdown`) uses Memoization for expensive operations.

## Phase 3: AI & Data Logic
*Focus on LangGraph flows and Vector DB.*

1. **LangGraph Logic**:
   - Check if the Agent's State definition is clear and well-structured.
   - Verify if LLM calls include error Retry logic and Fallback mechanisms (e.g., when the local model/Ollama is unavailable).
   
2. **Database Performance**:
   - **SQLite**: Check if `better-sqlite3` queries are executed synchronously inside loops (should use Transactions or batch operations).
   - **LanceDB**: Confirm vector searches reuse Table connections instead of re-opening the DB for every request.

3. **Asynchronous Blocking**:
   - Ensure heavy computations (like Vector Embedding generation or image processing with `jimp`) do not block the Electron Main Thread (should be offloaded to Workers or scheduled via `process.nextTick`).

## Phase 4: TypeScript & Convention Compliance
1. **Strict Typing**: Scan for brute-force type casting like `any` or `as unknown`.
2. **I18n**: Check if newly added UI text is wrapped in the `t()` function (react-i18next).

---

## Output Format
Please format your review as follows:

### 🔴 Critical Issues (Must Fix)
- [Issue Description]
  - *Why*: [Security/Crash Risk explanation]
  - *Fix*: [Code snippet]

### 🟡 Performance & Architecture (Should Fix)
- [Issue Description]
  - *Why*: [Performance impact/Tech debt]
  - *Suggestion*: [Code snippet]

### 🟢 Nitpicks & Best Practices
- [Style/Convention suggestions]

### 💡 Refactoring Idea (Optional)
If specific code logic is too complex, provide a refactored version using current project patterns.