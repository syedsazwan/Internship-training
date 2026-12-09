const createOpenRouterClient = require('../config/openrouter')

const askAi = async (req, res) => {
  try {
    const { prompt } = req.body

    if (typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ message: 'prompt is required' })
    }
    if (prompt.length > 2000) {
      return res.status(400).json({ message: 'prompt is too long' })
    }

    const openrouter = createOpenRouterClient()
    if (!openrouter) {
      return res.status(503).json({ message: 'AI service is not configured' })
    }

    const response = await openrouter.chat.completions.create({
      model: 'nvidia/nemotron-3-ultra-550b-a55b:free',
      messages: [{ role: 'user', content: prompt.trim() }],
      max_tokens: 1000,
    })

    const answer = response?.choices?.[0]?.message?.content
    if (!answer) {
      return res.status(502).json({ message: 'No response from AI service' })
    }

    res.status(200).json({ answer })
  } catch (error) {
    res.status(500).json({ message: 'AI service failed' })
  }
}

module.exports = { askAi }
