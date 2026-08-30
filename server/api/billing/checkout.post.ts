import { createError, readBody } from 'h3'
import { requireUser } from '../../utils/auth'
import { execute } from '../../utils/db'
import { getPlan } from '../../utils/plans'
import { newId } from '../../utils/id'
import { str, isEmail } from '../../utils/validate'
import { tokenizeCard, createPaymentSource, createSubscriptionCharge, getAcceptanceTokens, isWompiDemo } from '../../utils/wompi'
import { useEnv } from '../../utils/db'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)

  const planId = str(body?.plan, 20)
  const plan = getPlan(useEnv(event), planId)
  if (!plan) throw createError({ statusCode: 400, statusMessage: 'Plan no válido.' })

  const card = body?.card
  const cardNumber = str(card?.number, 20).replace(/\s/g, '')
  const cvc = str(card?.cvc, 4)
  const expMonth = str(card?.expMonth, 2)
  const expYear = str(card?.expYear, 4)
  const cardHolder = str(card?.cardHolder, 120)

  if (!/^\d{13,19}$/.test(cardNumber) || !/^\d{3,4}$/.test(cvc) || !/^\d{2}$/.test(expMonth) || !/^\d{4}$/.test(expYear) || !cardHolder) {
    throw createError({ statusCode: 400, statusMessage: 'Datos de la tarjeta incompletos o inválidos.' })
  }

  const reference = `receptia_${user.id}_chg_${newId('chg').slice(4)}`
  const now = new Date().toISOString()
  const demo = isWompiDemo(event)

  let paymentSourceId = ''
  let transaction: any = null

  if (demo) {
    // --- MODO DEMO (sin claves de Wompi): simula el cobro para probar localmente ---
    paymentSourceId = `src_demo_${newId('').slice(0, 12)}`
    transaction = { id: `tx_demo_${newId('').slice(0, 12)}`, status: 'APPROVED', reference }
  } else {
    const acceptance = await getAcceptanceTokens(event)
    if (!acceptance.acceptance_token) {
      throw createError({ statusCode: 502, statusMessage: 'No se pudieron obtener los tokens de aceptación de Wompi.' })
    }
    const token = await tokenizeCard(event, {
      number: cardNumber,
      cvc,
      exp_month: expMonth,
      exp_year: expYear,
      card_holder: cardHolder,
    })
    const ps = await createPaymentSource(event, {
      token,
      customer_email: user.email,
      acceptance_token: acceptance.acceptance_token,
      accept_personal_auth: acceptance.accept_personal_auth,
    })
    paymentSourceId = ps?.data?.id ?? ''
    if (!paymentSourceId) throw createError({ statusCode: 502, statusMessage: 'No se pudo crear la fuente de pago.' })

    const txn = await createSubscriptionCharge(event, {
      payment_source_id: paymentSourceId,
      amount_in_cents: plan.priceCop * 100,
      currency: 'COP',
      customer_email: user.email,
      reference,
      acceptance_token: acceptance.acceptance_token,
      accept_personal_auth: acceptance.accept_personal_auth,
    })
    transaction = txn?.data ?? null
  }

  const status = transaction?.status ?? 'PENDING'
  const approved = status === 'APPROVED'

  if (approved) {
    await execute(
      event,
      `UPDATE users SET plan = ?, plan_status = 'active', plan_activated_at = ?, wompi_payment_source_id = ?, wompi_customer_email = ?, updated_at = ? WHERE id = ?`,
      planId, now, paymentSourceId || null, user.email, now, user.id,
    )
  }

  await execute(
    event,
    `INSERT INTO billing_events (id, user_id, event_type, payload, created_at) VALUES (?, ?, 'checkout', ?, ?)`,
    newId('bil'), user.id, JSON.stringify({ reference, plan: planId, status, wompiTransactionId: transaction?.id, demo }), now,
  )

  return {
    demo,
    status,
    approved,
    message: approved
      ? `¡Suscripción al plan ${plan.name} activada!`
      : `El pago quedó ${status}. Te notificaremos cuando se confirme.`,
    transactionId: transaction?.id ?? null,
    reference,
  }
})
