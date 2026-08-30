import { createError, readBody } from 'h3'
import { requireUser } from '../../utils/auth'
import { execute } from '../../utils/db'
import { newId } from '../../utils/id'
import { str, optInt } from '../../utils/validate'

const STATUS = ['nuevo', 'contactado', 'cita', 'cliente', 'perdido']
const SOURCE = ['manual', 'llamada', 'web']
const INTEREST = ['comprar', 'arrendar', 'vender']

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)
  const name = str(body?.name, 120)
  const status = str(body?.status, 20) || 'nuevo'

  if (!name) throw createError({ statusCode: 400, statusMessage: 'El nombre es obligatorio.' })
  if (!STATUS.includes(status)) throw createError({ statusCode: 400, statusMessage: 'Estado no válido.' })

  const now = new Date().toISOString()
  const id = newId('con')
  const propertyId = str(body?.propertyId, 40) || null

  await execute(
    event,
    `INSERT INTO contacts (id, agency_id, name, phone, email, source, status, interest, property_id, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id, user.id, name,
    str(body?.phone, 30) || null,
    str(body?.email, 200) || null,
    SOURCE.includes(str(body?.source)) ? str(body?.source) : 'manual',
    status,
    INTEREST.includes(str(body?.interest)) ? str(body?.interest) : null,
    propertyId,
    str(body?.notes, 2000) || null,
    now, now,
  )

  return { contact: { id } }
})
