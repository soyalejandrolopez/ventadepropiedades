import { requireUser } from '../../utils/auth'
import { queryAll } from '../../utils/db'
import { str } from '../../utils/validate'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const q = getQuery(event)
  const clauses = ['agency_id = ?']
  const params: unknown[] = [user.id]
  const direction = str(q.direction)
  if (direction) { clauses.push('direction = ?'); params.push(direction) }

  const rows = await queryAll(
    event,
    `SELECT * FROM call_logs WHERE ${clauses.join(' AND ')} ORDER BY created_at DESC LIMIT 100`,
    ...params,
  )

  return { calls: rows.map((r: any) => ({
    id: r.id,
    vapiCallId: r.vapi_call_id,
    phoneNumber: r.phone_number,
    direction: r.direction,
    status: r.status,
    startedAt: r.started_at,
    endedAt: r.ended_at,
    durationSec: r.duration_sec,
    transcript: r.transcript,
    outcome: r.outcome,
  })) }
})
