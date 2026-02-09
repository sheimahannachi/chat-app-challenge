# Multi-Chat Management

This document explains how multi-chat functionality works.

## Overview

Users can create multiple chat sessions, switch between them, and all chats persist across page reloads.

## Components

### Backend

**File**: `server/src/domain/chat-store.ts`

- Stores all chats in memory per user
- Provides functions to list, get, create, and update chats
- Auto-names chats based on first user message

### Frontend

**File**: `web/src/pages/home-page.tsx`

- Manages selected chat state
- Handles chat creation and selection
- Persists selected chat in localStorage

**File**: `web/src/components/chat-sidebar.tsx`

- Displays list of all chats
- Highlights selected chat
- "New Chat" button to create new conversations

**File**: `web/src/data/queries/chat.ts`

- React Query hooks for chat operations:
  - `useChatListQuery()` - Fetches all chats
  - `useChatQuery(chatId)` - Fetches single chat with messages
  - `useCreateChatMutation()` - Creates new chat
  - `useSendMessageMutation()` - Sends message to chat

## How It Works

### Creating a Chat

1. User clicks "New Chat" button
2. `handleCreateChat()` calls `createChatMutation`
3. Backend creates new chat with UUID
4. Frontend updates chat list and selects new chat
5. Chat appears in sidebar

### Auto-Create on First Send

If no chat exists when user sends a message:
1. Automatically creates a chat first
2. Then sends the message to that chat
3. No need to click "New Chat" first

### Switching Chats

1. User clicks a chat in sidebar
2. `onSelectChat(chatId)` updates `selectedChatId` state
3. React Query fetches messages for selected chat
4. Messages display in main area
5. Selected chat ID saved to localStorage

### Chat Naming

**Auto-naming logic** (in `chat-store.ts`):
- When first user message is added to a chat
- If chat name is still "New Chat"
- Extracts first ~40 characters from message
- Updates chat name
- Makes it easy to identify chats in sidebar

### Persistence

**Selected Chat**:
- Stored in `localStorage` as `tekkr-selected-chat-id`
- On page load, restores previously selected chat
- If chat no longer exists (backend restart), selects first available chat

**Chat List**:
- Fetched from backend on page load
- Cached by React Query
- Automatically refetched when chats change

**Messages**:
- Stored in backend memory
- Persist across page reloads

## State Flow

```
User Action
    ↓
React Query Mutation/Query
    ↓
Backend API Call
    ↓
chat-store.ts (in-memory)
    ↓
Response returned
    ↓
React Query cache updated
    ↓
UI re-renders
```

## Error Handling

- If chat fails to load: Shows error message, allows selecting another chat
- If no chats exist: Shows empty state, prompts to create new chat
- If backend restarts: Clears stale chat selections, starts fresh

