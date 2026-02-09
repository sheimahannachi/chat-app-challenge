# Project Plan Preview Feature

This document explains how the inline project plan preview works.

## Overview

When the LLM returns a project plan in a specific format, it's automatically parsed and displayed as an interactive preview component in the chat.

## How It Works

### 1. System Prompt

**File**: `server/src/domain/project-plan-parser.ts`

The backend sends a system prompt to Gemini instructing it to format project plans in a specific JSON structure wrapped in markers:

```
[PLAN_START]
{
  "workstreams": [
    {
      "title": "...",
      "description": "...",
      "deliverables": [
        {
          "title": "...",
          "description": "..."
        }
      ]
    }
  ]
}
[PLAN_END]
```

### 2. Response Parsing

**File**: `server/src/domain/project-plan-parser.ts`

The `parseAssistantContentToSegments()` function:
- Scans the LLM response for `[PLAN_START]` and `[PLAN_END]` markers
- Extracts JSON between markers
- Parses JSON into `ProjectPlan` object
- Splits the full response into segments:
  - Text before the plan → `{ type: 'text', text: '...' }`
  - The plan → `{ type: 'plan', plan: {...} }`
  - Text after the plan → `{ type: 'text', text: '...' }`

This allows plans to appear **anywhere** in the message (beginning, middle, or end).

### 3. Frontend Rendering

**File**: `web/src/components/message.tsx`

The `MessageBody` component:
- Iterates through message segments
- Renders text segments with markdown formatting
- Renders plan segments using `ProjectPlanPreview` component

**File**: `web/src/components/project-plan-preview.tsx`

The preview component displays:
- **Title**: "Project Workstreams"
- **Workstreams**: Each labeled A, B, C, D... with:
  - Circular badge with letter
  - Title and description
  - Expand/collapse button
  - When expanded: "Deliverables" section with:
    - Each deliverable as a card
    - Icon based on keywords (document, chart, megaphone, etc.)
    - Title and description

## Data Structure

### Project Plan Type

```typescript
interface ProjectPlan {
  workstreams: ProjectPlanWorkstream[]
}

interface ProjectPlanWorkstream {
  title: string
  description: string
  deliverables: ProjectPlanDeliverable[]
}

interface ProjectPlanDeliverable {
  title: string
  description: string
}
```

## Features

### Expandable/Collapsible

- Workstreams start collapsed (except first one)
- Click to expand and see deliverables
- Smooth expand/collapse animation

### Contextual Icons

Icons are assigned based on deliverable title keywords:
- "Charter" → Document icon
- "Metrics" / "KPI" → Chart icon
- "Leadership" / "Sponsorship" → Megaphone icon
- Fallback icons for others

### Inline Display

Plans can appear:
- At the beginning of a message
- In the middle (with text before and after)
- At the end of a message

This is achieved by segmenting the message and rendering segments in order.

## Testing

To test the project plan feature, ask Gemini:

```
Create a work plan for improving our team's productivity.

```

The LLM should return a response with the plan wrapped in `[PLAN_START]` and `[PLAN_END]` markers, which will automatically be parsed and displayed as the interactive preview.

