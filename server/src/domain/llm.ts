// Import as any to avoid depending on TypeScript types for the SDK
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { GoogleGenerativeAI } = require('@google/generative-ai') as {
  GoogleGenerativeAI: any
}

export type SupportedModel =
  | 'gemini-2.5-flash'
  | 'gemini-3-flash-preview'
  | 'gemini-3-pro-preview'

export const DEFAULT_MODEL: SupportedModel = 'gemini-2.5-flash'

let geminiClient: any | null = null

function getClient(): any | null {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return null
  }

  if (!geminiClient) {
    geminiClient = new GoogleGenerativeAI(apiKey)
  }

  return geminiClient
}

function normalizeModel(model?: string): SupportedModel {
  if (model === 'gemini-3-pro-preview') return 'gemini-3-pro-preview'
  if (model === 'gemini-3-flash-preview') return 'gemini-3-flash-preview'
  if (model === 'gemini-2.5-flash') return 'gemini-2.5-flash'
  // For any unknown / legacy id, fall back to the stable free model.
  return 'gemini-2.5-flash'
}

export async function generateChatCompletion(params: {
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[]
  model?: string
}): Promise<string> {
  const client = getClient()

  if (!client) {
    return 'LLM is not configured. Please set the GEMINI_API_KEY environment variable on the server.'
  }

  const modelId = normalizeModel(params.model)
  const model = client.getGenerativeModel({ model: modelId })

  // Build a simple text transcript for Gemini
  const transcript = params.messages
    .map((m) => {
      if (m.role === 'system') {
        return `System: ${m.content}`
      }
      if (m.role === 'user') {
        return `User: ${m.content}`
      }
      return `Assistant: ${m.content}`
    })
    .join('\n\n')

  const result = await model.generateContent(transcript)
  const response = await result.response
  const text = response.text()

  return text ?? ''
}
