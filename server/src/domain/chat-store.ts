import { randomUUID } from 'node:crypto'

export type ChatRole = 'user' | 'assistant'

export interface ProjectPlanDeliverable {
  title: string
  description: string
}

export interface ProjectPlanWorkstream {
  title: string
  description: string
  deliverables: ProjectPlanDeliverable[]
}

export interface ProjectPlan {
  workstreams: ProjectPlanWorkstream[]
}

export type MessageSegment =
  | {
      type: 'text'
      text: string
    }
  | {
      type: 'plan'
      plan: ProjectPlan
    }

export interface ChatMessage {
  id: string
  role: ChatRole
  /** Full plain-text content as returned by / sent to the LLM */
  content: string
  segments: MessageSegment[]
  createdAt: string
}

export interface ChatSummary {
  id: string
  name: string
  model: string | null
  createdAt: string
  updatedAt: string
}

export interface Chat extends ChatSummary {
  messages: ChatMessage[]
}

interface UserChatState {
  chats: Record<string, Chat>
}

const store: Record<string, UserChatState> = {}

function getUserState(userId: string): UserChatState {
  if (!store[userId]) {
    store[userId] = { chats: {} }
  }
  return store[userId]
}

export function listChats(userId: string): ChatSummary[] {
  const { chats } = getUserState(userId)
  return Object.values(chats).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  )
}

export function getChat(userId: string, chatId: string): Chat | undefined {
  const { chats } = getUserState(userId)
  return chats[chatId]
}

export function createChat(params: {
  userId: string
  name?: string
  model?: string | null
}): Chat {
  const now = new Date().toISOString()
  const id = randomUUID()

  const chat: Chat = {
    id,
    name: params.name?.trim() || 'New Chat',
    model: params.model ?? null,
    createdAt: now,
    updatedAt: now,
    messages: [],
  }

  const userState = getUserState(params.userId)
  userState.chats[id] = chat

  return chat
}

export function appendMessages(params: {
  userId: string
  chatId: string
  messages: ChatMessage[]
}): Chat | undefined {
  const chat = getChat(params.userId, params.chatId)
  if (!chat) return undefined

  // If this is the first user message, auto-name the chat based on its content.
  const hasAnyMessages = chat.messages.length > 0
  const firstIncomingUserMessage = !hasAnyMessages
    ? params.messages.find((m) => m.role === 'user')
    : undefined

  if (firstIncomingUserMessage) {
    const isGenericName =
      chat.name === 'New Chat' || /^Chat\s+\d+$/i.test(chat.name.trim())
    if (isGenericName) {
      const raw = firstIncomingUserMessage.content.trim().replace(/\s+/g, ' ')
      chat.name = raw.length > 40 ? `${raw.slice(0, 40)}…` : raw || chat.name
    }
  }

  chat.messages.push(...params.messages)
  const latest = chat.messages[chat.messages.length - 1]
  if (latest) {
    chat.updatedAt = latest.createdAt
  }

  return chat
}

export function createTextMessage(params: {
  role: ChatRole
  content: string
}): ChatMessage {
  const now = new Date().toISOString()
  return {
    id: randomUUID(),
    role: params.role,
    content: params.content,
    createdAt: now,
    segments: [
      {
        type: 'text',
        text: params.content,
      },
    ],
  }
}

export function createAssistantMessageWithSegments(params: {
  content: string
  segments: MessageSegment[]
}): ChatMessage {
  const now = new Date().toISOString()
  return {
    id: randomUUID(),
    role: 'assistant',
    content: params.content,
    createdAt: now,
    segments: params.segments,
  }
}


