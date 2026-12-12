
## Log

日志分等级，分位置


## Metrics

问题：Metrics如何展示？
目前是实时值，考虑显示时间轴上的历史值和实时值，方便比较。

界面，日志？trace?


## 界面AI解读

### 每个界面都有AI进行数据解读。
比如Perf Monitoring dashboard，AI会告诉你，当前系统是健康还是卡顿，
如果AI认定系统卡顿，会给出卡顿的原因，给出优化建议（比如调节某些参数，或建议用户看系统的一些数据了解是否是外部原因导致等等。）

对于认知数据Dashboard，AI会告诉你，当前用户是专注还是碎片化，是表现更好了，还是变糟糕了。
如果AI认定用户碎片化，会给出碎片化的程度，给出优化建议（从认知心理学，心理学，生理学等角度给出建议。）


---

### 🔴 P0 待解决: LLM Metrics Label 基数爆炸风险

**问题描述**:
当前 `llm.requests_total` 使用 `{provider, model}` 作为 labels。

```typescript
// electron/llm/metrics.ts
metrics.incCounter('llm.requests_total', 1, {
    provider: metric.provider,
    model: metric.model, // ⚠️ 高基数风险
});
```

**风险分析**:
- `model` 可能有多种变体: `gpt-4`, `gpt-4-turbo`, `gpt-4o`, `gemini-1.5-pro`, `gemini-1.5-flash`, etc.
- 每个 `{provider, model}` 组合会创建一个**独立的时间序列**
- 在 Prometheus 等系统中，高基数会导致:
  - 内存消耗快速增长 (每个时间序列占用 ~1-3KB)
  - 查询变慢
  - 存储成本增加

**SRE 最佳实践**:
> "Labels should be finite and low-cardinality. Avoid using high-cardinality labels like user IDs, request IDs, or dynamic model names."

**建议的解决方案**:

| 方案 | 优点 | 缺点 |
|------|------|------|
| A. 移除 `model` label | 简单，立即降低基数 | 失去 model 维度的分析能力 |
| B. 规范化 model 名称 | 保持维度，控制基数 | 需要维护映射表 |
| C. 使用 exemplars | 保留完整信息 | 需要 Prometheus 2.26+ |

**方案 B 示例 (推荐)**:
```typescript
function normalizeModel(model: string): string {
    if (model.startsWith('gpt-4')) return 'gpt-4-family';
    if (model.startsWith('gpt-3')) return 'gpt-3-family';
    if (model.startsWith('gemini')) return 'gemini-family';
    return 'other';
}
```

**状态**: ⏳ 待实现 (低优先级，当前系统规模不会触发此问题)

## ⚠️ 改进建议 (SRE Recommendations)

### 1. 缺乏主动告警 (Alerting)
- **现状**: 当前依赖用户查看仪表盘发现问题。
- **建议**: 建立简单的规则引擎（如 "连续 5 次 OCR 失败"），触发系统通知或 Toast 弹窗。

### 2. 日志结构化 (Structured Logging)
- **现状**: 当前主要使用 `console.log`，日志非结构化，解析困难。
- **建议**: 引入轻量级日志库（如 `electron-log`），将关键事件以 JSON 格式写入文件，便于后续脚本分析或排查崩溃现场。

### 3. 崩溃上报 (Crash Reporting)
- **现状**: 缺乏生产环境的自动崩溃堆栈收集。
- **建议**: 对于发布版本，集成 Sentry 或类似的错误追踪服务，以便及时捕获和修复用户端的未捕获异常。
