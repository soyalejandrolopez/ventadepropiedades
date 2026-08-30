import { createError, readBody } from 'h3'
import { requireUser } from '../../utils/auth'
import { execute } from '../../utils/db'
import { str } from '../../utils/validate'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)

  const greeting = str(body?.greeting, 500)
  const prompt = str(body?.prompt, 4000)
  const language = str(body?.language, 10) || 'es-CO'

  let businessHours: string | null = null
  if (body?.businessHours && typeof body.businessHours === 'object') {
    const bh = body.businessHours
    const days = Array.isArray(bh.days) ? bh.days.map(Number).filter((d: number) => d >= 0 && d <= 6) : [1, 2, 3, 4, 5]
    businessHours = JSON.stringify({ open: String(bh.open || '09:00'), close: String(bh.close || '18:00'), days })
  }

  const bookingEnabled = body?.bookingEnabled ? 1 : 0
  const propertySearchEnabled = body?.propertySearchEnabled ? 1 : 0
  const transferEnabled = body?.transferEnabled ? 1 : 0

  await execute(
    event,
    `INSERT INTO voice_configs (agency_id, greeting, business_hours, language, prompt, booking_enabled, property_search_enabled, transfer_enabled, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(agency_id) DO UPDATE SET
       greeting = excluded.greeting,
       business_hours = excluded.business_hours,
       language = excluded.language,
       prompt = excluded.prompt,
       booking_enabled = excluded.booking_enabled,
       property_search_enabled = excluded.property_search_enabled,
       transfer_enabled = excluded.transfer_enabled,
       updated_at = excluded.updated_at`,
    user.id, greeting, businessHours, language, prompt, bookingEnabled, propertySearchEnabled, transferEnabled, new Date().toISOString(),
  )

  return { ok: true }
})
