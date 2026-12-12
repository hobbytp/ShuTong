# Lesson and Learn: Time Range Filtering & UI Stability

## 💡 技术心得 (Technical Lessons)

### 1. 向量数据库的预过滤 (Pre-filtering in Vector DBs)
在处理具有元数据（如时间戳）的向量搜索时，**Pre-filtering** 是最佳实践。
- **Lesson**: 使用 LanceDB 的 `.where()` 子句在向量距离计算前过滤掉不符合时间范围的记录。
- **Benefit**: 相比于先搜索 Top K 再过滤，预过滤能保证返回的结果完全符合时间段要求，且性能更优。

### 2. 统一的时间逻辑管理 (Unified Time Management)
跨组件（Pulse, Insights, Analytics）的时间计算逻辑应高度统一。
- **Lesson**: 建立 `shared/time-range.ts` 集中处理 `TimeRangePreset`（今日、昨日、本周等）。
- **Edge Case**: 修复了“本周”逻辑在周日时的边界问题（周日 `getDay()` 为 0，需特殊处理以符合周一开始的习惯）。

### 3. React 中的模块导入规范 (Import Patterns in React)
- **Problem**: 在 React 组件函数体内使用 `require()` 会导致渲染逻辑不稳定，甚至在 HMR（热更新）时引发页面空白/崩溃。
- **Lesson**: 始终使用顶部的静态 ES6 `import`。动态加载应通过特定的 `dynamic import()` 或在 `useEffect` 等异步钩子中进行。

### 4. 时区与时间戳约定 (Timezone & Timestamp Convention)
- **Lesson**: 在本地应用中，由于屏幕捕获和分析都在本地完成，统一使用本地 Unix 时间戳（秒）是最简单的方案。
- **Insight**: 必须在数据生产端（`analysis.service.ts`）和消费端（`vector-storage.ts`）保持严格一致，避免查询时出现 8 小时的时差。

### 5. IPC 接口的参数协同 (IPC Parameter Coordination)
- **Lesson**: 为 IPC 接口（如 `generate-pulse-card`）添加新参数时，必须同步更新 `shared/ipc-contract.ts`（如有）和主进程处理函数，否则会导致静默失败或参数为 `undefined`。

## 🚀 最佳实践总结 (Best Practices Summary)

- **性能**: 元数据过滤在主。
- **健壮性**: 逻辑复用在先。
- **稳定性**: 静态导入在上。
- **一致性**: 时区约定在内。
