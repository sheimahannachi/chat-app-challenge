import { MessageSegment, ProjectPlan } from './chat-store'

const PLAN_START_TOKEN = '[PLAN_START]'
const PLAN_END_TOKEN = '[PLAN_END]'

export function parseAssistantContentToSegments(content: string): MessageSegment[] {
  const segments: MessageSegment[] = []

  let remaining = content

  while (true) {
    const startIndex = remaining.indexOf(PLAN_START_TOKEN)
    if (startIndex === -1) {
      if (remaining.trim().length > 0) {
        segments.push({
          type: 'text',
          text: remaining,
        })
      }
      break
    }

    const before = remaining.slice(0, startIndex)
    if (before.trim().length > 0) {
      segments.push({
        type: 'text',
        text: before,
      })
    }

    const jsonStart = startIndex + PLAN_START_TOKEN.length
    const endIndex = remaining.indexOf(PLAN_END_TOKEN, jsonStart)
    if (endIndex === -1) {
      // No matching end token, treat the rest as plain text
      segments.push({
        type: 'text',
        text: remaining.slice(startIndex),
      })
      break
    }

    const jsonText = remaining.slice(jsonStart, endIndex).trim()

    try {
      const parsed = JSON.parse(jsonText) as ProjectPlan
      if (parsed && Array.isArray(parsed.workstreams)) {
        segments.push({
          type: 'plan',
          plan: parsed,
        })
      } else {
        // Fallback to plain text if shape is unexpected
        segments.push({
          type: 'text',
          text: remaining.slice(startIndex, endIndex + PLAN_END_TOKEN.length),
        })
      }
    } catch {
      // If parsing fails, keep the raw text
      segments.push({
        type: 'text',
        text: remaining.slice(startIndex, endIndex + PLAN_END_TOKEN.length),
      })
    }

    remaining = remaining.slice(endIndex + PLAN_END_TOKEN.length)

    if (!remaining.length) break
  }

  return segments
}

export function getProjectPlanSystemPrompt(): string {
  return [
    'You are a helpful AI assistant embedded in a project-planning tool.',
    'When the user asks for a project plan, you MUST include a machine-readable JSON representation of the plan between [PLAN_START] and [PLAN_END] markers in your reply.',
    'The JSON must have the shape:',
    '{',
    '  "workstreams": [',
    '    {',
    '      "title": string,',
    '      "description": string,',
    '      "deliverables": [',
    '        { "title": string, "description": string }',
    '      ]',
    '    }',
    '  ]',
    '}',
    'You are allowed to write normal text before and after the JSON block.',
    'Example:',
    'Here is your plan:',
    '[PLAN_START]{ "workstreams": [ { "title": "Enablement Strategy", "description": "...", "deliverables": [ { "title": "Enablement Charter", "description": "..." } ] } ] }[PLAN_END]',
    'Remember: the JSON must be valid and parseable. Do not add comments inside the JSON.',
  ].join('\n')
}


