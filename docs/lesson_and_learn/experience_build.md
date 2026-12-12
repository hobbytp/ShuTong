# Build Issue Resolution

## 问题描述
`npm install` 失败，报错：
1. `Could not find any Python installation`
2. `Could not find any Visual Studio installation`

## 根本原因
`package.json` 中的 `postinstall` 脚本使用了 `-f` 参数：

```json
"postinstall": "npm run rebuild"
"rebuild": "electron-rebuild -f -w better-sqlite3"
```

`-f` 参数会**强制从源码重新编译**，忽略预编译二进制文件，因此需要 VS Build Tools。

## 解决方案
1. **移除 `postinstall` 脚本** - 不再自动触发重新编译
2. **移除 `-f` 参数** - 尊重预编译二进制文件
3. **更新 `active-win` → `get-windows`** - 使用官方继任包

### 代码变更

**package.json:**
```diff
- "rebuild": "electron-rebuild -f -w better-sqlite3",
- "postinstall": "npm run rebuild",
+ "rebuild": "electron-rebuild -w better-sqlite3",
```

**electron/capture.ts:**
```diff
- const activeWinModule = await import('active-win');
+ const getWindowsModule = await import('get-windows');
```

## 验证结果
- ✅ `npm install` 成功完成
- ✅ `npm run dev` 启动应用
- ✅ 存储正常初始化
- ✅ 无需安装 VS Build Tools

## 经验总结

> **关键教训**: 原生模块（如 `better-sqlite3`）通常自带预编译二进制文件，除非有特殊需求，否则不要使用 `-f` 强制重新编译。

### 相关知识
- `electron-rebuild` 用于为 Electron 版本重新编译原生模块
- `-f` 参数强制从源码编译，需要 Python + VS Build Tools
- 没有 `-f` 时，会优先使用预编译二进制文件
- `npm install --ignore-scripts` 可以跳过 postinstall 脚本

### 未来遇到 `MODULE_NOT_FOUND` 错误
如果 `better-sqlite3` 出现模块找不到的错误，可能需要手动运行：
```bash
npm run rebuild
```
这会优先使用预编译二进制文件，只在必要时才编译。

## 2026-01-10: 优化原生模块管理与类型安全

### 问题描述
1. `npm run build:dir` 时，`electron-builder` 提示警告，建议添加 `postinstall` 脚本以确保原生依赖版本匹配。
2. 累积了大量 TypeScript 类型错误（26个），导致构建失败。

### 根本原因
1. **原生依赖环境一致性**：原生模块（如 `better-sqlite3`）在不同 Electron 版本间切换时需要确保 ABI 匹配。
2. **类型系统污染/冲突**：
   - `vite-env.d.ts` 与 `electron.d.ts` 中对 `window.videoAPI` 的定义存在冲突。
   - `ipc-contract.ts` 缺少部分 IPC 通道定义导致前端 `invoke` 报错。
   - 迭代器（Iterators）被错误地赋予了 `any[]` 类型。

### 解决方案
1. **原生依赖自动管理**：
   在 `package.json` 中添加：
   ```json
   "postinstall": "electron-builder install-app-deps"
   ```
   与 `electron-rebuild` 不同，`install-app-deps` 是 `electron-builder` 提供的更高级、更适配打包流程的命令，它能确保原生模块与打包目标的 Electron 版本完美契合。

2. **类型安全加固**：
   - 彻底清理 `vite-env.d.ts` 中的冗余定义，确保全局类型在 `electron.d.ts` 中统一维护。
   - 在 `renderer.ts` 中使用 `NonNullable<Window['videoAPI']>` 强化空检查。
   - 修正 `analytics.service.ts` 中的参数类型为 `Iterable<any>` 以适配流式处理（Iterator）。

### 经验总结

> **构建黄金法则**:
> 1. **原生依赖同步**：始终使用 `postinstall: electron-builder install-app-deps`。它比 `electron-rebuild` 自动化程度更高，且能自动处理打包环境。
> 2. **唯一真相来源 (SSOT)**：全局类型定义（如 `window` 扩展）绝不能在多个 `.d.ts` 文件中重复，否则 TypeScript 会优先采用受限的定义（如 `vite-env.d.ts` 默认生成的定义），导致找不到新加的方法。
> 3. **流式数据处理**：在大规模数据处理中，函数签名应优先支持 `Iterable` 或 `AsyncIterable` 而不仅仅是 `Array`，这样在从 Repository 获取 Iterator 时无需转换即可直接处理，保持内存友好。

## 验证结果
- ✅ 静态类型检查通过，彻底解决冗余变量/错误定义的干扰。

## 2026-01-10: 解决双显卡 WGC 崩溃与内存泄漏

### 问题描述
在双显卡笔记本（NVIDIA RTX 3050 + Intel UHD）上运行 Electron 应用时，屏幕录制功能异常：
1. **报错**：`Failed to start capture: -2147024809` (WGC E_INVALIDARG)。
2. **症状**：日志持续报错，内存（RSS）从 600MB 飙升至 1.5GB+，最终可能导致 OOM。
3. **原因**：Chromium/Electron 自带的 `desktopCapturer` 默认使用 WGC (Windows Graphics Capture)，但在双显卡 GPU 上下文切换时极易丢失设备上下文，且错误处理不当导致堆外内存泄漏。

### 解决方案：Native Control Bypass Strategy
我们采用“绕过”而非“修复”的策略，因为这是底层驱动/Chromium 的兼容性问题。

#### 1. 引入原生 DXGI 截图 (`node-screenshots`)
- 使用 `node-screenshots` 库，直接调用 Windows Desktop Duplication API (DXGI)。
- 这绕过了 Chromium 的捕获层，直接与图形接口对话，性能极高且不受 Electron 上下文影响。
- **注意**：Windows Desktop Duplication API (DXGI)：这是 Windows 8 引入的高性能截屏技术，也是 node-screenshots 和 OBS Studio 底层使用的核心技术。了解它的工作原理（GPU 显存直接拷贝）能让你明白为什么它比 Chromium 的 WGC 更快且更节省内存。

#### 2. 自检与回退机制
- **启动时自检**：应用启动时异步测试原生截图功能。
- **智能回退**：
  - 成功 -> 启用 `USE_NATIVE_CAPTURE`，日志显示 `✅ Native DXGI capture enabled`。
  - 失败 -> 回退到 Electron `desktopCapturer` (WGC)。

#### 3. 解决构建问题 (Critical)
- **问题**：`npm run dev` 时 Vite 报错 `Unexpected character`。
- **原因**：Vite 试图将 `.node` 原生二进制文件打包为 JS 文本。
- **修复**：在 `vite.config.ts` 中将 `node-screenshots` 加入 `external` 列表，强制其在运行时通过 Node.js 加载。

### 经验总结

> **Electron 截图黄金法则**:
> 1. **双显卡是天敌**：永远不要相信 Electron 原生 `desktopCapturer` 在双显卡 Windows 笔记本上的稳定性。
> 2. **原生优于抽象**：对于高性能图像任务，直接调用 OS API（通过 Native Node Module）通常比 Web 标准 API 更可靠。
> 3. **Vite 构建陷阱**：凡是涉及 `.node` 文件的包，必须在 `vite.config.ts` 中配置为 `external`。

### 验证结果
- ✅ 内存稳定在 800MB 左右，无泄漏。
- ✅ 彻底消除 `Failed to start capture` 错误。
- ✅ 截图功能在双显卡设备上流畅运行。
