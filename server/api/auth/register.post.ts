import { createError, readBody } from 'h3'
import { execute, queryOne } from '../../utils/db'
import { hashPassword, createSession, publicUser, type UserRow } from '../../utils/auth'
import { newId } from '../../utils/id'
import { str, isEmail } from '../../utils/validate'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const name = str(body?.name, 120)
  const agencyName = str(body?.agencyName, 160)
  const email = str(body?.email, 200).toLowerCase()
  const password = str(body?.password, 200)
  const phone = str(body?.phone, 30)

  if (!name || !agencyName || !isEmail(email) || password.length < 8) {
    throw createError({ statusCode: 400, statusMessage: 'Revisa los datos: nombre, nombre de la inmobiliaria, email válido y contraseña de mínimo 8 caracteres.' })
  }

  const existing = await queryOne(event, 'SELECT id FROM users WHERE email = ?', email)
  if (existing) {
    throw createError({ statusCode: 409, statusMessage: 'Ya existe una cuenta con ese correo.' })
  }

  const id = newId('usr')
  const now = new Date().toISOString()
  const hash = await hashPassword(password)

  await execute(
    event,
    `INSERT INTO users (id, email, name, agency_name, phone, password_hash, plan, plan_status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'free', 'active', ?, ?)`,
    id, email, name, agencyName, phone || null, hash, now, now,
  )

  // Configuración de voz por defecto
  await execute(
    event,
    `INSERT INTO voice_configs (agency_id, greeting, business_hours, language, prompt, booking_enabled, property_search_enabled, transfer_enabled, updated_at)
     VALUES (?, ?, ?, 'es-CO', NULL, 1, 1, 1, ?)`,
    id,
    `Hola, gracias por llamar a ${agencyName}. Soy la recepcionista virtual, ¿en qué puedo ayudarte hoy?`,
    '{"open":"09:00","close":"18:00","days":[1,2,3,4,5]}',
    now,
  )

  await createSession(event, id)
  const user = await queryOne<UserRow>(event, 'SELECT * FROM users WHERE id = ?', id)
  return { user: publicUser(user!) }
})
