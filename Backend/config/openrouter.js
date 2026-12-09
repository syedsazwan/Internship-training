const OpenAI = require('openai')

const createOpenRouterClient = () => {
  if (!process.env.OPENROUTER_API_KEY) {
    return null
  }
  return new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey: process.env.OPENROUTER_API_KEY,
    defaultHeaders: {
      'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:5173',
      'X-Title': 'AI Assistant',
    },
  })
}

module.exports = createOpenRouterClient
