import { createError, readBody } from 'h3'
import { requireUser } from '../../utils/auth'
import { runAgentWithTools } from '../../utils/voice'
import { str } from '../../utils/validate'
import type { ChatMessage } from '../../utils/ai'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)
  const message = str(body?.message, 2000)
  const historyRaw = Array.isArray(body?.history) ? body.history : []

  if (!message) throw createError({ statusCode: 400, statusMessage: 'Escribe un mensaje.' })

  const history: ChatMessage[] = historyRaw
    .filter((m: any) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-12)
    .map((m: any) => ({ role: m.role, content: String(m.content).slice(0, 2000) }))

  history.push({ role: 'user', content: message })

  const reply = await runAgentWithTools(event, user.id, history)
  return { reply, history: [...history, { role: 'assistant', content: reply }] }
})
