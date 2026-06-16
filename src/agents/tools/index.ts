import toolRegistry from '../toolRegistry'

toolRegistry.register({
  name: 'get_current_time',
  description: 'Get the current date and time',
  definition: {
    type: 'function',
    function: {
      name: 'get_current_time',
      description: 'Returns the current date and time',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  execute: async () => {
    return { time: new Date().toISOString() }
  },
})

toolRegistry.register({
  name: 'search_knowledge',
  description: 'Search through project knowledge base',
  definition: {
    type: 'function',
    function: {
      name: 'search_knowledge',
      description: 'Search for information in the knowledge base',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query' },
        },
        required: ['query'],
      },
    },
  },
  execute: async ({ query }) => {
    // TODO: implement actual knowledge base search
    return { results: [], query }
  },
})
