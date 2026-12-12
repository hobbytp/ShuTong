# Sprout (AutoExpert) Functionality

**Sprout** is an AI-powered brainstorming and analysis tool within ShuTong. It assembles a dynamic team of experts to discuss a topic ("Seed") provided by the user, generating insights, web-verified facts, and a final synthesis report.

## 1. Core Features

### Dynamic Expert Recruitment
- **Initial Panel**: Based on the Seed and retrieved Context (RAG), the Supervisor recruits 3-5 relevant experts (e.g., "Cognitive Scientist", "Python Architect").
- **Growth (Expansion)**: The panel can grow dynamically during the session if the discussion stalls or requires new perspectives.
  - **Modes**:
    - `None`: Fixed initial team.
    - `Moderate`: Can add 1-3 experts.
    - `Unlimited`: Continuous expansion (up to 99).

### Multi-Role Agent Architecture
Sprout utilizes specialized LLM roles for different stages of the pipeline. These can be configured in `llm_config.json` or Database Settings.

| Agent Role | Description | Recommended Model |
| :--- | :--- | :--- |
| **SPROUT_MGR_AGENT** | **Supervisor**. Manages the graph, recruits experts, decides turn-taking. | `qwen-max` (High reasoning) |
| **SPROUT_AGENT** | **Expert**. Role-plays specific personas, performs web search. | `qwen-flash` (Fast, tool-capable) |
| **SPROUT_REPORTOR** | **Synthesizer**. Compiles the final report. | `qwen-long` (Large context window) |

> **Note**: If a configured role is missing, the session will terminate with an error to prevent accidental usage of default/fallback models.

### Web Search Capability
- **Experts** are equipped with a `web_search` tool (DuckDuckGo).
- They automatically decide when to search for facts, data, or examples to support their arguments.
- Search results are injected into the conversation context.

### Internationalization (I18n)
- The system automatically detects the user's interface language.
- **Supervisor**: Recruits experts fluent in the target language.
- **Experts**: Converse and debounce ideas in the target language.
- **Synthesizer**: Generates the final report in the target language.

## 2. Configuration

### User Controls (UI)
- **Seed**: The topic to analyze.
- **Growth**: Control the expansion level (`none` | `moderate` | `unlimited`).
- **Depth**: Set `max_rounds` (1-10) to control session length.

### Technical Configuration (`AutoExpertConfig`)
```typescript
interface AutoExpertConfig {
    dynamism: 'safe' | 'default' | 'wild'; // Expert creativity
    execution_mode: 'sequential';        // Parallel reserved for future
    max_rounds: number;                  // Session length cap
    expansion_level: string;             // 'none' | 'moderate' | 'unlimited'
    language: string;                    // 'en', 'zh', etc.
}
```

## 3. Error Handling
- **Robustness**: If an LLM call fails (e.g., API timeout, Rate Limit), the error is caught and displayed in the UI.
- **Transparency**: The error message explicitly identifies **which role** failed (e.g., `[Expert: Prof. X] LLM Call Failed...`), aiding in debugging configuration issues.
