# AutoExpert: From Seeds to Sprouts - Design Stream

## 1. Core Philosophy
The goal is to transform "Information Archiving" (Dead Wood) into "Cognitive Growth" (Living Sprouts).
- **Input (Seed)**: User's fragmented ideas, meeting notes, or "golden sentences".
- **Context (Soil)**: User's historical background, daily discussions, and knowledge graph (leveraging `VectorStorage` & `GraphMemoryStore`).
- **Process (Photosynthesis)**: A dynamic expert team brainstorming, debating, and connecting dots.
- **Output (Sprout)**: A report that answers: "What does this mean?", "How does it connect?", and "Where can I go from here?"

## 2. Dynamic Team Architecture (LangGraph)

We will use a **Supervisor-Worker** pattern with dynamic routing, implemented via `LangGraph`.

### 2.1 State Schema
```typescript
interface AutoExpertState {
  // Original user input
  seed: string;
  // Retrieved context from user memory
  context: string[];
  // The roster of experts active in this session
  experts: AgentPersona[];
  // Conversation history
  messages: BaseMessage[];
  // The final report draft
  sproutingReport: {
    meaning: string;
    connections: string[];
    pathways: string[];
  };
  // Conversation stage: 'init' | 'brainstorm' | 'synthesis' | 'complete'
  stage: string;
}

interface AgentPersona {
  name: string;
  role: string;
  emoji: string;
  description: string;
  temperature: number; // Experts might have different creativity levels
}
```

### 2.2 Nodes

#### A. The AutoExpert (Supervisor / Host)
- **Role**: Moderator, Team Builder.
- **Tools**: `MemoryRetriever`, `Rolodex` (Expert Registry).
- **Responsibility**:
  1.  Analyze the `seed` topic.
  2.  Query `MemoryStore` for relevant background (the "Soil").
  3.  Draft an initial team of 3-5 experts (e.g., "Cognitive Scientist", "Historian", "Market Strategist").
  4.  Facilitate the round-table discussion.
  5.  Decide when to stop brainstorming and call the `Synthesizer`.

#### B. The Dynamic Experts (Workers)
- **Role**: Domain specialists.
- **Mechanism**:
  - NOT pre-coded classes.
  - Instances of a generic `ExpertNode` configured with a specific system prompt injected at runtime.
  - *Instruction*: "You are {emoji} {role}. Your goal is to {description}. Debate with others if necessary."
- **Behavior**: They don't just answer the user; they build upon or challenge previous messages in the `state.messages`.

#### C. The Memory Agent (Context Provider)
- **Integration**:
  - Connects to `electron/storage/vector-storage.ts` to find semantically similar past notes.
  - Connects to `electron/features/pulse/agent/graph-memory-store.ts` (Neo4j) to find entity connections.
- **Output**: Injects a "Context Summary" into the state before experts start talking.

#### D. The Synthesizer (Report Generator)
- **Role**: Examples the brainstorming transcript.
- **Output goal**: The "Sprouting Report".

## 3. The "Sprouting Report" Format

Instead of a standard summary, the output is structured to provoke thought:

### I. The Core (Decoding)
> "What is this really about?"
- Deconstructing the seed into underlying principles or mental models.
- *Example*: "Your note on 'viral loops' isn't just about marketing; it's a feedback system application of Metcalfe's Law."

### II. The Rhizome (Connections)
> "How does this relate to what I already know?"
- **Explicit Links**: "This contradicts your diary entry from [Date] about 'slow growth'."
- **Implicit Links**: "This aligns with the 'Anti-Fragile' concept you discussed in project X."

### III. The Branches (Possibilities)
> "Where to next?"
- 3 distinct paths for exploration:
    1.  **Theory**: A book/paper to read.
    2.  **Practice**: An experiment to try tomorrow.
    3.  **Inversion**: A counter-argument to test the idea's robustness.

## 4. Implementation Steps (Brainstorming)

1.  **Define the Graph**: Setup `StateGraph` with the dynamic routing logic.
2.  **Prompt Engineering**: Refine the `seeds.md` prompt into system prompts for the Supervisor and Synthesizer.
3.  **Memory Hook**: Create a `MemoryTool` wrapper around existing ShuTong memory services.
4.  **UI Integration**: How does the user see this? A new interaction mode in the chat interface?

## 5. UI/UX Design (The "Sprout" Interface)

### 5.1 Access Point
- **Location**: Sidebar, between "Pulse" and "Insights".
- **Icon**: a "Sprout" 🌱 icon.

### 5.2 Main Interface ("Expert Deck")
- **Layout**: Split view or Top/Bottom.
- **Top Zone: Expert Cards (The Stage)**
  - Dynamic horizontal list of cards.
  - **Card Visuals**:
    - **Header**: Emoji + Name.
    - **Body**: Role/Specialty.
    - **Status**: "Blinking" border/glow when active (generating tokens).
    - **Footer**: "Rating" (0-100) or "Confidence".
  - **Interactions**:
    - **Hover/Click**: Flips the card or expands a tooltip showing the expert's "Core Viewpoint" on the current topic.
    - **Right-click**: "Dismiss" (fires a `remove_expert` tool call).

- **Bottom Zone: The Transcript**
  - Standard chat interface where the dialogue flows.
  - Final "Sprouting Report" appears here as a structured block.

### 5.3 Configuration (The "Control Panel")
- **Dynamism Level**:
  - Level 1 (Safe): Fixed team of 3, no new experts.
  - Level 2 (Default): Can add 1-2 experts if needed.
  - Level 3 (Wild): "Open Floor" - high creativity, higher cost.
- **Execution Mode**:
  - Sequential (Default): Easier to follow.
  - Parallel: Faster, chaos mode.

## 6. Implementation Strategy
- **Backend**: LangGraph `StateGraph`.
- **Frontend**: React + Framer Motion (only if already available, else CSS animations) for card effects.
