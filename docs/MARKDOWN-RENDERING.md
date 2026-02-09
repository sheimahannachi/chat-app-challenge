# Markdown Rendering

This document explains how assistant messages are rendered with markdown formatting.

## Overview

Assistant responses from Gemini often include markdown formatting (headings, bold, lists, code blocks). The application renders these properly instead of showing raw markdown syntax.

## Implementation

### Frontend Component

**File**: `web/src/components/message.tsx`

The `MessageBody` component uses `react-markdown` to render assistant text segments.

### Dependencies

- **react-markdown** (10.1.0) - Core markdown renderer
- **remark-gfm** (4.0.1) - GitHub Flavored Markdown support (tables, strikethrough, etc.)

### How It Works

1. **Message Segmentation**: Assistant messages are split into segments (text and plan blocks)
2. **Text Segments**: Each text segment is passed to `ReactMarkdown` component
3. **Rendering**: `react-markdown` converts markdown to React elements
4. **Styling**: Tailwind CSS classes style the rendered elements

### Supported Markdown Features

- **Headings**: `# H1`, `## H2`, `### H3`, etc.
- **Bold**: `**text**` or `__text__`
- **Italic**: `*text*` or `_text_`
- **Lists**: Ordered (`1. item`) and unordered (`- item`)
- **Code blocks**: `` `inline code` `` and ` ```code blocks``` `
- **Links**: `[text](url)`
- **Blockquotes**: `> quote`

### Styling

The markdown renderer uses custom components with Tailwind classes:
- Headings get appropriate font sizes and weights
- Lists have proper spacing and indentation
- Code blocks have background and monospace font
- Links are styled with primary color

### Security

`react-markdown` is safe by default - it doesn't render raw HTML, preventing XSS attacks. Only markdown syntax is processed.

## Example

**Input** (from Gemini):
```markdown
### Strategic Considerations

* **Start Small**: Don't try to solve everything at once.
* **Measure Impact**: Track KPIs continuously.
```

**Output** (rendered):
- Heading "Strategic Considerations" in larger, bold font
- Bullet list with proper spacing
- "Start Small" and "Measure Impact" in bold

## Integration with Project Plans

Markdown rendering works alongside project plan previews:
- Text segments before/after plans are rendered as markdown
- Plan segments are rendered as interactive previews
- Both appear seamlessly in the same message

