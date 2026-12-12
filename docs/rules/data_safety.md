# Data Safety & Script Execution Protocol

> [!CAUTION]
> **BLOOD AND TEARS LESSON**: Never conflate "Execution Errors" with "Data Logic Errors".

## 1. Error Handling in Maintenance Scripts
When writing scripts that modify or delete data (e.g., cleanup scripts):

*   **Distinguish Exception Types**: 
    *   **System/Code Errors** (e.g., `ReferenceError`, `TypeError`, `ModuleNotFound`): These indicate the *script itself is broken*. **STOP EXECUTION IMMEDIATELY**. Do NOT assume this means the data is invalid.
    *   **Data Validation Errors** (e.g., "Image dimensions < 14x14", "JSON parse error"): Only specific, verified conditions should trigger deletion.
*   **Explicit Conditions**: 
    *   BAD: `catch (e) { fs.unlink(file) }`
    *   GOOD: 
        ```javascript
        if (width < 14) { 
            fs.unlink(file) 
        } else {
            // handle error but DO NOT DELETE
        }
        ```

## 2. Destructive Action Safeguards
*   **Dry Run Default**: All deletion scripts must default to `dry-run` mode (print `[WOULD DELETE] filename`) unless a specific `--force` or `--execute` flag is passed.
*   **Backup First**: Before bulk deletion, consider moving files to a `_trash` folder or verifying a backup exists.

## 3. Data Integrity Monitoring
*   **Log Anomalies**: If the program generates data that violates schema (e.g., 1x1 pixel images), log a clear WARNING with context (Source, Reason) at the point of creation, rather than silently saving bad data.
