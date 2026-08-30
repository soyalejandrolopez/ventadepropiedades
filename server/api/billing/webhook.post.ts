import { createError, readBody } from 'h3'
import { execute, queryOne } from '../../utils/db'
import { newId } from '../../utils/id'
import { verifyWompiWebhook, isWompiDemo } from '../../utils/wompi'

/**
 * Webhook de eventos de Wompi.
 * Configura en el panel de Wompi (Configuración -> Webhooks) la URL:
 *   https://TU-APP/api/billing/webhook
 * y pega tu "Events key" en WOMPI_EVENTS_KEY para verificar firmas.
 */
export default defineEventHandler(async (event) => {
  const rawBody = await readRawBody(event, 'utf8')
  const body = rawBody ? JSON.parse(rawBody) : {}

  const eventType = body?.event ?? ''
  const data = body?.data ?? {}

  // En modo demo (sin claves) aceptamos el webhook sin firma para pruebas locales.
  if (!isWompiDemo(event)) {
    const valid = await verifyWompiWebhook(event, rawBody ?? '')
    if (!valid) throw createError({ statusCode: 401, statusMessage: 'Firma de webhook inválida.' })
  }

  // Transacciones: event.data.transaction
  const transaction = data?.transaction
  if (transaction) {
    const reference = String(transaction.reference ?? '')
    const status = String(transaction.status ?? '')

    // La referencia tiene la forma receptia_<userId>_chg_<id> — el userId contiene guiones bajos,
    // así que extraemos todo lo que hay entre 'receptia_' y '_chg_'.
    let userId = ''
    if (reference.startsWith('receptia_')) {
      userId = reference.slice('receptia_'.length).split('_chg_')[0] ?? ''
    }
    const user = userId
      ? await queryOne<{ id: string }>(event, 'SELECT id FROM users WHERE id = ?', userId)
      : await queryOne<{ id: string }>(event, 'SELECT id FROM users WHERE wompi_customer_email = ?', String(transaction.customer_email ?? ''))

    if (user) {
      userId = user.id
      await execute(
        event,
        `INSERT INTO billing_events (id, user_id, event_type, payload, created_at) VALUES (?, ?, ?, ?, ?)`,
        newId('bil'), userId, `wompi:${eventType}`, JSON.stringify(transaction), new Date().toISOString(),
      )

      if (status === 'APPROVED' && reference.startsWith('receptia_')) {
        // Activa el plan correspondiente a la transacción (buscamos el plan en la referencia no está;
        // el checkout ya lo activó; aquí solo confirmamos y marcamos pago exitoso).
        await execute(event, "UPDATE users SET plan_status = 'active', updated_at = ? WHERE id = ?", new Date().toISOString(), userId)
      } else if (['DECLINED', 'VOIDED', 'ERROR'].includes(status)) {
        await execute(event, "UPDATE users SET plan_status = 'inactive', updated_at = ? WHERE id = ?", new Date().toISOString(), userId)
      }
    }
  }

  return { ok: true }
})
