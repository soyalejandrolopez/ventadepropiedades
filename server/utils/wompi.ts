import type { H3Event } from 'h3'
import { createError } from 'h3'
import { useEnv } from './db'

const BASE: { sandbox: string; production: string } = {
  sandbox: 'https://sandbox.wompi.co/v1',
  production: 'https://production.wompi.co/v1',
}

export interface WompiConfig {
  env: 'sandbox' | 'production'
  base: string
  publicKey: string
  privateKey: string
  eventsKey: string
  integrityKey: string
  configured: boolean
}

export function wompiConfig(event: H3Event): WompiConfig {
  const env = useEnv(event) as unknown as Record<string, string | undefined>
  const wompiEnv = (env.WOMPI_ENV === 'production' ? 'production' : 'sandbox') as 'sandbox' | 'production'
  return {
    env: wompiEnv,
    base: BASE[wompiEnv] ?? BASE.sandbox,
    publicKey: env.WOMPI_PUBLIC_KEY ?? '',
    privateKey: env.WOMPI_PRIVATE_KEY ?? '',
    eventsKey: env.WOMPI_EVENTS_KEY ?? '',
    integrityKey: env.WOMPI_INTEGRITY_KEY ?? '',
    configured: !!(env.WOMPI_PUBLIC_KEY && env.WOMPI_PRIVATE_KEY),
  }
}

/**
 * Firma de integridad de Wompi: SHA-256 plano de la concatenación
 * "<referencia><monto_en_centavos><moneda><secreto_integridad>" (el orden importa).
 */
export async function integritySignature(reference: string, amountInCents: number, currency: string, integrityKey: string): Promise<string> {
  const data = `${reference}${amountInCents}${currency}${integrityKey}`
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

async function wompiFetch(path: string, init: RequestInit = {}, config: WompiConfig): Promise<any> {
  const res = await fetch(`${config.base}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.privateKey}`,
      ...(init.headers ?? {}),
    },
  })
  const body: any = await res.json().catch(() => null)
  if (!res.ok) {
    const detail = body?.error?.messages ? JSON.stringify(body.error.messages) : ''
    const msg = body?.error?.type ?? body?.message ?? `Wompi error ${res.status}`
    throw createError({ statusCode: 502, statusMessage: `Wompi: ${msg}${detail ? ` — ${detail}` : ''}` })
  }
  return body
}

/** Obtiene los tokens de aceptación (obligatorios en Colombia). */
export async function getAcceptanceTokens(event: H3Event) {
  const config = wompiConfig(event)
  const res = await fetch(`${config.base}/merchants/${config.publicKey}`)
  const body: any = await res.json()
  const data = body?.data
  return {
    acceptance_token: data?.presigned_acceptance?.acceptance_token ?? '',
    accept_personal_auth: data?.presigned_personal_data_auth?.acceptance_token ?? '',
    merchant: data,
  }
}

/** Tokeniza una tarjeta (sin almacenar datos sensibles). Wompi espera el año con 2 dígitos. */
export async function tokenizeCard(event: H3Event, card: { number: string; cvc: string; exp_month: string; exp_year: string; card_holder: string }): Promise<string> {
  const config = wompiConfig(event)
  const year2 = String(Number(card.exp_year) % 100).padStart(2, '0')
  const res = await fetch(`${config.base}/tokens/cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.publicKey}` },
    body: JSON.stringify({ ...card, exp_year: year2 }),
  })
  const body: any = await res.json()
  if (!res.ok || !body?.data?.id) {
    const msg = body?.error?.type ?? body?.message ?? 'No se pudo tokenizar la tarjeta'
    throw createError({ statusCode: 400, statusMessage: `Wompi: ${msg}` })
  }
  return body.data.id
}

/** Crea una fuente de pago (permite cobros recurrentes). */
export async function createPaymentSource(event: H3Event, opts: { token: string; customer_email: string; acceptance_token: string; accept_personal_auth: string }) {
  const config = wompiConfig(event)
  return wompiFetch('/payment_sources', {
    method: 'POST',
    body: JSON.stringify({
      type: 'CARD',
      token: opts.token,
      customer_email: opts.customer_email,
      acceptance_token: opts.acceptance_token,
      accept_personal_auth: opts.accept_personal_auth,
    }),
  }, config)
}

/** Crea una transacción usando la fuente de pago (primer cobro de la suscripción). */
export async function createSubscriptionCharge(event: H3Event, opts: {
  payment_source_id: string
  amount_in_cents: number
  currency: string
  customer_email: string
  reference: string
  acceptance_token: string
  accept_personal_auth: string
  installments?: number
}) {
  const config = wompiConfig(event)
  const signature = await integritySignature(opts.reference, opts.amount_in_cents, opts.currency, config.integrityKey)
  // Wompi devuelve el id de la fuente de pago como número; la API de transacciones lo espera como string.
  const sourceId = String(opts.payment_source_id)
  return wompiFetch('/transactions', {
    method: 'POST',
    body: JSON.stringify({
      amount_in_cents: opts.amount_in_cents,
      currency: opts.currency,
      customer_email: opts.customer_email,
      payment_method: { type: 'CARD', installments: opts.installments ?? 1, token: sourceId },
      payment_source_id: sourceId,
      acceptance_token: opts.acceptance_token,
      accept_personal_auth: opts.accept_personal_auth,
      reference: opts.reference,
      signature,
    }),
  }, config)
}

/** Consulta una transacción por referencia. */
export async function getTransaction(event: H3Event, transactionId: string) {
  const config = wompiConfig(event)
  return wompiFetch(`/transactions/${transactionId}`, {}, config)
}

/** Verifica la firma HMAC-SHA256 de los webhooks de Wompi. */
export async function verifyWompiWebhook(event: H3Event, rawBody: string): Promise<boolean> {
  const config = wompiConfig(event)
  const signature = event.headers.get('x-event-signature')
  if (!config.eventsKey || !signature) return false
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(config.eventsKey), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody))
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
  return hex === signature
}

/** Modo demo: si no hay claves configuradas, simula el flujo para poder probar localmente. */
export function isWompiDemo(event: H3Event): boolean {
  return !wompiConfig(event).configured
}
