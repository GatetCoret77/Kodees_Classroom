import OpenAI from 'openai'

const apiKey = process.env.OPENAI_API_KEY
export const aiEnabled = Boolean(apiKey)
export const openai = aiEnabled ? new OpenAI({ apiKey }) : null
export const MODEL = process.env.OPENAI_MODEL ?? 'gpt-4o-mini'
