# Productivity Insights Feature Documentation

## Overview
Productivity Insights provides users with a data-driven view of their work habits, focusing on Deep Work, Context Switching, and Focus Score. It leverages local screen time data and smart categorization to deliver actionable metrics.

## Key Metrics

### 1. Deep Work (深度工作)
**Definition**: Time spent in "Productive" applications (e.g., Coding, Writing) in sustained blocks.
**Calculation Logic**:
- **Source**: `window_switches` table.
- **Categorization**: Apps are categorized via `ActivityCategorizer` (Productive, Neutral, Distraction).
- **Continuity Threshold**: To count as Deep Work, a productive session must last **at least 10 minutes** (600 seconds) without interruption.
  - *Example*: 5 minutes of coding followed by Slack does NOT count. 30 minutes of continuous coding counts as 30 minutes.
- **Why**: Based on cognitive science, it takes ~10-15 minutes to enter a "flow state". Brief check-ins are active but not "deep".

### 2. Total Active Time (总活跃时间)
**Definition**: Total time the user was active on the computer.
**Calculation Logic**: derived from `getWindowDwellStats`. Includes all app usage regardless of category.

### 3. Context Switches (上下文切换)
**Definition**: The number of times the user switched active windows.
**Calculation Logic**: Count of rows in `window_switches` for the day.

### 4. Focus Score (专注分)
**Definition**: A composite score (0-100) indicating the quality of the workday.
**Formula**: 
- Starts with a base calculation of (Productive Time / Total Time).
- Penalized by high frequency of context switches.
- Penalized by "Distraction" app usage.

## Data Source
- **Primary**: `window_switches` table (SQLite). 
- **Time Accuracy**: Uses `LEAD()` window function to calculate exact dwell time per window switch.

## IPC Interfaces
- `get-productivity-summary(dateStr)`: Returns the daily summary including all metrics above.
