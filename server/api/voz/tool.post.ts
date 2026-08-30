import { createError, readBody } from 'h3'
import { handleTool } from '../../utils/voice'
import { str } from '../../utils/validate'

/**
 * Endpoint "Custom tool (serverUrl)" de Vapi.
 *
 * Configura las herramientas del asistente Vapi con tipo "serverUrl" y apuntando a:
 *   https://TU-APP/api/voz/tool
 * Vapi enviará { toolName, input, ... } y Vapi leerá el campo "result" de la respuesta para hablar.
 */
export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const agencyId =
    str(body?.assistantOverrides?.variableValues?.agencyId, 60) ||
    str(getQuery(event).agency_id, 60) ||
    str(event.headers.get('x-agency-id'), 60)

  if (!agencyId) {
    throw createError({ statusCode: 400, statusMessage: 'Falta el agencyId.' })
  }

  const toolName = str(body?.toolName, 60)
  const input = body?.input && typeof body.input === 'object' ? body.input : {}

  const result = await handleTool(event, agencyId, toolName, input)
  return { result }
})
