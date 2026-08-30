import { createError, readBody } from 'h3'
import { requireUser } from '../../utils/auth'
import { execute, queryOne } from '../../utils/db'
import { str, int, optInt } from '../../utils/validate'

const TYPE = ['venta', 'arriendo']
const STATUS = ['disponible', 'reservada', 'vendida', 'arrendada', 'inactiva']

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = str(getRouterParam(event, 'id'), 40)
  const existing = await queryOne(event, 'SELECT id FROM properties WHERE id = ? AND agency_id = ?', id, user.id)
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Propiedad no encontrada.' })

  const body = await readBody(event)
  const sets: string[] = []
  const params: unknown[] = []

  const textFields: Array<[string, string, any, number]> = [
    ['title', 'title', body?.title, 200],
    ['address', 'address', body?.address, 300],
    ['city', 'city', body?.city, 120],
    ['description', 'description', body?.description, 4000],
  ]
  for (const [col, key, val, max] of textFields) {
    if (body?.[key] !== undefined) {
      sets.push(`${col} = ?`)
      params.push(str(val, max) || null)
    }
  }

  const intFields: Array<[string, string, any]> = [
    ['area_m2', 'areaM2', body?.areaM2],
    ['bedrooms', 'bedrooms', body?.bedrooms],
    ['bathrooms', 'bathrooms', body?.bathrooms],
    ['parking', 'parking', body?.parking],
  ]
  for (const [col, key, val] of intFields) {
    if (body?.[key] !== undefined) {
      sets.push(`${col} = ?`)
      params.push(optInt(val))
    }
  }

  if (body?.priceCop !== undefined) {
    const price = int(body.priceCop)
    if (price <= 0) throw createError({ statusCode: 400, statusMessage: 'Precio inválido.' })
    sets.push('price_cop = ?'); params.push(price)
  }
  if (body?.type !== undefined) {
    if (!TYPE.includes(str(body.type))) throw createError({ statusCode: 400, statusMessage: 'Tipo no válido.' })
    sets.push('type = ?'); params.push(body.type)
  }
  if (body?.status !== undefined) {
    if (!STATUS.includes(str(body.status))) throw createError({ statusCode: 400, statusMessage: 'Estado no válido.' })
    sets.push('status = ?'); params.push(body.status)
  }
  if (body?.photos !== undefined) {
    const photos = Array.isArray(body.photos) ? body.photos.map((p: any) => String(p)).filter(Boolean).slice(0, 10) : []
    sets.push('photos = ?'); params.push(photos.length ? JSON.stringify(photos) : null)
  }
  if (body?.featured !== undefined) {
    sets.push('featured = ?'); params.push(body.featured ? 1 : 0)
  }

  if (sets.length) {
    sets.push('updated_at = ?')
    params.push(new Date().toISOString())
    await execute(event, `UPDATE properties SET ${sets.join(', ')} WHERE id = ? AND agency_id = ?`, ...params, id, user.id)
  }
  return { ok: true }
})
