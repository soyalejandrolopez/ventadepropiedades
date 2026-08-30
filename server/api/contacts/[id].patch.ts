import { createError, readBody } from 'h3'
import { requireUser } from '../../utils/auth'
import { execute, queryOne } from '../../utils/db'
import { str } from '../../utils/validate'

const STATUS = ['nuevo', 'contactado', 'cita', 'cliente', 'perdido']
const INTEREST = ['comprar', 'arrendar', 'vender']

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = str(getRouterParam(event, 'id'), 40)
  const existing = await queryOne(event, 'SELECT id FROM contacts WHERE id = ? AND agency_id = ?', id, user.id)
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Contacto no encontrado.' })

  const body = await readBody(event)
  const sets: string[] = []
  const params: unknown[] = []

  const fields: Array<[string, string, any, any?]> = [
    ['name', 'name', body?.name],
    ['phone', 'phone', body?.phone],
    ['email', 'email', body?.email],
    ['interest', 'interest', body?.interest],
    ['notes', 'notes', body?.notes],
    ['property_id', 'propertyId', body?.propertyId],
  ]
  for (const [col, key, val] of fields) {
    if (body?.[key] !== undefined) {
      const v = str(val, col === 'notes' ? 2000 : 200)
      sets.push(`${col} = ?`)
      params.push(v || null)
    }
  }
  if (body?.status !== undefined) {
    if (!STATUS.includes(str(body.status))) throw createError({ statusCode: 400, statusMessage: 'Estado no válido.' })
    sets.push('status = ?'); params.push(body.status)
  }
  if (body?.source !== undefined && body.source) {
    sets.push('source = ?'); params.push(str(body.source, 20))
  }

  if (sets.length) {
    sets.push('updated_at = ?')
    params.push(new Date().toISOString())
    await execute(event, `UPDATE contacts SET ${sets.join(', ')} WHERE id = ? AND agency_id = ?`, ...params, id, user.id)
  }
  return { ok: true }
})
