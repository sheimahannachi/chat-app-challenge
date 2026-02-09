# Chat Storage Implementation

This document explains how chat storage is implemented using in-memory storage.

## Overview

The application uses **in-memory storage** (as per requirements). Chats are stored in JavaScript objects in the backend process memory.

## Storage Location

**File**: `server/src/domain/chat-store.ts`

This file contains all storage logic and business rules.

## Data Structure

### In-Memory Store

```typescript
const store: Record<string, UserChatState> = {}

interface UserChatState {
  chats: Record<string, Chat>
}
```

- **Top level**: Maps `userId` to their chat state
- **User level**: Maps `chatId` to individual chat objects
- Each chat contains messages, metadata, and model information

### Chat Object Structure

```typescript
interface Chat {
  id: string                    // UUID
  name: string                   // Auto-generated from first message
  model: string | null           // Selected model ID
  createdAt: string              // ISO timestamp
  updatedAt: string              // ISO timestamp (updates on new messages)
  messages: ChatMessage[]        // Array of messages
}
```

### Message Structure

```typescript
interface ChatMessage {
  id: string                     // UUID
  role: 'user' | 'assistant'    // Message role
  content: string                // Full text content
  segments: MessageSegment[]     // Parsed segments (text + plans)
  createdAt: string              // ISO timestamp
}
```

## Key Functions

### `listChats(userId: string)`

Returns all chats for a user, sorted by `updatedAt` (most recent first).

### `getChat(userId: string, chatId: string)`

Retrieves a single chat with all its messages.

### `createChat(params)`

Creates a new chat:
- Generates UUID for chat ID
- Sets default name ("New Chat")
- Initializes empty messages array
- Stores in user's chat state

### `appendMessages(params)`

Adds new messages to a chat:
- Validates chat exists
- Appends messages to array
- Updates `updatedAt` timestamp
- **Auto-naming**: If chat name is "New Chat" and first user message exists, renames chat based on message content (truncated to ~40 chars)

## Persistence Behavior

### What Persists

- ✅ **Across page reloads**: Chats remain in memory as long as backend is running
- ✅ **Selected chat**: Stored in browser `localStorage` (`tekkr-selected-chat-id`)
- ✅ **Selected model**: Stored in browser `localStorage` (`tekkr-selected-model-id`)

### What Doesn't Persist

- ❌ **Backend restart**: All chats are lost (memory is cleared)
- ❌ **Server crash**: All chats are lost

## How to Extend to Database

To add database persistence:

1. **Install database client** (e.g., Prisma, TypeORM, or raw SQL)
2. **Create schema** for chats and messages tables
3. **Replace `chat-store.ts` functions** to use database queries instead of in-memory objects
4. **Keep the same function signatures** - rest of codebase doesn't need to change

Example structure:
- `chats` table: id, userId, name, model, createdAt, updatedAt
- `messages` table: id, chatId, role, content, segments (JSON), createdAt

The current in-memory structure maps directly to a relational database schema.

