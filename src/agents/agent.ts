import { LLMService, ChatMessage, ChatOptions, ChatResponse } from '../services/llm'
import toolRegistry from './toolRegistry'
import { LLMProvider } from '../services/llm'

const SYSTEM_PROMPT = `You are a helpful AI assistant. You can use tools to answer questions and perform tasks.
Be concise and helpful. Respond in the same language the user uses.`

export interface AgentConfig {
  provider?: LLMProvider
  systemPrompt?: string
  tools?: boolean
}

export interface AgentContext {
  history?: ChatMessage[]
  temperature?: number
  maxTokens?: number
}

export interface AgentResponse {
  message: string | null
  usage?: ChatResponse['usage']
  iterations: number
}

export class Agent {
  private llm: LLMService
  private systemPrompt: string
  private useTools: boolean
  private maxIterations: number

  constructor({ provider = 'ollama', systemPrompt, tools = true }: AgentConfig = {}) {
    this.llm = new LLMService(provider)
    this.systemPrompt = systemPrompt || SYSTEM_PROMPT
    this.useTools = tools
    this.maxIterations = 10
  }

  async run(userMessage: string, context: AgentContext = {}): Promise<AgentResponse> {
    const messages: ChatMessage[] = [
      { role: 'system', content: this.systemPrompt },
      ...(context.history || []),
      { role: 'user', content: userMessage },
    ]

    const options: ChatOptions = {
      temperature: context.temperature,
      maxTokens: context.maxTokens,
    }

    if (this.useTools) {
      options.tools = toolRegistry.getDefinitions()
    }

    for (let i = 0; i < this.maxIterations; i++) {
      const response = await this.llm.chat(messages, options)

      console.log(response);

      if (!response.tool_calls) {
        return {
          message: response.content,
          usage: response.usage,
          iterations: i + 1,
        }
      }

      messages.push(response as ChatMessage)

      for (const toolCall of response.tool_calls) {
        const args = JSON.parse(toolCall.function.arguments)
        let result: unknown
        try {
          result = await toolRegistry.execute(toolCall.function.name, args)
        } catch (err) {
          result = { error: (err as Error).message }
        }

        messages.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        })
      }
    }

    const finalResponse = await this.llm.chat(messages, options)
    return {
      message: finalResponse.content,
      usage: finalResponse.usage,
      iterations: this.maxIterations,
    }
  }
}
