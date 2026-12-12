# ShuTong Eval Pipeline - Design Document

## 1. 核心目标 (Objective)
建立一套自动化的评估流水线 (Eval Pipeline)，实现 **Eval-Driven Development (EDD)**。
不仅仅依赖 Unit Test 的逻辑断言，而是引入 **LLM-as-a-Judge**，用更强的模型（如 Gemini 3 Pro，GPT5.2, Qwen3 Max等）来评估本地小模型或应用逻辑的输出质量。

**关键指标**:
| 指标 | 定义 | 适用场景 |
|---|---|---|
| **幻觉率 (Faithfulness)** | 答案是否违背了检索到的上下文？ | RAG, Multimodal |
| **准确性 (Correctness)** | 答案是否符合预期（Golden Answer）？ | All |
| **召回率 (Context Recall)** | 检索系统是否找回了所有相关信息？ | RAG (Retriever) |
| **Grounding** | 生成内容中的实体是否能在原始输入中找到？ | Multimodal |

---

## 2. 待评估的核心组件 (Components to Evaluate)

根据对 ShuTong 代码库的分析，按**优先级**排序：

### 2.1 Pulse Memory Agent (Agentic Logic) - P0
*   **输入**: 用户对话历史 (Chat History)
*   **任务**: `pulse/agent/prompts.ts` 中的 `Fact Retrieval` 和 `Memory Update`。
*   **评估方法**:
    | 子任务 | 示例 | Metric |
    |---|---|---|
    | Fact Extraction | Input: "我叫 RayTan，喜欢吃酸甜口味的。" <br> Expected: `["Name is RayTan", "Likes sweet and sour food"]` | Exact Match, Precision/Recall |
    | Memory Update | Input: Old Memory + New Fact <br> Output: New Memory JSON | JSON Diff Correctness |

### 2.2 Timeline 屏幕分析 (Multimodal) - P1
*   **输入**: 屏幕截图 (Image)
*   **任务**: `timeline/prompts/zh-CN.ts` 中的 `screenshot_analyze`。
*   **评估难点**: 视觉内容的非确定性。
*   **评估方法**:
    | 检查项 | 方法 |
    |---|---|
    | Schema Check | 输出是否符合 JSON Schema |
    | Semantic Check (LLM Judge) | 问 Judge："这段描述是否准确概括了图片内容？" |
    | **Grounding Check** | 将截图 OCR，检查 Summary 中的实体是否出现在 OCR 结果中 |
    | Consistency | 连续两帧相似图片，生成的 Context Type 是否跳变？ |

### 2.3 MineContext RAG (Retrieval) - P2
*   **输入**: 用户查询 (Query)
*   **任务**: 检索相关文档 -> 生成回答。
*   **评估方法 (需拆分)**:
    | 阶段 | Metric | 依赖 |
    |---|---|---|
    | Retriever | Hit Rate, MRR | 需要 `(query, relevant_doc_ids)` Golden Dataset |
    | Generator | Answer Relevancy, Faithfulness | 需要 `(query, context, expected_answer)` Golden Dataset |

---

## 3. 技术架构 (Architecture)

### 3.1 设计哲学：分层组合

> **核心理念**: 评估逻辑是**业务核心资产**，必须完全掌控。但 Runner/Reporter 可以复用框架。

采用 **"Promptfoo 做脚手架 + 手写 Custom Evaluators 做核心逻辑"** 的分层架构：

