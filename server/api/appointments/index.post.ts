import { createError, readBody } from 'h3'
import { requireUser } from '../../utils/auth'
import { execute, queryOne } from '../../utils/db'
import { newId } from '../../utils/id'
import { str, int } from '../../utils/validate'

const STATUS = ['pendiente', 'confirmada', 'completada', 'cancelada']

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)

  const contactId = str(body?.contactId, 40)
  const startsAt = str(body?.startsAt, 40)
  if (!contactId || !startsAt) throw createError({ statusCode: 400, statusMessage: 'Contacto y fecha/hora son obligatorios.' })
  if (Number.isNaN(new Date(startsAt).getTime())) throw createError({ statusCode: 400, statusMessage: 'Fecha inválida.' })

  const contact = await queryOne(event, 'SELECT id FROM contacts WHERE id = ? AND agency_id = ?', contactId, user.id)
  if (!contact) throw createError({ statusCode: 400, statusMessage: 'El contacto no existe.' })

  const propertyId = str(body?.propertyId, 40) || null
  if (propertyId) {
    const prop = await queryOne(event, 'SELECT id FROM properties WHERE id = ? AND agency_id = ?', propertyId, user.id)
    if (!prop) throw createError({ statusCode: 400, statusMessage: 'La propiedad no existe.' })
  }

  const propTitle = propertyId ? await queryOne<{ title: string }>(event, 'SELECT title FROM properties WHERE id = ?', propertyId) : null
  const status = STATUS.includes(str(body?.status)) ? str(body?.status) : 'pendiente'
  const now = new Date().toISOString()
  const id = newId('app')

  await execute(
    event,
    `INSERT INTO appointments (id, agency_id, contact_id, property_id, title, starts_at, duration_min, status, notes, source, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id, user.id, contactId, propertyId,
    str(body?.title, 200) || (propTitle ? `Visita: ${propTitle.title}` : 'Visita a propiedad'),
    startsAt,
    int(body?.durationMin, 30),
    status,
    str(body?.notes, 2000) || null,
    str(body?.source, 20) || 'manual',
    now, now,
  )

  return { appointment: { id } }
})
