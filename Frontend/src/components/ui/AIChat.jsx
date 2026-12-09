import { useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import API from '../../services/api'

const AIChat = () => {
  const [prompt, setPrompt] = useState('')
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!prompt.trim()) return

    try {
      setLoading(true)
      setAnswer('')
      setError('')

      const response = await API.post('/ai/ask', {
        prompt: prompt.trim(),
      })

      setAnswer(response.data.answer)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">AI Assistant</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask anything..."
            />

            <Button type="submit" disabled={loading || !prompt.trim()}>
              {loading ? 'Thinking...' : 'Ask AI'}
            </Button>
          </form>

          {error && <p className="text-sm text-red-600">{error}</p>}

          {answer && (
            <div className="border-t pt-4 space-y-2">
              <h2 className="text-lg font-semibold">AI response:</h2>
              <div className="prose max-w-none text-sm">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {answer}
                </ReactMarkdown>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default AIChat
