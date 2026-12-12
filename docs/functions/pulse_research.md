# Pulse Research Features

## 1. Overview
The Pulse Research feature proactively analyzes user activities to generate insights and research proposals. It leverages the "Pulse Agent" to scan timeline data and identify potential areas for deeper research or summary.

## 2. Time Range Analysis
Users can now generate research proposals based on specific time ranges. This allows for more targeted analysis of recent activities or historical trends.

### 2.1 Supported Time Ranges
- **Today**: Analysis of activities from the start of the current day to now.
- **Yesterday**: Analysis of the full previous day.
- **This Week**: Analysis of the last 7 days (rolling window).
- **Last 7 Days**: Same as "This Week".
- **Last 30 Days**: Analysis of the last 30 days.
- **All Time**: Analysis of all available history.

### 2.2 Mechanism
When a research proposal is requested with a specific time range:
1.  The frontend calculates the `start` and `end` timestamps for the selected range.
2.  These timestamps, along with a localized label (e.g., "Yesterday"), are sent to the Main process via IPC.
3.  The `generateResearchProposalCard` function queries the `timeline_cards` table in SQLite for cards falling within that timeframe.
4.  The gathered context is fed into the LLM to generate a relevant proposal.
5.  Internationalization (i18n) ensures that the time range label in the proposal and any error messages correspond to the user's selected language.

## 3. IPC Interfaces

### 3.1 `generate-research-proposal`
Generates a new research proposal card based on user activity.

- **Channel**: `generate-research-proposal`
- **Payload**:
  ```typescript
  {
    timeRange?: {
      start: number; // Unix timestamp (seconds)
      end: number;   // Unix timestamp (seconds)
      label?: string; // e.g., "Today", "Yesterday"
    }
  }
  ```
- **Response**:
  ```typescript
  {
    success: boolean;
    card?: PulseCard;
    error?: string;
  }
  ```

### 3.2 `get-timeline-cards`
Retrieves timeline cards with optional time range filtering.

- **Channel**: `get-timeline-cards`
- **Args**:
  - `limit`: number
  - `offset`: number
  - `search`: string (optional)
  - `category`: string (optional)
  - `startTs`: number (optional)
  - `endTs`: number (optional)

## 4. Internationalization
The feature supports multiple languages (currently English and Chinese). Critical strings such as time range labels (e.g., "Today" / "今天") and error messages (e.g., "No activity found..." / "在所选时间范围内未找到活动...") are localized using `i18next`.
