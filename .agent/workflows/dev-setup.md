---
description: How to set up the development environment and handle build issues
---

# Development Environment Setup

## Prerequisites
- Node.js (LTS version recommended)
- Python (for native module builds, if needed)
- Git Bash (recommended terminal on Windows)

## Installation Steps

// turbo
1. Clone the repository
```bash
git clone <repo-url>
cd ShuTong
```

// turbo
2. Install dependencies (DO NOT use `--force`)
```bash
npm install
```

> ⚠️ **Warning**: Never use `npm install --force` as it may trigger recompilation of native modules.

// turbo
3. Start the development server
```bash
npm run dev
```

---

## Troubleshooting Native Module Errors

### Problem: `Could not find any Python/Visual Studio installation`

**Root Cause**: The `rebuild` script was previously configured with `-f` flag which forces recompilation from source.

**Solution**: The `-f` flag has been removed. If you encounter this issue:

// turbo
1. First, try installing without scripts:
```bash
npm install --ignore-scripts
```

// turbo
2. Then, if needed, manually rebuild:
```bash
npm run rebuild
```

3. The `rebuild` script now respects prebuilt binaries (no `-f` flag).

### Problem: `MODULE_NOT_FOUND` for `better-sqlite3`

**Solution**: Run the rebuild script:
```bash
npm run rebuild
```

---

## Key Configuration Notes

- **`postinstall` script removed**: No longer auto-triggers recompilation
- **`rebuild` script**: Uses `electron-rebuild -w better-sqlite3` (no `-f` flag)
- **Native modules**: `better-sqlite3` and `get-windows` require Electron-compatible binaries
