import type { H3Event } from 'h3'
import { getCookie, setCookie, deleteCookie, createError } from 'h3'
import { queryOne, execute } from './db'

const SESSION_COOKIE = 'receptia_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30 // 30 días
const PBKDF2_ITERATIONS = 100_000

const encoder = new TextEncoder()

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function fromHex(hex: string): ArrayBuffer {
  const out = new Uint8Array(hex.length / 2)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  return out.buffer
}

async function derive(password: string, salt: ArrayBuffer): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256,
  )
  return toHex(bits)
}

/** Genera un hash seguro: pbkdf2$iteraciones$saltHex$hashHex */
export async function hashPassword(password: string): Promise<string> {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16))
  const hash = await derive(password, saltBytes.buffer)
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toHex(saltBytes.buffer)}$${hash}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, iterStr, saltHex, hashHex] = stored.split('$')
  if (scheme !== 'pbkdf2' || !iterStr || !saltHex || !hashHex) return false
  const salt = fromHex(saltHex)
  const hash = await derive(password, salt)
  return hash === hashHex
}

export interface UserRow {
  id: string
  email: string
  name: string
  agency_name: string
  phone: string | null
  password_hash: string
  plan: string
  plan_status: string
  plan_activated_at: string | null
  plan_expires_at: string | null
  wompi_payment_source_id: string | null
  wompi_customer_email: string | null
  created_at: string
  updated_at: string
}

export function publicUser(u: UserRow) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    agencyName: u.agency_name,
    phone: u.phone,
    plan: u.plan,
    planStatus: u.plan_status,
    planActivatedAt: u.plan_activated_at,
    planExpiresAt: u.plan_expires_at,
    createdAt: u.created_at,
  }
}

/** Crea una sesión y fija la cookie httpOnly. El ID de sesión deriva del token para poder invalidarla sin exponer el token completo. */
export async function createSession(event: H3Event, userId: string): Promise<void> {
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)).buffer)
  const id = `ses_${token.slice(0, 16)}`
  const now = new Date()
  const expires = new Date(now.getTime() + SESSION_TTL_MS).toISOString()
  await execute(event, 'INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)', id, userId, expires, now.toISOString())
  const proto = event.headers.get('x-forwarded-proto') ?? ''
  setCookie(event, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: proto.startsWith('https'),
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  })
}

export async function destroySession(event: H3Event): Promise<void> {
  const token = getCookie(event, SESSION_COOKIE)
  if (token) {
    await execute(event, 'DELETE FROM sessions WHERE id = ?', `ses_${token.slice(0, 16)}`)
  }
  deleteCookie(event, SESSION_COOKIE, { path: '/' })
}

/** Devuelve el usuario autenticado o null. */
export async function getSessionUser(event: H3Event): Promise<UserRow | null> {
  const token = getCookie(event, SESSION_COOKIE)
  if (!token) return null
  const session = await queryOne<{ user_id: string; expires_at: string }>(
    event,
    'SELECT user_id, expires_at FROM sessions WHERE id = ?',
    `ses_${token.slice(0, 16)}`,
  )
  if (!session) return null
  if (new Date(session.expires_at).getTime() < Date.now()) {
    await execute(event, 'DELETE FROM sessions WHERE id = ?', `ses_${token.slice(0, 16)}`)
    return null
  }
  return queryOne<UserRow>(event, 'SELECT * FROM users WHERE id = ?', session.user_id)
}

/** Exige sesión activa; lanza 401 si no. */
export async function requireUser(event: H3Event): Promise<UserRow> {
  const user = await getSessionUser(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'No autorizado. Inicia sesión.' })
  }
  return user
}

