# Performance Monitoring - Architecture Design

## Overview

ShuTong's Performance Monitoring system provides real-time observability into application performance, following **OpenTelemetry** semantic conventions. It collects, aggregates, and visualizes metrics across all application components.

## Design Principles

| Principle | Description |
|-----------|-------------|
| **OpenTelemetry-Aligned** | Uses OTel semantic conventions for metric naming and types |
| **Zero-Config Instrumentation** | Services emit metrics via simple API without backend knowledge |
| **Scalable** | New components can easily plug in without modifying core infrastructure |
| **Low Overhead** | ~130KB memory footprint via sampling, ring buffers, lazy aggregation |
| **Label Cardinality Control** | Whitelist-based label validation prevents metric explosion |

## Architecture

```mermaid
graph TB
    subgraph MainProcess["Main Process"]
        Capture["CaptureService"]
        OCR["OCRService"]
        LLM["LLMService"]
        
        MC["MetricsCollector<br/>(Singleton)"]
        SM["SystemMonitor"]
        
        Capture --> MC
        OCR --> MC
        LLM --> MC
        SM --> MC
    end
    
    subgraph IPC["IPC Layer"]
        PIPC["PerformanceIPC"]
        MC --> PIPC
    end
    
    subgraph Renderer["Renderer Process"]
        Hook["usePerformanceMetrics"]
        Dashboard["PerformanceDashboard"]
        Hook --> Dashboard
    end
    
    PIPC -->|push/pull| Hook
```

## Core Components

### 1. MetricsCollector (`metrics-collector.ts`)

Central singleton that aggregates all metrics.

```typescript
// API
metrics.incCounter(name, labels?, value?)    // Counter: monotonic increase
metrics.setGauge(name, value, labels?)       // Gauge: current value
metrics.observeHistogram(name, value, labels?) // Histogram: distribution
metrics.startTimer(name, labels?)            // Returns { end: () => void }
```

**Metric Types:**

| Type | Description | Example |
|------|-------------|---------|
| Counter | Monotonic increasing value | `capture.frames_total` |
| Gauge | Point-in-time value | `system.cpu_percent` |
| Histogram | Distribution with percentiles | `ocr.duration_seconds` |

**Label Whitelist:**
```typescript
const ALLOWED_LABELS = ['status', 'provider', 'mode', 'engine', 'error_category', 'source'];
```

### 2. SystemMonitor (`system-monitor.ts`)

Polls system metrics every 5 seconds:
- CPU usage (differential calculation via `os.cpus()`)
- Memory usage (`os.totalmem()`, `os.freemem()`)
- Heap usage (`process.memoryUsage()`)
- Event loop lag (`perf_hooks.monitorEventLoopDelay()`)
- Electron process metrics (`app.getAppMetrics()`)

### 3. PerformanceIPC (`performance-ipc.ts`)

Manages IPC communication between Main and Renderer:

| Channel | Type | Description |
|---------|------|-------------|
| `performance:getSnapshot` | Pull | On-demand snapshot fetch |
| `performance:subscribe` | Push | Subscribe to updates (5s interval) |
| `performance:unsubscribe` | Push | Stop receiving updates |
| `performance:update` | Event | Pushed snapshot data |

**Multi-window Support:** Uses `Set<BrowserWindow>` to support multiple subscribers.

## Data Flow

```mermaid
sequenceDiagram
    participant SM as SystemMonitor
    participant MC as MetricsCollector
    participant IPC as PerformanceIPC
    participant Hook as usePerformanceMetrics
    participant UI as Dashboard
    
    SM->>MC: updateSystemMetrics() [5s]
    Hook->>IPC: subscribe()
    
    loop Every 5 seconds
        IPC->>MC: getSnapshot()
        MC-->>IPC: PerformanceSnapshot
        IPC-->>Hook: performance:update
        Hook->>UI: setSnapshot()
    end
```

## PerformanceSnapshot Interface

```typescript
interface PerformanceSnapshot {
    timestamp: number;
    system: {
        cpuPercent: number;
        memoryUsedBytes: number;
        memoryTotalBytes: number;
        heapUsedBytes: number;
        eventLoopLagMs: number;
    };
    histograms: Record<string, {
        p50: number;   // seconds
        p95: number;
        p99: number;
        count: number;
        avgMs: number;
    }>;
    counters: Record<string, number>;
    gauges: Record<string, number>;
}
```

## Memory Consumption

| Component | Memory |
|-----------|--------|
| Counters (100 metrics) | ~10 KB |
| Gauges (50 metrics) | ~5 KB |
| Histograms (20 metrics, 10 buckets each) | ~15 KB |
| RingBuffer (60 samples × 50 gauges) | ~100 KB |
| **Total** | **~130 KB** |

## Future Extensibility

- [ ] Export to `performance.log` for post-mortem analysis
- [ ] Alerting based on P95 thresholds
- [ ] Optional remote telemetry (anonymized)
- [ ] Grafana/Prometheus export endpoint
