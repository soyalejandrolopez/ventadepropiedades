import { createError, readBody } from 'h3'
import { runAgentWithTools } from '../../utils/voice'
import { str } from '../../utils/validate'

/**
 * Endpoint "Custom LLM (serverUrl)" de Vapi.
 *
 * Configuración en Vapi:
 * - Model -> Custom LLM -> URL: https://TU-APP/api/voz/llm
 * - Define una variable de asistente "agencyId" con el ID de la agencia
 *   (lo encuentras en ReceptIA > Agente de voz > ID de agencia), o pasa ?agency_id= en la URL.
 *
 * Recibe el formato de Vapi (messages, assistantOverrides, ...) y responde
 * con el formato OpenAI chat.completions.
 */
export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const agencyId =
    str(body?.assistantOverrides?.variableValues?.agencyId, 60) ||
    str(getQuery(event).agency_id, 60) ||
    str(event.headers.get('x-agency-id'), 60)

  if (!agencyId) {
    throw createError({ statusCode: 400, statusMessage: 'Falta el agencyId. Define la variable "agencyId" del asistente en Vapi o usa ?agency_id=' })
  }

  const history = (Array.isArray(body?.messages) ? body.messages : [])
    .filter((m: any) => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string')
    .slice(-16)
    .map((m: any) => ({ role: m.role, content: String(m.content).slice(0, 2000) }))

  const reply = await runAgentWithTools(event, agencyId, history)

  const completion = {
    id: `chatcmpl-${crypto.randomUUID()}`,
    object: 'chat.completion',
    created: Math.floor(Date.now() / 1000),
    model: 'receptia-agent',
    choices: [
      {
        index: 0,
        message: { role: 'assistant', content: reply },
        finish_reason: 'stop',
      },
    ],
    usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
  }

  // Vapi puede pedir streaming (SSE). Respondemos con un único chunk para mantener simplicidad.
  if (body?.stream) {
    setResponseHeaders(event, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' })
    const chunk = {
      id: completion.id,
      object: 'chat.completion.chunk',
      created: completion.created,
      model: completion.model,
      choices: [{ index: 0, delta: { content: reply }, finish_reason: null }],
    }
    return `data: ${JSON.stringify(chunk)}\n\ndata: ${JSON.stringify({ ...chunk, choices: [{ index: 0, delta: {}, finish_reason: 'stop' }] })}\n\ndata: [DONE]\n\n`
  }

  return completion
})
