const openAI = require('openai')
const { OpenAI } = openAI

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey:
    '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',
  defaultHeaders: {
    'HTTP-Referer': '<YOUR_SITE_URL>', // Optional. Site URL for rankings on openrouter.ai.
    'X-Title': '<YOUR_SITE_NAME>' // Optional. Site title for rankings on openrouter.ai.
  }
})

async function main () {
  const completion = await openai.chat.completions.create({
    model: 'openai/gpt-4o',
    messages: [
      {
        role: 'user',
        content: 'what is universe?'
      }
    ]
  })

  console.log(completion.choices[0].message)
}

main()
