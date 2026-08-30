import { getSessionUser, publicUser } from '../../utils/auth'
import { queryOne } from '../../utils/db'
import type { VoiceConfigRow } from '../../utils/voice'

export default defineEventHandler(async (event) => {
  const user = await getSessionUser(event)
  if (!user) return { user: null }
  const voice = await queryOne<VoiceConfigRow>(event, 'SELECT * FROM voice_configs WHERE agency_id = ?', user.id)
  return {
    user: publicUser(user),
    voice: voice
      ? {
          greeting: voice.greeting,
          businessHours: voice.business_hours ? JSON.parse(voice.business_hours) : null,
          language: voice.language,
          prompt: voice.prompt,
          bookingEnabled: !!voice.booking_enabled,
          propertySearchEnabled: !!voice.property_search_enabled,
          transferEnabled: !!voice.transfer_enabled,
          vapiAssistantId: voice.vapi_assistant_id,
          vapiPhoneNumberId: voice.vapi_phone_number_id,
        }
      : null,
  }
})
