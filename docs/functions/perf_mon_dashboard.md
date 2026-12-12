# Performance Dashboard - Feature Documentation

## Overview

The Performance Dashboard provides real-time visibility into ShuTong's system health, latency, and resource usage. It helps developers and power users identify performance bottlenecks and monitor application behavior.

## Access

Navigate to the **Performance** icon (gauge ⚙️) in the sidebar.

## Features

### 1. System Health Panel

Displays real-time system metrics with color-coded severity indicators.

| Metric | Description | Thresholds |
|--------|-------------|------------|
| **CPU** | Overall CPU usage percentage | 🟢 <50%, 🟡 50-80%, 🔴 >80% |
| **Memory** | System RAM usage (used/total) | 🟢 <60%, 🟡 60-80%, 🔴 >80% |
| **Heap** | Node.js heap memory | Always 🟢 (informational) |
| **Event Loop Lag** | Main thread blocking indicator | 🟢 <20ms, 🟡 20-100ms, 🔴 >100ms |

### 2. Latency Panel

Shows operation latency distributions with P50/P95/P99 percentiles.

**Example metrics:**
- `capture.frame_duration_seconds`
- `ocr.extraction_duration_seconds`
- `llm.request_duration_seconds`

### 3. Counters Panel

Displays cumulative event counts.

**Example metrics:**
- `capture.frames_total`
- `ocr.errors_total{error_category="timeout"}`
- `llm.requests_total{provider="openai"}`

### 4. Gauges Panel

Shows current point-in-time values.

**Example metrics:**
- `system.cpu_percent`
- `electron.heap_used_bytes`
- `queue.depth{engine="ocr"}`

## Behavior

### Auto-Pause
The dashboard automatically pauses updates when the browser tab is hidden, reducing CPU usage. Updates resume when the tab becomes visible.

### Manual Refresh
Click the 🔄 button to fetch the latest snapshot on demand.

### Live Status
- 🟢 **Live**: Receiving real-time updates every 5 seconds
- ⏸ **Paused**: Updates are paused (tab hidden or unsubscribed)

## Internationalization

All UI text supports i18n with the following keys:

| Key | Default (English) |
|-----|-------------------|
| `performance.title` | Performance Monitor |
| `performance.systemHealth` | System Health |
| `performance.latency` | Latency (P50 / P95 / P99) |
| `performance.counters` | Counters |
| `performance.gauges` | Gauges |
| `performance.lastUpdated` | Last updated |
| `performance.noLatencyData` | No latency data yet. Operations will appear here. |
| `performance.noCounters` | No counters yet. |
| `performance.noGauges` | No gauges yet. |
| `performance.calls` | calls |

## Technical Details

### Hook: `usePerformanceMetrics()`

```typescript
const { 
    snapshot,      // PerformanceSnapshot
    isSubscribed,  // boolean
    error,         // string | null
    refresh,       // () => Promise<void>
    subscribe,     // () => Promise<void>
    unsubscribe    // () => Promise<void>
} = usePerformanceMetrics();
```

### Helper Functions

```typescript
formatBytes(bytes: number): string   // "1.5 GB"
formatMs(ms: number): string         // "15.2ms" or "250μs" or "1.25s"
```

## Styling

The dashboard uses CSS custom properties for theming:
- `--color-text`, `--color-surface`, `--color-border`
- `--color-primary`, `--color-text-muted`
- `--color-error`, `--color-error-bg`

Monospace fonts: `'JetBrains Mono', 'Consolas', 'Monaco', monospace`
