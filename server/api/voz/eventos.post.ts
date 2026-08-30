import { createError, readBody } from 'h3'
import { execute, queryOne, useEnv } from '../../utils/db'
import { newId } from '../../utils/id'
import { str } from '../../utils/validate'

/**
 * Webhook de eventos de Vapi (status-update, end-of-call-report, ...).
 * Configura en el dashboard de Vapi: Webhooks -> URL: https://TU-APP/api/voz/eventos
 * Opcional: secreto de webhook = valor de VAPI_WEBHOOK_SECRET.
 */
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const env = useEnv(event)
  const secret = env.VAPI_WEBHOOK_SECRET

  if (secret) {
    const header = event.headers.get('x-vapi-secret')
    if (!header || header !== secret) {
      throw createError({ statusCode: 401, statusMessage: 'Firma de webhook inválida.' })
    }
  }

  const call = body?.message && typeof body.message === 'object' ? body.message : null
  if (!call?.id) return { ok: true }

  const agencyId =
    str(call?.assistantOverrides?.variableValues?.agencyId, 60) ||
    str(call?.metadata?.agencyId, 60)

  // Si no hay agencyId (p. ej. llamadas salientes hechas a mano), no podemos asignarla.
  if (!agencyId) return { ok: true, note: 'sin agencyId' }

  const existing = await queryOne(event, 'SELECT id FROM call_logs WHERE vapi_call_id = ?', call.id)

  const record = {
    phoneNumber: str(call?.customer?.number ?? call?.customer?.number?.replace(/\D/g, ''), 30) || null,
    direction: call?.direction === 'outbound' ? 'outbound' : 'inbound',
    status: str(call?.status, 40) || null,
    startedAt: str(call?.startedAt, 40) || null,
    endedAt: str(call?.endedAt, 40) || null,
    durationSec: Number.isFinite(Number(call?.durationSeconds)) ? Math.round(Number(call.durationSeconds)) : null,
    transcript: str(call?.transcript, 20000) || null,
    outcome: str(call?.endedReason ?? call?.summary, 500) || null,
  }

  const now = new Date().toISOString()

  if (existing) {
    await execute(
      event,
      `UPDATE call_logs SET phone_number = ?, direction = ?, status = ?, started_at = ?, ended_at = ?, duration_sec = ?, transcript = ?, outcome = ?
       WHERE vapi_call_id = ?`,
      record.phoneNumber, record.direction, record.status, record.startedAt, record.endedAt,
      record.durationSec, record.transcript, record.outcome, call.id,
    )
  } else {
    await execute(
      event,
      `INSERT INTO call_logs (id, agency_id, vapi_call_id, phone_number, direction, status, started_at, ended_at, duration_sec, transcript, outcome, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      newId('call'), agencyId, call.id, record.phoneNumber, record.direction, record.status,
      record.startedAt, record.endedAt, record.durationSec, record.transcript, record.outcome, now,
    )
  }

  return { ok: true }
})
