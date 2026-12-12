<!-- OPENSPEC:START -->
# OpenSpec Instructions

These instructions are for AI assistants working in this project.

Always open `@/openspec/AGENTS.md` when the request:
- Mentions planning or proposals (words like proposal, spec, change, plan)
- Introduces new capabilities, breaking changes, architecture shifts, or big performance/security work
- Sounds ambiguous and you need the authoritative spec before coding

Use `@/openspec/AGENTS.md` to learn:
- How to create and apply change proposals
- Spec format and conventions
- Project structure and guidelines

Keep this managed block so 'openspec update' can refresh the instructions.

<!-- OPENSPEC:END -->

---

## Development Environment Notes

### Native Module Build Issues
- **Never use `npm install --force`** - This can delete prebuilt binaries
- If native modules fail to load, run `npm run rebuild`
- The `rebuild` script does NOT use `-f` flag (respects prebuilts)

### Key Dependencies
- `better-sqlite3` - SQLite database (native module)
- `get-windows` - Active window detection (native module, successor to `active-win`)

### Troubleshooting
See [/docs/experience_build.md](/docs/experience_build.md) for detailed build issue resolution.

### Only English in Codes

Not write any non-English statements in codes and comments. e.g. `// 创建一个新窗口`