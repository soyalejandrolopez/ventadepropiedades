import { createError } from 'h3'
import { requireUser } from '../../utils/auth'
import { execute, queryOne } from '../../utils/db'
import { str } from '../../utils/validate'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = str(getRouterParam(event, 'id'), 40)
  const existing = await queryOne(event, 'SELECT id FROM contacts WHERE id = ? AND agency_id = ?', id, user.id)
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Contacto no encontrado.' })
  await execute(event, 'DELETE FROM contacts WHERE id = ? AND agency_id = ?', id, user.id)
  return { ok: true }
})
