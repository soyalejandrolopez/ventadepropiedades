import { requireUser } from '../../utils/auth'
import { queryAll, useEnv } from '../../utils/db'
import { getPlans, isPlanActive } from '../../utils/plans'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const env = useEnv(event)

  const events = await queryAll(
    event,
    'SELECT event_type, payload, created_at FROM billing_events WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
    user.id,
  )

  return {
    plan: user.plan,
    planStatus: user.plan_status,
    planActive: isPlanActive(user.plan, user.plan_status),
    planActivatedAt: user.plan_activated_at,
    wompiPaymentSourceId: user.wompi_payment_source_id,
    plans: getPlans(env),
    events: events.map((e: any) => ({
      type: e.event_type,
      payload: safeParse(e.payload),
      createdAt: e.created_at,
    })),
  }
})

function safeParse(raw: unknown): any {
  if (!raw) return null
  try { return JSON.parse(String(raw)) } catch { return String(raw) }
}