```
┌─────────────────────────────────────────────────────────────────┐
│              Promptfoo (Orchestration Layer)                    │
│  职责: 数据集加载、并发执行、报告生成、CI/CD 集成               │
│  配置: promptfooconfig.yaml                                     │
└───────────────────────────┬─────────────────────────────────────┘
                            │ 调用 Custom Assertions
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│         ShuTong Custom Evaluators (Core Logic Layer)            │
│  职责: 业务定制的评估逻辑 (可独立迁移、无框架锁定)              │
│  目录: evals/evaluators/                                        │
│  ├── schema-checker.ts      # Zod Schema 校验                   │
│  ├── fact-judge.ts          # LLM Judge + 业务规则              │
│  ├── grounding-checker.ts   # OCR + Embedding 相似度            │
│  ├── memory-diff.ts         # JSON Diff + 状态机规则            │
│  └── embedding-similarity.ts # 向量相似度计算                   │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 分层职责

| 层级 | 组件 | 职责 | 可替换性 |
|---|---|---|---|
| **Orchestration** | Promptfoo | 加载数据集、执行测试、生成报告、CI集成 | 可替换为自建 Runner 或其他框架 |
| **Core Logic** | Custom Evaluators | 业务定制的评估算法 (Zod/Judge/Embedding/规则) | **核心资产，完全掌控** |
| **Infrastructure** | LangFuse (可选) | 观测性、Tracing、成本监控 | 可自建 Dashboard |

### 3.3 为什么采用这种架构？

| 维度 | 纯手写方案 | 纯 Promptfoo | **分层组合 (推荐)** |
|---|---|---|---|
| 上手速度 | ⭐⭐ 需造轮子 | ⭐⭐⭐⭐⭐ 5分钟出报告 | ⭐⭐⭐⭐ 快速启动 |
| 可定制性 | ⭐⭐⭐⭐⭐ 无限制 | ⭐⭐⭐ 受框架抽象限制 | ⭐⭐⭐⭐⭐ 核心逻辑无限制 |
| 长期维护 | ⭐⭐ 需自建报告/CI | ⭐⭐⭐⭐ 框架自带 | ⭐⭐⭐⭐ 两全其美 |
| 可移植性 | ⭐⭐⭐⭐⭐ 纯代码 | ⭐⭐ 框架锁定 | ⭐⭐⭐⭐ Evaluators 可独立迁移 |

### 3.4 技术栈明细

| 工具 | 用途 | 备注 |
|---|---|---|
| **Promptfoo** | Eval Runner, 报告生成, CI/CD | 原生 TS，支持 Custom Assertions |
| **Zod** | Schema 校验 | 已在项目中使用 |
| **OpenAI SDK** | 调用 Judge Model | 复用现有 LLM 基础设施 |
| **Embedding Model** | 语义相似度 | 可用 `text-embedding-3-small` 或本地模型 |
| Python Script (可选) | Ragas 特殊指标 | 作为 Promptfoo Provider 调用 |
| **LangFuse** (长期) | Observability, Tracing | 成本监控、Latency 分析 |

### 3.5 Custom Evaluator 示例

以 `fact-judge.ts` 为例，展示如何将业务逻辑封装为可独立测试的模块：

```typescript
// evals/evaluators/fact-judge.ts
import { z } from 'zod';
import { openai } from '../../electron/infrastructure/llm'; // 复用项目 LLM 客户端

// 1. 定义输出 Schema
const FactJudgeResultSchema = z.object({
  score: z.number().min(0).max(1),
  reason: z.string(),
  missing_facts: z.array(z.string()).optional(),
  hallucinated_facts: z.array(z.string()).optional(),
});

// 2. Judge Rubric (业务逻辑核心)
const JUDGE_RUBRIC = `
You are evaluating a fact extraction system.
Score 1.0: All expected facts extracted AND no extra irrelevant facts.
Score 0.5: Facts are partially extracted or have minor omissions.
Score 0.0: Output is hallucinated or completely misses the facts.
`;

// 3. 主评估函数 (可独立单元测试)
export async function evaluateFactExtraction(
  extractedFacts: string[],
  expectedFacts: string[],
  originalInput: string,
): Promise<z.infer<typeof FactJudgeResultSchema>> {
  const response = await openai.chat.completions.create({
    model: 'gemini-2.5-flash', // 或其他 Judge Model
    messages: [
      { role: 'system', content: JUDGE_RUBRIC },
      { role: 'user', content: `
        Original Input: ${originalInput}
        Expected Facts: ${JSON.stringify(expectedFacts)}
        Extracted Facts: ${JSON.stringify(extractedFacts)}
        
        Provide your evaluation as JSON.
      `},
    ],
    response_format: { type: 'json_object' },
  });
  
  return FactJudgeResultSchema.parse(JSON.parse(response.choices[0].message.content!));
}

