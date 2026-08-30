import { requireUser } from '../../utils/auth'
import { queryOne } from '../../utils/db'
import type { VoiceConfigRow } from '../../utils/voice'
import { parseBusinessHours } from '../../utils/voice'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const row = await queryOne<VoiceConfigRow>(event, 'SELECT * FROM voice_configs WHERE agency_id = ?', user.id)
  if (!row) return { config: null }
  return {
    config: {
      greeting: row.greeting,
      businessHours: parseBusinessHours(row.business_hours),
      language: row.language,
      prompt: row.prompt,
      bookingEnabled: !!row.booking_enabled,
      propertySearchEnabled: !!row.property_search_enabled,
      transferEnabled: !!row.transfer_enabled,
      vapiAssistantId: row.vapi_assistant_id,
      vapiPhoneNumberId: row.vapi_phone_number_id,
    },
  }
})
