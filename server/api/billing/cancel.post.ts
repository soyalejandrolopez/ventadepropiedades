import { requireUser } from '../../utils/auth'
import { execute } from '../../utils/db'
import { newId } from '../../utils/id'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const now = new Date().toISOString()

  await execute(
    event,
    `UPDATE users SET plan = 'free', plan_status = 'inactive', plan_activated_at = NULL, wompi_payment_source_id = NULL, updated_at = ? WHERE id = ?`,
    now, user.id,
  )
  await execute(
    event,
    `INSERT INTO billing_events (id, user_id, event_type, payload, created_at) VALUES (?, ?, 'cancel', ?, ?)`,
    newId('bil'), user.id, JSON.stringify({ plan: 'free' }), now,
  )

  return { ok: true }
})
