import OpenAI from 'openai'
import config from '../config'

export type LLMProvider = 'openai' | 'ollama'

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string | null
  tool_calls?: ToolCall[]
  tool_call_id?: string
}

export interface ToolCall {
  id: string
  type: 'function'
  function: {
    name: string
    arguments: string
  }
}

export interface ChatOptions {
  model?: string
  temperature?: number
  maxTokens?: number
  tools?: ToolDefinition[]
}

export interface ToolDefinition {
  type: 'function'
  function: {
    name: string
    description: string
    parameters: Record<string, unknown>
  }
}

export interface ChatResponse {
  role: string
  content: string | null
  tool_calls?: ToolCall[]
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export class LLMService {
  private provider: LLMProvider
  private client: OpenAI
  private model: string

  constructor(provider: LLMProvider = 'ollama') {
    this.provider = provider

    if (provider === 'ollama') {
      this.client = new OpenAI({
        apiKey: 'ollama',
        baseURL: config.ollama.baseUrl,
      })
      this.model = config.ollama.model
    } else if (provider === 'openai') {
      this.client = new OpenAI({ apiKey: config.openai.apiKey })
      this.model = config.openai.model
    } else {
      throw new Error(`Unsupported provider: ${provider}`)
    }
  }

  async chat(messages: ChatMessage[], options: ChatOptions = {}): Promise<ChatResponse> {
    const response = await this.client.chat.completions.create({
      model: options.model || this.model,
      messages: messages as OpenAI.ChatCompletionMessageParam[],
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 4096,
      tools: options.tools as OpenAI.ChatCompletionTool[] | undefined,
      tool_choice: options.tools ? 'auto' : undefined,
    })

    const message = response.choices[0].message
    return {
      role: message.role,
      content: message.content,
      tool_calls: message.tool_calls as unknown as ToolCall[] | undefined,
      usage: response.usage ? {
        prompt_tokens: response.usage.prompt_tokens,
        completion_tokens: response.usage.completion_tokens,
        total_tokens: response.usage.total_tokens,
      } : undefined,
    }
  }
}
