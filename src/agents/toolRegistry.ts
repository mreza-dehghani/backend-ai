import { ToolDefinition } from '../services/llm'

export interface Tool {
  name: string
  description: string
  definition: ToolDefinition
  execute: (args: Record<string, unknown>) => Promise<unknown>
}

export class ToolRegistry {
  private tools: Map<string, Tool> = new Map()

  register(tool: Tool): void {
    this.tools.set(tool.name, tool)
  }

  get(name: string): Tool | undefined {
    return this.tools.get(name)
  }

  getAll(): Tool[] {
    return Array.from(this.tools.values())
  }

  getDefinitions(): ToolDefinition[] {
    return this.getAll().map(t => t.definition)
  }

  async execute(name: string, args: Record<string, unknown>): Promise<unknown> {
    const tool = this.tools.get(name)
    if (!tool) {
      throw new Error(`Tool "${name}" not found`)
    }
    return await tool.execute(args)
  }
}

const toolRegistry = new ToolRegistry()
export default toolRegistry
