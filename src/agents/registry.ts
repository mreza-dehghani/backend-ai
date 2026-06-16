import { Agent, AgentConfig } from './agent'

export class AgentRegistry {
  private agents: Map<string, Agent> = new Map()
  private configs: Map<string, AgentConfig> = new Map()

  register(name: string, config: AgentConfig): void {
    this.configs.set(name, config)
  }

  get(name: string): Agent {
    if (!this.agents.has(name)) {
      const config = this.configs.get(name)
      if (!config) {
        throw new Error(`Agent "${name}" not found`)
      }
      this.agents.set(name, new Agent(config))
    }
    return this.agents.get(name)!
  }

  list(): string[] {
    return Array.from(this.configs.keys())
  }
}

const agentRegistry = new AgentRegistry()
export default agentRegistry
