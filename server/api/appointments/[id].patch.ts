import { createError, readBody } from 'h3'
import { requireUser } from '../../utils/auth'
import { execute, queryOne } from '../../utils/db'
import { str, int } from '../../utils/validate'

const STATUS = ['pendiente', 'confirmada', 'completada', 'cancelada']

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = str(getRouterParam(event, 'id'), 40)
  const existing = await queryOne(event, 'SELECT id FROM appointments WHERE id = ? AND agency_id = ?', id, user.id)
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Cita no encontrada.' })

  const body = await readBody(event)
  const sets: string[] = []
  const params: unknown[] = []

  if (body?.status !== undefined) {
    if (!STATUS.includes(str(body.status))) throw createError({ statusCode: 400, statusMessage: 'Estado no válido.' })
    sets.push('status = ?'); params.push(body.status)
  }
  if (body?.startsAt !== undefined) {
    if (Number.isNaN(new Date(String(body.startsAt)).getTime())) throw createError({ statusCode: 400, statusMessage: 'Fecha inválida.' })
    sets.push('starts_at = ?'); params.push(body.startsAt)
  }
  if (body?.notes !== undefined) { sets.push('notes = ?'); params.push(str(body.notes, 2000) || null) }
  if (body?.title !== undefined) { sets.push('title = ?'); params.push(str(body.title, 200) || null) }
  if (body?.durationMin !== undefined) { sets.push('duration_min = ?'); params.push(int(body.durationMin, 30)) }
  if (body?.propertyId !== undefined) { sets.push('property_id = ?'); params.push(str(body.propertyId, 40) || null) }

  if (sets.length) {
    sets.push('updated_at = ?')
    params.push(new Date().toISOString())
    await execute(event, `UPDATE appointments SET ${sets.join(', ')} WHERE id = ? AND agency_id = ?`, ...params, id, user.id)
  }
  return { ok: true }
})
