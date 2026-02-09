import { FastifyPluginAsync } from 'fastify'
import { appendMessages, createAssistantMessageWithSegments, createChat, createTextMessage, getChat, listChats } from '../../domain/chat-store'
import { generateChatCompletion } from '../../domain/llm'
import { getProjectPlanSystemPrompt, parseAssistantContentToSegments } from '../../domain/project-plan-parser'

type CreateChatBody = {
  name?: string
  model?: string | null
}

type SendMessageBody = {
  content: string
  model?: string | null
}

type ChatParams = {
  chatId: string
}

const chatRoutes: FastifyPluginAsync = async (fastify, _opts): Promise<void> => {
  fastify.get('/', async function (request) {
    const userId = request.userId
    return listChats(userId)
  })

  fastify.post<{ Body: CreateChatBody }>('/', async function (request, reply) {
    const userId = request.userId
    const body = request.body ?? {}

    const chat = createChat({
      userId,
      name: body.name,
      model: body.model ?? null,
    })

    reply.code(201)
    return chat
  })

  fastify.get<{ Params: ChatParams }>('/:chatId', async function (request, reply) {
    const userId = request.userId
    const chatId = request.params.chatId

    const fullChat = getChat(userId, chatId)

    if (!fullChat) {
      reply.code(404)
      return { message: 'Chat not found' }
    }

    return fullChat
  })

  fastify.post<{ Params: ChatParams; Body: SendMessageBody }>(
    '/:chatId/messages',
    async function (request, reply) {
      const userId = request.userId
      const chatId = request.params.chatId
      const body = request.body

      if (!body || !body.content?.trim()) {
        reply.code(400)
        return { message: 'content is required' }
      }

      const existingChat = getChat(userId, chatId)

      if (!existingChat) {
        reply.code(404)
        return { message: 'Chat not found' }
      }

      const userMessage = createTextMessage({
        role: 'user',
        content: body.content,
      })

      // Build the conversation for the LLM
      const messagesForLLM = [
        {
          role: 'system' as const,
          content: getProjectPlanSystemPrompt(),
        },
        ...existingChat.messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        {
          role: 'user' as const,
          content: body.content,
        },
      ]

      let assistantContent = ''

      try {
        assistantContent = await generateChatCompletion({
          messages: messagesForLLM,
          model: body.model ?? existingChat.model ?? undefined,
        })
      } catch (err) {
        const fallback =
          'Something went wrong while talking to the LLM. Please try again in a moment.'
        assistantContent = typeof (err as any)?.message === 'string' ? `${fallback}\n\n${(err as any).message}` : fallback
      }

      const segments = parseAssistantContentToSegments(assistantContent)
      const assistantMessage = createAssistantMessageWithSegments({
        content: assistantContent,
        segments,
      })

      const updated = appendMessages({
        userId,
        chatId,
        messages: [userMessage, assistantMessage],
      })

      if (!updated) {
        reply.code(404)
        return { message: 'Chat not found' }
      }

      return updated
    },
  )
}

export default chatRoutes


