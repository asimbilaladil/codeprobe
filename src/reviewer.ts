import Groq from 'groq-sdk'
import { ReviewConfig, buildSystemPrompt } from './config.js'

export async function reviewCode(
  code: string,
  config: ReviewConfig,
  apiKey: string
): Promise<string> {
  const client = new Groq({ apiKey })

  const completion = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: buildSystemPrompt(config) },
      {
        role: 'user',
        content: `Please review this code and provide detailed feedback:\n\n\`\`\`${config.language || ''}\n${code}\n\`\`\``
      }
    ],
    temperature: 0.2,
    max_tokens: 2000
  })

  return completion.choices[0]?.message?.content || 'No review generated.'
}
