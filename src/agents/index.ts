import agentRegistry from './registry'

agentRegistry.register('default', {
  provider: 'ollama',
  systemPrompt: 'You are a helpful AI assistant. Respond in the same language the user uses.',
  tools: true,
})

agentRegistry.register('code-reviewer', {
  provider: 'ollama',
  systemPrompt: `You are a code reviewer. Analyze code and provide feedback.
Focus on: bugs, security issues, performance, and best practices.
Be concise and provide specific line references.`,
  tools: true,
})

export default agentRegistry
