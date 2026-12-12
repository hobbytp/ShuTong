# Grafana-style Performance Dashboard Redesign Plan

## 1. Design Philosophy

Current implementation lists raw metrics by type (Counter, Gauge, Histogram). The new design mimics Grafana's panel-based architecture:

- **Domain-Driven Layout**: Group by Service (DB, OCR, LLM, Capture), not Data Type.
- **Visual Hierarchy**: Key Health Indicators prominent ("Big Numbers").
- **Rich Visualizations**: Gauges, Sparklines, Color-coded thresholds.
- **RED/USE Methodology**: Rate/Errors/Duration for requests, Utilization/Saturation/Errors for resources.

---

## 2. Layout Organization

### Row 0: Service Health Summary (Traffic Lights)
| DB | OCR | LLM | Capture | System |
|----|-----|-----|---------|--------|
| 🟢 | 🟡 | 🔴 | 🟢 | 🟢 |

### Row 1: System Overview (USE)
| Panel | Metric | Type | Threshold |
|-------|--------|------|-----------|
| CPU | `system.cpu_percent` | Gauge | <50% Green, >80% Red |
| Memory | `system.heap_used_mb` / Total | BarGauge | >80% Red |
| Event Loop Lag | `system.event_loop_lag_ms` | SingleStat | >100ms Yellow, >500ms Red |
| Uptime | Calculated | SingleStat | - |

### Row 2: Database Health (RED)
| Panel | Metric | Type | Formula |
|-------|--------|------|---------|
| QPS | `db.queries_total` | SingleStat+Sparkline | `rate(counter)` |
| Latency P95 | `db.query_duration_seconds` | SingleStat | Histogram P95 |
| Error Rate | `db.errors_total` / `queries_total` | SingleStat | `%` with thresholds |

### Row 3: OCR Service
| Panel | Metric | Type |
|-------|--------|------|
| Status | CircuitBreaker State | TextState |
| Success Rate | 1 - (`errors`/`requests`) | Gauge |
| Inference Time | `ocr.duration_seconds` P50 | SingleStat |

### Row 4: LLM Services (GenAI Ops)
| Panel | Metric | Type |
|-------|--------|------|
| Throughput | `llm.requests_total` rate | SingleStat+Sparkline |
| Latency P95 | `llm.request_duration_seconds` | SingleStat |
| Token Throughput | `llm.tokens_total` (estimated) | SingleStat |
| Errors by Category | `llm.errors_total{category}` | BarChart |

### Row 5: Capture Service
| Panel | Metric | Type |
|-------|--------|------|
| Frame Rate | Calculated FPS | SingleStat |
| Circuit Breaker | WGC Health State | TextState |

---

## 3. Implementation Priority (SRE Review)

### P0 - Blockers (Must Have for MVP)
- [x] Fix DB Proxy Illegal Invocation
- [ ] **History Buffer** in `usePerformanceMetrics.ts` (Required for Rate & Sparkline)
- [ ] **Rate Calculation** (Counter delta / time delta)
- [ ] **Error Percentage Calculation**

### P1 - High Priority
- [ ] Add Saturation Metrics (`system.event_loop_lag_ms`)
- [ ] Threshold-based Color Coding
- [ ] Service Health Summary Row

### P2 - Medium Priority
- [ ] Sparkline Component (SVG)
- [ ] LLM Token Estimation
- [ ] GaugePanel / BarGaugePanel Components

---

## 4. Technical Implementation

### A. History Buffer (P0)
```typescript
// usePerformanceMetrics.ts
const HISTORY_SIZE = 60; // 1 minute at 1s refresh
const [history, setHistory] = useState<MetricsSnapshot[]>([]);

useEffect(() => {
  if (snapshot.timestamp > 0) {
    setHistory(prev => [...prev.slice(-(HISTORY_SIZE - 1)), snapshot]);
  }
}, [snapshot]);
```

### B. Rate Calculation (P0)
```typescript
function calculateRate(history: MetricsSnapshot[], metricName: string): number {
  if (history.length < 2) return 0;
  const curr = history[history.length - 1];
  const prev = history[history.length - 2];
  const timeDelta = (curr.timestamp - prev.timestamp) / 1000; // seconds
  if (timeDelta <= 0) return 0;
  
  const currVal = curr.counters[metricName]?.value ?? 0;
  const prevVal = prev.counters[metricName]?.value ?? 0;
  return (currVal - prevVal) / timeDelta;
}
```

### C. CSS Variables (Grafana Dark Theme)
```css
:root {
  --panel-bg: #181b1f;
  --panel-header: #22252b;
  --text-primary: #ccccdc;
  --text-secondary: #8e8e9e;
  --color-green: #73bf69;
  --color-yellow: #e0b400;
  --color-red: #f2495c;
  --color-blue: #5794f2;
}
```

---

## 5. Folder Structure
```
src/components/PerformanceDashboard/
├── panels/
│   ├── BasePanel.tsx
│   ├── SingleStatPanel.tsx
│   ├── GaugePanel.tsx
│   └── ServiceHealthRow.tsx
├── hooks/
│   └── usePerformanceMetrics.ts (enhanced)
└── utils/
    ├── rateCalculator.ts
    └── thresholds.ts
```