// 4. Promptfoo Custom Assertion 适配器
export default async function (output: string, context: any) {
  const result = await evaluateFactExtraction(
    JSON.parse(output).facts,
    context.vars.expected_facts,
    context.vars.input,
  );
  return {
    pass: result.score >= 0.5,
    score: result.score,
    reason: result.reason,
  };
}
```

**关键点**: 
- `evaluateFactExtraction` 是**纯业务逻辑**，可独立单元测试，无框架依赖。
- `default export` 是 Promptfoo 适配器，仅做格式转换。
- 如果未来弃用 Promptfoo，只需替换适配器，核心逻辑无需修改。

---

## 4. 分阶段实施计划

### 阶段 0: MVP (1-2 周)

> **目标**: 端到端跑通一个 `Fact Retrieval` 的 Eval 流程。

**Checklist**:
- [ ] 安装 Promptfoo: `npm install -D promptfoo`
- [ ] 构建 Golden Dataset: `evals/datasets/fact_retrieval.csv` (至少 15-20 条)
    - 正向案例 (提取成功)
    - 负向案例 (输入无关内容，期望返回 `[]`)
    - 边界案例 (混合多种事实)
- [ ] **定义 Judge Rubric (P0 关键)**:
    ```
    Score 1.0: All expected facts extracted AND no extra irrelevant facts.
    Score 0.5: Facts are partially extracted or have minor omissions.
    Score 0.0: Output is hallucinated or completely misses the facts.
    ```
- [ ] 配置 `promptfooconfig.yaml`
- [ ] 运行 `npx promptfoo eval` 并查看报告

**MVP 完成标准**: 终端能看到一个 `15/20 PASS` 或类似的量化结果。

---

### 阶段 1: 短期方案 (1-2 个月)

> **目标**: 覆盖三个核心场景，建立 Baseline，接入 CI/CD。

**Checklist**:
- [ ] 扩展 `Fact Retrieval` 数据集至 50+ 条
- [ ] 为 `Memory Update` 构建 Eval (30+ 条)
- [ ] 为 `Screenshot Analyze` 构建 Eval:
    - [ ] 建立 **Screenshot Gallery** (从用户日志导出截图 + 手工标注)
    - [ ] 实现 **Grounding Check** 脚本
- [ ] **History & Baseline**:
    - [ ] 每次 Nightly Build 将结果写入 `evals/results/YYYY-MM-DD.json`
    - [ ] 建立初始 Baseline 分数记录
- [ ] **CI/CD 集成**:
    - [ ] PR Check: 只跑 Schema Check (无 LLM 调用, < 30s)
    - [ ] Nightly Build: 跑完整 LLM Eval，失败时发送 Slack/Email 通知

**短期完成标准**:
- 三个场景各有 30+ 条测试 Case。
- 有一个可追溯的 Baseline 分数（例如：Fact Retrieval 85%, Memory Update 78%, Screenshot 70%）。
- Nightly Build 失败时能收到通知。

---

### 阶段 2: 中期方案 (3-6 个月)

> **目标**: 引入高级评估方法，通过 Eval 结果驱动 Prompt 迭代。

**Checklist**:
- [ ] **Adversarial Test Set**:
    - [ ] 使用 LLM 合成"容易犯错"的输入 (50+ Hard Cases)
- [ ] **Multi-Judge Voting**:
    - [ ] 使用 Gemini 和 Qwen3 各打一次分，取平均/一致性结果
- [ ] **Eval-Driven Prompt Optimization Loop**:
    1. 运行 Eval
    2. 分析失败 Case
    3. 修改 Prompt
    4. 重新运行 Eval，对比分数
    - [ ] 可选: 集成 [DSPy](https://github.com/stanfordnlp/dspy) 进行自动优化
- [ ] **Prompt 版本管理**:
    - [ ] 每次 Prompt 修改都有对应的 Eval 分数记录

---

### 阶段 3: 长期方案 (6+ 个月)

> **目标**: 自动化 Eval-and-Improve 闭环，构建可观测性系统。

**Checklist**:
- [ ] **用户反馈闭环**:
    - [ ] 将用户点赞/点踩数据纳入 Eval 数据源
    - [ ] 每月从负向反馈中抽取 20 个 Case 加入 Hard Set
- [ ] **LLM Observability Dashboard** (LangFuse / Grafana):
    - [ ] 每日 Token 消耗和成本
    - [ ] Latency 分布
    - [ ] Eval Score 趋势图
- [ ] **成本优化**:
    - [ ] Flash 模型做第一轮筛选，边界 Case 用大模型
    - [ ] 探索本地部署开源 Judge 模型 (Llama 3 70B)
- [ ] **A/B Testing for Prompts** (高级目标)

---

## 5. 关键设计决策 (Key Decisions)

| # | 决策点 | 当前方案 | 备选 |
|---|---|---|---|
| 1 | Eval 框架 | Promptfoo | Ragas (Python Sidecar) |
| 2 | Judge Model | Gemini 3 Pro / Qwen3 Max | GPT-5.2 (更贵) |
| 3 | 数据集存储 | Git + CSV/JSON | 专用数据库 (Airtable, Supabase) |
| 4 | 结果存储 | `evals/results/*.json` in Git | LangFuse / Custom Dashboard |
| 5 | CI/CD 触发 | PR Check (快) + Nightly (全) | 全量跑每次 PR (太慢太贵) |

---

## 6. 下一步行动 (Immediate Next Steps)

1.  **安装 Promptfoo**: 在项目中引入并配置基础环境。
2.  **创建目录结构**:
    ```
    evals/
    ├── evaluators/           # 核心评估逻辑 (业务资产)
    │   ├── schema-checker.ts
    │   ├── fact-judge.ts
    │   ├── grounding-checker.ts
    │   └── memory-diff.ts
    ├── datasets/
    │   └── fact_retrieval.csv
    ├── results/
    │   └── .gitkeep
    └── promptfooconfig.yaml  # Promptfoo 配置 (Orchestration)
    ```
3.  **编写第一个 Golden Dataset** (Fact Retrieval, 15-20 条)。
4.  **定义 Judge Rubric** 并配置到 `promptfooconfig.yaml`。
5.  **运行首次 Eval** 并生成报告。
