# ShuTong Capture & AI Processing Architecture Review (Jan 2026)

> **Self-Review Status**: Revised on 2026-01-16. Initial analysis contained omissions corrected below.

## 1. Executive Summary

This document analyzes the current state of Screen Capture and Intelligent Analysis in ShuTong.

**Key Findings:**
| Aspect | Status |
| :--- | :--- |
| **Overall Architecture** | Decoupled, Asynchronous. Capture is real-time; Analysis is periodic. |
| **Capture** | Serial, but with built-in **Frame Deduplication** to skip redundant saves. |
| **Analysis Pipeline** | Sequential batches, but with internal **LLM Chunking** for context limits. |
| **Video Generation** | **Parallel (up to 3 concurrent tasks)** — incorrectly omitted in initial draft. |
| **OCR** | Serial—confirmed bottleneck. |

---

## 2. Revised Architecture Diagram

> [!IMPORTANT]
> The diagram below incorporates corrections from the architecture review.

```mermaid
graph TD
    subgraph "Capture Service (Producer)"
        direction TB
        A[Start Interval Loop] --> B{Guard Check}
        B -- Idle/Excluded --> C[Skip & Log]
        B -- Active --> D[Capture Frame (Native/WGC)]
        D --> D1{Frame Dedup Check}
        D1 -- Similar --> C
        D1 -- Different --> E[Save PNG to Disk]
        E --> F[Emit 'screenshot:captured']
    end

    subgraph "Analysis Service (Consumer)"
        direction TB
        G[Analysis Job (60s Timer)] --> H{Is Processing?}
        H -- Yes --> I[Skip]
        H -- No --> J[Fetch Unprocessed Shots]
        J --> K[Group into Batches (Event/Time)]
        K --> L[Process Batch (Serial)]
    end

    subgraph "Batch Processing Pipeline"
        direction TB
        L --> M[OCR Extraction (Serial, Bottleneck)]
        M --> N[LLM Transcribe (w/ Internal Chunking)]
        N --> O[Graph & Vector Ingestion (Fire-and-Forget)]
        O --> P[Card Generation]
        P --> Q[Emit 'card:created']
    end

    subgraph "Video Service (Parallel)"
        direction TB
        Q --> R[Queue Task]
        R --> S[Execute in BrowserWindow (up to 3)]
        S --> T[Save .mp4/.webm]
    end

    D -.-> target[(File System)]
    target -.-> J
```

---

## 3. Key Components Deep Dive

### 3.1 Screen Capture (CaptureService)

| Stage | Type | Notes |
| :--- | :--- | :--- |
| `Guard Check` | Sync | Uses `powerMonitor` for Idle, Lock, Battery. Supports Whitelist Mode. |
| `Native Capture` | Async | Prefers DXGI; falls back to WGC. Circuit Breaker for memory protection. |
| **`Frame Deduplication`** | Sync | Grid Sampling (32x32). `similarityThreshold = 0.05`. Skips ~40% of frames. |
| `Window Switch` | Debounced | Triggers immediate event log + debounced capture (`2000ms`). |

> [!NOTE]
> **Correction**: The original document omitted the Frame Deduplication stage entirely. This is a critical performance optimization that prevents redundant disk I/O.

### 3.2 Intelligent Analysis (AnalysisService)

| Stage | Type | Notes |
| :--- | :--- | :--- |
| Batching | Event-Based | Groups by Window Switch events for semantic segmentation. |
| **OCR** | **Serial** | `500ms` delay between images (for Cloud), but Local OCR doesn't need it. |
| LLM Transcribe | Chunked | Splits large batches into smaller chunks respecting context window limits. |
| LLM Card Gen | Single Call | One LLM call per batch. |
| Vector/Graph | Fire-and-Forget | Non-blocking ingestion into LanceDB and Neo4j. |

> [!CAUTION]
> **Bottleneck**: OCR is the primary throughput limiter. The `for await + delay` pattern makes it strictly sequential.

### 3.3 Video Generation (VideoService)

| Aspect | Status |
| :--- | :--- |
| **Concurrency** | **Parallel, up to 3 tasks**. Uses a `requestQueue` and semaphore (`MAX_CONCURRENT_TASKS`). |
| Encoding | Uses hidden `BrowserWindow` with `MediaRecorder` API. |
| Fallback | MP4 → WebM if H.264 unavailable. |
| Idle Optimization | Window destroyed after 30s of idleness. |

> [!NOTE]
> **Correction**: The original document did not include Video Generation. It is a separate, parallel component decoupled from the main analysis loop via an event (`card:created`).

---

## 4. Errors and Omissions (Self-Review)

This section documents issues identified during the architecture review.

| Severity | Issue | Correction |
| :------- | :---- | :--------- |
| **P0 - Critical Omission** | Frame Deduplication was not mentioned. | Added to diagram and Section 3.1. |
| **P0 - Critical Omission** | Video Service was missing from the architecture. | Added Section 3.3 and updated diagram. |
| **P1 - Inaccuracy** | Diagram showed a simple linear path. | Revised to show `Guard Check -> Dedup -> Save` decision tree. |
| **P2 - Missing Detail** | OCR delay is only for Cloud APIs, not Local. | Clarified in Section 3.2. |
| **P2 - Missing Detail** | LLM has internal chunking (`splitIntoChunks`). | Added note in Section 3.2. |
| **P3 - Missing Feature** | Whitelist Mode for enterprise capture control. | Mentioned in Section 3.1. |

---

## 5. Improvement Opportunities (Updated)

### 5.1 Performance

| Area | Current | Recommendation |
| :--- | :------ | :------------- |
| **OCR** | Serial, `500ms` delay | Use `p-limit` for parallel OCR (especially for Local engines where delay is unnecessary). |
| **Analysis Trigger** | 60s Polling | Event-Driven trigger on `window-switch:session-ended`. |
| **Analysis Pipelining** | Single-threaded | While Batch N awaits LLM, start OCR for Batch N+1. |

### 5.2 Effectiveness

| Area | Current | Recommendation |
| :--- | :------ | :------------- |
| **Keyframe Selection** | First/Mid/Last | Use visual diff (SSIM) to pick high-information frames. |
| **LLM Context** | OCR text appended last | Consider a RAG-first approach: index OCR → query → enrich prompt. |

### 5.3 Resilience

| Area | Current | Recommendation |
| :--- | :------ | :------------- |
| **LLM Retries** | Basic error swallow | Implement exponential backoff with jitter for transient LLM errors. |
| **Batch Checkpointing** | `status='processing'` | Save checkpoints within batch to allow resumption of multi-chunk LLM calls. |
