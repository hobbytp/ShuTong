# Performance Monitoring - Lessons Learned

## Overview

This document captures key lessons learned during the implementation of ShuTong's Performance Monitoring system, including bugs discovered during code review and their solutions.

---

## Issue 1: Histogram Bucket Logic Bug

### Problem
The histogram bucket increment logic was counting values in multiple buckets:

```typescript
// ❌ Wrong: Increments ALL matching buckets
for (let i = 0; i < hist.buckets.length; i++) {
    if (value <= hist.buckets[i]) {
        hist.counts[i]++;  // Missing break!
    }
}
hist.counts[hist.buckets.length]++;  // Always increments +Inf
```

### Root Cause
Missing `break` statement caused values to be counted in every bucket above the matching one. The `+Inf` bucket was always incremented regardless of value.

### Solution
```typescript
// ✅ Correct: Only increment first matching bucket
let bucketFound = false;
for (let i = 0; i < hist.buckets.length; i++) {
    if (value <= hist.buckets[i]) {
        hist.counts[i]++;
        bucketFound = true;
        break;  // FIX: Stop after first match
    }
}
if (!bucketFound) {
    hist.counts[hist.buckets.length]++;  // Only for truly infinite values
}
```

### Lesson
**Always add `break` in bucket-finding loops.** Consider using `.findIndex()` for clarity.

---

## Issue 2: Percentile Calculation Error

### Problem
The percentile calculation assumed cumulative bucket counts, but we stored per-bucket counts:

```typescript
// ❌ Wrong: Tried to "de-cumulate" already per-bucket counts
cumulative += counts[i] - (i > 0 ? counts[i - 1] : 0);
```

### Solution
```typescript
// ✅ Correct: counts[i] is already per-bucket
cumulative += counts[i];
```

### Lesson
**Document your data model.** The histogram bucket representation (cumulative vs. per-bucket) should be clearly specified in comments.

---

## Issue 3: Single-Window Subscription Limitation

### Problem
The IPC subscription only supported a single window:

```typescript
// ❌ Second window overwrites first
let subscribedWindow: BrowserWindow | null = null;
subscribedWindow = win;  // Loses reference to first window
```

### Solution
```typescript
// ✅ Use Set for multiple windows
const subscribedWindows = new Set<BrowserWindow>();
subscribedWindows.add(win);

// Clean up on window close
win.once('closed', () => subscribedWindows.delete(win));
```

### Lesson
**Design for multi-window from the start** in Electron apps. Use `Set` for subscriber management.

---

## Issue 4: Circular Import in IPC Module

### Problem
```
performance-ipc.ts → index.ts → performance-ipc.ts (circular!)
```

### Solution
Import directly from source files instead of barrel export:

```typescript
// ❌ Wrong
import { metricsCollector, systemMonitor } from './index';

// ✅ Correct
import { metricsCollector } from './metrics-collector';
import { systemMonitor } from './system-monitor';
```

### Lesson
**Barrel exports can cause circular dependencies.** Import directly from source when module relationships are complex.

---

## Issue 5: Race Condition in React Hook

### Problem
```typescript
// ❌ Parallel execution can cause race
subscribe();  // Async
refresh();    // Async - may run before subscribe completes
```

### Solution
```typescript
// ✅ Sequential execution
const init = async () => {
    await subscribe();
    await refresh();
};
init();
```

### Lesson
**Use async/await explicitly** when operation order matters. Wrapping in an IIFE inside `useEffect` is a common pattern.

---

## Issue 6: formatBytes/formatMs Edge Cases

### Problem
- Negative values caused `NaN` 
- Very large values exceeded array bounds

### Solution
```typescript
export function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    if (!Number.isFinite(bytes) || bytes < 0) return '-- B';  // FIX
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);  // FIX
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
```

### Lesson
**Always validate inputs** in formatting functions. Use `Math.min` to clamp array indices.

---

## Issue 7: Flaky Timer Test

### Problem
```typescript
// ❌ Real setTimeout is flaky in CI
await new Promise(r => setTimeout(r, 50));
timer.end();
expect(avgMs).toBeGreaterThanOrEqual(40);  // May fail under load
```

### Solution
```typescript
// ✅ Use fake timers for deterministic tests
vi.useFakeTimers();
const timer = metrics.startTimer('operation.duration');
vi.advanceTimersByTime(100);
timer.end();
vi.useRealTimers();
```

### Lesson
**Use fake timers for time-sensitive tests.** Real timers are only for integration tests.

---

## Issue 8: TypeScript Process Type Mismatch

### Problem
```typescript
// ❌ 'Renderer' is not a valid Electron process type
if (proc.type === 'Tab' || proc.type === 'Renderer') // TS Error!
```

### Solution
```typescript
// ✅ Use only valid types from Electron's ProcessMetric
if (proc.type === 'Tab' || proc.type === 'Browser')
```

### Lesson
**Check Electron's TypeScript definitions** before using API constants. Types evolve between versions.

---

## Issue 9: Timestamp=0 Display Bug

### Problem
```typescript
// ❌ Shows "8:00:00 AM" for timestamp 0
new Date(snapshot.timestamp).toLocaleTimeString()
```

### Solution
```typescript
// ✅ Handle initial state
snapshot.timestamp === 0 ? '--:--:--' : new Date(snapshot.timestamp).toLocaleTimeString()
```

### Lesson
**Consider default/initial states** when displaying timestamps or formatted data.

---

## Issue 10: Hardcoded i18n Text

### Problem
Section titles were hardcoded in English, breaking localization.

### Solution
Use `t()` function with fallback:

```typescript
<h2>{t('performance.systemHealth', 'System Health')}</h2>
```

### Lesson
**Always use i18n from the start.** Adding it later is more expensive.

---

## Summary of Best Practices

1. **Histogram buckets**: Use `break` and clearly document cumulative vs. per-bucket
2. **Multi-window Electron**: Use `Set<BrowserWindow>` for subscribers
3. **Barrel exports**: Avoid when circular dependencies are possible
4. **React async effects**: Wrap in IIFE with proper `await`
5. **Input validation**: Handle negative, NaN, Infinity in formatters
6. **Testing**: Use fake timers for time-dependent tests
7. **TypeScript**: Check type definitions for Electron APIs
8. **Initial state**: Handle `0`, `null`, `undefined` in display logic
9. **i18n**: Implement from day one
